/**
 * Heuristic sorter: one AI suggestion row (and its page) → one of the 98 kinds in the owner's acceptance criteria
 * (src/modules/extraction/evals/acceptance/criteria-2026-11-18.json). The criteria page's own sorter was not kept in
 * the repo, so this re-implements its descriptions with word patterns (EN + the main European languages) and the
 * app's own dock / drone word lists. Approximate: calibrated by comparing kind counts with the criteria counts.
 */
import { dockWordsIn } from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/claims/rules/stage-scope.ts";
import { describesInstalledDrone, isDockServiceCompany, productOf } from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/shared/dock-models.ts";
import { wordSort } from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/collectors/rules/word-sort.ts";

export type Page = { url: string; title: string | null; capture_kind?: string | null; publish_date?: string | null } | null;
export type RowIn = { question: string; field: string; value: unknown; words: string; personName?: string | null };

const EXTRA_DRONE = /(?<![\p{L}])(drön\p{L}*|drôn\p{L}*|drohn\p{L}*|droon\p{L}*|drone\p{L}*|dron\p{L}*)|\b(multi-?copter|quadcopter|quadrocopter|kopter|copter|drón\w*|dron\w*|uas|uav|rpas|rpa|bsp|vant|sapr|iha|ubemann\w*|obemann\w*|unmanned|uncrewed|onbemand\w*|unbemannt\w*|sans pilote|no tripulad\w*|bezzałog\w*|bezpilot\w*|bespilot\w*|miehittämät\w*|pilóta nélküli)\b/iu;
export const hasDrone = (t: string) => !!t && (wordSort(t, null).droneHits.length > 0 || EXTRA_DRONE.test(t) || dockWordsIn(t).length > 0);
const hasDock = (t: string) => dockWordsIn(t).length > 0 || describesInstalledDrone(t);

