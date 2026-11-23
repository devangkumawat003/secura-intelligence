import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { computeConfidence, type EvidenceInput } from "@/modules/claims";
import {
  addEvidence,
  addItem,
  cleanupRun,
  newAccount,
  newClaim,
  readClaim,
  runDbTests,
  signInAs,
  type Db,
  type Tier,
} from "./helpers";

/**
 * SQL ↔ TS parity for rules 9.1/9.2 (CLAUDE.md: "a parity test checks the two
 * agree"). Each scenario is built through the RPCs as a member; the label and
 * disputed flag recompute_confidence() caches must equal computeConfidence().
 * Mirrors src/modules/claims/rules/confidence.test.ts.
 */

type Scenario = {
  name: string;
  /** Pages: key → tier, optionally a copy of another (root) key. */
  items: Record<string, { tier: Tier; copyOf?: string }>;
  evidence: { item: string; stance?: "supports" | "contradicts"; quote?: string }[];
  /** Mark copies only after the evidence is in (exercises the origin trigger). */
  linkAfterEvidence?: boolean;
  expected: { label: string; disputed: boolean };
};

const sup = (item: string, quote?: string) => ({ item, stance: "supports" as const, quote });
const con = (item: string, quote?: string) => ({ item, stance: "contradicts" as const, quote });

const SCENARIOS: Scenario[] = [
  { name: "no evidence → unverified", items: {}, evidence: [], expected: { label: "single_weak_source", disputed: false } },
  { name: "Primary alone → confirmed", items: { a: { tier: "primary" } }, evidence: [sup("a")], expected: { label: "verified", disputed: false } },
  { name: "Strong alone → verified (9.1 v6, owner decision 28)", items: { a: { tier: "strong" } }, evidence: [sup("a")], expected: { label: "verified", disputed: false } },
  { name: "Weak alone → unverified", items: { a: { tier: "weak" } }, evidence: [sup("a")], expected: { label: "single_weak_source", disputed: false } },
  {
    name: "three Weak origins → unverified",
    items: { a: { tier: "weak" }, b: { tier: "weak" }, c: { tier: "weak" } },
    evidence: [sup("a"), sup("b"), sup("c")],
    expected: { label: "single_weak_source", disputed: false },
  },
  {
    name: "two Strong, different origins → confirmed",
    items: { a: { tier: "strong" }, b: { tier: "strong" } },
    evidence: [sup("a"), sup("b")],
    expected: { label: "verified", disputed: false },
  },
  {
    name: "two Strong, same origin (translation) → verified (one origin is enough since 9.1 v6)",
    items: { a: { tier: "strong" }, b: { tier: "strong", copyOf: "a" } },
    evidence: [sup("a"), sup("b")],
    expected: { label: "verified", disputed: false },
  },
  {
    name: "three copies of one press release count once → verified (one origin is enough since 9.1 v6)",
    items: { pr: { tier: "strong" }, c1: { tier: "strong", copyOf: "pr" }, c2: { tier: "strong", copyOf: "pr" }, c3: { tier: "strong", copyOf: "pr" } },
    evidence: [sup("c1"), sup("c2"), sup("c3")],
    expected: { label: "verified", disputed: false },
  },
  {
    name: "origin counts at its best item's tier (Weak root + Strong copy + other Strong) → confirmed",
    items: { root: { tier: "weak" }, copy: { tier: "strong", copyOf: "root" }, other: { tier: "strong" } },
    evidence: [sup("root"), sup("copy"), sup("other")],
    expected: { label: "verified", disputed: false },
  },
  {
    name: "worked trace 10.5: Strong + its translation + agency Primary → confirmed",
    items: { i101: { tier: "strong" }, i103: { tier: "strong", copyOf: "i101" }, i104: { tier: "primary" } },
    evidence: [sup("i101"), sup("i103"), sup("i104")],
    expected: { label: "verified", disputed: false },
  },
  {
    name: "copy marked after evidence drops two Strong to one origin → still verified (9.1 v6)",
    items: { a: { tier: "strong" }, b: { tier: "strong", copyOf: "a" } },
    evidence: [sup("a"), sup("b")],
    linkAfterEvidence: true,
    expected: { label: "verified", disputed: false },
  },
  ...(
    [
      ["primary", "primary", "sources_disagree", false],
      ["strong", "primary", "sources_disagree", false],
      ["strong", "strong", "sources_disagree", false],
      ["primary", "weak", "verified", true],
      ["primary", "strong", "verified", true],
      ["strong", "weak", "verified", true],
      ["weak", "weak", "sources_disagree", false],
    ] as const
  ).map(
    ([s, c, label, disputed]): Scenario => ({
      name: `${s} support vs ${c} contradiction → ${label}${disputed ? ", disputed" : ""}`,
      items: { s: { tier: s }, c: { tier: c } },
      evidence: [sup("s"), con("c")],
      expected: { label, disputed },
    }),
  ),
  {
    name: "contradiction with no support → contradicted",
    items: { c: { tier: "weak" } },
    evidence: [con("c")],
    expected: { label: "sources_disagree", disputed: false },
  },
  {
    name: "Strong contradiction beats two Strong origins → contradicted",
    items: { a: { tier: "strong" }, b: { tier: "strong" }, c: { tier: "strong" } },
    evidence: [sup("a"), sup("b"), con("c")],
    expected: { label: "sources_disagree", disputed: false },
  },
  {
    name: "one Primary page both supports and contradicts → contradicted",
    items: { p: { tier: "primary" } },
    evidence: [sup("p"), con("p", "The pilot ended.")],
    expected: { label: "sources_disagree", disputed: false },
  },
  {
    // Tiers are taken per stance: the contradicting side has only the Weak copy.
    name: "a Weak copy of a supporting Primary root contradicts at Weak tier → confirmed, disputed",
    items: { root: { tier: "primary" }, copy: { tier: "weak", copyOf: "root" }, s: { tier: "primary" } },
    evidence: [sup("s"), sup("root"), con("copy", "No drones were deployed.")],
    expected: { label: "verified", disputed: true },
  },
];

