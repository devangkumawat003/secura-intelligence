import { z } from "zod";

/**
 * FlytForce calls, meetings and deal notes as sources (owner decisions 19 Nov 2026, S-local-82; Primary since S-local-85:
 * one record is enough to make a fact Verified). Pure, no I/O.
 *
 * What FlytForce returns (discovery, 19 Nov 2026):
 *  - `get_account_meetings {company_id, limit}` → `{ id, subject, content, direction, interaction_type, occurred_at,
 *    deal_id, source }`. interaction_type `meeting` (source `circleback`: meeting notes written from the call),
 *    `note` (source `cbn-signal`: "[Signal] …" call summaries; source `mcp`: notes added by hand), `call`.
 *  - `list_notes {deal_id, limit}` → `{ type, id, deal_id, content, created_at, subject?, deal_name?, user_id? }`.
 *    type `deal_note` (the deal's notes field; id = deal id), `deal_comment`, `interaction_meeting` (mostly the same
 *    ids as the meetings), `interaction_email` (**never saved**).
 *
 * Rules:
 *  - **Emails never**: a row whose type, interaction type or source names an e-mail is dropped, and
 *    `get_account_emails` is never called.
 *  - Machine-made notes are not sources: "Auto-created from …" deal notes (inbound-lead forms, Dock Radar / Lemlist
 *    reply backfills) are dropped, so our own earlier findings never come back as proof.
 *  - A "[Signal]" call summary is dropped when the call it summarises is saved (a meeting of the same company within a
 *    day): one call is one source, never two.
 *  - The saved text is the record's words only: e-mail addresses, phone numbers, web links (meeting links carry
 *    tokens) and attendee / dial-in lines are removed (`scrubContactDetails`). CRM status, deal stage, suppression and
 *    warm-path data are never part of the text.
 */

export const CRM_RECORD_KINDS = ["call", "note"] as const;
export type CrmRecordKind = (typeof CRM_RECORD_KINDS)[number];

/** `source_item.capture_kind` of each record kind. */
export const CAPTURE_KIND_OF = { call: "crm_call", note: "crm_note" } as const satisfies Record<CrmRecordKind, string>;

/** The record types we save (normalised); the DB refuses any type with "email" in it. */
export const CRM_RECORD_TYPES = ["call_transcript", "meeting_note", "call", "call_summary", "note", "deal_note", "deal_comment"] as const;
export type CrmRecordType = (typeof CRM_RECORD_TYPES)[number];

export type CrmRecord = {
  kind: CrmRecordKind;
  type: CrmRecordType;
  id: string;
  dealId: string | null;
  /** ISO timestamp: when the meeting / call happened, else when the note was written. */
  at: string | null;
  title: string | null;
  /** The record's words, already scrubbed. */
  body: string;
};

/** `secura://crm-call/<id>` | `secura://crm-note/<id>` (the DB checks the same shape). */
export function crmRecordAddress(kind: CrmRecordKind, id: string): string {
  return `secura://crm-${kind}/${id}`;
}

export const RECORD_ID_PATTERN = /^[A-Za-z0-9_:.-]{1,128}$/;

// ---- Scrubbing ----------------------------------------------------------------------------------------------------

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const MAILTO = /<\s*mailto:[^>]*>/gi;
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"')\]]+/gi;
/**
 * Phone numbers: an optional + or 00, then 7–15 digits with spaces, dots, dashes, slashes or brackets between them.
 * Dates (2026-11-19, 19.11.2026), money with thousands separators (1,200,000) and short counts are left alone.
 */
