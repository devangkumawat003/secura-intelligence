import "server-only";
import type { Json } from "@/shared/db/types";
import { selectAll } from "@/shared/paging";
import { escapeLike, matchPerson, type PersonCandidate } from "../rules/person-match";
import { checkQuote } from "../rules/quote-check";
import type { Db } from "./db";

export type MarkedName = { accountId: string | null; personId: string | null; marked: boolean; mentionId: string | null; pending: boolean };

/** Marks a name on the page once (a mention through `add_mention`); returns the record it resolved to, if any. */
export async function markName(
  db: Db,
  itemId: string,
  text: string,
  kind: "account" | "person",
  textOnPage: string,
  country: string | null,
  extra: Record<string, string> = {},
): Promise<MarkedName> {
  const none: MarkedName = { accountId: null, personId: null, marked: false, mentionId: null, pending: false };
  const hit = checkQuote({ pageText: textOnPage, quote: text });
  if (!hit.found) return none;
  const { data: existing } = await db
    .from("mention")
    .select("id, resolved_account_id, resolved_person_id, resolution")
    .eq("source_item_id", itemId)
    .eq("entity_kind", kind)
    .ilike("raw_text", escapeLike(text))
    .limit(1)
    .maybeSingle();
  if (existing) return { accountId: existing.resolved_account_id, personId: existing.resolved_person_id, marked: true, mentionId: existing.id, pending: existing.resolution === "proposed" || existing.resolution === "review" };
  const context: Json = { ...(country ? { country } : {}), ...extra };
  const { data, error } = await db.rpc("add_mention", {
    p_entity_kind: kind,
    p_raw_text: textOnPage.slice(hit.start, hit.end),
    p_source_item_id: itemId,
    p_text_prefix: textOnPage.slice(Math.max(0, hit.start - 30), hit.start) || undefined,
    p_text_suffix: textOnPage.slice(hit.end, hit.end + 30) || undefined,
    p_context: context,
  });
  const row = data?.[0];
  if (error || !row) return none;
  const { data: m } = await db.from("mention").select("resolved_account_id, resolved_person_id, resolution").eq("id", row.mention_id).maybeSingle();
  return { accountId: m?.resolved_account_id ?? null, personId: m?.resolved_person_id ?? null, marked: true, mentionId: row.mention_id, pending: m?.resolution === "proposed" || m?.resolution === "review" };
}

type PersonEmbed = { full_name: string; native_name: string | null; country_code: string | null; merged_into_id: string | null } | null;

/**
 * The people a name may link to for one account (rules/person-match.ts): everyone with a job (current or past) at
 * the account, and everyone with a job at its parent body or one of its units.
 */
export async function loadPersonCandidates(db: Db, accountId: string): Promise<{ country: string | null; candidates: PersonCandidate[] }> {
  const { data: acc } = await db.from("account").select("country_code, parent_account_id").eq("id", accountId).maybeSingle();
  const { data: units } = await db.from("account").select("id").eq("parent_account_id", accountId).is("merged_into_id", null).limit(500);
  const linkedIds = [...new Set([acc?.parent_account_id ?? null, ...(units ?? []).map((u) => u.id)].filter((id): id is string => !!id && id !== accountId))];
  const candidates: PersonCandidate[] = [];
  const add = (rows: { person_id: string; person: unknown; account?: unknown }[] | null, link: PersonCandidate["link"]) => {
    for (const e of rows ?? []) {
      const p = e.person as PersonEmbed;
      if (!p || p.merged_into_id !== null) continue;
      const jobCountry = (e.account as { country_code: string | null } | null | undefined)?.country_code ?? null;
      candidates.push({ personId: e.person_id, fullName: p.full_name, nativeName: p.native_name, personCountry: p.country_code, link, jobCountry });
    }
  };
  const here = await selectAll((from, to) => db.from("employment").select("person_id, person(full_name, native_name, country_code, merged_into_id)").eq("account_id", accountId).order("id").range(from, to), { what: "people at the account", cap: 50_000 });
  add(here, "this_account");
  for (let i = 0; i < linkedIds.length; i += 100) {
    const chunk = linkedIds.slice(i, i + 100);
    const linked = await selectAll((from, to) => db.from("employment").select("person_id, person(full_name, native_name, country_code, merged_into_id), account(country_code)").in("account_id", chunk).order("id").range(from, to), { what: "people at linked accounts", cap: 50_000 });
    add(linked, "linked_account");
  }
  return { country: acc?.country_code ?? null, candidates };
}

export type PagePerson =
  | { kind: "person"; personId: string }
  | { kind: "waiting"; mentionId: string }
  | { kind: "dropped"; reason: string };

/**
 * A person named on the page for one account: linked by the match rule, else (or when a person already decided this
 * name on this page) its person mention. A pending mention keeps the name's suggestions (S-local-71); a dismissed or
 * blocked name drops them, and a name not on the page cannot be kept.
 */
export async function resolvePagePerson(
  db: Db,
  args: { itemId: string; pageText: string; name: string; accountId: string; people: { country: string | null; candidates: PersonCandidate[] } },
): Promise<PagePerson> {
  const match = matchPerson(args.name, args.people.candidates, { country: args.people.country });
  if (match.kind === "link") return { kind: "person", personId: match.personId };
  const marked = await markName(db, args.itemId, args.name, "person", args.pageText, args.people.country, { source: "ai", account_id: args.accountId });
  if (marked.personId) return { kind: "person", personId: marked.personId };
  if (marked.pending && marked.mentionId) return { kind: "waiting", mentionId: marked.mentionId };
  return { kind: "dropped", reason: marked.marked ? "the person's name is blocked or dismissed" : "the person's name is not on the page" };
}
