import { z } from "zod";

/**
 * Media on a saved page (owner decision 18 Nov 2026: "image and video reading for our radars"; S-local-53).
 * Pure: finds the candidate images and videos of one page from its HTML (or a Firecrawl markdown body),
 * in the order they are worth reading, ported from Dock Radar 2.0's media reader (`candidates`, `body_images`,
 * `video_sources`): the page's own og:image / twitter:image and video covers first, then the article's inline
 * images (logos, icons, avatars, stock, portraits, ads and sidebar / related-story images skipped), then the
 * YouTube thumbnail of each video. Videos: YouTube, Vimeo and direct video files (mp4, webm, mov, m3u8).
 * Nothing here downloads anything; the media step (extraction) does that later, only for pages it reads.
 */
export const MEDIA_KINDS = ["image", "video"] as const;
export type MediaKind = (typeof MEDIA_KINDS)[number];

/** og = page meta (og:image, og:video, twitter:image); inline = in the article; embed = a player iframe; link = an <a> or markdown link; page = the page itself is the video. */
export const MEDIA_FOUND_AS = ["og", "inline", "embed", "link", "page"] as const;
export type MediaFoundAs = (typeof MEDIA_FOUND_AS)[number];

export type MediaCandidate = { kind: MediaKind; url: string; foundAs: MediaFoundAs; caption: string | null };

/** At most this many candidates are recorded per page (Dock Radar scans up to 32 and keeps 6). */
export const MEDIA_CANDIDATE_LIMITS = { images: 24, videos: 3 } as const;

/** Image addresses that are page furniture, people or stock, never a deployment photo (Dock Radar `SKIP`). */
const SKIP_IMAGE =
  /logo|icon|avatar|gravatar|\.svg$|\.ico$|emoji|sprite|badge|flag|banner|advert|\/ads?\/|placeholder|1x1|pixel|(^|[^a-z])qr([^a-z]|$)|headshot|portrait|profile|author|team-|staff|shutterstock|gettyimages|istock|adobestock|stock-photo|doubleclick|spacer|loader|favicon|share|social|\/wp-content\/themes\/|\/themes\/[^/]+\/(images|img|assets)\/|eyecatch|writer-img/i;

/** Alt text that says the image is a person or furniture. */
const SKIP_ALT = /logo|icon|avatar|headshot|portrait|profile picture|author|advert|sponsor/i;

/** Long opaque tokens (CDN ids) contain random letters ("…3QRvW…" matched "qr"): the skip words read the path without them. */
const readablePath = (u: URL) => `${u.hostname}${safeDecode(u.pathname).replace(/\/[A-Za-z0-9_-]{40,}/g, "/")}`;
const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

export function isSkippedImageUrl(url: string, alt?: string | null): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return true;
  }
  if (u.protocol !== "http:" && u.protocol !== "https:") return true;
  if (SKIP_IMAGE.test(readablePath(u))) return true;
  return !!alt && SKIP_ALT.test(alt);
}

/**
 * One image in several sizes → one key (Dock Radar `img_stem`): WordPress "-300x200", Blogger / Google CDN "/s1600/"
 * and "/w1200-h630-p-k-no-nu/", resizer proxies with the original in `?url=`.
 */
export function imageStem(url: string): string {
  let u = url;
  try {
    const inner = new URL(url).searchParams.get("url");
    if (inner && /^https?:\/\//.test(inner)) u = inner;
  } catch {
    // not a URL: use as is
  }
  const noQuery = u.split("?")[0] ?? u;
  return noQuery
    .replace(/[_-]\d{2,4}-?x-?\d{2,4}(?=\.[a-z]{3,4}$)/i, "")
    .replace(/\/(?:s\d{2,4}(?:-c)?|w\d{2,4}-h\d{2,4}[^/]*)\/(?=[^/]+$)/, "/")
    .toLowerCase();
}

/** The YouTube video id of a watch, short, live, embed or youtu.be address. */
export function youtubeId(url: string): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www\.|m\.|music\.)/, "");
  const id = /^[\w-]{11}$/;
  if (host === "youtu.be") return id.test(u.pathname.slice(1)) ? u.pathname.slice(1) : null;
  if (host !== "youtube.com" && host !== "youtube-nocookie.com") return null;
  const v = u.searchParams.get("v");
  if (u.pathname === "/watch" && v && id.test(v)) return v;
  const m = /^\/(?:embed|shorts|live|v)\/([\w-]{11})(?:[/?]|$)/.exec(u.pathname);
  return m?.[1] ?? null;
}

