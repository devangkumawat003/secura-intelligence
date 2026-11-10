import { z } from "zod";

/**
 * Public-safety operator (P9d), pure. Words from `rule_version
 * 'operator_classes'`: an operator counts when its name holds an `include`
 * phrase as whole words and no `exclude` word (a company or a school never
 * counts, e.g. "Fire Protection LLC"). Only those waivers are saved (FR-SRC-7,
 * capacity before coverage).
 */
export const operatorClassesSchema = z.object({ include: z.array(z.string().min(1)), exclude: z.array(z.string().min(1)) });
export type OperatorClasses = z.infer<typeof operatorClassesSchema>;

/** The same words as the seeded `operator_classes` v1 (migration 20261102160000), used when the rule cannot be read. */
export const DEFAULT_OPERATOR_CLASSES: OperatorClasses = {
  include: ["police", "sheriff", "law enforcement", "public safety", "fire department", "fire district", "fire rescue", "fire protection district", "fire & rescue", "fire and rescue", "fire authority", "county fire", "city fire", "volunteer fire", "rescue squad", "search and rescue", "ems", "emergency medical", "emergency management", "emergency services", "office of emergency", "state patrol", "highway patrol", "state police", "troopers", "marshal", "constable", "department of public safety", "district attorney", "homeland security", "national guard", "corrections"],
  exclude: ["llc", "l.l.c", "inc", "inc.", "corp", "corporation", "company", "ltd", "school", "university", "college", "academy", "drone show", "productions", "media", "consulting", "services llc"],
};

const fold = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

const hasPhrase = (name: string, phrase: string) => {
  const p = fold(phrase);
  return p.length > 0 && ` ${name} `.includes(` ${p} `);
};

export function isPublicSafetyOperator(operator: string, classes: OperatorClasses = DEFAULT_OPERATOR_CLASSES): boolean {
  const name = fold(operator);
  if (!name) return false;
  if (classes.exclude.some((w) => hasPhrase(name, w))) return false;
  return classes.include.some((w) => hasPhrase(name, w));
}
