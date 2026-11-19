/**
 * The Auto-accept money guard (remediation plan Phase 7, owner yes 19 Nov 2026), pure. Same idea as the stage guard
 * (`stage-guard.ts`): a money fact (a tender, a grant or a budget) is accepted without a click only when it is money for
 * drones. Its own words, or the notice's subject or CPV codes, must name drones, UAS, RPAS, docks or counter-drone
 * (owner: counter-drone money counts), and the words must not read as one of the owner's acceptance-criteria reject or
 * review kinds for money (`evals/acceptance/criteria-2026-11-18.json`):
 *  - helicopters or crewed aircraft (reject), also when a drone is named next to them;
 *  - a budget or amount with no drone named (reject), or a general budget (the agency's or the year's whole budget);
 *  - tender details, values or programmes with no drone named (review: a person judges);
 *  - a use that is not public safety: light show, delivery, research or schooling, cleaning, mapping or surveying,
 *    farming, spraying or wildlife (meadow birds, fawns before mowing), filming, inspecting buildings or networks,
 *    underwater drones (a person judges).
 * Everything it refuses waits in the Review queue; the reader is unchanged.
 *
 * Words: the word sort's drone lists (`namesDrone`, `@/shared/drone-words`, plus dock words and drone products), the
 * TED search's words for unmanned aircraft (`collectors/rules/ted.ts` › `TED_WORDS`) and its CPV code 35613000; the
 * light-show, delivery and research patterns are the stage guard's own.
 *
 * Which words count:
 *  - the group as a whole: every row's words, or the notice's subject (its register title, or a tender register
 *    page's title) or CPV codes;
 *  - a title or programme row on its own: its own words, unless the notice itself is for drones;
 *  - an amount: its own words, or the notice, tender title or programme it sits with (a notice's "Estimated value:
 *    6000000" is that tender's value). An amount with none of these naming a drone, or one that is a whole budget
 *    ("total budget 2026", "begroting 2026"), is a general budget.
 * Reference, portal and deadline rows are labels ("TED notice 214436-2024"): the group's words decide for them.
 */

import { DELIVERY, LIGHT_SHOW, RESEARCH, namesDrone } from "./stage-guard";

const R = (s: string) => new RegExp(s, "iu");

/** CPV codes for drones: 35613000 unmanned aerial vehicles (searched by the TED collector), 35613100 unmanned combat
 *  aerial vehicles, 34711200 non-piloted aircraft. */
export const DRONE_CPV_CODES: readonly string[] = ["35613000", "35613100", "34711200"];

/** Unmanned-aircraft phrases the drone lists leave out ("Non-piloted aircraft", "unmanned aircraft system", Polish
 *  "bezzałogowy statek powietrzny", Croatian "bespilotna letjelica"; TED's own words). */
const UNMANNED_AIRCRAFT = R(
  String.raw`(non|un|uncrew|unpilot)[- ]?(piloted|manned|crewed) (aerial|aircraft|air vehicle|flying)|remotely piloted (aircraft|aerial)|\b(rpas|uas|uav|suas|muas|sapr)\b|aeromobil\p{L}* a pilotaggio remoto|pilotaggio remoto|bezzałogow\p{L}*|bespilotn\p{L}*|bezpilotn\p{L}*|bez pilota|fără pilot|sans pilote|aéronef\p{L}* sans|no tripulad\p{L}*|não tripulad\p{L}*|obemannad\p{L}*|ubemannede?\b|ubemannet\p{L}*|unbemannt\p{L}*|onbemand\p{L}*|miehittämät\p{L}*|pilóta nélküli|bezposádkov\p{L}*|nepilotovan\p{L}*`,
);

/** Words that turn an aircraft word into a drone ("unmanned aircraft", "samolot bezzałogowy"), masked before the
 *  crewed-aircraft test. */
