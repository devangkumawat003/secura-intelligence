import { describe, expect, it } from "vitest";
import { blockDomain, blockNorm, unaccent, websiteMatches } from "./normalise";
import { blockedByLine, blockTargetHref, formatDay, reasonWord } from "./vocab";

// Owner decision 6 / S-local-8: TS twins of f_block_norm and f_block_domain.
describe("blockNorm (f_block_norm twin)", () => {
  it.each([
    ["GRT Drones Ltd", "grt drones ltd"],
    ["  GRT   Drones\tLtd  ", "grt drones ltd"],
    ["Polícia Judiciária", "policia judiciaria"],
    ["ÉCOLE  Nationale", "ecole nationale"],
    ["São Paulo\n Police", "sao paulo police"],
    ["Straße Ørsted Łódź", "strasse orsted lodz"],
    ["\tTabbed", " tabbed"], // btrim removes spaces only; the tab becomes one space (same as SQL)
    ["   ", null],
    ["", null],
    [null, null],
  ])("%j → %j", (input, expected) => {
    expect(blockNorm(input)).toBe(expected);
  });
});

describe("blockDomain (f_block_domain twin)", () => {
  it.each([
    ["https://www.Example.com/path?q=1", "example.com"],
    ["http://news.grt.pt:8080/a", "news.grt.pt"],
    ["grt.pt", "grt.pt"],
    ["www.grt.pt/about", "grt.pt"],
    ["  HTTPS://WWW.GRT.PT  ", "grt.pt"],
    ["https://user@host.pt/", "user"], // same quirk as the SQL regex
    ["", null],
    [null, null],
  ])("%j → %j", (input, expected) => {
    expect(blockDomain(input)).toBe(expected);
  });

  it("matches subdomains but not look-alikes", () => {
    expect(websiteMatches("grt.pt", "https://news.grt.pt/x")).toBe(true);
    expect(websiteMatches("grt.pt", "https://www.grt.pt/x")).toBe(true);
    expect(websiteMatches("grt.pt", "https://notgrt.pt/x")).toBe(false);
  });
});

describe("unaccent", () => {
  it("strips combining marks and spells out special letters", () => {
    expect(unaccent("çàéîõü")).toBe("caeiou");
    expect(unaccent("æœß")).toBe("aeoess");
  });
});

describe("blocking screen helpers", () => {
  it("formats days in UTC", () => {
    expect(formatDay("2026-10-30T23:30:00Z")).toBe("30 Oct 2026");
    expect(formatDay(null)).toBeNull();
    expect(formatDay("nope")).toBeNull();
  });

  it("links people and organisations only", () => {
    expect(blockTargetHref({ targetKind: "person", personId: "p", accountId: null })).toBe("/people/p");
    expect(blockTargetHref({ targetKind: "account", personId: null, accountId: "a" })).toBe("/accounts/a");
    expect(blockTargetHref({ targetKind: "website", personId: null, accountId: null })).toBeNull();
  });

  it("says who blocked it, when and why", () => {
    expect(blockedByLine({ blockedByName: "Rohan", blockedAt: "2026-10-30T10:00:00Z", reason: "competitor" })).toBe(
      "blocked by Rohan on 30 Oct 2026: Competitor",
    );
    expect(blockedByLine({ blockedByName: null, blockedAt: null })).toBe("blocked");
    expect(reasonWord("weird")).toBe("Other");
  });
});
