import { describe, expect, it } from "vitest";
import { findHtmlMedia } from "./media-html";
import { canonicalVideoUrl, findMarkdownMedia, imageStem, isSkippedImageUrl, isVideoPageUrl, youtubeId } from "./media";

const PAGE = "https://www.politie.example/nieuws/drone-dock";

const ARTICLE = `<!doctype html><html><head>
<meta property="og:image" content="https://cdn.politie.example/img/dock-roof-1200x630.jpg">
<meta name="twitter:image" content="https://cdn.politie.example/img/dock-roof.jpg">
<meta property="og:video" content="https://www.youtube.com/embed/AbCdEfGhIjK">
</head><body>
<header><img src="/img/site-logo.png" alt="Politie"></header>
<nav><img src="/img/menu-photo.jpg"></nav>
<article><div class="article-body">
  <figure><img src="/img/dock-on-roof.jpg" width="1200" height="800" alt="Dock"><figcaption>De dronedock op het dak van het bureau</figcaption></figure>
  <img data-src="https://cdn.politie.example/img/control-room.jpg" src="data:image/gif;base64,R0lGOD" alt="">
  <img src="/img/tiny.jpg" width="80" height="80">
  <img src="https://media.gettyimages.com/photos/drone.jpg">
  <img src="/img/commissaris-portrait.jpg">
  <p>Bekijk de video: <a href="https://youtu.be/ZyXwVuTsRqP">op YouTube</a></p>
  <iframe src="https://player.vimeo.com/video/123456789"></iframe>
  <video src="/media/demo.mp4" poster="/img/demo-cover.jpg"></video>
</div></article>
<aside class="related-stories"><img src="/img/other-story-dock.jpg" width="600"></aside>
<footer><img src="/img/footer.jpg"></footer>
</body></html>`;

describe("findHtmlMedia", () => {
  const found = findHtmlMedia(ARTICLE, PAGE);
  const images = found.filter((m) => m.kind === "image");
  const videos = found.filter((m) => m.kind === "video");

  it("lists video covers, then og/twitter images (one per stem), then body images, then YouTube thumbnails of the videos kept", () => {
    expect(images.map((m) => [m.foundAs, m.url])).toEqual([
      ["inline", "https://www.politie.example/img/demo-cover.jpg"],
      ["og", "https://cdn.politie.example/img/dock-roof-1200x630.jpg"],
      ["inline", "https://www.politie.example/img/dock-on-roof.jpg"],
      ["inline", "https://cdn.politie.example/img/control-room.jpg"],
      ["embed", "https://img.youtube.com/vi/AbCdEfGhIjK/hqdefault.jpg"],
    ]);
  });

  it("keeps the figure caption", () => {
    expect(images.find((m) => m.url.endsWith("dock-on-roof.jpg"))?.caption).toBe("De dronedock op het dak van het bureau");
  });

  it("skips logos, header / nav / sidebar / footer images, tiny images, stock and portraits", () => {
    const urls = images.map((m) => m.url).join(" ");
    for (const bad of ["site-logo", "menu-photo", "other-story-dock", "footer.jpg", "tiny.jpg", "gettyimages", "portrait"]) expect(urls).not.toContain(bad);
  });

  it("finds og:video, iframes, <video> files and video links, canonicalised", () => {
    expect(videos.map((m) => [m.foundAs, m.url])).toEqual([
      ["og", "https://www.youtube.com/watch?v=AbCdEfGhIjK"],
      ["embed", "https://vimeo.com/123456789"],
      ["inline", "https://www.politie.example/media/demo.mp4"],
    ]);
  });

  it("caps videos at three per page", () => {
    expect(videos).toHaveLength(3);
  });

  it("a YouTube page is itself the video (found as page), never again as an embed", () => {
    const yt = findHtmlMedia(`<html><head><meta property="og:video" content="https://www.youtube.com/embed/AbCdEfGhIjK"></head><body></body></html>`, "https://www.youtube.com/watch?v=AbCdEfGhIjK&t=10");
    expect(yt.filter((m) => m.kind === "video")).toEqual([{ kind: "video", url: "https://www.youtube.com/watch?v=AbCdEfGhIjK", foundAs: "page", caption: null }]);
    expect(yt.find((m) => m.kind === "image")?.url).toBe("https://img.youtube.com/vi/AbCdEfGhIjK/hqdefault.jpg");
  });

  it("without an article body, every non-side image counts", () => {
    const loose = findHtmlMedia(`<html><body><div><img src="/a/dock.jpg"></div><aside><img src="/a/side.jpg"></aside></body></html>`, PAGE);
    expect(loose.map((m) => m.url)).toEqual(["https://www.politie.example/a/dock.jpg"]);
  });
});

