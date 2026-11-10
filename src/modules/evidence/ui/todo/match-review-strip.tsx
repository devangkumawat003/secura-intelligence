"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ActionList, ActionListItem, Alert, Badge, Box, Button, Checkbox, Divider, Dropdown, DropdownOverlay, SelectInput, Text } from "@razorpay/blade/components";
import { AGENCY_TYPES, AGENCY_TYPE_LABELS, type AgencyType } from "@/modules/accounts";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { SectionCard } from "@/shared/ui/section-card";
import { INBOX_WORDS, SUGGESTION_WORDS } from "@/shared/ui/words";
import { createAccountsFromPendingNamesAction, dismissPendingNameAction, type BulkCreateResult } from "../../server/resolve/actions";

const QUESTION_WORDS: Record<string, string> = { dock: "dock", stage: "stage", money: "money", people: "who leads", date: "dates" };

/** One pending name (a spelling and country) with its pages and parked suggestions (v_pending_names). */
export type PendingName = {
  key: string;
  name: string;
  /** The English name the reader gave (null when the name is English already). */
  nameEnglish: string | null;
  /** The agency's own website, when the page stated it. */
  domain: string | null;
  /** Which questions the parked suggestions answer (dock, stage, money, people, date). */
  questions: string[];
  country: string | null;
  mentionIds: string[];
  pages: { id: string; title: string }[];
  parked: number;
  bestScore: number | null;
  hasCandidate: boolean;
  suggestedAgencyType: string | null;
  firstSeenOn: string;
};

