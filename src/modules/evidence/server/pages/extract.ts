import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import { decodeScrambledLines } from "@/shared/scrambled-text";
import { cleanText } from "../../rules/content-hash";
import { findHtmlMediaInDocument, type MediaCandidate, type MediaDoc } from "../../rules/media";

/**
 * HTML → main text + metadata for a pasted page (P4, FR-SRC-13). Pure (no
 * network), so it is tested against fixtures. Paragraph breaks are kept as
 * blank lines; `cleanText` then levels whitespace, and the hash is taken from
 * exactly this text.
 */

export type PageMetadata = {
  title: string | null;
  publisher: string | null;
  /** YYYY-MM-DD, or null when the page gives no usable date. */
  publishDate: string | null;
  /** BCP 47 tag from <html lang> or og:locale ("pt-PT"), or null. */
  language: string | null;
};

/**
 * `media`: the page's candidate images and videos (S-local-53), found before Readability changes the document.
 * Not part of the text or its hash.
 */
export type ExtractedPage = PageMetadata & { text: string; media?: MediaCandidate[] };

const BLOCK_TAGS = new Set([
  "ADDRESS", "ARTICLE", "ASIDE", "BLOCKQUOTE", "DD", "DIV", "DL", "DT", "FIELDSET", "FIGCAPTION", "FIGURE",
  "FOOTER", "FORM", "H1", "H2", "H3", "H4", "H5", "H6", "HEADER", "HR", "LI", "MAIN", "NAV", "OL", "P", "PRE",
  "SECTION", "TABLE", "TBODY", "THEAD", "TFOOT", "TR", "UL", "CAPTION",
]);
const SKIP_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE", "SVG", "IFRAME", "OBJECT", "CANVAS", "BUTTON", "SELECT"]);
const CELL_TAGS = new Set(["TD", "TH"]);

/** Minimal DOM shape we walk (linkedom nodes satisfy it). */
type WalkNode = {
  nodeType: number;
  nodeName: string;
  textContent: string | null;
  childNodes: ArrayLike<WalkNode>;
};

/** Text of a DOM subtree with block boundaries as blank lines and <br> as a line break. */
export function blockText(root: WalkNode): string {
  const out: string[] = [];
  const walk = (node: WalkNode, pre: boolean) => {
    if (node.nodeType === 3) {
      const t = node.textContent ?? "";
      out.push(pre ? t : t.replace(/\s+/g, " "));
      return;
    }
    if (node.nodeType !== 1 && node.nodeType !== 9 && node.nodeType !== 11) return;
    const tag = node.nodeName.toUpperCase();
    if (SKIP_TAGS.has(tag)) return;
    if (tag === "BR") {
      out.push("\n");
      return;
    }
    const block = BLOCK_TAGS.has(tag);
    if (block) out.push("\n\n");
    if (CELL_TAGS.has(tag)) out.push(" ");
    const isPre = pre || tag === "PRE";
    for (let i = 0; i < node.childNodes.length; i++) {
      const child = node.childNodes[i];
      if (child) walk(child, isPre);
    }
    if (block) out.push("\n\n");
  };
  walk(root, false);
  return out.join("");
}

type MetaDoc = {
  querySelector: (selector: string) => { getAttribute: (name: string) => string | null; textContent: string | null } | null;
  querySelectorAll?: (selector: string) => ArrayLike<{ textContent: string | null }>;
  documentElement: { getAttribute: (name: string) => string | null } | null;
};

const attr = (doc: MetaDoc, selector: string, name = "content") => {
  const v = doc.querySelector(selector)?.getAttribute(name)?.trim();
  return v ? v : null;
};

/** "2026-05-14T10:00:00+01:00" / "14 May 2026" → "2026-05-14"; null if unparseable or implausible. */
export function toIsoDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const v = value.trim();
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
  let d: Date;
  if (iso) {
    d = new Date(Date.UTC(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3])));
    if (d.getUTCMonth() !== Number(iso[2]) - 1) return null;
  } else {
    const parsed = new Date(v);
    if (Number.isNaN(parsed.getTime())) return null;
    // Free-text dates without a zone parse as local time: keep the calendar day as written.
    d = /[zZ]|[+-]\d{2}:?\d{2}$/.test(v)
      ? parsed
      : new Date(Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()));
  }
  const year = d.getUTCFullYear();
  if (year < 1990 || year > 2100) return null;
  return d.toISOString().slice(0, 10);
}

/** Host without "www." ("www.police.example" → "police.example"). */
export function siteHost(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./i, "") || null;
  } catch {
    return null;
  }
}

function normaliseLang(raw: string | null): string | null {
  if (!raw) return null;
  const tag = raw.trim().replace(/_/g, "-");
  if (!/^[A-Za-z]{2,3}(-[A-Za-z0-9]{2,8})*$/.test(tag)) return null;
  const [lang, ...rest] = tag.split("-");
  return [lang?.toLowerCase(), ...rest.map((p) => (p.length === 2 ? p.toUpperCase() : p))].join("-");
}

const oneLine = (s: string | null | undefined) => {
  const t = (s ?? "").replace(/\s+/g, " ").trim();
  return t ? t.slice(0, 500) : null;
};

