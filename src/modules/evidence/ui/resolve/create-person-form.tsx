"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Button, Checkbox } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import e from "../evidence.module.css";
import { createPersonAction, searchAccountsAction } from "../../server/resolve/actions";
import { STRONG_MATCH, type AccountRef, type QueueMention, type ResolveActionResult } from "../../server/resolve/types";
import { MoreDetails, RecordSearch, ResultAlert, TextField } from "./fields";
import { StrongMatchModal } from "./strong-match-modal";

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
      <div className={k.stack} style={{ gap: "var(--s4)" }}>
        <TextField label="Full name" isRequired value={fullName} onChange={setFullName} error={submitted ? nameError : null} />

        <div className={k.stack} style={{ gap: "var(--s2)" }}>
          <b>Where does this person work?</b>
          {options.length > 0 ? (
            <div className={e.actions}>
              {options.map((a) => (
                <Button key={a.id} className={e.pressed} aria-pressed={org?.id === a.id} onClick={() => setOrg(org?.id === a.id ? null : a)}>
                  {a.name}
                </Button>
              ))}
            </div>
          ) : null}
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
            <div>
              <Button variant="text" onClick={() => setSearching(true)}>
                {options.length > 0 ? "Somewhere else? Search" : "Search organisations"}
              </Button>
            </div>
          )}
          {!org ? <span className={k.small}>Optional. Without it, only the person is added.</span> : null}
        </div>

        {org ? <TextField label="Their title, as the page writes it" placeholder="Commander, Drone Unit" value={title} onChange={setTitle} /> : null}

        <MoreDetails>
          <div className={e.formGrid}>
            <TextField label="Name in their own language" value={nativeName} onChange={setNativeName} />
            <TextField
              label="Country"
              placeholder="PT"
              helpText="Two-letter code."
              maxLength={2}
              value={country}
              onChange={(v) => setCountry(v.toUpperCase())}
              error={countryError}
            />
            <TextField
              label="LinkedIn page"
              placeholder="https://www.linkedin.com/in/…"
              helpText="Their public, professional page only. Typed by hand."
              value={linkedin}
              onChange={setLinkedin}
              error={submitted ? linkedinError : null}
            />
            {org ? (
              <>
                <TextField label="Title in their own language" value={titleNative} onChange={setTitleNative} />
                <TextField label="Team or unit" value={unit} onChange={setUnit} />
                <Checkbox label="This page shows they work there now" checked={verifiedNow} onChange={(ev) => setVerifiedNow(ev.target.checked)} />
              </>
            ) : null}
          </div>
        </MoreDetails>

        <ResultAlert result={error} onDismiss={() => setError(null)} />

        <div className={e.actions}>
          <Button type="submit" variant="primary" disabled={isPending} aria-busy={isPending && !askReason}>
            Add person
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
