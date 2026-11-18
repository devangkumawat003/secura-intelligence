import { describe, expect, it } from "vitest";
import { isNewsFeedText } from "./google-news";

describe("isNewsFeedText (a 200 that is not a feed is a failed search, Phase 4)", () => {
  const rows: [string, string, boolean][] = [
    ["RSS with items", `<?xml version="1.0"?><rss version="2.0"><channel><item><title>x</title></item></channel></rss>`, true],
    ["empty RSS (no stories) is still a feed", `<?xml version="1.0"?><rss version="2.0"><channel><title>none</title></channel></rss>`, true],
    ["Atom", `<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"></feed>`, true],
    ["a consent page", `<!doctype html><html><head><title>Before you continue to Google</title></head><body>…</body></html>`, false],
    ["empty answer", "", false],
  ];
  it.each(rows)("%s", (_n, text, want) => {
    expect(isNewsFeedText(text)).toBe(want);
  });
});
