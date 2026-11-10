"use client";

import { useState, useTransition } from "react";
import { Alert, Box, Button, Radio, RadioGroup, SearchIcon, Text, TextArea, TextInput } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import type { SelectedText } from "@/shared/ui/text-selection-toolbar";
import { CONFIDENCE_WORDS } from "@/shared/ui/words";
import { STANCES, type Stance } from "../../rules/vocab";
import { addQuoteToClaim, searchQuoteClaims } from "../../server/write/actions";
import type { ClaimOption, ClaimSaved } from "../../server/write/types";
import { STANCE_LABELS, describeClaim } from "./form-model";

const claimHelp = (c: ClaimOption) =>
  [`${CONFIDENCE_WORDS[c.confidence].label}${c.isManual ? " (set by hand)" : ""}`, c.disputed ? "a weaker source disagrees" : null]
    .filter(Boolean)
    .join(" · ");

/** More proof for a fact you already have: pick the fact, say whether this page agrees. */
export function ExistingClaimForm({
  itemId,
  quote,
  claims,
  preselected,
  onSaved,
}: {
  itemId: string;
  quote: SelectedText;
  /** Facts about the records matched on this page, newest first. */
  claims: readonly ClaimOption[];
  /** A fact to pick for the person. */
  preselected: ClaimOption | null;
  onSaved: (saved: ClaimSaved & { message: string }) => void;
}) {
  const [found, setFound] = useState<ClaimOption[]>(preselected ? [preselected] : []);
  const [claimId, setClaimId] = useState<string | null>(preselected?.id ?? null);
  const [stance, setStance] = useState<Stance>("supports");
  const [translation, setTranslation] = useState("");
  const [q, setQ] = useState("");
  const [searchMessage, setSearchMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSearching, startSearch] = useTransition();
  const [isSaving, startSaving] = useTransition();

  const seen = new Set<string>();
  const options = [...found, ...claims].filter((c) => (seen.has(c.id) ? false : (seen.add(c.id), true)));

  function search() {
    const term = q.trim();
    if (term.length < 2) {
      setSearchMessage("Type at least 2 letters of an organisation or person name.");
      return;
    }
    setSearchMessage(null);
    startSearch(async () => {
      const res = await searchQuoteClaims({ q: term });
      if (!res.ok) {
        setSearchMessage(res.message);
        return;
      }
      setFound(res.hits);
      setSearchMessage(res.hits.length === 0 ? `No facts about a name like “${term}”.` : `${res.hits.length} found, listed first.`);
    });
  }

  function submit() {
    if (!claimId) {
      setError("Pick a fact.");
      return;
    }
    setError(null);
    startSaving(async () => {
      const res = await addQuoteToClaim({
        itemId,
        claimId,
        stance,
        quote: quote.rawText,
        prefix: quote.prefix,
        suffix: quote.suffix,
        translation: translation.trim() || undefined,
      });
      if (res.ok) onSaved(res);
      else setError(res.message);
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      noValidate
    >
      <Box display="flex" flexDirection="column" gap="spacing.5">
        <Box display="flex" gap="spacing.3" alignItems="flex-end">
          <Box flex="1">
            <TextInput
              label="Find facts by organisation or person"
              size="small"
              icon={SearchIcon}
              placeholder="Name"
              value={q}
              onChange={({ value }) => setQ(value ?? "")}
              onKeyDown={({ key, event }) => {
                if (key === "Enter") {
                  event.preventDefault();
                  search();
                }
              }}
              helpText={searchMessage ?? undefined}
            />
          </Box>
          <Button icon={ACTION_ICONS.search} size="small" variant="secondary" isLoading={isSearching} onClick={search}>
            Search
          </Button>
        </Box>

        {options.length === 0 ? (
          <Text size="small" color="surface.text.gray.muted">
            No facts yet about the organisations or people matched on this page. Search by name, or go back and add a new fact.
          </Text>
        ) : (
          <Box maxHeight="320px" overflowY="auto" paddingRight="spacing.2">
            <RadioGroup
              label="Which fact?"
              necessityIndicator="required"
              value={claimId ?? ""}
              onChange={({ value }) => setClaimId(value)}
              validationState={error === "Pick a fact." ? "error" : "none"}
              errorText="Pick a fact."
              size="small"
            >
              {options.map((c) => (
                <Radio key={c.id} value={c.id} helpText={claimHelp(c)}>
                  {describeClaim(c)}
                </Radio>
              ))}
            </RadioGroup>
          </Box>
        )}

        <RadioGroup label="Does this page agree?" value={stance} onChange={({ value }) => setStance(value === "contradicts" ? "contradicts" : "supports")} labelPosition="top">
          {STANCES.map((s) => (
            <Radio
              key={s}
              value={s}
              helpText={s === "supports" ? "It says the same thing." : "It says otherwise. Both pages are shown side by side on the fact."}
            >
              {STANCE_LABELS[s]}
            </Radio>
          ))}
        </RadioGroup>

        <TextArea
          label="Your translation (optional)"
          name="translation"
          value={translation}
          onChange={({ value }) => setTranslation(value ?? "")}
          helpText="Shown under the original sentence."
          numberOfLines={2}
          maxCharacters={4000}
        />

        {error && error !== "Pick a fact." && (
          <Alert color="negative" emphasis="subtle" isFullWidth title="Not saved" description={error} onDismiss={() => setError(null)} />
        )}

        <Box display="flex" justifyContent="flex-end">
          <Button icon={ACTION_ICONS.accept} type="submit" variant="primary" isLoading={isSaving}>
            Add as proof
          </Button>
        </Box>
      </Box>
    </form>
  );
}
