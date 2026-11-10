"use client";

import { useState } from "react";
import {
  Alert,
  AlertTriangleIcon,
  Badge,
  Box,
  BriefcaseIcon,
  Button,
  DatePicker,
  Divider,
  EmptyState,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Text,
  TextArea,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { DoneCard } from "@/shared/ui/done-card";
import { LEVEL_WORDS } from "@/shared/ui/words";
import { endJobAction, movePersonAction, searchOrganisationsAction, setJobLevelAction, verifyJobAction } from "../../server/person/actions";
import { LEVELS, type JobView, type Level, type OrganisationOption } from "../../server/person/types";
import { localDateToIso, SearchPick, SimpleSelect } from "./fields";
import { LevelChip } from "./level-chip";
import { usePersonAction } from "./use-person-action";

const LEVEL_OPTIONS = LEVELS.map((l) => ({ value: l, title: LEVEL_WORDS[l].label }));

type Dialog = { kind: "level" | "end" | "move"; job: JobView } | null;

function ErrorAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} description={message} />;
}

/**
 * Jobs timeline, newest first. Current jobs carry the actions (still in this
 * job, set level, job ended, moved); ended jobs show their dates.
 */
export function JobsView({ jobs }: { jobs: JobView[] }) {
  const [dialog, setDialog] = useState<Dialog>(null);
  const [doneByJob, setDoneByJob] = useState<Record<string, string>>({});
  const verify = usePersonAction();
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const markDone = (jobId: string, message: string) => setDoneByJob((prev) => ({ ...prev, [jobId]: message }));
  const finish = (jobId: string, message: string) => {
    markDone(jobId, message);
    setDialog(null);
  };
  const forget = (jobId: string) =>
    setDoneByJob((prev) => {
      const next = { ...prev };
      delete next[jobId];
      return next;
    });

  if (jobs.length === 0) {
    return (
      <EmptyState asset={<EmptyStateIcon icon={BriefcaseIcon} />}
        size="small"
        title="No jobs on record"
        description="Jobs are added when this person's name is matched on a saved page."
      />
    );
  }

  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      {verify.error && <ErrorAlert message={verify.error} />}
      {jobs.map((job, i) => (
        <Box key={job.id} display="flex" flexDirection="column" gap="spacing.2">
          {i > 0 && <Divider />}
          <Box display="flex" justifyContent="space-between" alignItems="baseline" gap="spacing.3" flexWrap="wrap">
            <Text weight="semibold" color={job.isCurrent ? "surface.text.gray.normal" : "surface.text.gray.muted"}>
              {job.title ?? "Role not known"}
            </Text>
            {job.isCurrent ? (
              <LevelChip level={job.level} source={job.levelSource} />
            ) : (
              <Badge color="neutral" size="small">
                {job.endedOn ? `Ended ${job.endedOn}` : "Ended"}
              </Badge>
            )}
          </Box>
          {job.titleNative && job.titleNative !== job.title && (
            <Text size="small" color="surface.text.gray.muted">
              {job.titleNative}
            </Text>
          )}
          <Box display="flex" gap="spacing.2" alignItems="baseline" flexWrap="wrap">
            {job.unit && <Text size="small">{`${job.unit} ·`}</Text>}
            <AppLink href={`/accounts/${job.accountId}`} size="small">
              {job.accountName}
            </AppLink>
          </Box>
          <Text size="small" color="surface.text.gray.muted">
            {job.isCurrent ? `${job.period} · Last checked in role: ${job.lastChecked ?? "never"}` : job.period}
          </Text>
          {job.checkWarning && (
            <Box display="flex" alignItems="center" gap="spacing.1">
              <AlertTriangleIcon size="small" color="feedback.icon.notice.intense" />
              <Text size="small" color="feedback.text.notice.intense">
                {job.checkWarning}
              </Text>
            </Box>
          )}
          {doneByJob[job.id] ? (
            <DoneCard message={doneByJob[job.id] ?? ""} onGone={() => forget(job.id)} />
          ) : (
            job.isCurrent && (
              <Box display="flex" gap="spacing.3" flexWrap="wrap" marginTop="spacing.2">
                <Button icon={ACTION_ICONS.accept}
                  variant="secondary"
                  size="small"
                  isLoading={verify.isPending && verifyingId === job.id}
                  isDisabled={verify.isPending && verifyingId !== job.id}
                  onClick={() => {
                    setVerifyingId(job.id);
                    verify.run(() => verifyJobAction({ employmentId: job.id }), (m) => markDone(job.id, m));
                  }}
                >
                  Still in this job
                </Button>
                <Button icon={ACTION_ICONS.edit} variant="tertiary" size="small" onClick={() => setDialog({ kind: "level", job })}>
                  Set level
                </Button>
                <Button icon={ACTION_ICONS.archive} variant="tertiary" size="small" onClick={() => setDialog({ kind: "end", job })}>
                  Job ended
                </Button>
                <Button variant="tertiary" size="small" onClick={() => setDialog({ kind: "move", job })}>
                  Moved to another organisation
                </Button>
              </Box>
            )
          )}
        </Box>
      ))}

      {dialog?.kind === "level" && (
        <SetLevelModal job={dialog.job} onClose={() => setDialog(null)} onDone={(m) => finish(dialog.job.id, m)} />
      )}
      {dialog?.kind === "end" && (
        <EndJobModal job={dialog.job} onClose={() => setDialog(null)} onDone={(m) => finish(dialog.job.id, m)} />
      )}
      {dialog?.kind === "move" && (
        <MoveModal job={dialog.job} onClose={() => setDialog(null)} onDone={(m) => finish(dialog.job.id, m)} />
      )}
    </Box>
  );
}