const vimeoId = (url: string): string | null => {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, "");
    if (host === "vimeo.com") return /^\/(\d{5,12})(?:\/|$)/.exec(u.pathname)?.[1] ?? null;
    if (host === "player.vimeo.com") return /^\/video\/(\d{5,12})(?:\/|$)/.exec(u.pathname)?.[1] ?? null;
  } catch {
    return null;
  }
  return null;
};

const VIDEO_FILE = /\.(mp4|webm|mov|m3u8)$/i;

/** A canonical address for a video we can read (YouTube watch, Vimeo page, or the file itself), else null. */
export function canonicalVideoUrl(url: string): string | null {
  const yt = youtubeId(url);
  if (yt) return `https://www.youtube.com/watch?v=${yt}`;
  const vm = vimeoId(url);
  if (vm) return `https://vimeo.com/${vm}`;
  try {
    const u = new URL(url);
    if ((u.protocol === "https:" || u.protocol === "http:") && VIDEO_FILE.test(u.pathname)) return u.toString();
  } catch {
    return null;
  }
  return null;
}

/** Is this address itself a video page (YouTube or Vimeo)? Such a page is saved as a `video` item (transcript as its text). */
export function isVideoPageUrl(url: string): boolean {
  return youtubeId(url) !== null || vimeoId(url) !== null;
}

export const youtubeThumbnail = (id: string) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;

const absolute = (raw: string | null | undefined, base: string): string | null => {
  const v = (raw ?? "").trim();
  if (!v || v.startsWith("data:") || v.startsWith("blob:") || v.startsWith("javascript:")) return null;
  try {
    const u = new URL(v.startsWith("//") ? `https:${v}` : v, base);
    return u.protocol === "http:" || u.protocol === "https:" ? u.toString() : null;
  } catch {
    return null;
  }
};

const oneLine = (s: string | null | undefined, max = 300) => {
  const t = (s ?? "").replace(/\s+/g, " ").trim();
  return t ? t.slice(0, max) : null;
};

/** Collects candidates in order, deduped by address and image stem, within the per-page limits. */
class Collector {
  private seen = new Set<string>();
  private images = 0;
  private videos = 0;
  readonly out: MediaCandidate[] = [];
  constructor(private readonly pageUrl: string) {}

  image(raw: string | null | undefined, foundAs: MediaFoundAs, caption: string | null = null) {
    const url = absolute(raw, this.pageUrl);
    if (!url || this.images >= MEDIA_CANDIDATE_LIMITS.images || isSkippedImageUrl(url, caption)) return;
    const stem = imageStem(url);
    if (this.seen.has(url) || this.seen.has(stem)) return;
    this.seen.add(url).add(stem);
    this.images++;
    this.out.push({ kind: "image", url, foundAs, caption });
  }

  video(raw: string | null | undefined, foundAs: MediaFoundAs, caption: string | null = null) {
    const abs = absolute(raw, this.pageUrl);
    const url = abs ? canonicalVideoUrl(abs) : null;
    if (!url || this.videos >= MEDIA_CANDIDATE_LIMITS.videos || this.seen.has(url)) return;
    // The page itself is recorded as `page`, never again as an embed of itself.
    if (canonicalVideoUrl(this.pageUrl) === url && foundAs !== "page") return;
    this.seen.add(url);
    this.videos++;
    this.out.push({ kind: "video", url, foundAs, caption });
  }

  /** YouTube thumbnails go after the inline images (Dock Radar order). */
  thumbnails() {
    for (const c of [...this.out]) {
      const id = c.kind === "video" ? youtubeId(c.url) : null;
      if (id) this.image(youtubeThumbnail(id), c.foundAs === "page" ? "page" : "embed", c.caption);
    }
  }
}

