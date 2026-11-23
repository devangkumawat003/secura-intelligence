import "server-only";
import { autoAcceptGroupKey } from "../rules/auto-accept-groups";
import { z } from "zod";
import { factSentence, type ClaimType } from "@/modules/claims";
import { requireUser } from "@/shared/auth/session";
import { inChunks as sharedInChunks, selectIn } from "@/shared/paging";
import { createClient } from "@/shared/supabase/server";
import { AUTO_ACCEPT_WORDS, V7_CONTACT_WORDS } from "@/shared/ui/words";

/**
 * "Added automatically" (owner decision 23, S-local-51): what the Auto-accept job added to an account and
 * is waiting for a person's Keep or Undo. Reads `auto_accept_batch` and `v_auto_accept_item` with the
 * person's client (RLS: evidence.write), then each item's own row for a one-line description.
 */
export const AUTO_ACCEPT_ITEM_KINDS = ["fact", "contact_status", "email", "employment", "name", "lead"] as const;
export type AutoAcceptItemKind = (typeof AUTO_ACCEPT_ITEM_KINDS)[number];
export type AutoAcceptReviewState = "pending" | "kept" | "undone";

export type AutoAcceptItem = {
  batchId: string;
  kind: AutoAcceptItemKind;
  /** The row the item is about: claim (fact), champion (contact_status), person_email, employment, mention (name), lead. */
  refId: string;
  /** The suggestions accepted with it (facts and contact status; empty for the others). */
  answerIds: string[];
  /** One line built from the row's own data. */
  description: string;
  /** The page it came from, when there is one. */
  source: { itemId: string; url: string; host: string | null; date: string | null } | null;
  acceptedAt: string | null;
  reviewState: AutoAcceptReviewState;
  /** Same key = the same fact from another page (decision 30, `rules/auto-accept-groups.ts`). */
  groupKey: string;
};

export type AutoAcceptBatch = {
  batchId: string;
  accountId: string;
  createdAt: string;
  reviewState: AutoAcceptReviewState;
  items: AutoAcceptItem[];
};

export type AccountWithPendingBatches = {
  accountId: string;
  accountName: string;
  countryCode: string | null;
  batches: number;
  items: number;
  oldestAt: string;
};

type Db = Awaited<ReturnType<typeof createClient>>;

const itemRow = z.object({
  batch_id: z.uuid(),
  account_id: z.uuid(),
  kind: z.enum(AUTO_ACCEPT_ITEM_KINDS),
  ref_id: z.uuid(),
  answer_ids: z.array(z.uuid()).nullable(),
  accepted_at: z.string().nullable(),
  review_state: z.enum(["pending", "kept", "undone"]),
});
type ItemRow = z.infer<typeof itemRow>;

const pageRow = z.object({ id: z.uuid(), url: z.string(), publish_date: z.string().nullable(), fetched_at: z.string() });
type Page = z.infer<typeof pageRow>;

const hostOf = (url: string): string | null => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
};
const toSource = (p: Page | undefined): AutoAcceptItem["source"] =>
  p ? { itemId: p.id, url: p.url, host: hostOf(p.url), date: p.publish_date ?? p.fetched_at.slice(0, 10) } : null;

const ids = (rows: ItemRow[], kind: AutoAcceptItemKind) => [...new Set(rows.filter((r) => r.kind === kind).map((r) => r.ref_id))];

const inChunks = <T>(values: string[], load: (chunk: string[]) => Promise<T[]>): Promise<T[]> => sharedInChunks(values, load, { size: 100, parallel: 1 });

