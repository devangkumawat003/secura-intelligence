/**
 * Text for the search index (owner decision 22, S-local-50). Pure; table-tested.
 *
 * - `chunkText` cuts a saved page into overlapping windows, breaking at a paragraph or sentence end when one is near,
 *   so a quote is rarely split across chunks.
 * - The `*Text` builders turn a structured row into one short, labelled text. Labels are the app's own words, so a
 *   person searching "DJI dock Antwerp" finds the fact, its quote and its account.
 */

/**
 * Text Postgres will store: no NUL characters (jsonb and text refuse `\u0000`; a saved PDF had one, 13 Nov 2026), no
 * unpaired surrogate halves, no other control characters except tab and newline.
 */
export function cleanText(s: string): string {
  return s
    .replace(/\u0000/g, "")
    .replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "")
     
    .replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, " ");
}

const collapse = (s: string) => s.replace(/[ \t\f\v]+/g, " ").replace(/\s*\n\s*\n\s*/g, "\n\n").replace(/[ \t]*\n[ \t]*/g, "\n").trim();

export function chunkText(text: string, size = 3200, overlap = 400): string[] {
  const t = collapse(cleanText(text ?? ""));
  if (!t) return [];
  if (t.length <= size) return [t];
  const lap = Math.max(0, Math.min(overlap, Math.floor(size / 2)));
  const out: string[] = [];
  let start = 0;
  while (start < t.length) {
    let end = Math.min(t.length, start + size);
    if (end < t.length) {
      // Prefer a paragraph end, then a sentence end, in the last quarter of the window.
      const window = t.slice(start, end);
      const floor = Math.floor(size * 0.75);
      const para = window.lastIndexOf("\n\n");
      const sentence = Math.max(window.lastIndexOf(". "), window.lastIndexOf("! "), window.lastIndexOf("? "), window.lastIndexOf("\n"));
      const cut = para >= floor ? para : sentence >= floor ? sentence + 1 : -1;
      if (cut > 0) end = start + cut;
    }
    const piece = t.slice(start, end).trim();
    if (piece) out.push(piece);
    if (end >= t.length) break;
    // Overlap with the previous window, but always move forward.
    start = Math.max(start + 1, end - lap);
  }
  return out;
}

const line = (label: string, value: unknown): string | null => {
  if (value === null || value === undefined) return null;
  const v = Array.isArray(value) ? value.filter((x) => x !== null && x !== undefined && String(x).trim()).join(", ") : String(value).trim();
  return v ? `${label}: ${v}` : null;
};
const lines = (...ls: (string | null)[]) => ls.filter((l): l is string => !!l).join("\n");

/** A JSON claim value as short "key: value" text (no braces, no quotes). */
export function valueText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value !== "object") return String(value);
  if (Array.isArray(value)) return value.map(valueText).filter(Boolean).join(", ");
  return Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== null && v !== undefined && v !== "")
    .map(([k, v]) => `${k.replace(/_/g, " ")}: ${valueText(v)}`)
    .join("; ");
}

export type Built = { title: string; text: string };

export function accountText(a: {
  name: string;
  nativeName?: string | null;
  aliases?: string[];
  country?: string | null;
  region?: string | null;
  domain?: string | null;
  agencyType?: string | null;
  sizeBand?: string | null;
  tier?: number | null;
  researchStatus?: string | null;
}): Built {
  return {
    title: a.name,
    text: lines(
      line("Account", a.name),
      line("Native name", a.nativeName && a.nativeName !== a.name ? a.nativeName : null),
      line("Also known as", (a.aliases ?? []).filter((x) => x !== a.name && x !== a.nativeName)),
      line("Country", a.country),
      line("Region", a.region),
      line("Agency type", a.agencyType?.replace(/_/g, " ")),
      line("Size", a.sizeBand),
      line("Tier", a.tier ? `Tier ${a.tier}` : null),
      line("Research status", a.researchStatus?.replace(/_/g, " ")),
      line("Website", a.domain),
    ),
  };
}

