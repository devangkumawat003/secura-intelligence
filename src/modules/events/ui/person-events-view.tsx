"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Button,
  CalendarIcon,
  DatePicker,
  Divider,
  EmptyState,
  FileUpload,
  Heading,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Radio,
  RadioGroup,
  Text,
  TextArea,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { DoneCard } from "@/shared/ui/done-card";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { APPEARANCE_ROLE_WORDS, PUBLISHER_CHOICES, type PublisherChoice } from "@/shared/ui/words";
import { APPEARANCE_ROLES, COMMUNITY_TYPES, COMMUNITY_TYPE_WORDS, type AppearanceRole, type CommunityType } from "../rules/vocab";
import {
  addAppearanceAction,
  addAppearanceFromFileAction,
  addAppearanceFromSourceAction,
  addMembershipAction,
  searchCommunitiesAction,
  searchEditionsAction,
} from "../server/actions";
import type {
  AppearanceView,
  CommunityOption,
  EditionOption,
  EventsActionResult,
  MembershipView,
  ProofFactOption,
} from "../server/types";
import { localDateToIso, SearchPick, SimpleSelect } from "./fields";

const ROLE_OPTIONS = APPEARANCE_ROLES.map((r) => ({ value: r, title: APPEARANCE_ROLE_WORDS[r] }));
const TYPE_OPTIONS = COMMUNITY_TYPES.map((t) => ({ value: t, title: COMMUNITY_TYPE_WORDS[t] }));

/** Short label for a proof fact in a picker. */
const proofOptions = (facts: ProofFactOption[]) =>
  facts.map((f) => ({ value: f.id, title: f.sentence.length > 90 ? `${f.sentence.slice(0, 87)}…` : f.sentence }));

function ProofLine({ claimId }: { claimId: string | null }) {
  return claimId ? (
    <AppLink href={`/claims/${claimId}`} size="small">
      Open the proof
    </AppLink>
  ) : (
    <Badge color="notice" size="small">
      No proof yet
    </Badge>
  );
}

/** Runs a server action from a modal; reports a plain error, or calls onOk. */
function useAction() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  function run(action: () => Promise<EventsActionResult>, onOk: (message: string) => void) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) {
          onOk(result.message);
          router.refresh();
        } else {
          setError(result.message);
        }
      } catch {
        setError("Could not reach the server. Try again.");
      }
    });
  }
  return { run, isPending, error, clearError: () => setError(null) };
}

function ErrorAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} description={message} />;
}

/**
 * Events and communities for one person: each item says whether a fact
 * backs it ("No proof yet" when not). Add forms pick existing events; a new
 * community can be named here.
 */