// --- HTML -------------------------------------------------------------------------------------------------------

/** Article-body containers (Dock Radar `BODY_CLS`) and side furniture (`SIDE_CLS`). */
const BODY_CLS =
  /(^|[\s_-])(entry-content|post-body|post-content|article-body|article__body|articlebody|article-content|story-body|story-content|rich-text|news-body|news-content|press-release|release-body|body-text|content-body|main-content|post-entry|single-content|article-text|c-article)([\s_-]|$)/i;
const SIDE_CLS =
  /related|sidebar|side-bar|widget|recommend|popular|trending|more-stories|read-more|also-read|you-may|newsletter|comments?|share|social|footer|header|nav|menu|breadcrumb|promo|advert|ad-slot|outbrain|taboola|teaser/i;

type El = {
  tagName: string;
  getAttribute: (name: string) => string | null;
  parentElement: El | null;
  textContent: string | null;
  querySelector: (s: string) => El | null;
};
export type MediaDoc = { querySelector: (s: string) => El | null; querySelectorAll: (s: string) => ArrayLike<El> };

const meta = (doc: MediaDoc, key: string): string | null =>
  doc.querySelector(`meta[property="${key}"]`)?.getAttribute("content") ?? doc.querySelector(`meta[name="${key}"]`)?.getAttribute("content") ?? null;

type Place = { body: boolean; strongBody: boolean; side: boolean };

function placeOf(el: El): Place {
  let body = false;
  let strongBody = false;
  let side = false;
  for (let p = el.parentElement; p; p = p.parentElement) {
    const tag = p.tagName.toLowerCase();
    if (tag === "body" || tag === "html") break;
    const cls = ["class", "id", "itemprop"].map((a) => p.getAttribute(a) ?? "").join(" ");
    if (tag === "aside" || tag === "nav" || tag === "footer" || tag === "header" || SIDE_CLS.test(cls)) side = true;
    if (tag === "article" || tag === "main") body = true;
    else if (BODY_CLS.test(cls) || p.getAttribute("itemprop") === "articleBody") body = strongBody = true;
  }
  return { body, strongBody, side };
}

const imgSource = (img: El): string | null => {
  for (const a of ["data-src", "data-lazy-src", "data-original", "data-delayed-url", "src"]) {
    const v = img.getAttribute(a);
    if (v && !v.trim().startsWith("data:")) return v;
  }
  // The largest srcset candidate.
  const set = img.getAttribute("srcset") ?? img.getAttribute("data-srcset");
  if (!set) return null;
  const parts = set
    .split(",")
    .map((p) => p.trim().split(/\s+/))
    .map(([u, w]) => ({ u: u ?? "", w: Number.parseInt((w ?? "0").replace(/\D/g, ""), 10) || 0 }))
    .filter((p) => p.u);
  parts.sort((a, b) => b.w - a.w);
  return parts[0]?.u ?? null;
};

const tooSmall = (img: El) => {
  const w = Number.parseInt(img.getAttribute("width") ?? "", 10);
  const h = Number.parseInt(img.getAttribute("height") ?? "", 10);
  return (Number.isFinite(w) && w < 200) || (Number.isFinite(h) && h < 120);
};

function captionOf(img: El): string | null {
  const fig = (() => {
    for (let p = img.parentElement, i = 0; p && i < 4; p = p.parentElement, i++) if (p.tagName.toLowerCase() === "figure") return p;
    return null;
  })();
  return oneLine(fig?.querySelector("figcaption")?.textContent) ?? oneLine(img.getAttribute("alt")) ?? oneLine(img.getAttribute("title"));
}