const PHONE_CANDIDATE = /(?<![\w.,])(?:\+|00)?\(?\d[\d \t().\/-]{5,}\d(?![\w])/g;
const DATE_LIKE = /^\d{1,4}[./-]\d{1,2}[./-]\d{1,4}$/;
const THOUSANDS = /^\d{1,3}(?:[., ]\d{3})+$/;
/** A year range (2026-2027) or a reference that starts with a year (2026/123, 2026-00042): not a phone number. */
const YEAR_LED = /^(?:19|20)\d{2}\s*[\/–-]/;
/** Lines that only carry attendee, organiser or dial-in details. */
const CONTACT_LINE =
  /^\s*(?:attendees?|participants?|guests?|invitees?|organi[sz]er|organi[sz]ed by|required|optional|cc|bcc|to|from|reply[- ]to|join by phone|more phone numbers|dial[- ]in|phone|tel|mobile|cell|pin|passcode|meeting id|conference id|join with google meet|join zoom meeting|join microsoft teams meeting|view all guest info|contact)\b\s*[:\-–]?.*$/i;
/** A heading that starts a list of people (names and addresses), skipped up to the next blank line. */
const LIST_HEAD = /^\s*(?:attendees?|participants?|guests?|invitees?|required|optional)\b\s*:?\s*$/i;
const INVITE_FOOTER = /^\s*(?:invitation from google calendar|you are receiving this|forwarding this invitation|to stop receiving|learn more about|reply for |~~\/\/~~)/i;

function isPhone(m: string): boolean {
  const t = m.trim();
  const digits = t.replace(/\D/g, "");
  return digits.length >= 7 && digits.length <= 15 && !DATE_LIKE.test(t) && !THOUSANDS.test(t) && !YEAR_LED.test(t);
}

/**
 * The record's words without contact details: e-mail addresses, phone numbers, web links and attendee / dial-in lines
 * are removed, and Markdown bold markers dropped. Speaker names and job titles stay (job roles are in scope, owner
 * 19 Nov 2026).
 */
export function scrubContactDetails(text: string): string {
  const out: string[] = [];
  let inList = false;
  for (const raw of text.replace(/\r\n?/g, "\n").split("\n")) {
    if (INVITE_FOOTER.test(raw)) continue;
    if (CONTACT_LINE.test(raw)) {
      inList = LIST_HEAD.test(raw);
      continue;
    }
    if (inList) {
      if (raw.trim() === "") inList = false;
      continue;
    }
    const line = raw
      .replace(MAILTO, "")
      .replace(URL_RE, "[link removed]")
      .replace(EMAIL, "[email removed]")
      .replace(/<\s*\[email removed\]\s*>/g, "[email removed]")
      .replace(PHONE_CANDIDATE, (m) => (isPhone(m) ? "[phone removed]" : m))
      // Markdown emphasis (Circleback writes "has **2** DJI Dock stations"): plain words, so a quote reads as the sentence.
      .replace(/\*\*([^*\n]+)\*\*/g, "$1")
      .replace(/__([^_\n]+)__/g, "$1");
    out.push(line.replace(/[ \t]+$/g, ""));
  }
  return out.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** True when the text still holds an e-mail address or a phone number (a last guard before saving). */
export function hasContactDetails(text: string): boolean {
  if (new RegExp(EMAIL.source).test(text)) return true;
  for (const m of text.matchAll(PHONE_CANDIDATE)) if (isPhone(m[0])) return true;
  return false;
}

// ---- Mapping ------------------------------------------------------------------------------------------------------

const str = z.preprocess((v) => (typeof v === "number" ? String(v) : v), z.string().trim().min(1)).nullish();
const rawRecordSchema = z
  .object({
    id: str,
    type: str,
    interaction_type: str,
    source: str,
    deal_id: str,
    subject: str,
    content: str,
    occurred_at: str,
    created_at: str,
  })
  .passthrough();
type RawRecord = z.infer<typeof rawRecordSchema>;

const EMAIL_WORD = /e-?mail|gmail|outlook|inbox/i;
/** Machine-made notes: our own forms and backfills, never someone's words about the agency. */
const MACHINE_MADE = /^\s*auto-created from\b/i;

/** A row whose type, interaction type or source names an e-mail is never saved. */
export function isEmailRecord(raw: { type?: string | null; interaction_type?: string | null; source?: string | null }): boolean {
  return [raw.type, raw.interaction_type, raw.source].some((v) => EMAIL_WORD.test(v ?? ""));
}

const isoOrNull = (v: string | null | undefined): string | null => {
  if (!v) return null;
  const t = Date.parse(v);
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
};

/** Kind and type of a row; null = not saved (an email, or a type we do not know). */
export function recordKindAndType(raw: { type?: string | null; interaction_type?: string | null; source?: string | null }, from: "meetings" | "notes"): { kind: CrmRecordKind; type: CrmRecordType } | null {
  if (isEmailRecord(raw)) return null;
  const it = (raw.interaction_type ?? (raw.type?.startsWith("interaction_") ? raw.type.slice("interaction_".length) : null) ?? "").toLowerCase();
  const source = (raw.source ?? "").toLowerCase();
  if (from === "notes" && raw.type === "deal_note") return { kind: "note", type: "deal_note" };
  if (from === "notes" && raw.type === "deal_comment") return { kind: "note", type: "deal_comment" };
  if (/transcript/.test(it) || /transcript/.test(source)) return { kind: "call", type: "call_transcript" };
  if (it === "meeting") return { kind: "call", type: "meeting_note" };
  if (it === "call") return { kind: "call", type: "call" };
  if (it === "note") return source === "cbn-signal" ? { kind: "note", type: "call_summary" } : { kind: "note", type: "note" };
  return null;
}

/** One `get_account_meetings` or `list_notes` row → a record, or null (no id, an email, machine-made, no words). */
export function recordFromFlytForce(input: unknown, from: "meetings" | "notes"): CrmRecord | null {
  const parsed = rawRecordSchema.safeParse(input);
  if (!parsed.success) return null;
  const raw: RawRecord = parsed.data;
  if (!raw.id || !RECORD_ID_PATTERN.test(raw.id)) return null;
  const kt = recordKindAndType(raw, from);
  if (!kt) return null;
  const content = raw.content ?? "";
  if (MACHINE_MADE.test(content)) return null;
  const body = scrubContactDetails(content);
  if (body.replace(/\W/g, "").length < 3) return null;
  const title = raw.subject ? scrubContactDetails(raw.subject).slice(0, 200) || null : null;
  return { ...kt, id: raw.id, dealId: raw.deal_id ?? null, at: isoOrNull(raw.occurred_at ?? raw.created_at), title, body };
}

const DAY_MS = 86_400_000;

/**
 * One list per company: ids seen twice (a meeting also listed as a deal's interaction) are kept once, the meetings
 * row first; a call summary within a day of a saved meeting or call of the same company is dropped.
 */
export function companyRecords(meetings: CrmRecord[], notes: CrmRecord[]): { records: CrmRecord[]; dropped: { id: string; reason: string }[] } {
  const seen = new Set<string>();
  const all: CrmRecord[] = [];
  for (const r of [...meetings, ...notes]) {
    if (seen.has(r.id)) continue;
    seen.add(r.id);
    all.push(r);
  }
  const calls = all.filter((r) => r.kind === "call" && r.at).map((r) => Date.parse(r.at as string));
  const dropped: { id: string; reason: string }[] = [];
  const records = all.filter((r) => {
    if (r.type !== "call_summary" || !r.at) return true;
    const t = Date.parse(r.at);
    if (calls.some((c) => Math.abs(c - t) <= DAY_MS)) {
      dropped.push({ id: r.id, reason: "summary of a call that is saved" });
      return false;
    }
    return true;
  });
  return { records, dropped };
}

/**
 * Words on screen, from the standard CRM activity words (Salesforce Activity "Call", HubSpot "Call", "Meeting",
 * "Note"; "Call transcript" and "Meeting notes" as Gong / HubSpot call recording and Circleback name them).
 */
export const CRM_RECORD_TYPE_WORDS = {
  call_transcript: "Call transcript",
  meeting_note: "Meeting notes",
  call: "Call",
  call_summary: "Meeting notes",
  note: "Note",
  deal_note: "Note",
  deal_comment: "Note",
} as const satisfies Record<CrmRecordType, string>;

/** The saved text: a short heading (type and day, the account, the subject), then the record's words. */
export function crmRecordText(r: CrmRecord, accountName: string): string {
  const day = r.at ? r.at.slice(0, 10) : null;
  const head = [`${CRM_RECORD_TYPE_WORDS[r.type]}${day ? ` · ${day}` : ""}`, `Account: ${accountName}`, r.title ? `Subject: ${r.title}` : null].filter((l): l is string => !!l);
  return `${head.join("\n")}\n\n${r.body}`;
}

/** The item's title: the record's own subject, else its type and day. */
export function crmRecordTitle(r: CrmRecord): string {
  return r.title ?? `${CRM_RECORD_TYPE_WORDS[r.type]}${r.at ? ` · ${r.at.slice(0, 10)}` : ""}`;
}

/**
 * The sync's cursor (the start of the last successful run): a deal's notes are fetched again only when the deal had
 * activity since then (or has no activity date), so a daily run reads only what changed. The first run (no cursor)
 * reads every deal.
 */
export function dealNeedsFetch(deal: { lastActivityAt: string | null; createdAt: string | null }, cursor: string | null): boolean {
  if (!cursor) return true;
  const at = deal.lastActivityAt ?? deal.createdAt;
  return !at || at >= cursor;
}

/**
 * A record is written only when its words are new: a record id we saved with the same text hash is skipped, so a
 * re-run writes nothing. An edited record (same id, new words) is saved and becomes a new version (the DB).
 */
export function recordNeedsSave(id: string, hash: string, savedHashes: ReadonlyMap<string, ReadonlySet<string>>): boolean {
  return !savedHashes.get(id)?.has(hash);
}