describe("findMarkdownMedia", () => {
  it("reads ![alt](url) images and video links", () => {
    const md = `# Drone dock\n\n![DJI Dock 3 on the roof](https://site.example/dock.webp "Roof")\n\n![logo](https://site.example/logo.png)\n\nWatch [the video](https://www.youtube.com/watch?v=AbCdEfGhIjK) or https://vimeo.com/987654321.`;
    expect(findMarkdownMedia(md, "https://site.example/news")).toEqual([
      { kind: "image", url: "https://site.example/dock.webp", foundAs: "inline", caption: "DJI Dock 3 on the roof" },
      { kind: "video", url: "https://www.youtube.com/watch?v=AbCdEfGhIjK", foundAs: "link", caption: "the video" },
      { kind: "video", url: "https://vimeo.com/987654321", foundAs: "link", caption: null },
      { kind: "image", url: "https://img.youtube.com/vi/AbCdEfGhIjK/hqdefault.jpg", foundAs: "embed", caption: "the video" },
    ]);
  });
});

describe("video addresses", () => {
  it.each([
    ["https://www.youtube.com/watch?v=AbCdEfGhIjK", "AbCdEfGhIjK"],
    ["https://youtu.be/AbCdEfGhIjK?t=4", "AbCdEfGhIjK"],
    ["https://m.youtube.com/shorts/AbCdEfGhIjK", "AbCdEfGhIjK"],
    ["https://www.youtube-nocookie.com/embed/AbCdEfGhIjK?rel=0", "AbCdEfGhIjK"],
    ["https://www.youtube.com/channel/UC123", null],
    ["https://example.com/watch?v=AbCdEfGhIjK", null],
  ])("youtubeId(%s) = %s", (url, id) => expect(youtubeId(url)).toBe(id));

  it.each([
    ["https://youtu.be/AbCdEfGhIjK", "https://www.youtube.com/watch?v=AbCdEfGhIjK"],
    ["https://player.vimeo.com/video/123456789?h=x", "https://vimeo.com/123456789"],
    ["https://cdn.example/clip.MP4", "https://cdn.example/clip.MP4"],
    ["https://example.com/page.html", null],
  ])("canonicalVideoUrl(%s)", (url, want) => expect(canonicalVideoUrl(url)).toBe(want));

  it("video pages are YouTube and Vimeo pages only", () => {
    expect(isVideoPageUrl("https://www.youtube.com/watch?v=AbCdEfGhIjK")).toBe(true);
    expect(isVideoPageUrl("https://vimeo.com/123456789")).toBe(true);
    expect(isVideoPageUrl("https://cdn.example/clip.mp4")).toBe(false);
  });
});

describe("image addresses", () => {
  it.each([
    ["https://site.example/uploads/logo-police.png", true],
    ["https://site.example/uploads/dock.jpg", false],
    ["https://site.example/wp-content/themes/x/images/eyecatch.jpg", true],
    ["https://blogger.example/img/b/R29vZ2xlQVFSZGFkYWRhZGFkYWRhZGFkYWRhZGFkYWRhZA/s1600/dock.jpg", false],
    ["https://site.example/qr-code.png", true],
    ["data:image/png;base64,xx", true],
  ])("isSkippedImageUrl(%s) = %s", (url, skip) => expect(isSkippedImageUrl(url)).toBe(skip));

  it("one image in several sizes has one stem", () => {
    expect(imageStem("https://s.example/a/dock-300x200.jpg")).toBe(imageStem("https://s.example/a/dock.jpg?ver=2"));
    expect(imageStem("https://bp.example/x/s1600/dock.jpg")).toBe(imageStem("https://bp.example/x/w1200-h630-p-k-no-nu/dock.jpg"));
  });
});