const jobName = (job: JobView) => [job.title ?? "Role not known", job.accountName].join(" at ");

function Footer({
  onClose,
  isPending,
  canSave,
  onSave,
  saveText,
}: {
  onClose: () => void;
  isPending: boolean;
  canSave: boolean;
  onSave: () => void;
  saveText: string;
}) {
  return (
    <ModalFooter>
      <Box display="flex" justifyContent="flex-end" gap="spacing.3">
        <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
          Cancel
        </Button>
        <Button variant="primary" isDisabled={!canSave} isLoading={isPending} onClick={onSave}>
          {saveText}
        </Button>
      </Box>
    </ModalFooter>
  );
}

function SetLevelModal({ job, onClose, onDone }: { job: JobView; onClose: () => void; onDone: (m: string) => void }) {
  const [level, setLevel] = useState<Level | null>(job.level);
  const { run, isPending, error } = usePersonAction();
  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel="Set level">
      <ModalHeader title="Set level" subtitle={jobName(job)} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <SimpleSelect
            label="Level"
            value={level}
            options={LEVEL_OPTIONS}
            onChange={setLevel}
            isRequired
            helpText={level ? LEVEL_WORDS[level].hint : "A level set by hand is never changed automatically."}
          />
          <ErrorAlert message={error} />
        </Box>
      </ModalBody>
      <Footer
        onClose={onClose}
        isPending={isPending}
        canSave={level !== null}
        saveText="Set level"
        onSave={() => {
          if (!level) return;
          run(() => setJobLevelAction({ employmentId: job.id, level }), onDone);
        }}
      />
    </Modal>
  );
}

function EndJobModal({ job, onClose, onDone }: { job: JobView; onClose: () => void; onDone: (m: string) => void }) {
  const [endDate, setEndDate] = useState<Date | null>(() => new Date());
  const [reason, setReason] = useState("");
  const { run, isPending, error } = usePersonAction();
  const iso = localDateToIso(endDate);
  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel="Job ended">
      <ModalHeader title="Job ended" subtitle={jobName(job)} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <DatePicker
            label="Ended on"
            selectionType="single"
            value={endDate}
            onChange={(d) => setEndDate(d instanceof Date ? d : null)}
            necessityIndicator="required"
          />
          <TextArea
            label="Why (optional)"
            placeholder="e.g. Retired"
            value={reason}
            maxCharacters={500}
            numberOfLines={2}
            onChange={({ value }) => setReason(value ?? "")}
          />
          <Text size="small" color="surface.text.gray.muted">
            If they were a possible champion at this organisation, that record closes too.
          </Text>
          <ErrorAlert message={error} />
        </Box>
      </ModalBody>
      <Footer
        onClose={onClose}
        isPending={isPending}
        canSave={iso !== null}
        saveText="End job"
        onSave={() => {
          if (!iso) return;
          run(() => endJobAction({ employmentId: job.id, endDate: iso, reason: reason.trim() || null }), onDone);
        }}
      />
    </Modal>
  );
}

function MoveModal({ job, onClose, onDone }: { job: JobView; onClose: () => void; onDone: (m: string) => void }) {
  const [org, setOrg] = useState<OrganisationOption | null>(null);
  const [title, setTitle] = useState("");
  const [titleNative, setTitleNative] = useState("");
  const [unit, setUnit] = useState("");
  const [movedOn, setMovedOn] = useState<Date | null>(() => new Date());
  const { run, isPending, error } = usePersonAction();
  const iso = localDateToIso(movedOn);
  const canSave = org !== null && title.trim().length > 0 && iso !== null;

  return (
    <Modal isOpen onDismiss={onClose} size="medium" accessibilityLabel="Moved to another organisation">
      <ModalHeader title="Moved to another organisation" subtitle={`Leaving: ${jobName(job)}`} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <SearchPick
            label="New organisation"
            placeholder="Search by name"
            search={searchOrganisationsAction}
            selected={org}
            onPick={setOrg}
          />
          <Text size="small" color="surface.text.gray.muted">
            Not in the list? Organisations are added by matching their name on a saved page first.
          </Text>
          <TextInput
            label="New job title"
            necessityIndicator="required"
            value={title}
            maxCharacters={300}
            onChange={({ value }) => setTitle(value ?? "")}
          />
          <TextInput
            label="Title in their language (optional)"
            value={titleNative}
            maxCharacters={300}
            onChange={({ value }) => setTitleNative(value ?? "")}
          />
          <TextInput label="Unit (optional)" placeholder="e.g. Air Support Unit" value={unit} maxCharacters={300} onChange={({ value }) => setUnit(value ?? "")} />
          <DatePicker
            label="Moved on"
            selectionType="single"
            value={movedOn}
            onChange={(d) => setMovedOn(d instanceof Date ? d : null)}
            necessityIndicator="required"
          />
          <Text size="small" color="surface.text.gray.muted">
            The old job ends on this day and stays in the history. A champion record at the old organisation closes.
          </Text>
          <ErrorAlert message={error} />
        </Box>
      </ModalBody>
      <Footer
        onClose={onClose}
        isPending={isPending}
        canSave={canSave}
        saveText="Save the move"
        onSave={() => {
          if (!org || !iso) return;
          run(
            () =>
              movePersonAction({
                employmentId: job.id,
                endDate: iso,
                newAccountId: org.id,
                title: title.trim(),
                titleNative: titleNative.trim() || null,
                unit: unit.trim() || null,
                startDate: iso,
              }),
            onDone,
          );
        }}
      />
    </Modal>
  );
}
