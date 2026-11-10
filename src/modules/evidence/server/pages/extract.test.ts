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
