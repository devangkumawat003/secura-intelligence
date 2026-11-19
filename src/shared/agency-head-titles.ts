/**
 * Job titles that name the head (or the deputy head) of a public-safety agency, per language: the words the
 * contact-status rule reads to suggest a Decision maker (rule 9.6, owner 19 Nov 2026 "Yes, build it";
 * `@/modules/extraction` › `rules/contact-status-rule.ts`). Kept like `@/shared/drone-words`: one list, extended
 * only by a person, native words only (principle 7: never a machine translation).
 *
 * Matching (in the rule): the title is folded (`foldName`: case, accents, punctuation), and an entry matches as a
 * whole phrase. `exact` entries match only when they are the whole title ("Commandant", "Direktør"), because the
 * same word inside a longer title is a rank or a unit head ("commandant de brigade"). A bare "Director" or
 * "Commander" is left out: in a ministry or a UK police force it is a department head or a rank. `agencyTypes` limits an
 * entry to those agency types (`account_dfr_profile.agency_type`): a mayor heads a municipality, not a police
 * zone. `accountNameHas` limits it to accounts whose own name holds one of the words (a Polish prezes or naczelnik
 * heads an OSP, a Norwegian politidirektør heads only the Police Directorate). `countries` limits it to countries.
 *
 * Deputies count (owner): an entry with `deputy: true`, or any entry right after a word of `DEPUTY_WORDS`.
 * Middle managers, inspectors, pilots, officers, spokespeople and "Assistant …" titles (below the deputy) do not:
 * no entry names them, and `NOT_HEAD_WORDS` anywhere in the title refuses it (former, duty, assistant …).
 */

export type HeadTitleEntry = {
  phrase: string;
  lang: string;
  deputy?: boolean;
  exact?: boolean;
  agencyTypes?: readonly string[];
  accountNameHas?: readonly string[];
  countries?: readonly string[];
};

const POLICE = ["police_local", "police_national", "military_police"] as const;
const FIRE = ["fire"] as const;
const FIRE_EMS = ["fire", "ems", "search_and_rescue", "emergency_management"] as const;
const MUNI = ["municipality"] as const;
const MUNI_REGION = ["municipality", "regional_government"] as const;
const COMPANY = ["port_authority", "airport_operator", "ems", "search_and_rescue", "emergency_management", "fire"] as const;
const MINISTRY = ["ministry_of_interior", "ministry_of_defence"] as const;
const POLICE_FIRE = [...POLICE, ...FIRE_EMS] as const;
/**
 * Agencies a director-general or chief executive heads. Not a ministry or a regional government: there a
 * director-general heads one department ("direttore generale PC di Regione Calabria", dry run 19 Nov 2026).
 */
const AGENCY = [
  ...POLICE,
  ...FIRE_EMS,
  "border_guard",
  "coast_guard",
  "customs",
  "corrections",
  "port_authority",
  "airport_operator",
  "environment_agency",
  "forestry",
  "municipality",
] as const;

const e = (lang: string, phrases: readonly string[], opts: Omit<HeadTitleEntry, "phrase" | "lang"> = {}): HeadTitleEntry[] =>
  phrases.map((phrase) => ({ phrase, lang, ...opts }));

