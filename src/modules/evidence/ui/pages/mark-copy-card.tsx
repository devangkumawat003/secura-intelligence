"use client";

import { useEffect, useState, useTransition } from "react";
import { Banner, Button } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { Card } from "@/shared/ui/card";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { validateOriginLink } from "../../rules/origin";
import { searchSavedPages, setPageOrigin } from "../../server/pages/actions";
import {
  PAGE_DERIVATIONS,
  type PageDerivation,
  type PageSearchHit,
  type SavedPage,
} from "../../server/pages/types";
import e from "../evidence.module.css";
import { DERIVATION_NOUN, formatDay, shortUrl } from "./labels";

type Feedback = { ok: boolean; message: string } | null;

/** "Copy" / "Translation" / "Summary" as answers to "This page is…". */
const DERIVATION_ANSWER: Record<PageDerivation, string> = {
  copy: "A copy",
  translation: "A translation",
  summary: "A summary",
};

/**
 * "Is this page a copy or translation of another? (optional)", collapsed by
 * default. Copies of one original count as one source. Links always point to
 * the original page; `validateOriginLink` gives instant feedback and the
 * database has the last word.
 */
export function MarkCopyCard({ page }: { page: SavedPage }) {
  const [derivation, setDerivation] = useState<PageDerivation>("copy");
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<PageSearchHit[] | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [isSearching, startSearch] = useTransition();
  const [isSaving, startSave] = useTransition();

  const isRootWithCopies = page.copies.length > 0;
  const [open, setOpen] = useState(Boolean(page.origin) || isRootWithCopies);

  // Debounced search of saved pages (title or URL, ≤ 20, excluding this page).
  useEffect(() => {
    if (isRootWithCopies || !open) return;
    const handle = window.setTimeout(() => {
      startSearch(async () => {
        const res = await searchSavedPages({ q, excludeId: page.id });
        if (res.ok) {
          setHits(res.hits);
          setSearchError(null);
        } else {
          setSearchError(res.message);
        }
      });
    }, 300);
    return () => window.clearTimeout(handle);
  }, [q, page.id, isRootWithCopies, open]);

  const picked = hits?.find((h) => h.id === pickedId) ?? null;
  const check = picked
    ? validateOriginLink({
        itemId: page.id,
        target: { id: picked.id, originItemId: picked.originItemId },
        derivation,
      })
    : null;

  function save() {
    if (!picked || !check?.ok) return;
    startSave(async () => {
      const res = await setPageOrigin({
        itemId: page.id,
        originId: picked.id,
        derivation,
      });
      setFeedback(res);
      if (res.ok) {
        setPickedId(null);
        setQ("");
      }
    });
  }

  function clear() {
    startSave(async () => {
      setFeedback(
        await setPageOrigin({
          itemId: page.id,
          originId: null,
          derivation: null,
        }),
      );
    });
  }

  return (
    <Card>
      <div className={e.cardRow}>
        <b>Is this page a copy or translation of another? (optional)</b>
        <Button variant="text" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-label={open ? "Hide" : "Show"}>
          {open ? "Hide" : "Show"}
        </Button>
      </div>
      {open ? (
        <>
          <span className={k.muted}>Copies of one original count as one source.</span>
          {feedback ? (
            <div role={feedback.ok ? "status" : "alert"}>
              <Banner title={feedback.ok ? "Saved" : "Not saved"}>
                <div className={e.actions} style={{ justifyContent: "space-between" }}>
                  <span>{feedback.message}</span>
                  <Button variant="text" onClick={() => setFeedback(null)}>
                    Dismiss
                  </Button>
                </div>
              </Banner>
            </div>
          ) : null}

          {/* Current origin */}
          {page.origin && page.derivation ? (
            <div className={k.stack} style={{ gap: "var(--s2)" }}>
              <span>{`This page is ${DERIVATION_NOUN[page.derivation]} of:`}</span>
              <PageTitleLink title={page.origin.title} url={page.origin.url} href={`/pages/${page.origin.id}`} />
              <div>
                <Button onClick={clear} disabled={isSaving} aria-busy={isSaving}>
                  It is not a copy
                </Button>
              </div>
            </div>
          ) : (
            <span className={k.muted}>This page is an original.</span>
          )}

          {/* Pages that copy this one */}
          {isRootWithCopies ? (
            <div className={k.stack} style={{ gap: "var(--s2)" }}>
              <b>{`Copies of this page (${page.copies.length})`}</b>
              {page.copies.map((c) => (
                <div key={c.id} className={e.meta}>
                  <span className={k.small}>{c.derivation ? DERIVATION_ANSWER[c.derivation] : "A copy"}</span>
                  <div style={{ flex: "1 1 200px", minWidth: 0 }}>
                    <PageTitleLink title={c.title} url={c.url} href={`/pages/${c.id}`} />
                  </div>
                </div>
              ))}
              <Banner>
                Other pages are copies of this one, so it can&apos;t be a copy itself. If it is, open those pages and point them to the real original.
              </Banner>
            </div>
          ) : null}

          {!isRootWithCopies ? (
            <div className={k.stack} style={{ gap: "var(--s3)", borderTop: "1px solid var(--hairline)", paddingTop: "var(--s3)" }}>
              <b>{page.origin ? "Change the original" : "This page is…"}</b>
              <label className={k.field} style={{ width: 200, maxWidth: "100%" }}>
                <span className={k.small}>This page is</span>
                <select
                  className={k.control}
                  name="derivation"
                  value={derivation}
                  onChange={(ev) => {
                    const v = ev.target.value;
                    if ((PAGE_DERIVATIONS as readonly string[]).includes(v)) setDerivation(v as PageDerivation);
                  }}
                >
                  {PAGE_DERIVATIONS.map((d) => (
                    <option key={d} value={d}>
                      {DERIVATION_ANSWER[d]}
                    </option>
                  ))}
                </select>
              </label>
              <label className={k.field}>
                <span className={k.small}>…of which saved page?</span>
                <input
                  className={k.control}
                  type="search"
                  placeholder="Search by title or address"
                  value={q}
                  onChange={(ev) => setQ(ev.target.value)}
                  aria-busy={isSearching}
                />
              </label>
              {searchError ? <span className={k.errorText}>{searchError}</span> : null}
              {hits === null ? (
                <span className={k.muted} aria-busy="true">
                  Loading saved pages…
                </span>
              ) : hits.length === 0 ? (
                <span className={k.muted}>{q ? "No saved pages match." : "No other saved pages yet."}</span>
              ) : (
                <fieldset className={e.fieldset}>
                  <legend className={k.small} style={{ marginBottom: "var(--s2)" }}>{`Saved pages (${hits.length}${hits.length === 20 ? ", first 20" : ""})`}</legend>
                  <div className={k.stack} style={{ gap: "var(--s2)" }}>
                    {hits.map((h) => (
                      <label key={h.id} className={k.choice}>
                        <input type="radio" name="origin" value={h.id} checked={pickedId === h.id} onChange={() => setPickedId(h.id)} />
                        <span className={k.stack} style={{ gap: 2, minWidth: 0 }}>
                          <span style={{ overflowWrap: "anywhere" }}>{h.title}</span>
                          <span className={k.small}>{`${h.publisher ?? shortUrl(h.url)}, added ${formatDay(h.fetchedAt) ?? "?"}${h.originItemId ? ", itself a copy" : ""}`}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
              {check && !check.ok ? (
                <span className={k.errorText}>
                  {check.code === "target_not_root" ? "That page is itself a copy. Pick the original it points to instead (open it to find the link)." : check.message}
                </span>
              ) : null}
              <div>
                <Button onClick={save} disabled={!picked || !check?.ok || isSaving} aria-busy={isSaving}>
                  Save
                </Button>
              </div>
            </div>
          ) : null}
        </>
      ) : null}
    </Card>
  );
}
