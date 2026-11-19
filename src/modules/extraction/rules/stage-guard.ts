/**
 * The Auto-accept stage guard (remediation plan Phase 7, 19 Nov 2026), pure. A stage fact is accepted without a click
 * only when its OWN words name a drone (or a dock, an installed drone, a drone product) and read as one of the kinds the
 * owner's acceptance criteria accept (`evals/acceptance/criteria-2026-11-18.json`, choice "accept"); never when they
 * read as a reject kind (counter-drone or sightings, drone delivery, a light show, helicopters or planes, research or a
 * test-bed, drone rules or no-fly zones, a network or association) or a review kind (a council decision or permission,
 * words the patterns cannot sort), and never at a stage higher than the words carry. Everything it refuses waits in
 * the Review queue: a person decides (manual parity, FR-AIC-1). The reader is unchanged.
 *
 * The patterns come from the Auto-accept preview's sorter (docs/research/logs/remediation-2026-11-19/
 * autoaccept-preview-scripts/classify.ts), which rebuilt the criteria kinds as word patterns and was calibrated against
 * the criteria counts; the drone words are the word sort's own lists (`@/shared/drone-words`), the dock words the stage
 * scope's (`dockWordsIn`). Delivery always waits for a person, also when the agency itself flies the deliveries: the
 * words rarely say who flies.
 *
 * `autoAcceptDateProblem` is the same idea for the date that comes with a fact: the date's own words must state it
 * (with its year, at the value's precision) and must not be the article's publish or update time.
 */

import { dockWordsIn } from "@/modules/claims";
import { describesInstalledDrone, productsIn } from "@/shared/dock-models";
import { DRONE_WORDS } from "@/shared/drone-words";
import { isBareDate, parseStatedDate, statedDateMatches, type StatedDatePrecision } from "./grounding";

const fold = (s: string) => s.normalize("NFKC").toLowerCase();
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const R = (s: string) => new RegExp(s, "iu");

const DRONE_TERMS: readonly string[] = [...new Set(Object.values(DRONE_WORDS).flat().map(fold))].filter(Boolean);

/** Inflected forms the word lists leave out ("dronem", "Drohnenstaffel", "drônes"); "dronning" (queen) is not a drone. */
const DRONE_STEM = /(?<![\p{L}])(?!dronning)(drön\p{L}*|drôn\p{L}*|drohn\p{L}*|droon\p{L}*|drone\p{L}*|dron\p{L}*|drón\p{L}*)|(?<![\p{L}])(multi-?copter|quadcopter|quadrocopter|multikopter|kopter|uas|uav|rpas|bsp|vant|sapr|unmanned|uncrewed|onbemand\p{L}*|unbemannt\p{L}*|sans pilote|no tripulad\p{L}*|bezzałog\p{L}*|bezpilot\p{L}*|bespilot\p{L}*|miehittämät\p{L}*|pilóta nélküli)(?![\p{L}])/iu;

/** True when the words name a drone: a drone word in any language we hold, a dock word, an installed drone or a drone product. */
export function namesDrone(words: string): boolean {
  const t = fold(words ?? "");
  if (!t.trim()) return false;
  const listed = DRONE_TERMS.some((w) => (w.length <= 4 ? new RegExp(`(^|[^\\p{L}\\p{N}])${escape(w)}([^\\p{L}\\p{N}]|$)`, "u").test(t) : t.includes(w)));
  return listed || DRONE_STEM.test(t) || dockWordsIn(words).length > 0 || describesInstalledDrone(words) || productsIn(words).some((p) => p.kind !== "counter_drone");
}

const namesDock = (w: string) => dockWordsIn(w).length > 0 || describesInstalledDrone(w);

