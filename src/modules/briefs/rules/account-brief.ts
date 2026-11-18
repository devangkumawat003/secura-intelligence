/**
 * The Account Brief (docs/design/intelligence-artifacts.md): a short summary
 * card built only from accepted facts, every bullet citing the claim ids it
 * rests on. Uncited bullets are dropped (Dock Radar's validateBrief). It is
 * never stored as fact and is regenerated whenever the facts change. Pure.
 * This version is deterministic (no model call); an AI-written version with
 * the same validation can replace the text while keeping the citations.
 */
export type BriefFact = {
  claimId: string;
  claimType: string;
  sentence: string;
  when: string | null;
  confidence: "verified" | "likely" | "single_weak_source" | "sources_disagree";
  confidenceWord: string;
  personName: string | null;
};

export type BriefBullet = { text: string; claimIds: string[]; kind: "dock" | "stage" | "money" | "people" | "other" | "warning" };

export type AccountBriefView = { bullets: BriefBullet[]; factsUsed: number; contradicted: number };

const RANK = { verified: 0, likely: 1, single_weak_source: 2, sources_disagree: 3 } as const;

/** Drops every bullet without a citation, and citations that are not among the facts. */
export function validateBrief(bullets: BriefBullet[], facts: BriefFact[]): BriefBullet[] {
  const known = new Set(facts.map((f) => f.claimId));
  return bullets.map((b) => ({ ...b, claimIds: b.claimIds.filter((id) => known.has(id)) })).filter((b) => b.claimIds.length > 0);
}

export function accountBrief(facts: BriefFact[]): AccountBriefView {
  const usable = facts.filter((f) => f.confidence !== "sources_disagree").sort((a, b) => RANK[a.confidence] - RANK[b.confidence]);
  const contradicted = facts.filter((f) => f.confidence === "sources_disagree");
  const bullets: BriefBullet[] = [];
  const word = (f: BriefFact) => `${f.sentence}${f.when ? ` (${f.when})` : ""} — ${f.confidenceWord}`;

  const docks = usable.filter((f) => f.claimType === "dock_deployment");
  for (const f of docks.slice(0, 2)) bullets.push({ text: word(f), claimIds: [f.claimId], kind: "dock" });
  const stage = usable.find((f) => f.claimType === "stage");
  if (stage) bullets.push({ text: word(stage), claimIds: [stage.claimId], kind: "stage" });
  for (const f of usable.filter((f) => f.claimType === "tender" || f.claimType === "grant").slice(0, 2)) bullets.push({ text: word(f), claimIds: [f.claimId], kind: "money" });
  const people = usable.filter((f) => f.claimType === "person_role");
  if (people.length) {
    bullets.push({
      text: `People with a proven role: ${people.slice(0, 4).map((f) => `${f.personName ?? "someone"} (${f.confidenceWord})`).join(", ")}${people.length > 4 ? ` and ${people.length - 4} more` : ""}.`,
      claimIds: people.slice(0, 4).map((f) => f.claimId),
      kind: "people",
    });
  }
  for (const f of usable.filter((f) => f.claimType === "initiative").slice(0, 2)) bullets.push({ text: word(f), claimIds: [f.claimId], kind: "other" });
  if (contradicted.length) {
    bullets.push({ text: `Sources disagree on ${contradicted.length} fact${contradicted.length === 1 ? "" : "s"}: ${contradicted.slice(0, 2).map((f) => f.sentence).join("; ")}.`, claimIds: contradicted.slice(0, 2).map((f) => f.claimId), kind: "warning" });
  }
  const valid = validateBrief(bullets, facts);
  return { bullets: valid, factsUsed: new Set(valid.flatMap((b) => b.claimIds)).size, contradicted: contradicted.length };
}
