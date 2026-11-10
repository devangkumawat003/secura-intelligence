"use client";

import { useState, useTransition } from "react";
import {
  ActionList,
  ActionListItem,
  Badge,
  Box,
  Button,
  CheckCircleIcon,
  Dropdown,
  DropdownButton,
  DropdownOverlay,
  EmptyState,
  Link,
  Text,
  TextInput,
} from "@razorpay/blade/components";
import { blockAction } from "@/modules/blocking";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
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
    <Box display="flex" flexDirection="column" gap="spacing.3">
      {rows.length === 0 ? (
        <EmptyState asset={<EmptyStateIcon icon={CheckCircleIcon} />} title={EMPTY[variant].title} description={EMPTY[variant].description} />
      ) : (
        rows.map((r) =>
          r.done ? (
            <DoneCard key={r.id} message={r.done} onGone={() => forget(r.id)} />
          ) : (
            <MatchNameCard key={r.id} card={r.item} variant={variant} onDone={(message) => finish(r.item, message)} />
          ),
        )
      )}
    </Box>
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
    <Box
      display="flex"
      flexDirection="column"
      gap="spacing.4"
      padding="spacing.5"
      borderWidth="thin"
      borderColor="surface.border.gray.muted"
      borderRadius="medium"
    >
      <Box display="flex" flexDirection="column" gap="spacing.2">
        <Box display="flex" gap="spacing.3" alignItems="flex-start" flexWrap="wrap">
          {!newAgency && (
            <Badge size="small" color="neutral">
              {NAME_KIND_WORDS[mention.kind]}
            </Badge>
          )}
          <Text size="small" color="surface.text.gray.muted">
            {newAgency ? "Named on" : "Seen on"}
          </Text>
          <Box flex="1" minWidth="0px">
            {page.id ? (
              <PageTitleLink title={page.title} url={page.url ?? ""} href={`/pages/${page.id}`} />
            ) : (
              <Text size="small">{page.title}</Text>
            )}
          </Box>
          {newAgency && formatDay(mention.createdAt) && (
            <Text size="small" color="surface.text.gray.muted">
              {`on ${formatDay(mention.createdAt) ?? ""}`}
            </Text>
          )}
        </Box>
        {newAgency ? <NewAgencyQuestion mention={mention} best={best} /> : <Question mention={mention} best={best} />}
        <InContext mention={mention} />
      </Box>

      {mode.type === "ask" && newAgency && (
        <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
          <Button icon={ACTION_ICONS.add} variant="primary" isDisabled={isPending} onClick={() => setMode({ type: "new" })}>
            Add to the universe
          </Button>
          <Button icon={ACTION_ICONS.search} variant="secondary" isDisabled={isPending} onClick={() => setMode({ type: "other" })}>
            It&apos;s an existing one
          </Button>
          <Button icon={ACTION_ICONS.reject} variant="secondary" isDisabled={isPending} onClick={() => setMode({ type: "dismiss" })}>
            Not relevant
          </Button>
          <Dropdown>
            <DropdownButton variant="tertiary" size="small" isDisabled={isPending}>
              Block
            </DropdownButton>
            <DropdownOverlay>
              <ActionList>
                {[
                  <ActionListItem
                    key="block"
                    value="block"
                    title={BLOCK_STRENGTH_WORDS.block.action}
                    description={BLOCK_STRENGTH_WORDS.block.hint}
                    onClick={() => blockName("block")}
                  />,
                  <ActionListItem
                    key="never"
                    value="never"
                    title={BLOCK_STRENGTH_WORDS.never.action}
                    description={BLOCK_STRENGTH_WORDS.never.hint}
                    onClick={() => blockName("never")}
                  />,
                ]}
              </ActionList>
            </DropdownOverlay>
          </Dropdown>
        </Box>
      )}

      {mode.type === "ask" && !newAgency && (
        <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
          {best ? (
            <>
              <Button icon={ACTION_ICONS.accept} variant="primary" isLoading={isPending} onClick={() => yesSame(best)}>
                Yes, same
              </Button>
              <Button icon={ACTION_ICONS.reject} variant="secondary" isDisabled={isPending} onClick={() => setMode({ type: "new" })}>
                No, it&apos;s new
              </Button>
            </>
          ) : (
            <Button icon={ACTION_ICONS.add} variant="primary" isDisabled={isPending} onClick={() => setMode({ type: "new" })}>
              Add as new
            </Button>
          )}
          <Button icon={ACTION_ICONS.reject} variant="secondary" isDisabled={isPending} onClick={() => setMode({ type: "dismiss" })}>
            Not relevant
          </Button>
          <Button icon={ACTION_ICONS.never} variant="secondary" isDisabled={isPending} onClick={() => blockName("never")}>
            Never show this name again
          </Button>
          <Dropdown>
            <DropdownButton variant="tertiary" size="small" isDisabled={isPending}>
              More
            </DropdownButton>
            <DropdownOverlay>
              <ActionList>
                {[
                  <ActionListItem
                    key="block"
                    value="block"
                    title="Block this name"
                    description={BLOCK_STRENGTH_WORDS.block.hint}
                    onClick={() => blockName("block")}
                  />,
                ]}
              </ActionList>
            </DropdownOverlay>
          </Dropdown>
          <Link icon={ACTION_ICONS.search} variant="button" size="small" onClick={() => setMode({ type: "other" })} isDisabled={isPending}>
            {best ? "It's someone else" : "We know it under another name"}
          </Link>
        </Box>
      )}

      {mode.type === "other" && (
        <Box display="flex" flexDirection="column" gap="spacing.3">
          {mention.candidates.length > (newAgency ? 0 : 1) && (
            <Box display="flex" flexDirection="column" gap="spacing.2">
              <Text size="small" color="surface.text.gray.muted">
                Other close matches
              </Text>
              <Box display="flex" gap="spacing.2" flexWrap="wrap">
                {mention.candidates.slice(newAgency ? 0 : 1).map((c) => (
                  <Button
                    key={`${c.targetId ?? ""}-${c.seriesId ?? ""}-${c.label}`}
                    size="small"
                    variant="secondary"
                    isDisabled={isPending}
                    onClick={() => yesSame(c)}
                  >
                    {`${c.label} (${alikePercent(c.score)})`}
                  </Button>
                ))}
              </Box>
            </Box>
          )}
          <OtherSearch mention={mention} busy={isPending} onLink={link} onNewEdition={(series) => setMode({ type: "new", series })} />
          <Box>
            <Button icon={ACTION_ICONS.back} size="small" variant="tertiary" onClick={backToAsk}>
              Back
            </Button>
          </Box>
        </Box>
      )}

      {mode.type === "new" && mention.kind === "account" && (
        <CreateOrganisationForm mention={mention} onDone={finish} onCancel={backToAsk} />
      )}
      {mode.type === "new" && mention.kind === "person" && (
        <CreatePersonForm mention={mention} pageAccounts={pageAccounts} onDone={finish} onCancel={backToAsk} />
      )}
      {mode.type === "new" && mention.kind === "event" && (
        <CreateEventForm mention={mention} initialSeries={mode.series ?? null} onDone={finish} onCancel={backToAsk} />
      )}

      {mode.type === "dismiss" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            dismiss();
          }}
        >
          <Box display="flex" flexDirection="column" gap="spacing.3">
            <TextInput
              label="Why is it not relevant?"
              placeholder="Not an agency · wrong words highlighted · not about drones"
              value={reason}
              onChange={({ value }) => setReason(value ?? "")}
              maxCharacters={500}
              autoFocus
            />
            <Box display="flex" gap="spacing.3">
              <Button icon={ACTION_ICONS.setAside} type="submit" variant="secondary" color="negative" isLoading={isPending}>
                Set aside
              </Button>
              <Button variant="tertiary" isDisabled={isPending} onClick={backToAsk}>
                Cancel
              </Button>
            </Box>
          </Box>
        </form>
      )}

      <ResultAlert result={result} onDismiss={() => setResult(null)} />
    </Box>
  );
}

