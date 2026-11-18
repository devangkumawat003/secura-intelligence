import { foldName } from "@/shared/name-fold";

/**
 * Service providers and vendors are not agencies (ported from Dock Radar 2.0's `service_provider` and `new_org_gate`
 * D86 / D89 / D90, owner-approved 18 Nov 2026). Pure.
 *
 * A name the page reader gives as an agency is NOT a public-safety agency account when it is:
 * - `service_provider`: a drone-service, inspection or survey firm that flies for clients (by its name, e.g.
 *   "Nordic Drones AS", "DL Droni", or a sentence where it is the subject: "Wesii is a remote sensing company",
 *   "CAN Group is a service provider");
 * - `vendor`: a drone, dock or software maker or platform (a known maker's name such as DJI, Skydio, Flock Safety,
 *   BRINC, Axon, FlytBase, or a sentence where it is the subject: "SkySight is a software company");
 * - `security_company`: a private security firm (guarding, monitoring, alarm response: Securitas, G4S, "… Security").
 *
 * A name that reads as a public body (police, fire, rescue, ministry, municipality, port, airport, university … in
 * the languages we hold) is never any of these. A customer that hired a provider ("Port X uses drone services from
 * Y") is never classified by Y's words. Such names are never suggested as a new agency.
 */
export type NotAgencyKind = "service_provider" | "vendor" | "security_company";
export type NotAgencyVerdict = { kind: NotAgencyKind; proof: string };

/** Public bodies, in the languages we hold (folded, whole words). */
const PUBLIC_BODY = new RegExp(
  "(?:^| )(?:" +
    [
      "police", "polizei", "polizia", "politie", "politi", "politiet", "polisen", "polis", "poliisi", "policia", "policja", "policie", "polícia", "rendorseg",
      "полиция", "полиција", "поліція", "поліції", "полиции", "αστυνομια", "αστυνομιας", "emniyet", "jandarma", "gendarmerie", "carabinieri", "garda",
      "guardia civil", "guarda nacional", "marechaussee", "sheriff", "constabulary", "fire", "brann", "brandvasen", "brandweer", "feuerwehr", "pompiers",
      "bomberos", "bombeiros", "vigili del fuoco", "itfaiye", "пожарна", "пожежно", "πυροσβεστικη", "komutanligi", "mudurlugu", "baskanligi", "rescue", "redning", "raddning", "rettung", "ambulance",
      "civil protection", "civil defence", "civil defense", "protezione civile", "protection civile", "proteccion civil", "katastrophenschutz", "ministry",
      "ministerie", "ministerio", "ministere", "ministero", "ministerium", "министерство", "міністерство", "υπουργειο", "bakanligi", "department",
      "agency", "authority", "directorate", "direktoratet", "дирекция", "council", "municipality", "kommune", "kommun", "gemeente", "gemeinde", "comune",
      "ayuntamiento", "belediye", "belediyesi", "община", "δημος", "city of", "county", "region", "regione", "provincia", "provincie", "landkreis",
      "government", "coast guard", "coastguard", "kystvakten", "kustwacht", "border guard", "border police", "customs", "douane", "zoll", "tolletaten",
      "army", "navy", "air force", "defence", "defense", "armed forces", "national guard", "port of", "port authority", "havn", "hafen", "airport",
      "lufthavn", "flughafen", "university", "universitet", "universitat", "universidad", "universita", "public safety", "seguridad publica",
      "sicurezza pubblica", "homeland security", "national security", "prison", "corrections",
    ].join("|") +
    ")(?= |$)",
  "u",
);

/** Drone, dock and DFR-software makers named on pages as if they were agencies (folded, whole words). */
const KNOWN_VENDORS = [
  "dji", "skydio", "flytbase", "flock safety", "flock aerodome", "aerodome", "brinc", "axon", "parrot", "autel", "percepto", "azur drones", "airobotics",
  "dedrone", "teledyne flir", "flir", "sunflower labs", "asylon", "nightingale security", "american robotics", "ondas", "easy aerial", "hextronics",
  "heisha", "wingtra", "quantum systems", "elistair", "dronesense", "dronedeploy", "airdata", "aloft", "fotokite", "motorola solutions", "versaterm",
];

/** A drone / inspection / survey service firm by its own name. */
const SERVICE_NAME = /\b(?:droni|drones?|dronas|drohnen(?:service|dienst)?|uav|uas|rpas|sapr|aerial|aerea|rilievi|ispezioni|telerilevamento|geomatic[as]?|surveying|remote sensing|topografi[ac]|luftbild)\b/i;
/** A private security firm by its own name. */
const SECURITY_NAME = /\b(?:securitas|securiton|g4s|garda ?world|prosegur|trigion|lugn|kotter|allied universal|[\p{L}&.-]+ (?:security|protection|guard(?:s|ing)?|bewachung|sicherheitsdienst|vigilanza|seguridad|securite|beveiliging))\b/iu;

/** The page says the company sells drone / dock work to others. */
const SELLS =
  /\b(?:is|are|as) an? (?:\w+ ){0,3}(?:service provider|services? company|services? firm|contractor|drone service provider|DSP)\b|\b(?:offer|offering|provide|providing|sell|selling|deliver|delivering)\b[^.]{0,60}\b(?:as a service|services?)\b[^.]{0,40}\b(?:to|for) (?:its|their|our) (?:clients|customers)\b/i;
