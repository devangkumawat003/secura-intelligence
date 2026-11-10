"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ActionList,
  ActionListItem,
  Alert,
  Badge,
  Box,
  Button,
  Divider,
  Dropdown,
  DropdownOverlay,
  EmptyState,
  FileTextIcon,
  Heading,
  SelectInput,
  Text,
  TextArea,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { SectionCard } from "@/shared/ui/section-card";
import { SetByLine } from "@/shared/ui/set-by-line";
import { BRIEF_WORDS } from "@/shared/ui/words";
import { BRIEF_QUESTIONS, PATH_TYPES, type BriefQuestionKey, type PathType } from "../rules/vocab";
import { archiveBriefAction, createBriefAction, setBriefDraftAction, setBriefReadyAction, updateBriefAction } from "../server/actions";
import type { AccountBriefView, BriefActionResult, BriefDetail, BriefListRow } from "../server/types";

function useBriefAction() {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<BriefActionResult | null>(null);
  const router = useRouter();
  const run = (call: () => Promise<BriefActionResult>, after?: (r: BriefActionResult) => void) => {
    setMessage(null);
    start(async () => {
      const r = await call();
      setMessage(r);
      if (r.ok) router.refresh();
      after?.(r);
    });
  };
  return { run, isPending, message };
}
const Message = ({ m }: { m: BriefActionResult | null }) =>
  m ? <Alert color={m.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={m.message} /> : null;
const STATUS_COLOR = { draft: "neutral", ready: "positive", archived: "neutral" } as const;

/** `/briefs`: the list; `?create=<leadId>` creates one for that lead first. */
export function BriefsListView({ rows, createForLead }: { rows: BriefListRow[]; createForLead: string | null }) {
  const { run, isPending, message } = useBriefAction();
  const router = useRouter();
  const startedFor = useRef<string | null>(null);
  useEffect(() => {
    // Creating the brief is a side effect on the server, started once per lead id from the URL.
    if (!createForLead || startedFor.current === createForLead) return;
    startedFor.current = createForLead;
    run(
      () => createBriefAction({ leadId: createForLead }),
      (r) => {
        if (r.ok && r.briefId) router.replace(`/briefs/${r.briefId}`);
      },
    );
  }, [createForLead, run, router]);
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6">
      <Box>
        <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
          Hand-off
        </Text>
        <Box display="flex" alignItems="baseline" gap="spacing.4" marginTop="spacing.2">
          <Heading as="h1" size="large">
            Champion Briefs
          </Heading>
          <Heading as="span" size="large" color="surface.text.gray.muted">
            {rows.filter((r) => r.status !== "archived").length.toLocaleString("en-GB")}
          </Heading>
        </Box>
        <Box marginTop="spacing.2" maxWidth="760px">
          <Text color="surface.text.gray.muted">
            One per qualified lead: five answers written by a person from the accepted facts, frozen at Ready with the facts it cites.
            This is the pack sales gets.
          </Text>
        </Box>
      </Box>
      {isPending && <Text size="small">Creating the brief from the accepted facts…</Text>}
      <Message m={message} />
      {rows.length === 0 ? (
        <EmptyState asset={<EmptyStateIcon icon={FileTextIcon} />} title="No brief yet" description="Qualify a lead on the Leads page, then write its Champion Brief." />
      ) : (
        <SectionCard title="Briefs" about="Newest first.">
          {rows.map((r, i) => (
            <Box key={r.id}>
              {i > 0 && <Divider />}
              <Box display="flex" flexDirection="column" gap="spacing.1" paddingY="spacing.3">
                <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
                  <AppLink href={`/briefs/${r.id}`}>{`${r.championName} · ${r.accountName}`}</AppLink>
                  <Badge size="small" color={STATUS_COLOR[r.status]}>
                    {BRIEF_WORDS.status[r.status]}
                  </Badge>
                  {r.stale && (
                    <Badge size="small" color="notice">
                      Stale
                    </Badge>
                  )}
                </Box>
                <Text size="xsmall" color="surface.text.gray.muted">
                  {`Owner ${r.ownerName ?? "—"} · next: ${r.nextAction ?? "—"}${r.dueDate ? ` by ${r.dueDate}` : ""} · updated ${r.updatedOn}`}
                </Text>
              </Box>
            </Box>
          ))}
        </SectionCard>
      )}
    </Box>
  );
}

