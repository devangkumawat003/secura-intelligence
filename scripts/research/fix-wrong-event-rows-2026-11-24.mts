/**
 * Wrong event rows (owner, 24 Nov 2026: "Fix them"; list in docs/research/major-events/OPEN-QUESTIONS.md, notes in
 * docs/research/major-events/fixes-2026-11-24/notes.md). Every change goes through the app's own audited RPCs, signed in
 * as the delegated approver:
 *   sessions     → undo_event_sessions (any session not yet undone; its speakers are undone with it)
 *   appearances, presences → undo_event_rows (only rows still Pending review)
 *   edition details → undo_edition_details (only rows still Pending review)
 * A row a person already kept is final in the app (S-local-63 / S-local-93): no RPC undoes it, so it is reported LEFT for
 * the owner and nothing else is tried. Reads use the service client (read-only). Dry run unless --write.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/fix-wrong-event-rows-2026-11-24.mts [--write]
 */
import { createHash } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { jobDb } from "@/modules/collectors/server/db";

type Kind = "session" | "appearance" | "presence" | "detail";
type Target = { kind: Kind; id: string; what: string; reason: string; requires?: { edition: string; title: string; item: string } };

const FETC = "FETC 2026: a classroom STEM drone session (school drone show, coding with drones, drone soccer), not about public safety or security drones (batch G5-26; owner, 24 Nov 2026)";
const TARGETS: Target[] = [
  // FETC 2026 (G5-26): 8 education drone sessions counted as drone sessions.
  { kind: "session", id: "998451dd-1f74-49aa-87b4-20ba0b20e76a", what: "FETC 2026 · FETC DRONE SHOW (St. Vrain Valley Schools)", reason: FETC },
  { kind: "session", id: "83f5e46d-ef0a-47c4-af92-389079edf39f", what: "FETC 2026 · From Code to Sky", reason: FETC },
  { kind: "session", id: "7925d130-50e9-41f8-8628-570f7c1d3532", what: "FETC 2026 · Poster 4: Bridging the Coding Gap … Using Drones", reason: FETC },
  { kind: "session", id: "45ba89e0-afe4-48c9-858a-945b3aeea07c", what: "FETC 2026 · Poster 1: Code, Create, Fly", reason: FETC },
  { kind: "session", id: "48d2198f-fcfd-4d18-9b2a-48f4db79e9ee", what: "FETC 2026 · Elevating STEAM … CoDrone Innovation", reason: FETC },
  { kind: "session", id: "2578de0a-87b3-418a-8cb5-f3ee48cf3516", what: "FETC 2026 · Esports & Drone Soccer in Wichita Schools", reason: FETC },
  { kind: "session", id: "0bdee922-5a32-47d9-8c43-a091899f00cf", what: "FETC 2026 · Soaring into Learning … in the Classroom", reason: FETC },
  { kind: "session", id: "474bd2aa-10f4-4255-b915-d2d11a8159d5", what: "FETC 2026 · Poster 9: Take Learning to New Heights", reason: FETC },
  // Almedalen 2026 (G5-4): two sessions whose speaker carried a wrong organisation; reloaded first from the event's own
  // programme page with the right organisation (load/alm-sessions-fix.json), then the old copy is undone.
  { kind: "session", id: "49d06646-9d3c-4bd7-8008-90244c8ef133", what: "Almedalen 2026 · low altitude economy (Peter Bryntesson stored with organisation \"VD\")",
    reason: "Almedalen 2026: Peter Bryntesson's organisation was stored as \"VD\"; the page says \"Peter Bryntesson, VD, FKG\". Replaced by the same session from the event's own programme page 0adc437a with organisation FKG (batch G5-4)",
    requires: { edition: "fec42e92-fb9f-456b-8ed7-584a84025faa", title: "Hur positionerar sig Sverige i den nya globala konkurrensen kring low altitude economy?", item: "0adc437a-7439-420a-b0f0-4f79c90dc7bf" } },
  { kind: "session", id: "f74273a8-d3dc-49ce-850c-c814fa893334", what: "Almedalen 2026 · säkerhet upphandlas på lägsta pris (Lars Sjöberg stored with organisation \"expert upphandling\")",
    reason: "Almedalen 2026: Lars Sjöberg's organisation was stored as \"expert upphandling\"; the page says \"Lars Sjöberg, Senior Advisor, expert upphandling, BYA\". Replaced by the same session from the event's own programme page 66314cdf with organisation BYA (batch G5-4)",
    requires: { edition: "fec42e92-fb9f-456b-8ed7-584a84025faa", title: "När säkerhet upphandlas på lägsta pris – vem tar ansvar för tryggheten?", item: "66314cdf-1826-4645-a8cc-520927ea9fb8" } },

  // Rows whose proof is another event or year. Each is tried; a row a person already kept is reported LEFT.
  { kind: "presence", id: "f5a9af24-e97b-4233-9ffd-fd9ad6fe8e0c", what: "TEFMA 2024 · MSS Security sponsor", reason: "TEFMA 2024: MSS Security's post is about a TEFMA event at La Trobe University, Bundoora; the organiser's TEFMA24 was in Auckland, 15 to 18 Sep 2024 (6d110b3a), and no sponsor list names MSS (batch G5-29)" },
  { kind: "appearance", id: "c6407c47-b522-4e10-a474-10f35235c465", what: "Fuerteventura Drone Summit 2026 · David de Vera", reason: "Fuerteventura Drone Summit 2026: the proof page 99792b26 is the Cabildo news on Aerial Cities 2026 (4 to 5 Nov), another event (batch G5-20)" },
  { kind: "appearance", id: "68186eb2-176c-4207-9ea9-d96ff720f624", what: "Fuerteventura Drone Summit 2026 · Lola García", reason: "Fuerteventura Drone Summit 2026: the proof page 99792b26 is the Cabildo news on Aerial Cities 2026 (4 to 5 Nov), another event (batch G5-20)" },
  { kind: "detail", id: "9caf96c1-0709-465e-b829-65ca9dbdcca4", what: "EMS Europe Congress 2025 · website emscongress2027.org", reason: "EMS Europe Congress 2025: this website is the 2027 congress site (d69e475c); the 2025 site emscongress2025.org is already on the edition (batch G5-9)" },
  { kind: "detail", id: "3f053bc7-4099-4e03-a4ec-cde14618ed97", what: "Löggæsla og samfélagið 2024 · website …-2026", reason: "Löggæsla og samfélagið 2024: this website is the 2026 page (8b22fe89); the 2024 page is already on the edition (batch G5-9)" },
  { kind: "detail", id: "0902b0cb-faf5-49b3-be47-105dcf90ccf6", what: "Löggæsla og samfélagið 2025 · website …-2026", reason: "Löggæsla og samfélagið 2025: this website is the 2026 page (8b22fe89); the 2025 page is already on the edition (batch G5-9)" },
  { kind: "appearance", id: "2a3c1927-d9cb-46ef-aab6-af07dab7698a", what: "Löggæsla og samfélagið 2024 · Rannveig Þórisdóttir", reason: "Löggæsla og samfélagið 2024: the proof page c35cbb4b is the civil protection department's own annual conference (Hilton Reykjavík Nordica, Oct 2025), another event (batch G5-9)" },
  { kind: "appearance", id: "ac5eb133-8bdf-46a4-9c3b-4890ea9639f9", what: "Löggæsla og samfélagið 2025 · Sigríður Björk Guðjónsdóttir", reason: "Löggæsla og samfélagið 2025: the proof page c35cbb4b is the civil protection department's own annual conference, another event (batch G5-9)" },
  { kind: "appearance", id: "ef26387a-8e9d-41ff-95b5-97ac4e2674b4", what: "Löggæsla og samfélagið 2025 · Rannveig Þórisdóttir", reason: "Löggæsla og samfélagið 2025: the proof page c35cbb4b is the civil protection department's own annual conference, another event (batch G5-9)" },
  { kind: "appearance", id: "52739157-b45e-4b2c-ba40-d7faddccad58", what: "Löggæsla og samfélagið 2026 · Rannveig Þórisdóttir", reason: "Löggæsla og samfélagið 2026: the proof page c35cbb4b is the civil protection department's own annual conference, another event (batch G5-9)" },
  { kind: "appearance", id: "18170eaa-cd5e-45a5-a62b-3fdabd9e3c00", what: "EENA 2025 · Kimmo Kohvakka", reason: "EENA 2025: the proof page 088ae4b2 is the Palopäällystöpäivät 2026 brochure, another event; the 2025 presence uses the EENA programme (batch G5-9)" },
  { kind: "detail", id: "2c830646-0a23-4e96-9494-825751252ab7", what: "Slovak municipal police conference 2025 · website = 2026 programme PDF", reason: "Odborná konferencia mestských a obecných polícií 2025: this website is the 2026 (II.) programme PDF 31a5c37b; no 2025 programme was found (batch G5-21)" },
  { kind: "appearance", id: "a18741ef-f924-4ffd-a607-b2f064e0a2ab", what: "Slovak municipal police conference 2025 · Miroslav Antal", reason: "Odborná konferencia mestských a obecných polícií 2025: the proof page 31a5c37b is the 2026 programme, another edition (batch G5-21)" },
  { kind: "detail", id: "414dabe4-2805-40e5-91ea-afc4d6423925", what: "Pelastustoimen ajankohtaispäivät 2025 · website = 2026 Satakunta page", reason: "Pelastustoimen ajankohtaispäivät 2025 (Mikkeli): this website is the 2026 Pori page 23488437, another edition (batch G5-21)" },
  { kind: "appearance", id: "330c6319-354e-4ed2-8d29-9986df5374c6", what: "Razvoj operativnih sposobnosti 2026 · Marijana Klanac", reason: "Razvoj operativnih sposobnosti 2026: the proof page 0801b587 is the \"Vatrodojava i zaštita od požara\" conference (Zagreb, 29 Sep 2026), another event (batch G5-21)" },
  { kind: "detail", id: "1bfe6a6b-d583-49e5-85cc-a3ddc870d4d3", what: "Droniada Future Forum 2024 · website (page holds the 2025 summary)", reason: "Droniada Future Forum 2024: the saved page 7b6e795b is the 2025 summary, another edition (batch G5-19)" },
  { kind: "detail", id: "d60742f3-f4e4-4f43-b3ec-6d4b48cc9b5d", what: "Bogatajevi dnevi 2024 · website = 2026 event page", reason: "Bogatajevi dnevi 2024: this website is the 2026 event page 04ca4de1; the 2024 page is already on the edition (batch G5-7)" },
  { kind: "appearance", id: "4f167b20-f39c-46d9-993f-c754ac4ffa13", what: "Pelastustoimen tutkimuspäivät 2024 · Mika Kiiskinen", reason: "Pelastustoimen tutkimuspäivät 2024: the proof page ea7c3d1e is the Drone Seminar agenda (droneseminar.org), another event; the Finnish Border Guard presence uses the right page (batch G5-5)" },
  { kind: "appearance", id: "9c0987dd-6f75-42ca-8b19-77f72fb3d64c", what: "SPIK 2024 · Peter Huber (topic \"Gefahr aus der Luft\")", reason: "SPIK 2024: the agenda a1760298 puts Peter Huber on \"Nicht einfach eine ELS-Migration\" (with Hexagon); the drone talk is Hansjürg Inniger's (batch G5-5)" },
  { kind: "appearance", id: "7f69f2b6-3289-47e5-9e84-1234d3ed199e", what: "Stati Generali della protezione civile 2025 · Matteo Piantedosi", reason: "Stati Generali 2025: the proof page ffaacf84 is the FSP Firenze drone convegno, another event (batch G5-5)" },
  { kind: "appearance", id: "c3382557-4fb1-4079-b6fb-52cc84c9fb24", what: "Dni Ministerstva vnútra SR 2026 · Matúš Šutaj Eštok", reason: "Dni Ministerstva vnútra SR 2026: the proof page 1995fb42 is the C-UAS forum news (Častá-Papiernička), another event (batch G5-19)" },
  { kind: "presence", id: "de86a413-7c2f-4e79-9f14-c78c30adc85c", what: "BEDEX 2027 · Senhive exhibitor", reason: "BEDEX 2027: the profile 4dec073d is from the live list, which still holds the 2026 exhibitors; Senhive is a 2026 exhibitor (c1ff77df) and no 2027 booking was found (batch 11)" },
];