const R = (s: string) => new RegExp(s, "iu");
const LIGHT_SHOW = R("light ?show|lichtshow|lysshow|ljusshow|valoshow|drone[- ]?show|droneshow|dronen?show|drohnenshow|spectacle de drones|show de drones|spettacolo di droni|pokaz dronów|drónshow|show aereo");
const COUNTER = R(
  "counter[- ]?(drone|uas)|anti[- ]?(drone|drohn|dron)|antidron|antydron|c-uas|drone ?detecti|detect\\w* (of )?(illegal |unknown |hostile |rogue )?drones|drohnenabwehr|drohnendetekt|drohnen-?abwehr|dronedetectie|detectie van drones|onbekende drones|unknown drones|drone sightings?|sightings? of drones|drone incursion|droneobservasjon|droner (er |ble )?observert|ukjente droner|drönarobservation|okända drönare|lutte anti-?drones?|détection de drones|neutrali[sz]\\w* (the |a )?drone|jammer|stoorzender|intercept\\w*|drone ?alarm|drone attack|droneangreb|droneangrep|dronevern|drönarskydd|wykrywani\\w* dronów|drone wall|dronemuur|drohnenwall|droner over|drönare över|drones (spotted|seen) over|gesichtete drohnen|drohnensichtung|drohnenüberflüge|overvlieg\\w* (van )?drones",
);
const DELIVERY = R(
  "deliver\w* (by|with|using) (a )?drones?|drone[- ]deliver\w*|deliveries (by|with) drones?|deliver\w* (aeds?|defibrillators?|parcels|packages|blood|medic\w*|samples|food|medicines)|levering av (pakker|blod|prøver|medisin)|pakketbezorg\w*|bezorg\w* (met|per) drones?|parcel|package delivery|blood ?samples?|bloedmonster\w*|blodprøve\w*|blodprov\w*|lab(oratory)? samples|medical (transport|supplies|delivery)|medisinsk transport|medicijnen|defibrillat\w*|hjertestarter\w*|hjärtstartare|\baeds?\b|paketdrohne|livraison par drones?|consegna (con|tramite) droni|entrega (con|por) drones?|dostaw\w* (paczek|przesyłek|leków|krwi)|transport (av|of) (prøver|samples|blod|blood)|sample transport|fraktdrön\w*|frakt med drön\w*|droneleveranse|drone delivery",
);
const HELI = R("helicop\\w*|helikop\\w*|hélicop\\w*|hubschrauber|elicott\\w*|śmigłow\\w*|vrtul\\w*|airplane|aeroplane|flugzeug|vliegtuig|flygplan|lentokone|samolot|letadl\\w*|crewed aircraft|manned aircraft|seaplane|watervliegtuig|police aircraft|politiefly|polisflyg");
const RULES = R(
  "no[- ]fly|geo-?zone|flight restriction|restricted airspace|luchtruimbeperking|verboden (te|om) (te )?vliegen|vliegverbod|flyforbud|flygförbud|flugverbot|interdiction de survol|divieto di sorvolo|prohibido volar|illegal(ly)? (flying|flown|drone|flight)|illegale? drone|\\bfined\\b|\\bfines\\b|boete|bøter?\\b|bußgeld|amende|\\bmulta\\b|regelgeving|wetgeving|legislation|forskrift|verordnung|législation|u-space|drone rules|droneregels|dronereglar|droneregler|drönarregler|drohnenregeln",
);
const RESEARCH = R(
  "universit\\w*|hogeschool|hochschule|research project|onderzoeksproject|onderzoeksprogramma|forskningsprosjekt|forskningsprojekt|forschungsprojekt|projet de recherche|progetto di ricerca|proyecto de investigación|test ?bed|proeftuin|living lab|testcentrum|testsenter|test centre|test center|students?\\b|studenten|leerlingen|\\bphd\\b|horizon (2020|europe)|\\bh2020\\b|\\bschool\\b|skole\\b|scuola|école",
);
const NETWORK = R("\\bnetwork\\b|netwerk|nettverk|nätverk|netzwerk|réseau|association\\b|vereniging|forening|förening|verband|verein\\b|consorti\\w*|samenwerkingsverband|partnership|partnerschap|alliance|alliantie|\\bcluster\\b");
const DOCKISH = R("drone as first responder|drones as first responders|\\bdfr\\b|remote(ly)? (launch\\w*|operated from|piloted from)|\\bbvlos\\b|beyond visual line|automat(ed|ic|isch\\w*|isk\\w*|ique|ico|izad\\w*|yczn\\w*)|autonom\\w*|zonder piloot|ohne piloten|uten pilot|utan pilot|sans pilote sur place");
const ON_CALL = R("24/7|24 ?(timer|uur|hours|stunden|heures|ore|horas|godzin)|døgnet rundt|dygnet runt|rund um die uhr|around the clock|on[- ]call|vaktordning|permanence|permanent beschikbaar|bereitschaft|always available|altijd beschikbaar|day and night|dag en nacht|dag og natt|dag och natt|tag und nacht|jour et nuit");
const COUNCIL = R(
  "gemeenteraad|college van burgemeester|schepencollege|politieraad|council (approved|voted|agreed|decided|has approved)|councillors approved|kommunestyre\\w*|bystyre\\w*|formannskap\\w*|kommunfullmäktige|kommunstyrelse\\w*|gemeinderat|stadtrat|kreistag|conseil (municipal|communal)|consiglio comunale|giunta|pleno municipal|rada (miasta|gminy|powiatu)|zastupitelstvo|approved (the )?(purchase|funding|budget|acquisition)|goedgekeurd|goedkeuring|godkjen\\w*|godkänn?\\w*|genehmig\\w*|approuv\\w*|approvat\\w*|aprobad\\w*|zatwierdz\\w*|permission|toestemming|tillatelse|tillstånd|autorisation|autorizzazione|authori[sz]ation|vergunning|ontheffing|dispensation|\\bwaiver\\b",
);
const TENDER = R(
  "tender\\w*|aanbested\\w*|\\banbud\\w*|anbudskonkurranse|upphandl\\w*|ausschreib\\w*|vergabe\\w*|appel d'offres|appel d’offres|marché public|gara d'appalto|appalt\\w*|licitaci\\w*|concurso público|przetarg\\w*|zamówie\\w*|zakázk\\w*|obstarávan\\w*|kilpailut\\w*|contract (was |has been )?awarded|awarded (a|the) contract|gegund|gunning|kontrakt\\w*|tildelt|tilldela\\w*|zuschlag|aggiudica\\w*|adjudica\\w*|framework (agreement|contract)|raamovereenkomst|rammeavtale|ramavtal|rahmenvertrag|accord-cadre|accordo quadro|acuerdo marco|umowa ramowa|\\bcontract\\b|contracted|signed (a|an) (agreement|contract)",
);
const BOUGHT = R(
  "bought|purchas\\w*|acquir\\w*|acquisition|\\bbuy\\w*|kocht|gekocht|aangekocht|aanschaf\\w*|kjøpt\\w*|kjøper|köpt\\w*|köper|købt|gekauft|angeschafft|beschafft|anschaffung|achet\\w*|acquis\\w*|acquist\\w*|compr(ado|ó|a)\\b|adquiri\\w*|zakup\\w*|kupi\\w*|zakoupil\\w*|nakúpil\\w*|hankki\\w*|received|ontvangen|mottatt|mottok|fått|erhalten|reçu|ricevut\\w*|recibi\\w*|otrzyma\\w*|donat\\w*|geschonken|schenk\\w*|invest\\w*|delivered|geleverd|levert|levererat|geliefert|livré|consegnat\\w*|entregad\\w*|dostarcz\\w*|new drones?|nieuwe drones?|nye droner|ny drone|nya drönare|neue drohnen?|nouveaux drones|nouveau drone|nuovi droni|nuevos drones|nowe drony|financ\\w*",
);
const TRIAL = R(
  "\\btest\\w*|trial\\w*|pilot ?(project|programme|program|phase|period|scheme)|pilotproje\\w*|pilootproje\\w*|proefproje\\w*|\\bproef\\w*|uitprob\\w*|oefen\\w*|exercise\\w*|demonstrat\\w*|\\bdemo\\b|erprob\\w*|testphase|pilotprojekt|übung\\w*|\\bessai\\w*|expériment\\w*|exercice\\w*|sperimenta\\w*|esercitazion\\w*|prueba\\w*|ensayo\\w*|simulacro\\w*|proyecto piloto|testow\\w*|ćwicze\\w*|pilotaż\\w*|zkušeb\\w*|cvičen\\w*|\\bprøv\\w*|prøveprosjekt|pilotprosjekt|øvelse\\w*|försök\\w*|övning\\w*|kokeilu\\w*|harjoitu\\w*|evaluat\\w*|evalue\\w*|evaluering|utvärder\\w*|trialling|piloting",
);
const TEAM = R("(drone|drohnen|droner?|drönar|dron[óoy]?\\w*)[- ]?(team|unit|eenheid|cel\\b|squad|staffel|einheit|enhet|gruppe|grupp|enhed|unité|cellule|nucleo|unidad|zespół|jednostk|tým|teams|units)|\\b(team|unit|squad|eenheid|enhet|einheit|unité|unidad|nucleo) (of |voor |für |de |di )?(drone|drohnen|drones|droni)");
const SETUP = R("set up|launch\\w*|establish\\w*|opgericht|opgezet|gestart|etablert|startet|opprett\\w*|bildat|inrätta\\w*|gegründet|aufgebaut|aufgestellt|créé\\w*|mis en place|mise en place|costitu\\w*|creado|creada|cread[oa]s|utworz\\w*|założ\\w*|new\\b|nieuw\\w*|nye?\\b|neue?\\b|nouvel\\w*|nuov\\w*|nuev\\w*|now[aey]\\b");
const PLAN = R(
  "\\bplan\\w*|budget\\w*|begroting\\w*|budsjett\\w*|haushalt\\w*|bilancio|presupuest\\w*|budżet\\w*|rozpoč\\w*|talousarvio\\w*|\\bstud(y|ie|ies)\\b|utredning\\w*|udredning|étude|\\bstudio\\b|estudio|\\bmotion\\b|\\bmotie\\b|interpellat\\w*|\\bforslag\\b|förslag|\\bantrag\\b|proposition|mozione|moción|wniosek|intend\\w*|\\bintent\\w*|\\baims?\\b|\\bwill\\b|\\bzal\\b|zullen|\\bvil\\b|\\bskal\\b|\\bska\\b|kommer til|kommer att|\\bwird\\b|\\bwerden\\b|\\bsoll\\w*|\\bva\\b|\\bvont\\b|sarà|será|będzie|\\bfuture\\b|toekomst|framtid|zukunft|avenir|futuro|consider\\w*|overweeg\\w*|vurder\\w*|överväg\\w*|erwäg\\w*|envisag\\w*|consult\\w*|marktconsultatie|market (consultation|survey|dialogue)|markedsdialog|\\brfi\\b|request for information|wants? to|wil\\b|willen|ønsker|vill\\b|möchte|souhait\\w*|desea|chce",
);
const INCIDENT = R(
  "search\\w*|\\bzoek\\w*|\\bsøk\\w*|\\bsök\\w*|\\bsuche\\w*|recherch\\w*|ricerc\\w*|búsqueda|poszukiw\\w*|pátrán\\w*|etsin\\w*|missing|vermist\\w*|savnet|försvunn\\w*|vermisst\\w*|disparu\\w*|scompars\\w*|desaparecid\\w*|zaginion\\w*|\\bfire\\b|\\bfires\\b|\\bbrand\\w*|feuer\\w*|incendi\\w*|pożar\\w*|požár\\w*|tulipalo\\w*|accident\\w*|ongeval\\w*|ulykke\\w*|olycka\\w*|unfall\\w*|incidente|wypad\\w*|nehod\\w*|onnettomuu\\w*|arrest\\w*|aangehouden|pågrep\\w*|gripen|gripit|festgenommen|interpellé\\w*|arrestat\\w*|detenid\\w*|zatrzyma\\w*|zadržen\\w*|pidätet\\w*|suspect\\w*|verdacht\\w*|mistenkt\\w*|misstänkt\\w*|verdächtig\\w*|sospett\\w*|sospechos\\w*|podejrzan\\w*|podezřel\\w*|epäil\\w*|flood\\w*|overstroming\\w*|\\bflom\\w*|översvämning\\w*|hochwasser|inondation\\w*|alluvion\\w*|inundaci\\w*|powód\\w*|povod\\w*|tulva\\w*|rescue\\w*|redding\\w*|redning\\w*|räddning\\w*|rettung\\w*|sauvetage|soccorso|rescate|ratowni\\w*|záchran\\w*|pelast\\w*|operati\\w*|operasjon\\w*|insats\\w*|einsatz\\w*|interven\\w*|zásah\\w*|located|\\bfound\\b|gevonden|funnet|hittade|gefunden|retrouvé\\w*|ritrovat\\w*|encontrad\\w*|odnalez\\w*|nalezen\\w*|löyd\\w*|\\bcrowd\\w*|festival|betoging|evenement|\\bevent\\b|\\bmatch\\b|wedstrijd|inspect\\w*|inspekt\\w*|inspeks\\w*|inspecc\\w*|monitor\\w*|toezicht|overvåk\\w*|övervak\\w*|surveillance|sorveglianz\\w*|vigilancia|nadzór|dohled|valvont\\w*|traffic|verkeer|trafikk|\\btrafik\\b|verkehr|trafic|traffico|tráfico|doprav\\w*|liikenne|burglar|inbre\\w*|innbrudd|einbruch|cambriol\\w*|furto|robo\\b|kradzie\\w*|thief|thieves|dief|tyv|chase|achtervolg\\w*|pursuit|flucht|fugitive|vluchtte|fled",
);
const USES = R(
  "\\buse[sd]?\\b|using|gebruik\\w*|\\bbruk\\w*|använd\\w*|\\bnutz\\w*|einsetz\\w*|eingesetzt|utilis\\w*|\\busa\\b|usano|utilizz\\w*|utiliza\\w*|używ\\w*|wykorzyst\\w*|použív\\w*|käyttä\\w*|has (a |its own |two |three |\\d+ )?drones?|heeft (een |eigen |twee |\\d+ )?drones?|har (en |egne |to |tre |\\d+ )?droner?|har (en |egna |\\d+ )?drönare|hat (eine |\\d+ )?drohnen?|dispose|dispone|posiada|disponuje|fleet|vloot|flåte|flotta|flotte|flota|equipped|uitgerust|utstyrt|utrustad|ausgestattet|équipé\\w*|dotat\\w*|equipad\\w*|wyposaż\\w*|deploy\\w*|\\binzet\\w*|ingezet|innsatt|operat\\w*|fly\\w*|vlieg\\w*|flyg\\w*|fliegen|vol\\w*|vola\\w*|vuel\\w*|lata\\w*|létá\\w*|lentä\\w*|pilot\\w*",
);

