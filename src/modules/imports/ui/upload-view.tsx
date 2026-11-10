"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  EmptyState,
  FileUpload,
  Heading,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
  Text,
  UploadIcon,
} from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { SETTINGS_WORDS } from "@/shared/ui/words";
import { UNIVERSE_COLUMNS, UNIVERSE_MAX_BYTES } from "../rules/universe-row";
import { IMPORT_STATUS_WORDS } from "../rules/vocab";
import { uploadUniverseAction } from "../server/actions";
import type { ImportBatchSummary } from "../server/types";
import { formatDay } from "./format";

/** `/imports/universe` header. */
export function UniverseImportHeader() {
  return (
    <Box marginBottom="spacing.6">
      <AppLink href="/settings/imports" size="small" icon={ACTION_ICONS.back}>
        {SETTINGS_WORDS.backToImports}
      </AppLink>
      <Box marginTop="spacing.2">
        <Heading as="h1" size="large">
          Import agencies
        </Heading>
      </Box>
      <Box marginTop="spacing.2" maxWidth="760px">
        <Text color="surface.text.gray.muted">
          Upload a list of agencies to research. Each row is checked against the agencies we already have before
          anything is added. New agencies start as &ldquo;Not researched yet&rdquo;.
        </Text>
      </Box>
    </Box>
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
    <Card padding="spacing.5" elevation="none" width="100%">
      <CardBody>
        <Box display="flex" flexDirection="column" gap="spacing.5">
          <Heading as="h2" size="small">
            Upload a list
          </Heading>
          <Box display="flex" flexDirection="column" gap="spacing.2">
            <Text size="small">
              A CSV file (UTF-8) with a first line naming the columns. Needed: <Text as="span" size="small" weight="semibold">name</Text>{" "}
              and <Text as="span" size="small" weight="semibold">country</Text> (a two-letter code like US or BE).
            </Text>
            <Text size="small" color="surface.text.gray.muted">
              {`Optional: ${UNIVERSE_COLUMNS.filter((c) => c !== "name" && c !== "country").join(", ")}. Up to 5,000 rows and 5 MB.`}
            </Text>
          </Box>
          <FileUpload
            label="CSV file"
            uploadType="single"
            accept=".csv,text/csv"
            maxSize={UNIVERSE_MAX_BYTES}
            necessityIndicator="required"
            isRequired
            helpText="Rows with a problem are kept and shown, so you can see what to fix."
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
              Checking each row against our agencies. A long list can take a minute.
            </Text>
          )}
        </Box>
      </CardBody>
    </Card>
  );
}

function openCount(b: ImportBatchSummary): number {
  return b.openNew + b.openMatched + b.openReview + b.unchecked;
}

/** The latest imports, newest first. */
export function UniverseImportList({ batches }: { batches: ImportBatchSummary[] }) {
  if (batches.length === 0) {
    return <EmptyState asset={<EmptyStateIcon icon={UploadIcon} />} title="No imports yet" description="Upload a list above. It will show here with what was added." />;
  }
  return (
    <Table data={{ nodes: batches }} rowDensity="normal">
      {(nodes) => (
        <>
          <TableHeader>
            <TableHeaderRow>
              <TableHeaderCell>File</TableHeaderCell>
              <TableHeaderCell>Uploaded</TableHeaderCell>
              <TableHeaderCell>State</TableHeaderCell>
              <TableHeaderCell>Rows</TableHeaderCell>
              <TableHeaderCell>Still to decide</TableHeaderCell>
              <TableHeaderCell>Added</TableHeaderCell>
              <TableHeaderCell>Matched</TableHeaderCell>
              <TableHeaderCell>Skipped</TableHeaderCell>
            </TableHeaderRow>
          </TableHeader>
          <TableBody>
            {nodes.map((b) => (
              <TableRow key={b.id} item={b}>
                <TableCell>
                  <AppLink href={`/imports/universe/${b.id}`} size="small">
                    {b.fileName}
                  </AppLink>
                </TableCell>
                <TableCell>
                  <Text size="small">{formatDay(b.createdAt)}</Text>
                </TableCell>
                <TableCell>
                  <Badge size="xsmall" color={b.status === "approved" ? "positive" : b.status === "discarded" ? "neutral" : "notice"}>
                    {IMPORT_STATUS_WORDS[b.status]}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Text size="small">{b.rowCount.toLocaleString("en-GB")}</Text>
                </TableCell>
                <TableCell>
                  <Text size="small">{openCount(b).toLocaleString("en-GB")}</Text>
                </TableCell>
                <TableCell>
                  <Text size="small">{b.added.toLocaleString("en-GB")}</Text>
                </TableCell>
                <TableCell>
                  <Text size="small">{b.linked.toLocaleString("en-GB")}</Text>
                </TableCell>
                <TableCell>
                  <Text size="small">{b.skipped.toLocaleString("en-GB")}</Text>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </>
      )}
    </Table>
  );
}
