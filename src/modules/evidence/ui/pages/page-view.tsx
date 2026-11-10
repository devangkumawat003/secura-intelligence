"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition, type CSSProperties, type ReactNode } from "react";
import { Alert, ArrowLeftIcon, Badge, Box, Button, Divider, EmptyState, FileTextIcon, Heading, LayersIcon, Link, Text, TextInput, useTheme } from "@razorpay/blade/components";
import { useRouter } from "next/navigation";
import { BlockButton } from "@/modules/blocking";
import { ReadWithAiButton, TranslateButton } from "@/modules/extraction";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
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
  RESOLUTION_COLOR,
  RESOLUTION_LABELS,
  TIER_COLOR,
  TIER_HELP,
  TIER_LABELS,
  formatDay,
  shortUrl,
} from "./labels";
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
  const router = useRouter();
  const newerId = page.supersededBy?.id ?? "";
  const meta = [
    page.publisher ?? shortUrl(page.url),
    page.publishDate ? `published ${formatDay(page.publishDate)}` : null,
    `added ${formatDay(page.fetchedAt) ?? "recently"}`,
  ].filter(Boolean);

  return (
    <Box display="flex" flexDirection="column" gap="spacing.4" marginBottom="spacing.6">
      <Box>
        <AppLink href="/todo" size="small" icon={ArrowLeftIcon}>
          To do
        </AppLink>
      </Box>
      <Box>
        <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
          Saved page
        </Text>
        <Box marginTop="spacing.2">
          <Heading as="h1" size="large">
            {page.title}
          </Heading>
        </Box>
        <Box marginTop="spacing.2">
          <Text size="small" color="surface.text.gray.muted">
            {meta.join(" · ")}
          </Text>
        </Box>
        {about.length > 0 && (
          <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap" marginTop="spacing.2">
            <Text size="small" color="surface.text.gray.muted">
              About
            </Text>
            {about.map((a) => (
              <AppLink key={a.id} href={`/accounts/${a.id}`} size="small">
                {a.name}
              </AppLink>
            ))}
          </Box>
        )}
        {aiLine && (
          <Box marginTop="spacing.1">
            <Text size="small" color="surface.text.gray.muted">
              {aiLine}
            </Text>
          </Box>
        )}
      </Box>
      <Box display="flex" flexWrap="wrap" alignItems="center" gap="spacing.3">
        <Badge color={TIER_COLOR[page.tier]} size="small">
          {TIER_LABELS[page.tier]}
        </Badge>
        {page.origin && page.derivation && (
          <Box display="flex" gap="spacing.2" alignItems="center" minWidth="0px" maxWidth="100%">
            <Badge color="notice" size="small">
              {DERIVATION_LABELS[page.derivation]}
            </Badge>
            <Box minWidth="0px">
              <PageTitleLink title={page.origin.title} url={page.origin.url} href={`/pages/${page.origin.id}`} />
            </Box>
          </Box>
        )}
        {internalSourceLabel(page.url) ? (
          <Text size="small" color="surface.text.gray.muted">
            {[
              internalSourceLabel(page.url),
              page.capture?.from ? `from ${page.capture.from}` : null,
              page.capture?.writtenBy ? `written by ${page.capture.writtenBy}` : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </Text>
        ) : (
          <>
            <Link icon={ACTION_ICONS.external} iconPosition="right" href={page.url} target="_blank" rel="noreferrer noopener" size="small">
              Open the original
            </Link>
            {/* Block / Never this website (owner decision 6); looks up its own state. */}
            <ReadWithAiButton itemId={page.id} />
            {offerTranslation && <TranslateButton itemId={page.id} hasTranslation={false} />}
            <BlockButton target={{ kind: "website", url: page.url }} size="small" />
          </>
        )}
      </Box>
      <Text size="xsmall" color="surface.text.gray.muted">
        {TIER_HELP[page.tier]}
      </Text>
      {page.supersededBy && (
        <Alert
          color="notice"
          emphasis="subtle"
          isFullWidth
          isDismissible={false}
          title="This page has changed since"
          description="A newer version of this page was saved. Highlight names and facts on the newest one."
          actions={{ primary: { text: "Open the newer version", onClick: () => router.push(`/pages/${newerId}`) } }}
        />
      )}
      {page.supersedes && (
        <Box display="flex" gap="spacing.2" alignItems="baseline">
          <Box flexShrink={0}>
            <Text size="small" color="surface.text.gray.muted">
              Older version:
            </Text>
          </Box>
          <Box minWidth="0px">
            <PageTitleLink title={page.supersedes.title} url={page.supersedes.url} href={`/pages/${page.supersedes.id}`} />
          </Box>
        </Box>
      )}
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Reader: the saved text, highlights, "What is this?"
// ---------------------------------------------------------------------------

/** Two-column body: the text on the left, side cards on the right. */
export function PageBody({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <Box display="grid" gridTemplateColumns={{ base: "1fr", l: "minmax(0, 3fr) minmax(320px, 2fr)" }} gap="spacing.6" alignItems="start">
      <Box display="flex" flexDirection="column" gap="spacing.6" minWidth="0px">
        {left}
      </Box>
      <Box display="flex" flexDirection="column" gap="spacing.6" minWidth="0px">
        {right}
      </Box>
    </Box>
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

/** Underline style for evidence quotes: contradicts (red, wavy) wins over supports (lime, solid). */
function useQuoteUnderline() {
  const { theme } = useTheme();
  return useCallback(
    (qs: readonly QuoteHighlight[]): CSSProperties | undefined => {
      if (qs.length === 0) return undefined;
      const contradicts = qs.some((q) => q.stance === "contradicts");
      const proof = qs.filter((q) => q.stance !== "suggestion");
      // AI suggestions still pending: a tint, no underline (an accepted one is also proof and gets the underline).
      if (proof.length === 0) return { backgroundColor: theme.colors.feedback.background.information.subtle, borderRadius: 2 };
      return {
        backgroundColor: qs.length > proof.length ? theme.colors.feedback.background.information.subtle : undefined,
        textDecorationLine: "underline",
        textDecorationStyle: contradicts ? "wavy" : "solid",
        textDecorationColor: contradicts ? theme.colors.feedback.border.negative.intense : theme.colors.surface.border.primary.normal,
        textDecorationThickness: 2,
        textUnderlineOffset: 5,
        textDecorationSkipInk: "none",
      };
    },
    [theme],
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
  const { theme } = useTheme();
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

  const kindStyle = (k: MentionKind) =>
    k === "account"
      ? { bg: theme.colors.feedback.background.information.subtle, line: theme.colors.feedback.border.information.intense }
      : k === "person"
        ? { bg: theme.colors.surface.background.primary.subtle, line: theme.colors.surface.border.primary.normal }
        : { bg: theme.colors.surface.background.cloud.subtle, line: theme.colors.feedback.border.neutral.intense };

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
          <Box display="flex" flexDirection="column" gap="spacing.4">
            {next && <NextStep next={next} onDismiss={() => setNext(null)} />}
            {text.trim() === "" ? (
              <EmptyState asset={<EmptyStateIcon icon={FileTextIcon} />} title="No text" description="This page has no text to read." />
            ) : (
              <div
                ref={readerRef}
                tabIndex={0}
                role="document"
                aria-label="Saved page text"
                onMouseUp={captureSelection}
                onKeyUp={(e) => {
                  // Keyboard selection (Shift + arrows): ask "What is this?" when Shift is released.
                  if (e.key === "Shift") captureSelection();
                }}
                style={{
                  fontFamily: theme.typography.fonts.family.text,
                  fontSize: `${theme.typography.fonts.size[200]}px`,
                  lineHeight: 1.65,
                  color: theme.colors.surface.text.gray.normal,
                  maxHeight: "75vh",
                  overflowY: "auto",
                  outline: "none",
                  paddingRight: theme.spacing[4],
                }}
              >
                {paragraphs.map((p) => (
                  <p key={p.start} style={{ whiteSpace: "pre-wrap", margin: `0 0 ${theme.spacing[5]}px 0` }}>
                    {p.segments.map((s) => {
                      const chunk = text.slice(s.start, s.end);
                      const segQuotes = s.ids.map((id) => quoteById.get(id)).filter((q): q is QuoteHighlight => !!q);
                      const mentionIds = s.ids.filter((id) => !id.startsWith(QUOTE_ID_PREFIX) && id !== FOCUS_ID);
                      const focused = s.ids.includes(FOCUS_ID);
                      const quoteStyle = {
                        ...quoteUnderline(segQuotes),
                        ...(focused ? { outline: `2px solid ${theme.colors.surface.border.primary.normal}`, outlineOffset: 1, borderRadius: 2 } : {}),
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
                          .map((m) => `${KIND_LABELS[m.kind]} · ${RESOLUTION_LABELS[m.resolution]}${m.resolved ? `: ${m.resolved.label}` : ""}`),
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
                            outline: isSelected ? `2px solid ${theme.colors.surface.border.primary.normal}` : mentionIds.length > 1 ? `1px dotted ${line}` : undefined,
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
                <Text size="small" color="surface.text.gray.muted">{`“${shortText}”`}</Text>
                {!kind ? (
                  <>
                    <Text weight="semibold">What is this?</Text>
                    <Box display="grid" gridTemplateColumns="1fr 1fr" gap="spacing.2">
                      {KIND_ORDER.map((k) => (
                        <Button key={k} variant="secondary" isFullWidth onClick={() => setKind(k)}>
                          {KIND_ANSWER[k]}
                        </Button>
                      ))}
                      {selectionActions.map((a) => (
                        <Button
                          key={a.id}
                          variant="secondary"
                          isFullWidth
                          accessibilityLabel={a.help ? `${a.label}: ${a.help}` : undefined}
                          onClick={() => {
                            const { start, end, rawText, prefix, suffix } = pending.slice;
                            dismiss();
                            a.onSelect({ start, end, rawText, prefix, suffix });
                          }}
                        >
                          {a.label}
                        </Button>
                      ))}
                    </Box>
                  </>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      save();
                    }}
                  >
                    <Box display="flex" flexDirection="column" gap="spacing.3">
                      <Text weight="semibold">{KIND_ANSWER[kind]}</Text>
                      {contextField && (
                        <TextInput
                          label={contextField.label}
                          name="context"
                          size="small"
                          value={contextValue}
                          onChange={({ value }) => setContextValue(value ?? "")}
                          placeholder={contextField.placeholder}
                          helpText={contextField.help}
                          type={kind === "person" ? "email" : kind === "event" ? "number" : "text"}
                          autoFocus
                        />
                      )}
                      <Box display="flex" gap="spacing.2" justifyContent="flex-end">
                        <Button icon={ACTION_ICONS.back} size="small" variant="tertiary" onClick={() => setKind(null)} isDisabled={isSaving}>
                          Back
                        </Button>
                        <Button icon={ACTION_ICONS.save} size="small" variant="primary" type="submit" isLoading={isSaving}>
                          Save
                        </Button>
                      </Box>
                    </Box>
                  </form>
                )}
                <Text size="xsmall" color="surface.text.gray.muted">
                  Esc to cancel
                </Text>
              </TextSelectionToolbar>
            )}
          </Box>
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
  const router = useRouter();
  if (!next.ok) {
    return <Alert color="negative" emphasis="subtle" isFullWidth title="Not saved" description={next.message} onDismiss={onDismiss} />;
  }
  if ("blocked" in next) {
    return (
      <Alert color="notice" emphasis="subtle" isFullWidth title={`“${next.rawText}” not added`} description={next.blocked} onDismiss={onDismiss} />
    );
  }
  if (next.matchedName) {
    return (
      <Alert
        color="positive"
        emphasis="subtle"
        isFullWidth
        title={`“${next.rawText}” saved`}
        description={`Matched to ${next.matchedName}. Next: highlight a fact about them, or another name.`}
        onDismiss={onDismiss}
      />
    );
  }
  return (
    <Alert
      color="information"
      emphasis="subtle"
      isFullWidth
      title={`“${next.rawText}” saved`}
      description="Waiting for a match. You can match it now or after reading the page."
      actions={{ primary: { text: "Match now", onClick: () => router.push(MATCH_HREF) } }}
      onDismiss={onDismiss}
    />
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
      actions={
        waiting > 0 ? (
          <AppLink href={MATCH_HREF} size="small">
            {`Match ${waiting} now`}
          </AppLink>
        ) : undefined
      }
    >
      {mentions.length === 0 ? (
        <EmptyState
          asset={<EmptyStateIcon icon={LayersIcon} />}
          title="No names yet"
          description="Select the agency, a person or an event in the text and say what it is. The page counts as read once something is highlighted."
        />
      ) : (
        <Box display="flex" flexDirection="column">
          {mentions.map((m, i) => {
            const ctx = contextLine(m.context);
            const isWaiting = m.resolution === "review" || m.resolution === "proposed";
            return (
              <Box key={m.id}>
                {i > 0 && <Divider />}
                <Box
                  paddingY="spacing.3"
                  paddingX="spacing.2"
                  display="flex"
                  flexDirection="column"
                  gap="spacing.2"
                  borderRadius="medium"
                  backgroundColor={selectedId === m.id ? "surface.background.gray.moderate" : undefined}
                >
                  <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
                    <Badge size="xsmall" color="neutral">
                      {KIND_LABELS[m.kind]}
                    </Badge>
                    <Badge size="xsmall" color={RESOLUTION_COLOR[m.resolution]}>
                      {RESOLUTION_LABELS[m.resolution]}
                    </Badge>
                  </Box>
                  <Text size="small" weight="semibold">
                    {m.rawText}
                  </Text>
                  {ctx && (
                    <Text size="xsmall" color="surface.text.gray.muted">
                      {ctx}
                    </Text>
                  )}
                  <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
                    {m.resolved ? (
                      m.resolved.href ? (
                        <AppLink href={m.resolved.href} size="small">
                          {`→ ${m.resolved.label}`}
                        </AppLink>
                      ) : (
                        <Text size="small">{`→ ${m.resolved.label}`}</Text>
                      )
                    ) : isWaiting ? (
                      <AppLink href={MATCH_HREF} size="small">
                        Match now
                      </AppLink>
                    ) : null}
                    {m.range ? (
                      <Button size="xsmall" variant="tertiary" onClick={() => onSelect(m.id)} accessibilityLabel={`Show “${m.rawText}” in the text`}>
                        Show in text
                      </Button>
                    ) : (
                      <Text size="xsmall" color="feedback.text.notice.intense">
                        Not found in the text
                      </Text>
                    )}
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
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
          <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} title="The text can't be shown" description={message} />
        </SectionCard>
      }
      right={aside}
    />
  );
}
