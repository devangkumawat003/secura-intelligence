/**
 * Builds reader test set 3 from test set 2 (owner decisions, 19 Nov 2026). Only rows these decisions cover change:
 *  1. dock words with no maker named → a dock row with vendor "Unknown" (owner rule 11 Nov 2026);
 *  2. the agency's dock (or drones) in use but no stage row → the stage the words support (trial = pilot, never from
 *     future / plan words);
 *  3. a drone tender or purchase run by one body for another → the case belongs to the agency the drones are for (the
 *     contracting body becomes another agency, which scorer 2+ leaves out).
 * Every added row is checked before the file is written: its words are on the saved page (`checkQuote`), and the app's
 * own `checkAnswerSet` keeps it with the same value (not refused, not re-tagged by the stage cap).
 * Case order is unchanged, so saved raw outputs (`<dir>/<case index>.json`) still line up for --from-raw.
 *
 *   npx tsx --import ./scripts/seed/real/register.mjs docs/research/logs/remediation-2026-11-19/reader-test-set-3/build-set-3.mts [--dry]
 */
import fs from "node:fs";
import path from "node:path";
import { answerSetUrls, checkAnswerSet } from "../../../../../src/modules/extraction/rules/answer-check";
import { answerSetSchema } from "../../../../../src/modules/extraction/rules/answer-schema";
import { checkQuote } from "../../../../../src/modules/extraction/rules/quote-check";

const ROOT = path.resolve(import.meta.dirname, "../../../../..");
const GOLD = path.join(ROOT, "src/modules/extraction/evals/gold");
const LOG = path.join(ROOT, "docs/research/logs/remediation-2026-11-19/reader-test-set-3.json");
const dry = process.argv.includes("--dry");

type Row = { question: "dock" | "stage"; field: string; value: string; words: string };
type Add = { decision: 1 | 2; index: number; hash: string; row: Row; why: string };
type Refile = { decision: 3; index: number; hash: string; from: { name: string; aliases?: string[] }; to: { name: string; aliases: string[] }; why: string };

const unknownDock = (index: number, hash: string, words: string, why: string): Add => ({ decision: 1, index, hash, row: { question: "dock", field: "vendor", value: "Unknown", words }, why });
const stage = (index: number, hash: string, value: string, words: string, why: string): Add => ({ decision: 2, index, hash, row: { question: "stage", field: "stage", value, words }, why });

