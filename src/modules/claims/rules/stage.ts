import { monthKey } from "@/shared/time";
import type { Confidence, DfrStage } from "./vocab";

/**
 * Rule 9.3 v2 (owner, 11 Nov 2026, S-local-45): the stage only goes up.
 * - Order key = the date the words state, else the page's publish date. A fact
 *   whose only date is the day we saved the page has no order key (null).
 * - lastEnded = the newest Ended with an order key. An Ended without one ends
 *   nothing; it is returned in `heldEndedIds` for a person to date.
 * - Candidates = Verified non-Ended facts whose month is after lastEnded's
 *   month (a same-month Ended wins). With no lastEnded, undated facts count too:
 *   only the highest matters.
 * - Stage = the highest ladder value among candidates; anchor = the newest fact
 *   at that stage. No candidates and a lastEnded → Ended.
 * - Expansion: when the stage is Deployed or Expanded, a lower fact dated in a
 *   later month than the first fact at the current stage is the next round
 *   ("Expansion: Intent"); the highest such, newest on a tie. Never the stage.
 * - Scope: `dockStage` runs the same rule on facts about the dock / DFR programme
 *   only; the Drone stage runs it on all stage facts.
 * SQL parity: v_dfr_account_profile (migration S-local-45), tests/db/s-local-45-stage-v2.test.ts.
 */

export type StageScope = "dock" | "drones";

export type StageClaimInput = {
  id: string;
  stage: DfrStage;
  /** Stated date, else publish date; null when only the saved day is known. */
  orderDate: Date | null;
  confidence: Confidence;
  /** What the fact is about; missing = drones in general. */
  scope?: StageScope;
};

export type CurrentStage = {
  stage: DfrStage;
  anchorClaimId: string;
  expansion: { stage: DfrStage; claimId: string } | null;
  /** Verified Ended facts with no order key: they end nothing until a person dates them. */
  heldEndedIds: string[];
} | null;

/** Higher = further along (Ended is handled apart). */
const HEIGHT: Record<DfrStage, number> = { intent: 1, pilot: 2, procurement: 3, deployed: 4, expanded: 5, ended: 0 };

/** Champion role and brief approach per stage (9.3 table). */
export const STAGE_GUIDE: Record<DfrStage, { championRole: string; briefApproach: string }> = {
  ended: { championRole: "Running (past)", briefApproach: "Learn why; win back" },
  expanded: { championRole: "Running", briefApproach: "Expansion, add-on, displacement" },
  deployed: { championRole: "Running", briefApproach: "Add-on or displacement" },
  procurement: { championRole: "Evaluating", briefApproach: "Meet the spec; respect quiet period" },
  pilot: { championRole: "Evaluating", briefApproach: "Win the pilot; shape requirements" },
  intent: { championRole: "Researching", briefApproach: "Educate; be the first credible voice" },
};

/** Live stages: after these, lower facts are an Expansion. */
export const LIVE_STAGES: readonly DfrStage[] = ["expanded", "deployed"];

const month = (d: Date | null) => (d ? monthKey(d) : null);
/** Newest first; undated last. */
const byNewest = (a: StageClaimInput, b: StageClaimInput) => (b.orderDate?.getTime() ?? -Infinity) - (a.orderDate?.getTime() ?? -Infinity);

export function currentStage(claims: readonly StageClaimInput[]): CurrentStage {
  const verified = claims.filter((c) => c.confidence === "verified");
  if (verified.length === 0) return null;

  const heldEndedIds = verified.filter((c) => c.stage === "ended" && c.orderDate === null).map((c) => c.id);
  const lastEnded = verified.filter((c) => c.stage === "ended" && c.orderDate !== null).sort(byNewest)[0] ?? null;
  const endedMonth = month(lastEnded?.orderDate ?? null);

  const candidates = verified.filter((c) => {
    if (c.stage === "ended") return false;
    if (endedMonth === null) return true;
    const m = month(c.orderDate);
    return m !== null && m > endedMonth;
  });

  if (candidates.length === 0) {
    return lastEnded ? { stage: "ended", anchorClaimId: lastEnded.id, expansion: null, heldEndedIds } : null;
  }

  const top = Math.max(...candidates.map((c) => HEIGHT[c.stage]));
  const atTop = candidates.filter((c) => HEIGHT[c.stage] === top).sort(byNewest);
  const anchor = atTop[0]!; // non-empty: top is the height of at least one candidate

  let expansion: { stage: DfrStage; claimId: string } | null = null;
  if (LIVE_STAGES.includes(anchor.stage)) {
    const firstLive = atTop.map((c) => month(c.orderDate)).filter((m): m is string => m !== null).sort()[0] ?? null;
    if (firstLive !== null) {
      const later = candidates
        .filter((c) => HEIGHT[c.stage] < top && (month(c.orderDate) ?? "") > firstLive)
        .sort((a, b) => HEIGHT[b.stage] - HEIGHT[a.stage] || byNewest(a, b));
      if (later[0]) expansion = { stage: later[0].stage, claimId: later[0].id };
    }
  }
  return { stage: anchor.stage, anchorClaimId: anchor.id, expansion, heldEndedIds };
}

