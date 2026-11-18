"use client";

import { useState, useTransition } from "react";
import { Button, EmptyState, Popover } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { blockAction } from "@/modules/blocking";
import { Card } from "@/shared/ui/card";
import { DoneCard, useDoneItems } from "@/shared/ui/done-card";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { BLOCK_DONE_WORDS, BLOCK_STRENGTH_WORDS, DONE_WORDS, NAME_KIND_WORDS, alikePercent } from "@/shared/ui/words";
import {
  dismissMentionAction,
  linkMentionAction,
  searchAccountsAction,
  searchEventsAction,
  searchPeopleAction,
} from "../../server/resolve/actions";
import type { Candidate, MatchCard, QueueMention, ResolveActionResult } from "../../server/resolve/types";
import { formatDay } from "../pages/labels";
import { CreateEventForm } from "./create-event-form";
import { CreateOrganisationForm } from "./create-organisation-form";
import { CreatePersonForm } from "./create-person-form";
import ev from "../evidence.module.css";
import { RecordSearch, ResultAlert } from "./fields";

/** A card may carry its page's web address (for the title link). */
type CardInput = MatchCard & { page: MatchCard["page"] & { url?: string | null } };

/**
 * "match": To do › All items › Match names (any kind of name).
 * "new-agency": To do › New agencies (organisation names we don't have yet):
 * Add to the universe · It's an existing one · Not relevant · Block / Never.
 */
export type MatchCardVariant = "match" | "new-agency";

const cardId = (c: CardInput) => c.mention.id;

const EMPTY: Record<MatchCardVariant, { title: string; description: string }> = {
  match: { title: "All names are matched", description: "Open a page and highlight the agency and people in it." },
  "new-agency": {
    title: "No new agencies waiting",
    description: "When a page names an organisation we don't have yet, it shows up here.",
  },
};

/**
 * To do › ② Match names: one card per waiting name. When a name is done, its
 * card turns into a short confirmation in place, then fades away.
 */
export function MatchCards({ cards, variant = "match" }: { cards: readonly CardInput[]; variant?: MatchCardVariant }) {
  const { rows, markDone, forget } = useDoneItems(cards, cardId);

  function finish(card: CardInput, message: string) {
    markDone(card, message);
    requestNavCountsRefresh();
  }

  return (
    <div className={ev.list}>
      {rows.length === 0 ? (
        <EmptyState title={EMPTY[variant].title}>{EMPTY[variant].description}</EmptyState>
      ) : (
        rows.map((r) =>
          r.done ? (
            <DoneCard key={r.id} message={r.done} onGone={() => forget(r.id)} />
          ) : (
            <MatchNameCard key={r.id} card={r.item} variant={variant} onDone={(message) => finish(r.item, message)} />
          ),
        )
      )}
    </div>
  );
}

/** A small menu of block choices (title + one-line hint each). */
function BlockMenu({ label, items, disabled }: { label: string; items: { key: string; title: string; hint: string; onClick: () => void }[]; disabled: boolean }) {
  if (disabled) {
    return (
      <Button variant="text" disabled>
        {label}
      </Button>
    );
  }
  return (
    <Popover label={label} button={label} align="left">
      <div className={k.stack} style={{ gap: 2 }}>
        {items.map((i) => (
          <button key={i.key} type="button" className={ev.menuItem} onClick={i.onClick}>
            <span>{i.title}</span>
            <span className={k.small}>{i.hint}</span>
          </button>
        ))}
      </div>
    </Popover>
  );
}

type Mode = { type: "ask" } | { type: "other" } | { type: "new"; series?: { id: string; name: string } } | { type: "dismiss" };

