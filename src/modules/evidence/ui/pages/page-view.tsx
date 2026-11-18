"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition, type CSSProperties, type ReactNode } from "react";
import { Banner, Button, EmptyState, HelpTip, LinkButton } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { BlockButton } from "@/modules/blocking";
import { ReadWithAiButton, TranslateButton } from "@/modules/extraction";
import { AppLink } from "@/shared/ui/app-link";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { SectionCard } from "@/shared/ui/section-card";
import { internalSourceLabel } from "@/shared/ui/words";
import {
  TextSelectionToolbar,
  anchorFromRect,
  useSelectionActions,
  type SelectionAnchor,
} from "@/shared/ui/text-selection-toolbar";
import { addMention } from "../../server/pages/actions";
import type { MentionKind, MentionView, SavedPage } from "../../server/pages/types";
import {
  DERIVATION_LABELS,
  KIND_LABELS,
  RESOLUTION_LABELS,
  TIER_HELP,
  TIER_LABELS,
  formatDay,
  shortUrl,
} from "./labels";
import e from "../evidence.module.css";
import { buildParagraphs, sliceSelection, type SelectionSlice } from "./segments";

/** Where the To do inbox lists names waiting for a match. */
const MATCH_HREF = "/todo#match";

// ---------------------------------------------------------------------------
// Masthead
// ---------------------------------------------------------------------------

