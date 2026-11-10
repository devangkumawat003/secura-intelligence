"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  Chip,
  ChipGroup,
  Heading,
  Text,
  TextArea,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import type { SelectedText } from "@/shared/ui/text-selection-toolbar";
import { CLAIM_TYPE_SPECS, validateClaimDraft, type ClaimDraftProblem } from "../../rules/claim-types";
import { factSentence } from "../../rules/fact-words";
import { stageWordingViolation } from "../../rules/stage";
import { DFR_STAGES, type ClaimType, type DfrStage } from "../../rules/vocab";
import { addQuoteToClaim, createClaimFromQuote } from "../../server/write/actions";
import type { ClaimOption, ClaimSaved, SubjectOption } from "../../server/write/types";
import { DateChoice } from "./date-choice";
import {
  FACT_KIND_LABEL,
  MAIN_FACT_KINDS,
  NO_DATE_CHOICE,
  OTHER_FACT_KINDS,
  PERSON_FACT_KINDS,
  STAGE_LABELS,
  STAGE_ORDER,
  buildValue,
  dateWordsIn,
  defaultValueInputs,
  isStageWordProblem,
  previewStatedDate,
  problemsByField,
  subjectNeeds,
  valueFieldsFor,
} from "./form-model";
import { BigChoice, FieldSelect, SubjectPicker } from "./parts";

const NOT_SET = "__not_set__";

/** Plain words for the registry's field problems (its own text may use rule words). */
const PLAIN_PROBLEM: Record<string, string> = {
  quote: "Highlight a sentence on the page first.",
  subjectAccountId: "Pick the organisation.",
  subjectPersonId: "Pick the person.",
  stage: "Pick where they are with drones.",
  claimType: "Pick what kind of fact this is.",
};

const plainProblems = (problems: readonly ClaimDraftProblem[]): ClaimDraftProblem[] =>
  problems.map((p) => (PLAIN_PROBLEM[p.field] && !isStageWordProblem(p) ? { ...p, message: PLAIN_PROBLEM[p.field] as string } : p));

/**
 * "A fact" from a highlighted sentence, guided. Step 1: what kind of fact
 * (big cards). Step 2: only that kind's fields. Before anything is created,
 * a fact you already have is offered first: "Add this as proof".
 */