/** Candidates from a parsed HTML document (call it before Readability changes the document). */
export function findHtmlMediaInDocument(doc: MediaDoc, pageUrl: string): MediaCandidate[] {
  const c = new Collector(pageUrl);
  if (isVideoPageUrl(pageUrl)) c.video(pageUrl, "page");

  // Video covers first (read even when the video itself cannot be read), then the page's own share image.
  const covers = Array.from(doc.querySelectorAll("video[poster], video[data-poster-url]"));
  for (const v of covers) c.image(v.getAttribute("data-poster-url") ?? v.getAttribute("poster"), "inline");
  for (const key of ["og:image:secure_url", "og:image", "twitter:image", "twitter:image:src"]) c.image(meta(doc, key), "og");

  const imgs = Array.from(doc.querySelectorAll("img")).map((img) => ({ img, place: placeOf(img) }));
  const strong = imgs.filter((x) => x.place.strongBody && !x.place.side);
  const loose = imgs.filter((x) => x.place.body && !x.place.side);
  const chosen = strong.length ? strong : loose.length ? loose : imgs.filter((x) => !x.place.side);
  for (const { img } of chosen) {
    if (tooSmall(img)) continue;
    c.image(imgSource(img), "inline", captionOf(img));
  }

  for (const key of ["og:video:secure_url", "og:video:url", "og:video", "twitter:player"]) c.video(meta(doc, key), "og");
  for (const f of Array.from(doc.querySelectorAll("iframe, embed"))) c.video(f.getAttribute("data-src") ?? f.getAttribute("src"), "embed");
  for (const v of Array.from(doc.querySelectorAll("video[src], video source[src]"))) c.video(v.getAttribute("src"), "inline");
  for (const a of Array.from(doc.querySelectorAll("a[href]"))) {
    const p = placeOf(a);
    if (p.side) continue;
    c.video(a.getAttribute("href"), "link", oneLine(a.textContent));
  }
  c.thumbnails();
  return c.out;
}


// --- Markdown (Firecrawl) ----------------------------------------------------------------------------------------

const MD_IMAGE = /!\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"([^"]*)")?\s*\)/g;
const MD_LINK = /(?<!!)\[([^\]]*)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g;
const BARE_URL = /https?:\/\/[^\s)<>"']+/g;

/** Candidates from a markdown body: `![alt](url)` images, then video links (and bare video addresses). */
export function findMarkdownMedia(markdown: string, pageUrl: string): MediaCandidate[] {
  const c = new Collector(pageUrl);
  if (isVideoPageUrl(pageUrl)) c.video(pageUrl, "page");
  for (const m of markdown.matchAll(MD_IMAGE)) c.image(m[2], "inline", oneLine(m[1]) ?? oneLine(m[3]));
  for (const m of markdown.matchAll(MD_LINK)) c.video(m[2], "link", oneLine(m[1]));
  for (const m of markdown.matchAll(BARE_URL)) c.video(m[0].replace(/[.,;:!?]+$/, ""), "link");
  c.thumbnails();
  return c.out;
}

// --- Limits (rule_version 'media', S-local-53) --------------------------------------------------------------------

/** The media step's limits. Defaults here; the `media` rule_version row overrides them (thresholds live in rule_version). */
export const mediaParamsSchema = z.object({
  /** Images and frames kept per page (Dock Radar keeps 6). */
  maxImagesPerPage: z.number().int().min(0).max(24).default(6),
  /** Vision calls per page at most (images and frames together). */
  maxVisionCallsPerPage: z.number().int().min(0).max(40).default(12),
  /** Videos read per page (embedded or linked). */
  maxVideosPerPage: z.number().int().min(0).max(3).default(1),
  /** Key frames per video. */
  framesPerVideo: z.number().int().min(0).max(12).default(5),
  /** Images smaller than this are icons or thumbnails (Dock Radar: 15 KB). */
  minImageBytes: z.number().int().min(0).default(15_000),
  maxImageBytes: z.number().int().positive().default(8 * 1_048_576),
  maxVideoSeconds: z.number().int().positive().default(900),
  maxVideoBytes: z.number().int().positive().default(150 * 1_048_576),
  /** For one video: metadata, captions, the low-resolution copy and its frames. */
  videoTimeoutSeconds: z.number().int().positive().default(300),
  /** Save a YouTube / Vimeo address as a `video` item (its captions as its text) instead of the page's HTML. */
  readVideoPages: z.boolean().default(true),
});
export type MediaParams = z.infer<typeof mediaParamsSchema>;