/** Dock stage: the same rule over the facts about the dock / DFR programme only. */
export const dockStage = (claims: readonly StageClaimInput[]): CurrentStage => currentStage(claims.filter((c) => c.scope === "dock"));

/**
 * Stage words (9.3, 9.13): "will", "plans to", "aims to" and their equivalents never produce Deployed or
 * Expanded. Owner decision 25 (17 Nov 2026): such a fact is re-tagged Intent ("planning to"), not thrown away.
 * The one list for the whole app (the reader's check in extraction imports it). Left out on purpose because they
 * mostly do not mean the future: bare "plans" / "proposed", German "plant" (English "plant"), French "compte" (also
 * "account"). German "wird" / "werden" stay: they are often the future in police news (checked on the gold set).
 */
export const DEFAULT_FUTURE_INTENT_PHRASES: readonly string[] = [
  // en
  "will", "plans to", "planning to", "plan to", "aims to", "aim to", "intends to", "intend to", "is set to", "are set to",
  "expects to", "is expected to", "is launching", "are launching", "scheduled to", "planned", "upcoming", "next year",
  // pt
  "vai", "ira", "irao", "planeia", "planeja", "pretende", "preve", "tenciona",
  // es, ca
  "va a", "planea", "planifica", "prevé", "tiene previsto",
  // fr
  "prevoit", "envisage", "devrait", "projette",
  // de: "wird" / "werden" stay (the gold set's Hamburg page uses "werden" for a plan); with a re-tag to Intent an
  // ambiguous passive costs a stage step, not the fact.
  "wird", "werden", "soll", "sollen", "beabsichtigt", "künftig", "zukünftig", "demnächst", "geplant", "in zukunft", "werden wird", "eingesetzt werden soll",
  // nl
  "zal", "zullen",
  // no, da, sv
  "skal", "vil", "kommer att",
];

/**
 * Trial words (remediation plan Phase 7, 19 Nov 2026): a trial, test, exercise or demonstration is at most a Pilot,
 * never Deployed or Expanded (rule 9.3, 9.13), whatever the reader chose. Next to the future words on purpose: the
 * two lists decide the stage a quote can carry (`stageCapForWords`). An entry ending in "*" matches the word's start
 * ("erprob*" = erprobt, erproben, Erprobung). Left out on purpose: bare "pilot" (a drone pilot), Dutch "pilot"
 * (the English word), "piloted" / "piloting" ("remotely piloted aircraft"), bare "prova" / "prove" (Italian also
 * "proof"), Hungarian "gyakorlat" ("in practice"), Polish "pokaz*" ("shows") and bare "pilotaż" (also flying),
 * Estonian "piloot" (a pilot), "pilotní" / "pilotni" / "пилотн" alone (a pilot's), "test*" as a stem ("testimony").
 * False friends are blanked first (`TRIAL_FALSE_FRIENDS`).
 */
