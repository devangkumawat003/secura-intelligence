/**
 * Seniority level of a job (S-local-3 rank ladders, FR-CHAMP-7).
 *
 * A job's level comes from, in order:
 *   1. the approved rank list (ladder) for the agency's country (+ agency type),
 *   2. a multilingual job-title pattern (starter list below),
 *   3. otherwise unknown (null).
 * A level set by hand always wins; that is enforced by `set_employment_level`
 * and by `refreshEmploymentLevels`, not here. The level is never required for
 * champion status (principle 2: champions, not titles).
 *
 * Matching is case- and accent-insensitive on whole words; hyphens and
 * punctuation count as spaces.
 */

/** Must match the CHECK on `employment.seniority_level` and `rank_ladder_step.level`. */
export const SENIORITY_LEVELS = ["agency_head", "command_staff", "unit_lead", "operator", "civilian"] as const;
export type SeniorityLevel = (typeof SENIORITY_LEVELS)[number];

/** Must match the CHECK on `employment.seniority_source`. */
export const LEVEL_SOURCES = ["ladder", "title_pattern", "manual"] as const;
export type LevelSource = (typeof LEVEL_SOURCES)[number];

export function isSeniorityLevel(value: unknown): value is SeniorityLevel {
  return typeof value === "string" && (SENIORITY_LEVELS as readonly string[]).includes(value);
}

export function isLevelSource(value: unknown): value is LevelSource {
  return typeof value === "string" && (LEVEL_SOURCES as readonly string[]).includes(value);
}