type StageKind = { id: string; stage: string | null };
export function stageKind(words: string, title: string): StageKind {
  const w = words ?? "";
  const both = `${w}\n${title ?? ""}`;
  if (!hasDrone(both)) return { id: "stage-words-name-no-drone", stage: null };
  if (LIGHT_SHOW.test(both)) return { id: "stage-drone-light-show", stage: null };
  if (COUNTER.test(w)) return { id: "stage-counter-drone-or-drone-sightings", stage: null };
  if (DELIVERY.test(w)) return { id: "stage-delivery-or-medical-transport", stage: null };
  if (HELI.test(w) && !hasDrone(w)) return { id: "stage-helicopters-or-planes", stage: null };
  if ((RESEARCH.test(w) || RESEARCH.test(title ?? "")) && !hasDock(w) && !INCIDENT.test(w)) return { id: "stage-research-or-test-bed-project", stage: null };
  const strongPositive = hasDock(w) || DOCKISH.test(w) || ON_CALL.test(w) || TENDER.test(w) || BOUGHT.test(w) || TRIAL.test(w) || INCIDENT.test(w) || (TEAM.test(w) && SETUP.test(w));
  if (!strongPositive) {
    if (RESEARCH.test(w)) return { id: "stage-research-or-test-bed-project", stage: null };
    if (RULES.test(w)) return { id: "stage-rules-or-no-fly-zones", stage: null };
    if (NETWORK.test(w)) return { id: "stage-network-or-association", stage: null };
  } else if (RESEARCH.test(w) && !hasDock(w) && !INCIDENT.test(w) && !BOUGHT.test(w) && !TENDER.test(w)) {
    return { id: "stage-research-or-test-bed-project", stage: null };
  }
  if (hasDock(w) || DOCKISH.test(w)) return { id: "stage-dock-dfr-or-automated-flights", stage: "as_words" };
  if (ON_CALL.test(w)) return { id: "stage-drone-on-call-or-24-7", stage: "deployed" };
  if (COUNCIL.test(w)) return { id: "stage-council-decision-or-permission", stage: "as_words" };
  if (TENDER.test(w)) return { id: "stage-contract-awarded-or-tender-run", stage: "procurement" };
  if (BOUGHT.test(w)) return { id: "stage-bought-or-received-drones", stage: "procurement" };
  if (TRIAL.test(w)) return { id: "stage-trial-test-or-exercise", stage: "pilot" };
  if (TEAM.test(w) && SETUP.test(w)) return { id: "stage-drone-team-or-unit-set-up", stage: "as_words" };
  if (PLAN.test(w)) return { id: "stage-plan-budget-or-motion", stage: "intent" };
  if (INCIDENT.test(w)) return { id: "stage-used-in-an-incident-or-operation", stage: "deployed" };
  if (USES.test(w)) return { id: "stage-says-it-uses-drones", stage: "deployed" };
  return { id: "stage-not-sorted", stage: null };
}