const UNMANNED_BEFORE = String.raw`(?:non|un|uncrew|unpilot)[- ]?(?:piloted|manned|crewed)|remotely piloted|onbemand\p{L}*|unbemannt\p{L}*|obemannad\p{L}*|ubemannede?|ubemannet\p{L}*|bezzałogow\p{L}*|bezpilotn\p{L}*|bespilotn\p{L}*|miehittämät\p{L}*|bezposádkov\p{L}*|nepilotovan\p{L}*`;
const AIRCRAFT_WORD = String.raw`aircraft|aerial vehicles?|air vehicles?|vliegtu\p{L}*|flugzeug\p{L}*|flygplan\p{L}*|fly\b|luftfartyg\p{L}*|luftfartøy\p{L}*|samolot\p{L}*|statk\p{L}* powietrzn\p{L}*|statek powietrzny|letadl\p{L}*|letjelic\p{L}*|lentokone\p{L}*|ilma-alu\p{L}*|aeronave\p{L}*|aéronef\p{L}*|aeromobil\p{L}*|légi jármű\p{L}*`;
const UNMANNED_MASK = new RegExp(
  String.raw`(?:${UNMANNED_BEFORE})(?:\s+\p{L}+)?\s+(?:${AIRCRAFT_WORD})|(?:${AIRCRAFT_WORD})\s+(?:${UNMANNED_BEFORE}|bez pilota|sans pilote|no tripulad\p{L}*|não tripulad\p{L}*|a pilotaggio remoto|fără pilot)`,
  "giu",
);

/** Crewed aircraft. "manned aircraft" and the plain aircraft words are tested only after the unmanned phrases are
 *  masked, so "UNMANNED AIRCRAFT SYSTEM" and "onbemand vliegtuig" are drones, not planes. */
const CREWED_AIRCRAFT = R(
  String.raw`helicop\p{L}*|helikop\p{L}*|hélicop\p{L}*|hubschrauber\p{L}*|elicott\p{L}*|śmigłow\p{L}*|vrtul\p{L}*|airplane|aeroplane|fixed[- ]wing (aircraft|plane)|flugzeug\p{L}*|vliegtuig\p{L}*|flygplan\p{L}*|lentokone\p{L}*|samolot\p{L}*|letadl\p{L}*|(crewed|manned) aircraft|seaplane|watervliegtuig|police aircraft|politifly\p{L}*|polisflyg\p{L}*|air support unit|air ambulance|luchtambulance|luftambulanse|ambulansflyg|rettungshubschrauber`,
);

/** Uses that are not public safety: a person judges (owner's examples: Oslo's window cleaning by drone). */
const OTHER_USE = R(
  String.raw`window[- ]?clean\p{L}*|facade|façade|fasade\p{L}*|fassade\p{L}*|gevel\p{L}*|vindus\p{L}*|fönster\p{L}*|\bvask\p{L}*|reinig\p{L}*|schoonma\p{L}*|nettoyage|limpieza|pulizia|czyszcz\p{L}*|rengör\p{L}*|rengjør\p{L}*|puhdist\p{L}*|clean(ing)? (of|with)|`
    + String.raw`spray\p{L}*|sprøyt\p{L}*|besprüh\p{L}*|bespuit\p{L}*|crop\p{L}*|agricult\p{L}*|landbruk\p{L}*|landbouw\p{L}*|jordbruk\p{L}*|landwirtschaft\p{L}*|pesticid\p{L}*|mosquito\p{L}*|mygg\p{L}*|muggen|insect\p{L}*|weidevogel\p{L}*|reekalf\p{L}*|reekalveren|rådyrkilling\p{L}*|rehkitz\p{L}*|kitzrettung|\bfawns?\b|wildlife|`
    + String.raw`\bmapping\b|aerial survey\p{L}*|land survey\p{L}*|topograph\p{L}*|topografi\p{L}*|topográf\p{L}*|bathymetr\p{L}*|bathymétr\p{L}*|photogrammetr\p{L}*|fotogrammetr\p{L}*|orthophoto\p{L}*|ortofoto\p{L}*|luchtfoto\p{L}*|flyfoto\p{L}*|kartlegg\p{L}*|kartläggning\p{L}*|oppmåling\p{L}*|landmåling\p{L}*|vermessung\p{L}*|geodet\p{L}*|geodézi\p{L}*|cadastr\p{L}*|kataster\p{L}*|\blidar\b|`
    + String.raw`filming|filmopnam\p{L}*|filmproduk\p{L}*|video production|aerial (photo|film|video)\p{L}*|`
    + String.raw`inspect\p{L}* (of |van |av |der |des )?(the )?(roofs?|bridges?|buildings?|power ?lines?|wind turbines?|pipelines?|solar|chimneys?|dak\p{L}*|bru\p{L}*|gebouw\p{L}*|brücke\p{L}*|ponts?|ponti)|roof inspection|bridge inspection|dakinspectie|takinspeksjon|broinspeksjon|bauwerksprüfung|brückenprüfung|power ?line|wind turbine|`
    + String.raw`undervanns\p{L}*|underwater|unterwasser\p{L}*|onderwater\p{L}*|undervattens\p{L}*|sous-marin\p{L}*|subacque\p{L}*|submarin\p{L}*|podwodn\p{L}*|\brov\b`,
);

