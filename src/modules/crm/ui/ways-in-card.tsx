"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Button,
  Divider,
  EmptyState,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Switch,
  Text,
  TextArea,
  Tooltip,
  TooltipInteractiveWrapper,
  UsersIcon,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { DoneCard, DoneOr, useDoneItems } from "@/shared/ui/done-card";
import { SetByLine } from "@/shared/ui/set-by-line";
import { CRM_KIND_WORDS, CRM_STATUS_WORDS, LINK_TYPE_WORDS, STRENGTH_WORDS, WARM_PATH_STATUS_WORDS, type PathStrength } from "../rules/vocab";
import {
  applyWarmPathAction,
  confirmCrmLinkAction,
  dismissWarmPathAction,
  rejectCrmLinkAction,
  setReferenceOkAction,
} from "../server/actions";
import type { CrmActionResult, CrmCandidateView, CrmLinkView, WarmPathView, WaysInView } from "../server/types";

const STRENGTH_COLOR = { strong: "positive", medium: "information", weak: "neutral", nearby: "notice" } as const satisfies Record<PathStrength, string>;

function useCrmAction() {
  const [isPending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const run = (call: () => Promise<CrmActionResult>, onDone: (message: string) => void) => {
    setError(null);
    start(async () => {
      const r = await call();
      if (r.ok) {
        onDone(r.message);
        router.refresh();
      } else setError(r.message);
    });
  };
  return { run, isPending, error };
}

function ErrorAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} description={message} />;
}

// ---------------------------------------------------------------------------
// In our CRMs + "Happy to give references"
// ---------------------------------------------------------------------------

function CrmLines({
  accountId,
  links,
  reference,
  hasProfile,
}: {
  accountId: string;
  links: CrmLinkView[];
  reference: WaysInView["reference"];
  hasProfile: boolean;
}) {
  const { run, isPending, error } = useCrmAction();
  const [done, setDone] = useState<string | null>(null);
  const isLiveCustomer = links.some((l) => l.kind === "customer" && l.status === "live");
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3" marginBottom="spacing.4">
      {links.map((l) => (
        <Box key={l.id} display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
          <Badge size="medium" color={l.status === "live" ? "positive" : l.status === "open_deal" ? "information" : "neutral"}>
            {`In ${l.systemLabel}: ${CRM_KIND_WORDS[l.kind]} · ${CRM_STATUS_WORDS[l.status]}`}
          </Badge>
          {l.crmName && (
            <Text size="small" color="surface.text.gray.muted">
              {`as “${l.crmName}”`}
            </Text>
          )}
          {l.pod && (
            <Text size="small" color="surface.text.gray.muted">
              {`Pod: ${l.pod}`}
            </Text>
          )}
          {l.industry && (
            <Text size="small" color="surface.text.gray.muted">
              {l.industry}
            </Text>
          )}
          {l.accountManager && (
            <Text size="small" color="surface.text.gray.muted">
              {`Account manager: ${l.accountManager}`}
            </Text>
          )}
          <Text size="xsmall" color="surface.text.gray.muted">
            {`Last synced ${l.lastSynced}`}
          </Text>
        </Box>
      ))}
      {isLiveCustomer && (
        <Box display="flex" flexDirection="column" gap="spacing.2">
          <Box display="flex" alignItems="center" gap="spacing.3">
            <Switch
              accessibilityLabel="Happy to give references"
              isChecked={reference?.ok ?? false}
              isDisabled={isPending || !hasProfile}
              onChange={({ isChecked }) => run(() => setReferenceOkAction({ accountId, ok: isChecked }), setDone)}
            />
            <Text size="small">Happy to give references</Text>
          </Box>
          <Text size="xsmall" color="surface.text.gray.muted">
            Marked here, never read from a CRM. Only a customer happy to give references is suggested as a way in.
          </Text>
          <SetByLine who={reference?.by ?? null} when={reference?.on ?? null} size="xsmall" />
          {!hasProfile && (
            <Text size="xsmall" color="surface.text.gray.muted">
              Set the agency type first.
            </Text>
          )}
          {done && (
            <Text size="xsmall" color="feedback.text.positive.intense">
              {done}
            </Text>
          )}
          <ErrorAlert message={error} />
        </Box>
      )}
      <Divider />
    </Box>
  );
}

