import { describe, expect, it } from "vitest";
import { computeConfidence, effectiveConfidence, type EvidenceInput } from "./confidence";

/** Rule 9.1 v1–v4: two Strong origins to confirm (the origin-counting cases below). */
const TWO_STRONG = { strongOriginsToConfirm: 2 };

let n = 0;
/** Evidence row helper: `origin` null means the item is its own origin. */
function ev(
  tier: EvidenceInput["tier"],
  opts: Partial<Omit<EvidenceInput, "tier">> = {},
): EvidenceInput {
  n += 1;
  return {
    sourceItemId: opts.sourceItemId ?? `itm-${n}`,
    originItemId: opts.originItemId ?? null,
    tier,
    stance: opts.stance ?? "supports",
    quote: opts.quote ?? "The unit is operating docked drones.",
    counts: opts.counts,
  };
}

describe("9.1 source tiers: is a tier alone enough to confirm?", () => {
  it.each([
    ["Primary alone → Confirmed", [ev("primary")], "verified"],
    ["Strong alone → Verified (9.1 v5, owner 23 Nov 2026: any one source is enough)", [ev("strong")], "verified"],
    ["Weak alone → Unverified (never confirms)", [ev("weak")], "single_weak_source"],
    ["Many Weak origins → still Unverified", [ev("weak"), ev("weak"), ev("weak")], "single_weak_source"],
  ] as const)("%s", (_c, rows, expected) => {
    expect(computeConfidence(rows).label).toBe(expected);
  });
});

describe("9.1 v1–v4 (strongOriginsToConfirm 2): Strong sources from two different origins confirm", () => {
  it("two Strong items with different origins → Confirmed", () => {
    expect(computeConfidence([ev("strong"), ev("strong")], TWO_STRONG).label).toBe("verified");
  });

  it("two Strong items with the SAME origin → Likely, not Confirmed (copies count once)", () => {
    const original = ev("strong", { sourceItemId: "itm-101" });
    const translation = ev("strong", { sourceItemId: "itm-103", originItemId: "itm-101" });
    const result = computeConfidence([original, translation], TWO_STRONG);
    expect(result.label).toBe("likely");
    expect(result.supportingOrigins.strong).toBe(1);
  });

  it("ten copies of one press release count as one source (FR-SRC acceptance)", () => {
    const rows = Array.from({ length: 10 }, (_, i) =>
      ev("strong", { sourceItemId: `copy-${i}`, originItemId: "press-release" }),
    );
    expect(computeConfidence(rows, TWO_STRONG).supportingOrigins.strong).toBe(1);
    expect(computeConfidence(rows, TWO_STRONG).label).toBe("likely");
  });

  it("an origin counts at the tier of its best item", () => {
    // Weak original, Strong copy of it, plus one other Strong origin → 2 Strong origins.
    const weakOriginal = ev("weak", { sourceItemId: "orig" });
    const strongCopy = ev("strong", { originItemId: "orig" });
    expect(computeConfidence([weakOriginal, strongCopy, ev("strong")], TWO_STRONG).label).toBe("verified");
  });

  it("worked trace 10.5: two quotes from one origin → Likely; add the agency press release → Confirmed", () => {
    const itm101 = ev("strong", { sourceItemId: "itm-101" });
    const itm103 = ev("strong", { sourceItemId: "itm-103", originItemId: "itm-101" });
    expect(computeConfidence([itm101, itm103], TWO_STRONG).label).toBe("likely");
    const pressRelease = ev("primary", { sourceItemId: "itm-104" });
    expect(computeConfidence([itm101, itm103, pressRelease], TWO_STRONG).label).toBe("verified");
  });

  it("strongOriginsToConfirm comes from rule_version params", () => {
    const rows = [ev("strong"), ev("strong")];
    expect(computeConfidence(rows, { strongOriginsToConfirm: 3 }).label).toBe("likely");
  });
});

describe("9.2 labels: every counted evidence row has a quote", () => {
  it("evidence with a blank quote is ignored", () => {
    expect(computeConfidence([ev("primary", { quote: "   " })]).label).toBe("single_weak_source");
  });

  it("no evidence → Unverified", () => {
    expect(computeConfidence([]).label).toBe("single_weak_source");
  });
});

describe("9.2 Contradicted: equal or higher tier contradiction wins; lower tier only disputes", () => {
  it.each([
    ["Primary support vs Primary contradiction → Contradicted", "primary", "primary", "sources_disagree", false],
    ["Strong support vs Primary contradiction → Contradicted", "strong", "primary", "sources_disagree", false],
    ["Strong support vs Strong contradiction → Contradicted", "strong", "strong", "sources_disagree", false],
    ["Primary support vs Weak blog contradiction → stays Confirmed, disputed", "primary", "weak", "verified", true],
    ["Primary support vs Strong contradiction → stays Confirmed, disputed", "primary", "strong", "verified", true],
    ["Strong support vs Weak contradiction → stays Verified, disputed (9.1 v5: one Strong origin is enough)", "strong", "weak", "verified", true],
    ["Weak support vs Weak contradiction → Contradicted", "weak", "weak", "sources_disagree", false],
  ] as const)("%s", (_c, supportTier, contraTier, label, disputed) => {
    const result = computeConfidence([ev(supportTier), ev(contraTier, { stance: "contradicts" })]);
    expect(result.label).toBe(label);
    expect(result.disputed).toBe(disputed);
  });

  it("a contradiction with no support → Contradicted", () => {
    expect(computeConfidence([ev("weak", { stance: "contradicts" })]).label).toBe("sources_disagree");
  });

  it("Contradicted takes precedence over Confirmed from two Strong origins", () => {
    const rows = [ev("strong"), ev("strong"), ev("strong", { stance: "contradicts" })];
    expect(computeConfidence(rows).label).toBe("sources_disagree");
  });

  it("one page can give a supporting and a contradicting quote", () => {
    const rows = [
      ev("primary", { sourceItemId: "p1" }),
      ev("primary", { sourceItemId: "p1", stance: "contradicts", quote: "The pilot ended." }),
    ];
    expect(computeConfidence(rows).label).toBe("sources_disagree");
  });
});

describe("9.2 AI-proposed evidence counts only after a person accepts it", () => {
  it("an unaccepted AI Primary quote does not confirm", () => {
    expect(computeConfidence([ev("primary", { counts: false })]).label).toBe("single_weak_source");
  });

  it("an unaccepted AI contradiction does not contradict", () => {
    const rows = [ev("primary"), ev("primary", { stance: "contradicts", counts: false })];
    expect(computeConfidence(rows)).toMatchObject({ label: "verified", disputed: false });
  });
});

describe("FR-SIG-3 override", () => {
  it("override wins and is marked manual", () => {
    expect(effectiveConfidence("likely", "verified")).toEqual({ label: "verified", isManual: true });
  });
  it("no override → computed label", () => {
    expect(effectiveConfidence("likely", null)).toEqual({ label: "likely", isManual: false });
  });
});
