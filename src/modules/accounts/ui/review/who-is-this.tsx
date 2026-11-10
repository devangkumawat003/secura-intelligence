"use client";

import { useRef, useState } from "react";
import { Box, Button, SearchInput, Text, TextInput } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import type { PersonOption } from "@/modules/evidence/server";
import { searchPeopleForReviewAction } from "../../server/review-actions";
import { REVIEW_LABELS } from "./labels";

export type PersonPick = { fullName: string } | { existingId: string };

/**
 * Review › Who leads, for a suggestion with no person yet: say who it is.
 * New person (name pre-filled from the words when we can guess it; it must be on the page)
 * or someone we already have. Accepting is one click after the choice; never automatic.
 */
export function WhoIsThis({ guess, isPending, onPick }: { guess: string | null; isPending: boolean; onPick: (p: PersonPick) => void }) {
  const [mode, setMode] = useState<"new" | "existing">("new");
  const [name, setName] = useState(guess ?? "");
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<PersonOption[] | null>(null);
  const [searching, setSearching] = useState(false);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const call = useRef(0);
  const search = (value: string) => {
    setQ(value);
    if (timer.current) clearTimeout(timer.current);
    if (value.trim().length < 2) {
      setHits(null);
      setSearching(false);
      return;
    }
    setSearching(true);
    const mine = ++call.current;
    timer.current = setTimeout(async () => {
      const r = await searchPeopleForReviewAction({ q: value });
      if (mine === call.current) {
        setHits(r);
        setSearching(false);
      }
    }, 300);
  };

  return (
    <Box display="flex" flexDirection="column" gap="spacing.3" padding="spacing.4" backgroundColor="surface.background.gray.moderate" borderRadius="medium">
      <Text size="small" weight="semibold">{REVIEW_LABELS.whoIsThis}</Text>
      <Text size="xsmall" color="surface.text.gray.muted">{REVIEW_LABELS.whoIsThisHelp}</Text>
      <Box display="flex" gap="spacing.2" flexWrap="wrap">
        <Button size="xsmall" variant={mode === "new" ? "secondary" : "tertiary"} icon={ACTION_ICONS.add} onClick={() => setMode("new")}>{REVIEW_LABELS.addNewPerson}</Button>
        <Button size="xsmall" variant={mode === "existing" ? "secondary" : "tertiary"} icon={ACTION_ICONS.accept} onClick={() => setMode("existing")}>{REVIEW_LABELS.chooseExistingPerson}</Button>
      </Box>
      {mode === "new" ? (
        <Box display="flex" gap="spacing.3" alignItems="flex-end" flexWrap="wrap">
          <Box flexGrow={1} minWidth="220px">
            <TextInput label={REVIEW_LABELS.personNameLabel} helpText={REVIEW_LABELS.personNameHelp} value={name} onChange={({ value }) => setName(value ?? "")} size="medium" />
          </Box>
          <Button size="small" variant="secondary" icon={ACTION_ICONS.accept} isLoading={isPending} isDisabled={name.trim().length < 3} onClick={() => onPick({ fullName: name.trim() })}>
            {REVIEW_LABELS.addAndAccept}
          </Button>
        </Box>
      ) : (
        <Box display="flex" flexDirection="column" gap="spacing.2">
          <SearchInput label={REVIEW_LABELS.searchPeople} placeholder="Type at least 2 letters" size="medium" value={q} onChange={({ value }) => search(value ?? "")} onClearButtonClick={() => search("")} isLoading={searching} />
          {hits !== null && hits.length === 0 && <Text size="small" color="surface.text.gray.muted">{REVIEW_LABELS.noPeopleFound}</Text>}
          {(hits ?? []).map((p) => (
            <Box key={p.id} display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
              <Text size="small">{p.name}</Text>
              {p.detail && <Text size="xsmall" color="surface.text.gray.muted">{p.detail}</Text>}
              <Button size="xsmall" variant="secondary" icon={ACTION_ICONS.accept} isDisabled={isPending} onClick={() => onPick({ existingId: p.id })}>{REVIEW_LABELS.pickAndAccept}</Button>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
