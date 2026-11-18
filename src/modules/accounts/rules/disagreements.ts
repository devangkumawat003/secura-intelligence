import type { Confidence, DfrStage, SourceTier } from "@/modules/claims";
import { STAGE_WORDS } from "@/shared/ui/words";

/**
 * Disagreement band (Dock Radar pattern 2, bugs fixed): where the sources
 * about one agency really differ. Pure; the caller passes the agency's
 * non-archived facts with their proof. Three kinds:
 *  (a) dock facts: different counts for the same dock, or different
 *      vendor/model, between DIFFERENT facts from DIFFERENT sources
 *      (one source listing two models is not a conflict);
 *  (b) stage: the proven stage vs a newer "probably true" different stage;
 *  (c) a fact where a source disagrees (disputed, contradicted, or quotes on
 *      both sides).
 * Source names are plain (page title, else publisher), never table names.
 */

export type DisagreementProof = {
  /** Saved page id: two proofs from the same page are the same source. */
  sourceId: string;
  stance: "supports" | "contradicts";
  quote: string;
  tier: SourceTier;
  pageTitle: string | null;
  publisher: string | null;
  /** Display date of the page ("14 May 2026"). */
  date: string | null;
};

export type DisagreementFact = {
  id: string;
  claimType: string;
  /** The fact as one plain sentence. */
  sentence: string;
  confidence: Confidence;
  disputed: boolean;
  stage: DfrStage | null;
  /** ISO day of the event (for "newer"), and its display text. */
  eventDateIso: string | null;
  eventDate: string | null;
  /** dock_deployment values; null for other kinds. */
  dock: { vendor: string | null; model: string | null; count: number | null; site: string | null } | null;
  proof: DisagreementProof[];
};

export type DisagreementInput = {
  facts: DisagreementFact[];
  /** The fact that sets the agency's stage, when known; else the newest proven stage fact is used. */
  provenStageFactId?: string | null;
};

export type DisagreementSide = { text: string; from: string; when: string | null; factId: string };

export type Disagreement = {
  what: string;
  /** The fact to open to decide. */
  factId: string;
  sides: DisagreementSide[];
};

const TIER_RANK: Record<SourceTier, number> = { primary: 3, strong: 2, weak: 1 };
const QUOTE_MAX = 160;

const norm = (s: string | null) => (s ?? "").trim().toLowerCase().replace(/\s+/g, " ");
const month = (iso: string | null) => (iso ? iso.slice(0, 7) : "");
const clip = (s: string) => (s.length > QUOTE_MAX ? `${s.slice(0, QUOTE_MAX - 1).trimEnd()}…` : s);

function sourceName(p: DisagreementProof): string {
  return p.pageTitle?.trim() || p.publisher?.trim() || "an unnamed page";
}

/** Strongest proof on one side, newest first among equals (input order breaks ties). */
function best(proof: DisagreementProof[], stance: DisagreementProof["stance"]): DisagreementProof | null {
  const side = proof.filter((p) => p.stance === stance);
  return side.reduce<DisagreementProof | null>((b, p) => (!b || TIER_RANK[p.tier] > TIER_RANK[b.tier] ? p : b), null);
}

function sideOf(fact: DisagreementFact, text: string, stance: DisagreementProof["stance"] = "supports"): DisagreementSide {
  const p = best(fact.proof, stance);
  return { text, from: p ? sourceName(p) : "no source yet", when: p?.date ?? fact.eventDate, factId: fact.id };
}

function supportingSources(f: DisagreementFact): Set<string> {
  return new Set(f.proof.filter((p) => p.stance === "supports").map((p) => p.sourceId));
}

/** True when one source backs both facts (it lists both, so they do not conflict). */
function shareSource(a: DisagreementFact, b: DisagreementFact): boolean {
  const sa = supportingSources(a);
  return [...supportingSources(b)].some((s) => sa.has(s));
}

type Dock = NonNullable<DisagreementFact["dock"]>;

/** Different vendor, or same vendor and different model (unknown matches anything). */
function differentModel(a: Dock, b: Dock): boolean {
  if (norm(a.vendor) && norm(b.vendor) && norm(a.vendor) !== norm(b.vendor)) return true;
  return Boolean(norm(a.model) && norm(b.model) && norm(a.model) !== norm(b.model));
}

function dockText(d: Dock): string {
  const what = [d.vendor, d.model].filter((s) => s && s.trim()).join(" ") || "drone docks";
  const qty = d.count !== null ? `${d.count} × ${what}` : what;
  return d.site?.trim() ? `${qty} at ${d.site.trim()}` : qty;
}