/** Descriptions and sources for item rows (one read per kind). */
async function describe(db: Db, rows: ItemRow[]): Promise<AutoAcceptItem[]> {
  const answerIds = [...new Set(rows.flatMap((r) => r.answer_ids ?? []))];
  const answers = await inChunks(answerIds, async (chunk) => {
    const { data, error } = await db.from("research_answer").select("id, value, field, person_id, source_item(id, url, publish_date, fetched_at)").in("id", chunk);
    if (error) throw new Error(`Could not load suggestions: ${error.message}`);
    return z.array(z.object({ id: z.uuid(), value: z.unknown(), field: z.string(), person_id: z.uuid().nullable(), source_item: pageRow.nullable() })).parse(data);
  });
  const answerById = new Map(answers.map((a) => [a.id, a]));

  const claims = await inChunks(ids(rows, "fact"), async (chunk) => {
    const { data, error } = await db.from("claim").select("id, claim_type, value, stage, event_date, date_precision, subject_person_id, account:subject_account_id(canonical_name)").in("id", chunk);
    if (error) throw new Error(`Could not load facts: ${error.message}`);
    return z
      .array(
        z.object({
          id: z.uuid(), claim_type: z.string(), value: z.record(z.string(), z.unknown()).nullable(), stage: z.string().nullable(),
          event_date: z.string().nullable(), date_precision: z.string().nullable(), subject_person_id: z.uuid().nullable(),
          account: z.object({ canonical_name: z.string() }).nullable(),
        }),
      )
      .parse(data);
  });
  const champions = await inChunks(ids(rows, "contact_status"), async (chunk) => {
    const { data, error } = await db.from("champion").select("id, person_id, contact_status").in("id", chunk);
    if (error) throw new Error(`Could not load contacts: ${error.message}`);
    return z.array(z.object({ id: z.uuid(), person_id: z.uuid(), contact_status: z.string().nullable() })).parse(data);
  });
  const emails = await inChunks(ids(rows, "email"), async (chunk) => {
    const { data, error } = await db.from("person_email").select("id, person_id, email, status").in("id", chunk);
    if (error) throw new Error(`Could not load emails: ${error.message}`);
    return z.array(z.object({ id: z.uuid(), person_id: z.uuid(), email: z.string(), status: z.string() })).parse(data);
  });
  const jobs = await inChunks(ids(rows, "employment"), async (chunk) => {
    const { data, error } = await db.from("employment").select("id, person_id, title, verified_by_claim_id").in("id", chunk);
    if (error) throw new Error(`Could not load jobs: ${error.message}`);
    return z.array(z.object({ id: z.uuid(), person_id: z.uuid(), title: z.string().nullable(), verified_by_claim_id: z.uuid().nullable() })).parse(data);
  });
  const mentions = await inChunks(ids(rows, "name"), async (chunk) => {
    const { data, error } = await db.from("mention").select("id, raw_text, source_item(id, url, publish_date, fetched_at)").in("id", chunk);
    if (error) throw new Error(`Could not load names: ${error.message}`);
    return z.array(z.object({ id: z.uuid(), raw_text: z.string(), source_item: pageRow.nullable() })).parse(data);
  });

  const personIds = [
    ...new Set([
      ...claims.map((c) => c.subject_person_id),
      ...champions.map((c) => c.person_id),
      ...emails.map((e) => e.person_id),
      ...jobs.map((j) => j.person_id),
    ].filter((v): v is string => !!v)),
  ];
  const people = await inChunks(personIds, async (chunk) => {
    const { data, error } = await db.from("person").select("id, full_name").in("id", chunk);
    if (error) throw new Error(`Could not load people: ${error.message}`);
    return z.array(z.object({ id: z.uuid(), full_name: z.string() })).parse(data);
  });
  const nameOf = (id: string | null) => people.find((p) => p.id === id)?.full_name ?? AUTO_ACCEPT_WORDS.unknownPerson;

  // A job check's page: the first proof of the fact that verified it.
  const proofClaimIds = [...new Set(jobs.map((j) => j.verified_by_claim_id).filter((v): v is string => !!v))];
  const proofPages = await inChunks(proofClaimIds, async (chunk) => {
    const { data, error } = await db.from("claim_evidence").select("claim_id, source_item(id, url, publish_date, fetched_at)").in("claim_id", chunk);
    if (error) throw new Error(`Could not load proof pages: ${error.message}`);
    return z.array(z.object({ claim_id: z.uuid(), source_item: pageRow.nullable() })).parse(data);
  });

  const statusWord = (s: string | null) => (s && s in V7_CONTACT_WORDS.status ? V7_CONTACT_WORDS.status[s as keyof typeof V7_CONTACT_WORDS.status] : V7_CONTACT_WORDS.statusNotSet);

  return rows.map((r): AutoAcceptItem => {
    const firstAnswer = (r.answer_ids ?? []).map((id) => answerById.get(id)).find((a) => a?.source_item);
    let description: string = AUTO_ACCEPT_WORDS.kinds[r.kind];
    let source = toSource(firstAnswer?.source_item ?? undefined);
    const own = `${r.kind}:${r.ref_id}`;
    let groupKey = own;
    if (r.kind === "fact") {
      const c = claims.find((x) => x.id === r.ref_id);
      if (c) {
        groupKey = autoAcceptGroupKey({ kind: "fact", claimType: c.claim_type, personId: c.subject_person_id, stage: c.stage, value: c.value }, own);
        description = factSentence({
          claimType: c.claim_type as ClaimType,
          accountName: c.account?.canonical_name ?? null,
          personName: c.subject_person_id ? nameOf(c.subject_person_id) : null,
          stage: (c.stage ?? null) as never,
          eventDate: c.event_date,
          datePrecision: (c.date_precision ?? null) as never,
          value: c.value ?? {},
        });
      }
    } else if (r.kind === "contact_status") {
      const ch = champions.find((x) => x.id === r.ref_id);
      const proposed = firstAnswer && typeof firstAnswer.value === "string" ? firstAnswer.value : (ch?.contact_status ?? null);
      description = AUTO_ACCEPT_WORDS.contactStatus(nameOf(ch?.person_id ?? null), statusWord(proposed));
      groupKey = autoAcceptGroupKey({ kind: "contact_status", personId: ch?.person_id ?? null }, own);
    } else if (r.kind === "email") {
      const e = emails.find((x) => x.id === r.ref_id);
      if (e) description = AUTO_ACCEPT_WORDS.email(e.email, AUTO_ACCEPT_WORDS.emailStatus[e.status] ?? e.status);
      groupKey = autoAcceptGroupKey({ kind: "email", email: e?.email ?? null }, own);
    } else if (r.kind === "employment") {
      const j = jobs.find((x) => x.id === r.ref_id);
      if (j) {
        description = AUTO_ACCEPT_WORDS.employment(nameOf(j.person_id), j.title);
        groupKey = autoAcceptGroupKey({ kind: "employment", personId: j.person_id }, own);
        source = toSource(proofPages.find((p) => p.claim_id === j.verified_by_claim_id)?.source_item ?? undefined);
      }
    } else if (r.kind === "name") {
      const m = mentions.find((x) => x.id === r.ref_id);
      if (m) {
        description = AUTO_ACCEPT_WORDS.name(m.raw_text);
        groupKey = autoAcceptGroupKey({ kind: "name", raw: m.raw_text }, own);
        source = toSource(m.source_item ?? undefined);
      }
    } else {
      description = AUTO_ACCEPT_WORDS.lead;
      groupKey = autoAcceptGroupKey({ kind: "lead" }, own);
    }
    return {
      batchId: r.batch_id,
      kind: r.kind,
      refId: r.ref_id,
      answerIds: r.answer_ids ?? [],
      description,
      source,
      acceptedAt: r.accepted_at,
      reviewState: r.review_state,
      groupKey,
    };
  });
}