/** "Is “GRT” the same as Guarda Regional do Tejo? (92% alike)" + where it was seen + 1–3 big buttons. */
function MatchNameCard({
  card,
  variant,
  onDone,
}: {
  card: CardInput;
  variant: MatchCardVariant;
  onDone: (message: string) => void;
}) {
  const newAgency = variant === "new-agency";
  const { mention, page, pageAccounts } = card;
  const best = mention.candidates[0] ?? null;
  const [mode, setMode] = useState<Mode>({ type: "ask" });
  const [reason, setReason] = useState("");
  const [result, setResult] = useState<ResolveActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  /** Done → the card shows `doneMessage` (or the server's message) in its place. */
  const finish = (r: ResolveActionResult, doneMessage?: string) => {
    if (r.ok) onDone(doneMessage ?? r.message);
    else setResult(r);
  };

  function link(targetId: string, label: string) {
    setResult(null);
    // Organisations: the spelling on the page is kept as another name, silently.
    startTransition(async () =>
      finish(
        await linkMentionAction({ mentionId: mention.id, targetId, addAlias: mention.kind === "account" }),
        DONE_WORDS.nameMatched(mention.rawText, label),
      ),
    );
  }

  function yesSame(c: Candidate) {
    if (c.targetId) link(c.targetId, c.label);
    else if (c.seriesId) setMode({ type: "new", series: { id: c.seriesId, name: c.label } }); // event known, this year's one not yet
  }

  function dismiss() {
    if (reason.trim().length < 3) {
      setResult({ ok: false, message: "Say in a few words why it is not relevant." });
      return;
    }
    setResult(null);
    startTransition(async () =>
      finish(await dismissMentionAction({ mentionId: mention.id, reason: reason.trim() }), DONE_WORDS.nameNotRelevant(mention.rawText)),
    );
  }

  /**
   * "Never show this name again" / "Block this name": set the name aside
   * (same dismiss as Not relevant), then block this spelling so it does not
   * come back (Never: dropped silently; Block: waits in To do › Came back).
   */
  function blockName(strength: "block" | "never") {
    setResult(null);
    startTransition(async () => {
      const dismissed = await dismissMentionAction({
        mentionId: mention.id,
        reason: strength === "never" ? "Never show this name again" : "Blocked this name",
      });
      if (!dismissed.ok) {
        setResult(dismissed);
        return;
      }
      const blocked = await blockAction({
        target: { kind: "name_spelling", entityKind: mention.kind, text: mention.rawText, country: mention.context.country },
        strength,
        reason: "not_relevant",
      });
      onDone(
        blocked.ok
          ? strength === "never"
            ? BLOCK_DONE_WORDS.never(mention.rawText)
            : BLOCK_DONE_WORDS.blocked(mention.rawText)
          : `${DONE_WORDS.nameNotRelevant(mention.rawText)} It could not be blocked: ${blocked.message}`,
      );
    });
  }

  const backToAsk = () => {
    setMode({ type: "ask" });
    setResult(null);
  };

  return (
    <Card>
      <div className={k.stack} style={{ gap: "var(--s2)" }}>
        <div className={ev.meta} style={{ alignItems: "flex-start" }}>
          {!newAgency ? <span className={k.small} style={{ fontWeight: 600 }}>{NAME_KIND_WORDS[mention.kind]}</span> : null}
          <span className={k.small}>{newAgency ? "Named on" : "Seen on"}</span>
          <span style={{ flex: 1, minWidth: 0 }}>
            {page.id ? <PageTitleLink title={page.title} url={page.url ?? ""} href={`/pages/${page.id}`} /> : <span className={k.small}>{page.title}</span>}
          </span>
          {newAgency && formatDay(mention.createdAt) ? <span className={k.small}>{`on ${formatDay(mention.createdAt) ?? ""}`}</span> : null}
        </div>
        {newAgency ? <NewAgencyQuestion mention={mention} best={best} /> : <Question mention={mention} best={best} />}
        <InContext mention={mention} />
      </div>

      {mode.type === "ask" && newAgency ? (
        <div className={ev.actions}>
          <Button variant="primary" disabled={isPending} onClick={() => setMode({ type: "new" })}>
            Add to the universe
          </Button>
          <Button disabled={isPending} onClick={() => setMode({ type: "other" })}>
            It&apos;s an existing one
          </Button>
          <Button disabled={isPending} onClick={() => setMode({ type: "dismiss" })}>
            Not relevant
          </Button>
          <BlockMenu
            label="Block"
            disabled={isPending}
            items={[
              { key: "block", title: BLOCK_STRENGTH_WORDS.block.action, hint: BLOCK_STRENGTH_WORDS.block.hint, onClick: () => blockName("block") },
              { key: "never", title: BLOCK_STRENGTH_WORDS.never.action, hint: BLOCK_STRENGTH_WORDS.never.hint, onClick: () => blockName("never") },
            ]}
          />
        </div>
      ) : null}

      {mode.type === "ask" && !newAgency ? (
        <div className={ev.actions}>
          {best ? (
            <>
              <Button variant="primary" disabled={isPending} aria-busy={isPending} onClick={() => yesSame(best)}>
                Yes, same
              </Button>
              <Button disabled={isPending} onClick={() => setMode({ type: "new" })}>
                No, it&apos;s new
              </Button>
            </>
          ) : (
            <Button variant="primary" disabled={isPending} onClick={() => setMode({ type: "new" })}>
              Add as new
            </Button>
          )}
          <Button disabled={isPending} onClick={() => setMode({ type: "dismiss" })}>
            Not relevant
          </Button>
          <Button disabled={isPending} onClick={() => blockName("never")}>
            Never show this name again
          </Button>
          <BlockMenu
            label="More"
            disabled={isPending}
            items={[{ key: "block", title: "Block this name", hint: BLOCK_STRENGTH_WORDS.block.hint, onClick: () => blockName("block") }]}
          />
          <Button variant="text" onClick={() => setMode({ type: "other" })} disabled={isPending}>
            {best ? "It's someone else" : "We know it under another name"}
          </Button>
        </div>
      ) : null}

      {mode.type === "other" ? (
        <div className={k.stack} style={{ gap: "var(--s3)" }}>
          {mention.candidates.length > (newAgency ? 0 : 1) ? (
            <div className={k.stack} style={{ gap: "var(--s2)" }}>
              <span className={k.small}>Other close matches</span>
              <div className={ev.actions}>
                {mention.candidates.slice(newAgency ? 0 : 1).map((c) => (
                  <Button key={`${c.targetId ?? ""}-${c.seriesId ?? ""}-${c.label}`} disabled={isPending} onClick={() => yesSame(c)}>
                    {`${c.label} (${alikePercent(c.score)})`}
                  </Button>
                ))}
              </div>
            </div>
          ) : null}
          <OtherSearch mention={mention} busy={isPending} onLink={link} onNewEdition={(series) => setMode({ type: "new", series })} />
          <div>
            <Button variant="text" onClick={backToAsk}>
              Back
            </Button>
          </div>
        </div>
      ) : null}

      {mode.type === "new" && mention.kind === "account" ? <CreateOrganisationForm mention={mention} onDone={finish} onCancel={backToAsk} /> : null}
      {mode.type === "new" && mention.kind === "person" ? (
        <CreatePersonForm mention={mention} pageAccounts={pageAccounts} onDone={finish} onCancel={backToAsk} />
      ) : null}
      {mode.type === "new" && mention.kind === "event" ? (
        <CreateEventForm mention={mention} initialSeries={mode.series ?? null} onDone={finish} onCancel={backToAsk} />
      ) : null}

      {mode.type === "dismiss" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            dismiss();
          }}
        >
          <div className={k.stack} style={{ gap: "var(--s3)" }}>
            <label className={k.field}>
              <span className={k.small}>Why is it not relevant?</span>
              <input
                className={k.control}
                placeholder="Not an agency · wrong words highlighted · not about drones"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                maxLength={500}
                autoFocus
              />
            </label>
            <div className={ev.actions}>
              <Button type="submit" danger disabled={isPending} aria-busy={isPending}>
                Set aside
              </Button>
              <Button variant="text" disabled={isPending} onClick={backToAsk}>
                Cancel
              </Button>
            </div>
          </div>
        </form>
      ) : null}

      <ResultAlert result={result} onDismiss={() => setResult(null)} />
    </Card>
  );
}

