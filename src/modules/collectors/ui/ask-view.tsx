"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Banner, Button, Small, Stack, kitStyles as k } from "@/shared/kit";
import { PLAYBOOK_WORDS } from "@/modules/extraction";
import { SectionCard } from "@/shared/ui/section-card";
import { askAction, startAccountResearchAction, startDiscoveryAction } from "../server/actions";
import type { AskResult, ResearchRunRow } from "../server/research";
import type { CollectorActionResult } from "../server/types";
import { Message } from "./feeds-view";
import { RunsView } from "./research-card";

const EXAMPLES = ["Find drone first responder leads in Europe", "Police and fire agencies with docks in the Nordics", "Who leads the drone programme at Politiet", "Research Hamburg"];

/** Research › Ask: a request in plain words → a plan to check → a run in the background. */
export function AskView({ runs, firecrawlOn, aiOn }: { runs: ResearchRunRow[]; firecrawlOn: boolean; aiOn: boolean }) {
  const [request, setRequest] = useState("");
  const [plan, setPlan] = useState<Extract<AskResult, { ok: true }> | null>(null);
  const [countries, setCountries] = useState<string[]>([]);
  const [message, setMessage] = useState<CollectorActionResult | null>(null);
  const [planning, startPlanning] = useTransition();
  const [running, startRunning] = useTransition();
  const router = useRouter();

  const ask = () =>
    startPlanning(async () => {
      setMessage(null);
      setPlan(null);
      const r = await askAction({ request });
      if (!r.ok) {
        setMessage(r);
        return;
      }
      setPlan(r);
      setCountries(r.countries.map((c) => c.country));
    });
  const run = () =>
    startRunning(async () => {
      if (!plan) return;
      const r = plan.plan.mode === "account" && plan.plan.accountName ? await startAccountResearchAction({ accountName: plan.plan.accountName, playbook: plan.plan.playbook ?? "find-dock-evidence" }) : await startDiscoveryAction({ goal: plan.plan.goal, countries });
      setMessage(r);
      if (r.ok) {
        setPlan(null);
        setRequest("");
        router.refresh();
      }
    });

  const toggleCountry = (c: string) => setCountries((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  return (
    <div className={k.stack} style={{ gap: "var(--s6)" }}>
      <SectionCard
        title="Ask the researcher"
        about="Say what you want in plain words: a region, a country, a city or one account. You see the plan first; nothing runs until you press Run. The researcher finds and saves pages; the AI reads them; you approve what it found in the Inbox."
      >
        <Stack gap={4}>
          {!aiOn && <Banner>The AI provider is off, so the researcher cannot run. Start it (npm run ai:proxy locally) or set the API key.</Banner>}
          {!firecrawlOn && <Banner>Firecrawl is not set up (FIRECRAWL_API_KEY), so the researcher has no web search. Only the tender register and known pages are available.</Banner>}
          <label className={k.field}>
            <span className={k.small}>What should I research?</span>
            <textarea className={k.control} rows={2} value={request} onChange={(e) => setRequest(e.target.value)} placeholder={EXAMPLES[0]} maxLength={1000} />
          </label>
          <div className={k.row} style={{ gap: "var(--s2)" }}>
            <Small>Examples:</Small>
            {EXAMPLES.map((e) => (
              <Button key={e} variant="text" onClick={() => setRequest(e)}>
                {e}
              </Button>
            ))}
          </div>
          <div>
            <Button variant="primary" aria-busy={planning} disabled={request.trim().length < 3 || !aiOn || planning} onClick={ask}>
              Plan the research
            </Button>
          </div>
          {message && !plan && <Message m={message} />}
        </Stack>
      </SectionCard>

      {plan && (
        <SectionCard title="The plan" about="Check it, remove countries you do not want, then Run.">
          <Stack gap={4}>
            <p>{plan.plan.goal}</p>
            {plan.plan.mode === "account" ? (
              <p>{`One account: ${plan.plan.accountName ?? "?"} · playbook ${PLAYBOOK_WORDS[plan.plan.playbook ?? "find-dock-evidence"]}`}</p>
            ) : (
              <>
                <div className={k.row}>
                  <span style={{ fontWeight: 500 }}>{`${countries.length} countries`}</span>
                  <Small>{`${plan.batches} run${plan.batches === 1 ? "" : "s"} of up to 12 countries`}</Small>
                  <Small>Per country: up to 3 searches, 6 pages opened, plus the EU tender register where it applies.</Small>
                </div>
                <fieldset className={k.row} style={{ border: 0, padding: 0, margin: 0, gap: "var(--s2) var(--s4)" }}>
                  <legend className={k.visuallyHidden}>Countries to search</legend>
                  {plan.countries.map((c) => (
                    <label key={c.country} className={k.row} style={{ minHeight: "var(--control)", gap: "var(--s2)" }}>
                      <input type="checkbox" checked={countries.includes(c.country)} onChange={() => toggleCountry(c.country)} style={{ width: 16, height: 16, accentColor: "var(--ink)" }} />
                      <span>{`${c.name}${c.nativeKeywords ? "" : " (English)"}`}</span>
                    </label>
                  ))}
                </fieldset>
              </>
            )}
            {plan.notes.map((n) => (
              <span key={n} className={k.small} style={{ fontWeight: 600, color: "var(--ink)" }}>
                {n}
              </span>
            ))}
            <div className={k.row}>
              <Button variant="primary" aria-busy={running} disabled={running || (plan.plan.mode === "discover" && countries.length === 0)} onClick={run}>
                Run
              </Button>
              <Button variant="text" onClick={() => setPlan(null)}>
                Cancel
              </Button>
            </div>
            {message && <Message m={message} />}
          </Stack>
        </SectionCard>
      )}

      <SectionCard title="Runs" about="Every run with its steps: what was searched, what was opened and why, what the reader proposed. Refresh to see a running one advance.">
        <div>
          <Link href="/inbox">Open the Inbox</Link>
        </div>
        <RunsView runs={runs} />
      </SectionCard>
    </div>
  );
}