/** New agencies: the name in large type, and the closest one we have, if any. */
function NewAgencyQuestion({ mention, best }: { mention: QueueMention; best: Candidate | null }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.1" minWidth="0px">
      <Text size="large" weight="semibold">{`“${mention.rawText}”`}</Text>
      {best && (
        <Text size="small" color="surface.text.gray.muted">
          {`Closest we have: ${best.label} (${alikePercent(best.score)})`}
        </Text>
      )}
    </Box>
  );
}

/** The one question on the card, with or without a best match. */
function Question({ mention, best }: { mention: QueueMention; best: Candidate | null }) {
  if (!best) {
    return (
      <Text size="large">
        {"We don't know "}
        <Text as="span" size="large" weight="semibold">{`“${mention.rawText}”`}</Text>
        {" yet."}
      </Text>
    );
  }
  return (
    <Box display="flex" flexDirection="column" gap="spacing.1">
      <Text size="large">
        {"Is "}
        <Text as="span" size="large" weight="semibold">{`“${mention.rawText}”`}</Text>
        {" the same as "}
        <Text as="span" size="large" weight="semibold">
          {best.label}
        </Text>
        {`? (${alikePercent(best.score)})`}
      </Text>
      {best.detail && (
        <Text size="small" color="surface.text.gray.muted">
          {best.detail}
        </Text>
      )}
    </Box>
  );
}

/** The sentence around the name on the page: "…words before NAME words after…". */
function InContext({ mention }: { mention: QueueMention }) {
  if (!mention.prefix && !mention.suffix) return null;
  return (
    <Text size="small" color="surface.text.gray.muted">
      {mention.prefix ? `…${mention.prefix} ` : ""}
      <Text as="span" size="small" weight="semibold" color="surface.text.gray.normal">
        {mention.rawText}
      </Text>
      {mention.suffix ? ` ${mention.suffix}…` : ""}
    </Text>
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
        <Box display="flex" gap="spacing.2" flexWrap="wrap" marginTop="spacing.2">
          {s.editions.map((e) => (
            <Button icon={ACTION_ICONS.accept} key={e.id} size="small" variant="secondary" isDisabled={busy} onClick={() => onLink(e.id, `${s.name} ${e.label}`)}>
              {`It's the ${e.label} one`}
            </Button>
          ))}
          <Button icon={ACTION_ICONS.add} size="small" variant="tertiary" onClick={() => onNewEdition({ id: s.id, name: s.name })}>
            Another year
          </Button>
        </Box>
      )}
    />
  );
}
