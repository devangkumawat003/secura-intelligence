/**
 * English for the 11 event series names left out of series-english-to-cache.mts as unsure (owner, 19 Nov 2026: "the
 * event names being translated to English is also not done, do it now"). Same cache and keys (S-local-70); the
 * series names themselves are not changed. Acronyms and proper names are saved as already English.
 *   npx tsx --env-file=.env.local scripts/research/series-english-extra.mts [--write]
 */
import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
const WRITE = process.argv.includes("--write");
const norm = (t: string) => t.normalize("NFKC").replace(/\s+/g, " ").trim();
const hash = (t: string) => createHash("sha256").update(norm(t)).digest("hex");
const LIST: Array<[string, string | null]> = [
  ["IGEF", null],
  ["WASP Workshop", null],
  ["LIHGA", null],
  ["Conferinţa conducătorilor administrațiilor vamale din regiunea europeană a Organizației Mondiale a Vămilor", "Conference of the Heads of Customs Administrations of the World Customs Organization European Region"],
  ["conferința de lansare oficială a proiectului „CQB-GUARD – Development of intervention capacity in special actions that take place in urban areas for cross-border missions", "Official launch conference of the CQB-GUARD project (Development of intervention capacity in special actions that take place in urban areas for cross-border missions)"],
  ["Conferința de lansare a Proiectului MD – ALERT – STUDY „Feasibility study and specific documentation for the implementation of the National Early Warning System", "Launch conference of the MD-ALERT-STUDY project (Feasibility study and specific documentation for the implementation of the National Early Warning System)"],
  ["Jahrestagung der Vereinigung der Schweizerischen Kriminalpolizeichefs (VSKC)", "Annual Conference of the Swiss Association of Criminal Police Chiefs (VSKC)"],
  ["Sicherheitstag Liechtenstein", "Liechtenstein Security Day"],
  ["Commissione “Affari Internazionali” dell’Associazione Internazionale delle Gendarmerie e delle Forze di Polizia a Statuto Militare (FIEP)", "International Affairs Commission of the International Association of Gendarmeries and Police Forces with Military Status (FIEP)"],
  ["La cultura della prevenzione e della riduzione del rischio", "The Culture of Prevention and Risk Reduction"],
  ["Congrés de l'Associació Europea de Psicologia de Bombers", "Congress of the European Association of Firefighter Psychology"],
];
const rows = LIST.map(([o, e]) => ({ hash: hash(o), original: norm(o), english: e, is_english: e === null }));
for (const r of rows) console.log(r.is_english ? `english   "${r.original}"` : `translate "${r.original}" → "${r.english}"`);
if (!WRITE) { console.log("dry run: nothing saved"); process.exit(0); }
const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;
const { data, error } = await db.rpc("save_text_translations", { p_rows: rows, p_model: "research-names-v1 (official name or translation, 19 Nov 2026)" });
if (error) throw error;
console.log("saved", data);
process.exit(0);
