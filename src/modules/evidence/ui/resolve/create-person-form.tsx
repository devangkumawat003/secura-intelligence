"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Box, Button, Checkbox, Text, TextInput } from "@razorpay/blade/components";
import { createPersonAction, searchAccountsAction } from "../../server/resolve/actions";
import { STRONG_MATCH, type AccountRef, type QueueMention, type ResolveActionResult } from "../../server/resolve/types";
import { MoreDetails, RecordSearch, ResultAlert } from "./fields";
import { StrongMatchModal } from "./strong-match-modal";
import { ACTION_ICONS } from "@/shared/ui/action-icons";

const COUNTRY = /^[A-Z]{2}$/;

function isHttpUrl(v: string) {
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Add a new person from the name: name, "Where does this person work?"
 * (organisations matched on the same page first) and the title as written.
 * Everything else sits under "More details".
 */
export function CreatePersonForm({
  mention,
  pageAccounts,
  onDone,
  onCancel,
}: {
  mention: QueueMention;
  /** Organisations matched on the same page; the only one is picked for you. */
  pageAccounts: AccountRef[];
  onDone: (result: ResolveActionResult) => void;
  onCancel: () => void;
}) {
  const [fullName, setFullName] = useState(mention.rawText);
  const [nativeName, setNativeName] = useState("");
  const [country, setCountry] = useState(mention.context.country ?? "");
  const [linkedin, setLinkedin] = useState("");
  const [org, setOrg] = useState<AccountRef | null>(pageAccounts.length === 1 ? (pageAccounts[0] ?? null) : null);
  const [searching, setSearching] = useState(false);
  const [title, setTitle] = useState(mention.context.title ?? "");
  const [titleNative, setTitleNative] = useState("");
  const [unit, setUnit] = useState("");
  const [verifiedNow, setVerifiedNow] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<ResolveActionResult | null>(null);
  const [askReason, setAskReason] = useState(false);
  const [isPending, startTransition] = useTransition();

  const strong = mention.candidates.find((c) => c.score > STRONG_MATCH) ?? null;
  const nameError = fullName.trim() === "" ? "Give the person's full name." : null;
  const countryValue = country.trim().toUpperCase();
  const countryError = countryValue && !COUNTRY.test(countryValue) ? "Use a two-letter country code, e.g. PT." : null;
  const linkedinError = linkedin.trim() && !isHttpUrl(linkedin.trim()) ? "Use a full address starting with https://." : null;
  const options = org && !pageAccounts.some((a) => a.id === org.id) ? [...pageAccounts, org] : pageAccounts;

  function submit(reason?: string) {
    startTransition(async () => {
      const result = await createPersonAction({
        mentionId: mention.id,
        fullName: fullName.trim(),
        nativeName: nativeName.trim() || undefined,
        country: countryValue || undefined,
        linkedinUrl: linkedin.trim() || undefined,
        reason,
        employment: org
          ? {
              accountId: org.id,
              title: title.trim() || undefined,
              titleNative: titleNative.trim() || undefined,
              unit: unit.trim() || undefined,
              verifiedNow,
            }
          : undefined,
      });
      setAskReason(false);
      if (result.ok) onDone(result);
      else setError(result);
    });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    setError(null);
    if (nameError || countryError || linkedinError) return;
    if (strong) {
      setAskReason(true);
      return;
    }
    submit();
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label={`Add “${mention.rawText}” as a new person`}>
      <Box display="flex" flexDirection="column" gap="spacing.4">
        <TextInput
          label="Full name"
          necessityIndicator="required"
          isRequired
          value={fullName}
          onChange={({ value }) => setFullName(value ?? "")}
          validationState={submitted && nameError ? "error" : "none"}
          errorText={nameError ?? undefined}
        />

        <Box display="flex" flexDirection="column" gap="spacing.2">
          <Text weight="semibold">Where does this person work?</Text>
          {options.length > 0 && (
            <Box display="flex" gap="spacing.2" flexWrap="wrap">
              {options.map((a) => (
                <Button
                  key={a.id}
                  size="small"
                  variant={org?.id === a.id ? "primary" : "secondary"}
                  onClick={() => setOrg(org?.id === a.id ? null : a)}
                >
                  {a.name}
                </Button>
              ))}
            </Box>
          )}
          {searching ? (
            <RecordSearch
              label="Find the organisation"
              placeholder="Name"
              search={searchAccountsAction}
              actionText="Choose"
              onPick={(o) => {
                setOrg({ id: o.id, name: o.name });
                setSearching(false);
              }}
            />
          ) : (
            <Box>
              <Button icon={ACTION_ICONS.search} size="small" variant="tertiary" onClick={() => setSearching(true)}>
                {options.length > 0 ? "Somewhere else? Search" : "Search organisations"}
              </Button>
            </Box>
          )}
          {!org && (
            <Text size="xsmall" color="surface.text.gray.muted">
              Optional. Without it, only the person is added.
            </Text>
          )}
        </Box>

        {org && (
          <TextInput
            label="Their title, as the page writes it"
            placeholder="Commander, Drone Unit"
            value={title}
            onChange={({ value }) => setTitle(value ?? "")}
          />
        )}

        <MoreDetails>
          <Box display="grid" gridTemplateColumns={{ base: "1fr", m: "1fr 1fr" }} gap="spacing.4">
            <TextInput label="Name in their own language" value={nativeName} onChange={({ value }) => setNativeName(value ?? "")} />
            <TextInput
              label="Country"
              placeholder="PT"
              helpText="Two-letter code."
              maxCharacters={2}
              value={country}
              onChange={({ value }) => setCountry((value ?? "").toUpperCase())}
              validationState={countryError ? "error" : "none"}
              errorText={countryError ?? undefined}
            />
            <TextInput
              label="LinkedIn page"
              placeholder="https://www.linkedin.com/in/…"
              helpText="Their public, professional page only. Typed by hand."
              value={linkedin}
              onChange={({ value }) => setLinkedin(value ?? "")}
              validationState={submitted && linkedinError ? "error" : "none"}
              errorText={linkedinError ?? undefined}
            />
            {org && (
              <>
                <TextInput label="Title in their own language" value={titleNative} onChange={({ value }) => setTitleNative(value ?? "")} />
                <TextInput label="Team or unit" value={unit} onChange={({ value }) => setUnit(value ?? "")} />
                <Box display="flex" alignItems="center">
                  <Checkbox isChecked={verifiedNow} onChange={({ isChecked }) => setVerifiedNow(isChecked)}>
                    This page shows they work there now
                  </Checkbox>
                </Box>
              </>
            )}
          </Box>
        </MoreDetails>

        <ResultAlert result={error} onDismiss={() => setError(null)} />

        <Box display="flex" gap="spacing.3">
          <Button icon={ACTION_ICONS.add} type="submit" variant="primary" isLoading={isPending && !askReason}>
            Add person
          </Button>
          <Button variant="tertiary" onClick={onCancel} isDisabled={isPending}>
            Cancel
          </Button>
        </Box>
      </Box>

      <StrongMatchModal
        isOpen={askReason}
        candidate={strong}
        isLoading={isPending}
        onDismiss={() => setAskReason(false)}
        onConfirm={(reason) => submit(reason)}
      />
    </form>
  );
}
