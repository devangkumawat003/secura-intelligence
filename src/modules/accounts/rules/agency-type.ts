/**
 * FR-UNIV-2 agency types and FR-ACCT-3: suggest an agency's type from its
 * name in any language, from one pattern list owned by this module. The
 * owner confirms the suggestion; nothing is set automatically.
 */

export const AGENCY_TYPES = [
  "police_local",
  "police_national",
  "ministry_of_interior",
  "fire",
  "ministry_of_defence",
  "emergency_management",
  "search_and_rescue",
  "corrections",
  "campus_public_safety",
  "ems",
  // S-local-27 (owner decision 17, 3 Nov 2026): every public-safety segment is an account.
  "border_guard",
  "coast_guard",
  "customs",
  "military_police",
  "port_authority",
  "airport_operator",
  "municipality",
  "regional_government",
  "environment_agency",
  "forestry",
] as const;
export type AgencyType = (typeof AGENCY_TYPES)[number];

/**
 * Patterns are matched as whole words on lower-cased, accent-free names.
 * Order matters: more specific types come first (a ministry beats police,
 * national police beats local police).
 */
const PATTERNS: ReadonlyArray<{ type: AgencyType; patterns: readonly string[] }> = [
  {
    type: "ministry_of_interior",
    patterns: [
      "ministry of interior", "ministry of the interior", "home office", "department of homeland security",
      "ministerio do interior", "ministerio da administracao interna", "ministerio del interior",
      "ministere de l'interieur", "ministere de l interieur", "bundesministerium des innern", "innenministerium",
      "ministerie van binnenlandse zaken", "ministero dell'interno", "wizarat al dakhiliya",
    ],
  },
  {
    type: "ministry_of_defence",
    patterns: [
      "ministry of defence", "ministry of defense", "department of defense", "ministerio da defesa",
      "ministerio de defensa", "ministere des armees", "bundesministerium der verteidigung", "ministerie van defensie",
      "ministero della difesa",
    ],
  },
  {
    type: "military_police",
    patterns: ["military police", "feldjager", "feldjaeger", "militaerpolitiet", "militarpolitiet", "militærpolitiet", "military police corps"],
  },
  {
    type: "customs",
    patterns: ["customs", "douane", "douanes", "zoll", "zollverwaltung", "tolletaten", "tullverket", "toldstyrelsen", "tulli", "aduanas", "dogane"],
  },
  {
    type: "coast_guard",
    patterns: ["coast guard", "coastguard", "kystvakten", "kustwacht", "kustbevakningen", "kystverket", "kustenwache", "küstenwache", "guardia costiera", "garde cotes"],
  },
  {
    type: "border_guard",
    patterns: ["border guard", "border police", "border force", "grenzschutz", "rajavartiolaitos", "straz graniczna", "frontex"],
  },
  {
    type: "airport_operator",
    patterns: ["airport", "airports", "lufthavn", "flughafen", "flygplats", "aeroport", "aeroporto", "aeropuerto", "luchthaven", "avinor"],
  },
  {
    type: "port_authority",
    patterns: ["port authority", "port of", "havn", "havnevesen", "hafen", "hamn", "havenbedrijf", "port autonome", "autorita portuale"],
  },
  {
    type: "environment_agency",
    patterns: ["environment agency", "environmental agency", "miljodirektoratet", "miljødirektoratet", "naturoppsyn", "umweltbundesamt", "naturvardsverket", "miljostyrelsen", "miljøstyrelsen"],
  },
  {
    type: "forestry",
    patterns: ["forestry", "forest service", "statskog", "forst", "staatsforsten", "skogsstyrelsen", "metsahallitus", "staatsbosbeheer"],
  },
  {
    type: "campus_public_safety",
    patterns: ["campus police", "university police", "campus safety", "campus public safety", "college police"],
  },
  {
    type: "police_national",
    patterns: [
      "national police", "federal police", "state police", "highway patrol", "gendarmerie", "guardia civil",
      "guarda nacional", "guarda nacional republicana", "gnr", "policia nacional", "policia federal",
      "policia de seguranca publica", "psp", "bundespolizei", "carabinieri", "polizia di stato", "police nationale",
      "koninklijke marechaussee", "nationale politie", "garda", "royal canadian mounted police", "rcmp",
    ],
  },
  {
    type: "fire",
    patterns: [
      "fire", "fire department", "fire and rescue", "fire service", "fire brigade", "feuerwehr", "bombeiros",
      "bomberos", "pompiers", "sapeurs pompiers", "brandweer", "vigili del fuoco", "civil defence fire",
    ],
  },
  {
    type: "emergency_management",
    patterns: [
      "emergency management", "civil protection", "civil defence", "civil defense", "proteccion civil",
      "protecao civil", "protezione civile", "securite civile", "katastrophenschutz", "thw",
    ],
  },
  {
    type: "search_and_rescue",
    patterns: ["search and rescue", "sar", "mountain rescue", "sea rescue", "redningsselskapet", "salvamento", "rettungsdienst seenot", "bergwacht", "knrm"],
  },
  {
    type: "corrections",
    patterns: ["corrections", "correctional", "prison", "prisons", "penitentiary", "servicos prisionais", "instituciones penitenciarias"],
  },
  {
    type: "ems",
    patterns: ["ems", "ambulance", "emergency medical", "inem", "samu", "rettungsdienst", "paramedic"],
  },
  {
    type: "police_local",
    patterns: [
      "police", "police department", "pd", "sheriff", "sheriff's office", "constabulary", "policia", "policia municipal",
      "policia local", "polizei", "polizia", "politie", "police municipale", "metropolitan police",
    ],
  },
  // Last: a police or fire service named after its town ("Oslo kommune brann") keeps its own type.
  {
    type: "regional_government",
    patterns: ["county council", "fylkeskommune", "statsforvalteren", "provincie", "province de", "landkreis", "landsting", "region"],
  },
  {
    type: "municipality",
    patterns: ["municipality", "kommune", "kommun", "gemeente", "commune de", "gemeinde", "stadt", "city of", "ville de", "comune di", "ayuntamiento"],
  },
];

export type AgencyTypeSuggestion = { type: AgencyType; matched: string };

const normalise = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/'s\b/g, "") // possessive: "sheriff's" → "sheriff"
    .replace(/[^\p{L}\p{N} ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

const containsWords = (haystack: string, needle: string) =>
  ` ${haystack} `.includes(` ${needle} `);

/** All matching types, most specific first. The first is the suggestion. */
export function suggestAgencyTypes(name: string): AgencyTypeSuggestion[] {
  const haystack = normalise(name);
  const suggestions: AgencyTypeSuggestion[] = [];
  for (const { type, patterns } of PATTERNS) {
    const matched = patterns.find((p) => containsWords(haystack, normalise(p)));
    if (matched) suggestions.push({ type, matched });
  }
  return suggestions;
}

export function suggestAgencyType(name: string): AgencyTypeSuggestion | null {
  return suggestAgencyTypes(name)[0] ?? null;
}
