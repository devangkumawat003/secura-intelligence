"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Card,
  CardBody,
  EmptyState,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Radio,
  RadioGroup,
  Text,
  UsersIcon,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { DoneCard, useDoneItems } from "@/shared/ui/done-card";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { FieldHelp, type FieldHelpContent } from "@/shared/ui/field-help";
import { BUYING_ROLE_HELP, CHAMPION_STATUS_WORDS, PEOPLE_DONE_WORDS } from "@/shared/ui/words";
import type { BuyingRole, ChampionRole } from "../rules/vocab";
import {
  createChampionAction,
  markChampionLostAction,
  promoteChampionAction,
  setChampionRolesAction,
} from "../server/actions";
import type { ActionResult, ChampionRecord, PersonChampionsData, RoleFact } from "../server/types";
import {
  asBuyingRole,
  asProgramRole,
  BUYING_ROLE_OPTIONS,
  buyingRoleText,
  ChampionStatusBadge,
  Choice,
  PROGRAM_ROLE_OPTIONS,
  programRoleText,
} from "./bits";

type Feedback = { text: string } | null;
type Modal =
  | { kind: "roles"; record: ChampionRecord }
  | { kind: "promote"; record: ChampionRecord }
  | { kind: "lost"; record: ChampionRecord }
  | { kind: "create" }
  | null;

/** Item in the done-in-place list: a champion record, or the "make a possible champion" card. */
type Row = { kind: "record"; record: ChampionRecord } | { kind: "make" };
const rowId = (r: Row) => (r.kind === "record" ? r.record.id : "make");

const NOT_ENOUGH = "A job title alone is not enough. Prove their role in the drone program with a quote first.";

function Line({ label, children, help }: { label: string; children: string; help?: FieldHelpContent }) {
  const line = (
    <Text size="small">
      <Text as="span" size="small" color="surface.text.gray.muted">{`${label}: `}</Text>
      {children}
    </Text>
  );
  return help ? (
    <Box display="flex" alignItems="center" gap="spacing.2">
      {line}
      <FieldHelp field={label} help={help} />
    </Box>
  ) : (
    line
  );
}

function RecordCard({
  record,
  canDecide,
  busy,
  onOpen,
}: {
  record: ChampionRecord;
  canDecide: boolean;
  busy: boolean;
  onOpen: (m: Modal) => void;
}) {
  const closed = record.status === "lost";
  const canPromote = record.status === "candidate" || record.status === "engaged";
  return (
    <Card padding="spacing.5" elevation="none" width="100%">
      <CardBody>
        <Box display="flex" flexDirection="column" gap="spacing.3">
          <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
            <AppLink href={`/accounts/${record.agency.id}`} size="medium">
              {record.agency.name}
            </AppLink>
            <ChampionStatusBadge status={record.status} />
          </Box>
          <Box display="flex" flexDirection="column" gap="spacing.1">
            <Line label="Part in the drone program">{programRoleText(record.championRole)}</Line>
            <Line label="Buying role" help={BUYING_ROLE_HELP}>{buyingRoleText(record.buyingRole)}</Line>
            <Line label="Owner">{record.ownerName ?? "No owner"}</Line>
            <Line label="Added">{record.createdDate ?? "—"}</Line>
            {closed && record.lostReason && <Line label="Why closed">{record.lostReason}</Line>}
          </Box>
          {record.proof && (
            <Box display="flex" gap="spacing.2" alignItems="baseline" flexWrap="wrap">
              <Text size="small" color="surface.text.gray.muted">
                Proof:
              </Text>
              <AppLink href={`/claims/${record.proof.claimId}`} size="small">
                {record.proof.sentence}
              </AppLink>
            </Box>
          )}
          {!closed && (
            <Box display="flex" flexDirection="column" gap="spacing.2">
              <Box display="flex" gap="spacing.3" flexWrap="wrap">
                <Button variant="secondary" size="small" icon={ACTION_ICONS.edit} isDisabled={busy} onClick={() => onOpen({ kind: "roles", record })}>
                  Change roles
                </Button>
                {canDecide && canPromote && (
                  <Button variant="secondary" size="small" icon={ACTION_ICONS.confirmChampion} isDisabled={busy} onClick={() => onOpen({ kind: "promote", record })}>
                    Confirm as champion
                  </Button>
                )}
                {canDecide && (
                  <Button variant="tertiary" size="small" icon={ACTION_ICONS.dropChampion} isDisabled={busy} onClick={() => onOpen({ kind: "lost", record })}>
                    No longer a champion
                  </Button>
                )}
              </Box>
              {!canDecide && (
                <Text size="xsmall" color="surface.text.gray.muted">
                  Only an approver or admin can confirm a champion or close a record.
                </Text>
              )}
            </Box>
          )}
        </Box>
      </CardBody>
    </Card>
  );
}