export function PersonEventsView({
  personId,
  personName,
  appearances,
  memberships,
  proofFacts,
}: {
  personId: string;
  personName: string;
  appearances: AppearanceView[];
  memberships: MembershipView[];
  proofFacts: ProofFactOption[];
}) {
  const [eventOpen, setEventOpen] = useState(false);
  const [communityOpen, setCommunityOpen] = useState(false);
  const [eventDone, setEventDone] = useState<string | null>(null);
  const [communityDone, setCommunityDone] = useState<string | null>(null);

  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <Box display="flex" flexDirection="column" gap="spacing.3">
        <Box display="flex" justifyContent="space-between" alignItems="center" gap="spacing.3">
          <Heading as="h3" size="small">
            Events
          </Heading>
          <Button variant="secondary" size="small" icon={ACTION_ICONS.add} onClick={() => setEventOpen(true)}>
            Add event
          </Button>
        </Box>
        {eventDone && <DoneCard message={eventDone} onGone={() => setEventDone(null)} />}
        {appearances.length === 0 ? (
          <EmptyState asset={<EmptyStateIcon icon={CalendarIcon} />} size="small" title="No events yet" description={`Add an event where ${personName} spoke, exhibited or attended.`} />
        ) : (
          appearances.map((a, i) => (
            <Box key={a.id} display="flex" flexDirection="column" gap="spacing.2">
              {i > 0 && <Divider />}
              <Box display="flex" justifyContent="space-between" alignItems="baseline" gap="spacing.3" flexWrap="wrap">
                <Box flex="1" minWidth="0px">
                  <Text weight="semibold">{a.title}</Text>
                </Box>
                <Badge color="primary" size="small">
                  {APPEARANCE_ROLE_WORDS[a.role]}
                </Badge>
              </Box>
              {a.topic && <Text size="small">{`Topic: ${a.topic}`}</Text>}
              <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
                {a.placeAndDate && (
                  <Text size="small" color="surface.text.gray.muted">
                    {a.placeAndDate}
                  </Text>
                )}
                <ProofLine claimId={a.proofClaimId} />
              </Box>
            </Box>
          ))
        )}
      </Box>

      <Divider />

      <Box display="flex" flexDirection="column" gap="spacing.3">
        <Box display="flex" justifyContent="space-between" alignItems="center" gap="spacing.3">
          <Heading as="h3" size="small">
            Communities
          </Heading>
          <Button variant="secondary" size="small" icon={ACTION_ICONS.add} onClick={() => setCommunityOpen(true)}>
            Add community
          </Button>
        </Box>
        {communityDone && <DoneCard message={communityDone} onGone={() => setCommunityDone(null)} />}
        {memberships.length === 0 ? (
          <EmptyState asset={<EmptyStateIcon icon={CalendarIcon} />} size="small" title="No communities yet" description="Associations, working groups or online groups they belong to." />
        ) : (
          memberships.map((m, i) => (
            <Box key={m.id} display="flex" flexDirection="column" gap="spacing.2">
              {i > 0 && <Divider />}
              <Box display="flex" justifyContent="space-between" alignItems="baseline" gap="spacing.3" flexWrap="wrap">
                <Box flex="1" minWidth="0px">
                  <Text weight="semibold">{m.communityName}</Text>
                </Box>
                {m.communityType && (
                  <Badge color="neutral" size="small">
                    {COMMUNITY_TYPE_WORDS[m.communityType]}
                  </Badge>
                )}
              </Box>
              <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
                <Text size="small" color="surface.text.gray.muted">
                  {[m.role ?? "Member", m.period].filter(Boolean).join(" · ")}
                </Text>
                <ProofLine claimId={m.proofClaimId} />
              </Box>
            </Box>
          ))
        )}
      </Box>

      {eventOpen && (
        <AddEventModal
          personId={personId}
          proofFacts={proofFacts}
          onClose={() => setEventOpen(false)}
          onDone={(message) => {
            setEventOpen(false);
            setEventDone(message);
          }}
        />
      )}
      {communityOpen && (
        <AddCommunityModal
          personId={personId}
          proofFacts={proofFacts}
          onClose={() => setCommunityOpen(false)}
          onDone={(message) => {
            setCommunityOpen(false);
            setCommunityDone(message);
          }}
        />
      )}
    </Box>
  );
}

function ProofPicker({
  proofFacts,
  value,
  onChange,
}: {
  proofFacts: ProofFactOption[];
  value: string | null;
  onChange: (v: string | null) => void;
}) {
  if (proofFacts.length === 0) {
    return (
      <Text size="small" color="surface.text.gray.muted">
        No facts about this person yet to use as proof. You can add it now and link proof later.
      </Text>
    );
  }
  return (
    <SimpleSelect
      label="Proof (optional)"
      value={value}
      options={proofOptions(proofFacts)}
      onChange={onChange}
      noneLabel="No proof yet"
      helpText="A fact about this person that shows this."
    />
  );
}

type EventSourceMode = "saved" | "page" | "pasted_text" | "file" | "team_note";

