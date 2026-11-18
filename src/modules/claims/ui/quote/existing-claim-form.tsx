"use client";

import { useState, useTransition } from "react";
import { Button } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import type { SelectedText } from "@/shared/ui/text-selection-toolbar";
import { CONFIDENCE_WORDS } from "@/shared/ui/words";
import { STANCES, type Stance } from "../../rules/vocab";
import { addQuoteToClaim, searchQuoteClaims } from "../../server/write/actions";
import type { ClaimOption, ClaimSaved } from "../../server/write/types";
import c from "../claims.module.css";
import { STANCE_LABELS, describeClaim } from "./form-model";
import { RadioList } from "./parts";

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
      <div className={k.stack} style={{ gap: "var(--s4)" }}>
        <div className={c.searchRow}>
          <label className={k.field}>
            <span className={k.small}>Find facts by organisation or person</span>
            <input
              className={k.control}
              type="search"
              placeholder="Name"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  search();
                }
              }}
            />
            {searchMessage ? <span className={k.small}>{searchMessage}</span> : null}
          </label>
          <Button variant="secondary" disabled={isSearching} aria-busy={isSearching} onClick={search}>
            Search
          </Button>
        </div>

        {options.length === 0 ? (
          <span className={k.muted}>
            No facts yet about the organisations or people matched on this page. Search by name, or go back and add a new fact.
          </span>
        ) : (
          <div style={{ maxHeight: 320, overflowY: "auto", paddingRight: "var(--s2)" }}>
            <RadioList
              label="Which fact?"
              isRequired
              value={claimId}
              onChange={setClaimId}
              errorText={error === "Pick a fact." ? "Pick a fact." : undefined}
              options={options.map((o) => ({ value: o.id, label: describeClaim(o), help: claimHelp(o) }))}
            />
          </div>
        )}

        <RadioList
          label="Does this page agree?"
          value={stance}
          onChange={(v) => setStance(v === "contradicts" ? "contradicts" : "supports")}
          options={STANCES.map((s) => ({
            value: s,
            label: STANCE_LABELS[s],
            help: s === "supports" ? "It says the same thing." : "It says otherwise. Both pages are shown side by side on the fact.",
          }))}
        />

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

        {error && error !== "Pick a fact." && (
          <p className={k.errorText} role="alert">
            {`Not saved: ${error}`}
          </p>
        )}

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <Button type="submit" variant="primary" disabled={isSaving} aria-busy={isSaving}>
            Add as proof
          </Button>
        </div>
      </div>
    </form>
  );
}
