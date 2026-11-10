import { describe, expect, it } from "vitest";
import { factWhen, type FactWhenInput } from "./fact-when";

const none: FactWhenInput = { eventDate: null, datePrecision: null, seenDate: null, seenFromPublishDate: false };

describe("factWhen (S-local-12: dates true to the sources)", () => {
  it.each([
    ["stated stage, day", { eventDate: "2026-06-18", datePrecision: "day", kind: "stage" }, "since 18 Jun 2026"],
    ["stated stage, month", { eventDate: "2026-06-01", datePrecision: "month", kind: "stage" }, "since Jun 2026"],
    ["stated stage, year", { eventDate: "2026-01-01", datePrecision: "year", kind: "stage" }, "since 2026"],
    ["stated, default kind reads 'since'", { eventDate: "2026-06-18", datePrecision: "day" }, "since 18 Jun 2026"],
    ["stated other fact, day", { eventDate: "2026-06-18", datePrecision: "day", kind: "other" }, "on 18 Jun 2026"],
    ["stated other fact, month", { eventDate: "2026-06-01", datePrecision: "month", kind: "other" }, "in Jun 2026"],
    ["stated other fact, year", { eventDate: "2026-01-01", datePrecision: "year", kind: "other" }, "in 2026"],
    ["stated wins over seen", { eventDate: "2026-06-18", datePrecision: "day", seenDate: "2026-07-01", seenFromPublishDate: true }, "since 18 Jun 2026"],
    ["seen from an article's publish date", { seenDate: "2026-02-09", seenFromPublishDate: true }, "seen in an article from 9 Feb 2026"],
    ["seen, saved only", { seenDate: "2026-10-30", seenFromPublishDate: false }, "seen on a page saved 30 Oct 2026"],
    ["seen date as a timestamp", { seenDate: "2026-10-30T08:12:00Z", seenFromPublishDate: false }, "seen on a page saved 30 Oct 2026"],
    ["nothing", {}, "date not given"],
  ] as const)("%s", (_case, change, expected) => {
    expect(factWhen({ ...none, ...change })).toBe(expected);
  });
});
