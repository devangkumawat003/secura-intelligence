import { describe, expect, it } from "vitest";
import { checkUrlShape, classifyContentType, fetchAndCleanPage, fetchPublicPage, FetchPageError } from "./fetch-page";

const code = async (p: Promise<unknown>) => {
  try {
    await p;
    return "ok";
  } catch (e) {
    return e instanceof FetchPageError ? e.code : String(e);
  }
};

describe("checkUrlShape", () => {
  it.each([
    ["ftp://example.org/x", "invalid_url"],
    ["file:///etc/passwd", "invalid_url"],
    ["javascript:alert(1)", "invalid_url"],
    ["https://user:pw@example.org/", "invalid_url"],
    ["https://example.org:22/", "invalid_url"],
    ["not a url", "invalid_url"],
  ])("%s → %s", (url, expected) => {
    expect(() => checkUrlShape(url)).toThrow(FetchPageError);
    try {
      checkUrlShape(url);
    } catch (e) {
      expect((e as FetchPageError).code).toBe(expected);
    }
  });
  it("accepts normal http(s) addresses", () => {
    expect(checkUrlShape(" https://example.org/a?b=1 ").hostname).toBe("example.org");
    expect(checkUrlShape("http://example.org:8080/").port).toBe("8080");
  });
});

describe("classifyContentType", () => {
  it("accepts html and plain text with charset", () => {
    expect(classifyContentType("text/html; charset=ISO-8859-1")).toEqual({ kind: "html", charset: "iso-8859-1" });
    expect(classifyContentType("text/plain")).toEqual({ kind: "text", charset: null });
    expect(classifyContentType(undefined)).toEqual({ kind: "html", charset: null });
  });
  it("refuses PDFs and other types with a clear error", () => {
    expect(() => classifyContentType("application/pdf")).toThrow(/PDFs can't be saved yet/);
    expect(() => classifyContentType("image/png")).toThrow(/only web pages/);
  });
});

describe("fetchPublicPage refuses non-public targets before connecting", () => {
  it.each([
    "http://127.0.0.1/",
    "http://169.254.169.254/latest/meta-data/",
    "http://[::1]/",
    "http://10.0.0.5:8080/",
    "http://[::ffff:192.168.0.1]/",
  ])("%s", async (url) => {
    expect(await code(fetchPublicPage(url))).toBe("blocked_address");
  });
  it("refuses a name that resolves to loopback", async () => {
    expect(await code(fetchPublicPage("http://localhost/"))).toBe("blocked_address");
  });
});

// Opt-in live check against the public internet (npm test stays offline).
describe.skipIf(!process.env.RUN_NET_TESTS)("live fetch (RUN_NET_TESTS=1)", () => {
  it("fetches, cleans and hashes a real public page", async () => {
    const page = await fetchAndCleanPage("https://www.rfc-editor.org/rfc/rfc9110.html?utm_source=x");
    expect(page.normalizedUrl).not.toContain("utm_source");
    expect(page.contentHash).toMatch(/^[0-9a-f]{64}$/);
    expect(page.text.length).toBeGreaterThan(1000);
    expect(page.title).toBeTruthy();
  }, 30_000);
  it("saves a minimal page (title kept as metadata)", async () => {
    const page = await fetchAndCleanPage("http://example.com/");
    expect(page.title).toBe("Example Domain");
    expect(page.text).toContain("documentation examples");
  }, 30_000);
  it("follows a redirect and re-checks the hop (http → https)", async () => {
    const res = await fetchPublicPage("http://www.rfc-editor.org/rfc/rfc9110.html");
    expect(res.finalUrl.startsWith("https://")).toBe(true);
  }, 30_000);
});