// --- Reject kinds ---------------------------------------------------------------------------------------------------
/** Shared with the money guard (`money-guard.ts`). */
export const LIGHT_SHOW = R(String.raw`light ?show|lichtshow|lysshow|ljusshow|valoshow|drone[- ]?show|droneshow|dronen?show|drohnenshow|spectacle de drones|show de drones|spettacolo di droni|pokaz dronów|drónshow|show aereo`);
/** Shared with the event-talk rule (`event-fact-rule.ts`). */
export const COUNTER = R(
  String.raw`counter[- ]?(drone|uas)|anti[- ]?(drone|drohn|dron)|antidron|antydron|c-uas|drone ?detecti|detect\w* (of )?(illegal |unknown |hostile |rogue )?drones|drohnenabwehr|drohnendetekt|drohnen-?abwehr|dronedetectie|detectie van drones|onbekende drones|unknown drones|drone sightings?|sightings? of drones|drone incursion|droneobservasjon|droner (er |ble )?observert|ukjente droner|drönarobservation|okända drönare|lutte anti-?drones?|détection de drones|neutrali[sz]\w* (the |a )?drone|jammer|stoorzender|intercept\w*|drone ?alarm|drone attack|droneangreb|droneangrep|dronevern|drönarskydd|wykrywani\w* dronów|drone wall|dronemuur|drohnenwall|droner over|drönare över|drones (spotted|seen) over|gesichtete drohnen|drohnensichtung|drohnenüberflüge|overvlieg\w* (van )?drones`,
);
/** Shared with the money guard (`money-guard.ts`). */
export const DELIVERY = R(
  String.raw`deliver\w* (by|with|using) (a )?drones?|drone[- ]deliver\w*|deliveries (by|with) drones?|deliver\w* (aeds?|defibrillators?|parcels|packages|blood|medic\w*|samples|food|medicines)|levering av (pakker|blod|prøver|medisin)|pakketbezorg\w*|bezorg\w* (met|per) drones?|parcel|package delivery|blood ?samples?|bloedmonster\w*|blodprøve\w*|blodprov\w*|lab(oratory)? samples|medical (transport|supplies|delivery)|medisinsk transport|medicijnen|defibrillat\w*|hjertestarter\w*|hjärtstartare|\baeds?\b|paketdrohne|livraison par drones?|consegna (con|tramite) droni|entrega (con|por) drones?|dostaw\w* (paczek|przesyłek|leków|krwi)|transport (av|of) (prøver|samples|blod|blood)|sample transport|fraktdrön\w*|frakt med drön\w*|droneleveranse|drone delivery`,
);
const AIRCRAFT = R(String.raw`helicop\w*|helikop\w*|hélicop\w*|hubschrauber|elicott\w*|śmigłow\w*|vrtul\w*|airplane|aeroplane|flugzeug|vliegtuig|flygplan|lentokone|samolot|letadl\w*|crewed aircraft|manned aircraft|seaplane|watervliegtuig|police aircraft|politiefly|polisflyg`);
const RULES = R(
  String.raw`no[- ]fly|geo-?zone|flight restriction|restricted airspace|luchtruimbeperking|verboden (te|om) (te )?vliegen|vliegverbod|flyforbud|flygförbud|flugverbot|interdiction de survol|divieto di sorvolo|prohibido volar|illegal(ly)? (flying|flown|drone|flight)|illegale? drone|\bfined\b|\bfines\b|boete|bøter?\b|bußgeld|amende|\bmulta\b|regelgeving|wetgeving|legislation|forskrift|verordnung|législation|u-space|drone rules|droneregels|dronereglar|droneregler|drönarregler|drohnenregeln`,
);
/** Shared with the money guard (`money-guard.ts`). */
export const RESEARCH = R(
  String.raw`universit\w*|hogeschool|hochschule|research project|onderzoeksproject|onderzoeksprogramma|forskningsprosjekt|forskningsprojekt|forschungsprojekt|projet de recherche|progetto di ricerca|proyecto de investigación|test ?bed|proeftuin|living lab|testcentrum|testsenter|test centre|test center|students?\b|studenten|leerlingen|\bphd\b|horizon (2020|europe)|\bh2020\b|\bschool\b|skole\b|scuola|école`,
);
const NETWORK = R(String.raw`\bnetwork\b|netwerk|nettverk|nätverk|netzwerk|réseau|association\b|vereniging|forening|förening|verband|verein\b|consorti\w*|samenwerkingsverband|partnership|partnerschap|alliance|alliantie|\bcluster\b`);