const KIND_ORDER: Record<AutoAcceptItemKind, number> = { lead: 0, fact: 1, contact_status: 2, email: 3, employment: 4, name: 5 };

/** Pending batches of one account (newest first), each with all its items and their Keep / Undo state. */
export async function getPendingAutoAccept(accountId: string): Promise<AutoAcceptBatch[]> {
  await requireUser();
  if (!z.uuid().safeParse(accountId).success) return [];
  const db = await createClient();
  const { data, error } = await db
    .from("auto_accept_batch")
    .select("id, account_id, created_at, review_state")
    .eq("account_id", accountId)
    .eq("review_state", "pending")
    .gt("items", 0)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(`Could not load what was added automatically: ${error.message}`);
  const batches = z.array(z.object({ id: z.uuid(), account_id: z.uuid(), created_at: z.string(), review_state: z.enum(["pending", "kept", "undone"]) })).parse(data);
  if (batches.length === 0) return [];

  const rows = await inChunks(batches.map((b) => b.id), async (chunk) => {
    const res = await db.from("v_auto_accept_item").select("batch_id, account_id, kind, ref_id, answer_ids, accepted_at, review_state").in("batch_id", chunk);
    if (res.error) throw new Error(`Could not load what was added automatically: ${res.error.message}`);
    return z.array(itemRow).parse(res.data);
  });
  const items = await describe(db, rows);
  return batches.map((b) => ({
    batchId: b.id,
    accountId: b.account_id,
    createdAt: b.created_at,
    reviewState: b.review_state,
    items: items
      .filter((i) => i.batchId === b.id)
      .sort((x, y) => KIND_ORDER[x.kind] - KIND_ORDER[y.kind] || (x.acceptedAt ?? "").localeCompare(y.acceptedAt ?? "")),
  }));
}

