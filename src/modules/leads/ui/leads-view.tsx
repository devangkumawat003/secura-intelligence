"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ActionList,
  ActionListItem,
  Alert,
  AwardIcon,
  Badge,
  Box,
  Button,
  Collapsible,
  CollapsibleBody,
  CollapsibleLink,
  Divider,
  Dropdown,
  DropdownOverlay,
  EmptyState,
  Heading,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Radio,
  RadioGroup,
  SelectInput,
  Text,
  TextArea,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { SectionCard } from "@/shared/ui/section-card";
import { CHAMPION_STATUS_WORDS, LEAD_WORDS } from "@/shared/ui/words";
import { DISQUALIFY_REASONS } from "../rules/vocab";
import { disqualifyLeadAction, qualifyLeadAction } from "../server/actions";
import type { LeadActionResult, LeadCandidateView, LeadView } from "../server/types";

function useLeadAction() {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<LeadActionResult | null>(null);
  const router = useRouter();
  const run = (call: () => Promise<LeadActionResult>, after?: (r: LeadActionResult) => void) => {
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

const Message = ({ m }: { m: LeadActionResult | null }) =>
  m ? <Alert color={m.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={m.message} /> : null;

// ---------------------------------------------------------------------------
// Qualify
// ---------------------------------------------------------------------------

function QualifyModal({ c, onClose }: { c: LeadCandidateView; onClose: () => void }) {
  const { run, isPending, message } = useLeadAction();
  const approachable = c.champions.filter((x) => x.approachable);
  const [championId, setChampionId] = useState(approachable[0]?.championId ?? "");
  const [note, setNote] = useState("");
  const router = useRouter();
  return (
    <Modal isOpen onDismiss={onClose} size="medium" accessibilityLabel="Qualify as a lead">
      <ModalHeader title={`Qualify ${c.name}`} subtitle="A lead is your decision. Pick the champion to hand over; the dock fact is the proof." />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          {c.dock && (
            <Text size="small">
              {`Proof: ${c.dock.sentence}${c.dock.when ? ` (${c.dock.when})` : ""}`}
            </Text>
          )}
          <RadioGroup label="Champion" value={championId} onChange={({ value }) => setChampionId(value)} necessityIndicator="required">
            {approachable.map((x) => (
              <Radio key={x.championId} value={x.championId} helpText={`${x.title ?? "no title"} · ${CHAMPION_STATUS_WORDS[x.status].label}${x.email ? ` · ${x.email}` : ""}`}>
                {x.name}
              </Radio>
            ))}
          </RadioGroup>
          <TextArea label="Note (optional)" value={note} onChange={({ value }) => setNote(value ?? "")} numberOfLines={2} maxCharacters={500} />
          <Message m={message} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            Cancel
          </Button>
          <Button
            variant="primary"
            icon={ACTION_ICONS.qualify}
            isLoading={isPending}
            isDisabled={!championId || !c.dock}
            onClick={() =>
              run(
                () => qualifyLeadAction({ accountId: c.accountId, championId, dockClaimId: c.dock?.claimId ?? "", note: note || undefined }),
                (r) => {
                  if (r.ok) {
                    onClose();
                    router.push("/briefs");
                  }
                },
              )
            }
          >
            Qualify
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

function CandidateCard({ c, canQualify }: { c: LeadCandidateView; canQualify: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" paddingY="spacing.3">
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        <AppLink href={`/accounts/${c.accountId}`}>{c.name}</AppLink>
        {c.countryName && (
          <Text size="small" color="surface.text.gray.muted">
            {c.countryName}
          </Text>
        )}
        {c.tier && (
          <Badge size="small" color="primary">
            {`Tier ${c.tier}`}
          </Badge>
        )}
      </Box>
      {c.dock && (
        <Text size="small">
          {`${c.dock.sentence}${c.dock.when ? ` (${c.dock.when})` : ""}`}
        </Text>
      )}
      <Text size="small" color="surface.text.gray.muted">
        {c.champions.length === 0
          ? "No possible champion yet."
          : c.champions.map((x) => `${x.name}${x.approachable ? "" : ` (${x.reasons.map((r) => LEAD_WORDS.notApproachable[r]).join(", ")})`}`).join(" · ")}
      </Text>
      {c.missing.length > 0 && (
        <Text size="small" color="feedback.text.notice.intense">
          {`Still missing: ${c.missing.map((m) => LEAD_WORDS.missing[m]).join("; ")}`}
        </Text>
      )}
      {c.isCandidate && canQualify && (
        <Box>
          <Button size="small" variant="primary" icon={ACTION_ICONS.qualify} onClick={() => setOpen(true)}>
            Qualify
          </Button>
        </Box>
      )}
      {open && <QualifyModal c={c} onClose={() => setOpen(false)} />}
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Leads
// ---------------------------------------------------------------------------

function DisqualifyModal({ lead, onClose }: { lead: LeadView; onClose: () => void }) {
  const { run, isPending, message } = useLeadAction();
  const [reason, setReason] = useState<(typeof DISQUALIFY_REASONS)[number]>("wrong_unit");
  const [note, setNote] = useState("");
  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel="Disqualify">
      <ModalHeader title={`Disqualify ${lead.accountName}`} subtitle="The agency stays with all its facts; it can be qualified again later." />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <Dropdown selectionType="single">
            <SelectInput label="Reason" value={reason} onChange={({ values }) => setReason((values[0] as typeof reason) ?? "wrong_unit")} />
            <DropdownOverlay>
              <ActionList>
                {DISQUALIFY_REASONS.map((r) => (
                  <ActionListItem key={r} title={LEAD_WORDS.disqualify[r]} value={r} />
                ))}
              </ActionList>
            </DropdownOverlay>
          </Dropdown>
          <TextArea label={reason === "other" ? "Why" : "Note (optional)"} value={note} onChange={({ value }) => setNote(value ?? "")} numberOfLines={2} maxCharacters={500} />
          <Message m={message} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            Cancel
          </Button>
          <Button variant="primary" icon={ACTION_ICONS.disqualify} isLoading={isPending} onClick={() => run(() => disqualifyLeadAction({ leadId: lead.id, reason, note: note || undefined }), (r) => r.ok && onClose())}>
            Disqualify
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

function LeadRow({ lead }: { lead: LeadView }) {
  const [open, setOpen] = useState(false);
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" paddingY="spacing.3">
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        <AppLink href={`/accounts/${lead.accountId}`}>{lead.accountName}</AppLink>
        <Badge size="small" color={lead.status === "disqualified" ? "negative" : "positive"}>
          {LEAD_WORDS.status[lead.status]}
        </Badge>
        <Text size="small" color="surface.text.gray.muted">
          {`Champion ${lead.championName} · qualified ${lead.qualifiedOn}${lead.qualifiedBy ? ` by ${lead.qualifiedBy}` : ""}`}
        </Text>
      </Box>
      {lead.dockSentence && <Text size="small">{lead.dockSentence}</Text>}
      {lead.recheck.length > 0 && (
        <Box display="flex" alignItems="center" gap="spacing.2" flexWrap="wrap">
          <Badge size="small" color="notice">
            {LEAD_WORDS.flagged}
          </Badge>
          <Text size="small" color="surface.text.gray.muted">
            {lead.recheck.map((r) => LEAD_WORDS.recheck[r]).join("; ")}
          </Text>
        </Box>
      )}
      {lead.status === "disqualified" && (
        <Text size="small" color="surface.text.gray.muted">
          {`Disqualified${lead.disqualifiedOn ? ` ${lead.disqualifiedOn}` : ""}${lead.disqualifiedBy ? ` by ${lead.disqualifiedBy}` : ""}: ${lead.disqualifyReason ? LEAD_WORDS.disqualify[lead.disqualifyReason] : ""}${lead.disqualifyNote ? ` — ${lead.disqualifyNote}` : ""}`}
        </Text>
      )}
      {lead.status !== "disqualified" && (
        <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
          {lead.brief ? (
            <>
              <AppLink href={`/briefs/${lead.brief.id}`} size="small">
                {lead.brief.status === "ready" ? "Open the Champion Brief (Ready)" : "Open the Champion Brief (Draft)"}
              </AppLink>
              {lead.brief.stale && (
                <Badge size="small" color="notice">
                  Stale: a cited fact changed
                </Badge>
              )}
            </>
          ) : (
            <AppLink href={`/briefs?create=${lead.id}`} size="small">
              Write the Champion Brief
            </AppLink>
          )}
          <Button size="xsmall" variant="tertiary" icon={ACTION_ICONS.disqualify} onClick={() => setOpen(true)}>
            Disqualify
          </Button>
        </Box>
      )}
      {open && <DisqualifyModal lead={lead} onClose={() => setOpen(false)} />}
    </Box>
  );
}

// ---------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------

export function LeadsView({ leads, candidates, almost, canQualify }: { leads: LeadView[]; candidates: LeadCandidateView[]; almost: LeadCandidateView[]; canQualify: boolean }) {
  const open = leads.filter((l) => l.status !== "disqualified");
  const closed = leads.filter((l) => l.status === "disqualified");
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6">
      <Box>
        <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
          Marketing intelligence
        </Text>
        <Box display="flex" alignItems="baseline" gap="spacing.4" marginTop="spacing.2">
          <Heading as="h1" size="large">
            Leads
          </Heading>
          <Heading as="span" size="large" color="surface.text.gray.muted">
            {open.length.toLocaleString("en-GB")}
          </Heading>
        </Box>
        <Box marginTop="spacing.2" maxWidth="760px">
          <Text color="surface.text.gray.muted">
            A lead is a Tier 1 or 2 agency with a Proven DJI dock and a champion we can approach, qualified by you. Our job ends at a
            Qualified lead with its Champion Brief; sales takes it from there.
          </Text>
        </Box>
      </Box>

      <SectionCard title="Qualified leads" about="Hand each one over with its Champion Brief.">
        {open.length === 0 ? (
          <EmptyState size="small" asset={<EmptyStateIcon icon={AwardIcon} />} title="No qualified lead yet" description="Qualify an agency from the list below." />
        ) : (
          open.map((l, i) => (
            <Box key={l.id}>
              {i > 0 && <Divider />}
              <LeadRow lead={l} />
            </Box>
          ))
        )}
      </SectionCard>

      <SectionCard title="Ready to qualify" about="These agencies meet every part of the rule: Tier 1 or 2, a Proven DJI dock, a champion with a valid email checked in the last 12 months, and no suppression.">
        {candidates.length === 0 ? (
          <EmptyState size="small" asset={<EmptyStateIcon icon={AwardIcon} />} title="No agency is ready yet" description="See below what each one still needs." />
        ) : (
          candidates.map((c, i) => (
            <Box key={c.accountId}>
              {i > 0 && <Divider />}
              <CandidateCard c={c} canQualify={canQualify} />
            </Box>
          ))
        )}
      </SectionCard>

      <SectionCard title="Almost there" about="Tier 1 or 2 agencies with a dock fact or a champion, and what is still missing.">
        {almost.length === 0 ? (
          <EmptyState size="small" asset={<EmptyStateIcon icon={AwardIcon} />} title="Nothing waiting" description="Agencies appear here once they have a dock fact or a possible champion." />
        ) : (
          almost.map((c, i) => (
            <Box key={c.accountId}>
              {i > 0 && <Divider />}
              <CandidateCard c={c} canQualify={canQualify} />
            </Box>
          ))
        )}
      </SectionCard>

      {closed.length > 0 && (
        <Collapsible direction="bottom">
          <CollapsibleLink>{`Disqualified (${closed.length})`}</CollapsibleLink>
          <CollapsibleBody>
            {closed.map((l, i) => (
              <Box key={l.id}>
                {i > 0 && <Divider />}
                <LeadRow lead={l} />
              </Box>
            ))}
          </CollapsibleBody>
        </Collapsible>
      )}
    </Box>
  );
}

/** The account page's Lead card. */
export function AccountLeadCard({ lead, standing, canQualify }: { lead: LeadView | null; standing: LeadCandidateView | null; canQualify: boolean }) {
  if (lead) return <LeadRow lead={lead} />;
  if (standing) return <CandidateCard c={standing} canQualify={canQualify} />;
  return (
    <Text size="small" color="surface.text.gray.muted">
      Not a lead candidate yet: a lead needs Tier 1 or 2, a Proven DJI dock fact and a champion we can approach.
    </Text>
  );
}
