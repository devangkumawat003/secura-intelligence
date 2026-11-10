"use client";

import { useState, useTransition } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  Divider,
  FileUpload,
  Heading,
  Link,
  Text,
} from "@razorpay/blade/components";
import { ANSWER_FILE_MAX_BYTES } from "@/modules/extraction";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { SETTINGS_WORDS } from "@/shared/ui/words";
import { importResearchAction } from "../server/research-actions";
import type { ResearchImportResult, ResearchSetResult, ResearchSetStatus } from "../server/research-types";

/** `/imports/research` header. */
export function ResearchImportHeader() {
  return (
    <Box marginBottom="spacing.6">
      <AppLink href="/settings/imports" size="small" icon={ACTION_ICONS.back}>
        {SETTINGS_WORDS.backToImports}
      </AppLink>
      <Box marginTop="spacing.2">
        <Heading as="h1" size="large">
          Import research
        </Heading>
      </Box>
      <Box marginTop="spacing.2" maxWidth="760px">
        <Text color="surface.text.gray.muted">
          Upload answers your research pipeline found, each with the exact words on its page. Every page is saved, every
          answer is checked against the saved text, and what passes waits on the agency&rsquo;s review screen for a
          person to accept. Nothing becomes a fact here.
        </Text>
      </Box>
    </Box>
  );
}

const STATUS_WORDS: Record<ResearchSetStatus, { label: string; color: "positive" | "notice" | "neutral" | "negative" }> = {
  proposed: { label: "Waiting for review", color: "positive" },
  waiting_for_match: { label: "Agency not matched yet", color: "notice" },
  no_pages: { label: "No page could be saved", color: "negative" },
  nothing_to_propose: { label: "Nothing passed the checks", color: "neutral" },
};