export const DEFAULT_TRIAL_PHRASES: readonly string[] = [
  // en
  "trial", "trials", "trialled", "trialed", "trialling", "trialing", "test", "tests", "testing", "tested", "test flight",
  "test flights", "test phase", "test period", "testbed", "test bed", "proof of concept", "pilot program", "pilot programme",
  "pilot project", "pilot phase", "pilot scheme", "pilot study", "pilot period", "pilot run", "pilot trial", "field trial", "field test", "evaluation phase", "exercise", "exercises", "drill", "drills", "demonstration",
  "demonstrations", "demo", "demos",
  // de
  "erprob*", "test*phase", "testbetrieb*", "testflug*", "testflüg*", "testlauf*", "testzweck*", "testreihe*", "getestet",
  "testet", "testen", "pilotprojekt*", "pilotphase*", "pilotbetrieb*", "pilotversuch*", "pilotierung*", "probebetrieb*",
  "probephase*", "probelauf*", "modellprojekt*", "modellversuch*", "versuchsphase*", "versuchsbetrieb*", "feldversuch*",
  "übung", "übungen", "großübung*", "vorführung*", "demonstration*",
  // fr
  "essai", "essais", "à l'essai", "expérimentation*", "expérimente", "expérimentent", "expérimenter", "projet pilote",
  "phase pilote", "phase de test", "phase d'essai", "testé", "testée", "testés", "testées", "exercice", "exercices",
  "démonstration*",
  // es, ca
  "prueba", "pruebas", "en pruebas", "período de prueba", "fase de prueba", "proyecto piloto", "programa piloto",
  "plan piloto", "prueba piloto", "ensayo", "ensayos", "simulacro", "simulacros", "ejercicio", "ejercicios",
  "demostración*", "experimentación", "experimental",
  // pt
  "teste", "testes", "em teste", "fase de testes", "projeto piloto", "projeto-piloto", "programa piloto", "ensaio",
  "ensaios", "exercício", "exercícios", "demonstração", "demonstrações", "experiência piloto",
  // it
  "sperimentazione", "sperimentale", "in prova", "progetto pilota", "fase sperimentale", "esercitazione",
  "esercitazioni", "dimostrazione", "dimostrazioni", "collaudo",
  // nl
  "proef", "proeven", "proefproject*", "proefperiode*", "proefopstelling*", "proefvlucht*", "proefdraai*",
  "pilotproject*", "pilotfase*", "testfase*", "getest", "oefening", "oefeningen", "demonstratie*",
  // no, da, sv
  "tester", "testes", "testet", "testperiode*", "testfase*", "testprosjekt*", "prøveprosjekt*", "pilotprosjekt*",
  "forsøk", "forsøket", "forsøksprosjekt*", "øvelse", "øvelser", "øvelsen", "demonstrasjon*", "prøvedrift*",
  "utprøving*", "prøver ut", "prøves ut", "testdrift*", "försök", "försöket", "försöksverksamhet*", "testverksamhet*",
  "övning", "övningar", "övningen", "provperiod*", "pilotprojektet", "demonstrationen",
  // da (19 Nov 2026: "forsøgsordningen afsluttet"; compounds only, bare "forsøg" is also "an attempt")
  "forsøgsordning*", "forsøgsprojekt*", "forsøgsperiode*", "forsøksordning*", "afprøvning*",
  // fi, et
  "kokeilu*", "koelento*", "pilottihanke*", "pilottiprojekti*", "harjoitus*", "testaus*", "testattiin", "katseprojekt*",
  "katsetus*", "pilootprojekt*", "õppus*",
  // pl
  "testy", "testów", "testowy*", "testowa*", "testowe*", "testowan*", "pilotażow*", "próbn*", "ćwiczeni*",
  "eksperyment*",
  // cs, sk
  "testování", "testovací*", "zkušební*", "zkušebně", "pilotní projekt*", "pilotním projekt*", "pilotního projekt*", "pilotní provoz*",
  "pilotný projekt*", "pilotného projekt*", "pilotnom projekt*", "testovanie", "skúšobn*",
  "cvičení", "cvičenie", "ukázka", "ukážka", "experiment*",
  // hu
  "teszt*", "próbaüzem*", "próbarepülés*", "kísérlet*", "pilot projekt*", "pilotprojekt*", "bemutató", "bemutatón", "bemutatója",
  // ro
  "testare", "testări", "teste", "proiect pilot", "proiect-pilot", "program pilot", "fază pilot", "exercițiu",
  "exerciții", "demonstrați*", "experimental*",
  // hr, sl, sr
  "testiranj*", "pilot projekt", "pilot-projekt*", "pilotni projekt*", "pilotnog projekt*", "pilotnom projekt*", "probni*", "probno", "vježb*", "preizkus*", "poskusn*",
  "vaja", "vaje", "demonstracij*", "pokazn*",
  // bg, uk, sr-Cyrl
  "тест*", "пилотен проект", "пилотния проект", "пилотна програма", "пілотний проєкт*", "пілотного проєкт*", "изпитан*",
  "випробуван*", "учение", "учения",
  "демонстрац*", "експеримент*",
  // el
  "δοκιμ*", "πιλοτικ*", "άσκηση", "ασκήσεις", "επίδειξη*", "πειραματικ*",
  // tr
  "deneme*", "pilot proje*", "pilot uygulama*", "tatbikat*", "deneysel", "test uçuş*",
  // lv, lt
  "izmēģinājum*", "pilotprojekt*", "demonstrācij*", "bandom*", "bandym*", "testav*", "pratyb*",
];

/**
 * Phrases that contain a trial word but say nothing about a trial (blanked before the trial words are read): a court
 * trial, exercising a right or a power, a test result, a pilot's licence.
 */
