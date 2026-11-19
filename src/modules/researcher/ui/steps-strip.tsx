"use client";

import { useState } from "react";
import Link from "next/link";
import { kitStyles as k } from "@/shared/kit";
import s from "./researcher.module.css";
import type { ToolOutput } from "../server/tools";

/**
 * What the Researcher did on its own in one stretch of a turn (audit C1): one
 * strip instead of a card per call. The line says what it is doing now, or a
 * summary ("Checked the Inbox · looked up accounts (8) · searched the web (2)");
 * failures and saved pages stay visible; "Show steps" lists each call with what
 * it found (search results as links).
 */
export type ToolStep = { id: string; tool: string; state: string; input: unknown; output?: unknown; errorText?: string };

const WORDS: Record<string, { running: string; done: string }> = {
  search_accounts: { running: "Looking up accounts", done: "looked up accounts" },
  get_account: { running: "Reading the account", done: "read the account" },
  get_review: { running: "Reading the pending suggestions", done: "read the pending suggestions" },
  get_inbox: { running: "Checking the Inbox", done: "checked the Inbox" },
  get_page: { running: "Reading a saved page", done: "read a saved page" },
  get_leads: { running: "Reading the leads", done: "read the leads" },
  get_tenders: { running: "Reading the tenders", done: "read the tenders" },
  get_priority_accounts: { running: "Reading the priority accounts", done: "read the priority accounts" },
  get_events: { running: "Reading the events", done: "read the events" },
  get_waivers: { running: "Reading the waivers", done: "read the waivers" },
  get_run: { running: "Checking the run", done: "checked the run" },
  plan_region: { running: "Planning the countries", done: "planned the countries" },
  web_search: { running: "Searching the web", done: "searched the web" },
  site_search: { running: "Searching the website", done: "searched a website" },
  news_search: { running: "Searching the news", done: "searched the news" },
  tender_search: { running: "Searching the tender register", done: "searched the tender register" },
  open_and_save: { running: "Opening and saving a page", done: "saved pages" },
  read_saved: { running: "Reading the saved text", done: "read saved text" },
  read_page: { running: "Reading the page with AI", done: "read pages with AI" },
  translate_page: { running: "Translating the page", done: "translated pages" },
};
// A tool with no words yet never shows its code name (remediation plan Phase 5 item 6).
const words = (tool: string) => WORDS[tool] ?? { running: "Working", done: "worked" };

const asOutput = (o: unknown): ToolOutput | null => (o && typeof o === "object" && "summary" in o ? (o as ToolOutput) : null);
const isRunning = (s: ToolStep) => s.state === "input-streaming" || s.state === "input-available";
const isFailed = (s: ToolStep) => s.state === "output-error" || asOutput(s.output)?.ok === false;

/** The input in a few words: the query, the address, the countries. */
function inputLine(input: unknown): string {
  if (!input || typeof input !== "object") return "";
  const i = input as Record<string, unknown>;
  const pick = i.query ?? i.url ?? i.region ?? i.domain ?? (Array.isArray(i.countries) ? i.countries.join(", ") : undefined) ?? i.words;
  const cc = typeof i.country === "string" ? i.country : "";
  return [typeof pick === "string" ? pick : "", cc].filter(Boolean).join(", ");
}

/** "- Title https://… \n  snippet" lines from the search tools → rows. */
function searchRows(summary: string): { title: string; url: string; snippet: string | null }[] {
  const rows: { title: string; url: string; snippet: string | null }[] = [];
  for (const line of summary.split("\n")) {
    const m = /^- (.*?)\s+(https?:\/\/\S+)\s*$/.exec(line);
    if (m) rows.push({ title: m[1] ?? m[2] ?? "", url: m[2] ?? "", snippet: null });
    else if (/^\s{2,}\S/.test(line) && rows.length) {
      const last = rows[rows.length - 1];
      if (last) last.snippet = line.trim();
    }
  }
  return rows;
}
const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