export const HEAD_TITLES: readonly HeadTitleEntry[] = [
  // English
  ...e("en", ["chief constable", "chief of police", "police chief", "chief of the police", "sheriff"], { agencyTypes: POLICE }),
  ...e("en", ["commissioner", "police commissioner", "commissioner of police", "chief commissioner"], { agencyTypes: POLICE_FIRE }),
  ...e("en", ["chief fire officer", "fire chief", "chief fire and rescue officer", "chief of the fire department"], { agencyTypes: FIRE_EMS }),
  ...e("en", ["chief coastguard"], { agencyTypes: ["coast_guard"] }),
  ...e("en", ["chief officer"], { agencyTypes: FIRE_EMS, exact: true }),
  ...e("en", ["chief executive", "chief executive officer", "ceo", "director general", "director-general"], { agencyTypes: AGENCY }),
  ...e("en", ["managing director"], { agencyTypes: COMPANY }),
  ...e("en", ["mayor", "lord mayor"], { agencyTypes: MUNI }),
  // Dutch (BE, NL)
  ...e("nl", ["korpschef", "korpsoverste", "zonechef", "hoofdcommissaris en korpschef", "commissaris-generaal", "commissaris generaal"], { agencyTypes: POLICE }),
  ...e("nl", ["zonecommandant", "zone-commandant", "brandweercommandant", "commandant van brandweer", "regionaal commandant brandweer", "directeur veiligheidsregio"], { agencyTypes: FIRE_EMS }),
  ...e("nl", ["commandant"], { agencyTypes: FIRE, exact: true }),
  ...e("nl", ["burgemeester"], { agencyTypes: MUNI }),
  ...e("nl", ["algemeen directeur", "directeur-generaal", "directeur generaal"], { agencyTypes: AGENCY }),
  // French (BE, FR, LU, CH)
  ...e("fr", ["chef de corps", "cheffe de corps", "chef de zone", "cheffe de zone", "chef de la zone de police", "commissaire general", "commissaire générale"], { agencyTypes: POLICE }),
  ...e("fr", ["commandant de zone", "commandant de la zone", "directeur départemental des services d'incendie et de secours", "directeur départemental", "ddsis"], { agencyTypes: FIRE_EMS }),
  ...e("fr", ["bourgmestre", "maire"], { agencyTypes: MUNI }),
  ...e("fr", ["directeur général", "directrice générale", "administrateur général", "administratrice générale"], { agencyTypes: AGENCY }),
  // German (DE, AT, CH, LU)
  ...e("de", ["polizeipräsident", "polizeipräsidentin", "landespolizeipräsident", "landespolizeipräsidentin", "landespolizeidirektor", "landespolizeidirektorin", "polizeidirektor", "polizeidirektorin"], { agencyTypes: POLICE }),
  ...e("de", ["polizeivizepräsident", "polizeivizepräsidentin"], { agencyTypes: POLICE, deputy: true }),
  ...e(
    "de",
    [
      "leiter der feuerwehr",
      "leiterin der feuerwehr",
      "leiter der berufsfeuerwehr",
      "leiterin der berufsfeuerwehr",
      "amtsleiter der feuerwehr",
      "amtsleiter der berufsfeuerwehr",
      "feuerwehrkommandant",
      "kommandant der feuerwehr",
      "landesfeuerwehrkommandant",
      // "Branddirektor" and "Leitender Branddirektor" are ranks in Germany, not the head (spot-check 19 Nov 2026: a
      // Leitender Branddirektor of Feuerwehr München, whose head is the Oberbranddirektor). Left out.
      "oberbranddirektor",
      "landesbranddirektor",
    ],
    { agencyTypes: FIRE_EMS },
  ),
  ...e("de", ["bürgermeister", "bürgermeisterin", "oberbürgermeister", "oberbürgermeisterin"], { agencyTypes: MUNI }),
  ...e("de", ["geschäftsführer", "geschäftsführerin", "flughafen-geschäftsführer"], { agencyTypes: COMPANY }),
  ...e("de", ["präsident", "präsidentin"], { exact: true }),
  // Norwegian
  ...e("no", ["politimester"], { agencyTypes: POLICE }),
  ...e("no", ["visepolitimester"], { agencyTypes: POLICE, deputy: true }),
  ...e("no", ["politidirektør"], { agencyTypes: POLICE, accountNameHas: ["politidirektoratet"], countries: ["NO"] }),
  ...e("no", ["brannsjef", "brann- og redningssjef", "brann og redningssjef"], { agencyTypes: FIRE_EMS }),
  ...e("no", ["varabrannsjef"], { agencyTypes: FIRE_EMS, deputy: true }),
  ...e("no", ["ordfører"], { agencyTypes: MUNI }),
  ...e("no", ["varaordfører"], { agencyTypes: MUNI, deputy: true }),
  ...e("no", ["kommunedirektør", "rådmann"], { agencyTypes: MUNI }),
  ...e("no", ["administrerende direktør", "adm. direktør", "daglig leder"], { agencyTypes: AGENCY }),
  // Danish
  ...e("da", ["rigspolitichef", "politidirektør"], { agencyTypes: POLICE, countries: ["DK"] }),
  ...e("da", ["beredskabschef", "beredskabsdirektør", "brandchef"], { agencyTypes: FIRE_EMS }),
  ...e("da", ["borgmester"], { agencyTypes: MUNI }),
  ...e("da", ["viceborgmester"], { agencyTypes: MUNI, deputy: true }),
  ...e("da", ["kommunaldirektør"], { agencyTypes: MUNI }),
  // Swedish
  ...e("sv", ["rikspolischef"], { agencyTypes: POLICE }),
  // A regionpolischef heads a police region, not the national Police Authority (dry run 19 Nov 2026).
  ...e("sv", ["regionpolischef"], { agencyTypes: ["police_local"] }),
  ...e("sv", ["räddningschef", "brandchef", "förbundsdirektör"], { agencyTypes: FIRE_EMS }),
  ...e("sv", ["kommundirektör", "kommunstyrelsens ordförande"], { agencyTypes: MUNI }),
  ...e("sv", ["generaldirektör", "verkställande direktör", "vd"], { agencyTypes: AGENCY }),
  // Finnish
  ...e("fi", ["poliisipäällikkö", "poliisiylijohtaja"], { agencyTypes: POLICE }),
  ...e("fi", ["pelastusjohtaja"], { agencyTypes: FIRE_EMS }),
  ...e("fi", ["apulaispelastusjohtaja", "apulaispoliisipäällikkö"], { agencyTypes: [...POLICE, ...FIRE_EMS], deputy: true }),
  ...e("fi", ["kaupunginjohtaja", "kunnanjohtaja", "pormestari"], { agencyTypes: MUNI }),
  ...e("fi", ["pääjohtaja", "toimitusjohtaja"], { agencyTypes: AGENCY }),
  // Icelandic
  ...e("is", ["lögreglustjóri", "ríkislögreglustjóri"], { agencyTypes: POLICE }),
  ...e("is", ["slökkviliðsstjóri"], { agencyTypes: FIRE_EMS }),
  ...e("is", ["borgarstjóri", "bæjarstjóri", "sveitarstjóri"], { agencyTypes: MUNI }),
  // Polish
  ...e("pl", ["komendant główny", "komendant wojewódzki", "komendant powiatowy", "komendant miejski", "komendant gminny"], { agencyTypes: [...POLICE, ...FIRE_EMS, "border_guard"] }),
  ...e(
    "pl",
    ["zastępca komendanta głównego", "zastępca komendanta wojewódzkiego", "zastępca komendanta powiatowego", "zastępca komendanta miejskiego", "zastępca komendanta gminnego"],
    { agencyTypes: [...POLICE, ...FIRE_EMS, "border_guard"], deputy: true },
  ),
  ...e("pl", ["prezes", "naczelnik"], { agencyTypes: FIRE_EMS, accountNameHas: ["ochotnicza straz pozarna", "osp"] }),
  ...e("pl", ["wójt", "burmistrz", "prezydent miasta"], { agencyTypes: MUNI }),
  ...e("pl", ["zastępca wójta", "zastępca burmistrza", "zastępca prezydenta miasta"], { agencyTypes: MUNI, deputy: true }),
  ...e("pl", ["starosta"], { agencyTypes: MUNI_REGION }),
  // Czech, Slovak
  ...e("cs", ["policejní prezident", "prezident policajného zboru"], { agencyTypes: POLICE }),
  ...e("cs", ["generální ředitel", "krajský ředitel", "generálny riaditeľ", "krajský riaditeľ"], { agencyTypes: AGENCY }),
  ...e("cs", ["hejtman"], { agencyTypes: ["regional_government"] }),
  ...e("cs", ["primátor", "starosta"], { agencyTypes: MUNI }),
  ...e("cs", ["minister", "ministr"], { agencyTypes: MINISTRY }),
  // Spanish, Catalan
  ...e("es", ["jefe de policía", "jefa de policía", "jefe de la policía", "jefa de la policía", "jefe de la policía local", "jefa de la policía local", "jefe del cuerpo", "jefa del cuerpo"], { agencyTypes: POLICE }),
  ...e("es", ["jefe de bomberos", "jefa de bomberos", "jefe del cuerpo de bomberos", "jefa del cuerpo de bomberos"], { agencyTypes: FIRE_EMS }),
  ...e("es", ["alcalde", "alcaldesa"], { agencyTypes: MUNI }),
  ...e("es", ["teniente de alcalde", "teniente de alcaldesa"], { agencyTypes: MUNI, deputy: true }),
  ...e("es", ["director general", "directora general"], { agencyTypes: AGENCY }),
  ...e("es", ["comandante"], { agencyTypes: [...POLICE, ...FIRE], exact: true }),
  ...e("ca", ["cap de la policia local", "cap de la policia", "cap del cos", "cap dels bombers"], { agencyTypes: [...POLICE, ...FIRE_EMS] }),
  ...e("ca", ["batlle", "batllessa", "alcaldessa"], { agencyTypes: MUNI }),
  // Italian
  ...e("it", ["questore", "capo della polizia", "comandante della polizia locale", "comandante della polizia municipale", "comandante del corpo di polizia locale"], { agencyTypes: POLICE }),
  ...e("it", ["comandante provinciale", "comandante generale", "comandante del corpo"], { agencyTypes: [...POLICE, ...FIRE_EMS] }),
  ...e("it", ["sindaco"], { agencyTypes: MUNI }),
  ...e("it", ["vicesindaco"], { agencyTypes: MUNI, deputy: true }),
  ...e("it", ["direttore generale"], { agencyTypes: AGENCY }),
  ...e("it", ["comandante"], { agencyTypes: [...POLICE, ...FIRE], exact: true }),
  // Portuguese
  ...e("pt", ["comandante dos bombeiros", "comandante geral", "comandante-geral", "diretor nacional", "director nacional"], { agencyTypes: [...POLICE, ...FIRE_EMS] }),
  ...e("pt", ["presidente da câmara", "presidente da câmara municipal"], { agencyTypes: MUNI }),
  ...e("pt", ["diretor-geral", "diretor geral", "diretora-geral"], { agencyTypes: AGENCY }),
  // Turkish
  ...e("tr", ["emniyet müdürü", "il emniyet müdürü", "emniyet genel müdürü"], { agencyTypes: POLICE }),
  ...e("tr", ["itfaiye daire başkanı", "itfaiye müdürü", "afad başkanı"], { agencyTypes: FIRE_EMS }),
  ...e("tr", ["belediye başkanı"], { agencyTypes: MUNI }),
  // Hungarian
  ...e("hu", ["országos rendőrfőkapitány", "rendőrfőkapitány"], { agencyTypes: POLICE }),
  ...e("hu", ["tűzoltóparancsnok", "főigazgató"], { agencyTypes: FIRE_EMS }),
  ...e("hu", ["polgármester"], { agencyTypes: MUNI }),
  // Croatian, Serbian, Bosnian, Slovenian
  ...e("hr", ["glavni ravnatelj", "glavni ravnatelj policije", "generalni direktor policije", "direktor policije"], { agencyTypes: POLICE }),
  ...e("hr", ["načelnik"], { agencyTypes: [...POLICE, ...MUNI], exact: true }),
  ...e("hr", ["zapovjednik", "zapovjednica"], { agencyTypes: FIRE_EMS, exact: true }),
  ...e("hr", ["gradonačelnik", "gradonačelnica", "općinski načelnik", "župan", "županja"], { agencyTypes: MUNI_REGION }),
  // Romanian
  ...e("ro", ["inspector general", "inspector-șef", "inspector șef"], { agencyTypes: [...POLICE, ...FIRE_EMS] }),
  ...e("ro", ["primar"], { agencyTypes: MUNI }),
  // Baltic
  ...e("lt", ["generalinis komisaras", "policijos generalinis komisaras"], { agencyTypes: POLICE }),
  ...e("lt", ["meras"], { agencyTypes: MUNI }),
  ...e("lv", ["valsts policijas priekšnieks"], { agencyTypes: POLICE }),
  ...e("lv", ["mērs", "domes priekšsēdētājs"], { agencyTypes: MUNI }),
  ...e("et", ["peadirektor"], { agencyTypes: AGENCY }),
  ...e("et", ["linnapea", "vallavanem"], { agencyTypes: MUNI }),
  // Albanian
  ...e("sq", ["drejtor i përgjithshëm", "drejtori i përgjithshëm"], { agencyTypes: AGENCY }),
  ...e("sq", ["kryetar i bashkisë", "kryetari i bashkisë"], { agencyTypes: MUNI }),
  // Greek, Bulgarian
  ...e("el", ["αρχηγός"], { agencyTypes: [...POLICE, ...FIRE_EMS] }),
  ...e("el", ["δήμαρχος"], { agencyTypes: MUNI }),
  ...e("bg", ["кмет"], { agencyTypes: MUNI }),
];

