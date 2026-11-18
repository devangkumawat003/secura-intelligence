"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Banner, Breadcrumb, Button, PageHeader, Small, Stack, kitStyles as k } from "@/shared/kit";
import { ANSWER_FILE_MAX_BYTES } from "@/modules/extraction";
import { Card } from "@/shared/ui/card";
import { SETTINGS_WORDS } from "@/shared/ui/words";
import { importResearchAction } from "../server/research-actions";
import type { ResearchImportResult, ResearchSetResult, ResearchSetStatus } from "../server/research-types";

/** `/imports/research` header. */
export function ResearchImportHeader() {
  return (
    <>
      <Breadcrumb items={[{ label: SETTINGS_WORDS.backToImports, href: "/settings/imports" }, { label: "Import research" }]} />
      <PageHeader
        title="Import research"
        description={
          <>
            Upload answers your research pipeline found, each with the exact words on its page. Every page is saved, every answer is checked against the saved
            text, and what passes waits on the agency&rsquo;s review screen for a person to accept. Nothing becomes a fact here.
          </>
        }
      />
    </>
  );
}

const STATUS_WORDS: Record<ResearchSetStatus, { label: string }> = {
  proposed: { label: "Waiting for review" },
  waiting_for_match: { label: "Agency not matched yet" },
  no_pages: { label: "No page could be saved" },
  nothing_to_propose: { label: "Nothing passed the checks" },
};

function SetCard({ s }: { s: ResearchSetResult }) {
  const status = STATUS_WORDS[s.status];
  return (
    <Stack gap={2}>
      <div className={k.row}>
        <b>{s.accountName ?? s.name}</b>
        <Small>{s.country}</Small>
        <span className={s.status === "no_pages" ? k.errorText : k.small} style={{ fontWeight: 600 }}>
          {status.label}
        </span>
        {s.accountId && s.proposed > 0 && <Link href={`/accounts/${s.accountId}/review`}>Open review</Link>}
        {s.status === "waiting_for_match" && <Link href="/todo?show=new-agencies#new-agencies">Match the name in To do</Link>}
      </div>
      <Small>
        {`${s.pagesSaved} page${s.pagesSaved === 1 ? "" : "s"} saved, ${s.proposed} answer${s.proposed === 1 ? "" : "s"} waiting for review, ${s.rejected.length} refused, ${s.notStated} marked as not stated by the sources`}
      </Small>
      {s.peopleMatched.length > 0 && <Small>{`People matched: ${s.peopleMatched.join(", ")}`}</Small>}
      {s.peopleWaiting.length > 0 && (
        <Small>{`People waiting in To do › Match names: ${s.peopleWaiting.join(", ")}. Their answers were refused for now; import again once they are matched.`}</Small>
      )}
      {s.pagesFailed.length > 0 && (
        <Stack gap={1}>
          {s.pagesFailed.map((p) => (
            <span key={p.url} className={k.errorText} style={{ overflowWrap: "anywhere" }}>
              {`Page not saved: ${p.url} — ${p.message}`}
            </span>
          ))}
        </Stack>
      )}
      {s.rejected.length > 0 && (
        <div className={k.stack} style={{ gap: 2, minWidth: 0 }}>
          <span className={k.small} style={{ fontWeight: 600 }}>
            Refused (never stored)
          </span>
          {s.rejected.map((r, i) => (
            <span key={i} className={k.small} style={{ overflowWrap: "anywhere" }}>
              {`${r.question} · ${r.field} = “${r.value}”: ${r.reason}${r.detail ? ` (${r.detail})` : ""}`}
            </span>
          ))}
        </div>
      )}
    </Stack>
  );
}

