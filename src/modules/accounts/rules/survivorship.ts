import { tierRank, type SourceTier } from "@/modules/claims";

/**
 * FR-ACCT-10 / G.5 survivorship: when sources disagree on an account or
 * person field, a manual edit wins and locks the field; otherwise a Primary
 * source beats Strong and Weak; otherwise the most recent wins.
 */

export type FieldCandidate<T> = {
  value: T;
  origin: "manual" | "source";
  /** Required when origin is "source". */
  tier?: SourceTier;
  observedAt: Date;
  sourceItemId?: string;
};

export function pickSurvivor<T>(candidates: readonly FieldCandidate<T>[]): FieldCandidate<T> | null {
  if (candidates.length === 0) return null;
  const rank = (c: FieldCandidate<T>) => (c.origin === "manual" ? 4 : tierRank(c.tier ?? "weak"));
  return [...candidates].sort(
    (a, b) => rank(b) - rank(a) || b.observedAt.getTime() - a.observedAt.getTime(),
  )[0]!; // non-empty: checked above
}

/**
 * Write RPCs skip fields in `locked_fields` unless the actor is a person
 * (G.4). A person's write to a field also locks it.
 */
export function canWriteField(input: { field: string; lockedFields: readonly string[]; actorIsPerson: boolean }): boolean {
  return input.actorIsPerson || !input.lockedFields.includes(input.field);
}