/** New agencies: the name in large type, and the closest one we have, if any. */
function NewAgencyQuestion({ mention, best }: { mention: QueueMention; best: Candidate | null }) {
  return (
    <div className={k.stack} style={{ gap: 2, minWidth: 0 }}>
      <b className={ev.bigLine}>{`“${mention.rawText}”`}</b>
      {best ? <span className={k.small}>{`Closest we have: ${best.label} (${alikePercent(best.score)})`}</span> : null}
    </div>
  );
}

/** The one question on the card, with or without a best match. */
function Question({ mention, best }: { mention: QueueMention; best: Candidate | null }) {
  if (!best) {
    return (
      <p className={ev.bigLine}>
        {"We don't know "}
        <b>{`“${mention.rawText}”`}</b>
        {" yet."}
      </p>
    );
  }
  return (
    <div className={k.stack} style={{ gap: 2 }}>
      <p className={ev.bigLine}>
        {"Is "}
        <b>{`“${mention.rawText}”`}</b>
        {" the same as "}
        <b>{best.label}</b>
        {`? (${alikePercent(best.score)})`}
      </p>
      {best.detail ? <span className={k.small}>{best.detail}</span> : null}
    </div>
  );
}

/** The sentence around the name on the page: "…words before NAME words after…". */
function InContext({ mention }: { mention: QueueMention }) {
  if (!mention.prefix && !mention.suffix) return null;
  return (
    <span className={k.small} style={{ overflowWrap: "anywhere" }}>
      {mention.prefix ? `…${mention.prefix} ` : ""}
      <b style={{ color: "var(--ink)" }}>{mention.rawText}</b>
      {mention.suffix ? ` ${mention.suffix}…` : ""}
    </span>
  );
}

