"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, EmptyState, LinkButton } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { Card } from "@/shared/ui/card";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import type { SavedPagesResult } from "../../server/pages/types";
import e from "../evidence.module.css";
import { DERIVATION_LABELS, TIER_HELP, TIER_LABELS, pageByline } from "./labels";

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

/** All saved pages (latest version of each address), newest first, with search. */
export function SavedPagesList({ result }: { result: SavedPagesResult }) {
  const router = useRouter();
  const { rows, total, page, pageSize, q } = result;
  const pages = Math.max(1, Math.ceil(total / pageSize));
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
        <>
          <span className={`${k.small} ${k.num}`}>{`${(page - 1) * pageSize + 1}–${(page - 1) * pageSize + rows.length} of ${total}, newest first`}</span>
          <section className={k.stack} style={{ gap: "var(--s2)" }}>
            {rows.map((r) => {
              const unread = r.mentionCount + r.evidenceCount === 0;
              return (
                <Card key={r.id}>
                  <div className={e.meta} style={{ alignItems: "center" }}>
                    <div style={{ flex: "1 1 240px", minWidth: 0 }}>
                      <PageTitleLink title={r.title} url={r.url} href={`/pages/${r.id}`} size="medium" />
                    </div>
                    {r.tier ? (
                      <span className={k.small} title={TIER_HELP[r.tier]}>
                        {TIER_LABELS[r.tier]}
                      </span>
                    ) : null}
                    {r.derivation ? <span className={k.small}>{DERIVATION_LABELS[r.derivation]}</span> : null}
                    <span className={k.small}>{unread ? "Not read yet" : `${plural(r.mentionCount, "name")}, ${plural(r.evidenceCount, "fact")}`}</span>
                  </div>
                  <span className={k.small}>{pageByline(r)}</span>
                </Card>
              );
            })}
          </section>
          {pages > 1 ? (
            <div className={e.actions} style={{ justifyContent: "center" }}>
              {page > 1 ? (
                <Link className={k.textBtn} href={pagesHref(page - 1, q)}>
                  Previous
                </Link>
              ) : null}
              <span className={`${k.small} ${k.num}`}>{`page ${page} of ${pages}`}</span>
              {page < pages ? (
                <Link className={k.textBtn} href={pagesHref(page + 1, q)}>
                  Next
                </Link>
              ) : null}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