export function NewClaimForm({
  itemId,
  quote,
  accounts,
  people,
  onSaved,
  onUseExisting,
}: {
  itemId: string;
  quote: SelectedText;
  accounts: readonly SubjectOption[];
  people: readonly SubjectOption[];
  onSaved: (saved: ClaimSaved & { message: string }) => void;
  /** "It's proof for a fact I already have": open the picker. */
  onUseExisting: () => void;
}) {
  const [claimType, setClaimType] = useState<ClaimType | null>(null);
  const [showOther, setShowOther] = useState(false);

  if (!claimType) {
    return (
      <Box display="flex" flexDirection="column" gap="spacing.4">
        <Heading as="h3" size="small">
          What does this sentence say?
        </Heading>
        <Box display="grid" gridTemplateColumns={{ base: "1fr", m: "repeat(3, minmax(0, 1fr))" }} gap="spacing.3">
          {MAIN_FACT_KINDS.map((k) => (
            <BigChoice key={k.type} label={k.label} hint={k.hint} onClick={() => setClaimType(k.type)} />
          ))}
        </Box>
        {showOther ? (
          <Box display="grid" gridTemplateColumns={{ base: "1fr", m: "repeat(3, minmax(0, 1fr))" }} gap="spacing.3">
            {[...OTHER_FACT_KINDS, ...PERSON_FACT_KINDS].map((k) => (
              <BigChoice key={k.type} label={k.label} hint={k.hint} onClick={() => setClaimType(k.type)} />
            ))}
          </Box>
        ) : (
          <Box>
            <Button variant="tertiary" size="small" onClick={() => setShowOther(true)}>
              Other: a tender, funding, an initiative, or something about a person
            </Button>
          </Box>
        )}
        <Box>
          <Button icon={ACTION_ICONS.accept} variant="tertiary" size="small" onClick={onUseExisting}>
            It&apos;s more proof for a fact I already have
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <FactDetails
      key={claimType}
      itemId={itemId}
      quote={quote}
      claimType={claimType}
      accounts={accounts}
      people={people}
      onBack={() => setClaimType(null)}
      onSaved={onSaved}
    />
  );
}

/** Step 2: only the chosen kind's fields, in plain words. */
function FactDetails({
  itemId,
  quote,
  claimType,
  accounts,
  people,
  onBack,
  onSaved,
}: {
  itemId: string;
  quote: SelectedText;
  claimType: ClaimType;
  accounts: readonly SubjectOption[];
  people: readonly SubjectOption[];
  onBack: () => void;
  onSaved: (saved: ClaimSaved & { message: string }) => void;
}) {
  const [accountId, setAccountId] = useState<string | null>(accounts[0]?.id ?? null);
  const [personId, setPersonId] = useState<string | null>(people[0]?.id ?? null);
  const [stage, setStage] = useState<DfrStage | null>(null);
  const [date, setDate] = useState(NO_DATE_CHOICE);
  const [valueInputs, setValueInputs] = useState<Record<string, string>>(() => defaultValueInputs(claimType));
  const [translation, setTranslation] = useState("");
  const [showMore, setShowMore] = useState(false);
  const [problems, setProblems] = useState<ClaimDraftProblem[]>([]);
  const [failure, setFailure] = useState<{ message: string; claimId?: string } | null>(null);
  const [duplicates, setDuplicates] = useState<ClaimOption[] | null>(null);
  const [isSaving, startSaving] = useTransition();
  const router = useRouter();

  const spec = CLAIM_TYPE_SPECS[claimType];
  const needs = subjectNeeds(claimType);
  const errors = problemsByField(problems);
  const stageWordProblem = problems.find(isStageWordProblem);
  const liveStageWords = spec.hasStage && stage ? stageWordingViolation(stage, quote.rawText) : [];
  const fields = valueFieldsFor(claimType);
  // The stage's one-line summary is optional: keep it under "More details".
  const mainFields = claimType === "stage" ? [] : fields;
  const moreFields = claimType === "stage" ? fields : [];

  function draft() {
    const built = buildValue(claimType, valueInputs);
    return {
      built,
      payload: {
        itemId,
        quote: quote.rawText,
        prefix: quote.prefix,
        suffix: quote.suffix,
        translation: translation.trim() || undefined,
        claimType,
        subjectAccountId: needs.account ? accountId : null,
        subjectPersonId: needs.person ? personId : null,
        stage: spec.hasStage ? stage : null,
        // The date only from the page's words; the server reads them again.
        date: date.mode === "stated" ? { words: date.words, precision: date.precision } : null,
        value: built.value,
      },
    };
  }

  function submit(allowDuplicate = false) {
    const { built, payload } = draft();
    // Same check as the server, for instant feedback on every field.
    const local = validateClaimDraft({ ...payload, eventDate: null, datePrecision: null });
    const all = [...built.problems, ...(local.ok ? [] : local.problems)];
    if (date.mode === "stated") {
      const preview = previewStatedDate(date.words, date.precision);
      if (!preview.ok) all.push({ field: "dateWords", message: preview.message ?? "Copy the words from the page that say when." });
    }
    setFailure(null);
    if (all.length > 0) {
      setProblems(plainProblems(all));
      setDuplicates(null);
      return;
    }
    setProblems([]);
    startSaving(async () => {
      const res = await createClaimFromQuote({ ...payload, allowDuplicate });
      if (res.ok) {
        setDuplicates(null);
        onSaved(res);
        return;
      }
      if (res.kind === "invalid") setProblems(plainProblems(res.problems));
      else if (res.kind === "duplicate") setDuplicates(res.duplicates);
      else if (res.kind === "evidence_failed") setFailure({ message: res.message, claimId: res.archived ? undefined : res.claimId });
      else setFailure({ message: res.message });
    });
  }

  /** "Add this as proof" on the fact you already have. */
  function addToExisting(claim: ClaimOption) {
    setFailure(null);
    startSaving(async () => {
      const res = await addQuoteToClaim({
        itemId,
        claimId: claim.id,
        stance: "supports",
        quote: quote.rawText,
        prefix: quote.prefix,
        suffix: quote.suffix,
        translation: translation.trim() || undefined,
      });
      if (res.ok) onSaved(res);
      else setFailure({ message: res.message });
    });
  }

  const err = (key: string) => errors[key];
  const known = new Set(["claimType", "subjectAccountId", "subjectPersonId", "stage", "dateWords", "quote"]);
  const otherProblems = Object.entries(errors).filter(([k]) => !known.has(k) && !fields.some((f) => `value.${f.key}` === k));
  const existing = duplicates?.[0] ?? null;

  const renderField = (f: (typeof fields)[number]) => {
    const key = `value.${f.key}`;
    const set = (v: string) => setValueInputs((prev) => ({ ...prev, [f.key]: v }));
    if (f.kind === "select") {
      return (
        <FieldSelect
          key={f.key}
          label={f.label}
          isRequired={f.required}
          value={valueInputs[f.key] || (f.required ? null : NOT_SET)}
          options={[...(f.required ? [] : [{ value: NOT_SET, title: "Not sure" }]), ...(f.options ?? [])]}
          onChange={(v) => set(!v || v === NOT_SET ? "" : v)}
          helpText={f.help}
          errorText={err(key)}
        />
      );
    }
    return (
      <TextInput
        key={f.key}
        label={f.label.replace(" (optional)", "")}
        name={f.key}
        necessityIndicator={f.required ? "required" : "optional"}
        type={f.kind === "number" ? "number" : "text"}
        placeholder={f.placeholder}
        value={valueInputs[f.key] ?? ""}
        onChange={({ value }) => set(value ?? "")}
        helpText={f.help}
        validationState={err(key) ? "error" : "none"}
        errorText={err(key)}
      />
    );
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      noValidate
    >
      <Box display="flex" flexDirection="column" gap="spacing.5">
        <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
          <Button size="small" variant="tertiary" icon={ACTION_ICONS.back} onClick={onBack} isDisabled={isSaving}>
            Change
          </Button>
          <Heading as="h3" size="small">
            {FACT_KIND_LABEL[claimType] ?? spec.label}
          </Heading>
        </Box>

        {err("quote") && <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} description={err("quote")} />}

        {needs.person && (
          <SubjectPicker label="Who?" kind="person" linked={people} value={personId} onChange={setPersonId} errorText={err("subjectPersonId")} />
        )}
        {needs.account && (
          <SubjectPicker
            label={needs.person ? "At which organisation?" : "Which organisation?"}
            kind="account"
            linked={accounts}
            value={accountId}
            onChange={setAccountId}
            errorText={err("subjectAccountId")}
          />
        )}

        {spec.hasStage && (
          <Box display="flex" flexDirection="column" gap="spacing.2">
            <ChipGroup
              label="Where are they with drones?"
              selectionType="single"
              value={stage ?? ""}
              onChange={({ values }) => {
                const v = values[0];
                setStage(v && (DFR_STAGES as readonly string[]).includes(v) ? (v as DfrStage) : null);
              }}
              necessityIndicator="required"
              validationState={err("stage") && !stageWordProblem ? "error" : "none"}
              errorText={err("stage")}
            >
              {STAGE_ORDER.map((s) => (
                <Chip key={s} value={s}>
                  {STAGE_LABELS[s]}
                </Chip>
              ))}
            </ChipGroup>
            {(stageWordProblem || liveStageWords.length > 0) && (
              <Alert
                color={stageWordProblem ? "negative" : "notice"}
                emphasis="subtle"
                isFullWidth
                isDismissible={false}
                title={`Not “${STAGE_LABELS.deployed}” yet`}
                description={`The sentence says “${(liveStageWords.length > 0 ? liveStageWords : ["will"]).join("”, “")}”: that is a plan, not something they do now. Pick “${STAGE_LABELS.intent}”, “${STAGE_LABELS.pilot}” or “${STAGE_LABELS.procurement}”, or highlight a sentence that says they use drones now.`}
              />
            )}
          </Box>
        )}

        <DateChoice
          value={date}
          onChange={setDate}
          suggestedWords={dateWordsIn(quote.rawText)}
          errorText={err("dateWords")}
          isDisabled={isSaving}
        />

        {mainFields.map(renderField)}

        <Box>
          <Button icon={showMore ? ACTION_ICONS.collapse : ACTION_ICONS.expand} iconPosition="right" size="small" variant="tertiary" onClick={() => setShowMore((v) => !v)}>
            {showMore ? "Fewer details" : "More details"}
          </Button>
        </Box>
        {showMore && (
          <Box display="flex" flexDirection="column" gap="spacing.4">
            {moreFields.map(renderField)}
            <TextArea
              label="Your translation (optional)"
              name="translation"
              value={translation}
              onChange={({ value }) => setTranslation(value ?? "")}
              helpText="Shown under the original sentence."
              numberOfLines={2}
              maxCharacters={4000}
            />
          </Box>
        )}

        {otherProblems.length > 0 && (
          <Alert
            color="negative"
            emphasis="subtle"
            isFullWidth
            isDismissible={false}
            title="Check these"
            description={otherProblems.map(([, m]) => m).join(" ")}
          />
        )}
        {failure && (
          <Alert
            color="negative"
            emphasis="subtle"
            isFullWidth
            title="Not saved"
            description={failure.message}
            actions={failure.claimId ? { primary: { text: "Open the fact", onClick: () => router.push(`/claims/${failure.claimId}`) } } : undefined}
            onDismiss={() => setFailure(null)}
          />
        )}

        {existing ? (
          <Box
            display="flex"
            flexDirection="column"
            gap="spacing.3"
            padding="spacing.4"
            borderRadius="medium"
            borderWidth="thin"
            borderColor="surface.border.primary.normal"
          >
            <Text weight="semibold">You already have this fact:</Text>
            <Text>{factSentence(existing)}</Text>
            {duplicates && duplicates.length > 1 && (
              <Text size="small" color="surface.text.gray.muted">{`And ${duplicates.length - 1} more like it.`}</Text>
            )}
            <Box display="flex" gap="spacing.3" flexWrap="wrap">
              <Button icon={ACTION_ICONS.accept} variant="primary" isLoading={isSaving} onClick={() => addToExisting(existing)}>
                Add this as proof
              </Button>
              <Button icon={ACTION_ICONS.add} variant="secondary" isDisabled={isSaving} onClick={() => submit(true)}>
                It&apos;s a different fact
              </Button>
            </Box>
          </Box>
        ) : (
          <Box display="flex" justifyContent="flex-end">
            <Button icon={ACTION_ICONS.save} type="submit" variant="primary" isLoading={isSaving}>
              Save fact
            </Button>
          </Box>
        )}
      </Box>
    </form>
  );
}