function SetCard({ s }: { s: ResearchSetResult }) {
  const status = STATUS_WORDS[s.status];
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3" paddingY="spacing.4">
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        <Text weight="semibold">{s.accountName ?? s.name}</Text>
        <Text size="small" color="surface.text.gray.muted">
          {s.country}
        </Text>
        <Badge size="small" color={status.color}>
          {status.label}
        </Badge>
        {s.accountId && s.proposed > 0 && (
          <AppLink href={`/accounts/${s.accountId}/review`} size="small">
            Open review
          </AppLink>
        )}
        {s.status === "waiting_for_match" && (
          <AppLink href="/todo?show=new-agencies#new-agencies" size="small">
            Match the name in To do
          </AppLink>
        )}
      </Box>
      <Text size="small" color="surface.text.gray.muted">
        {`${s.pagesSaved} page${s.pagesSaved === 1 ? "" : "s"} saved · ${s.proposed} answer${s.proposed === 1 ? "" : "s"} waiting for review · ${s.rejected.length} refused · ${s.notStated} marked as not stated by the sources`}
      </Text>
      {s.peopleMatched.length > 0 && (
        <Text size="small" color="surface.text.gray.muted">
          {`People matched: ${s.peopleMatched.join(", ")}`}
        </Text>
      )}
      {s.peopleWaiting.length > 0 && (
        <Text size="small" color="surface.text.gray.muted">
          {`People waiting in To do › Match names: ${s.peopleWaiting.join(", ")}. Their answers were refused for now; import again once they are matched.`}
        </Text>
      )}
      {s.pagesFailed.length > 0 && (
        <Box display="flex" flexDirection="column" gap="spacing.1">
          {s.pagesFailed.map((p) => (
            <Text key={p.url} size="small" color="feedback.text.negative.intense">
              {`Page not saved: ${p.url} — ${p.message}`}
            </Text>
          ))}
        </Box>
      )}
      {s.rejected.length > 0 && (
        <Box display="flex" flexDirection="column" gap="spacing.1" minWidth="0px">
          <Text size="small" weight="semibold">
            Refused (never stored)
          </Text>
          {s.rejected.map((r, i) => (
            <Text key={i} size="small">
              {`${r.question} · ${r.field} = “${r.value}”: ${r.reason}${r.detail ? ` (${r.detail})` : ""}`}
            </Text>
          ))}
        </Box>
      )}
    </Box>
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
    <Card padding="spacing.5" elevation="none" width="100%">
      <CardBody>
        <Box display="flex" flexDirection="column" gap="spacing.5">
          <Heading as="h2" size="small">
            Upload answers
          </Heading>
          <Text size="small">
            A JSON file in the answer format (see below): one agency per set, with its pages and answers. Up to 100 agencies
            and 5 MB. Each page is fetched and saved as you upload, so a long file can take a few minutes.
          </Text>
          <FileUpload
            label="JSON file"
            uploadType="single"
            accept=".json,application/json"
            maxSize={ANSWER_FILE_MAX_BYTES}
            necessityIndicator="required"
            isRequired
            helpText="Answers that fail a check are listed with the reason and never stored."
            fileList={file ? [file] : []}
            onChange={({ fileList }) => setFile(fileList[0] ?? null)}
            onDrop={({ fileList }) => setFile(fileList[0] ?? null)}
            onRemove={() => setFile(null)}
            onDismiss={() => setFile(null)}
          />
          {error && <Alert color="negative" emphasis="subtle" isFullWidth description={error} onDismiss={() => setError(null)} />}
          <Box>
            <Button icon={ACTION_ICONS.upload} variant="primary" onClick={upload} isLoading={pending} isDisabled={!file}>
              Upload and check
            </Button>
          </Box>
          {pending && (
            <Text size="small" color="surface.text.gray.muted">
              Saving pages and checking every answer against them…
            </Text>
          )}
          {result && (
            <Box display="flex" flexDirection="column" gap="spacing.2">
              <Alert color="positive" emphasis="subtle" isFullWidth isDismissible={false} description={result.message} />
              {result.sets.map((s, i) => (
                <Box key={`${s.name}-${i}`}>
                  {i > 0 && <Divider />}
                  <SetCard s={s} />
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </CardBody>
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
    <Card padding="spacing.5" elevation="none" width="100%">
      <CardBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <Heading as="h2" size="small">
            The answer format
          </Heading>
          <Text size="small">
            Five questions per agency: <Text as="span" size="small" weight="semibold">dock</Text> (vendor, model, count, site),{" "}
            <Text as="span" size="small" weight="semibold">stage</Text> (intent, pilot, procurement, deployed, expanded, ended),{" "}
            <Text as="span" size="small" weight="semibold">money</Text> (tender.title, tender.reference, tender.deadline, tender.portal,
            tender.estimatedValue, grant.programme, grant.amount), <Text as="span" size="small" weight="semibold">people</Text> (role,
            proofType, championRole, with the person&rsquo;s name) and <Text as="span" size="small" weight="semibold">date</Text> (YYYY-MM-DD,
            YYYY-MM or YYYY, in the same group as the fact it dates).
          </Text>
          <Text size="small">
            Every answer carries the exact words on one page. The value must sit inside the words (a number as written, a name, a
            place); a stage is a choice the words must justify, and &ldquo;will&rdquo; or &ldquo;plans to&rdquo; never give deployed. A
            date needs its year in the words; the page&rsquo;s own date does not count. Answers that break a rule are refused with the
            reason and never stored.
          </Text>
          <Box>
            <Link icon={ACTION_ICONS.external} iconPosition="right" href="/imports/research/schema" target="_blank" rel="noreferrer" size="small">
              JSON Schema for tools
            </Link>
          </Box>
          <Box padding="spacing.4" backgroundColor="surface.background.gray.moderate" borderRadius="medium" overflowX="auto">
            <Text as="span" size="xsmall">
              <pre style={{ margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "inherit" }}>{EXAMPLE}</pre>
            </Text>
          </Box>
        </Box>
      </CardBody>
    </Card>
  );
}

/** Settings › Import research: what it does and the link. */
