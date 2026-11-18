"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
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
import c from "../claims.module.css";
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
      <div className={k.stack} style={{ gap: "var(--s4)" }}>
        <h3 className={k.h3}>What does this sentence say?</h3>
        <div className={c.choiceGrid}>
          {MAIN_FACT_KINDS.map((kind) => (
            <BigChoice key={kind.type} label={kind.label} hint={kind.hint} onClick={() => setClaimType(kind.type)} />
          ))}
        </div>
        {showOther ? (
          <div className={c.choiceGrid}>
            {[...OTHER_FACT_KINDS, ...PERSON_FACT_KINDS].map((kind) => (
              <BigChoice key={kind.type} label={kind.label} hint={kind.hint} onClick={() => setClaimType(kind.type)} />
            ))}
          </div>
        ) : (
          <div>
            <Button variant="text" onClick={() => setShowOther(true)}>
              Other: a tender, funding, an initiative, or something about a person
            </Button>
          </div>
        )}
        <div>
          <Button variant="text" onClick={onUseExisting}>
            It&apos;s more proof for a fact I already have
          </Button>
        </div>
      </div>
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
      <label key={f.key} className={k.field}>
        <span className={k.small}>
          {f.label.replace(" (optional)", "")}
          {f.required ? " (required)" : " (optional)"}
        </span>
        <input
          className={k.control}
          name={f.key}
          type={f.kind === "number" ? "number" : "text"}
          placeholder={f.placeholder}
          value={valueInputs[f.key] ?? ""}
          aria-invalid={err(key) ? true : undefined}
          onChange={(e) => set(e.target.value)}
        />
        {f.help ? <span className={k.small}>{f.help}</span> : null}
        {err(key) ? <span className={k.errorText}>{err(key)}</span> : null}
      </label>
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
      <div className={k.stack} style={{ gap: "var(--s4)" }}>
        <div className={c.wrap}>
          <Button variant="text" onClick={onBack} disabled={isSaving}>
            Change
          </Button>
          <h3 className={k.h3}>{FACT_KIND_LABEL[claimType] ?? spec.label}</h3>
        </div>

        {err("quote") && (
          <p className={k.errorText} role="alert">
            {err("quote")}
          </p>
        )}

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
          <div className={k.stack} style={{ gap: "var(--s2)" }}>
            <fieldset className={c.radioRow} aria-invalid={err("stage") && !stageWordProblem ? true : undefined}>
              <legend>Where are they with drones? (required)</legend>
              {STAGE_ORDER.map((s) => (
                <label key={s} className={k.choice}>
                  <input
                    type="radio"
                    name="new-fact-stage"
                    value={s}
                    checked={stage === s}
                    onChange={() => setStage((DFR_STAGES as readonly string[]).includes(s) ? (s as DfrStage) : null)}
                  />
                  <span>{STAGE_LABELS[s]}</span>
                </label>
              ))}
            </fieldset>
            {err("stage") && !stageWordProblem ? <span className={k.errorText}>{err("stage")}</span> : null}
            {(stageWordProblem || liveStageWords.length > 0) && (
              <div className={`${c.notice} ${stageWordProblem ? c.noticeBad : ""}`} role={stageWordProblem ? "alert" : "note"}>
                <b>{`Not “${STAGE_LABELS.deployed}” yet`}</b>
                <span>{`The sentence says “${(liveStageWords.length > 0 ? liveStageWords : ["will"]).join("”, “")}”: that is a plan, not something they do now. Pick “${STAGE_LABELS.intent}”, “${STAGE_LABELS.pilot}” or “${STAGE_LABELS.procurement}”, or highlight a sentence that says they use drones now.`}</span>
              </div>
            )}
          </div>
        )}

        <DateChoice
          value={date}
          onChange={setDate}
          suggestedWords={dateWordsIn(quote.rawText)}
          errorText={err("dateWords")}
          isDisabled={isSaving}
        />

        {mainFields.map(renderField)}

        <div>
          <Button variant="text" aria-expanded={showMore} onClick={() => setShowMore((v) => !v)}>
            {showMore ? "Fewer details" : "More details"}
          </Button>
        </div>
        {showMore && (
          <div className={k.stack} style={{ gap: "var(--s4)" }}>
            {moreFields.map(renderField)}
            <label className={k.field}>
              <span className={k.small}>Your translation (optional)</span>
              <textarea
                className={k.control}
                name="translation"
                value={translation}
                onChange={(e) => setTranslation(e.target.value)}
                rows={2}
                maxLength={4000}
              />
              <span className={k.small}>Shown under the original sentence.</span>
            </label>
          </div>
        )}

        {otherProblems.length > 0 && (
          <div className={`${c.notice} ${c.noticeBad}`} role="alert">
            <b>Check these</b>
            <span>{otherProblems.map(([, m]) => m).join(" ")}</span>
          </div>
        )}
        {failure && (
          <div className={`${c.notice} ${c.noticeBad}`} role="alert">
            <b>Not saved</b>
            <span>{failure.message}</span>
            <div className={c.wrap}>
              {failure.claimId ? (
                <Button variant="secondary" onClick={() => router.push(`/claims/${failure.claimId}`)}>
                  Open the fact
                </Button>
              ) : null}
              <Button variant="text" onClick={() => setFailure(null)}>
                Dismiss
              </Button>
            </div>
          </div>
        )}

        {existing ? (
          <div className={c.notice}>
            <b>You already have this fact:</b>
            <span>{factSentence(existing)}</span>
            {duplicates && duplicates.length > 1 && <span className={k.small}>{`And ${duplicates.length - 1} more like it.`}</span>}
            <div className={c.wrap}>
              <Button variant="primary" disabled={isSaving} aria-busy={isSaving} onClick={() => addToExisting(existing)}>
                Add this as proof
              </Button>
              <Button variant="secondary" disabled={isSaving} onClick={() => submit(true)}>
                It&apos;s a different fact
              </Button>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", justifyContent: "flex-end" }}>
            <Button type="submit" variant="primary" disabled={isSaving} aria-busy={isSaving}>
              Save fact
            </Button>
          </div>
        )}
      </div>
    </form>
  );
}