/** Inbox › Match review: names the AI found that match no account; Add / Approve selected / Add all shown / Not relevant. */
export function MatchReviewStrip({ names, total }: { names: readonly PendingName[]; total: number }) {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<BulkCreateResult | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [dismissing, setDismissing] = useState<PendingName | null>(null);
  const router = useRouter();
  const done = (r: BulkCreateResult) => {
    setMessage(r);
    if (r.ok) {
      setSelected(new Set());
      requestNavCountsRefresh();
      router.refresh();
    }
  };
  // The type a person picked on the row wins; else the suggested one (only real public-safety types count).
  const [picked, setPicked] = useState<Record<string, AgencyType>>({});
  const typeOf = (n: PendingName): AgencyType | null =>
    picked[n.key] ?? ((AGENCY_TYPES as readonly string[]).includes(n.suggestedAgencyType ?? "") ? (n.suggestedAgencyType as AgencyType) : null);
  const add = (list: readonly PendingName[]) =>
    start(async () => done(await createAccountsFromPendingNamesAction({ rows: list.map((n) => ({ mentionIds: n.mentionIds, agencyType: typeOf(n) })) })));
  // Add all / Approve selected take only names with a type and no close match; the rest wait for a person.
  const ready = (n: PendingName) => !(n.bestScore !== null && n.bestScore > 0.6) && typeOf(n) !== null;
  const addable = names.filter(ready);
  const untyped = names.filter((n) => typeOf(n) === null).length;
  return (
    <SectionCard title={`${INBOX_WORDS.matchReview} · ${total}`} about="Names the AI found on pages that match no account you hold. Their suggestions wait underneath and follow the account you choose. A name that looks like an account you already have is held for a look.">
      {names.length === 0 ? (
        <Text size="small" color="surface.text.gray.muted">No name is waiting.</Text>
      ) : (
        <Box display="flex" flexDirection="column" gap="spacing.3">
          <Box display="flex" gap="spacing.3" flexWrap="wrap" alignItems="center">
            <Button icon={ACTION_ICONS.add} size="small" variant="primary" isLoading={isPending} isDisabled={selected.size === 0} onClick={() => add(names.filter((n) => selected.has(n.key) && ready(n)))}>
              {`${INBOX_WORDS.addSelected} (${selected.size})`}
            </Button>
            <Button icon={ACTION_ICONS.add} size="small" variant="secondary" isLoading={isPending} isDisabled={addable.length === 0} onClick={() => add(addable)}>
              {`${INBOX_WORDS.addAll} (${addable.length})`}
            </Button>
            <Button size="small" variant="tertiary" onClick={() => setSelected(selected.size === names.length ? new Set() : new Set(names.map((n) => n.key)))}>
              {selected.size === names.length ? "Clear selection" : "Select all"}
            </Button>
            <AppLink href="/todo?show=new-agencies" size="small">
              One at a time (existing account, parent, website)
            </AppLink>
          </Box>
          {untyped > 0 && (
            <Text size="xsmall" color="surface.text.gray.muted">
              {`${untyped} name${untyped === 1 ? "" : "s"} without a public-safety type wait${untyped === 1 ? "s" : ""}: choose a type on the row to add ${untyped === 1 ? "it" : "them"}, or mark ${untyped === 1 ? "it" : "them"} not relevant.`}
            </Text>
          )}
          {message && <Alert color={message.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={message.message} />}
          {names.map((n, i) => {
            const strong = n.bestScore !== null && n.bestScore > 0.6;
            const type = typeOf(n);
            return (
              <Box key={n.key}>
                {i > 0 && <Divider />}
                <Box display="flex" alignItems="flex-start" gap="spacing.3" paddingY="spacing.3" flexWrap="wrap">
                  <Checkbox isChecked={selected.has(n.key)} isDisabled={strong || type === null} onChange={({ isChecked }) => setSelected((s) => { const next = new Set(s); if (isChecked) next.add(n.key); else next.delete(n.key); return next; })}>
                    {n.nameEnglish ? `${n.name} — ${n.nameEnglish}` : n.name}
                  </Checkbox>
                  <Box flex="1" minWidth="min(240px, 100%)" display="flex" flexDirection="column" gap="spacing.1">
                    <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
                      <Text size="xsmall" color="surface.text.gray.muted">
                        {[n.country, type ? AGENCY_TYPE_LABELS[type] : null, n.domain].filter(Boolean).join(" · ") || "country unknown"}
                      </Text>
                      {n.questions.length > 0 && <Text size="xsmall" color="surface.text.gray.muted">{`found: ${n.questions.map((q) => QUESTION_WORDS[q] ?? q).join(", ")}`}</Text>}
                      <Badge size="xsmall" color={n.parked ? "information" : "neutral"}>{`${n.parked} ${n.parked === 1 ? SUGGESTION_WORDS.one : SUGGESTION_WORDS.many}`}</Badge>
                      {strong && <Badge size="xsmall" color="notice">{`${INBOX_WORDS.needsReview}: looks like an account you hold (${Math.round((n.bestScore ?? 0) * 100)}%)`}</Badge>}
                    </Box>
                    <Box display="flex" gap="spacing.2" flexWrap="wrap">
                      {n.pages.slice(0, 3).map((p) => (
                        <AppLink key={p.id} href={`/pages/${p.id}`} size="xsmall">
                          {p.title.length > 60 ? `${p.title.slice(0, 57)}…` : p.title}
                        </AppLink>
                      ))}
                      {n.pages.length > 3 && <Text size="xsmall" color="surface.text.gray.muted">{`+${n.pages.length - 3} pages`}</Text>}
                      <Text size="xsmall" color="surface.text.gray.muted">{`first seen ${n.firstSeenOn}`}</Text>
                    </Box>
                  </Box>
                  <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
                    {!strong && type === null && (
                      <Box width="220px" maxWidth="100%">
                        <Dropdown selectionType="single">
                          <SelectInput
                            accessibilityLabel={`What kind of organisation is ${n.name}?`}
                            size="small"
                            placeholder="Choose a type"
                            onChange={({ values }) => {
                              const v = values[0] as AgencyType | undefined;
                              if (v) setPicked((p) => ({ ...p, [n.key]: v }));
                            }}
                          />
                          <DropdownOverlay>
                            <ActionList>
                              {AGENCY_TYPES.map((t) => (
                                <ActionListItem key={t} value={t} title={AGENCY_TYPE_LABELS[t]} />
                              ))}
                            </ActionList>
                          </DropdownOverlay>
                        </Dropdown>
                      </Box>
                    )}
                    {!strong && (
                      <Button icon={ACTION_ICONS.add} size="xsmall" variant="secondary" isDisabled={isPending || type === null} onClick={() => add([n])}>
                        Add
                      </Button>
                    )}
                    <Button size="xsmall" variant="tertiary" onClick={() => router.push("/todo?show=new-agencies")}>
                      {INBOX_WORDS.existing}
                    </Button>
                    <Button icon={ACTION_ICONS.reject} size="xsmall" variant="tertiary" isDisabled={isPending} onClick={() => setDismissing(n)}>
                      {INBOX_WORDS.notRelevant}
                    </Button>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
      <ConfirmWithReasonModal
        confirmIcon={ACTION_ICONS.reject}
        isOpen={dismissing !== null}
        title={`Not relevant: ${dismissing?.name ?? ""}`}
        subtitle="Its suggestions are rejected and the name will not come back."
        confirmText="Dismiss"
        minLength={3}
        isLoading={isPending}
        onDismiss={() => setDismissing(null)}
        onConfirm={(reason) =>
          start(async () => {
            if (!dismissing) return;
            done(await dismissPendingNameAction({ mentionIds: dismissing.mentionIds, reason }));
            setDismissing(null);
          })
        }
      />
    </SectionCard>
  );
}

