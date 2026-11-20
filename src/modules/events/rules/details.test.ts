import { describe, expect, it } from "vitest";
import { checkDetail, datesIn, siteOf } from "./details";

describe("S-local-93 checkDetail", () => {
  it.each([
    // field, value, words, page, ok/reason
    ["organiser", "NürnbergMesse GmbH", "Veranstalter: NürnbergMesse GmbH", "https://www.enforcetac.com/en", true],
    ["organiser", "Nurnbergmesse gmbh", "Veranstalter:  NürnbergMesse GmbH", "https://x.org", true],
    ["organiser", "Messe Essen", "Veranstalter: NürnbergMesse GmbH", "https://x.org", "not_in_words"],
    ["venue", "Paris Nord Villepinte", "au Parc des expositions Paris Nord Villepinte", "https://x.org", true],
    ["website", "https://www.enforcetac.com/en", "Enforce Tac 2026", "https://enforcetac.com/en/exhibitors", true],
    ["website", "https://enforcetac.com", "Enforce Tac 2026", "https://www.10times.com/enforce-tac", "other_site"],
    ["website", "enforcetac.com", "Enforce Tac 2026", "https://enforcetac.com", "bad_url"],
    ["website", "https://milipol.com", "Milipol Paris", "https://en.milipol.com/the-show", true],
    ["cfs_url", "https://ess.org/call-for-speakers/", "Call for speakers", "https://www.ess.org/call-for-speakers", true],
    ["cfs_url", "https://ess.org/cfs", "Submit at ess.org/cfs before May", "https://ess.org/news", true],
    ["cfs_url", "https://ess.org/cfs", "Call for speakers is open", "https://ess.org/news", "not_in_words"],
    ["cfs_deadline", "2026-01-15", "Call for speakers closes on 15 January 2026", "https://x.org", true],
    ["cfs_deadline", "2026-05-07", "avant le 7 mai 2026 pour pouvoir rejoindre", "https://x.org", true],
    ["cfs_deadline", "2026-03-31", "Einreichung bis 31. März 2026", "https://x.org", true],
    ["cfs_deadline", "2026-03-31", "Deadline: March 31, 2026", "https://x.org", true],
    ["cfs_deadline", "2026-03-31", "Frist 31.03.2026", "https://x.org", true],
    ["cfs_deadline", "2026-03-31", "Deadline: 31 March", "https://x.org", "date_not_in_words"],
    ["cfs_deadline", "31 March 2026", "Deadline: 31 March 2026", "https://x.org", "bad_date"],
    ["start_date", "2026-10-20", "will be held from 20 to 22 October 2026 at the DECC", "https://x.org", true],
    ["end_date", "2026-10-22", "will be held from 20 to 22 October 2026 at the DECC", "https://x.org", true],
    ["start_date", "2025-11-18", "a lieu du 18 au 20 novembre 2025", "https://x.org", true],
    ["end_date", "2027-06-03", "1.–3. Juni 2027 in Hannover", "https://x.org", true],
    ["start_date", "2026-09-01", "takes place September 1–3, 2026 at Caesars Forum", "https://x.org", true],
    ["end_date", "2026-09-03", "takes place September 1–3, 2026 at Caesars Forum", "https://x.org", true],
    ["start_date", "2026-09-30", "30 September – 2 October 2026", "https://x.org", true],
    ["end_date", "2026-10-02", "30 September – 2 October 2026", "https://x.org", true],
    ["start_date", "2026-05-12", "12.-14.05.2026, Messe Essen", "https://x.org", true],
    ["start_date", "2026-09-01", "September 1–3 at Caesars Forum", "https://x.org", "date_not_in_words"],
    ["end_date", "2027-03-04", "les 3 et 4 mars 2027 à Lyon", "https://x.org", true],
    ["start_date", "2026-01-09", "9. in 10. januarja 2026", "https://x.org", true],
    ["start_date", "2026-05-21", "21. 5. 2026, Brno", "https://x.org", true],
    ["start_date", "2026-11-05", "2026. gada 5. novembrī Rīgā", "https://x.org", true],
    ["start_date", "2026-10-15", "15 Οκτωβρίου 2026 στην Αθήνα", "https://x.org", true],
    ["end_date", "2026-05-06", "2026. május 5-6. Budapest", "https://x.org", true],
    ["start_date", "2026-11-15", "15 listopada 2026", "https://x.org", true],
    ["start_date", "2026-10-15", "15. listopada 2026. u Zagrebu", "https://x.org", true],
    ["start_date", "2026-11-16", "11/16/2026 » 11/19/2026", "https://x.org", true],
    ["end_date", "2027-05-28", "26.–28. 5. 2027, Výstaviště Brno", "https://x.org", true],
    ["start_date", "2028-05-09", "2028: May 9th - 11th", "https://x.org", true],
    ["end_date", "2028-05-18", "eRIC returns May 17 & 18, 2028", "https://x.org", true],
    ["start_date", "2027-11-02", "2–4 November, 2027 at Fira Gran Via", "https://x.org", true],
    ["end_date", "2028-05-11", "2028: May 9th - 11th", "https://x.org", true],
    ["start_date", "2026-09-28", "28. und 29. September 2026", "https://x.org", true],
    ["end_date", "2026-09-16", "15 and 16 September 2026", "https://x.org", true],
    ["start_date", "2026-10-30", "30. oktoobril 2026", "https://x.org", true],
  ] as const)("%s %s in %s (page %s) → %s", (field, value, words, pageUrl, want) => {
    const r = checkDetail({ field, value, words, pageUrl });
    expect(r.ok ? true : r.reason).toBe(want);
  });
});

describe("datesIn / siteOf", () => {
  it("reads several date forms", () => expect(datesIn("from 14 May 2026 to 2026-05-16, deadline 01/04/2026").sort()).toEqual(["2026-04-01", "2026-05-14", "2026-05-16"]));
  it("ignores dates without a year", () => expect(datesIn("closes 14 May")).toEqual([]));
  it("strips www", () => expect(siteOf("https://WWW.Example.com/a")).toBe("example.com"));
});