function MakeCard({
  facts,
  busy,
  onOpen,
}: {
  facts: RoleFact[];
  busy: boolean;
  onOpen: (m: Modal) => void;
}) {
  const usable = facts.filter((f) => f.isProven && !f.hasRecord);
  const unproven = facts.filter((f) => !f.isProven && !f.hasRecord);

  if (usable.length > 0) {
    return (
      <Box display="flex" flexDirection="column" gap="spacing.3">
        <Text size="small" color="surface.text.gray.muted">
          {usable.length === 1
            ? "One proven fact shows their role in a drone program."
            : `${usable.length} proven facts show their role in a drone program.`}
        </Text>
        <Box>
          <Button variant="primary" size="small" icon={ACTION_ICONS.add} isDisabled={busy} onClick={() => onOpen({ kind: "create" })}>
            Make possible champion
          </Button>
        </Box>
      </Box>
    );
  }

  if (facts.length > 0 && unproven.length === 0) return null; // every proven fact already has its record

  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      <Text size="small">{NOT_ENOUGH}</Text>
      {unproven.length > 0 ? (
        <Box display="flex" flexDirection="column" gap="spacing.2">
          <Text size="small" color="surface.text.gray.muted">
            {unproven.length === 1 ? "This fact needs proof:" : "These facts need proof:"}
          </Text>
          {unproven.map((f) => (
            <Box key={f.claimId} display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
              <AppLink href={`/claims/${f.claimId}`} size="small">
                {f.sentence}
              </AppLink>
              <ConfidenceBadge confidence={f.confidence} isManual={f.isManual} size="xsmall" />
            </Box>
          ))}
        </Box>
      ) : (
        <Text size="small" color="surface.text.gray.muted">
          Highlight a quote about their role on a saved page to add a fact.
        </Text>
      )}
    </Box>
  );
}

