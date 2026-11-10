import { BRIEF_QUESTIONS, type BriefQuestionKey, type PathType } from "./vocab";

/**
 * Pre-fills the Champion Brief (9.10, Appendix A) from accepted facts, so a
 * person starts from what the sources say and edits every answer. Pure:
 * the caller loads the facts. Every line names the fact it rests on, and
 * the claim ids used are returned so they can be frozen at Ready.
 */
export type PrefillFact = { claimId: string; sentence: string; when: string | null; confidenceWord: string; quote: string | null; sourceUrl: string | null };

export type PrefillInput = {
  account: { name: string; parentName: string | null; typeWord: string | null; sizeWord: string | null; tier: number | null; score: number | null; countryName: string | null };
  dock: PrefillFact | null;
  stage: PrefillFact | null;
  otherFacts: PrefillFact[];
  champion: {
    name: string;
    title: string | null;
    statusWord: string;
    buyingRoleWord: string | null;
    roleFacts: PrefillFact[];
    statements: PrefillFact[];
    appearances: string[];
    communities: string[];
  };
  wayIn: { pathIn: string | null; suggestions: string[] };
};

export type Prefill = { answers: Record<BriefQuestionKey, string>; pathType: PathType | null; citedClaimIds: string[] };

const line = (f: PrefillFact) => `${f.sentence}${f.when ? ` (${f.when})` : ""} — ${f.confidenceWord}${f.quote ? `: “${f.quote}”` : ""}${f.sourceUrl ? ` ${f.sourceUrl}` : ""}`;

export function guessPathType(pathIn: string | null): PathType | null {
  if (!pathIn) return null;
  const p = pathIn.toLowerCase();
  if (/partner|integrator|reseller|service provider/.test(p)) return "partner";
  if (/event|panel|summit|conference|spoke|expo/.test(p)) return "shared_event";
  if (/worked at|customer|colleague|introduc|contact in our crm|knows/.test(p)) return "warm_intro";
  if (/cold/.test(p)) return "cold";
  return null;
}

export function prefillBrief(input: PrefillInput): Prefill {
  const a = input.account;
  const cited = new Set<string>();
  const cite = (f: PrefillFact | null) => {
    if (f) cited.add(f.claimId);
    return f;
  };

  const who = [a.name, a.parentName ? `part of ${a.parentName}` : null, a.typeWord, a.sizeWord ? `${a.sizeWord} size` : null, a.countryName].filter(Boolean).join(", ");
  const score = a.tier ? `Tier ${a.tier}${a.score !== null ? ` (${a.score}/15)` : ""}` : "not scored yet";
  const q1 = [`${who}. ${score}.`, cite(input.dock) ? `Dock: ${line(input.dock as PrefillFact)}` : "No proven dock fact yet."].join("\n");

  const q2Lines = [cite(input.stage) ? `Stage: ${line(input.stage as PrefillFact)}` : "No proven stage yet.", ...input.otherFacts.slice(0, 4).map((f) => `Also: ${line(cite(f) as PrefillFact)}`)];
  const q2 = q2Lines.join("\n");

  const c = input.champion;
  const q3Lines = [
    `${c.name}${c.title ? `, ${c.title}` : ""} — ${c.statusWord}${c.buyingRoleWord ? `, ${c.buyingRoleWord}` : ""}.`,
    ...c.roleFacts.slice(0, 3).map((f) => `Role: ${line(cite(f) as PrefillFact)}`),
    ...(c.appearances.length ? [`Spoke at: ${c.appearances.join("; ")}`] : []),
    ...(c.communities.length ? [`Groups: ${c.communities.join("; ")}`] : []),
  ];
  const q3 = q3Lines.join("\n");

  const q4 = c.statements.length
    ? ["In their own words:", ...c.statements.slice(0, 3).map((f) => `“${f.quote ?? f.sentence}”${f.sourceUrl ? ` ${f.sourceUrl}` : ""}`), "Angle: (write how Secura's DJI dock support meets this)"].join("\n")
    : "No public statement by the champion on record yet. Angle: (tie to something they said or did)";
  for (const f of c.statements.slice(0, 3)) cited.add(f.claimId);

  const q5 = input.wayIn.pathIn ?? (input.wayIn.suggestions.length ? `Suggested: ${input.wayIn.suggestions.join(" / ")}` : "");

  return {
    answers: { q1_account_why: q1, q2_trigger: q2, q3_champion: q3, q4_angle: q4, q5_path_in: q5 },
    pathType: guessPathType(input.wayIn.pathIn ?? input.wayIn.suggestions[0] ?? null),
    citedClaimIds: [...cited],
  };
}

/** Appendix A as Markdown, for the rendered view and copy-out. */
export function renderBriefMarkdown(b: {
  championName: string;
  championTitle: string | null;
  agencyName: string;
  ownerName: string | null;
  nextAction: string | null;
  dueDate: string | null;
  statusWord: string;
  answers: Record<BriefQuestionKey, string | null>;
}): string {
  const head = `# Champion brief: ${b.championName}${b.championTitle ? `, ${b.championTitle}` : ""}, ${b.agencyName}\nOwner: ${b.ownerName ?? "—"} · Next action: ${b.nextAction ?? "—"} · Due: ${b.dueDate ?? "—"} · Status: ${b.statusWord}\n`;
  const body = BRIEF_QUESTIONS.map((q, i) => `${i + 1}. ${q.label}\n   ${(b.answers[q.key] ?? "").trim().split("\n").join("\n   ") || "(blank)"}`).join("\n");
  return `${head}\n${body}\n`;
}
