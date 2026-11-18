import { describe, expect, it } from "vitest";
import { extractHtmlPage, extractPlainText, siteHost, toIsoDate } from "./extract";

const ARTICLE = `<!doctype html>
<html lang="pt-pt">
<head>
  <title>Guarda Regional do Tejo testa drones | Notícias</title>
  <meta property="og:title" content="Guarda Regional do Tejo testa drones DFR">
  <meta property="og:site_name" content="Jornal do Tejo">
  <meta property="article:published_time" content="2026-05-14T09:30:00+01:00">
  <script>var tracking = "nope";</script>
  <style>p { color: red }</style>
</head>
<body>
  <nav><a href="/">Início</a> <a href="/sobre">Sobre</a></nav>
  <article>
    <h1>Guarda Regional do Tejo testa drones DFR</h1>
    <p>A <strong>Guarda Regional do Tejo</strong> iniciou um piloto de drones
       como primeira resposta em Maio de 2026.</p>
    <p>O comandante Miguel Costa disse que o programa usa
       duas estações DJI Dock 2 em Santarém.</p>
    <p>O piloto termina em Dezembro, e a decisão de compra será tomada no início de 2027
       depois da avaliação independente.</p>
    <ul><li>Duas docas</li><li>Seis pilotos</li></ul>
  </article>
  <footer>© Jornal do Tejo</footer>
</body>
</html>`;

describe("extractHtmlPage", () => {
  const page = extractHtmlPage(ARTICLE, "https://www.jornaldotejo.example/noticias/1?utm_source=x");

  it("reads metadata from <head>", () => {
    expect(page.title).toBe("Guarda Regional do Tejo testa drones DFR");
    expect(page.publisher).toBe("Jornal do Tejo");
    expect(page.publishDate).toBe("2026-05-14");
    expect(page.language).toBe("pt-PT");
  });

  it("keeps paragraph breaks and joins wrapped lines", () => {
    expect(page.text).toContain(
      "A Guarda Regional do Tejo iniciou um piloto de drones como primeira resposta em Maio de 2026.\n\nO comandante Miguel Costa",
    );
    expect(page.text).not.toMatch(/\n{3,}/);
  });

  it("drops scripts, styles and navigation", () => {
    expect(page.text).not.toContain("tracking");
    expect(page.text).not.toContain("color: red");
    expect(page.text).not.toContain("Início");
  });

  it("falls back to host and <time> when meta tags are missing", () => {
    const p = extractHtmlPage(
      `<html><head><title>Short</title></head><body><p>Hello <time datetime="2025-02-03">3 Feb</time></p></body></html>`,
      "https://www.example.org/a",
    );
    expect(p.publisher).toBe("example.org");
    expect(p.publishDate).toBe("2025-02-03");
    expect(p.language).toBeNull();
    expect(p.text).toContain("Hello 3 Feb");
  });
});

describe("JSON-LD datePublished", () => {
  it("reads datePublished from a JSON-LD @graph when no meta tag has a date", () => {
    const p = extractHtmlPage(
      `<html><head><title>T</title><script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebPage"},{"@type":"NewsArticle","datePublished":"2024-03-01T08:00:00+01:00"}]}</script></head><body><p>Body</p></body></html>`,
      "https://news.example.org/a",
    );
    expect(p.publishDate).toBe("2024-03-01");
  });

  it("skips a broken JSON-LD block", () => {
    const p = extractHtmlPage(
      `<html><head><script type="application/ld+json">{not json</script><script type="application/ld+json">[{"datePublished":"2023-06-09"}]</script></head><body><p>x</p></body></html>`,
      "https://news.example.org/b",
    );
    expect(p.publishDate).toBe("2023-06-09");
  });

  it("keeps the meta tag ahead of JSON-LD", () => {
    const p = extractHtmlPage(
      `<html><head><meta property="article:published_time" content="2026-01-02"><script type="application/ld+json">{"datePublished":"2020-01-01"}</script></head><body><p>x</p></body></html>`,
      "https://news.example.org/c",
    );
    expect(p.publishDate).toBe("2026-01-02");
  });
});

describe("extractPlainText", () => {
  it("uses the first line as the title", () => {
    const p = extractPlainText("\r\n  Title line \r\n\r\n\r\nBody  text", "https://example.org/x.txt");
    expect(p.title).toBe("Title line");
    expect(p.text).toBe("Title line\n\nBody text");
  });
});

describe("toIsoDate / siteHost", () => {
  it.each([
    ["2026-05-14T09:30:00+01:00", "2026-05-14"],
    ["2026-02-30", null],
    ["14 May 2026", "2026-05-14"],
    ["garbage", null],
    ["1850-01-01", null],
    [null, null],
  ])("%s → %s", (input, out) => {
    expect(toIsoDate(input)).toBe(out);
  });
  it("strips www", () => {
    expect(siteHost("https://www.a.example/x")).toBe("a.example");
    expect(siteHost("not a url")).toBeNull();
  });
});

describe("ROT47-scrambled paywall paragraphs (BLOX CMS, 18 Nov 2026)", () => {
  // "<p>The department already has purchased drone docking stations from Skydio, said the police chief.</p>", ROT47.
  const scrambled = "kAm%96 56A2CE>6?E 2=C625J 92D AFC492D65 5C@?6 5@4<:?8 DE2E:@?D 7C@> $<J5:@[ D2:5 E96 A@=:46 49:67]k^Am";
  const plain = "At the center of conversations about police drones are questions from the public about privacy.";

  it("decodes the scrambled line of a plain-text page and keeps the rest as it was", () => {
    const p = extractPlainText(`${plain}\n\n${scrambled}`, "https://pantagraph.com/x.txt");
    expect(p.text.split("\n\n")).toEqual([plain, "The department already has purchased drone docking stations from Skydio, said the police chief."]);
  });

  it("decodes it in an HTML article", () => {
    const html = `<html><body><article><h1>Police drones</h1><p>${plain}</p><p>${scrambled.replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p></article></body></html>`;
    const p = extractHtmlPage(html, "https://pantagraph.com/news/a.html");
    expect(p.text).toContain(plain);
    expect(p.text).toContain("The department already has purchased drone docking stations from Skydio");
    expect(p.text).not.toContain("kAm");
  });
});
