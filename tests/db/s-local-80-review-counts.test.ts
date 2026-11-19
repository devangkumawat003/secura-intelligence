import { beforeAll, describe, expect, it } from "vitest";
import { anonClient, runDbTests, signInAs, type Db } from "./helpers";

/**
 * S-local-80 (remediation plan Phase 5 item 5): review_counts(p_country) is the one count of what is pending review.
 * - anon is refused (an error, never zeros);
 * - every part is a number and a country's parts never exceed All countries;
 * - each part equals the list its Review queue tab reads with the same filter.
 * Read-only: no rows are written.
 */
type Counts = {
  accounts_with_suggestions: number;
  suggestions: number;
  accounts_added_automatically: number;
  names: number;
  unreadable_pages: number;
  came_back: number;
  event_rows: number;
};
const PARTS: Array<keyof Counts> = ["accounts_with_suggestions", "suggestions", "accounts_added_automatically", "names", "unreadable_pages", "came_back", "event_rows"];

describe.skipIf(!runDbTests)("S-local-80 review_counts", { timeout: 60_000 }, () => {
  let member: Db;
  beforeAll(async () => {
    member = await signInAs("member");
  }, 30_000);

  async function counts(country: string | null): Promise<Counts> {
    const { data, error } = await member.rpc("review_counts", { p_country: country ?? undefined });
    expect(error).toBeNull();
    return data as unknown as Counts;
  }

  it("anon is refused", async () => {
    const { error } = await anonClient().rpc("review_counts", {});
    expect(error).not.toBeNull();
  });

  it("a country never counts more than All countries", async () => {
    const [all, be] = await Promise.all([counts(null), counts("BE")]);
    for (const p of PARTS) {
      expect(typeof all[p]).toBe("number");
      expect(be[p]).toBeLessThanOrEqual(all[p]);
    }
  });

  it("each part equals its tab's list for the same country", async () => {
    const c = await counts("BE");
    const head = { count: "exact" as const, head: true };
    const [queue, auto, names, pages, back] = await Promise.all([
      member.from("v_review_queue").select("account_id", head).eq("country_code", "BE"),
      member.from("v_auto_accept_account").select("account_id", head).eq("country_code", "BE"),
      member.from("v_pending_names").select("name_key", head).eq("country", "BE"),
      member.from("v_unreadable_page").select("source_item_id", head).eq("country", "BE"),
      member.from("v_came_back").select("hit_id", head).eq("country_code", "BE"),
    ]);
    expect(queue.count).toBe(c.accounts_with_suggestions);
    expect(auto.count).toBe(c.accounts_added_automatically);
    expect(names.count).toBe(c.names);
    expect(pages.count).toBe(c.unreadable_pages);
    expect(back.count).toBe(c.came_back);
  });
});