/** The agency's or the year's whole budget (an amount that is not drone money even when drones are listed in it). */
const GENERAL_BUDGET = R(
  String.raw`(total|overall|annual|entire|whole|operating|capital|general|yearly) budget|budget (of|for) the (city|municipality|council|county|region|force|service|police|fire)|(city|municipal|county|council)'?s? budget|\b20\d\d(/\d\d)? budget|budget (for )?(the year )?20\d\d|begroting (van |voor )?20\d\d|gemeentebegroting|jaarbegroting|meerjarenbegroting|gesamthaushalt|haushalt(splan)? (für )?20\d\d|kommunalhaushalt|budsjett(et)? (for )?20\d\d|årsbudsjett|økonomiplan|årsbudget|kommunbudget|budżet (miasta|gminy|powiatu|województwa|na rok)|bilancio (di previsione|comunale|20\d\d)|presupuesto (municipal|general|20\d\d|anual)|budget (communal|municipal|annuel|général)`,
);

/** Tender registers (their page titles are the notice's subject). */
const TENDER_REGISTER_HOST =
  /(^|\.)(ted\.europa\.eu|doffin\.no|ezamowienia\.gov\.pl|boamp\.fr|tenderned\.nl|find-tender\.service\.gov\.uk|contractsfinder\.service\.gov\.uk|sell2wales\.gov\.wales|publiccontractsscotland\.gov\.uk|etenders\.gov\.ie|uvo\.gov\.sk|nen\.nipez\.cz|mercell\.com|e-avrop\.com|hankintailmoitukset\.fi|evergabe-online\.de|service\.bund\.de|contrataciondelestado\.es|base\.gov\.pt|e-nabavki\.gov\.mk|eop\.bg|e-licitatie\.ro|publicprocurement\.be|enot\.publicprocurement\.be|bekendmakingen\.overheid\.nl|simap\.ch|opic\.com|kgv\.hu|ekr\.gov\.hu)$/i;

export function isTenderRegisterUrl(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    return TENDER_REGISTER_HOST.test(new URL(url).hostname);
  } catch {
    return false;
  }
}

/** The notice behind a money fact's page, when it has one (the tenders module's register record). */
export type MoneyNotice = { subject: string | null; cpvCodes: readonly string[] };

