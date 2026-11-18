import { z } from "zod";

/**
 * Researcher skills (owner decision 22, S-local-50): a SKILL.md file (YAML-style front matter with `name` and
 * `description`, then Markdown instructions), as in the Agent Skills format. Pure; table-tested.
 * Skills are instructions only: they never add tools or change what needs approval.
 */
export const SKILL_NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
/** About 5,000 tokens: long enough for a playbook, short enough to load into a turn. */
export const SKILL_MAX_CHARS = 20_000;

export const skillInputSchema = z.object({
  name: z.string().trim().max(64).regex(SKILL_NAME, "lower-case words joined by hyphens, e.g. find-dock-evidence"),
  description: z.string().trim().min(10).max(1024).describe("one or two sentences: what the skill does and when to use it"),
  body: z.string().trim().min(20).max(SKILL_MAX_CHARS).describe("the Markdown instructions"),
  origin: z.enum(["created", "installed"]),
  sourceUrl: z.url().max(2048).optional(),
  live: z.boolean().default(true).describe("true = used from now on; false = kept as a draft"),
});
export type SkillInput = z.infer<typeof skillInputSchema>;

export type ParsedSkill = { name: string; description: string; body: string };

/** Front matter `key: value` lines (quotes optional); folded `>` / `|` values joined from the indented lines. */
function frontMatter(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  const lines = block.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(lines[i] ?? "");
    if (!m || !m[1]) continue;
    let value = (m[2] ?? "").trim();
    if (value === ">" || value === "|" || value === ">-" || value === "|-" || value === "") {
      const more: string[] = [];
      while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1] ?? "")) more.push((lines[++i] ?? "").trim());
      value = more.join(value.startsWith("|") ? "\n" : " ");
    }
    out[m[1].toLowerCase()] = value.replace(/^["']|["']$/g, "").trim();
  }
  return out;
}

/** Parses a SKILL.md; returns why it cannot be used otherwise. */
export function parseSkillFile(text: string): { ok: true; skill: ParsedSkill } | { ok: false; reason: string } {
  const t = (text ?? "").replace(/^﻿/, "");
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(t);
  if (!m) return { ok: false, reason: "No front matter: a skill file starts with --- name: … description: … ---." };
  const fm = frontMatter(m[1] ?? "");
  const body = (m[2] ?? "").trim();
  const name = (fm.name ?? "").toLowerCase();
  if (!SKILL_NAME.test(name) || name.length > 64) return { ok: false, reason: `The name "${fm.name ?? ""}" is not lower-case words joined by hyphens.` };
  if (!fm.description || fm.description.length < 10) return { ok: false, reason: "The description is missing or too short." };
  if (fm.description.length > 1024) return { ok: false, reason: "The description is longer than 1,024 characters." };
  if (body.length < 20) return { ok: false, reason: "The instructions are empty." };
  if (body.length > SKILL_MAX_CHARS) return { ok: false, reason: `The instructions are longer than ${SKILL_MAX_CHARS} characters; shorten them.` };
  return { ok: true, skill: { name, description: fm.description, body } };
}

/** A GitHub page link → its raw file; other https links unchanged; anything else refused. */
export function rawSkillUrl(input: string): { ok: true; url: string } | { ok: false; reason: string } {
  let u: URL;
  try {
    u = new URL(input.trim());
  } catch {
    return { ok: false, reason: "Not a web address." };
  }
  if (u.protocol !== "https:") return { ok: false, reason: "Only https addresses." };
  const host = u.hostname.toLowerCase();
  if (host === "localhost" || /^[\d.]+$/.test(host) || host.includes(":") || host.endsWith(".local") || host.endsWith(".internal")) return { ok: false, reason: "Refused address." };
  if (host === "github.com") {
    const g = /^\/([^/]+)\/([^/]+)\/blob\/(.+)$/.exec(u.pathname);
    if (g) return { ok: true, url: `https://raw.githubusercontent.com/${g[1]}/${g[2]}/${g[3]}` };
  }
  return { ok: true, url: u.toString() };
}

/** The skills index the model always sees (names and descriptions only; the text loads with load_skill). */
export function skillsIndex(skills: { name: string; description: string }[]): string {
  if (skills.length === 0) return "No skills are installed yet.";
  return skills.map((s) => `- ${s.name}: ${s.description}`).join("\n");
}
