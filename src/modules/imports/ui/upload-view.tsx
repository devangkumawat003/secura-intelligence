"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Breadcrumb, Button, DataTable, EmptyState, PageHeader, Small, kitStyles as k } from "@/shared/kit";
import { Card } from "@/shared/ui/card";
import { SETTINGS_WORDS } from "@/shared/ui/words";
import { UNIVERSE_COLUMNS, UNIVERSE_MAX_BYTES } from "../rules/universe-row";
import { IMPORT_STATUS_WORDS } from "../rules/vocab";
import { uploadUniverseAction } from "../server/actions";
import type { ImportBatchSummary } from "../server/types";
import { formatDay } from "./format";

/** `/imports/universe` header. */
export function UniverseImportHeader() {
  return (
    <>
      <Breadcrumb items={[{ label: SETTINGS_WORDS.backToImports, href: "/settings/imports" }, { label: "Import agencies" }]} />
      <PageHeader
        title="Import agencies"
        description={
          <>
            Upload a list of agencies to research. Each row is checked against the agencies we already have before anything is added. New agencies start as
            &ldquo;Not researched yet&rdquo;.
          </>
        }
      />
    </>
  );
}

/** Upload card: one CSV, checked on the server, then the preview opens. */
export function UniverseUploadCard() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function upload() {
    if (!file) {
      setError("Choose a CSV file.");
      return;
    }
    setError(null);
    const fd = new FormData();
    fd.set("file", file);
    startTransition(async () => {
      const res = await uploadUniverseAction(fd);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      router.push(`/imports/universe/${res.batchId}?done=${encodeURIComponent(res.message)}`);
    });
  }

  return (
    <Card>
      <h2 className={k.section}>Upload a list</h2>
      <div className={k.stack} style={{ gap: "var(--s2)" }}>
        <Small>
          A CSV file (UTF-8) with a first line naming the columns. Needed: <b>name</b> and <b>country</b> (a two-letter code like US or BE).
        </Small>
        <Small>{`Optional: ${UNIVERSE_COLUMNS.filter((c) => c !== "name" && c !== "country").join(", ")}. Up to 5,000 rows and 5 MB.`}</Small>
      </div>
      <label className={k.field}>
        <span className={k.small}>CSV file (required)</span>
        <input
          type="file"
          accept=".csv,text/csv"
          required
          onChange={(e) => {
            const f = e.target.files?.[0] ?? null;
            if (f && f.size > UNIVERSE_MAX_BYTES) {
              setError(`The file is larger than ${Math.round(UNIVERSE_MAX_BYTES / 1024 / 1024)} MB.`);
              setFile(null);
              return;
            }
            setFile(f);
          }}
        />
        <span className={k.small}>Rows with a problem are kept and shown, so you can see what to fix.</span>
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
      {pending && <Small>Checking each row against our agencies. A long list can take a minute.</Small>}
    </Card>
  );
}

function openCount(b: ImportBatchSummary): number {
  return b.openNew + b.openMatched + b.openReview + b.unchecked;
}

/** The latest imports, newest first. */
export function UniverseImportList({ batches }: { batches: ImportBatchSummary[] }) {
  if (batches.length === 0) {
    return <EmptyState title="No imports yet">Upload a list above. It will show here with what was added.</EmptyState>;
  }
  const n = (v: number) => v.toLocaleString("en-GB");
  return (
    <DataTable
      rows={batches}
      rowKey={(b) => b.id}
      columns={[
        { key: "file", header: "File", cell: (b) => <Link href={`/imports/universe/${b.id}`}>{b.fileName}</Link> },
        { key: "uploaded", header: "Uploaded", cell: (b) => formatDay(b.createdAt) },
        { key: "state", header: "State", cell: (b) => IMPORT_STATUS_WORDS[b.status] },
        { key: "rows", header: "Rows", align: "right", cell: (b) => n(b.rowCount) },
        { key: "open", header: "Still to decide", align: "right", cell: (b) => n(openCount(b)) },
        { key: "added", header: "Added", align: "right", cell: (b) => n(b.added) },
        { key: "matched", header: "Matched", align: "right", cell: (b) => n(b.linked) },
        { key: "skipped", header: "Skipped", align: "right", cell: (b) => n(b.skipped) },
      ]}
      howToRead={[
        { term: "File", text: "The CSV file that was uploaded. Click it to open the preview and decide its rows." },
        { term: "Uploaded", text: "The day the file was uploaded. The newest import is at the top." },
        { term: "State", text: "Checking: rows are still being compared with our agencies. Waiting for decisions: rows are ready to approve or decide. Finished: every valid row is decided. Thrown away: the import was discarded." },
        { term: "Rows", text: "Rows in the file, including rows with a problem." },
        { term: "Still to decide", text: "Rows with no decision yet: not checked yet, new agencies, matches and rows that need a decision. Rows with a problem are not counted." },
        { term: "Added", text: "Rows a person approved as new agencies." },
        { term: "Matched", text: "Rows a person linked to an agency we already have." },
        { term: "Skipped", text: "Rows a person skipped, plus names blocked with Never, which are skipped without asking." },
      ]}
    />
  );
}