// --- Accept kinds (with the stage each sets; "as_words" = the stage the words give) and the review kind --------------
const DOCKISH = R(String.raw`drone as first responder|drones as first responders|\bdfr\b|remote(ly)? (launch\w*|operated from|piloted from)|\bbvlos\b|beyond visual line|automat(ed|ic|isch\w*|isk\w*|ique|ico|izad\w*|yczn\w*)|autonom\w*|zonder piloot|ohne piloten|uten pilot|utan pilot|sans pilote sur place`);
const ON_CALL = R(String.raw`24/7|24 ?(timer|uur|hours|stunden|heures|ore|horas|godzin)|døgnet rundt|dygnet runt|rund um die uhr|around the clock|on[- ]call|vaktordning|permanence|permanent beschikbaar|bereitschaft|always available|altijd beschikbaar|day and night|dag en nacht|dag og natt|dag och natt|tag und nacht|jour et nuit`);
const COUNCIL = R(
  String.raw`gemeenteraad|college van burgemeester|schepencollege|politieraad|council (approved|voted|agreed|decided|has approved)|councillors approved|kommunestyre\w*|bystyre\w*|formannskap\w*|kommunfullmäktige|kommunstyrelse\w*|gemeinderat|stadtrat|kreistag|conseil (municipal|communal)|consiglio comunale|giunta|pleno municipal|rada (miasta|gminy|powiatu)|zastupitelstvo|approved (the )?(purchase|funding|budget|acquisition)|goedgekeurd|goedkeuring|godkjen\w*|godkänn?\w*|genehmig\w*|approuv\w*|approvat\w*|aprobad\w*|zatwierdz\w*|permission|toestemming|tillatelse|tillstånd|autorisation|autorizzazione|authori[sz]ation|vergunning|ontheffing|dispensation|\bwaiver\b`,
);
const TENDER = R(
  String.raw`tender\w*|aanbested\w*|\banbud\w*|anbudskonkurranse|upphandl\w*|ausschreib\w*|vergabe\w*|appel d'offres|appel d’offres|marché public|gara d'appalto|appalt\w*|licitaci\w*|concurso público|przetarg\w*|zamówie\w*|zakázk\w*|obstarávan\w*|kilpailut\w*|contract (was |has been )?awarded|awarded (a|the) contract|gegund|gunning|kontrakt\w*|tildelt|tilldela\w*|zuschlag|aggiudica\w*|adjudica\w*|framework (agreement|contract)|raamovereenkomst|rammeavtale|ramavtal|rahmenvertrag|accord-cadre|accordo quadro|acuerdo marco|umowa ramowa|\bcontract\b|contracted|contratad\w*|signed (a|an) (agreement|contract)`,
);
const BOUGHT = R(
  String.raw`bought|purchas\w*|acquir\w*|acquisition|aquisiç\w*|adquisici\w*|\bbuy\w*|kocht|gekocht|aangekocht|aanschaf\w*|kjøpt\w*|kjøper|köpt\w*|köper|købt|gekauft|angeschafft|beschafft|anschaffung|achet\w*|acquis\w*|acquist\w*|compr(ado|ó|a)\b|adquiri\w*|zakup\w*|kupi\w*|zakoupil\w*|nakúpil\w*|hankki\w*|received|ontvangen|mottatt|mottok|fått|erhalten|reçu|ricevut\w*|recibi\w*|otrzyma\w*|donat\w*|geschonken|schenk\w*|invest\w*|delivered|geleverd|levert|levererat|geliefert|livré|consegnat\w*|entregad\w*|dostarcz\w*|new drones?|nieuwe drones?|nye droner|ny drone|nya drönare|neue drohnen?|nouveaux drones|nouveau drone|nuovi droni|nuevos drones|nowe drony|financ\w*`,
);
const TRIAL = R(
  String.raw`\btest\w*|trial\w*|pilot ?(project|programme|program|phase|period|scheme)|pilotproje\w*|pilootproje\w*|proefproje\w*|\bproef\w*|uitprob\w*|oefen\w*|exercise\w*|demonstrat\w*|\bdemo\b|erprob\w*|testphase|pilotprojekt|übung\w*|\bessai\w*|expériment\w*|exercice\w*|sperimenta\w*|esercitazion\w*|prueba\w*|ensayo\w*|simulacro\w*|proyecto piloto|testow\w*|ćwicze\w*|pilotaż\w*|zkušeb\w*|cvičen\w*|\bprøv\w*|prøveprosjekt|pilotprosjekt|øvelse\w*|försök\w*|övning\w*|kokeilu\w*|harjoitu\w*|evaluat\w*|evalue\w*|evaluering|utvärder\w*|trialling|piloting`,
);
const TEAM = R(String.raw`(drone|drohnen|droner?|drönar|dron[óoy]?\w*)[- ]?(team|unit|eenheid|cel\b|squad|staffel|einheit|enhet|gruppe|grupp|enhed|unité|cellule|nucleo|unidad|zespół|jednostk|tým|teams|units)|\b(team|unit|squad|eenheid|enhet|einheit|unité|unidad|nucleo) (of |voor |für |de |di )?(drone|drohnen|drones|droni)`);
const SETUP = R(String.raw`set up|launch\w*|establish\w*|opgericht|opgezet|gestart|etablert|startet|opprett\w*|bildat|inrätta\w*|gegründet|aufgebaut|aufgestellt|créé\w*|mis en place|mise en place|costitu\w*|creado|creada|cread[oa]s|utworz\w*|założ\w*|new\b|nieuw\w*|nye?\b|neue?\b|nouvel\w*|nuov\w*|nuev\w*|now[aey]\b`);
const PLAN = R(
  String.raw`\bplan\w*|budget\w*|begroting\w*|budsjett\w*|haushalt\w*|bilancio|presupuest\w*|budżet\w*|rozpoč\w*|talousarvio\w*|\bstud(y|ie|ies)\b|utredning\w*|udredning|étude|\bstudio\b|estudio|\bmotion\b|\bmotie\b|interpellat\w*|\bforslag\b|förslag|\bantrag\b|proposition|mozione|moción|wniosek|intend\w*|\bintent\w*|\baims?\b|\bwill\b|\bzal\b|zullen|\bvil\b|\bskal\b|\bska\b|kommer til|kommer att|\bwird\b|\bwerden\b|\bsoll\w*|\bva\b|\bvont\b|sarà|será|będzie|\bfuture\b|toekomst|framtid|zukunft|avenir|futuro|consider\w*|overweeg\w*|vurder\w*|överväg\w*|erwäg\w*|envisag\w*|consult\w*|marktconsultatie|market (consultation|survey|dialogue)|markedsdialog|\brfi\b|request for information|wants? to|wil\b|willen|ønsker|vill\b|möchte|souhait\w*|desea|chce`,
);
const INCIDENT = R(
  String.raw`search\w*|\bzoek\w*|\bsøk\w*|\bsök\w*|\bsuche\w*|recherch\w*|ricerc\w*|búsqueda|poszukiw\w*|pátrán\w*|etsin\w*|missing|vermist\w*|savnet|försvunn\w*|vermisst\w*|disparu\w*|scompars\w*|desaparecid\w*|zaginion\w*|\bfire\b|\bfires\b|\bbrand\w*|feuer\w*|incendi\w*|pożar\w*|požár\w*|tulipalo\w*|accident\w*|ongeval\w*|ulykke\w*|olycka\w*|unfall\w*|incidente|wypad\w*|nehod\w*|onnettomuu\w*|arrest\w*|aangehouden|pågrep\w*|gripen|gripit|festgenommen|interpellé\w*|arrestat\w*|detenid\w*|zatrzyma\w*|zadržen\w*|pidätet\w*|suspect\w*|verdacht\w*|mistenkt\w*|misstänkt\w*|verdächtig\w*|sospett\w*|sospechos\w*|podejrzan\w*|podezřel\w*|epäil\w*|flood\w*|overstroming\w*|\bflom\w*|översvämning\w*|hochwasser|inondation\w*|alluvion\w*|inundaci\w*|powód\w*|povod\w*|tulva\w*|rescue\w*|redding\w*|redning\w*|räddning\w*|rettung\w*|sauvetage|soccorso|rescate|ratowni\w*|záchran\w*|pelast\w*|operati\w*|operasjon\w*|insats\w*|einsatz\w*|interven\w*|zásah\w*|located|\bfound\b|gevonden|funnet|hittade|gefunden|retrouvé\w*|ritrovat\w*|encontrad\w*|odnalez\w*|nalezen\w*|löyd\w*|\bcrowd\w*|festival|betoging|evenement|\bevent\b|\bmatch\b|wedstrijd|inspect\w*|inspekt\w*|inspeks\w*|inspecc\w*|monitor\w*|toezicht|overvåk\w*|övervak\w*|surveillance|sorveglianz\w*|vigilancia|nadzór|dohled|valvont\w*|traffic|verkeer|trafikk|\btrafik\b|verkehr|trafic|traffico|tráfico|doprav\w*|liikenne|burglar|inbre\w*|innbrudd|einbruch|cambriol\w*|furto|robo\b|kradzie\w*|thief|thieves|dief|tyv|chase|achtervolg\w*|pursuit|flucht|fugitive|vluchtte|fled`,
);
const USES = R(
  String.raw`\buse[sd]?\b|using|gebruik\w*|\bbruk\w*|använd\w*|\bnutz\w*|einsetz\w*|eingesetzt|utilis\w*|\busa\b|usano|utilizz\w*|utiliza\w*|używ\w*|wykorzyst\w*|použív\w*|käyttä\w*|has (a |its own |two |three |\d+ )?drones?|heeft (een |eigen |twee |\d+ )?drones?|har (en |egne |to |tre |\d+ )?droner?|har (en |egna |\d+ )?drönare|hat (eine |\d+ )?drohnen?|dispose|dispone|posiada|disponuje|fleet|vloot|flåte|flotta|flotte|flota|equipped|uitgerust|utstyrt|utrustad|ausgestattet|équipé\w*|dotat\w*|equipad\w*|wyposaż\w*|deploy\w*|\binzet\w*|ingezet|innsatt|operat\w*|fly\w*|vlieg\w*|flyg\w*|fliegen|vol\w*|vola\w*|vuel\w*|lata\w*|létá\w*|lentä\w*|pilot\w*`,
);

