/**
 * The group key of an AI suggestion (`research_answer.group_key`, remediation plan Phase 3 item 1, 19 Nov 2026).
 * Rows that make one fact share a key; the key carries the run, the agency the rows belong to (an account, or the
 * pending name a parked row waits under) and the reader's group. A row the reader put in no group is a fact of its
 * own (prompt: "Rows that make one fact share a group"), so it gets its own key from its position in the agency's
 * answers. Before, every ungrouped row of a run shared `ai:<run>:row`, so different people's or docks' facts merged in
 * review and the first row won; and two agencies on one page shared their group names.
 */
export function aiGroupKey(k: { runId: string; ownerId: string; group: string | null | undefined; index: number }): string {
  const group = k.group?.trim();
  return `ai:${k.runId}:${k.ownerId}:${group ? group : `row-${k.index + 1}`}`;
}

/** The owner part of a key: the account, else the pending name (mention) a parked row waits under. */
export const aiGroupOwner = (accountId: string | null | undefined, mentionId: string | null | undefined): string =>
  accountId ? accountId : `m-${mentionId ?? "none"}`;