// ---------------------------------------------------------------------------
// "Is this agency X in FlytForce?"
// ---------------------------------------------------------------------------

function CandidateRow({ accountId, candidate, onDone }: { accountId: string; candidate: CrmCandidateView; onDone: (message: string) => void }) {
  const { run, isPending, error } = useCrmAction();
  const detail = [CRM_KIND_WORDS[candidate.kind], CRM_STATUS_WORDS[candidate.status], candidate.domain, candidate.country].filter(Boolean).join(" · ");
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3" paddingY="spacing.3">
      <Box minWidth="0px">
        <Text size="small" weight="semibold">
          {`Is this agency “${candidate.crmName}” in ${candidate.systemLabel}?`}
        </Text>
        <Text size="xsmall" color="surface.text.gray.muted">
          {`${detail} · similar name`}
        </Text>
      </Box>
      <Box display="flex" gap="spacing.3" flexWrap="wrap">
        <Button icon={ACTION_ICONS.accept} size="small" variant="secondary" isLoading={isPending} onClick={() => run(() => confirmCrmLinkAction({ linkId: candidate.id, accountId }), onDone)}>
          Yes, same
        </Button>
        <Button icon={ACTION_ICONS.reject} size="small" variant="tertiary" isDisabled={isPending} onClick={() => run(() => rejectCrmLinkAction({ linkId: candidate.id, accountId }), onDone)}>
          Not the same
        </Button>
      </Box>
      <ErrorAlert message={error} />
    </Box>
  );
}

const candidateId = (c: CrmCandidateView) => c.id;