/**
 * Words that say the agency has drones in use (Deployed), narrower than USES: no "pilot", "fly", "operat" (they also
 * mean trials, Swedish "flyg" words and operations in general). Future and trial words are capped before this rule
 * (`stageCapForWords` in the accept path), so "will deploy" is already Intent here.
 */
const USE_VERBS = R(
  String.raw`\b(deploy(ed|s)?|used|uses|in use|in service|operational)\b|eingesetzt|setz\w* .{0,100}\bein\b|im einsatz|verfüg\w* über|nutzt|in gebruik|ingezet|\bzet\w* .{0,40} in\b|gebruikt|använd(er|s|es|e)\b|bruker|brukes|tatt i bruk|utilis(e|é|ée|és|ent)\b|cuenta(n)? con|dispone(n)? de|incorpora\w*|utiliza(n|do)?\b|utilizz(a|ano|ato)\b|wykorzystuj\w*|używa\w*|käyttää|käytössä|používá\w*`,
);

export type StageGuardRefusal =
  /** The words name no drone (insurance tenders, road works, rescue vehicles, a cancelled tender). */
  | "no_drone_named"
  | "light_show"
  | "counter_drone"
  | "delivery"
  | "aircraft"
  | "research"
  | "rules"
  | "network"
  /** A council decision or permission, or words the patterns cannot sort: the criteria say a person judges. */
  | "needs_person"
  /** The stage is higher than any kind the words read as allows (a trial read as Deployed, a purchase as Expanded, Ended). */
  | "overstated";