const COMPETITOR = /skydio|flock|brinc|axon/i;
const OTHER_DOCK_MAKERS = /percepto|airobotics|azur ?drones|skeyetech|heisha|hextronics|dbox|sunflower|nokia|asylon|easy aerial|american robotics|autel|infinit|dronehub|drone ?hive|dronehive|matternet|avy\b|hoverfly|teal drones|ideaforge|dronebox|droneport|drone-in-a-box/i;
function dockKind(field: string, value: unknown, words: string): string | null {
  const v = String(value ?? "").trim();
  const w = words ?? "";
  if (field === "vendor") {
    if (!v || /^unknown$|^onbekend$|^ukjent$/i.test(v)) return "dock-maker-unknown";
    if (isDockServiceCompany(v)) return "dock-maker-actually-a-service-provider";
    if (/^dji\b/i.test(v) || /\bdji\b/i.test(v)) return hasDock(w) ? "dock-maker-dji-words-name-a-dock" : "dock-maker-dji-words-name-no-dock";
    if (COMPETITOR.test(v)) return "dock-maker-competitor";
    if (OTHER_DOCK_MAKERS.test(v) || dockWordsIn(v).length) return "dock-maker-another-dock-maker";
    return "dock-maker-something-else";
  }
  if (field === "model") {
    const p = productOf(v);
    if (p?.kind === "dji_dock" || p?.kind === "dji_dock_aircraft") return "dock-model-dji-dock";
    if (p?.kind === "other_dock") return "dock-model-another-maker-s-dock";
    if (p?.kind === "dji_drone") return "dock-model-a-dji-drone-not-a-dock";
    if (p?.kind === "counter_drone" || COUNTER.test(v)) return "dock-model-counter-drone-system";
    if (p?.kind === "other_aircraft") return "dock-model-another-aircraft";
    if (dockWordsIn(v).length || /dock|box|nest|hive|station|hangar|port\b/i.test(v)) return "dock-model-another-maker-s-dock";
    if (/\b(matrice|mavic|phantom|inspire|mini|avata|air \d|m\d{2,3}t?)\b/i.test(v)) return "dock-model-a-dji-drone-not-a-dock";
    return "dock-model-another-aircraft";
  }
  if (field === "count") return hasDock(w) ? "dock-count-of-docks" : "dock-count-of-drones-given-as-docks";
  if (field === "site") return hasDock(w) ? "dock-dock-site" : "dock-site-words-name-no-dock";
  return null;
}