const ADDS: Add[] = [
  unknownDock(4, "4be21266c383", "DFR bygger på forhåndsplasserte droner i såkalte «drone-i-boks»-løsninger.", "Politiet's DFR runs from drone-in-a-box units; no maker on the page."),
  unknownDock(10, "98ddece01585", 'Before testing could begin, RCMP "nested" each drone inside a drone box on a building rooftop within each patrol area.', "RCMP's trial drones sat in rooftop drone boxes; no maker on the page."),
  unknownDock(22, "2e6208dd98d3", "Die Drohnen stehen in speziellen Dockingstationen der Feuerwachen in Schwabing und Ramersdorf und können nach einer Alarmierung innerhalb von etwa 30 Sekunden starten.", "Docking stations at two fire stations (gold already holds the sites); no maker on the page."),
  unknownDock(52, "7e224ff4e20e", "An zwei Drohnenstandorten, auf der Feuerwache 4 - Schwabing und der Feuerwache 5 - Ramersdorf, stehen die automatisierten Drohnen in Dockingstationen bereit.", "Docking stations at two fire stations (gold already holds count and sites); no maker on the page."),
  unknownDock(59, "76a7b27716", "Drony čekají na vzlet ve speciálních dokovacích stanicích.", "The park's drones wait in docking stations; no maker on this page (the DJI Dock page is another case)."),
  unknownDock(88, "2f5bd4fcf3d9", "The British Transport Police (BTP) has become the first police force in the UK to operationalise a remote ‘drone in a box’ capability, marking a significant advancement in policing technology aimed at improving public safety and reducing disruption across the railway network.", "BTP's drone-in-a-box (gold already holds the site Leeds); no maker on the page."),
  unknownDock(91, "b68900be3a86", "Zwei Dockingstationen, an der Feuerwache 4 in Schwabing und an der Feuerwache 5 in Ramersdorf, versorgen die automatisierten Systeme.", "Docking stations at two fire stations (gold already holds count and sites); no maker on the page."),
  unknownDock(111, "85a60e88cabc", "Tatrzańskie ochotnicze pogotowie ratunkowe zakończyło testy nowych stacji dokujących dla dronów.", "TOPR finished testing new docking stations; no maker on this page (the DJI DOCK3 page is another case)."),
  unknownDock(89, "d33bacc872da", "Nakup brezpilotnih zrakoplovov z avtomatskim vzletanjem in pristajanjem iz fiksne platforme ter izdelava dokumentacije in usposabljanje osebja za pridobitev operativnega dovoljenja za delo s sistemi.", "Port of Koper buys drones that take off and land automatically from a fixed platform (a dock); no maker on the notice."),
  unknownDock(94, "aafd6c630f61", "Daarnaast gaan\nwe testen met het gelijktijdig gebruiken van meerdere\ndroneboxen.", "Rijkswaterstaat's year plan: testing several droneboxes at once; no maker on the page."),
  unknownDock(105, "4ee178436816", "De nationale primeur is voor de Glanerbrugse brandweer waar in het voorjaar z’n drone met docking station op het droneplatform wordt geparkeerd.", "Brandweer Twente's planned drone with docking station (a decided plan; the gold stage is intent); no maker on the page."),
  stage(17, "8a3ff7d46f1e", "deployed", "Daar werkt Rijkswaterstaat samen met de Provincie Noord-Holland en het Nationale Databank Wegverkeer met een DJI Dock 2, onder meer voor incidentmanagement op weg en water.", "Owner's example: Rijkswaterstaat works with a DJI Dock 2 at Kooy Sluis for incident management; no trial or future words."),
  stage(28, "33f9fdc4114e", "deployed", "Spain's Guardia Civil used DJI Dock 3 and the Matrice 4D Series for motorsport event security, with project support from MCR Pro.", "Owner's example: the Civil Guard used DJI Dock 3 for event security."),
  stage(64, "3ecc1d30c51f", "pilot", "Testy se prováděly společně s příslušníky Hasičského záchranného sboru SR a Horské záchranné služby SR.", "Slovak firefighters tested drones (incl. DJI Dock 2) in a two-day trial: trial = pilot."),
  stage(111, "85a60e88cabc", "pilot", "Tatrzańskie ochotnicze pogotowie ratunkowe zakończyło testy nowych stacji dokujących dla dronów.", "TOPR's docking-station trial: trial = pilot."),
  stage(111, "85a60e88cabc", "deployed", '"W sytuacji, kiedy jest pełne zachmurzenie, mgła, noc i nasz śmigłowiec nie może działać, wtedy korzystamy z tego, co mogą drony.', "TOPR uses its drones when the helicopter cannot fly (drone use, not the dock trial)."),
  stage(113, "e5f3636863da", "deployed", "« La BSPP devient ainsi la première unité d’incendie et de secours du monde à déployer une solution autonome en zone urbaine », a-t-elle d’ailleurs souligné, dans un communiqué diffusé ce 30 novembre.", "This page's words say the BSPP equips itself with and deploys the Skeyetech system; no trial words in the sentence (the 'a expérimenté' page is another case, gold pilot)."),
  stage(11, "1a5a9ab38dca", "pilot", "Analyzing the K Division Drone as a First Responder Trials", "Agenda item: K Division (Alberta RCMP) ran DFR trials: trial = pilot."),
];

const REFILES: Refile[] = [
  {
    decision: 3,
    index: 90,
    hash: "d99f15cd3b69",
    from: { name: "Directorate of Defence", aliases: ["Direction de la défense", "MAEE-Direction de la Défense"] },
    to: { name: "Luxembourg Army", aliases: ["Armée luxembourgeoise"] },
    why: "Owner: the Directorate of Defence (contracting authority) buys 'douze drones Micro UAS pour les besoins de l’Armée luxembourgeoise'; the tender's facts belong to the army (account 'Luxembourg Army', alias 'Armée luxembourgeoise'). The authority is now another agency (not an alias), so scorer 3 leaves its rows out.",
  },
  {
    decision: 3,
    index: 50,
    hash: "d9e4856ada45",
    from: { name: "Swedish Defence Materiel Administration", aliases: ["Försvarets materielverk"] },
    to: { name: "Swedish Home Guard", aliases: ["Hemvärnet", "Home Guard"] },
    why: "Same pattern as Luxembourg: FMV 'has procured RPAS (drones) for the Home Guard on behalf of the Swedish Armed Forces'; the purchase belongs to the Home Guard (account 'Swedish Home Guard', native 'Hemvärnet'). FMV and the Armed Forces (its parent) are other agencies.",
  },
  {
    decision: 3,
    index: 106,
    hash: "cb5f7d55fc35",
    from: { name: "Swedish Defence Materiel Administration", aliases: ["Försvarets materielverk"] },
    to: { name: "Swedish Home Guard", aliases: ["Hemvärnet", "Home Guard"] },
    why: "The Norwegian copy of case 50: 'FMV har på oppdrag fra Försvarsmakten … anskaffet RPAS (droner) til Hemvärnet'.",
  },
];

