"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import e from "../evidence.module.css";
import type { AccountKind, AgencyType } from "@/modules/accounts";
import { createOrganisationAction, searchAccountsAction } from "../../server/resolve/actions";
import { STRONG_MATCH, type AccountOption, type QueueMention, type ResolveActionResult } from "../../server/resolve/types";
import { MoreDetails, RecordSearch, ResultAlert, SimpleSelect, TextField } from "./fields";
import { ACCOUNT_KIND_LABELS, AGENCY_TYPE_LABELS, keysOf } from "./labels";
import { StrongMatchModal } from "./strong-match-modal";
import { isTrackedAccountKind } from "@/shared/tracked-kinds";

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
  const hasProfile = isTrackedAccountKind(kind);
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
      <div className={k.stack} style={{ gap: "var(--s4)" }}>
        <div className={e.formGrid}>
          <TextField label="Name" isRequired value={name} onChange={setName} error={submitted ? nameError : null} />
          <TextField
            label="Country"
            placeholder="PT"
            helpText="Two-letter code."
            maxLength={2}
            value={country}
            onChange={(v) => setCountry(v.toUpperCase())}
            error={countryError}
          />
        </div>
        {hasProfile ? (
          <SimpleSelect
            label="What kind of agency?"
            value={agencyType}
            allowNone
            noneLabel="Not sure"
            helpText={mention.suggestedAgencyType ? "Guessed from the name. Change it if it's wrong." : undefined}
            options={keysOf(AGENCY_TYPE_LABELS).map((t) => ({ value: t, title: AGENCY_TYPE_LABELS[t] }))}
            onChange={setAgencyType}
          />
        ) : null}

        <MoreDetails>
          <div className={e.formGrid}>
            <SimpleSelect
              label="What kind of organisation?"
              value={kind}
              options={keysOf(ACCOUNT_KIND_LABELS).map((kd) => ({ value: kd, title: ACCOUNT_KIND_LABELS[kd] }))}
              onChange={(v) => v && setKind(v)}
            />
            <TextField label="Name in its own language" value={nativeName} onChange={setNativeName} />
            <TextField label="Website" placeholder="grt.pt" value={domain} onChange={setDomain} error={submitted ? domainError : null} />
          </div>
          <div className={k.stack} style={{ gap: "var(--s2)" }}>
            <b>Part of a bigger organisation?</b>
            {parent ? (
              <div className={e.actions}>
                <span>{parent.name}</span>
                <Button variant="text" onClick={() => setParent(null)}>
                  Remove
                </Button>
              </div>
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
              <div>
                <Button variant="text" onClick={() => setPickParent(true)}>
                  Find it
                </Button>
              </div>
            )}
          </div>
        </MoreDetails>

        <ResultAlert result={error} onDismiss={() => setError(null)} />

        <div className={e.actions}>
          <Button type="submit" variant="primary" disabled={isPending} aria-busy={isPending && !askReason}>
            Add organisation
          </Button>
          <Button variant="text" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>
        </div>
      </div>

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
