"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { plainParentError } from "./parent-errors";

// FR-ACCT-2: a person sets, changes or removes an account's parent body from
// the account page. One write path: set_account_parent (approver/admin,
// same country unless the parent is a parent_body, cycle trigger, locks the
// field, audited). Universe imports set parents too; the lock means a later
// import never undoes a person's choice.

export type ParentActionResult = { ok: true; message: string } | { ok: false; message: string };
export type ParentCandidate = { id: string; name: string; detail: string | null };

const canChange = (role: string | null) => role === "approver" || role === "admin";

const setSchema = z.object({
  accountId: z.uuid(),
  parentId: z.uuid().nullable(),
  reason: z.string().trim().min(5).max(500),
});

/** Sets (parentId) or removes (null) the parent account, with a reason. */
export async function setParentAction(input: z.input<typeof setSchema>): Promise<ParentActionResult> {
  try {
    const user = await requireUser();
    if (!canChange(user.tokenRole)) return { ok: false, message: "Only an approver or admin can change the parent account." };
    const parsed = setSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Say why (at least 5 characters)." };
    const d = parsed.data;
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_account_parent", {
      p_account_id: d.accountId,
      // null removes the parent; the generated types mark it as a string, but the SQL function accepts null.
      p_parent_id: d.parentId as string,
      p_reason: d.reason,
    });
    if (error) return { ok: false, message: plainParentError(error) };
    revalidatePath("/accounts");
    revalidatePath("/accounts/[id]", "page");
    return { ok: true, message: d.parentId ? "Parent account saved. Imports will not change it." : "Parent account removed." };
  } catch (err) {
    unstable_rethrow(err);
    console.error("accounts: set parent failed", err);
    return { ok: false, message: "Could not change the parent account. Try again." };
  }
}

/** Characters that break PostgREST `or=(…)` / `ilike` syntax. */
const sanitize = (q: string) => q.replace(/[%_,()*\\:"'.]/g, " ").replace(/\s+/g, " ").trim();
const searchSchema = z.object({ accountId: z.uuid(), q: z.string().max(100) });
const idRows = z.array(z.object({ id: z.uuid() }));

/**
 * Accounts that can be this account's parent: same country (or a parent body
 * anywhere), matched by name, native name or alias; never the account itself,
 * one of its units (that would be a loop) or a merged record.
 */
export async function searchParentCandidatesAction(input: z.input<typeof searchSchema>): Promise<ParentCandidate[]> {
  await requireUser();
  const parsed = searchSchema.safeParse(input);
  if (!parsed.success) return [];
  const q = sanitize(parsed.data.q);
  if (q.length < 2) return [];
  const supabase = await createClient();

  const { data: self, error: selfError } = await supabase
    .from("account")
    .select("id, country_code")
    .eq("id", parsed.data.accountId)
    .maybeSingle();
  if (selfError) throw new Error(`Could not load the account: ${selfError.message}`);
  if (!self) return [];

  // The account and all its units, down the tree (a unit can never become its parent).
  const excluded = new Set<string>([self.id]);
  let frontier = [self.id];
  for (let depth = 0; depth < 8 && frontier.length > 0; depth++) {
    const { data, error } = await supabase.from("account").select("id").in("parent_account_id", frontier).limit(1000);
    if (error) throw new Error(`Could not load the units: ${error.message}`);
    frontier = idRows.parse(data).map((r) => r.id).filter((id) => !excluded.has(id));
    for (const id of frontier) excluded.add(id);
  }

  const { data: aliasRows, error: aliasError } = await supabase.from("account_alias").select("account_id").ilike("alias", `%${q}%`).limit(100);
  if (aliasError) throw new Error(`Could not search the names: ${aliasError.message}`);
  const aliasIds = [...new Set(z.array(z.object({ account_id: z.uuid() })).parse(aliasRows).map((r) => r.account_id))];
  const ors = [`canonical_name.ilike.%${q}%`, `native_name.ilike.%${q}%`];
  if (aliasIds.length > 0) ors.push(`id.in.(${aliasIds.join(",")})`);

  let query = supabase
    .from("account")
    .select("id, canonical_name, native_name, country_code, region, kind")
    .is("merged_into_id", null)
    .or(ors.join(","));
  query = self.country_code ? query.or(`country_code.eq.${self.country_code},kind.eq.parent_body`) : query.eq("kind", "parent_body");
  const { data, error } = await query.order("canonical_name").limit(40);
  if (error) throw new Error(`Could not search the accounts: ${error.message}`);

  return z
    .array(
      z.object({
        id: z.uuid(),
        canonical_name: z.string(),
        native_name: z.string().nullable(),
        country_code: z.string().nullable(),
        region: z.string().nullable(),
        kind: z.string(),
      }),
    )
    .parse(data)
    .filter((a) => !excluded.has(a.id))
    .slice(0, 20)
    .map((a) => ({
      id: a.id,
      name: a.canonical_name,
      detail:
        [a.native_name !== a.canonical_name ? a.native_name : null, a.region, a.kind === "parent_body" ? "parent body" : null, a.country_code]
          .filter(Boolean)
          .join(" · ") || null,
    }));
}