const SOURCE_MODES: { value: EventSourceMode; label: string; help: string }[] = [
  { value: "saved", label: "Already saved", help: "Pick an event we already have." },
  { value: "page", label: "A web page", help: "Paste the address of a page that names the event (speaker list, agenda, news)." },
  { value: "pasted_text", label: "Pasted text", help: "Paste text from an event app, brochure, email or PDF and say where it is from." },
  { value: "file", label: "A file", help: "Upload a PDF or Word file that names the event (agenda, brochure), up to 15 MB." },
  { value: "team_note", label: "Our team saw it", help: "No page at all. Say how you know; the note is saved with your name." },
];

// Same as the evidence module's FILE_ACCEPT / MAX_FILE_BYTES. Kept here because its
// client entry also exports content hashing (node:crypto), which must not reach the browser.
// The server checks type (by first bytes) and size again.
const FILE_ACCEPT = ".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";
const MAX_FILE_BYTES = 15 * 1024 * 1024;

const PUBLISHER_OPTIONS = PUBLISHER_CHOICES.map((c) => ({ value: c.value, title: c.label }));

function AddEventModal({
  personId,
  proofFacts,
  onClose,
  onDone,
}: {
  personId: string;
  proofFacts: ProofFactOption[];
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [mode, setMode] = useState<EventSourceMode>("saved");
  const [edition, setEdition] = useState<EditionOption | null>(null);
  const [role, setRole] = useState<AppearanceRole | null>(null);
  const [topic, setTopic] = useState("");
  const [proof, setProof] = useState<string | null>(null);
  // A new event from a source
  const [eventName, setEventName] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [url, setUrl] = useState("");
  const [text, setText] = useState("");
  const [capturedFrom, setCapturedFrom] = useState("");
  const [publisher, setPublisher] = useState<PublisherChoice | null>(null);
  const [howWeKnow, setHowWeKnow] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const { run, isPending, error } = useAction();

  const hasEvent = mode === "saved" ? edition !== null : eventName.trim().length >= 2;
  const hasSource =
    mode === "saved" ||
    (mode === "page" && url.trim() !== "" && publisher !== null) ||
    (mode === "pasted_text" && text.trim().length >= 10 && capturedFrom.trim() !== "" && publisher !== null) ||
    (mode === "file" && file !== null && capturedFrom.trim() !== "" && publisher !== null) ||
    (mode === "team_note" && howWeKnow.trim().length >= 5);
  const canSave = role !== null && hasEvent && hasSource;
  const help = SOURCE_MODES.find((m) => m.value === mode)?.help;

  function save() {
    if (!role) return;
    const common = { personId, role, topic: topic.trim() || null, proofClaimId: proof };
    if (mode === "saved") {
      if (!edition) return;
      run(() => addAppearanceAction({ ...common, editionId: edition.id }), onDone);
      return;
    }
    const event = { eventName: eventName.trim(), year: year.trim() || null, city: city.trim() || null, country: country.trim() || null };
    if (mode === "file") {
      if (!file) return;
      // A File can't travel as plain JSON: send everything as FormData.
      const formData = new FormData();
      formData.set("file", file);
      formData.set("personId", personId);
      formData.set("role", role);
      formData.set("topic", common.topic ?? "");
      formData.set("proofClaimId", proof ?? "");
      formData.set("eventName", event.eventName);
      formData.set("year", event.year ?? "");
      formData.set("city", event.city ?? "");
      formData.set("country", event.country ?? "");
      formData.set("capturedFrom", capturedFrom.trim());
      formData.set("publisher", publisher ?? "");
      run(() => addAppearanceFromFileAction(formData), (message) => {
        requestNavCountsRefresh();
        onDone(message);
      });
      return;
    }
    const source =
      mode === "page"
        ? { kind: "page" as const, url: url.trim(), publisher: publisher ?? "" }
        : mode === "pasted_text"
          ? { kind: "pasted_text" as const, text, capturedFrom: capturedFrom.trim(), publisher: publisher ?? "" }
          : { kind: "team_note" as const, howWeKnow: howWeKnow.trim() };
    run(() => addAppearanceFromSourceAction({ ...common, ...event, source }), (message) => {
      requestNavCountsRefresh();
      onDone(message);
    });
  }

  return (
    <Modal isOpen onDismiss={onClose} size="medium" accessibilityLabel="Add event">
      <ModalHeader title="Add event" subtitle="Pick a saved event, or add a new one from where you found it." />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.5">
          <RadioGroup
            label="Where is the event from?"
            value={mode}
            onChange={({ value }) => setMode((SOURCE_MODES.find((m) => m.value === value)?.value ?? "saved"))}
            helpText={help}
          >
            {SOURCE_MODES.map((m) => (
              <Radio key={m.value} value={m.value}>
                {m.label}
              </Radio>
            ))}
          </RadioGroup>

          {mode === "saved" ? (
            <SearchPick
              label="Event"
              placeholder="e.g. Commercial UAV Expo"
              search={searchEditionsAction}
              selected={edition}
              onPick={setEdition}
            />
          ) : (
            <>
              {mode === "page" && (
                <TextInput label="Page address" type="url" necessityIndicator="required" placeholder="https://" value={url} onChange={({ value }) => setUrl(value ?? "")} />
              )}
              {mode === "pasted_text" && (
                <>
                  <TextArea
                    label="Text that names the event"
                    necessityIndicator="required"
                    placeholder="Paste the agenda, speaker list or email text here"
                    numberOfLines={5}
                    value={text}
                    onChange={({ value }) => setText(value ?? "")}
                  />
                  <TextInput
                    label="Where is this text from?"
                    necessityIndicator="required"
                    placeholder="e.g. Event app agenda, printed brochure, invitation email"
                    value={capturedFrom}
                    maxCharacters={300}
                    onChange={({ value }) => setCapturedFrom(value ?? "")}
                  />
                </>
              )}
              {mode === "file" && (
                <>
                  <FileUpload
                    label="File that names the event"
                    uploadType="single"
                    accept={FILE_ACCEPT}
                    maxSize={MAX_FILE_BYTES}
                    necessityIndicator="required"
                    isRequired
                    helpText="PDF or Word (.docx), up to 15 MB. Scans and photos can't be read yet."
                    fileList={file ? [file] : []}
                    onChange={({ fileList }) => setFile(fileList[0] ?? null)}
                    onDrop={({ fileList }) => setFile(fileList[0] ?? null)}
                    onRemove={() => setFile(null)}
                    onDismiss={() => setFile(null)}
                  />
                  <TextInput
                    label="Where is this file from?"
                    necessityIndicator="required"
                    placeholder="e.g. Event brochure, emailed by the organiser"
                    value={capturedFrom}
                    maxCharacters={300}
                    onChange={({ value }) => setCapturedFrom(value ?? "")}
                  />
                </>
              )}
              {(mode === "page" || mode === "pasted_text" || mode === "file") && (
                <SimpleSelect label="Who published this?" value={publisher} options={PUBLISHER_OPTIONS} onChange={setPublisher} isRequired />
              )}
              <TextInput
                label="Event name"
                necessityIndicator="required"
                placeholder="e.g. Commercial UAV Expo 2026"
                helpText={
                  mode === "team_note"
                    ? "As people call it."
                    : mode === "file"
                      ? "Exactly as the file writes it. We check it is there."
                      : "Exactly as the page or text writes it. We check it is there."
                }
                value={eventName}
                maxCharacters={300}
                onChange={({ value }) => setEventName(value ?? "")}
              />
              <Box display="flex" gap="spacing.3" flexWrap="wrap">
                <Box flex="1" minWidth="100px">
                  <TextInput label="Year" type="number" value={year} onChange={({ value }) => setYear(value ?? "")} />
                </Box>
                <Box flex="2" minWidth="160px">
                  <TextInput label="City (optional)" value={city} maxCharacters={200} onChange={({ value }) => setCity(value ?? "")} />
                </Box>
                <Box flex="1" minWidth="100px">
                  <TextInput label="Country (optional)" placeholder="e.g. US" value={country} maxCharacters={2} onChange={({ value }) => setCountry((value ?? "").toUpperCase())} />
                </Box>
              </Box>
              {mode === "team_note" && (
                <TextArea
                  label="How do you know?"
                  necessityIndicator="required"
                  placeholder="e.g. I saw her speak on the DFR panel; we talked at booth 12."
                  helpText="Saved as our team's note with your name. It never proves a fact on its own; an approver can confirm it."
                  numberOfLines={3}
                  value={howWeKnow}
                  onChange={({ value }) => setHowWeKnow(value ?? "")}
                />
              )}
            </>
          )}

          <Divider />
          <SimpleSelect label="Their role there" value={role} options={ROLE_OPTIONS} onChange={setRole} isRequired />
          <TextInput label="Topic (optional)" placeholder="e.g. Drones as first responders in Lisbon" value={topic} maxCharacters={500} onChange={({ value }) => setTopic(value ?? "")} />
          <ProofPicker proofFacts={proofFacts} value={proof} onChange={setProof} />
          <ErrorAlert message={error} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            Cancel
          </Button>
          <Button icon={ACTION_ICONS.add} variant="primary" isDisabled={!canSave} isLoading={isPending} onClick={save}>
            Add event
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

function AddCommunityModal({
  personId,
  proofFacts,
  onClose,
  onDone,
}: {
  personId: string;
  proofFacts: ProofFactOption[];
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [mode, setMode] = useState<"existing" | "new">("existing");
  const [community, setCommunity] = useState<CommunityOption | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState<CommunityType | null>(null);
  const [url, setUrl] = useState("");
  const [role, setRole] = useState("");
  const [since, setSince] = useState<Date | null>(null);
  const [proof, setProof] = useState<string | null>(null);
  const { run, isPending, error } = useAction();
  const canSave = mode === "existing" ? community !== null : name.trim().length >= 2;

  return (
    <Modal isOpen onDismiss={onClose} size="medium" accessibilityLabel="Add community">
      <ModalHeader title="Add community" subtitle="An association, working group or online group they belong to." />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <RadioGroup
            label="Which community?"
            value={mode}
            onChange={({ value }) => setMode(value === "new" ? "new" : "existing")}
            orientation="horizontal"
          >
            <Radio value="existing">One we already have</Radio>
            <Radio value="new">A new one</Radio>
          </RadioGroup>
          {mode === "existing" ? (
            <SearchPick
              label="Community"
              placeholder="e.g. European Police Drone Network"
              search={searchCommunitiesAction}
              selected={community}
              onPick={setCommunity}
            />
          ) : (
            <>
              <TextInput label="Name" necessityIndicator="required" value={name} maxCharacters={200} onChange={({ value }) => setName(value ?? "")} />
              <SimpleSelect label="Kind (optional)" value={type} options={TYPE_OPTIONS} onChange={setType} noneLabel="Not set" />
              <TextInput label="Website (optional)" type="url" placeholder="https://" value={url} onChange={({ value }) => setUrl(value ?? "")} />
            </>
          )}
          <TextInput label="Their role (optional)" placeholder="e.g. Board member" value={role} maxCharacters={200} onChange={({ value }) => setRole(value ?? "")} />
          <DatePicker label="Member since (optional)" selectionType="single" value={since} onChange={(d) => setSince(d instanceof Date ? d : null)} />
          <ProofPicker proofFacts={proofFacts} value={proof} onChange={setProof} />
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
            isDisabled={!canSave}
            isLoading={isPending}
            onClick={() =>
              run(
                () =>
                  addMembershipAction({
                    personId,
                    communityId: mode === "existing" ? (community?.id ?? null) : null,
                    newCommunity: mode === "new" ? { name: name.trim(), type, url: url.trim() || null } : null,
                    role: role.trim() || null,
                    since: localDateToIso(since),
                    proofClaimId: proof,
                  }),
                onDone,
              )
            }
          >
            Add community
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}