/** A word right before a head title makes it the deputy head (counts too). Folded spelling. */
export const DEPUTY_WORDS: readonly string[] = [
  "deputy",
  "vice",
  "adjunct",
  "adjoint",
  "adjointe",
  "stellvertretender",
  "stellvertretende",
  "stellv",
  "vara",
  "vise",
  "biträdande",
  "ställföreträdande",
  "assisterende",
  "zastępca",
  "náměstek",
  "námestník",
  "segundo",
  "segunda",
  "vicecomandante",
  "waarnemend",
  "acting",
  "a.i.",
];

/**
 * Words that refuse a title anywhere in it: a former head, a duty officer, a title below the deputy ("Assistant
 * Chief Constable"), a rank that only looks like a deputy ("vice questore" is a police rank in Italy).
 */
export const NOT_HEAD_WORDS: readonly string[] = [
  "former",
  "retired",
  "ex",
  "oud",
  "ancien",
  "ancienne",
  "ehemaliger",
  "ehemalige",
  "tidligere",
  "fhv",
  "forhenværende",
  "före detta",
  "f.d.",
  "entinen",
  "były",
  "była",
  "bývalý",
  "antiguo",
  "antigua",
  "ex-",
  "assistant",
  "assistent",
  "duty",
  "vagthavende",
  "vakthavende",
  "station",
  "watch",
  "vice questore",
  "vicequestore",
];
