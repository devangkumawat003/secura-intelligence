/**
 * Owner, 24 Nov 2026 ("yes", to renaming the CANASA shows and the series the batches flagged): renames event series
 * through rename_event_series (S-local-113), signed in as the delegated approver. Each rename gives the organiser's
 * saved page; the page's text must contain the new name (case and spacing ignored) or the rename is skipped. Dry run
 * unless --write.
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const WRITE = process.argv.includes("--write");
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: e0 } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (e0) throw e0;
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { readSnapshot } = await import("@/modules/extraction/server");

const RENAMES: Array<{ from: string; to: string; page: string; check?: string; why: string }> = [
  { from: "Canasa West", to: "Security Canada West", page: "1cac37ea", why: "the event's name; CANASA is the organiser (CANASA event calendar)" },
  { from: "Canasa East", to: "Security Canada East", page: "1cac37ea", why: "the event's name; CANASA is the organiser (CANASA event calendar)" },
  { from: "13. Bundesfachkongress", to: "DFV-Bundesfachkongress", page: "67581771", why: "\"13.\" is an edition number; the German Fire Brigades Association's yearly congress (batch G5-17)" },
  { from: "Räddningstjänst Södertälje", to: "Räddningstjänst", page: "4b5d8330", check: "Räddningstjänst 2025", why: "FSR's yearly conference \"Räddningstjänst <year>\"; Södertälje was one year's host city (batch G5-3)" },
  { from: "20 rokov s vami", to: "Odborná konferencia OS ZZS SR", page: "200b451e", check: "odbornú konferenciu Operačného strediska ZZS SR", why: "\"20 rokov s vami\" was the 2025 theme; the organiser's name for the conference (batch G5-13)" },
  { from: "BELÜGYI INNOVÁCIÓS KÉPESSÉGEK SZAKMAI BEMUTATÓ", to: "Belügyi Innovációs Nap", page: "1c31d8b5", why: "the organiser's name for the day from 2026 (batch G5-13)" },
  { from: "III Congreso Andaluz de Drones en Operaciones Policiales", to: "Congreso Andaluz de Drones en Operaciones Policiales (CADOP)", page: "0f650e26", check: "Congreso Andaluz de Drones", why: "\"III\" is one edition's number (batch G5-11)" },
  // Bosnian landslide conference: not renamed. The organiser's page body calls the event by the name the app already has;
  // the Platform name is only in the page title (checked 24 Nov 2026).
];

const norm = (s: string) => s.normalize("NFKC").toLowerCase().replace(/\s+/g, " ");
async function fullId(prefix: string): Promise<string | null> {
  const lo = `${prefix}-0000-0000-0000-000000000000`, hi = `${prefix}-ffff-ffff-ffff-ffffffffffff`;
  const { data } = await db.from("source_item").select("id").gte("id", lo).lte("id", hi).limit(2).throwOnError();
  return data?.length === 1 && data[0] ? data[0].id : null;
}
for (const r of RENAMES) {
  const { data: s } = await db.from("event_series").select("id, name").eq("name", r.from).throwOnError();
  if (!s?.length) { console.log(`SKIP "${r.from}": no series with that name`); continue; }
  if (s.length > 1) { console.log(`SKIP "${r.from}": ${s.length} series share the name`); continue; }
  const page = await fullId(r.page);
  if (!page) { console.log(`SKIP "${r.from}": page ${r.page} not found`); continue; }
  const { data: it } = await db.from("source_item").select("snapshot_path, url").eq("id", page).single().throwOnError();
  const text = (await readSnapshot(db as never, it?.snapshot_path ?? null)) ?? "";
  const needle = r.check ?? r.to;
  if (!norm(text).includes(norm(needle))) { console.log(`SKIP "${r.from}": "${needle}" is not on page ${r.page} (${it?.url})`); continue; }
  if (!WRITE) { console.log(`would rename "${r.from}" → "${r.to}" · page ${r.page}`); continue; }
  const { error } = await db.rpc("rename_event_series", { p_series_id: s[0]!.id, p_name: r.to, p_reason: `Owner, 24 Nov 2026: ${r.why}.`, p_source_item_id: page } as never); // length checked above
  console.log(error ? `FAIL "${r.from}": ${error.message}` : `RENAMED "${r.from}" → "${r.to}"`);
}
process.exit(0);