/** Accounts with at least one pending batch (sidebar and Dashboard counts), oldest first, ≤ 1000. */
export async function listAccountsWithPendingBatches(): Promise<AccountWithPendingBatches[]> {
  await requireUser();
  const db = await createClient();
  const { data, error } = await db
    .from("auto_accept_batch")
    .select("account_id, created_at, items, account(canonical_name, country_code)")
    .eq("review_state", "pending")
    .gt("items", 0)
    .order("created_at", { ascending: true })
    .limit(1000);
  if (error) throw new Error(`Could not list accounts with automatic additions: ${error.message}`);
  const rows = z
    .array(z.object({ account_id: z.uuid(), created_at: z.string(), items: z.number().int(), account: z.object({ canonical_name: z.string(), country_code: z.string().nullable() }).nullable() }))
    .parse(data);
  const byAccount = new Map<string, AccountWithPendingBatches>();
  for (const r of rows) {
    const a = byAccount.get(r.account_id) ?? {
      accountId: r.account_id,
      accountName: r.account?.canonical_name ?? "Account",
      countryCode: r.account?.country_code ?? null,
      batches: 0,
      items: 0,
      oldestAt: r.created_at,
    };
    a.batches += 1;
    a.items += r.items;
    byAccount.set(r.account_id, a);
  }
  return [...byAccount.values()];
}

export type PendingReviewRow = {
  accountId: string;
  accountName: string;
  countryCode: string | null;
  /** Pending items (not yet kept or undone one by one): the same number the account's Added automatically card shows. */
  items: number;
  /** Those items grouped by fact (decision 30, `groupAutoAcceptItems`): the rows the account's card shows. Null unless `countFacts`. */
  facts: number | null;
  /** The newest pending item's time (the Added column). */
  newestAt: string;
  /** The kinds of pending items, in display order. */
  kinds: AutoAcceptItemKind[];
};

/**
 * The group key of each pending item (decision 30) with only the columns the key needs, so the Review queue's
 * Facts column matches the account's grouped rows without describing every item. One batched read per kind.
 */
async function groupKeysOf(db: Db, rows: { kind: AutoAcceptItemKind; ref_id: string }[]): Promise<(kind: AutoAcceptItemKind, refId: string) => string> {
  const refs = (kind: AutoAcceptItemKind) => [...new Set(rows.filter((r) => r.kind === kind).map((r) => r.ref_id))];
  const read = <T>(values: string[], load: (chunk: string[]) => Promise<T[]>) => sharedInChunks(values, load, { size: 100, parallel: 4 });
  const [claims, champions, emails, jobs, mentions] = await Promise.all([
    read(refs("fact"), async (chunk) => {
      const { data, error } = await db.from("claim").select("id, claim_type, value, stage, subject_person_id").in("id", chunk);
      if (error) throw new Error(`Could not load facts: ${error.message}`);
      return z.array(z.object({ id: z.uuid(), claim_type: z.string(), value: z.record(z.string(), z.unknown()).nullable(), stage: z.string().nullable(), subject_person_id: z.uuid().nullable() })).parse(data);
    }),
    read(refs("contact_status"), async (chunk) => {
      const { data, error } = await db.from("champion").select("id, person_id").in("id", chunk);
      if (error) throw new Error(`Could not load contacts: ${error.message}`);
      return z.array(z.object({ id: z.uuid(), person_id: z.uuid() })).parse(data);
    }),
    read(refs("email"), async (chunk) => {
      const { data, error } = await db.from("person_email").select("id, email").in("id", chunk);
      if (error) throw new Error(`Could not load emails: ${error.message}`);
      return z.array(z.object({ id: z.uuid(), email: z.string() })).parse(data);
    }),
    read(refs("employment"), async (chunk) => {
      const { data, error } = await db.from("employment").select("id, person_id").in("id", chunk);
      if (error) throw new Error(`Could not load jobs: ${error.message}`);
      return z.array(z.object({ id: z.uuid(), person_id: z.uuid() })).parse(data);
    }),
    read(refs("name"), async (chunk) => {
      const { data, error } = await db.from("mention").select("id, raw_text").in("id", chunk);
      if (error) throw new Error(`Could not load names: ${error.message}`);
      return z.array(z.object({ id: z.uuid(), raw_text: z.string() })).parse(data);
    }),
  ]);
  const claimById = new Map(claims.map((c) => [c.id, c]));
  const personOf = new Map([...champions, ...jobs].map((x) => [x.id, x.person_id]));
  const emailOf = new Map(emails.map((e) => [e.id, e.email]));
  const nameOf = new Map(mentions.map((m) => [m.id, m.raw_text]));
  return (kind, refId) => {
    const own = `${kind}:${refId}`;
    switch (kind) {
      case "fact": {
        const c = claimById.get(refId);
        return c ? autoAcceptGroupKey({ kind: "fact", claimType: c.claim_type, personId: c.subject_person_id, stage: c.stage, value: c.value }, own) : own;
      }
      case "contact_status":
      case "employment":
        return autoAcceptGroupKey({ kind, personId: personOf.get(refId) ?? null }, own);
      case "email":
        return autoAcceptGroupKey({ kind: "email", email: emailOf.get(refId) ?? null }, own);
      case "name":
        return autoAcceptGroupKey({ kind: "name", raw: nameOf.get(refId) ?? null }, own);
      case "lead":
        return autoAcceptGroupKey({ kind: "lead" }, own);
    }
  };
}