export const TRIAL_FALSE_FRIENDS: readonly string[] = [
  "stand trial", "on trial for", "murder trial", "criminal trial", "trial court", "court trial", "trial judge", "jury trial",
  "tested positive", "tests positive", "test positive", "testé positif", "testée positive", "drug test*", "alcohol test*", "breath test*", "testimon*",
  "testament*", "exercis* of", "exercis* their", "exercis* its", "exercis* his", "exercis* her", "exercis* the right",
  "exercis* caution", "exercis* power*", "exercis* discretion", "exercis* control", "exercis* authority", "ejercicio de", "en el ejercicio", "ejercicio fiscal",
  "ejercicio 20*", "exercício de 20*", "exercício fiscal", "dans l'exercice", "l'exercice de ses", "exercice budgétaire",
  "exercice 20*", "corona-test*", "covid-test*", "pcr-test*", "schnelltest*",
];

const stripAccents = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "");
const normalise = (s: string) => stripAccents(s.normalize("NFKC")).toLowerCase().replace(/\s+/g, " ");

/** One phrase as a whole-word pattern; a trailing "*" lets the word go on ("erprob*"). */
function phraseRe(phrase: string): RegExp {
  const stem = phrase.endsWith("*");
  const body = normalise(stem ? phrase.slice(0, -1) : phrase)
    .split("*")
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/'/g, "['’]"))
    .join("[\\p{L}\\p{N}]*");
  return new RegExp(`(?<![\\p{L}\\p{N}])${body}${stem ? "[\\p{L}\\p{N}]*" : ""}(?![\\p{L}\\p{N}])`, "gu");
}

const phraseCache = new Map<string, RegExp>();
const cachedRe = (phrase: string) => {
  let re = phraseCache.get(phrase);
  if (!re) {
    re = phraseRe(phrase);
    phraseCache.set(phrase, re);
  }
  re.lastIndex = 0;
  return re;
};

/** The phrases of `phrases` found in `text` (whole word, accent- and case-insensitive), after blanking `falseFriends`. */
function phrasesIn(text: string, phrases: readonly string[], falseFriends: readonly string[] = []): string[] {
  let haystack = normalise(text);
  for (const ff of falseFriends) haystack = haystack.replace(cachedRe(ff), (m) => " ".repeat(m.length));
  const found = new Set<string>();
  for (const phrase of phrases) if (cachedRe(phrase).test(haystack)) found.add(phrase);
  return [...found];
}

/** Future-intent phrases found in `text` (whole-word, accent- and case-insensitive). */
export function futureIntentPhrases(
  text: string,
  phrases: readonly string[] = DEFAULT_FUTURE_INTENT_PHRASES,
): string[] {
  return phrasesIn(text, phrases);
}

/** Trial, test, exercise or demonstration words found in `text` (`DEFAULT_TRIAL_PHRASES`, false friends left out). */
export function trialPhrases(
  text: string,
  phrases: readonly string[] = DEFAULT_TRIAL_PHRASES,
  falseFriends: readonly string[] = TRIAL_FALSE_FRIENDS,
): string[] {
  return phrasesIn(text, phrases, falseFriends);
}

/** A quote with future-intent wording may not support a Deployed or Expanded claim (re-tag it Intent). */
export function stageWordingViolation(stage: DfrStage, quote: string): string[] {
  return stage === "deployed" || stage === "expanded" ? futureIntentPhrases(quote) : [];
}

export type StageCap = { stage: "intent" | "pilot"; why: "future" | "trial"; phrases: string[] };

/**
 * The cap the words put on a stage: Deployed or Expanded on future words → Intent (owner decision 25), else on trial /
 * test / exercise / demonstration words → Pilot (remediation plan Phase 7). Ended on trial / test words → Pilot (owner,
 * 19 Nov 2026: "a finished trial or test is Pilot, not Ended; Ended means the programme itself stopped"), so "finished
 * testing", "zakończyło testy", "the trial ended", "Testphase abgeschlossen" stay Pilot; future words never move an
 * Ended. Null when the words carry the stage, and for every other stage (a Pilot on "will test" stays Pilot;
 * Procurement is not capped).
 */
export function stageCapForWords(stage: string, words: string): StageCap | null {
  if (stage === "ended") {
    const trial = trialPhrases(words);
    return trial.length > 0 ? { stage: "pilot", why: "trial", phrases: trial } : null;
  }
  if (stage !== "deployed" && stage !== "expanded") return null;
  const future = futureIntentPhrases(words);
  if (future.length > 0) return { stage: "intent", why: "future", phrases: future };
  const trial = trialPhrases(words);
  if (trial.length > 0) return { stage: "pilot", why: "trial", phrases: trial };
  return null;
}

/** The stage a quote can carry: Deployed or Expanded on future words → Intent, on trial words → Pilot; Ended on trial words → Pilot. */
export function stageForWords<S extends string>(stage: S, quote: string): S | "intent" | "pilot" {
  return stageCapForWords(stage, quote)?.stage ?? stage;
}