function moneyKind(field: string, words: string, title: string): string | null {
  const sub = field.startsWith("tender.")
    ? field === "tender.estimatedValue" ? "tender-value" : "tender-details"
    : field === "grant.programme" ? "grant-programme" : field === "grant.amount" ? "budget" : null;
  if (!sub) return null;
  const both = `${words ?? ""}\n${title ?? ""}`;
  let topic: string;
  if (COUNTER.test(both)) topic = "counter-drone";
  else if (HELI.test(both) && !hasDrone(words ?? "")) topic = "helicopters-or-planes";
  else if (hasDrone(both)) topic = "drones";
  else topic = "no-drone-named";
  if (sub === "budget") return topic === "drones" ? "money-budget-or-grant-drones" : topic === "no-drone-named" ? "money-budget-no-drone-named" : `money-budget-${topic}`;
  return `money-${sub}-${topic}`;
}

const QUOTE_MARKS = /["“”„«»‟‹›「」‘]|^\s*'|(^|\s)[–—]\s*\p{Lu}/u;
const NAME_LIKE = /^[\p{Lu}][\p{Ll}'’-]+(\s+(van|de|der|den|von|du|da|di|le|la|af|el)?\s*[\p{Lu}][\p{Ll}'’-]+){1,3}$/u;
const ORG_WORDS = R("\\b(police|politie|polizei|politi|polisen|policja|policie|polícia|guardia|gendarmerie|zone|zona|brandweer|fire (service|department|brigade)|feuerwehr|pompiers|bomberos|brannvesen|räddningstjänst|department|departement|ministry|ministerie|ministère|direktorat|directorate|agency|agentschap|team|unit|eenheid|dienst|service|korps|corps|municipality|gemeente|kommune|kommun|stad|city|council)\\b");
const TITLE_WORDS = R(  "lead\\b|chief|chef|commissaris|commissioner|commandant|commander|kommandant|director|directeur|direktør|direktor|head|hoofd|leader|leder|ledare|leiter|leiterin|manager|officer|inspect|sergeant|superintendent|constable|agent|pilot|coordinat|coördinat|koordinat|spokes|woordvoerder|talsperson|porte-parole|sprecher|advis|adviseur|rådgiv|specialist|expert|analyst|captain|kapitein|lieutenant|luitenant|major|colonel|kolonel|general|adjunct|deputy|vice|assistant|minister|mayor|burgemeester|ordfører|councillor|schepen|wethouder|president|voorzitter|secretary|engineer|ingenieur|technic|operator|firefighter|brannmester|brandmeister|brandmästare|brandweerman|brannkonstabel|korpschef|politimester|zonechef|project|projet|prosjekt|projekt|responsable|verantwoordelijk|ansvarlig|ansvarig|member|lid|medewerker|employee|staff|official|ambtenaar",
);
export function roleKind(value: unknown, personName: string | null | undefined): string {
  const v = String(value ?? "").trim();
  const f = v.toLowerCase();
  const pn = (personName ?? "").toLowerCase().trim();
  if (!v || /name of (the )?organi[sz]ation|naam van/i.test(v)) return "people-role-role-is-a-name";
  if (pn && (f === pn || (f.length > 3 && pn.includes(f)) || (pn.length > 3 && f.includes(pn) && f.length - pn.length < 6))) return "people-role-role-is-a-name";
  if (NAME_LIKE.test(v) && !TITLE_WORDS.test(v) && !ORG_WORDS.test(v)) return "people-role-role-is-a-name";
  if (/\b(ceo|cto|coo|cfo|founder|co-?founder|oprichter|zaakvoerder|geschäftsführer|gründer|fondateur|sales|business development|account manager|key account|managing director|daglig leder|vd\b|verkoop|commercial director|product manager|marketing)\b/i.test(v)) return "people-role-company-staff";
  if (/(research|onderzoe|forsk|forscher|chercheu|ricercat|investigador|professor|hoogleraar|lecturer|docent|lektor|phd|doctoral|student|postdoc|teacher|leraar|lærer)/i.test(v)) return "people-role-researcher-or-student";
  if (/\b(regulator|caa|luchtvaartautoriteit|luftfartstilsynet|transportstyrelsen|union|vakbond|fagforening|foundation|stichting|stiftelse|farmer|boer|bonde|landbouw|board member|bestuurslid|styremedlem)\b/i.test(v)) return "people-role-outside-public-safety";
  if (!TITLE_WORDS.test(v) && ORG_WORDS.test(v)) return "people-role-role-is-an-organisation";
  if (/(mayor|burgemeester|bourgmestre|ordfører|ordförande|bürgermeister|\bmaire\b|sindaco|alcalde|burmistrz|starosta|pormestari|minister|statsråd|councillor|council member|raadslid|gemeenteraadslid|schepen|wethouder|kommunestyre|bystyre|\bmp\b|member of parliament|kamerlid|parlamentari|stortings|riksdags|bundestag|député|deputado|diputado|senator|senaat|alderman|politician|politicus|politiker|commissioner \(police and crime\)|police and crime commissioner|\bpcc\b|eurodeput|mep\b|governor|gouverneur|fylkesordfører|regionråd)/i.test(v)) return "people-role-politician";
  if (/(drone|drohne|dron|drönar|drooni|uas|rpas|uav|remote pilot|fjernpilot|télépilote)/i.test(v)) return "people-role-drone-pilot-or-drone-lead";
  if (/(spokes|woordvoerder|porte-parole|sprecher|pressesprecher|pressetalsperson|presstalesperson|pressetalsmann|pressetalskvinne|talsperson|press officer|perschef|persvoorlichter|communicat|kommunikasj|kommunikation|portavoce|portavoz|rzecznik|mluvčí|tiedottaja|media officer|press)/i.test(v)) return "people-role-spokesperson";
  if (/(procurement|purchas|inkoop|inkoper|aankoop|innkjøp|innkjøper|upphandl|inköp|einkauf|beschaffung|achat|acquisti|compras|zamówie|contact person|kontaktperson|contactpersoon|buyer)/i.test(v)) return "people-role-procurement-contact-on-a-tender";
  if (/(incident commander|duty officer|operations manager|operational (lead|leader|manager)|operativ leder|operativ leiar|innsatsleder|innsatsleiar|vakthavende|insatsledare|vakthavande|officier de (garde|permanence)|officier van dienst|\bovd\b|einsatzleiter|operationsleiter|hoofd operaties|operationeel)/i.test(v)) return "people-role-incident-commander";
  if (/(project ?(lead|leader|manager|coordinator)|projectleider|projectmanager|projektleiter|projektledare|prosjektleder|prosjektleiar|chef de projet|responsable (du )?projet|capo progetto|jefe de proyecto|kierownik projektu|projektový|projektipäällikkö)/i.test(v)) return "people-role-project-lead";
  if (/(chief|chef|korpschef|zonechef|commandant|commander|kommandant|director|directeur|direktør|direktor|generaldirektør|politimester|politidirektør|rikspolischef|polizeipräsident|polizeidirektor|brandchef|brannsjef|räddningschef|kreisbrandmeister|branddirektor|head of (the )?(police|fire|service|force|agency)|hoofd van de|\bhead\b|commissioner|commissaris-generaal|general|kommendör|chief constable|fire officer|brigade manager|zonecommandant|directeur-général|director general|questore|prefetto|comandante|jefe\b|komendant|ředitel|velitel|poliisipäällikkö|pelastusjohtaja)/i.test(v)) return "people-role-head-of-the-agency";
  if (/(engineer|ingenieur|ingeniør|ingenjör|ingénieur|ingegnere|ingeniero|inżynier|inženýr|insinööri|\bit\b|ict|technic|techniek|tekni|technik|technis|developer|architect|gis)/i.test(v)) return "people-role-engineer-or-technical-staff";
  if (/(inspect|sergeant|superintendent|constable|commissaris|hoofdinspecteur|hoofdcommissaris|agent|officer|politibetjent|polititjenestemann|politioverbetjent|polisinspektör|kommissar|polizist|brigadier|adjudant|lieutenant|luitenant|kapitein|captain|major|firefighter|brannmester|brandmeister|brandmästare|brandweerman|sapeur|pompier|brannkonstabel|brandman|feuerwehrmann|bombero|vigile|strażak|hasič|palomies|rank|wachtmeester|hauptkommissar|oberkommissar|kriminal|detective|rechercheur|etterforsker|ispettore|inspector|sergente|subinspector|aspirant|politiezone|polisassistent|pc\b|ps\b|ds\b|dci\b|sgt|insp|supt)/i.test(v)) return "people-role-officer-or-staff-rank";
  return "people-role-other-roles";
}

