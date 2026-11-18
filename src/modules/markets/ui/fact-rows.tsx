import type { ReactNode } from "react";
import { EmptyState, LinkButton, Small, Stack, TextLink, formatDay } from "@/shared/kit";
import { RULE_LEVEL_WORDS } from "../rules/vocab";
import type { CountryFactRow } from "../server/queries";
import { DecideButtons } from "./forms";
import m from "./markets.module.css";

// Server-rendered fact rows: label | fact, what it means for us, the quote and
// its saved page. Proposed rows say "Pending review" and carry Accept / Reject
// for approvers. Rejected rows are never loaded.

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

export function SourceLine({ quote, page }: { quote: string; page: { id: string; url: string; title: string | null; publisher?: string | null } }) {
  // QA 11 Nov 2026: a fact whose saved page could not be loaded showed a blank name.
  const name = page.publisher ?? page.title ?? (page.url ? host(page.url) : null);
  return (
    <Small>
      “{quote}” · {page.id && name ? <TextLink href={`/pages/${page.id}`}>{name}</TextLink> : (name ?? "Source missing")}
    </Small>
  );
}

export function FactRows({ facts, canDecide, country, extra }: { facts: CountryFactRow[]; canDecide: boolean; country: string; extra?: ReactNode }) {
  return (
    <div className={m.factRows}>
      {extra}
      {facts.map((f) => (
        <div key={f.id} className={m.factRow}>
          <span className={m.factLabel}>{f.label}</span>
          <div className={m.factBody}>
            <span>
              {f.ruleLevel ? `${RULE_LEVEL_WORDS[f.ruleLevel].label}. ` : ""}
              {f.fact}
            </span>
            {f.whoDecides ? <Small>Who decides: {f.whoDecides}</Small> : null}
            {f.meansForUs ? <Small>{f.meansForUs}</Small> : null}
            <SourceLine quote={f.quote} page={f.page} />
            {f.status === "proposed" ? (
              <Stack gap={2}>
                <Small>Pending review{f.capturedVia === "import" ? " · Source: Import" : f.capturedVia === "ai_extract" ? " · Source: AI" : " · Source: Manual"}</Small>
                {canDecide ? <DecideButtons id={f.id} country={country} ruleFact={f.ruleLevel !== null} coversPoliceFire={f.coversPoliceFire} /> : null}
              </Stack>
            ) : f.decidedAt ? (
              <Small>
                Accepted{f.decidedBy ? ` by ${f.decidedBy}` : ""} on {formatDay(f.decidedAt)}
              </Small>
            ) : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export function researchHref(countryName: string, topic?: string): string {
  const q = `Research ${countryName}${topic ? `: ${topic}` : ""}. Save every page you use and propose facts with quotes.`;
  return `/researcher?ask=${encodeURIComponent(q)}`;
}

/** "Not found yet" + "Research this country" (opens the existing Researcher). */
export function NotFoundYet({ countryName, topic, action }: { countryName: string; topic?: string; action?: ReactNode }) {
  return (
    <EmptyState
      title="Not found yet"
      action={
        <Stack gap={2}>
          <LinkButton href={researchHref(countryName, topic)}>Research this country</LinkButton>
          {action}
        </Stack>
      }
    />
  );
}

/** "From the country profile, checked <date>": the latest decision on these facts. */
export function checkedLine(facts: CountryFactRow[]): string | null {
  const dates = facts.map((f) => f.decidedAt).filter((d): d is string => !!d).sort();
  const last = dates[dates.length - 1];
  return last ? `From the country profile, checked ${formatDay(last)}` : null;
}
