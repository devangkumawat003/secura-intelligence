"use client";

import { useState } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Divider,
  EmptyState,
  MailIcon,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Text,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { DoneCard } from "@/shared/ui/done-card";
import { EMAIL_STATUS_WORDS } from "@/shared/ui/words";
import { addEmailAction, setEmailStatusAction } from "../../server/person/actions";
import { EMAIL_STATUSES, type EmailStatus, type EmailView } from "../../server/person/types";
import { SimpleSelect } from "./fields";
import { usePersonAction } from "./use-person-action";

const STATUS_COLOR = { valid: "positive", risky: "neutral", bounced: "negative" } as const;
const STATUS_OPTIONS = EMAIL_STATUSES.map((s) => ({ value: s, title: EMAIL_STATUS_WORDS[s] }));
const looksLikeEmail = (v: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v.trim());

function ErrorAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} description={message} />;
}

/** Work emails with their status; add one, or change a status. */
export function EmailsView({ personId, emails }: { personId: string; emails: EmailView[] }) {
  const [adding, setAdding] = useState(false);
  const [changing, setChanging] = useState<EmailView | null>(null);
  const [done, setDone] = useState<string | null>(null);

  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      {done && <DoneCard message={done} onGone={() => setDone(null)} />}
      {emails.length === 0 ? (
        <EmptyState asset={<EmptyStateIcon icon={MailIcon} />} size="small" title="No work email yet" description="Add the email they use at work." />
      ) : (
        emails.map((e, i) => (
          <Box key={e.id} display="flex" flexDirection="column" gap="spacing.2">
            {i > 0 && <Divider />}
            <Box display="flex" justifyContent="space-between" alignItems="center" gap="spacing.3" flexWrap="wrap">
              <Box display="flex" flexDirection="column" gap="spacing.1" minWidth="0px">
                <Text weight="semibold">{e.email}</Text>
                {e.status === "valid" && e.checkedOn && (
                  <Text size="small" color="surface.text.gray.muted">
                    {`Checked ${e.checkedOn}`}
                  </Text>
                )}
              </Box>
              <Box display="flex" alignItems="center" gap="spacing.3">
                <Badge color={STATUS_COLOR[e.status]} size="small">
                  {EMAIL_STATUS_WORDS[e.status]}
                </Badge>
                <Button icon={ACTION_ICONS.edit} variant="tertiary" size="small" onClick={() => setChanging(e)} accessibilityLabel={`Change the status of ${e.email}`}>
                  Change
                </Button>
              </Box>
            </Box>
          </Box>
        ))
      )}
      <Box>
        <Button variant="secondary" size="small" icon={ACTION_ICONS.add} onClick={() => setAdding(true)}>
          Add work email
        </Button>
      </Box>

      {adding && (
        <AddEmailModal
          personId={personId}
          onClose={() => setAdding(false)}
          onDone={(m) => {
            setAdding(false);
            setDone(m);
          }}
        />
      )}
      {changing && (
        <EmailStatusModal
          email={changing}
          onClose={() => setChanging(null)}
          onDone={(m) => {
            setChanging(null);
            setDone(m);
          }}
        />
      )}
    </Box>
  );
}

function AddEmailModal({ personId, onClose, onDone }: { personId: string; onClose: () => void; onDone: (m: string) => void }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<EmailStatus | null>("risky");
  const [touched, setTouched] = useState(false);
  const { run, isPending, error } = usePersonAction();
  const valid = looksLikeEmail(email);

  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel="Add work email">
      <ModalHeader title="Add work email" />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <TextInput
            label="Work email"
            type="email"
            necessityIndicator="required"
            placeholder="name@agency.gov"
            value={email}
            onChange={({ value }) => setEmail(value ?? "")}
            onBlur={() => setTouched(true)}
            validationState={touched && !valid ? "error" : "none"}
            errorText="Enter a valid email, like name@agency.gov."
            helpText="Work emails only. Never a personal email."
          />
          <SimpleSelect label="Status" value={status} options={STATUS_OPTIONS} onChange={setStatus} isRequired />
          <ErrorAlert message={error} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            Cancel
          </Button>
          <Button icon={ACTION_ICONS.add}
            variant="primary"
            isDisabled={!valid || status === null}
            isLoading={isPending}
            onClick={() => run(() => addEmailAction({ personId, email: email.trim(), status: status ?? "risky" }), onDone)}
          >
            Add email
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

function EmailStatusModal({ email, onClose, onDone }: { email: EmailView; onClose: () => void; onDone: (m: string) => void }) {
  const [status, setStatus] = useState<EmailStatus | null>(email.status);
  const { run, isPending, error } = usePersonAction();
  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel="Change email status">
      <ModalHeader title="Change email status" subtitle={email.email} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <SimpleSelect label="Status" value={status} options={STATUS_OPTIONS} onChange={setStatus} isRequired />
          <ErrorAlert message={error} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            Cancel
          </Button>
          <Button icon={ACTION_ICONS.save}
            variant="primary"
            isDisabled={status === null || status === email.status}
            isLoading={isPending}
            onClick={() => {
              if (!status) return;
              run(() => setEmailStatusAction({ emailId: email.id, status }), onDone);
            }}
          >
            Save
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}