/**
 * `datePublished` from JSON-LD blocks (schema.org NewsArticle etc.), which many news
 * sites carry instead of meta tags (QA 11 Nov 2026). Walks arrays and `@graph`;
 * a broken block is skipped.
 */
export function jsonLdPublishDate(doc: MetaDoc): string | null {
  const blocks = doc.querySelectorAll ? Array.from(doc.querySelectorAll('script[type="application/ld+json"]')) : [];
  const find = (v: unknown, depth: number): string | null => {
    if (depth > 6 || v === null || typeof v !== "object") return null;
    if (Array.isArray(v)) {
      for (const x of v) {
        const d = find(x, depth + 1);
        if (d) return d;
      }
      return null;
    }
    const o = v as Record<string, unknown>;
    if (typeof o.datePublished === "string") return o.datePublished;
    for (const k of ["@graph", "mainEntity", "mainEntityOfPage"]) {
      const d = find(o[k], depth + 1);
      if (d) return d;
    }
    return null;
  };
  for (const b of blocks) {
    try {
      const d = find(JSON.parse(b.textContent ?? ""), 0);
      if (d) return d;
    } catch {
      // Not valid JSON: skip this block.
    }
  }
  return null;
}

/** Metadata read from <head> before Readability mutates the document. */
export function extractMetadata(doc: MetaDoc, url: string): PageMetadata {
  const title =
    oneLine(attr(doc, 'meta[property="og:title"]')) ??
    oneLine(attr(doc, 'meta[name="twitter:title"]')) ??
    oneLine(doc.querySelector("title")?.textContent) ??
    oneLine(doc.querySelector("h1")?.textContent);

  const publisher =
    oneLine(attr(doc, 'meta[property="og:site_name"]')) ??
    oneLine(attr(doc, 'meta[name="application-name"]')) ??
    siteHost(url);

  const dateCandidates = [
    attr(doc, 'meta[property="article:published_time"]'),
    attr(doc, 'meta[name="article:published_time"]'),
    attr(doc, 'meta[itemprop="datePublished"]'),
    jsonLdPublishDate(doc),
    attr(doc, 'meta[name="date"]'),
    attr(doc, 'meta[name="pubdate"]'),
    attr(doc, 'meta[name="publishdate"]'),
    attr(doc, 'meta[name="publish-date"]'),
    attr(doc, 'meta[name="dc.date"]'),
    attr(doc, 'meta[name="DC.date.issued"]'),
    attr(doc, 'meta[name="citation_publication_date"]'),
    attr(doc, "time[datetime]", "datetime"),
  ];
  let publishDate: string | null = null;
  for (const c of dateCandidates) {
    publishDate = toIsoDate(c);
    if (publishDate) break;
  }

  const language =
    normaliseLang(doc.documentElement?.getAttribute("lang") ?? null) ??
    normaliseLang(attr(doc, 'meta[http-equiv="content-language"]')) ??
    normaliseLang(attr(doc, 'meta[property="og:locale"]'));

  return { title, publisher, publishDate, language };
}

/**
 * Parses an HTML page: metadata from <head>, main text via Readability
 * (falls back to the whole <body> when Readability finds no article).
 */
export function extractHtmlPage(html: string, url: string): ExtractedPage {
  const { document } = parseHTML(html);
  const meta = extractMetadata(document as unknown as MetaDoc, url);
  let media: MediaCandidate[] = [];
  try {
    media = findHtmlMediaInDocument(document as unknown as MediaDoc, url);
  } catch {
    media = []; // finding media never stops a page from saving
  }

  let text = "";
  try {
    const article = new Readability(document as unknown as Document, {
      serializer: (node: Node) => node,
    }).parse();
    if (article?.content) text = cleanText(blockText(article.content as unknown as WalkNode));
    if (!meta.title && article?.title) meta.title = oneLine(article.title);
    if (!meta.publishDate) meta.publishDate = toIsoDate(article?.publishedTime);
  } catch {
    text = "";
  }
  if (!text) {
    // Readability gave up: keep the body text without page furniture.
    const fresh = parseHTML(html).document;
    for (const el of Array.from(fresh.querySelectorAll("script,style,noscript,nav,header,footer,aside,form"))) {
      el.remove();
    }
    const body = fresh.body as unknown as WalkNode | null;
    text = body ? cleanText(blockText(body)) : "";
  }
  // BLOX / Lee Enterprises paywall paragraphs arrive ROT47-scrambled: decode those lines (only those) before the
  // text is hashed and saved (18 Nov 2026, Dock Radar 2.0 port).
  return { ...meta, text: decodeScrambledLines(text), media };
}

/** A text/plain page: the text as served, cleaned; title = first non-empty line. */
export function extractPlainText(body: string, url: string): ExtractedPage {
  const text = decodeScrambledLines(cleanText(body));
  const firstLine = text.split("\n").find((l) => l.trim() !== "") ?? null;
  return {
    title: firstLine ? firstLine.slice(0, 200) : null,
    publisher: siteHost(url),
    publishDate: null,
    language: null,
    text,
  };
}