export type MoneyGuardRefusal =
  /** No drone, UAS, dock or counter-drone in the words, the notice's subject or its CPV codes. */
  | "no_drone_named"
  /** Helicopters or crewed aircraft, also next to a drone (a person judges). */
  | "aircraft"
  /** An amount whose own words name no drone, or the whole budget of an agency or a year. */
  | "general_budget"
  | "light_show"
  | "delivery"
  | "research"
  /** Cleaning, mapping or surveying, farming, filming, inspecting buildings or networks, underwater drones. */
  | "other_use";

export type MoneyGuardResult = { ok: true; via: "words" | "notice" } | { ok: false; why: MoneyGuardRefusal; detail?: string };

const AMOUNT_FIELDS = new Set(["tender.estimatedValue", "grant.amount"]);
const SUBJECT_FIELDS = new Set(["tender.title", "grant.programme"]);

/** Drones, UAS, RPAS, docks or counter-drone named in these words. */
export function namesDroneForMoney(words: string | null | undefined): boolean {
  const w = words ?? "";
  return namesDrone(w) || UNMANNED_AIRCRAFT.test(w);
}

const droneCpv = (codes: readonly string[] | null | undefined) =>
  (codes ?? []).some((c) => DRONE_CPV_CODES.includes(String(c).replace(/[^0-9]/g, "").slice(0, 8)));

/**
 * May a money fact be accepted automatically? `rows` = the fact's rows (canonical field and own words; the date row is
 * left out); `notice` = the register record of its page, if any; `pageUrl` / `pageTitle` = its page (a tender
 * register page's title is the notice's subject; any other page's title is used only to refuse a light show, a
 * delivery or another use, never to find the drone the words leave out).
 */
export function moneyGuard(input: {
  rows: readonly { field: string; words: string }[];
  notice?: MoneyNotice | null;
  pageUrl?: string | null;
  pageTitle?: string | null;
}): MoneyGuardResult {
  const words = input.rows.map((r) => r.words ?? "").join(" \n ");
  const register = isTenderRegisterUrl(input.pageUrl);
  const subject = (input.notice?.subject?.trim() || (register ? input.pageTitle?.trim() : "") || "").trim();
  const title = input.pageTitle ?? "";
  const all = `${words}\n${subject}`;
  const refuseText = `${all}\n${title}`;

  if (CREWED_AIRCRAFT.test(all.replace(UNMANNED_MASK, " "))) return { ok: false, why: "aircraft" };
  if (LIGHT_SHOW.test(refuseText)) return { ok: false, why: "light_show" };
  if (DELIVERY.test(refuseText)) return { ok: false, why: "delivery" };
  if (OTHER_USE.test(refuseText)) return { ok: false, why: "other_use" };
  if (RESEARCH.test(all)) return { ok: false, why: "research" };

  const noticeForDrones = namesDroneForMoney(subject) || droneCpv(input.notice?.cpvCodes);
  if (!noticeForDrones && !namesDroneForMoney(words)) return { ok: false, why: "no_drone_named" };

  for (const r of input.rows) {
    if (SUBJECT_FIELDS.has(r.field) && !noticeForDrones && !namesDroneForMoney(r.words)) {
      return { ok: false, why: "no_drone_named", detail: `the ${r.field === "grant.programme" ? "programme" : "tender title"}'s own words name no drone` };
    }
  }
  // An amount is the value of the tender or programme it sits with: drone money when its own words name a drone, or
  // the notice, the tender title or the programme does (every title / programme row was checked above).
  const subjectForDrones = noticeForDrones || input.rows.some((r) => SUBJECT_FIELDS.has(r.field));
  for (const r of input.rows) {
    if (!AMOUNT_FIELDS.has(r.field)) continue;
    const own = r.words ?? "";
    if (GENERAL_BUDGET.test(own)) return { ok: false, why: "general_budget", detail: "the amount is a whole budget" };
    if (!subjectForDrones && !namesDroneForMoney(own)) return { ok: false, why: "general_budget", detail: "the amount's own words name no drone" };
  }
  return { ok: true, via: noticeForDrones ? "notice" : "words" };
}