/** Pairs of facts that conflict, gathered into one disagreement (one side per fact). */
function collect<T extends DisagreementFact>(
  facts: T[],
  conflicts: (a: T, b: T) => boolean,
  text: (f: T) => string,
  what: string,
): Disagreement | null {
  const involved: T[] = [];
  for (let i = 0; i < facts.length; i++) {
    for (let j = i + 1; j < facts.length; j++) {
      const a = facts[i];
      const b = facts[j];
      if (!a || !b || !conflicts(a, b)) continue;
      if (!involved.includes(a)) involved.push(a);
      if (!involved.includes(b)) involved.push(b);
    }
  }
  const first = involved[0];
  if (!first) return null;
  return { what, factId: first.id, sides: involved.map((f) => sideOf(f, text(f))) };
}

function dockDisagreements(facts: DisagreementFact[]): Disagreement[] {
  const docks = facts.filter((f): f is DisagreementFact & { dock: Dock } => f.claimType === "dock_deployment" && f.dock !== null);
  const out: Disagreement[] = [];

  const models = collect(
    docks,
    (a, b) => differentModel(a.dock, b.dock) && !shareSource(a, b),
    (f) => dockText(f.dock),
    "Sources name different docks",
  );
  if (models) out.push(models);

  const counts = collect(
    docks,
    (a, b) => {
      if (differentModel(a.dock, b.dock)) return false;
      if (norm(a.dock.site) && norm(b.dock.site) && norm(a.dock.site) !== norm(b.dock.site)) return false;
      if (a.dock.count === null || b.dock.count === null || a.dock.count === b.dock.count) return false;
      if (month(a.eventDateIso) && month(b.eventDateIso) && month(a.eventDateIso) !== month(b.eventDateIso)) return false;
      return !shareSource(a, b);
    },
    (f) => dockText(f.dock),
    "Sources give different numbers of docks",
  );
  if (counts) out.push(counts);
  return out;
}

function stageDisagreement(facts: DisagreementFact[], provenId: string | null | undefined): Disagreement | null {
  const stages = facts.filter((f) => f.claimType === "stage" && f.stage);
  const proven =
    stages.find((f) => f.id === provenId && f.confidence === "verified") ??
    stages
      .filter((f) => f.confidence === "verified")
      .sort((a, b) => month(b.eventDateIso).localeCompare(month(a.eventDateIso)))[0];
  if (!proven?.stage) return null;
  const newer = stages
    .filter((f) => f.confidence === "likely" && f.stage !== proven.stage && month(f.eventDateIso) > month(proven.eventDateIso))
    .sort((a, b) => month(b.eventDateIso).localeCompare(month(a.eventDateIso)))[0];
  if (!newer?.stage) return null;
  const label = (s: DfrStage) => STAGE_WORDS[s].label;
  return {
    what: `Stage: proven “${label(proven.stage)}”, but a newer source says “${label(newer.stage)}”`,
    factId: newer.id,
    sides: [
      sideOf(proven, `Proven: ${label(proven.stage)}${proven.eventDate ? ` (${proven.eventDate})` : ""}`),
      sideOf(newer, `Probably true: ${label(newer.stage)}${newer.eventDate ? ` (${newer.eventDate})` : ""}`),
    ],
  };
}

function factDisagreements(facts: DisagreementFact[]): Disagreement[] {
  const out: Disagreement[] = [];
  for (const f of facts) {
    const agree = best(f.proof, "supports");
    const disagree = best(f.proof, "contradicts");
    if (!disagree) continue;
    if (!(f.disputed || f.confidence === "sources_disagree" || agree)) continue;
    const sides: DisagreementSide[] = [];
    if (agree) sides.push(sideOf(f, `Agrees: “${clip(agree.quote)}”`, "supports"));
    sides.push(sideOf(f, `Disagrees: “${clip(disagree.quote)}”`, "contradicts"));
    out.push({ what: f.sentence, factId: f.id, sides });
  }
  return out;
}

/** Every real disagreement about one agency, docks first, then stage, then single facts. Empty when nothing differs. */
export function findDisagreements(input: DisagreementInput): Disagreement[] {
  const stage = stageDisagreement(input.facts, input.provenStageFactId);
  return [...dockDisagreements(input.facts), ...(stage ? [stage] : []), ...factDisagreements(input.facts)];
}