describe.skipIf(!runDbTests)("confidence parity: recompute_confidence() ≡ computeConfidence()", () => {
  let member: Db;
  let account: string;

  beforeAll(async () => {
    member = await signInAs("member");
    account = await newAccount(member);
  }, 30_000);

  afterAll(() => cleanupRun(), 120_000);

  it("covers at least 12 scenarios", () => {
    expect(SCENARIOS.length).toBeGreaterThanOrEqual(12);
  });

  it.each(SCENARIOS.map((s, i) => [s.name, i] as const))("%s", async (_name, index) => {
    const scenario = SCENARIOS[index];
    if (!scenario) throw new Error("missing scenario");

    const ids = new Map<string, string>();
    for (const key of Object.keys(scenario.items)) {
      const { item_id } = await addItem(member, `parity/${index}/${key}`, scenario.items[key]?.tier ?? "weak");
      ids.set(key, item_id);
    }
    const id = (key: string) => {
      const v = ids.get(key);
      if (!v) throw new Error(`unknown item ${key}`);
      return v;
    };
    const linkCopies = async () => {
      for (const [key, item] of Object.entries(scenario.items)) {
        if (!item.copyOf) continue;
        const { error } = await member.rpc("set_item_origin", {
          p_item_id: id(key),
          p_origin_item_id: id(item.copyOf),
          p_derivation: "copy",
        });
        if (error) throw new Error(`set_item_origin ${key}: ${error.message}`);
      }
    };

    if (!scenario.linkAfterEvidence) await linkCopies();
    const claim = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });
    for (const e of scenario.evidence) {
      await addEvidence(member, claim, id(e.item), e.stance ?? "supports", e.quote ?? "The unit is operating docked drones.");
    }
    if (scenario.linkAfterEvidence) await linkCopies();

    const inputs: EvidenceInput[] = scenario.evidence.map((e) => {
      const copyOf = scenario.items[e.item]?.copyOf;
      return {
        sourceItemId: id(e.item),
        originItemId: copyOf ? id(copyOf) : null,
        tier: scenario.items[e.item]?.tier ?? "weak",
        stance: e.stance ?? "supports",
        quote: e.quote ?? "The unit is operating docked drones.",
      };
    });
    const ts = computeConfidence(inputs);
    const sql = await readClaim(member, claim);

    expect({ label: ts.label, disputed: ts.disputed }).toEqual(scenario.expected);
    expect({ label: sql.confidence, disputed: sql.disputed }).toEqual({ label: ts.label, disputed: ts.disputed });
  }, 60_000);
});