/** `/briefs/[id]`: the editor, the readiness checklist and the Appendix A view. */
export function BriefEditorView({ b }: { b: BriefDetail }) {
  const { run, isPending, message } = useBriefAction();
  const [answers, setAnswers] = useState<Record<BriefQuestionKey, string>>(Object.fromEntries(BRIEF_QUESTIONS.map((q) => [q.key, b.answers[q.key] ?? ""])) as Record<BriefQuestionKey, string>);
  const [pathType, setPathType] = useState<PathType | null>(b.pathType);
  const [owner, setOwner] = useState<string | null>(b.ownerUserId);
  const [nextAction, setNextAction] = useState(b.nextAction ?? "");
  const [dueDate, setDueDate] = useState(b.dueDate ?? "");
  const editable = b.status === "draft";
  const save = () => run(() => updateBriefAction({ briefId: b.id, answers, pathType, ownerUserId: owner, nextAction, dueDate: dueDate || null, triggerClaimId: b.triggerClaimId }));
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6">
      <Box>
        <AppLink href="/briefs" size="small">
          All briefs
        </AppLink>
        <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap" marginTop="spacing.2">
          <Heading as="h1" size="large">{`${b.champion.name}, ${b.account.name}`}</Heading>
          <Badge size="medium" color={STATUS_COLOR[b.status]}>
            {BRIEF_WORDS.status[b.status]}
          </Badge>
          {b.stale && (
            <Badge size="medium" color="notice">
              Stale: a cited fact changed since Ready
            </Badge>
          )}
        </Box>
        <Box display="flex" gap="spacing.3" flexWrap="wrap" marginTop="spacing.2">
          <AppLink href={`/accounts/${b.account.id}`} size="small">
            {b.account.name}
          </AppLink>
          <AppLink href={`/people/${b.champion.personId}`} size="small">
            {b.champion.name}
          </AppLink>
          <AppLink href="/leads" size="small">
            The lead
          </AppLink>
        </Box>
        {b.status === "ready" && <SetByLine who={b.readyBy} when={b.readyOn} />}
      </Box>

      <SectionCard title="Five questions" about="Pre-filled from the accepted facts. Every answer is yours; the facts it cites are frozen when you mark it Ready.">
        <Box display="flex" flexDirection="column" gap="spacing.4">
          {BRIEF_QUESTIONS.map((q, i) => (
            <TextArea
              key={q.key}
              label={`${i + 1}. ${q.label}`}
              value={answers[q.key]}
              isDisabled={!editable}
              onChange={({ value }) => setAnswers((a) => ({ ...a, [q.key]: value ?? "" }))}
              numberOfLines={5}
              maxCharacters={4000}
            />
          ))}
          <Box display="flex" gap="spacing.4" flexWrap="wrap">
            <Box width={{ base: "100%", s: "240px" }}>
              <Dropdown selectionType="single">
                <SelectInput label="Path type" value={pathType ?? ""} isDisabled={!editable} onChange={({ values }) => setPathType((values[0] as PathType) || null)} />
                <DropdownOverlay>
                  <ActionList>
                    {PATH_TYPES.map((p) => (
                      <ActionListItem key={p} title={BRIEF_WORDS.pathType[p]} value={p} />
                    ))}
                  </ActionList>
                </DropdownOverlay>
              </Dropdown>
            </Box>
            <Box width={{ base: "100%", s: "240px" }}>
              <Dropdown selectionType="single">
                <SelectInput label="Owner" value={owner ?? ""} isDisabled={!editable} onChange={({ values }) => setOwner(values[0] || null)} />
                <DropdownOverlay>
                  <ActionList>
                    {b.owners.map((o) => (
                      <ActionListItem key={o.value} title={o.title} value={o.value} />
                    ))}
                  </ActionList>
                </DropdownOverlay>
              </Dropdown>
            </Box>
            <Box width={{ base: "100%", s: "320px" }}>
              <TextInput label="Next action" value={nextAction} isDisabled={!editable} onChange={({ value }) => setNextAction(value ?? "")} maxCharacters={500} />
            </Box>
            <Box width={{ base: "100%", s: "180px" }}>
              <TextInput label="Due date (YYYY-MM-DD)" value={dueDate} isDisabled={!editable} onChange={({ value }) => setDueDate(value ?? "")} placeholder="2026-11-15" />
            </Box>
          </Box>
          <Box display="flex" gap="spacing.3" flexWrap="wrap">
            {editable && (
              <Button variant="primary" icon={ACTION_ICONS.save} isLoading={isPending} onClick={save}>
                Save
              </Button>
            )}
            {editable && b.canReady && (
              <Button variant="secondary" icon={ACTION_ICONS.markReady} isDisabled={isPending || !b.readiness.ready} onClick={() => run(() => setBriefReadyAction({ briefId: b.id, citedClaimIds: b.suggestedCitedClaimIds }))}>
                Mark Ready
              </Button>
            )}
            {b.status === "ready" && b.canReady && (
              <Button variant="secondary" icon={ACTION_ICONS.undo} isDisabled={isPending} onClick={() => run(() => setBriefDraftAction({ briefId: b.id }))}>
                Back to draft
              </Button>
            )}
            {b.status !== "archived" && (
              <Button variant="tertiary" icon={ACTION_ICONS.archive} isDisabled={isPending} onClick={() => run(() => archiveBriefAction({ briefId: b.id }))}>
                Archive
              </Button>
            )}
          </Box>
          <Message m={message} />
        </Box>
      </SectionCard>

      <SectionCard title="Ready?" about="Everything a Ready brief needs. The database checks the same things when you mark it.">
        {b.readiness.ready ? (
          <Text size="small" color="feedback.text.positive.intense">
            Everything is in place.
          </Text>
        ) : (
          <Box display="flex" flexDirection="column" gap="spacing.1">
            {b.readiness.problems.map((p) => (
              <Text key={p.code} size="small" color="feedback.text.notice.intense">
                {`• ${p.message}`}
              </Text>
            ))}
          </Box>
        )}
      </SectionCard>

      <SectionCard title="The pack" about="Appendix A as sales receives it. Copy it out.">
        <Box padding="spacing.4" backgroundColor="surface.background.gray.moderate" borderRadius="medium" overflowX="auto">
          <Text as="span" size="small">
            <pre style={{ margin: 0, whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontFamily: "inherit" }}>{b.markdown}</pre>
          </Text>
        </Box>
      </SectionCard>
    </Box>
  );
}

/** Account page › Account Brief: cited bullets from accepted facts, never a fact itself. */
export function AccountBriefCard({ brief }: { brief: AccountBriefView }) {
  if (brief.bullets.length === 0) {
    return (
      <Text size="small" color="surface.text.gray.muted">
        Nothing to summarise yet: the brief is built only from accepted facts.
      </Text>
    );
  }
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2">
      {brief.bullets.map((x, i) => (
        <Box key={i} display="flex" gap="spacing.2" minWidth="0px">
          <Text size="small" color={x.kind === "warning" ? "feedback.text.notice.intense" : undefined}>
            {`• ${x.text}`}
          </Text>
          <AppLink href={`/claims/${x.claimIds[0] ?? ""}`} size="xsmall">
            {x.claimIds.length === 1 ? "fact" : `${x.claimIds.length} facts`}
          </AppLink>
        </Box>
      ))}
      <Text size="xsmall" color="surface.text.gray.muted">
        {`A suggestion from ${brief.factsUsed} accepted fact${brief.factsUsed === 1 ? "" : "s"}; nothing here is saved as fact.`}
      </Text>
    </Box>
  );
}