const RUN_SHOWN = R("\\blead\\w*|\\bled\\b|running|\\bleid\\w*|\\bleder|\\bleiar|leiter\\w*|\\bleitet|dirig\\w*|\\bguida|responsab\\w*|verantwoordelijk\\w*|ansvar\\w*|zuständig|in charge|\\bheads?\\b|head of|hoofd van|chef for|chef för|chef de|coordinat\\w*|coördin\\w*|koordin\\w*|\\bmanag\\w*|beheer\\w*|\\bruns?\\b|\\bran\\b|set up|opgezet|opgericht|startet|initiat\\w*|founded|projectleider|prosjektle\\w*|projektled\\w*|projektleit\\w*|chef de projet|capo|jefe|kierown\\w*|vedouc\\w*|johta\\w*|fagansvar\\w*|drives?\\b|trekker|trekt|spearhead\\w*");
const EVAL_SHOWN = R("evaluat\\w*|evalue\\w*|\\btest\\w*|trial\\w*|assess\\w*|beoordel\\w*|vurder\\w*|utvärder\\w*|bewert\\w*|évalu\\w*|valut\\w*|evalúa\\w*|ocen\\w*|hodnot\\w*|arvioi\\w*|pilot\\w*|proef\\w*|prøv\\w*");
const RES_SHOWN = R("research\\w*|onderzo\\w*|forsk\\w*|forsch\\w*|recherch\\w*|ricerc\\w*|investiga\\w*|badan\\w*|výzkum\\w*|tutki\\w*|\\bstud\\w*|looking into|explor\\w*|verken\\w*|utred\\w*");