function StepDetail({ step }: { step: ToolStep }) {
  const out = asOutput(step.output);
  const summary = out?.summary ?? step.errorText ?? "";
  const rows = ["web_search", "site_search", "news_search", "tender_search"].includes(step.tool) ? searchRows(summary) : [];
  const failed = isFailed(step);
  return (
    <div className={s.indent}>
      <span className={failed ? k.errorText : k.small}>
        {[isRunning(step) ? `${words(step.tool).running}…` : words(step.tool).done.replace(/^./, (c) => c.toUpperCase()), inputLine(step.input)].filter(Boolean).join(": ")}
      </span>
      {rows.length > 0 ? (
        <div className={k.stack} style={{ gap: "var(--s2)", paddingTop: "var(--s1)" }}>
          {rows.slice(0, 10).map((r) => (
            <div key={r.url} className={k.stack} style={{ gap: 0, minWidth: 0 }}>
              <a href={r.url} target="_blank" rel="noreferrer noopener" className={k.small}>
                {r.title.length > 90 ? `${r.title.slice(0, 87)}…` : r.title}
              </a>
              <span className={k.small}>{[host(r.url), r.snippet && (r.snippet.length > 140 ? `${r.snippet.slice(0, 137)}…` : r.snippet)].filter(Boolean).join(", ")}</span>
            </div>
          ))}
        </div>
      ) : summary ? (
        <span className={failed ? k.errorText : k.small}>{(summary.split("\n")[0] ?? "").slice(0, 240)}</span>
      ) : null}
    </div>
  );
}

export function StepsStrip({ steps }: { steps: ToolStep[] }) {
  const [open, setOpen] = useState(false);
  const running = steps.find(isRunning);
  const failed = steps.filter(isFailed);
  const counts = new Map<string, number>();
  for (const st of steps) counts.set(st.tool, (counts.get(st.tool) ?? 0) + 1);
  const summary = [...counts.entries()].map(([tool, n]) => `${words(tool).done}${n > 1 ? ` (${n})` : ""}`).join(", ");
  const line = running ? `${words(running.tool).running}…${inputLine(running.input) ? ` ${inputLine(running.input)}` : ""}` : summary.replace(/^./, (c) => c.toUpperCase());
  const saved = steps
    .filter((st) => st.tool === "open_and_save" && !isFailed(st))
    .flatMap((st) => asOutput(st.output)?.links ?? [])
    .filter((l) => l.href.startsWith("/pages/"));
  const links = [...new Map(steps.flatMap((st) => asOutput(st.output)?.links ?? []).filter((l) => !l.href.startsWith("/pages/")).map((l) => [l.href, l])).values()].slice(0, 3);
  const cut = (label: string) => (label.length > 50 ? `${label.slice(0, 47)}…` : label);

  return (
    <div className={s.strip}>
      {/* Claude-style tool line (owner, 18 Nov 2026): the whole line is the toggle, a chevron shows it opens. */}
      <button
        type="button"
        className={s.stripHead}
        aria-expanded={open}
        aria-label={`${line}. ${open ? "Hide steps" : `Show steps (${steps.length})`}`}
        onClick={() => setOpen((v) => !v)}
      >
        {running ? <span className={s.dot} data-state="running" aria-hidden="true" /> : null}
        <span className={s.stripLine} data-failed={failed.length ? "yes" : undefined}>
          {line}
          {!running ? <span className={s.stripCount}>{` ${steps.length} ${steps.length === 1 ? "step" : "steps"}`}</span> : null}
        </span>
        <span className={s.chevron} data-open={open ? "yes" : undefined} aria-hidden="true" />
      </button>
      {!open && failed.map((st) => <StepDetail key={st.id} step={st} />)}
      {saved.length > 0 ? (
        <p className={k.small} style={{ margin: 0 }}>
          {"Saved: "}
          {saved.slice(0, 4).map((l, i) => (
            <span key={l.href}>
              {i > 0 ? ", " : ""}
              <Link href={l.href}>{cut(l.label)}</Link>
            </span>
          ))}
          {saved.length > 4 ? ` +${saved.length - 4}` : ""}
        </p>
      ) : null}
      {open ? (
        <div className={s.stripSteps}>
          {steps.map((st) => (
            <StepDetail key={st.id} step={st} />
          ))}
        </div>
      ) : null}
      {!running && links.length > 0 ? (
        <p className={k.small} style={{ margin: 0 }}>
          {links.map((l, i) => (
            <span key={l.href}>
              {i > 0 ? ", " : ""}
              <Link href={l.href}>{cut(l.label)}</Link>
            </span>
          ))}
        </p>
      ) : null}
    </div>
  );
}
