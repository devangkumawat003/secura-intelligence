/**
 * Shared helpers for the example-data seed (PRD 6.6 / 10.5 invented data).
 * Service client: Storage uploads, mention rows (no RPC yet), event rows,
 * and the removal script. Everything else goes through the RPCs as seed-bot.
 */
import fs from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";
import { cleanText } from "@/modules/evidence";

export type Db = SupabaseClient<Database>;

export const SEED_EMAIL = "seed-bot@flytbase.com";
export const SEED_PASSWORD = "Seed-Bot-Example-Data-2026!";
export const SNAPSHOT_BUCKET = "snapshots";
export const SNAPSHOT_PREFIX = "example";
export const EXAMPLE_TLD = ".example";
export const MANIFEST_PATH = path.join(import.meta.dirname, ".example-manifest.json");

export type Manifest = {
  createdAt: string;
  seedUserId: string;
  sourceItems: Record<string, string>;
  accounts: Record<string, string>;
  persons: Record<string, string>;
  claims: Record<string, string>;
  mentions: string[];
  employments: string[];
  aliases: string[];
  eventSeries: string[];
  eventEditions: string[];
  storagePaths: string[];
};

export function emptyManifest(seedUserId: string): Manifest {
  return {
    createdAt: new Date().toISOString(),
    seedUserId,
    sourceItems: {},
    accounts: {},
    persons: {},
    claims: {},
    mentions: [],
    employments: [],
    aliases: [],
    eventSeries: [],
    eventEditions: [],
    storagePaths: [],
  };
}

export function readManifest(): Manifest | null {
  if (!fs.existsSync(MANIFEST_PATH)) return null;
  return JSON.parse(fs.readFileSync(MANIFEST_PATH, "utf8")) as Manifest;
}