export function peopleKind(field: string, value: unknown, words: string, personName?: string | null): string | null {
  const v = String(value ?? "");
  if (field === "role") return roleKind(value, personName);
  if (field === "proofType") {
    if (v === "quoted") return QUOTE_MARKS.test(words ?? "") ? "people-prooftype-quoted" : "people-prooftype-reported-speech";
    if (v === "speaking") return "people-prooftype-speaking-at-an-event";
    if (v === "named_in_case_study") return "people-prooftype-named-in-a-case-study";
    if (v === "signing") return "people-prooftype-signed-a-document";
    if (v === "filmed") return "people-prooftype-filmed";
    if (v === "posting") return "people-prooftype-posted-online";
    return null;
  }
  if (field === "championRole") {
    if (v === "running") return RUN_SHOWN.test(words) ? "people-championrole-runs-the-programme-words-show-it" : "people-championrole-runs-the-programme-words-do-not-show-it";
    if (v === "evaluating") return EVAL_SHOWN.test(words) ? "people-championrole-evaluating-words-show-it" : "people-championrole-evaluating-words-do-not-show-it";
    if (v === "researching") return RES_SHOWN.test(words) ? "people-championrole-researching-words-show-it" : "people-championrole-researching-words-do-not-show-it";
    return null;
  }
  return null;
}