export function claimText(c: {
  claimType: string;
  value: unknown;
  stage?: string | null;
  eventDate?: string | null;
  confidence?: string | null;
  accountName?: string | null;
  personName?: string | null;
  quotes?: string[];
}): Built {
  const type = c.claimType.replace(/[._]/g, " ");
  return {
    title: `${type}${c.accountName ? ` · ${c.accountName}` : ""}`,
    text: lines(
      line("Fact", type),
      line("Account", c.accountName),
      line("Person", c.personName),
      line("Value", valueText(c.value)),
      line("Stage", c.stage),
      line("Date", c.eventDate),
      line("Evidence", c.confidence?.replace(/_/g, " ")),
      ...(c.quotes ?? []).slice(0, 5).map((q) => `Quote: "${q.trim()}"`),
    ),
  };
}

export function personText(p: { name: string; nativeName?: string | null; country?: string | null; roles: { title?: string | null; titleNative?: string | null; unit?: string | null; accountName?: string | null; current: boolean }[] }): Built {
  return {
    title: p.name,
    text: lines(
      line("Contact", p.name),
      line("Native name", p.nativeName && p.nativeName !== p.name ? p.nativeName : null),
      line("Country", p.country),
      ...p.roles.slice(0, 8).map((r) => line(r.current ? "Role" : "Former role", [r.title, r.titleNative, r.unit, r.accountName ? `at ${r.accountName}` : null].filter(Boolean).join(", "))),
    ),
  };
}

export function eventText(e: { seriesName: string; label?: string | null; year?: number | null; city?: string | null; country?: string | null; startDate?: string | null; endDate?: string | null; status?: string | null; eventType?: string | null; url?: string | null }): Built {
  const title = [e.seriesName, e.label ?? e.year].filter(Boolean).join(" ");
  return {
    title,
    text: lines(
      line("Event", title),
      line("Type", e.eventType?.replace(/_/g, " ")),
      line("Place", [e.city, e.country].filter(Boolean).join(", ")),
      line("Dates", [e.startDate, e.endDate].filter(Boolean).join(" to ")),
      line("Status", e.status),
      line("Website", e.url),
    ),
  };
}

export function tenderText(r: {
  kind: string;
  register: string;
  reference?: string | null;
  title?: string | null;
  partyName?: string | null;
  country?: string | null;
  lifecycle?: string | null;
  publishedOn?: string | null;
  deadlineAt?: string | null;
  awardedOn?: string | null;
  amount?: number | null;
  currency?: string | null;
  suppliers?: string[] | null;
  dockWords?: unknown;
}): Built {
  const what = r.kind === "waiver" ? "Waiver" : "Tender";
  return {
    title: r.title ?? `${what} ${r.reference ?? ""}`.trim(),
    text: lines(
      line(what, r.title),
      line("Register", r.register.toUpperCase()),
      line("Reference", r.reference),
      line("Buyer", r.partyName),
      line("Country", r.country),
      line("Stage", r.lifecycle?.replace(/_/g, " ")),
      line("Published", r.publishedOn),
      line("Deadline", r.deadlineAt?.slice(0, 10)),
      line("Awarded", r.awardedOn),
      line("Value", r.amount !== null && r.amount !== undefined ? `${r.amount} ${r.currency ?? ""}`.trim() : null),
      line("Awarded supplier", r.suppliers ?? []),
      line("Technologies mentioned", valueText(r.dockWords)),
    ),
  };
}

export function countryFactText(f: { country: string; section: string; label: string; fact: string; meansForUs?: string | null; whoDecides?: string | null; quote?: string | null; status: string }): Built {
  return {
    title: `${f.country} · ${f.label}`,
    text: lines(
      line("Country", f.country),
      line("Topic", f.section.replace(/_/g, " ")),
      line(f.label, f.fact),
      line("What it means for us", f.meansForUs),
      line("Who decides", f.whoDecides),
      f.quote ? `Quote: "${f.quote.trim()}"` : null,
      f.status === "proposed" ? "Pending review" : null,
    ),
  };
}

export function suggestionText(s: { question: string; field?: string | null; value: unknown; words: string; wordsEn?: string | null; accountName?: string | null; personName?: string | null }): Built {
  return {
    title: `AI suggestion · ${s.question}${s.accountName ? ` · ${s.accountName}` : ""}`,
    text: lines(
      "AI suggestion, Pending review (not proof)",
      line("Account", s.accountName),
      line("Contact", s.personName),
      line("Question", s.question),
      line("Field", s.field?.replace(/_/g, " ")),
      line("Value", valueText(s.value)),
      `Quote: "${s.words.trim()}"`,
      s.wordsEn && s.wordsEn !== s.words ? `In English: "${s.wordsEn.trim()}"` : null,
    ),
  };
}
