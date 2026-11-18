import "server-only";
import Link from "next/link";
import { DataTable, Drawer, EmptyState, Small, Stack, TextLink, formatDay, type Column } from "@/shared/kit";
import { DATA_CHECK_WORDS as W } from "@/shared/ui/words-checks";
import { DATA_CHECKS, hitHref, isDataCheckKey, type DataCheckHit } from "../rules/catalog";
import { listDataChecks, type DataCheckRow } from "../server/queries";

/** A stored detail code ("open_deal", "stage ×3") in screen words. */
function detailWords(d: string | null): string {
  if (!d) return "";
  const dated = d.replace(/\d{4}-\d{2}-\d{2}(?:[ T][\d:.+]+)?/g, (m) => formatDay(m.slice(0, 10)));
  return dated
    .split(" ")
    .map((t) => W.factTypes[t] ?? W.detail[t] ?? t)
    .join(" ");
}

const order = new Map<string, number>(DATA_CHECKS.map((c, i) => [c.key, i]));

/**
 * Review queue › Data quality (S-local-65): the nightly checks that found something, with the count, a plain
 * description and the last run; `?check=<key>` opens a drawer with up to 50 of the rows found, each linked.
 * Server Component; render inside <Suspense>.
 */
export async function DataQualityTable({ openKey, hrefFor }: { openKey: string | null; hrefFor: (key: string | null) => string }) {
  const all = await listDataChecks();
  const issues = all.filter((r) => (r.rowCount ?? 0) > 0 || r.error).sort((a, b) => (order.get(a.key) ?? 0) - (order.get(b.key) ?? 0));
  const ran = all.filter((r) => r.lastRunAt);
  const clean = ran.filter((r) => r.rowCount === 0 && !r.error).length;
  const columns: Column<DataCheckRow>[] = [
    {
      key: "check",
      header: W.cols.check,
      cell: (r) => (
        <Stack gap={1}>
          <Link href={hrefFor(r.key)} scroll={false} style={{ fontWeight: 600 }}>
            {W.titles[r.key]}
          </Link>
          <Small>{r.error ? W.failed : W.about[r.key]}</Small>
        </Stack>
      ),
    },
    { key: "issues", header: W.cols.issues, align: "right", cell: (r) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{r.rowCount === null ? "—" : r.rowCount.toLocaleString("en-GB")}</span> },
    { key: "last", header: W.cols.lastRun, cell: (r) => (r.lastRunAt ? formatDay(r.lastRunAt) : W.notRun) },
  ];
  const open = openKey && isDataCheckKey(openKey) ? all.find((r) => r.key === openKey) : undefined;
  return (
    <>
      <DataTable
        columns={columns}
        rows={issues}
        rowKey={(r) => r.key}
        caption={W.tab}
        empty={<EmptyState title={ran.length ? W.empty : W.emptyNotRun} />}
        foot={ran.length ? <Small>{W.clean(clean)}</Small> : null}
        howToRead={[
          { term: W.cols.check, text: "A nightly check that found something or failed, with a line on what it looks for. Open a check to see up to 50 of its rows with links to the account, fact or page." },
          { term: W.cols.issues, text: "How many rows the check found on its last run. A dash means no count was recorded." },
          { term: W.cols.lastRun, text: "The day the check last ran." },
        ]}
      />
      {open ? <CheckDrawer row={open} closeHref={hrefFor(null)} /> : null}
    </>
  );
}

function CheckDrawer({ row, closeHref }: { row: DataCheckRow; closeHref: string }) {
  const total = row.rowCount ?? 0;
  return (
    <Drawer title={W.titles[row.key]} subtitle={row.lastRunAt ? W.lastRun(formatDay(row.lastRunAt)) : W.notRun} closeHref={closeHref}>
      <Stack gap={4}>
        <Small>{W.about[row.key]}</Small>
        {row.error ? <Small>{W.failed}</Small> : null}
        <Stack gap={3}>
          {row.sample.map((h) => (
            <HitLine key={`${h.kind}-${h.id}`} hit={h} />
          ))}
        </Stack>
        {row.sample.length ? <Small>{W.sampleNote(row.sample.length, total)}</Small> : null}
      </Stack>
    </Drawer>
  );
}

function HitLine({ hit }: { hit: DataCheckHit }) {
  const href = hitHref(hit);
  const label = (hit.kind === "run" ? detailWords(hit.label) : hit.label) || W.noLink;
  const detail = detailWords(hit.detail);
  return (
    <Stack gap={1}>
      {href ? <TextLink href={href}>{label}</TextLink> : <span>{label}</span>}
      {detail ? <Small>{detail}</Small> : null}
    </Stack>
  );
}