function Candidates({ accountId, candidates }: { accountId: string; candidates: CrmCandidateView[] }) {
  const { rows, markDone, forget } = useDoneItems(candidates, candidateId);
  if (rows.length === 0) return null;
  return (
    <Box marginBottom="spacing.4">
      {rows.map((row, i) => (
        <Box key={row.id}>
          {i > 0 && <Divider />}
          {row.done ? <DoneCard message={row.done} onGone={() => forget(row.id)} /> : <CandidateRow accountId={accountId} candidate={row.item} onDone={(m) => markDone(row.item, m)} />}
        </Box>
      ))}
      <Divider />
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Use as way in
// ---------------------------------------------------------------------------

function UseModal({ path, onClose, onDone }: { path: WarmPathView; onClose: () => void; onDone: (message: string) => void }) {
  const { run, isPending, error } = useCrmAction();
  const [text, setText] = useState(path.words);
  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel="Use as way in">
      <ModalHeader title="Use as way in" subtitle="This fills the agency's way in. Edit the words if you like." />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <TextArea label="Way in" value={text} onChange={({ value }) => setText(value ?? "")} numberOfLines={3} maxCharacters={500} />
          <ErrorAlert message={error} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            Cancel
          </Button>
          <Button icon={ACTION_ICONS.accept} variant="primary" isLoading={isPending} onClick={() => run(() => applyWarmPathAction({ pathId: path.id, pathIn: text }), onDone)}>
            Use as way in
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// One path
// ---------------------------------------------------------------------------

function PathLinks({ path }: { path: WarmPathView }) {
  const links: { href: string; label: string }[] = [];
  if (path.targetPerson) links.push({ href: `/people/${path.targetPerson.id}`, label: path.targetPerson.name });
  if (path.connectorPerson && path.connectorPerson.id !== path.targetPerson?.id)
    links.push({ href: `/people/${path.connectorPerson.id}`, label: path.connectorPerson.name });
  if (path.connectorAccount) links.push({ href: `/accounts/${path.connectorAccount.id}`, label: path.connectorAccount.name });
  if (links.length === 0) return null;
  return (
    <Box display="flex" gap="spacing.3" flexWrap="wrap">
      {links.map((l) => (
        <AppLink key={l.href} href={l.href} size="small">
          {l.label}
        </AppLink>
      ))}
    </Box>
  );
}

export function WarmPathRow({
  path,
  hasProfile,
  onDone,
  showActions = true,
}: {
  path: WarmPathView;
  hasProfile: boolean;
  onDone: (message: string) => void;
  showActions?: boolean;
}) {
  const [useOpen, setUseOpen] = useState(false);
  const [dismissOpen, setDismissOpen] = useState(false);
  const { run, isPending, error } = useCrmAction();
  const strength = STRENGTH_WORDS[path.strength];
  const type = LINK_TYPE_WORDS[path.linkType];
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3" paddingY="spacing.3">
      <Box display="flex" alignItems="center" gap="spacing.2" flexWrap="wrap">
        <Tooltip content={strength.hint}>
          <TooltipInteractiveWrapper>
            <Badge size="small" color={STRENGTH_COLOR[path.strength]}>
              {strength.label}
            </Badge>
          </TooltipInteractiveWrapper>
        </Tooltip>
        <Tooltip content={type.hint}>
          <TooltipInteractiveWrapper>
            <Text size="small" weight="semibold">
              {type.label}
            </Text>
          </TooltipInteractiveWrapper>
        </Tooltip>
        {path.status === "used" && (
          <Badge size="small" color="positive" emphasis="intense">
            {WARM_PATH_STATUS_WORDS.used}
          </Badge>
        )}
      </Box>
      <Box minWidth="0px">
        <Text size="small">{path.words}</Text>
      </Box>
      <PathLinks path={path} />
      <Text size="xsmall" color="surface.text.gray.muted">
        {`Found ${path.firstSeen}`}
      </Text>
      {path.status === "used" && <SetByLine who={path.decidedBy} when={path.decidedOn} size="xsmall" />}
      {showActions && path.status === "suggested" && (
        <Box display="flex" gap="spacing.3" flexWrap="wrap">
          <Button icon={ACTION_ICONS.accept} size="small" variant="secondary" isDisabled={isPending || !hasProfile} onClick={() => setUseOpen(true)}>
            Use as way in
          </Button>
          <Button icon={ACTION_ICONS.reject} size="small" variant="tertiary" isDisabled={isPending} onClick={() => setDismissOpen(true)}>
            Not useful
          </Button>
          {!hasProfile && (
            <Text size="xsmall" color="surface.text.gray.muted">
              Set the agency type first to fill the way in.
            </Text>
          )}
        </Box>
      )}
      <ErrorAlert message={error} />
      {useOpen && (
        <UseModal
          path={path}
          onClose={() => setUseOpen(false)}
          onDone={(m) => {
            setUseOpen(false);
            onDone(m);
          }}
        />
      )}
      <ConfirmWithReasonModal
        isOpen={dismissOpen}
        title="Not useful"
        subtitle="This way in is set aside for good and never suggested again."
        reasonLabel="Why is it not useful?"
        confirmText="Set aside"
        minLength={3}
        isLoading={isPending}
        onDismiss={() => setDismissOpen(false)}
        onConfirm={(reason) =>
          run(
            () => dismissWarmPathAction({ pathId: path.id, reason }),
            (m) => {
              setDismissOpen(false);
              onDone(m);
            },
          )
        }
      />
    </Box>
  );
}

// ---------------------------------------------------------------------------
// The card
// ---------------------------------------------------------------------------

const pathId = (p: WarmPathView) => p.id;

export function WaysInCard({ accountId, view }: { accountId: string; view: WaysInView }) {
  const { rows, markDone, forget } = useDoneItems(view.paths, pathId);
  return (
    <Box>
      {view.links.length > 0 && <CrmLines accountId={accountId} links={view.links} reference={view.reference} hasProfile={view.hasProfile} />}
      <Candidates accountId={accountId} candidates={view.candidates} />
      {rows.length === 0 ? (
        <EmptyState asset={<EmptyStateIcon icon={UsersIcon} />}
          size="small"
          title="No ways in found yet"
          description="Suggestions appear when a CRM sync finds a customer or partner linked to this agency or its people. The way in itself is always written by a person."
        />
      ) : (
        <Box display="flex" flexDirection="column">
          {rows.map((row, i) => (
            <Box key={row.id}>
              {i > 0 && <Divider />}
              <DoneOr row={row} onGone={forget}>
                <WarmPathRow path={row.item} hasProfile={view.hasProfile} onDone={(m) => markDone(row.item, m)} />
              </DoneOr>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