const goldFile = path.join(GOLD, "cases.json");
const gold = JSON.parse(fs.readFileSync(goldFile, "utf8"));
if (gold.version !== 2) throw new Error(`expected test set 2, found ${gold.version}`);
const problems: string[] = [];
const log: unknown[] = [];

for (const a of ADDS) {
  const c = gold.cases[a.index];
  if (!c || !String(c.id).includes(a.hash)) problems.push(`case ${a.index} is not ${a.hash}`);
  const text = fs.readFileSync(path.join(GOLD, c.page), "utf8");
  const q = checkQuote({ pageText: text, quote: a.row.words });
  if (!q.found) problems.push(`case ${a.index}: words not on the page (${a.row.words.slice(0, 60)})`);
  if (c.expected.some((e: Row) => e.question === a.row.question && e.field === a.row.field && String(e.value).toLowerCase() === a.row.value.toLowerCase())) problems.push(`case ${a.index}: already holds ${a.row.field}=${a.row.value}`);
  // The app's own checks on this row alone, as the reader would propose it.
  const set = {
    account: { name: c.agency.name, country: c.agency.country, nameWords: c.agency.name, sourceUrl: c.url },
    pages: [{ url: c.url, publisher: "press" }],
    people: [],
    answers: [{ question: a.row.question, field: a.row.field, value: a.row.value, words: a.row.words, sourceUrl: c.url, ...(a.row.question === "dock" ? { group: "dock1" } : {}) }],
    notStated: [],
  };
  const parsed = answerSetSchema.parse(set);
  const check = checkAnswerSet(parsed, (url) => (answerSetUrls(parsed).includes(url) ? text : null));
  const kept = check.ok.find((r) => r.question === a.row.question && r.field === a.row.field);
  if (!kept || String(kept.value).toLowerCase() !== a.row.value.toLowerCase()) {
    problems.push(`case ${a.index}: checkAnswerSet ${kept ? `changes it to ${String(kept.value)}` : `refuses it (${check.rejected.map((r) => r.reason).join(", ")})`}`);
  }
  c.expected.push(a.row);
  log.push({ decision: a.decision, change: "add_row", case: a.index, id: c.id, url: c.url, row: a.row, quoteFound: q.found, keptByCheck: Boolean(kept), why: a.why });
}

for (const r of REFILES) {
  const c = gold.cases[r.index];
  if (!c || !String(c.id).endsWith(r.hash) || c.agency.name !== r.from.name) problems.push(`case ${r.index} is not ${r.from.name}|${r.hash}`);
  const before = { id: c.id, agency: { ...c.agency } };
  c.agency = { ...c.agency, name: r.to.name, aliases: r.to.aliases };
  c.id = `${r.to.name}|${r.hash}`;
  log.push({ decision: r.decision, change: "refile_agency", case: r.index, url: c.url, before, after: { id: c.id, agency: c.agency }, rowsMoved: c.expected.map((e: Row) => `${e.question}.${e.field}=${String(e.value)}`), why: r.why });
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
gold.version = 3;
gold.note = `${gold.note} Version 3 (19 Nov 2026, owner decisions): dock rows with vendor "Unknown" where the page's words prove a dock and name no maker; stage rows where the words show the agency's dock or drones in use and the set had none (trial = pilot); drone purchases run by one body for another filed under the agency the drones are for. Build log: docs/research/logs/remediation-2026-11-19/reader-test-set-3.json.`;
const summary = { added: ADDS.length, byDecision: { 1: ADDS.filter((a) => a.decision === 1).length, 2: ADDS.filter((a) => a.decision === 2).length, 3: REFILES.length }, expectedRows: gold.cases.reduce((n: number, c: { expected: unknown[] }) => n + c.expected.length, 0) };
console.log(JSON.stringify(summary));
if (dry) process.exit(0);
fs.writeFileSync(goldFile, `${JSON.stringify(gold, null, 2)}\n`);
fs.writeFileSync(LOG, `${JSON.stringify({ built: "2026-11-19", from: "gold/cases.json version 2 (120 pages, 286 rows)", to: "version 3", script: "docs/research/logs/remediation-2026-11-19/reader-test-set-3/build-set-3.mts", summary, changes: log }, null, 2)}\n`);
console.log("written");
