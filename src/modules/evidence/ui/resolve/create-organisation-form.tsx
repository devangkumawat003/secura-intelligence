"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Badge, Box, Button, Text, TextInput } from "@razorpay/blade/components";
import type { AccountKind, AgencyType } from "@/modules/accounts";
import { createOrganisationAction, searchAccountsAction } from "../../server/resolve/actions";
import { STRONG_MATCH, type AccountOption, type QueueMention, type ResolveActionResult } from "../../server/resolve/types";
import { MoreDetails, RecordSearch, ResultAlert, SimpleSelect } from "./fields";
import { ACCOUNT_KIND_LABELS, AGENCY_TYPE_LABELS, keysOf } from "./labels";
import { StrongMatchModal } from "./strong-match-modal";
import { ACTION_ICONS } from "@/shared/ui/action-icons";

const COUNTRY = /^[A-Z]{2}$/;
const DOMAIN = /^(?!-)[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

/**
 * Add a new organisation from the name: name, country, agency type (guessed
 * from the name). Everything else sits under "More details".
 */
export function CreateOrganisationForm({
  mention,
  onDone,
  onCancel,
}: {
  mention: QueueMention;
  onDone: (result: ResolveActionResult) => void;
  onCancel: () => void;
}) {
  const [kind, setKind] = useState<AccountKind>("agency");
  const [name, setName] = useState(mention.rawText);
  const [nativeName, setNativeName] = useState("");
  const [country, setCountry] = useState(mention.context.country ?? "");
  const [domain, setDomain] = useState(mention.context.domain ?? "");
  const [parent, setParent] = useState<AccountOption | null>(null);
  const [pickParent, setPickParent] = useState(false);
  const [agencyType, setAgencyType] = useState<AgencyType | null>(mention.suggestedAgencyType);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<ResolveActionResult | null>(null);
  const [askReason, setAskReason] = useState(false);
  const [isPending, startTransition] = useTransition();

  const strong = mention.candidates.find((c) => c.score > STRONG_MATCH) ?? null;
  const hasProfile = kind === "agency" || kind === "parent_body";
  const nameError = name.trim() === "" ? "Give the organisation's name." : null;
  const countryValue = country.trim().toUpperCase();
  const countryError = countryValue && !COUNTRY.test(countryValue) ? "Use a two-letter country code, e.g. PT." : null;
  const domainValue = domain.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  const domainError = domainValue && !DOMAIN.test(domainValue) ? "Use just the website name, e.g. grt.pt." : null;

  function submit(reason?: string) {
    startTransition(async () => {
      const result = await createOrganisationAction({
        mentionId: mention.id,
        kind,
        canonicalName: name.trim(),
        nativeName: nativeName.trim() || undefined,
        country: countryValue || undefined,
        domain: domainValue || undefined,
        parentId: parent?.id,
        agencyType: hasProfile ? (agencyType ?? undefined) : undefined,
        reason,
      });
      if (!result.ok && result.code === "strong_match") {
        setAskReason(true);
        return;
      }
      setAskReason(false);
      if (result.ok) onDone(result);
      else setError(result);
    });
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    setError(null);
    if (nameError || countryError || domainError) return;
    if (strong) {
      setAskReason(true);
      return;
    }
    submit();
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label={`Add “${mention.rawText}” as a new organisation`}>
      <Box display="flex" flexDirection="column" gap="spacing.4">
        <Box display="grid" gridTemplateColumns={{ base: "1fr", m: "2fr 1fr" }} gap="spacing.4">
          <TextInput
            label="Name"
            necessityIndicator="required"
            isRequired
            value={name}
            onChange={({ value }) => setName(value ?? "")}
            validationState={submitted && nameError ? "error" : "none"}
            errorText={nameError ?? undefined}
          />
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
        </Box>
        {hasProfile && (
          <SimpleSelect
            label="What kind of agency?"
            value={agencyType}
            allowNone
            noneLabel="Not sure"
            helpText={mention.suggestedAgencyType ? "Guessed from the name. Change it if it's wrong." : undefined}
            options={keysOf(AGENCY_TYPE_LABELS).map((t) => ({ value: t, title: AGENCY_TYPE_LABELS[t] }))}
            onChange={setAgencyType}
          />
        )}

        <MoreDetails>
          <Box display="grid" gridTemplateColumns={{ base: "1fr", m: "1fr 1fr" }} gap="spacing.4">
            <SimpleSelect
              label="What kind of organisation?"
              value={kind}
              options={keysOf(ACCOUNT_KIND_LABELS).map((k) => ({ value: k, title: ACCOUNT_KIND_LABELS[k] }))}
              onChange={(v) => v && setKind(v)}
            />
            <TextInput
              label="Name in its own language"
              value={nativeName}
              onChange={({ value }) => setNativeName(value ?? "")}
            />
            <TextInput
              label="Website"
              placeholder="grt.pt"
              value={domain}
              onChange={({ value }) => setDomain(value ?? "")}
              validationState={submitted && domainError ? "error" : "none"}
              errorText={domainError ?? undefined}
            />
          </Box>
          <Box display="flex" flexDirection="column" gap="spacing.2">
            <Text size="small" weight="semibold">
              Part of a bigger organisation?
            </Text>
            {parent ? (
              <Box display="flex" alignItems="center" gap="spacing.3">
                <Badge color="neutral">{parent.name}</Badge>
                <Button icon={ACTION_ICONS.remove} size="small" variant="tertiary" onClick={() => setParent(null)}>
                  Remove
                </Button>
              </Box>
            ) : pickParent ? (
              <RecordSearch
                label="Find it"
                placeholder="Name"
                search={searchAccountsAction}
                actionText="Choose"
                onPick={(o) => {
                  setParent(o);
                  setPickParent(false);
                }}
              />
            ) : (
              <Box>
                <Button icon={ACTION_ICONS.search} size="small" variant="tertiary" onClick={() => setPickParent(true)}>
                  Find it
                </Button>
              </Box>
            )}
          </Box>
        </MoreDetails>

        <ResultAlert result={error} onDismiss={() => setError(null)} />

        <Box display="flex" gap="spacing.3">
          <Button icon={ACTION_ICONS.add} type="submit" variant="primary" isLoading={isPending && !askReason}>
            Add organisation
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
