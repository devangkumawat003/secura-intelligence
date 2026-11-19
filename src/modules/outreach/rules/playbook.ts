import { z } from "zod";

/**
 * Outreach playbook steps (S-local-39): a reusable email sequence. Emails are
 * written by marketing; the app never writes or sends them on its own.
 * Variables are stored as `{{key}}` tokens in subject and body and shown on
 * screen as chips with plain names (never braces).
 */

export const VARIABLES = [
  { key: "first_name", label: "First name" },
  { key: "last_name", label: "Last name" },
  { key: "account", label: "Account" },
  { key: "opening_line", label: "Opening line" },
  { key: "why_now", label: "Trigger event" }, // trigger-event selling
] as const;
export type VariableKey = (typeof VARIABLES)[number]["key"];
const VARIABLE_KEYS = new Set<string>(VARIABLES.map((v) => v.key));
export const variableLabel = (key: string): string => VARIABLES.find((v) => v.key === key)?.label ?? key;

export const emailStepSchema = z.object({
  kind: z.literal("email"),
  subject: z.string().max(300).default(""),
  body: z.string().max(20_000).default(""),
  attachments: z.array(z.uuid()).max(10).default([]),
});
export const waitStepSchema = z.object({
  kind: z.literal("wait"),
  days: z.number().int().min(1).max(60),
});
export const stepSchema = z.discriminatedUnion("kind", [emailStepSchema, waitStepSchema]);
export const stepsSchema = z.array(stepSchema).max(30);
export type EmailStep = z.infer<typeof emailStepSchema>;
export type WaitStep = z.infer<typeof waitStepSchema>;
export type PlaybookStep = z.infer<typeof stepSchema>;

/** Parse stored steps; anything malformed is dropped (never throws on screen). */
export function parseSteps(raw: unknown): PlaybookStep[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((s) => {
    const r = stepSchema.safeParse(s);
    return r.success ? [r.data] : [];
  });
}

export type ScheduledEmail = { index: number; step: EmailStep; day: number };

/** Day of each email: the first email is Day 1; each wait pushes the next email by its days. */
export function emailDays(steps: PlaybookStep[]): ScheduledEmail[] {
  let day = 1;
  const out: ScheduledEmail[] = [];
  steps.forEach((s, index) => {
    if (s.kind === "wait") day += s.days;
    else out.push({ index, step: s, day });
  });
  return out;
}

export type SequenceSummary = { emails: number; days: number };
export function summarize(steps: PlaybookStep[]): SequenceSummary {
  const emails = emailDays(steps);
  const last = emails.at(-1);
  return { emails: emails.length, days: last ? last.day - 1 : 0 };
}

/** "3 emails over 7 days", "1 email", or "Talking points only" (V7_Playbooks). */
export function summaryText(steps: PlaybookStep[]): string {
  const { emails, days } = summarize(steps);
  if (emails === 0) return "Talking points only";
  const e = `${emails} ${emails === 1 ? "email" : "emails"}`;
  return days > 0 ? `${e} over ${days} ${days === 1 ? "day" : "days"}` : e;
}

export type Segment = { kind: "text"; text: string } | { kind: "variable"; key: string };
const TOKEN = /\{\{\s*([a-z_]+)\s*\}\}/g;

/** Split text into plain text and variable segments (unknown tokens stay text). */
export function segments(text: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    const key = m[1] ?? "";
    if (!VARIABLE_KEYS.has(key)) continue;
    const at = m.index ?? 0;
    if (at > last) out.push({ kind: "text", text: text.slice(last, at) });
    out.push({ kind: "variable", key });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ kind: "text", text: text.slice(last) });
  return out;
}

export const token = (key: string) => `{{${key}}}`;

/** Every variable used across the steps (stored with the version). */
export function variablesUsed(steps: PlaybookStep[]): string[] {
  const used = new Set<string>();
  for (const s of steps) {
    if (s.kind !== "email") continue;
    for (const seg of [...segments(s.subject), ...segments(s.body)]) if (seg.kind === "variable") used.add(seg.key);
  }
  return VARIABLES.map((v) => v.key).filter((k) => used.has(k));
}

/** Resource ids attached anywhere in the steps. */
export function attachmentsUsed(steps: PlaybookStep[]): string[] {
  return [...new Set(steps.flatMap((s) => (s.kind === "email" ? s.attachments : [])))];
}

/** Fill variables for one contact; a missing value stays a variable segment (shown as "Not written yet"). */
export function fill(text: string, values: Partial<Record<string, string | null>>): Segment[] {
  return segments(text).map((seg) => {
    if (seg.kind !== "variable") return seg;
    const v = values[seg.key];
    return v ? { kind: "text", text: v } : seg;
  });
}