export function writeManifest(m: Manifest): void {
  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify(m, null, 2)}\n`);
}

export function deleteManifest(): void {
  if (fs.existsSync(MANIFEST_PATH)) fs.unlinkSync(MANIFEST_PATH);
}

// ---------------------------------------------------------------------------
// Environment and clients
// ---------------------------------------------------------------------------
type Env = { url: string; publishableKey: string; serviceKey: string };

export function loadEnv(): Env {
  const envFile = path.resolve(import.meta.dirname, "../../.env.local");
  if (fs.existsSync(envFile)) process.loadEnvFile(envFile);
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !publishableKey || !serviceKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY or SUPABASE_SERVICE_ROLE_KEY in .env.local",
    );
  }
  return { url, publishableKey, serviceKey };
}

const clientOptions = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

export function serviceClient(env: Env): Db {
  return createClient<Database>(env.url, env.serviceKey, clientOptions);
}

/** Creates (or reuses) seed-bot, makes it admin, and returns a client signed in as it. */
export async function seedUserClient(env: Env, service: Db): Promise<{ client: Db; userId: string }> {
  let userId: string | undefined;
  const created = await service.auth.admin.createUser({
    email: SEED_EMAIL,
    password: SEED_PASSWORD,
    email_confirm: true,
    user_metadata: { full_name: "Seed Bot (example data)" },
  });
  if (created.data.user) {
    userId = created.data.user.id;
  } else {
    const { data: existing, error } = await service.from("app_user").select("id").eq("email", SEED_EMAIL).maybeSingle();
    if (error) throw new Error(`Looking up ${SEED_EMAIL}: ${error.message}`);
    if (!existing) throw new Error(`Could not create ${SEED_EMAIL}: ${created.error?.message ?? "unknown error"}`);
    userId = existing.id;
    const upd = await service.auth.admin.updateUserById(userId, { password: SEED_PASSWORD, email_confirm: true });
    if (upd.error) throw new Error(`Resetting ${SEED_EMAIL} password: ${upd.error.message}`);
  }

  const role = await service.from("app_user").update({ role: "admin", active: true }).eq("id", userId);
  if (role.error) throw new Error(`Setting ${SEED_EMAIL} to admin: ${role.error.message}`);

  const client = createClient<Database>(env.url, env.publishableKey, clientOptions);
  const signIn = await client.auth.signInWithPassword({ email: SEED_EMAIL, password: SEED_PASSWORD });
  if (signIn.error) throw new Error(`Signing in as ${SEED_EMAIL}: ${signIn.error.message}`);
  return { client, userId };
}

// ---------------------------------------------------------------------------
// Small utilities
// ---------------------------------------------------------------------------
export function must<R extends { data: unknown; error: { message: string; code?: string } | null }>(
  label: string,
  res: R,
): NonNullable<R["data"]> {
  if (res.error) throw new Error(`${label}: ${res.error.message}${res.error.code ? ` [${res.error.code}]` : ""}`);
  if (res.data === null || res.data === undefined) throw new Error(`${label}: no data returned`);
  return res.data as NonNullable<R["data"]>;
}

export function check(label: string, res: { error: { message: string; code?: string } | null }): void {
  if (res.error) throw new Error(`${label}: ${res.error.message}${res.error.code ? ` [${res.error.code}]` : ""}`);
}

/** ~30 characters either side of `needle` in the cleaned text; throws if the text does not contain it verbatim. */
export function anchor(text: string, needle: string, width = 30): { prefix: string; suffix: string } {
  const clean = cleanText(text);
  const i = clean.indexOf(needle);
  if (i < 0) throw new Error(`Snapshot text does not contain verbatim: "${needle}"`);
  return {
    prefix: clean.slice(Math.max(0, i - width), i),
    suffix: clean.slice(i + needle.length, i + needle.length + width),
  };
}

export function isExampleUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  try {
    return new URL(raw).hostname.endsWith(EXAMPLE_TLD);
  } catch {
    return false;
  }
}

const uniq = (xs: Iterable<string | null | undefined>): string[] =>
  [...new Set([...xs].filter((x): x is string => typeof x === "string" && x.length > 0))];

// ---------------------------------------------------------------------------
// Discovery + removal (service client). Works from the manifest, from the
// `.example` TLD, or both (union), and never touches anything else.
// ---------------------------------------------------------------------------
export type ExampleIds = {
  items: string[];
  mentions: string[];
  accounts: string[];
  persons: string[];
  claims: string[];
  employments: string[];
  series: string[];
  editions: string[];
};

export async function findExampleIds(db: Db, manifest: Manifest | null): Promise<ExampleIds> {
  const itemRows = must(
    "find example source items",
    await db.from("source_item").select("id, normalized_url").like("normalized_url", `%${EXAMPLE_TLD}/%`),
  );
  const items = uniq([
    ...itemRows.filter((r) => isExampleUrl(r.normalized_url)).map((r) => r.id),
    ...Object.values(manifest?.sourceItems ?? {}),
  ]);

  const mentionRows = items.length
    ? must(
        "find example mentions",
        await db
          .from("mention")
          .select("id, resolution, resolved_person_id, resolved_account_id")
          .in("source_item_id", items),
      )
    : [];
  const mentions = uniq([...mentionRows.map((r) => r.id), ...(manifest?.mentions ?? [])]);

  const accountRows = items.length
    ? must("find example accounts", await db.from("account").select("id").in("created_from_item_id", items))
    : [];
  const accounts = uniq([
    ...accountRows.map((r) => r.id),
    ...mentionRows.filter((r) => r.resolution === "created").map((r) => r.resolved_account_id),
    ...Object.values(manifest?.accounts ?? {}),
  ]);
  const persons = uniq([
    ...mentionRows.filter((r) => r.resolution === "created").map((r) => r.resolved_person_id),
    ...Object.values(manifest?.persons ?? {}),
  ]);

  const claimIds: string[] = [...Object.values(manifest?.claims ?? {})];
  if (items.length) {
    const ev = must("find example evidence", await db.from("claim_evidence").select("claim_id").in("source_item_id", items));
    claimIds.push(...ev.map((r) => r.claim_id));
  }
  if (accounts.length) {
    const c = must("find example account claims", await db.from("claim").select("id").in("subject_account_id", accounts));
    claimIds.push(...c.map((r) => r.id));
  }
  if (persons.length) {
    const c = must("find example person claims", await db.from("claim").select("id").in("subject_person_id", persons));
    claimIds.push(...c.map((r) => r.id));
  }
  const claims = uniq(claimIds);

  const empIds: string[] = [...(manifest?.employments ?? [])];
  if (persons.length) {
    const e = must("find example employment", await db.from("employment").select("id").in("person_id", persons));
    empIds.push(...e.map((r) => r.id));
  }
  if (accounts.length) {
    const e = must("find example employment", await db.from("employment").select("id").in("account_id", accounts));
    empIds.push(...e.map((r) => r.id));
  }

  const seriesRows = must(
    "find example event series",
    await db.from("event_series").select("id, website").like("website", `%${EXAMPLE_TLD}%`),
  );
  const series = uniq([
    ...seriesRows.filter((r) => isExampleUrl(r.website)).map((r) => r.id),
    ...(manifest?.eventSeries ?? []),
  ]);
  const editionRows = series.length
    ? must("find example editions", await db.from("event_edition").select("id").in("series_id", series))
    : [];
  const editions = uniq([...editionRows.map((r) => r.id), ...(manifest?.eventEditions ?? [])]);

  return { items, mentions, accounts, persons, claims, employments: uniq(empIds), series, editions };
}

export function hasAnything(ids: ExampleIds): boolean {
  return Object.values(ids).some((v) => v.length > 0);
}

/** Deletes rows whose ids are in `ids`, children first (by a self-referencing parent column). */
async function deleteHierarchy(
  db: Db,
  table: "account" | "source_item",
  ids: string[],
  parentCols: readonly string[],
): Promise<void> {
  let remaining = [...ids];
  for (let guard = 0; remaining.length > 0 && guard < 20; guard++) {
    const rows = must(
      `read ${table}`,
      await db.from(table).select(["id", ...parentCols].join(", ")).in("id", remaining),
    ) as unknown as Array<Record<string, string | null>>;
    const referenced = new Set(rows.flatMap((r) => parentCols.map((c) => r[c]).filter((v): v is string => !!v)));
    const leaves = rows.map((r) => r.id).filter((id): id is string => !!id && !referenced.has(id));
    if (leaves.length === 0 && rows.length > 0) throw new Error(`${table}: could not order deletion (cycle?)`);
    if (rows.length === 0) break;
    check(`delete ${table}`, await db.from(table).delete().in("id", leaves));
    remaining = rows.map((r) => r.id).filter((id): id is string => !!id && !leaves.includes(id));
  }
}

export async function removeExample(db: Db, manifest: Manifest | null): Promise<ExampleIds> {
  const ids = await findExampleIds(db, manifest);
  const { items, mentions, accounts, persons, claims, employments, series, editions } = ids;
  const del = async (label: string, run: () => PromiseLike<{ error: { message: string; code?: string } | null }>) =>
    check(label, await run());

  const deleteAudit = async () => {
    const entityIds = uniq([...items, ...mentions, ...accounts, ...persons, ...claims, ...employments, ...series, ...editions]);
    if (entityIds.length) await del("delete audit_log (entities)", () => db.from("audit_log").delete().in("entity_id", entityIds));
    if (items.length) await del("delete audit_log (items)", () => db.from("audit_log").delete().in("source_item_id", items));
  };

  // P6a rows hang off people and claims: champion records, appearances, memberships, example communities.
  if (persons.length) {
    const p6 = [
      ...must("find example champions", await db.from("champion").select("id").in("person_id", persons)).map((r) => r.id),
      ...must("find example appearances", await db.from("event_appearance").select("id").in("person_id", persons)).map((r) => r.id),
      ...must("find example memberships", await db.from("community_membership").select("id").in("person_id", persons)).map((r) => r.id),
    ];
    const communities = must("find example communities", await db.from("community").select("id").like("url", `%${EXAMPLE_TLD}%`)).map((r) => r.id);
    if (p6.length || communities.length) {
      await del("delete audit_log (P6a)", () => db.from("audit_log").delete().in("entity_id", [...p6, ...communities]));
    }
    await del("delete champion", () => db.from("champion").delete().in("person_id", persons));
    await del("delete event_appearance", () => db.from("event_appearance").delete().in("person_id", persons));
    await del("delete community_membership", () => db.from("community_membership").delete().in("person_id", persons));
    if (communities.length) await del("delete community", () => db.from("community").delete().in("id", communities));
  }

  // claim_evidence deletes trigger a confidence recompute (which audits), so evidence first, then audit rows.
  if (claims.length) await del("delete claim_evidence", () => db.from("claim_evidence").delete().in("claim_id", claims));
  if (items.length) await del("delete claim_evidence", () => db.from("claim_evidence").delete().in("source_item_id", items));
  // claim_evidence rows also get their own audit rows (entity = evidence id); remove by source item.
  await deleteAudit();

  if (employments.length) await del("delete employment", () => db.from("employment").delete().in("id", employments));
  if (accounts.length) {
    await del("delete account_relationship", () => db.from("account_relationship").delete().in("from_account_id", accounts));
    await del("delete account_relationship", () => db.from("account_relationship").delete().in("to_account_id", accounts));
  }
  if (claims.length) await del("delete claim", () => db.from("claim").delete().in("id", claims));
  if (mentions.length) await del("delete mention", () => db.from("mention").delete().in("id", mentions));
  if (accounts.length) {
    await del("delete account_alias", () => db.from("account_alias").delete().in("account_id", accounts));
    await del("delete account_dfr_profile", () => db.from("account_dfr_profile").delete().in("account_id", accounts));
    await del("delete suppression", () => db.from("suppression").delete().in("account_id", accounts));
  }
  if (items.length) await del("delete account_alias", () => db.from("account_alias").delete().in("source_item_id", items));
  if (persons.length) {
    await del("delete person_email", () => db.from("person_email").delete().in("person_id", persons));
    await del("delete person", () => db.from("person").delete().in("id", persons));
  }
  if (editions.length) await del("delete event_edition", () => db.from("event_edition").delete().in("id", editions));
  if (series.length) await del("delete event_series", () => db.from("event_series").delete().in("id", series));
  await deleteAudit();
  if (accounts.length) await deleteHierarchy(db, "account", accounts, ["parent_account_id", "merged_into_id"]);
  if (items.length) await deleteHierarchy(db, "source_item", items, ["origin_item_id", "supersedes_item_id"]);

  // Storage: everything under snapshots/example/.
  const paths: string[] = [...(manifest?.storagePaths ?? [])];
  const listed = await db.storage.from(SNAPSHOT_BUCKET).list(SNAPSHOT_PREFIX, { limit: 1000 });
  if (listed.error) throw new Error(`list storage: ${listed.error.message}`);
  paths.push(...listed.data.map((o) => `${SNAPSHOT_PREFIX}/${o.name}`));
  const toRemove = uniq(paths).filter((p) => p.startsWith(`${SNAPSHOT_PREFIX}/`));
  if (toRemove.length) {
    const rm = await db.storage.from(SNAPSHOT_BUCKET).remove(toRemove);
    if (rm.error) throw new Error(`remove storage: ${rm.error.message}`);
  }

  deleteManifest();
  return ids;
}