function RolesModal({
  record,
  busy,
  onSave,
  onClose,
}: {
  record: ChampionRecord;
  busy: boolean;
  onSave: (programRole: ChampionRole | null, buyingRole: BuyingRole | null) => void;
  onClose: () => void;
}) {
  const [programRole, setProgramRole] = useState(record.championRole);
  const [buyingRole, setBuyingRole] = useState(record.buyingRole);
  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel="Change roles">
      <ModalHeader title="Change roles" subtitle={record.agency.name} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <Choice label="Part in the drone program" value={programRole} options={PROGRAM_ROLE_OPTIONS} onChange={(v) => setProgramRole(asProgramRole(v))} />
          <Choice label="Buying role" help={BUYING_ROLE_HELP} value={buyingRole} options={BUYING_ROLE_OPTIONS} onChange={(v) => setBuyingRole(asBuyingRole(v))} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={busy}>
            Cancel
          </Button>
          <Button variant="primary" icon={ACTION_ICONS.save} isLoading={busy} onClick={() => onSave(programRole, buyingRole)}>
            Save roles
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

function CreateModal({
  facts,
  busy,
  onSave,
  onClose,
}: {
  facts: RoleFact[];
  busy: boolean;
  onSave: (claimId: string, programRole: ChampionRole | null, buyingRole: BuyingRole | null) => void;
  onClose: () => void;
}) {
  const [claimId, setClaimId] = useState<string | null>(facts.length === 1 ? (facts[0]?.claimId ?? null) : null);
  const [programRole, setProgramRole] = useState<ChampionRole | null>(null);
  const [buyingRole, setBuyingRole] = useState<BuyingRole | null>(null);
  return (
    <Modal isOpen onDismiss={onClose} size="medium" accessibilityLabel="Make possible champion">
      <ModalHeader title="Make possible champion" subtitle={CHAMPION_STATUS_WORDS.candidate.hint} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.5">
          <RadioGroup
            label="Which proven fact shows their role?"
            necessityIndicator="required"
            value={claimId ?? ""}
            onChange={({ value }) => setClaimId(value)}
          >
            {facts.map((f) => (
              <Radio key={f.claimId} value={f.claimId} helpText={`At ${f.agency.name}`}>
                {f.sentence}
              </Radio>
            ))}
          </RadioGroup>
          <Choice label="Part in the drone program (optional)" value={programRole} options={PROGRAM_ROLE_OPTIONS} onChange={(v) => setProgramRole(asProgramRole(v))} />
          <Choice label="Buying role (optional)" help={BUYING_ROLE_HELP} value={buyingRole} options={BUYING_ROLE_OPTIONS} onChange={(v) => setBuyingRole(asBuyingRole(v))} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={busy}>
            Cancel
          </Button>
          <Button
            variant="primary"
            icon={ACTION_ICONS.add}
            isDisabled={!claimId}
            isLoading={busy}
            onClick={() => claimId && onSave(claimId, programRole, buyingRole)}
          >
            Make possible champion
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

/**
 * Person page › Champion records: one card per agency record, and a card to
 * make a possible champion from a proven role fact. Finished cards turn into
 * a short confirmation in place, then come back updated.
 */
export function PersonChampionsView({ data }: { data: PersonChampionsData }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [modal, setModal] = useState<Modal>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);

  const items: Row[] = [...data.records.map((record) => ({ kind: "record" as const, record })), { kind: "make" as const }];
  const { rows, markDone, forget } = useDoneItems(items, rowId);
  const usableFacts = data.roleFacts.filter((f) => f.isProven && !f.hasRecord);

  function run(row: Row, action: () => Promise<ActionResult>, doneMessage: string) {
    setFeedback(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) {
          setModal(null);
          markDone(row, doneMessage);
          requestNavCountsRefresh();
          router.refresh();
        } else {
          setFeedback({ text: result.message });
        }
      } catch {
        setFeedback({ text: "Could not reach the server. Try again." });
      }
    });
  }

  const recordRow = (record: ChampionRecord): Row => ({ kind: "record", record });
  const hasAnything = data.records.length > 0 || data.roleFacts.length > 0;

  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      {feedback && (
        <Alert color="negative" emphasis="subtle" isFullWidth isDismissible onDismiss={() => setFeedback(null)} description={feedback.text} />
      )}
      {!hasAnything && (
        <EmptyState
          size="small"
          asset={<EmptyStateIcon icon={UsersIcon} />}
          title="Not a champion anywhere yet"
          description={`${NOT_ENOUGH} Highlight a quote about their role on a saved page.`}
        />
      )}
      {rows.map(({ id, item, done }) => {
        if (done) return <DoneCard key={id} message={done} onGone={() => forget(id)} />;
        if (item.kind === "make")
          return hasAnything ? <MakeCard key={id} facts={data.roleFacts} busy={isPending} onOpen={setModal} /> : null;
        return <RecordCard key={id} record={item.record} canDecide={data.canDecide} busy={isPending} onOpen={setModal} />;
      })}

      {modal?.kind === "create" && (
        <CreateModal
          facts={usableFacts}
          busy={isPending}
          onClose={() => setModal(null)}
          onSave={(claimId, programRole, buyingRole) =>
            run(
              { kind: "make" },
              () => createChampionAction({ personId: data.personId, claimId, championRole: programRole, buyingRole }),
              PEOPLE_DONE_WORDS.championCreated(data.personName),
            )
          }
        />
      )}
      {modal?.kind === "roles" && (
        <RolesModal
          record={modal.record}
          busy={isPending}
          onClose={() => setModal(null)}
          onSave={(programRole, buyingRole) =>
            run(
              recordRow(modal.record),
              () => setChampionRolesAction({ championId: modal.record.id, championRole: programRole, buyingRole }),
              "Roles saved.",
            )
          }
        />
      )}
      <ConfirmWithReasonModal
        isOpen={modal?.kind === "promote"}
        title="Confirm as champion"
        subtitle={CHAMPION_STATUS_WORDS.champion.hint}
        reasonLabel="Why are they a champion?"
        reasonHelp="For example: pushed for us in the budget meeting."
        confirmText="Confirm as champion"
        confirmIcon={ACTION_ICONS.confirmChampion}
        isLoading={isPending}
        onDismiss={() => setModal(null)}
        onConfirm={(reason) => {
          if (modal?.kind !== "promote") return;
          const record = modal.record;
          run(recordRow(record), () => promoteChampionAction({ championId: record.id, reason }), PEOPLE_DONE_WORDS.championPromoted(data.personName));
        }}
      />
      <ConfirmWithReasonModal
        isOpen={modal?.kind === "lost"}
        title="No longer a champion"
        subtitle="The record stays in the history. It cannot be reopened."
        reasonLabel="Why?"
        reasonHelp="For example: said no, or left the role."
        confirmText="Close this record"
        confirmIcon={ACTION_ICONS.dropChampion}
        isLoading={isPending}
        onDismiss={() => setModal(null)}
        onConfirm={(reason) => {
          if (modal?.kind !== "lost") return;
          const record = modal.record;
          run(recordRow(record), () => markChampionLostAction({ championId: record.id, reason }), PEOPLE_DONE_WORDS.championLost);
        }}
      />
    </Box>
  );
}