/**
 * Review queue › Added automatically (S-local-80): accounts with pending Auto-accept batches in the Scope country,
 * paged (`v_auto_accept_account`; most items first). The total is the tab's count (accounts).
 */
export async function listAutoAcceptAccounts({ scope, offset, pageSize, countFacts = false }: { scope: string | null; offset: number; pageSize: number; countFacts?: boolean }): Promise<{ rows: PendingReviewRow[]; total: number }> {
  await requireUser();
  const db = await createClient();
  let q = db.from("v_auto_accept_account").select("account_id, canonical_name, country_code, items, newest_at", { count: "exact" });
  if (scope) q = q.eq("country_code", scope);
  const { data, error, count } = await q.order("items", { ascending: false }).order("canonical_name").order("account_id").range(offset, offset + pageSize - 1);
  if (error && error.code !== "PGRST103") throw new Error(`Could not list accounts with items added automatically: ${error.message}`);
  const accounts = error
    ? []
    : z.array(z.object({ account_id: z.uuid(), canonical_name: z.string(), country_code: z.string().nullable(), items: z.coerce.number().int(), newest_at: z.string() })).parse(data ?? []);
  if (accounts.length === 0) return { rows: [], total: count ?? 0 };
  // Paged (was one `.limit(10_000)` read, cut at 1,000 rows by PostgREST); (batch, kind, ref) is one item.
  const rows = await selectIn(accounts.map((a) => a.account_id), (chunk, from, to) =>
    db.from("v_auto_accept_item").select("account_id, kind, ref_id, accepted_at").in("account_id", chunk).eq("review_state", "pending").order("batch_id").order("kind").order("ref_id").range(from, to),
    { what: "what was added automatically", cap: 100_000 },
  );
  const items = z.array(z.object({ account_id: z.uuid(), kind: z.enum(AUTO_ACCEPT_ITEM_KINDS), ref_id: z.uuid(), accepted_at: z.string().nullable() })).parse(rows);
  const keyOf = countFacts ? await groupKeysOf(db, items) : null;
  return {
    total: count ?? accounts.length,
    rows: accounts.map((a): PendingReviewRow => {
      const mine = items.filter((r) => r.account_id === a.account_id);
      return {
        accountId: a.account_id,
        accountName: a.canonical_name,
        countryCode: a.country_code,
        items: mine.length,
        facts: keyOf ? new Set(mine.map((r) => keyOf(r.kind, r.ref_id))).size : null,
        newestAt: mine.reduce((m, r) => ((r.accepted_at ?? "") > m ? (r.accepted_at ?? m) : m), a.newest_at),
        kinds: [...new Set(mine.map((r) => r.kind))].sort((x, y) => KIND_ORDER[x] - KIND_ORDER[y]),
      };
    }),
  };
}

export type PendingAutoQualified = { leadId: string; batchId: string; accountId: string; acceptedAt: string | null };

/** MQLs the Auto-accept job qualified that nobody has kept or undone yet (Leads list, board V8_Leads). */
export async function getPendingAutoQualified(leadIds: string[]): Promise<Map<string, PendingAutoQualified>> {
  const out = new Map<string, PendingAutoQualified>();
  const ids = [...new Set(leadIds)].filter((id) => z.uuid().safeParse(id).success);
  if (ids.length === 0) return out;
  await requireUser();
  const db = await createClient();
  const rows = await inChunks(ids, async (chunk) => {
    const res = await db.from("v_auto_accept_item").select("batch_id, account_id, ref_id, accepted_at").eq("kind", "lead").eq("review_state", "pending").in("ref_id", chunk);
    if (res.error) throw new Error(`Could not load MQLs qualified automatically: ${res.error.message}`);
    return z.array(z.object({ batch_id: z.uuid(), account_id: z.uuid(), ref_id: z.uuid(), accepted_at: z.string().nullable() })).parse(res.data);
  });
  for (const r of rows) out.set(r.ref_id, { leadId: r.ref_id, batchId: r.batch_id, accountId: r.account_id, acceptedAt: r.accepted_at });
  return out;
}
