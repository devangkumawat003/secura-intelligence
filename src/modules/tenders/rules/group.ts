/**
 * One procedure, one card: TED publishes a contract notice, then corrections
 * and the award as separate notices, so the same procedure arrives several
 * times. Notices with the same country, buyer and title (accents, case and
 * punctuation aside) are one group; the newest decides the column. Pure.
 */
export type Groupable = { id: string; country: string | null; buyerName: string; title: string; publishedOn: string | null; awardedOn: string | null; firstSeenAt: string };

const norm = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

export const groupKey = (n: Pick<Groupable, "country" | "buyerName" | "title">): string => `${n.country ?? ""}|${norm(n.buyerName)}|${norm(n.title)}`;

const stamp = (n: Groupable) => n.awardedOn ?? n.publishedOn ?? n.firstSeenAt.slice(0, 10);

/** Groups in first-seen order of their newest notice; inside a group, newest first. */
export function groupNotices<T extends Groupable>(rows: readonly T[]): { lead: T; notices: T[] }[] {
  const groups = new Map<string, T[]>();
  for (const r of rows) {
    const k = groupKey(r);
    groups.set(k, [...(groups.get(k) ?? []), r]);
  }
  return [...groups.values()].map((list) => {
    const notices = [...list].sort((a, b) => stamp(b).localeCompare(stamp(a)) || b.firstSeenAt.localeCompare(a.firstSeenAt));
    // `notices` is non-empty: every group holds at least the row that created it.
    return { lead: notices[0] as T, notices };
  });
}