/** Lower case, strip accents, and turn every non-alphanumeric run into one space. */
export function normaliseTitle(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Padded so `includes` only matches whole words / whole phrases. */
const padded = (text: string) => ` ${normaliseTitle(text)} `;

// ---------------------------------------------------------------------------
// 1. Rank list (ladder)
// ---------------------------------------------------------------------------

/** One rank of an approved ladder, as the matcher needs it. */
export type LadderStepInput = {
  id: string;
  rankTitle: string;
  rankTitleEn: string | null;
  aliases: readonly string[];
  level: SeniorityLevel;
};

export type LadderMatch = { level: SeniorityLevel; stepId: string; matched: string };

/**
 * Match a job title (and its native-language form) against a ladder's ranks.
 * Every rank title, English title and alias is tried as a whole phrase; the
 * longest match wins ("Comandante-Geral" beats "Comandante"); on a tie the
 * rank listed first wins.
 */
export function levelFromLadder(
  title: string | null | undefined,
  titleNative: string | null | undefined,
  steps: readonly LadderStepInput[],
): LadderMatch | null {
  const haystacks = [title, titleNative].filter((t): t is string => !!t && normaliseTitle(t) !== "").map(padded);
  if (haystacks.length === 0) return null;

  let best: (LadderMatch & { length: number }) | null = null;
  for (const step of steps) {
    const phrases = [step.rankTitle, step.rankTitleEn, ...step.aliases].filter((p): p is string => !!p);
    for (const phrase of phrases) {
      const needle = padded(phrase);
      const length = needle.trim().length;
      if (length === 0) continue;
      if (!haystacks.some((h) => h.includes(needle))) continue;
      if (best === null || length > best.length) {
        best = { level: step.level, stepId: step.id, matched: phrase, length };
      }
    }
  }
  return best === null ? null : { level: best.level, stepId: best.stepId, matched: best.matched };
}

// ---------------------------------------------------------------------------
// 2. Job-title patterns
// ---------------------------------------------------------------------------

/**
 * [PROPOSED] Starter list for en/pt/es/fr/de/nl, ported from the old
 * champions seniority tiers (executive → agency_head, senior_leader →
 * command_staff, manager → unit_lead, officer → operator) plus civilian staff.
 * The first pattern in list order wins, so specific phrases ("director-general",
 * "chefe de divisão", "procurement officer") come before the single words
 * they contain. A country's rank list always beats these patterns.
 */
const RAW_PATTERNS: ReadonlyArray<readonly [string, SeniorityLevel]> = [
  // Deputies and assistants of the top post sit one level below it.
  ["deputy chief", "command_staff"],
  ["assistant chief", "command_staff"],
  ["deputy commissioner", "command_staff"],
  ["assistant commissioner", "command_staff"],
  ["commanding officer", "command_staff"],
  // A sheriff's deputy is a sworn officer, not the sheriff.
  ["deputy sheriff", "operator"],
  ["sheriff's deputy", "operator"],
  // Middle-management phrases that contain an executive or senior word.
  ["chefe de divisão", "unit_lead"],
  ["chefe de secção", "unit_lead"],
  ["chefe de seção", "unit_lead"],
  ["chefe de unidade", "unit_lead"],
  ["jefe de sección", "unit_lead"],
  ["jefe de división", "unit_lead"],
  ["jefe de unidad", "unit_lead"],
  ["jefe de grupo", "unit_lead"],
  ["chef de service", "unit_lead"],
  ["chef d'unité", "unit_lead"],
  ["chef de division", "unit_lead"],
  ["head of", "unit_lead"],
  // agency_head
  ["director-general", "agency_head"],
  ["diretor-geral", "agency_head"],
  ["directeur général", "agency_head"],
  ["comandante-geral", "agency_head"],
  ["comandante general", "agency_head"],
  ["commandant général", "agency_head"],
  ["chief", "agency_head"],
  ["commissioner", "agency_head"],
  ["sheriff", "agency_head"],
  ["jefe", "agency_head"],
  ["kommandeur", "agency_head"],
  ["polizeipräsident", "agency_head"],
  ["präsident", "agency_head"],
  ["president", "agency_head"],
  ["presidente", "agency_head"],
  ["korpschef", "agency_head"],
  ["hoofdcommissaris", "agency_head"],
  // command_staff
  ["inspector-chefe", "command_staff"],
  ["inspetor-chefe", "command_staff"],
  ["inspecteur en chef", "command_staff"],
  ["commander", "command_staff"],
  ["superintendent", "command_staff"],
  ["superintendente", "command_staff"],
  ["comandante", "command_staff"],
  ["commandant", "command_staff"],
  ["director", "command_staff"],
  ["directora", "command_staff"],
  ["diretor", "command_staff"],
  ["diretora", "command_staff"],
  ["directeur", "command_staff"],
  ["directrice", "command_staff"],
  ["direktor", "command_staff"],
  ["commissaire", "command_staff"],
  ["commissaris", "command_staff"],
  ["colonel", "command_staff"],
  ["coronel", "command_staff"],
  ["oberst", "command_staff"],
  ["kolonel", "command_staff"],
  // unit_lead
  ["captain", "unit_lead"],
  ["capitán", "unit_lead"],
  ["capitão", "unit_lead"],
  ["capitaine", "unit_lead"],
  ["hauptmann", "unit_lead"],
  ["kapitein", "unit_lead"],
  ["lieutenant", "unit_lead"],
  ["tenente", "unit_lead"],
  ["teniente", "unit_lead"],
  ["leutnant", "unit_lead"],
  ["luitenant", "unit_lead"],
  ["inspector", "unit_lead"],
  ["inspetor", "unit_lead"],
  ["inspecteur", "unit_lead"],
  ["hauptkommissar", "unit_lead"],
  ["manager", "unit_lead"],
  ["gerente", "unit_lead"],
  ["leiter", "unit_lead"],
  ["leiterin", "unit_lead"],
  ["team leader", "unit_lead"],
  ["team lead", "unit_lead"],
  ["teamleider", "unit_lead"],
  ["coordinator", "unit_lead"],
  ["coordenador", "unit_lead"],
  ["coordinador", "unit_lead"],
  ["coordinateur", "unit_lead"],
  ["coördinator", "unit_lead"],
  // civilian (non-sworn staff); before the operator words they may contain
  // ("procurement officer", "IT technician").
  ["analyst", "civilian"],
  ["analista", "civilian"],
  ["analyste", "civilian"],
  ["analytiker", "civilian"],
  ["analist", "civilian"],
  ["procurement", "civilian"],
  ["purchasing", "civilian"],
  ["compras", "civilian"],
  ["aquisições", "civilian"],
  ["contratação pública", "civilian"],
  ["adquisiciones", "civilian"],
  ["contratación", "civilian"],
  ["achats", "civilian"],
  ["marchés publics", "civilian"],
  ["beschaffung", "civilian"],
  ["einkauf", "civilian"],
  ["vergabe", "civilian"],
  ["inkoop", "civilian"],
  ["aanbesteding", "civilian"],
  ["it", "civilian"],
  ["ict", "civilian"],
  ["information technology", "civilian"],
  ["informática", "civilian"],
  ["informatique", "civilian"],
  ["informatica", "civilian"],
  ["communications", "civilian"],
  ["public information officer", "civilian"],
  ["spokesperson", "civilian"],
  ["comunicação", "civilian"],
  ["porta-voz", "civilian"],
  ["comunicación", "civilian"],
  ["portavoz", "civilian"],
  ["communication", "civilian"],
  ["porte-parole", "civilian"],
  ["kommunikation", "civilian"],
  ["pressesprecher", "civilian"],
  ["pressesprecherin", "civilian"],
  ["communicatie", "civilian"],
  ["woordvoerder", "civilian"],
  ["administrator", "civilian"],
  ["administrative", "civilian"],
  ["administrativo", "civilian"],
  ["administrativa", "civilian"],
  ["administrateur", "civilian"],
  ["administratif", "civilian"],
  ["verwaltung", "civilian"],
  ["sachbearbeiter", "civilian"],
  ["sachbearbeiterin", "civilian"],
  ["beleidsmedewerker", "civilian"],
  // operator
  ["sergeant", "operator"],
  ["sargento", "operator"],
  ["sergent", "operator"],
  ["feldwebel", "operator"],
  ["brigadier", "operator"],
  ["constable", "operator"],
  ["deputy", "operator"],
  ["officer", "operator"],
  ["agent", "operator"],
  ["agente", "operator"],
  ["gendarme", "operator"],
  ["polizist", "operator"],
  ["polizistin", "operator"],
  ["politieagent", "operator"],
  ["pilot", "operator"],
  ["piloto", "operator"],
  ["pilote", "operator"],
  ["télépilote", "operator"],
  ["technician", "operator"],
  ["técnico", "operator"],
  ["technicien", "operator"],
  ["techniker", "operator"],
  ["technicus", "operator"],
  ["operator", "operator"],
  ["operador", "operator"],
  ["opérateur", "operator"],
  ["firefighter", "operator"],
  ["bombeiro", "operator"],
  ["bombero", "operator"],
  ["pompier", "operator"],
  ["brandweerman", "operator"],
];

const PATTERNS = RAW_PATTERNS.map(([pattern, level]) => ({ pattern, needle: padded(pattern), level }));

export type TitleMatch = { level: SeniorityLevel; matched: string };

/** Level guessed from a job title by the starter patterns; null when nothing matches. */
export function levelFromTitle(title: string | null | undefined): TitleMatch | null {
  const haystack = padded(title ?? "");
  if (haystack.trim() === "") return null;
  for (const p of PATTERNS) {
    if (haystack.includes(p.needle)) return { level: p.level, matched: p.pattern };
  }
  return null;
}

// ---------------------------------------------------------------------------
// 3. Both together
// ---------------------------------------------------------------------------

export type DerivedLevel =
  | { level: SeniorityLevel; source: "ladder"; stepId: string; matched: string }
  | { level: SeniorityLevel; source: "title_pattern"; stepId: null; matched: string };

/**
 * The automatic level for a job: the approved rank list first (English or
 * native title), then the title patterns (English title, then native), else null.
 */
export function deriveLevel(input: {
  title: string | null | undefined;
  titleNative: string | null | undefined;
  ladderSteps: readonly LadderStepInput[] | null | undefined;
}): DerivedLevel | null {
  const fromLadder = levelFromLadder(input.title, input.titleNative, input.ladderSteps ?? []);
  if (fromLadder) return { level: fromLadder.level, source: "ladder", stepId: fromLadder.stepId, matched: fromLadder.matched };
  const fromTitle = levelFromTitle(input.title) ?? levelFromTitle(input.titleNative);
  if (fromTitle) return { level: fromTitle.level, source: "title_pattern", stepId: null, matched: fromTitle.matched };
  return null;
}