const SERVICE_TEXT =
  /\b(?:servizi(?:o)? (?:con|di) (?:droni|drone|sapr|apr)|servizi (?:di )?(?:rilievo|ispezione|monitoraggio|telerilevamento)|(?:rilievi|ispezioni|monitoraggi)(?: \w+){0,3} con (?:droni|drone)|telerilevamento|aerofotogrammetria|drone (?:services? (?:company|firm|provider)|service provider|operator)|aerial (?:inspections?|surveys?|surveying|mapping) (?:company|firm|services?)|(?:inspection|survey|surveying|mapping) (?:company|firm|services)|remote sensing (?:company|services?|firm)|uav services|flights? for (?:our|its|their) clients|drohnendienstleist\w*|luftbildvermessung|servicios con drones|diensten met drones|dronetjenester)\b/i;
const TECH_ID =
  /\b(?:is|are|was)\s+(?:an?\s+)?(?:[\w-]+\s+){0,3}(?:software|saas|platform|technology|tech|ai|analytics|drone|dock|hardware)\s+(?:company|firm|developer|provider|vendor|maker|manufacturer|start-?up|house)\b|\b(?:software|saas|platform|technology|drone|dock) (?:developer|vendor|maker|manufacturer)\b|start-?up innovativa[^.]{0,80}piattaforma/i;
const SECURITY_TEXT =
  /\b(?:private security|security (?:services? (?:company|firm|provider)|company|firm|provider|integrator)|manned guarding|guarding company|alarm (?:response|monitoring|receiving) (?:company|centre|center)|bewachungsunternehmen|sicherheitsdienst|seguridad privada|vigilancia privada|beveiligingsbedrijf|istituto di vigilanza|vigilanza privata|vaktselskap)\b/i;
/** Words before the cue that make another company the subject ("Port X uses drone services from Y, which is …"). */
const NOT_SUBJECT = /\b(?:which|who|that|with|by|from|uses?|using|hired|hires|chose|selected|contracted|for|via)\b/i;

const CORE_SKIP = new Set(["srl", "spa", "the", "ltd", "inc", "gmbh", "group", "company", "sas", "snc", "llc", "as", "asa", "ab", "bv", "nv", "sa", "ag", "oy"]);
const coreWords = (name: string) => foldName(name).split(" ").filter((w) => w.length >= 3 && !CORE_SKIP.has(w));
const sentences = (text: string) => text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.trim()).filter(Boolean);
const namesIn = (core: string[], text: string) => {
  const f = ` ${foldName(text)} `;
  return core.some((w) => f.includes(` ${w} `));
};

/** A sentence where the company itself is the subject of the cue ("Wesii is a remote sensing company"), else null. */
function aboutCompany(name: string, text: string, cue: RegExp): string | null {
  const core = coreWords(name);
  if (!core.length || !text) return null;
  for (const s of sentences(text)) {
    const m = cue.exec(s);
    if (!m) continue;
    const lead = s.slice(0, m.index);
    if (namesIn(core, lead.slice(-90)) && !NOT_SUBJECT.test(lead.slice(-60))) return s;
  }
  return null;
}

/** True when the name reads as a public body (police, fire, ministry, municipality …). */
export const isPublicBodyName = (name: string): boolean => PUBLIC_BODY.test(foldName(name));

/**
 * Is this name, given by the page reader as an agency, a service provider, vendor or security company? `pageText`
 * is the page it was read from (only sentences where the company is the subject count). Null = treat as an agency
 * candidate, as before.
 */
export function notAgencyKind(name: string, pageText = ""): NotAgencyVerdict | null {
  const folded = foldName(name);
  if (!folded || isPublicBodyName(name)) return null;

  const vendor = KNOWN_VENDORS.find((v) => ` ${folded} `.includes(` ${v} `));
  if (vendor) return { kind: "vendor", proof: `name "${name}" (${vendor})` };
  const tech = aboutCompany(name, pageText, TECH_ID);
  if (tech) return { kind: "vendor", proof: tech };

  const secName = SECURITY_NAME.exec(name);
  if (secName) return { kind: "security_company", proof: `name "${name}" (${secName[0]})` };
  const sec = aboutCompany(name, pageText, SECURITY_TEXT);
  if (sec) return { kind: "security_company", proof: sec };

  const svcName = SERVICE_NAME.exec(name);
  if (svcName) return { kind: "service_provider", proof: `name "${name}" (${svcName[0]})` };
  const svc = aboutCompany(name, pageText, SERVICE_TEXT) ?? aboutCompany(name, pageText, SELLS);
  if (svc) return { kind: "service_provider", proof: svc };
  return null;
}

/** Plain words for the reader's run log (standard business terms: service provider, vendor, security company). */
export const NOT_AGENCY_WORDS: Record<NotAgencyKind, string> = {
  service_provider: "a service provider, not a public-safety agency",
  vendor: "a vendor, not a public-safety agency",
  security_company: "a security company, not a public-safety agency",
};