/** The accept kind the words read as, with the stage it allows. */
export type StageKind = "dock_or_dfr" | "drone_team_set_up" | "on_call" | "incident" | "uses_drones" | "tender" | "bought" | "trial" | "plan";
const KIND_STAGE: Record<StageKind, "as_words" | "deployed" | "procurement" | "pilot" | "intent"> = {
  dock_or_dfr: "as_words",
  drone_team_set_up: "as_words",
  on_call: "deployed",
  incident: "deployed",
  uses_drones: "deployed",
  tender: "procurement",
  bought: "procurement",
  trial: "pilot",
  plan: "intent",
};
const HEIGHT: Record<string, number> = { intent: 1, pilot: 2, procurement: 3, deployed: 4, expanded: 5 };

export type StageGuardResult = { ok: true; kind: StageKind } | { ok: false; why: StageGuardRefusal };

/**
 * May a stage fact be accepted automatically? `words` = the fact's own words (every row's, joined); `stage` = the stage
 * it would be accepted at; `title` = its page's title (only ever used to refuse: a light show, counter-drone or
 * delivery page; never to find the drone the words leave out).
 */
export function stageGuard(input: { words: string; stage: string | null | undefined; title?: string | null }): StageGuardResult {
  const w = input.words ?? "";
  const title = input.title ?? "";
  const both = `${w}\n${title}`;
  if (!namesDrone(w)) return { ok: false, why: AIRCRAFT.test(w) ? "aircraft" : "no_drone_named" };
  if (LIGHT_SHOW.test(both)) return { ok: false, why: "light_show" };
  if (COUNTER.test(both) || productsIn(w).some((p) => p.kind === "counter_drone")) return { ok: false, why: "counter_drone" };
  if (DELIVERY.test(both)) return { ok: false, why: "delivery" };
  const dock = namesDock(w) || DOCKISH.test(w);
  const strongPositive = dock || ON_CALL.test(w) || TENDER.test(w) || BOUGHT.test(w) || TRIAL.test(w) || INCIDENT.test(w) || (TEAM.test(w) && SETUP.test(w));

  if ((RESEARCH.test(w) || RESEARCH.test(title)) && !namesDock(w) && !INCIDENT.test(w)) return { ok: false, why: "research" };
  if (!strongPositive) {
    if (RULES.test(w)) return { ok: false, why: "rules" };
    if (NETWORK.test(w)) return { ok: false, why: "network" };
  }
  // The kind is the FIRST that matches, in the criteria sorter's order (dock / DFR, on call, council, tender, bought,
  // trial, team set up, plan, incident, uses). The order matters: incident words also match agency names ("Feuerwehr",
  // "brandweer", "Fire and Rescue"), so a later kind never lifts the stage an earlier one sets.
  const council = COUNCIL.test(w);
  const kind: StageKind | "council" | null = dock
    ? "dock_or_dfr"
    : ON_CALL.test(w)
      ? "on_call"
      : council
        ? "council"
        : TENDER.test(w)
          ? "tender"
          : BOUGHT.test(w)
            ? "bought"
            : TRIAL.test(w)
              ? "trial"
              : TEAM.test(w) && SETUP.test(w)
                ? "drone_team_set_up"
                : PLAN.test(w)
                  ? "plan"
                  : INCIDENT.test(w)
                    ? "incident"
                    : USES.test(w) || USE_VERBS.test(w)
                      ? "uses_drones"
                      : null;
  // A council decision or permission is a "review" kind (a person judges), and so are words the patterns cannot sort.
  if (kind === null || kind === "council") return { ok: false, why: "needs_person" };
  const allowed = KIND_STAGE[kind];
  if (allowed !== "as_words") {
    const stage = String(input.stage ?? "").trim().toLowerCase();
    // Words that say the drones are in use carry Deployed, whatever kind came first ("deployed 114 times since they were
    // first purchased"); never Expanded or Ended, which change a programme the most: only dock / DFR or drone-team words
    // carry those here.
    const top = Math.max(HEIGHT[allowed] ?? 0, USE_VERBS.test(w) ? (HEIGHT.deployed ?? 0) : 0);
    if (stage === "ended" || stage === "expanded" || (HEIGHT[stage] ?? 0) > top) return { ok: false, why: "overstated" };
  }
  return { ok: true, kind };
}

