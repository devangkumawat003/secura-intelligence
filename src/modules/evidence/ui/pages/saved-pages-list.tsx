"use client";

import { useRouter } from "next/navigation";
import { Button, CellSub, DataTable, EmptyState, LinkButton, Muted, Pager, type Column } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { V7_ACCOUNT_WORDS } from "@/shared/ui/words";
import type { SavedPageRow, SavedPagesResult } from "../../server/pages/types";
import e from "../evidence.module.css";
import { DERIVATION_LABELS, TIER_HELP, TIER_LABELS, formatDay, shortUrl } from "./labels";

const W = V7_ACCOUNT_WORDS;

/** `/pages` header. */
export function SavedPagesHeader() {
  return (
    <header className={k.pageHeader}>
      <div className={k.pageHeaderText}>
        <span className={k.small}>Library</span>
        <h1 className={k.headline}>Saved pages</h1>
        <p className={k.muted}>Every page you have saved, newest first. Add new pages from To do.</p>
      </div>
    </header>
  );
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

function pagesHref(nextPage: number, q: string): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (nextPage > 1) params.set("page", String(nextPage));
  const qs = params.toString();
  return qs ? `/pages?${qs}` : "/pages";
}

/** Decision 30: one row per saved page, the kit table (Dock Radar 2.0's pattern). */
const COLUMNS: Column<SavedPageRow>[] = [
  {
    key: "page",
    header: W.sourceColumns.page,
    frozen: true,
    width: "360px",
    cell: (r) => <PageTitleLink title={r.title} url={r.url} href={`/pages/${r.id}`} size="medium" />,
  },
  {
    key: "publisher",
    header: W.sourceColumns.publisher,
    cell: (r) => <span style={{ overflowWrap: "anywhere" }}>{r.publisher ?? shortUrl(r.url)}</span>,
  },
  {
    key: "kind",
    header: W.sourceColumns.kind,
    cell: (r) => (
      <>
        {r.tier ? <span title={TIER_HELP[r.tier]}>{TIER_LABELS[r.tier]}</span> : <Muted>—</Muted>}
        {r.derivation ? <CellSub>{DERIVATION_LABELS[r.derivation]}</CellSub> : null}
      </>
    ),
  },
  {
    key: "published",
    header: W.sourceColumns.published,
    help: W.publishedHelp,
    cell: (r) => (r.publishDate ? <span style={{ whiteSpace: "nowrap" }}>{formatDay(r.publishDate)}</span> : <Muted>{W.noPublishDate}</Muted>),
  },
  {
    key: "saved",
    header: W.sourceColumns.saved,
    cell: (r) => <span style={{ whiteSpace: "nowrap" }}>{formatDay(r.fetchedAt) ?? "—"}</span>,
  },
  {
    key: "facts",
    header: "Facts",
    align: "right",
    cell: (r) =>
      r.mentionCount + r.evidenceCount === 0 ? (
        <Muted>Not read yet</Muted>
      ) : (
        <>
          {plural(r.evidenceCount, "fact")}
          <CellSub>{plural(r.mentionCount, "name")}</CellSub>
        </>
      ),
  },
];

/** All saved pages (latest version of each address), newest first, with search. */
export function SavedPagesList({ result }: { result: SavedPagesResult }) {
  const router = useRouter();
  const { rows, total, page, pageSize, q } = result;
  const go = (nextPage: number, nextQ = q) => router.push(pagesHref(nextPage, nextQ));

  return (
    <div className={k.stack} style={{ gap: "var(--s4)" }}>
      <form
        onSubmit={(ev) => {
          ev.preventDefault();
          const value = new FormData(ev.currentTarget).get("q");
          go(1, typeof value === "string" ? value.trim() : "");
        }}
      >
        <div className={e.actions} style={{ alignItems: "flex-end", maxWidth: 560 }}>
          <label className={k.field} style={{ flex: "1 1 220px" }}>
            <span className={k.small}>Find a page</span>
            <input className={k.control} name="q" type="search" defaultValue={q} placeholder="Title, address or publisher" />
          </label>
          <Button type="submit">Search</Button>
          {q ? (
            <Button variant="text" onClick={() => go(1, "")}>
              Clear
            </Button>
          ) : null}
        </div>
      </form>

      {total === 0 ? (
        <EmptyState title={q ? "No saved pages match" : "No saved pages yet"} action={q ? null : <LinkButton href="/todo">Go to To do</LinkButton>}>
          {q ? `Nothing matches "${q}".` : "Add a page from To do to start."}
        </EmptyState>
      ) : (
        <DataTable
          caption="Saved pages"
          columns={COLUMNS}
          rows={rows}
          rowKey={(r) => r.id}
          minWidth={960}
          foot={<Pager page={page} pageSize={pageSize} total={total} hrefFor={(p) => pagesHref(p, q)} sortNote="newest first" />}
        />
      )}
    </div>
  );
}
