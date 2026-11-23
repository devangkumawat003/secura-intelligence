import { foldName } from "@/shared/name-fold";

/**
 * Added automatically, grouped (owner, 23 Nov 2026, decision 30): the same fact taken from 9 pages is one row with
 * "9 sources", not 9 rows, and one Keep or Undo decides all of them. Pure; the query gives each item its key.
 *
 * Keys (what counts as "the same fact" on one account):
 * - a person's role fact, contact status or role check: the person (titles are spelled differently on every page);
 * - a dock: maker, model and site, folded; a stage: the stage and its scope;
 * - a tender: its reference, else its title; a grant: its programme;
 * - any other fact: its type and value; an email: the address; a name match: the folded name; the MQL: one row.
 */

export type GroupKeyInput =
  | { kind: "fact"; claimType: string; personId: string | null; stage: string | null; value: Record<string, unknown> | null }
  | { kind: "contact_status" | "employment"; personId: string | null }
  | { kind: "email"; email: string | null }
  | { kind: "name"; raw: string | null }
  | { kind: "lead" };

const f = (v: unknown): string => (typeof v === "string" || typeof v === "number" ? foldName(String(v)) : "");

export function autoAcceptGroupKey(x: GroupKeyInput, fallback: string): string {
  switch (x.kind) {
    case "fact": {
      const v = x.value ?? {};
      if (x.claimType === "person_role" && x.personId) return `person:${x.personId}`;
      if (x.claimType === "dock_deployment") return `dock:${f(v.vendor)}:${f(v.model)}:${f(v.site)}`;
      if (x.claimType === "stage") return `stage:${x.stage ?? ""}:${f(v.scope)}`;
      if (x.claimType === "tender") return `tender:${f(v.reference) || f(v.title)}`;
      if (x.claimType === "grant") return `grant:${f(v.programme)}`;
      const sorted = Object.keys(v)
        .sort()
        .map((k) => `${k}=${f(v[k])}`)
        .join("|");
      return `fact:${x.claimType}:${x.personId ?? ""}:${sorted}`;
    }
    case "contact_status":
    case "employment":
      return x.personId ? `person:${x.personId}` : fallback;
    case "email":
      return x.email ? `email:${x.email.trim().toLowerCase()}` : fallback;
    case "name":
      return x.raw ? `name:${foldName(x.raw)}` : fallback;
    case "lead":
      return "lead";
  }
}

export type GroupableItem = { groupKey: string; kind: string; description: string; source: { host: string | null; date: string | null } | null };

export type AutoAcceptGroup<T extends GroupableItem> = {
  key: string;
  /** The first item's kind; a person's group may mix Fact, Contact status and Role verified. */
  kind: T["kind"];
  /** The shortest description: usually the plainest wording of the fact. */
  description: string;
  items: T[];
  /** Distinct source hosts, newest page first. */
  hosts: string[];
  newestDate: string | null;
};

/** Items grouped by key, in the order the first item of each group appears. */
export function groupAutoAcceptItems<T extends GroupableItem>(items: readonly T[]): AutoAcceptGroup<T>[] {
  const byKey = new Map<string, T[]>();
  for (const i of items) byKey.set(i.groupKey, [...(byKey.get(i.groupKey) ?? []), i]);
  return [...byKey.entries()].map(([key, group]) => {
    const byDate = [...group].sort((a, b) => (b.source?.date ?? "").localeCompare(a.source?.date ?? ""));
    return {
      key,
      kind: group[0]!.kind, // safe: a group has at least one item
      description: [...group].sort((a, b) => a.description.length - b.description.length)[0]!.description,
      items: group,
      hosts: [...new Set(byDate.map((i) => i.source?.host).filter((h): h is string => Boolean(h)))],
      newestDate: byDate[0]?.source?.date ?? null,
    };
  });
}