const WRITE = process.argv.includes("--write");
// The table name is chosen at run time (TABLE[kind]), which the generated client types cannot follow; read-only checks.
const read = jobDb() as unknown as SupabaseClient;
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;

const TABLE: Record<Kind, string> = { session: "event_session", appearance: "event_appearance", presence: "event_presence", detail: "event_edition_detail" };
const tally = { undone: 0, would: 0, already: 0, left: 0, failed: 0 };
console.log(WRITE ? "WRITE" : "DRY RUN");
for (const t of TARGETS) {
  const { data: row, error } = await read.from(TABLE[t.kind]).select("id, review_status").eq("id", t.id).maybeSingle();
  if (error || !row) { tally.failed++; console.log(`FAIL ${t.kind} ${t.id} ${t.what}: ${error?.message ?? "not found"}`); continue; }
  const status = String(row.review_status);
  if (status === "undone") { tally.already++; console.log(`ALREADY UNDONE ${t.kind} ${t.id} ${t.what}`); continue; }
  if (t.kind !== "session" && status !== "pending") {
    tally.left++;
    console.log(`LEFT ${t.kind} ${t.id} ${t.what}: ${status}, kept by a person (final; no RPC undoes a kept ${t.kind})`);
    continue;
  }
  if (t.requires) {
    const { data: rep } = await read.from("event_session").select("id, review_status").eq("edition_id", t.requires.edition).eq("title", t.requires.title).eq("source_item_id", t.requires.item).maybeSingle().throwOnError();
    if (!rep || rep.review_status === "undone") { tally.left++; console.log(`WAIT ${t.kind} ${t.id} ${t.what}: the replacement session from page ${t.requires.item.slice(0, 8)} is not loaded yet; not undone`); continue; }
  }
  if (!WRITE) { tally.would++; console.log(`would undo ${t.kind} ${t.id} ${t.what} (${status})\n    reason: ${t.reason}`); continue; }
  const r = t.kind === "session"
    ? await db.rpc("undo_event_sessions", { p_session_ids: [t.id], p_reason: t.reason })
    : t.kind === "detail"
      ? await db.rpc("undo_edition_details", { p_ids: [t.id], p_reason: t.reason })
      : await db.rpc("undo_event_rows", { p_appearance_ids: t.kind === "appearance" ? [t.id] : [], p_presence_ids: t.kind === "presence" ? [t.id] : [], p_reason: t.reason });
  if (r.error) { tally.failed++; console.log(`FAIL ${t.kind} ${t.id} ${t.what}: ${r.error.message}`); continue; }
  tally.undone++;
  console.log(`UNDONE ${t.kind} ${t.id} ${t.what} (${r.data})\n    reason: ${t.reason}`);
}
console.log(`\n${TARGETS.length} rows · ${WRITE ? `${tally.undone} undone` : `${tally.would} would be undone`} · ${tally.already} already undone · ${tally.left} left for the owner · ${tally.failed} failed`);
process.exit(0);
