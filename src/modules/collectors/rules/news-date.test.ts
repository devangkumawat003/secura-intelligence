import { describe, expect, it } from "vitest";
import { newsDate } from "./news-date";

describe("newsDate (Firecrawl news result dates)", () => {
  const now = new Date("2026-11-12T12:00:00Z");
  it.each([
    ["3 days ago", "2026-11-09T12:00:00.000Z"],
    ["1 day ago", "2026-11-11T12:00:00.000Z"],
    ["2 weeks ago", "2026-10-29T12:00:00.000Z"],
    ["5 hours ago", "2026-11-12T07:00:00.000Z"],
    ["an hour ago", "2026-11-12T11:00:00.000Z"],
    ["Yesterday", "2026-11-11T12:00:00.000Z"],
    ["2026-11-01", "2026-11-01T00:00:00.000Z"],
    ["", null],
    [null, null],
    ["soon", null],
  ])("%s → %s", (text, iso) => expect(newsDate(text, now)).toBe(iso));
  it("a written date", () => expect(newsDate("Nov 9, 2026", now)?.slice(0, 10)).toBe("2026-11-09"));
});