/** "It's someone else": search the records of the right kind. */
function OtherSearch({
  mention,
  busy,
  onLink,
  onNewEdition,
}: {
  mention: QueueMention;
  busy: boolean;
  onLink: (targetId: string, label: string) => void;
  onNewEdition: (series: { id: string; name: string }) => void;
}) {
  if (mention.kind === "account") {
    return (
      <RecordSearch
        label="Find the organisation"
        placeholder="Name, or another name it goes by"
        initialQuery={mention.rawText}
        search={searchAccountsAction}
        actionText="This one"
        onPick={(o) => onLink(o.id, o.name)}
      />
    );
  }
  if (mention.kind === "person") {
    return (
      <RecordSearch
        label="Find the person"
        placeholder="Full name"
        initialQuery={mention.rawText}
        search={searchPeopleAction}
        actionText="This one"
        onPick={(o) => onLink(o.id, o.name)}
      />
    );
  }
  return (
    <RecordSearch
      label="Find the event"
      placeholder="Event name"
      initialQuery={mention.eventName ?? mention.rawText}
      search={searchEventsAction}
      actionText="Choose"
      onPick={() => undefined}
      renderExtra={(s) => (
        <div className={ev.actions} style={{ marginTop: "var(--s2)" }}>
          {s.editions.map((ed) => (
            <Button key={ed.id} disabled={busy} onClick={() => onLink(ed.id, `${s.name} ${ed.label}`)}>
              {`It's the ${ed.label} one`}
            </Button>
          ))}
          <Button variant="text" onClick={() => onNewEdition({ id: s.id, name: s.name })}>
            Another year
          </Button>
        </div>
      )}
    />
  );
}
