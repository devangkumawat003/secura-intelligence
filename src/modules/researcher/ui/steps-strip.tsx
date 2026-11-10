"use client";

import { useState } from "react";
import { AlertCircleIcon, Box, Button, CheckCircleIcon, ChevronDownIcon, ChevronUpIcon, Link, Spinner, Text } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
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
const words = (tool: string) => WORDS[tool] ?? { running: tool.replace(/_/g, " "), done: tool.replace(/_/g, " ") };

const asOutput = (o: unknown): ToolOutput | null => (o && typeof o === "object" && "summary" in o ? (o as ToolOutput) : null);
const isRunning = (s: ToolStep) => s.state === "input-streaming" || s.state === "input-available";
const isFailed = (s: ToolStep) => s.state === "output-error" || asOutput(s.output)?.ok === false;

/** The input in a few words: the query, the address, the countries. */
function inputLine(input: unknown): string {
  if (!input || typeof input !== "object") return "";
  const i = input as Record<string, unknown>;
  const pick = i.query ?? i.url ?? i.region ?? i.domain ?? (Array.isArray(i.countries) ? i.countries.join(", ") : undefined) ?? i.words;
  const cc = typeof i.country === "string" ? i.country : "";
  return [typeof pick === "string" ? pick : "", cc].filter(Boolean).join(" · ");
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
  return (
    <Box display="flex" flexDirection="column" gap="spacing.1" paddingLeft="spacing.6" minWidth="0px">
      <Text size="small" color={isFailed(step) ? "feedback.text.negative.intense" : "surface.text.gray.subtle"}>
        {[isRunning(step) ? `${words(step.tool).running}…` : words(step.tool).done.replace(/^./, (c) => c.toUpperCase()), inputLine(step.input)].filter(Boolean).join(" · ")}
      </Text>
      {rows.length > 0 ? (
        <Box as="section" display="flex" flexDirection="column" gap="spacing.2" paddingTop="spacing.1">
          {rows.slice(0, 10).map((r) => (
            <Box key={r.url} display="flex" flexDirection="column" minWidth="0px">
              <Link href={r.url} target="_blank" rel="noreferrer noopener" size="small" icon={ACTION_ICONS.external} iconPosition="right">
                {r.title.length > 90 ? `${r.title.slice(0, 87)}…` : r.title}
              </Link>
              <Text size="xsmall" color="surface.text.gray.muted">
                {[host(r.url), r.snippet && (r.snippet.length > 140 ? `${r.snippet.slice(0, 137)}…` : r.snippet)].filter(Boolean).join(" · ")}
              </Text>
            </Box>
          ))}
        </Box>
      ) : (
        summary && (
          <Text size="small" color={isFailed(step) ? "feedback.text.negative.intense" : "surface.text.gray.muted"}>
            {(summary.split("\n")[0] ?? "").slice(0, 240)}
          </Text>
        )
      )}
    </Box>
  );
}

export function StepsStrip({ steps }: { steps: ToolStep[] }) {
  const [open, setOpen] = useState(false);
  const running = steps.find(isRunning);
  const failed = steps.filter(isFailed);
  const counts = new Map<string, number>();
  for (const s of steps) counts.set(s.tool, (counts.get(s.tool) ?? 0) + 1);
  const summary = [...counts.entries()].map(([tool, n]) => `${words(tool).done}${n > 1 ? ` (${n})` : ""}`).join(" · ");
  const line = running ? `${words(running.tool).running}…${inputLine(running.input) ? ` ${inputLine(running.input)}` : ""}` : summary.replace(/^./, (c) => c.toUpperCase());
  const saved = steps
    .filter((s) => s.tool === "open_and_save" && !isFailed(s))
    .flatMap((s) => asOutput(s.output)?.links ?? [])
    .filter((l) => l.href.startsWith("/pages/"));
  const links = [...new Map(steps.flatMap((s) => asOutput(s.output)?.links ?? []).filter((l) => !l.href.startsWith("/pages/")).map((l) => [l.href, l])).values()].slice(0, 3);

  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" paddingY="spacing.3" paddingX="spacing.4" borderRadius="medium" backgroundColor="surface.background.gray.moderate" minWidth="0px">
      <Box display="flex" alignItems="center" gap="spacing.3" minWidth="0px">
        <Box aria-hidden display="flex" flexShrink={0}>
          {running ? <Spinner size="medium" accessibilityLabel="Working" /> : failed.length ? <AlertCircleIcon size="medium" color="feedback.icon.notice.intense" /> : <CheckCircleIcon size="medium" color="surface.icon.gray.muted" />}
        </Box>
        <Box flex="1" minWidth="0px">
          <Text size="small" color="surface.text.gray.subtle">
            {line}
          </Text>
        </Box>
        <Button size="small" variant="tertiary" icon={open ? ChevronUpIcon : ChevronDownIcon} iconPosition="right" onClick={() => setOpen((v) => !v)}>
          {open ? "Hide steps" : `Show steps (${steps.length})`}
        </Button>
      </Box>
      {!open && failed.map((s) => <StepDetail key={s.id} step={s} />)}
      {saved.length > 0 && (
        <Box display="flex" gap="spacing.3" flexWrap="wrap" alignItems="center" paddingLeft="spacing.7" minWidth="0px">
          <Text size="small" color="surface.text.gray.muted">
            Saved:
          </Text>
          {saved.slice(0, 4).map((l) => (
            <AppLink key={l.href} href={l.href} size="small">
              {l.label.length > 50 ? `${l.label.slice(0, 47)}…` : l.label}
            </AppLink>
          ))}
          {saved.length > 4 && <Text size="small" color="surface.text.gray.muted">{`+${saved.length - 4}`}</Text>}
        </Box>
      )}
      {open && (
        <Box display="flex" flexDirection="column" gap="spacing.3" paddingTop="spacing.1">
          {steps.map((s) => (
            <StepDetail key={s.id} step={s} />
          ))}
        </Box>
      )}
      {!running && links.length > 0 && (
        <Box display="flex" gap="spacing.4" flexWrap="wrap" paddingLeft="spacing.7">
          {links.map((l) => (
            <AppLink key={l.href} href={l.href} size="small">
              {l.label.length > 50 ? `${l.label.slice(0, 47)}…` : l.label}
            </AppLink>
          ))}
        </Box>
      )}
    </Box>
  );
}