const PUBLISH_WORDS = R("published|gepubliceerd|publisert|publicerad|publiceret|veröffentlicht|publié|pubblicato|publicado|opublikowano|publikováno|julkaistu|updated|bijgewerkt|laatst gewijzigd|oppdatert|uppdaterad|opdateret|aktualisiert|mis à jour|aggiornato|actualizado|zaktualizowano|aktualizováno|päivitetty|posted on|geplaatst op");
export function dateKind(value: unknown, words: string, page: Page): string {
  const w = (words ?? "").trim();
  const v = typeof value === "string" ? value : value && typeof value === "object" ? String((value as { date?: unknown }).date ?? (value as { value?: unknown }).value ?? "") : String(value ?? "");
  if (/deadline|frist|termin|uiterste|date limite|scadenza|plazo|closing date|sluitingsdatum/i.test(w)) return "date-deadline";
  if (/meeting|vergadering|zitting|møte|sammanträde|sitzung|séance|seduta|sesión|posiedzeni/i.test(w)) return "date-meeting-date";
  if (PUBLISH_WORDS.test(w) || /^\W*\d{1,2}[./-]\d{1,2}[./-]\d{2,4},?\s+\d{1,2}[:.]\d{2}\W*$/.test(w) || (w.length <= 60 && /\b\d{1,2}:\d{2}\b/.test(w))) return "date-article-publish-time";
  const pd = page?.publish_date?.slice(0, 10);
  if (pd && v.slice(0, 10) === pd && w.length <= 40 && !/\p{L}{4,}\s+\p{L}{4,}\s+\p{L}{4,}/u.test(w)) return "date-article-publish-time";
  if (/^\W*(\d{4})\W*$/.test(w) || /^\d{4}$/.test(v)) return "date-year-only";
  if (/deadline|frist|termin|uiterste|date limite|scadenza|plazo|closing date|sluitingsdatum/i.test(w)) return "date-deadline";
  if (/meeting|vergadering|zitting|møte|sammanträde|sitzung|séance|seduta|sesión|posiedzeni/i.test(w)) return "date-meeting-date";
  if (/notice|bekendmaking|kunngjøring|award|gunning|tildel|aggiudica|publication date|dispatch/i.test(w)) return "date-tender-notice-date";
  return "date-date-in-a-sentence";
}

const SOCIAL = /(^|\.)(youtube\.com|youtu\.be|instagram\.com|facebook\.com|fb\.watch|x\.com|twitter\.com|tiktok\.com|linkedin\.com|vimeo\.com|threads\.net|flickr\.com)$/i;
const VENDOR = /(^|\.)(dji\.com|heliguy\.com|coptrz\.com|drone-consult\.com|skeydrone\.aero|citymesh\.com|skyflow\.\w+|dronenerds\.com|advexure\.com|dslrpros\.com|flytbase\.com|skydio\.com|flocksafety\.com|brincdrones\.com|axon\.com|percepto\.co|airobotics\.\w+|azurdrones\.com|nordicunmanned\.com|everdrone\.com|droniq\.de|unifly\.aero|droneland\.\w+|aeromedia\.\w+|koningdrone\.\w+|idroneproject\.\w+|promaksa\.\w+|aerocam\.\w+|dronpro\.\w+|copter\.bg|drone4d\.\w+|sky-watch\.com|parrot\.com|autelrobotics\.com|wingtra\.com|sensefly\.com|quantum-systems\.com|teledyneflir\.com|flir\.\w+|dronesystems\.\w+|dronehub\.\w+|airdata\.com|dronedeploy\.com|hoverfly\.com|heisha\.\w+|hextronics\.\w+|sunflower-labs\.com|asylon\.\w+|nokia\.com|matternet\.com|manna\.aero|zipline\.com|wing\.com|enterprise-insights\.dji\.com|dronebase\.\w+|uavnavigation\.com|aerialtronics\.\w+|microdrones\.com|delair\.aero|elistair\.com|dronevolt\.com|drone-parts-center\.\w+|dpc\.\w+|dronai\.\w+)$/i;
export function pageKind(page: Page): string {
  if (!page) return "page-none";
  const u = page.url ?? "";
  if (/test-run-|\.secura\.invalid/i.test(u) || u.startsWith("secura://test")) return "page-test-page";
  if (page.capture_kind === "crm" || /^secura:\/\/crm/i.test(u) || /argus|flytforce/i.test(u)) return "page-crm-record";
  if (page.capture_kind === "note" || /^secura:\/\/(note|team_note)/i.test(u)) return "page-team-note";
  if (/^secura:\/\//.test(u)) return "page-pasted-text";
  let host = "";
  try {
    host = new URL(u).hostname.replace(/^www\./, "");
  } catch {
    return "page-news-other-website";
  }
  if (host === "web.archive.org") return "page-archive-copy-wayback";
  if (SOCIAL.test(host)) return "page-social-media-video";
  if (VENDOR.test(host) || isDockServiceCompany(host.split(".")[0] ?? "")) return "page-vendor-service-provider-page";
  if (/ted\.europa\.eu|doffin|ezamowienia|boamp|tenderned|find-tender|contractsfinder|sell2wales|publiccontractsscotland|etenders|uvo\.gov|pmp\.b2g|mercell|kgv\.|e-avrop|hilma|evergabe|bund\.de\/|placsp|contrataciondelestado|acquistinretepa|anac|base\.gov\.pt|nabavki|e-nabavki|eop\.bg|ejn\.gov|sicap|e-licitatie/i.test(u)) return "page-tender-notice";
  return "page-news-other-website";
}

export function rowKind(r: RowIn, page: Page): string | null {
  const title = page?.title ?? "";
  if (r.question === "stage") return stageKind(r.words, title).id;
  if (r.question === "dock") return dockKind(r.field, r.value, r.words);
  if (r.question === "money") return moneyKind(r.field, r.words, title);
  if (r.question === "people") return peopleKind(r.field, r.value, r.words, r.personName);
  if (r.question === "date") return dateKind(r.value, r.words, page);
  return null;
}
export { stageKind as stageKindOf };