/** `/pages/[id]` header: back to To do, title, publisher, date, source badge. */
export function PageMasthead({
  page,
  about = [],
  aiLine = null,
  offerTranslation = false,
}: {
  page: SavedPage;
  about?: { id: string; name: string }[];
  aiLine?: string | null;
  /** Not in English and not translated yet: show "Translate to English". */
  offerTranslation?: boolean;
}) {
  const newerId = page.supersededBy?.id ?? "";
  const meta = [
    page.publisher ?? shortUrl(page.url),
    page.publishDate ? `published ${formatDay(page.publishDate)}` : "no publish date on the page",
    `saved ${formatDay(page.fetchedAt) ?? "recently"}`,
  ].filter(Boolean);
  // QA 11 Nov 2026: To do is a hidden page in V7; go back to the account the page is about, else the Review queue.
  const back = about.length === 1 && about[0] ? { href: `/accounts/${about[0].id}/sources`, label: about[0].name } : { href: "/review", label: "Review queue" };

  return (
    <div className={k.stack} style={{ gap: "var(--s4)", marginBottom: "var(--s6)", minWidth: 0 }}>
      <div>
        <AppLink href={back.href}>{back.label}</AppLink>
      </div>
      <div className={k.stack} style={{ gap: "var(--s2)", minWidth: 0 }}>
        <span className={k.small}>
          Saved page
          <HelpTip text="Our saved copy of a web page, file, pasted text or team note, kept exactly as it was read. Facts on accounts quote it as proof; the original can change or disappear." />
        </span>
        <h1 className={k.headline} style={{ overflowWrap: "anywhere" }}>
          {page.title}
        </h1>
        <span className={k.small}>{meta.join(", ")}</span>
        {about.length > 0 ? (
          <div className={e.meta}>
            <span className={k.small}>About</span>
            {about.map((a) => (
              <AppLink key={a.id} href={`/accounts/${a.id}`}>
                {a.name}
              </AppLink>
            ))}
          </div>
        ) : null}
        {aiLine ? <span className={k.small}>{aiLine}</span> : null}
      </div>
      <div className={e.actions}>
        <span style={{ fontWeight: 500 }}>
          {TIER_LABELS[page.tier]}
          <HelpTip text={TIER_HELP[page.tier]} />
        </span>
        {page.origin && page.derivation ? (
          <span className={e.meta} style={{ minWidth: 0, maxWidth: "100%" }}>
            <span>{DERIVATION_LABELS[page.derivation]}</span>
            <span style={{ minWidth: 0 }}>
              <PageTitleLink title={page.origin.title} url={page.origin.url} href={`/pages/${page.origin.id}`} />
            </span>
          </span>
        ) : null}
        {internalSourceLabel(page.url) ? (
          <span className={k.small}>
            {[internalSourceLabel(page.url), page.capture?.from ? `from ${page.capture.from}` : null, page.capture?.writtenBy ? `written by ${page.capture.writtenBy}` : null]
              .filter(Boolean)
              .join(", ")}
          </span>
        ) : (
          <>
            <a href={page.url} target="_blank" rel="noreferrer noopener">
              Open the original
            </a>
            {/* Block / Never this website (owner decision 6); looks up its own state. */}
            <ReadWithAiButton itemId={page.id} />
            {offerTranslation ? <TranslateButton itemId={page.id} hasTranslation={false} /> : null}
            <BlockButton target={{ kind: "website", url: page.url }} size="small" />
          </>
        )}
      </div>
      <span className={k.small}>{TIER_HELP[page.tier]}</span>
      {page.supersededBy ? (
        <Banner title="This page has changed since">
          <div className={k.stack} style={{ gap: "var(--s3)" }}>
            <span>A newer version of this page was saved. Highlight names and facts on the newest one.</span>
            <div>
              <LinkButton href={`/pages/${newerId}`}>Open the newer version</LinkButton>
            </div>
          </div>
        </Banner>
      ) : null}
      {page.supersedes ? (
        <div className={e.meta}>
          <span className={k.small} style={{ flexShrink: 0 }}>
            Older version:
          </span>
          <span style={{ minWidth: 0 }}>
            <PageTitleLink title={page.supersedes.title} url={page.supersedes.url} href={`/pages/${page.supersedes.id}`} />
          </span>
        </div>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Reader: the saved text, highlights, "What is this?"
// ---------------------------------------------------------------------------

/** Two-column body: the text on the left, side cards on the right. */
export function PageBody({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <div className={e.pageBody}>
      <div className={e.pageCol}>{left}</div>
      <div className={e.pageCol}>{right}</div>
    </div>
  );
}

/** Offset in the snapshot text of a DOM point inside the reader (spans carry data-start). */
function pointToOffset(container: HTMLElement, node: Node, offset: number): number | null {
  if (!container.contains(node)) return null;
  if (node.nodeType === Node.TEXT_NODE) {
    const host = node.parentElement?.closest<HTMLElement>("[data-start]");
    if (!host || !container.contains(host)) return null;
    return Number(host.dataset.start) + offset;
  }
  if (!(node instanceof HTMLElement)) return null;
  const spans = (el: Element) => Array.from(el.querySelectorAll<HTMLElement>("[data-start]"));
  if (node.dataset.start !== undefined) {
    return offset === 0 ? Number(node.dataset.start) : Number(node.dataset.start) + (node.textContent?.length ?? 0);
  }
  const child = node.childNodes[offset];
  if (child instanceof HTMLElement) {
    const first = child.dataset.start !== undefined ? child : spans(child)[0];
    if (first) return Number(first.dataset.start);
  }
  // Point after the last child: end of the last span before it.
  const before = spans(node).filter((s) => !child || s.compareDocumentPosition(child) & Node.DOCUMENT_POSITION_FOLLOWING);
  const last = before[before.length - 1];
  return last ? Number(last.dataset.start) + (last.textContent?.length ?? 0) : null;
}

const KIND_ORDER: readonly MentionKind[] = ["account", "person", "event"];

/** "What is this?" answers for names. */
const KIND_ANSWER: Record<MentionKind, string> = { account: "An organisation", person: "A person", event: "An event" };

/** One optional detail per kind, in plain words. */
const CONTEXT_FIELD: Record<MentionKind, { label: string; placeholder: string; help: string }> = {
  account: { label: "Which country? (optional)", placeholder: "PT", help: "Two-letter code. Helps find the right organisation." },
  person: { label: "Their work email (optional)", placeholder: "name@agency.gov", help: "If you know it, we can match the person for sure." },
  event: { label: "Which year? (optional)", placeholder: "2026", help: "Tells us which year's event this is." },
};

/** "PT", "2026", "name@agency.gov" in words for the side card. */
function contextLine(context: Record<string, string>): string | null {
  const parts = [
    context.country ? `Country ${context.country}` : null,
    context.year ? `Year ${context.year}` : null,
    context.email ? context.email : null,
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}

type Pending = { slice: SelectionSlice; anchor: SelectionAnchor };

/** What happened after marking a name, said as the next step. */
type NextLine =
  | { ok: true; rawText: string; matchedName: string | null }
  | { ok: true; rawText: string; blocked: string }
  | { ok: false; message: string };

/**
 * A quote already used as claim evidence (claims module, located with
 * checkQuote). Drawn as an underline, unlike mentions: lime solid =
 * supports, red wavy = contradicts.
 */
export type QuoteHighlight = { id: string; start: number; end: number; stance: "supports" | "contradicts" | "suggestion"; title: string };
/** The words a link asked to open the page at (`?answer=` / `?evidence=` / `?s=&e=`); outlined and scrolled into view. */
export type FocusRange = { start: number; end: number; label: string };
const FOCUS_ID = "focus:1";

const QUOTE_ID_PREFIX = "quote:";

/** Tints from the V7 tokens (no raw colours). */
const SUGGESTION_TINT = "color-mix(in srgb, var(--ai) 14%, transparent)";
const FOCUS_OUTLINE = "2px solid var(--ink)";

/** Underline style for evidence quotes: contradicts (red, wavy) wins over supports (lime, solid). */
function useQuoteUnderline() {
  return useCallback(
    (qs: readonly QuoteHighlight[]): CSSProperties | undefined => {
      if (qs.length === 0) return undefined;
      const contradicts = qs.some((q) => q.stance === "contradicts");
      const proof = qs.filter((q) => q.stance !== "suggestion");
      // AI suggestions still pending: a tint, no underline (an accepted one is also proof and gets the underline).
      if (proof.length === 0) return { backgroundColor: SUGGESTION_TINT, borderRadius: 2 };
      return {
        backgroundColor: qs.length > proof.length ? SUGGESTION_TINT : undefined,
        textDecorationLine: "underline",
        textDecorationStyle: contradicts ? "wavy" : "solid",
        textDecorationColor: contradicts ? "var(--danger)" : "var(--ok)",
        textDecorationThickness: 2,
        textUnderlineOffset: 5,
        textDecorationSkipInk: "none",
      };
    },
    [],
  );
}

/** The saved text with highlights. Select text → "What is this?" (a name, or a fact via the claims module). */
export function PageWorkspace({
  itemId,
  text,
  mentions,
  quotes = [],
  focus: focusRange = null,
  aside,
}: {
  itemId: string;
  text: string;
  mentions: MentionView[];
  quotes?: QuoteHighlight[];
  focus?: FocusRange | null;
  aside: ReactNode;
}) {
  // Extra answers from providers above (claims: "A fact").
  const selectionActions = useSelectionActions();
  const quoteUnderline = useQuoteUnderline();
  const readerRef = useRef<HTMLDivElement>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [kind, setKind] = useState<MentionKind | null>(null);
  const [contextValue, setContextValue] = useState("");
  const [next, setNext] = useState<NextLine | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  const byId = useMemo(() => new Map(mentions.map((m) => [m.id, m])), [mentions]);
  const quoteById = useMemo(() => new Map(quotes.map((q) => [`${QUOTE_ID_PREFIX}${q.id}`, q])), [quotes]);
  const paragraphs = useMemo(
    () =>
      buildParagraphs(text, [
        ...mentions.flatMap((m) => (m.range ? [{ id: m.id, start: m.range.start, end: m.range.end }] : [])),
        ...quotes.map((q) => ({ id: `${QUOTE_ID_PREFIX}${q.id}`, start: q.start, end: q.end })),
        ...(focusRange ? [{ id: FOCUS_ID, start: focusRange.start, end: focusRange.end }] : []),
      ]),
    [text, mentions, quotes, focusRange],
  );

  const dismiss = useCallback(() => {
    setPending(null);
    setKind(null);
    setContextValue("");
  }, []);

  function captureSelection() {
    const container = readerRef.current;
    const sel = window.getSelection();
    if (!container || !sel || sel.rangeCount === 0 || sel.isCollapsed) return;
    const range = sel.getRangeAt(0);
    const a = pointToOffset(container, range.startContainer, range.startOffset);
    const b = pointToOffset(container, range.endContainer, range.endOffset);
    if (a === null || b === null) return;
    const slice = sliceSelection(text, a, b);
    if (!slice) return;
    setKind(null);
    setContextValue("");
    setPending({ slice, anchor: anchorFromRect(range.getBoundingClientRect()) });
  }

  function save() {
    if (!pending || !kind) return;
    const value = contextValue.trim();
    const context =
      value === "" ? {} : kind === "account" ? { country: value } : kind === "person" ? { email: value } : { year: value };
    const { slice } = pending;
    startSaving(async () => {
      const res = await addMention({ itemId, kind, rawText: slice.rawText, prefix: slice.prefix, suffix: slice.suffix, context });
      if (res.ok) {
        window.getSelection()?.removeAllRanges();
        dismiss();
        setSelectedId(res.mentionId);
        setNext(
          res.resolution === "dismissed"
            ? { ok: true, rawText: slice.rawText, blocked: res.message } // dropped because the name is blocked
            : { ok: true, rawText: slice.rawText, matchedName: res.resolution === "auto_linked" ? (res.matchedName ?? "a known record") : null },
        );
        requestNavCountsRefresh();
      } else {
        setNext({ ok: false, message: res.message });
      }
    });
  }

  const kindStyle = (kd: MentionKind) =>
    kd === "account"
      ? { bg: "color-mix(in srgb, var(--ai) 12%, transparent)", line: "var(--ai)" }
      : kd === "person"
        ? { bg: "color-mix(in srgb, var(--ink) 9%, transparent)", line: "var(--ink)" }
        : { bg: "var(--fill)", line: "var(--muted)" };

  function selectMention(id: string) {
    setSelectedId(id);
    const el = readerRef.current?.querySelector<HTMLElement>(`[data-mentions~="${id}"]`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  useEffect(() => {
    if (!focusRange) return;
    const el = readerRef.current?.querySelector<HTMLElement>("[data-focus]");
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [focusRange]);

  const contextField = kind ? CONTEXT_FIELD[kind] : null;
  const shortText = pending ? (pending.slice.rawText.length > 60 ? `${pending.slice.rawText.slice(0, 57)}…` : pending.slice.rawText) : "";

  return (
    <PageBody
      left={
        <SectionCard title="The page" about="Select the agency, a person, an event or a sentence with a fact, then say what it is.">
          <div className={k.stack} style={{ gap: "var(--s4)" }}>
            {next && <NextStep next={next} onDismiss={() => setNext(null)} />}
            {text.trim() === "" ? (
              <EmptyState title="No text">This page has no text to read.</EmptyState>
            ) : (
              <div
                ref={readerRef}
                tabIndex={0}
                role="document"
                aria-label="Saved page text"
                onMouseUp={captureSelection}
                onKeyUp={(ev) => {
                  // Keyboard selection (Shift + arrows): ask "What is this?" when Shift is released.
                  if (ev.key === "Shift") captureSelection();
                }}
                className={e.reader}
              >
                {paragraphs.map((p) => (
                  <p key={p.start} style={{ whiteSpace: "pre-wrap", margin: "0 0 var(--s5) 0" }}>
                    {p.segments.map((s) => {
                      const chunk = text.slice(s.start, s.end);
                      const segQuotes = s.ids.map((id) => quoteById.get(id)).filter((q): q is QuoteHighlight => !!q);
                      const mentionIds = s.ids.filter((id) => !id.startsWith(QUOTE_ID_PREFIX) && id !== FOCUS_ID);
                      const focused = s.ids.includes(FOCUS_ID);
                      const quoteStyle = {
                        ...quoteUnderline(segQuotes),
                        ...(focused ? { outline: FOCUS_OUTLINE, outlineOffset: 1, borderRadius: 2 } : {}),
                      };
                      const quoteTitle = [...segQuotes.map((q) => q.title), ...(focused && focusRange ? [focusRange.label] : [])].join("\n");
                      const firstId = mentionIds[0];
                      const first = firstId ? byId.get(firstId) : undefined;
                      if (!first) {
                        return (
                          <span key={s.start} data-start={s.start} data-quotes={segQuotes.length ? segQuotes.map((q) => q.id).join(" ") : undefined} data-focus={focused ? "1" : undefined} title={quoteTitle || undefined} style={quoteStyle}>
                            {chunk}
                          </span>
                        );
                      }
                      const { bg, line } = kindStyle(first.kind);
                      const isSelected = selectedId !== null && mentionIds.includes(selectedId);
                      const dismissed = first.resolution === "dismissed";
                      const settled = first.resolution === "linked" || first.resolution === "auto_linked" || first.resolution === "created";
                      const title = [
                        ...mentionIds
                          .map((id) => byId.get(id))
                          .filter((m): m is MentionView => !!m)
                          .map((m) => `${KIND_LABELS[m.kind]}, ${RESOLUTION_LABELS[m.resolution]}${m.resolved ? `: ${m.resolved.label}` : ""}`),
                        ...(quoteTitle ? [quoteTitle] : []),
                      ].join("\n");
                      return (
                        <mark
                          key={s.start}
                          data-start={s.start}
                          data-mentions={mentionIds.join(" ")}
                          data-focus={focused ? "1" : undefined}
                          title={title}
                          onClick={() => setSelectedId(first.id)}
                          style={{
                            ...quoteStyle,
                            backgroundColor: bg,
                            color: "inherit",
                            borderBottom: `2px ${settled ? "solid" : "dashed"} ${line}`,
                            textDecorationLine: [quoteStyle ? "underline" : null, dismissed ? "line-through" : null].filter(Boolean).join(" ") || undefined,
                            opacity: dismissed ? 0.6 : 1,
                            outline: isSelected ? FOCUS_OUTLINE : mentionIds.length > 1 ? `1px dotted ${line}` : undefined,
                            borderRadius: 2,
                            cursor: "pointer",
                          }}
                        >
                          {chunk}
                        </mark>
                      );
                    })}
                  </p>
                ))}
              </div>
            )}
            {pending && (
              <TextSelectionToolbar anchor={pending.anchor} label="What is this?" onDismiss={dismiss}>
                <span className={k.small}>{`“${shortText}”`}</span>
                {!kind ? (
                  <>
                    <b>What is this?</b>
                    <div className={e.twoCol}>
                      {KIND_ORDER.map((kd) => (
                        <Button key={kd} onClick={() => setKind(kd)}>
                          {KIND_ANSWER[kd]}
                        </Button>
                      ))}
                      {selectionActions.map((a) => (
                        <Button
                          key={a.id}
                          aria-label={a.help ? `${a.label}: ${a.help}` : undefined}
                          onClick={() => {
                            const { start, end, rawText, prefix, suffix } = pending.slice;
                            dismiss();
                            a.onSelect({ start, end, rawText, prefix, suffix });
                          }}
                        >
                          {a.label}
                        </Button>
                      ))}
                    </div>
                  </>
                ) : (
                  <form
                    onSubmit={(ev) => {
                      ev.preventDefault();
                      save();
                    }}
                  >
                    <div className={k.stack} style={{ gap: "var(--s3)" }}>
                      <b>{KIND_ANSWER[kind]}</b>
                      {contextField ? (
                        <label className={k.field}>
                          <span className={k.small}>{contextField.label}</span>
                          <input
                            className={k.control}
                            name="context"
                            value={contextValue}
                            onChange={(ev) => setContextValue(ev.target.value)}
                            placeholder={contextField.placeholder}
                            type={kind === "person" ? "email" : kind === "event" ? "number" : "text"}
                            autoFocus
                          />
                          <span className={k.small}>{contextField.help}</span>
                        </label>
                      ) : null}
                      <div className={e.actions} style={{ justifyContent: "flex-end" }}>
                        <Button variant="text" onClick={() => setKind(null)} disabled={isSaving}>
                          Back
                        </Button>
                        <Button variant="primary" type="submit" disabled={isSaving} aria-busy={isSaving}>
                          Save
                        </Button>
                      </div>
                    </div>
                  </form>
                )}
                <span className={k.small}>Esc to cancel</span>
              </TextSelectionToolbar>
            )}
          </div>
        </SectionCard>
      }
      right={
        <>
          <NamesPanel mentions={mentions} selectedId={selectedId} onSelect={selectMention} />
          {aside}
        </>
      }
    />
  );
}

/** The inline "Next" line after marking a name. */
function NextStep({ next, onDismiss }: { next: NextLine; onDismiss: () => void }) {
  const dismiss = (
    <Button variant="text" onClick={onDismiss}>
      Dismiss
    </Button>
  );
  let title: string;
  let body: ReactNode;
  if (!next.ok) {
    title = "Not saved";
    body = next.message;
  } else if ("blocked" in next) {
    title = `“${next.rawText}” not added`;
    body = next.blocked;
  } else if (next.matchedName) {
    title = `“${next.rawText}” saved`;
    body = `Matched to ${next.matchedName}. Next: highlight a fact about them, or another name.`;
  } else {
    title = `“${next.rawText}” saved`;
    body = (
      <>
        Waiting for a match. You can match it now or after reading the page. <AppLink href={MATCH_HREF}>Match now</AppLink>
      </>
    );
  }
  return (
    <div role={next.ok ? "status" : "alert"}>
      <Banner title={title}>
        <div className={e.actions} style={{ justifyContent: "space-between" }}>
          <span>{body}</span>
          {dismiss}
        </div>
      </Banner>
    </div>
  );
}

/** Side card: the names highlighted on this page and whether each is matched. */
function NamesPanel({
  mentions,
  selectedId,
  onSelect,
}: {
  mentions: MentionView[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const waiting = mentions.filter((m) => m.resolution === "review" || m.resolution === "proposed").length;
  return (
    <SectionCard
      title={`Names on this page (${mentions.length})`}
      about="The agency, people and events you highlighted."
      actions={waiting > 0 ? <AppLink href={MATCH_HREF}>{`Match ${waiting} now`}</AppLink> : undefined}
    >
      {mentions.length === 0 ? (
        <EmptyState title="No names yet">
          Select the agency, a person or an event in the text and say what it is. The page counts as read once something is highlighted.
        </EmptyState>
      ) : (
        <div>
          {mentions.map((m) => {
            const ctx = contextLine(m.context);
            const isWaiting = m.resolution === "review" || m.resolution === "proposed";
            return (
              <div key={m.id} className={e.nameRow} data-selected={selectedId === m.id ? "true" : undefined}>
                <span className={e.meta}>
                  <span className={k.small}>{KIND_LABELS[m.kind]}</span>
                  <span className={k.small}>{RESOLUTION_LABELS[m.resolution]}</span>
                </span>
                <b style={{ overflowWrap: "anywhere" }}>{m.rawText}</b>
                {ctx ? <span className={k.small}>{ctx}</span> : null}
                <div className={e.actions}>
                  {m.resolved ? (
                    m.resolved.href ? (
                      <AppLink href={m.resolved.href}>{`→ ${m.resolved.label}`}</AppLink>
                    ) : (
                      <span>{`→ ${m.resolved.label}`}</span>
                    )
                  ) : isWaiting ? (
                    <AppLink href={MATCH_HREF}>Match now</AppLink>
                  ) : null}
                  {m.range ? (
                    <Button variant="text" onClick={() => onSelect(m.id)} aria-label={`Show “${m.rawText}” in the text`}>
                      Show in text
                    </Button>
                  ) : (
                    <span className={k.small}>Not found in the text</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}

/** The saved text could not be read: the page still shows its header and side cards. */
export function SnapshotMissing({ message, aside }: { message: string; aside: ReactNode }) {
  return (
    <PageBody
      left={
        <SectionCard title="The page">
          <div role="alert">
            <Banner title="The text can't be shown">{message}</Banner>
          </div>
        </SectionCard>
      }
      right={aside}
    />
  );
}