/** Upload card: one JSON file, checked and proposed on the server; the outcome shows here. */
export function ResearchUploadCard() {
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Extract<ResearchImportResult, { ok: true }> | null>(null);
  const [pending, startTransition] = useTransition();

  function upload() {
    if (!file) {
      setError("Choose a JSON file.");
      return;
    }
    setError(null);
    setResult(null);
    const fd = new FormData();
    fd.set("file", file);
    startTransition(async () => {
      const res = await importResearchAction(fd);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      setResult(res);
    });
  }

  return (
    <Card>
      <h2 className={k.section}>Upload answers</h2>
      <Small>
        A JSON file in the answer format (see below): one agency per set, with its pages and answers. Up to 100 agencies and 5 MB. Each page is fetched and saved
        as you upload, so a long file can take a few minutes.
      </Small>
      <label className={k.field}>
        <span className={k.small}>JSON file (required)</span>
        <input
          type="file"
          accept=".json,application/json"
          required
          onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            if (f && f.size > ANSWER_FILE_MAX_BYTES) {
              setError(`The file is larger than ${Math.round(ANSWER_FILE_MAX_BYTES / 1024 / 1024)} MB.`);
              setFile(null);
              return;
            }
            setFile(f);
          }}
        />
        <span className={k.small}>Answers that fail a check are listed with the reason and never stored.</span>
      </label>
      {error && (
        <p className={k.errorText} role="alert">
          {error}
        </p>
      )}
      <div>
        <Button variant="primary" onClick={upload} disabled={!file || pending} aria-busy={pending}>
          Upload and check
        </Button>
      </div>
      {pending && <Small>Saving pages and checking every answer against them…</Small>}
      {result && (
        <Stack gap={2}>
          <Banner>{result.message}</Banner>
          <ul className={k.plainList}>
            {result.sets.map((s, i) => (
              <li key={`${s.name}-${i}`}>
                <SetCard s={s} />
              </li>
            ))}
          </ul>
        </Stack>
      )}
    </Card>
  );
}

const EXAMPLE = `{
  "sets": [{
    "account": { "name": "Alberta RCMP (K Division)", "country": "CA",
                 "nameWords": "Alberta RCMP", "sourceUrl": "https://rcmp.ca/en/alberta/news/2026/10/4357682" },
    "pages": [{ "url": "https://rcmp.ca/en/alberta/news/2026/10/4357682", "publisher": "agency" }],
    "people": [{ "name": "Paul Bruce", "sourceUrl": "https://rcmp.ca/en/gazette/...", "title": "manager for the drone program" }],
    "answers": [
      { "group": "stage1", "question": "stage", "field": "stage", "value": "deployed",
        "words": "Launched on June 18, 2026, the DFR program deploys drones to calls for service", "sourceUrl": "https://rcmp.ca/en/alberta/news/2026/10/4357682" },
      { "group": "stage1", "question": "date", "field": "date", "value": "2026-06-18",
        "words": "Launched on June 18, 2026", "sourceUrl": "https://rcmp.ca/en/alberta/news/2026/10/4357682" }
    ],
    "notStated": [{ "question": "dock", "field": "vendor", "reason": "no page names the maker" }]
  }]
}`;

/** The format, in plain words, with the machine-readable schema. */
export function ResearchFormatCard() {
  return (
    <Card>
      <h2 className={k.section}>The answer format</h2>
      <Small>
        Five questions per agency: <b>dock</b> (vendor, model, count, site), <b>stage</b> (intent, pilot, procurement, deployed, expanded, ended), <b>money</b>{" "}
        (tender.title, tender.reference, tender.deadline, tender.portal, tender.estimatedValue, grant.programme, grant.amount), <b>people</b> (role, proofType,
        championRole, with the person&rsquo;s name) and <b>date</b> (YYYY-MM-DD, YYYY-MM or YYYY, in the same group as the fact it dates).
      </Small>
      <Small>
        Every answer carries the exact words on one page. The value must sit inside the words (a number as written, a name, a place); a stage is a choice the words
        must justify, and &ldquo;will&rdquo; or &ldquo;plans to&rdquo; never give deployed. A date needs its year in the words; the page&rsquo;s own date does not
        count. Answers that break a rule are refused with the reason and never stored.
      </Small>
      <div>
        <a href="/imports/research/schema" target="_blank" rel="noreferrer">
          JSON Schema for tools
        </a>
      </div>
      <pre
        className={k.small}
        style={{ margin: 0, padding: "var(--s4)", background: "var(--fill)", borderRadius: "var(--radius)", whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "inherit" }}
      >
        {EXAMPLE}
      </pre>
    </Card>
  );
}

/** Settings › Import research: what it does and the link. */