export type DateRefusal = "not_stated" | "publish_time";

const PUBLISH_WORDS = R(
  String.raw`published|gepubliceerd|publisert|publicerad|publiceret|veröffentlicht|publié|pubblicato|publicado|opublikowano|publikováno|julkaistu|updated|bijgewerkt|laatst gewijzigd|oppdatert|uppdaterad|opdateret|aktualisiert|mis à jour|aggiornato|actualizado|zaktualizowano|aktualizováno|päivitetty|posted on|geplaatst op`,
);
const TIME_OF_DAY = /(^|[^\d])\d{1,2}[:.]\d{2}([^\d]|$)/u;

/**
 * May the date that comes with a fact be accepted automatically? Its own words must state it with its year at the
 * value's precision or finer (the reader's strict date rule of 19 Nov 2026; older open rows predate it), and must not
 * be the article's publish or update time ("14:44, 09 Jun 2026Updated 14:48, 09 Jun 2026", "Published 3 May 2026").
 * `eventDate` is the ISO day ("2026-06-09"; month and year values as their first day).
 */
export function autoAcceptDateProblem(words: string, eventDate: string | null, precision: StatedDatePrecision | null): DateRefusal | null {
  const w = (words ?? "").normalize("NFKC");
  if (!eventDate || !precision) return "not_stated";
  const stated = parseStatedDate(w);
  if ("none" in stated) return "not_stated";
  if (!statedDateMatches(w, eventDate, precision)) return "not_stated";
  if (isBareDate(w) || PUBLISH_WORDS.test(w)) return "publish_time";
  // A clock time next to the date in short words is a timestamp ("14:44, 09 Jun 2026"), not an event.
  if (TIME_OF_DAY.test(w.replace(stated.matched, " ")) && w.length <= 80) return "publish_time";
  return null;
}
