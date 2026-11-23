"use client";

import { screenNote } from "@/shared/ui/words";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banner, DataTable, Disclosure, FilterBar, Pager, PlainList, Small, Stack, kitStyles as k } from "@/shared/kit";
import { setJobSwitchAction, type ActionResult } from "../server/actions";
import type { AuditPage, JobsPage, RuleVersionRow } from "../server/console";

const SOURCE_WORDS: Record<string, string> = { ui: "Person", job: "Job", ai_agent: "AI", webhook: "Webhook" };

/** Settings › Audit log (approver/admin): newest first, 50 a page, filter by record type and source. */
export function AuditLogView({ page }: { page: AuditPage }) {
  if (!page.canRead) return <Banner>Only approvers and admins can read the audit log.</Banner>;
  const href = (n: number) => {
    const p = new URLSearchParams();
    if (page.table) p.set("table", page.table);
    if (page.source) p.set("source", page.source);
    if (n > 1) p.set("page", String(n));
    const qs = p.toString();
    return qs ? `/settings/audit?${qs}` : "/settings/audit";
  };
  type Row = AuditPage["rows"][number];
  return (
    <Stack gap={4}>
      <FilterBar
        selects={[
          { name: "table", label: "Record type", options: page.tables.map((t) => ({ value: t, label: t })) },
          { name: "source", label: "Changed by", options: Object.entries(SOURCE_WORDS).map(([value, label]) => ({ value, label })) },
        ]}
      />
      <DataTable<Row>
        caption="Audit log"
        rows={page.rows}
        rowKey={(r) => String(r.id)}
        empty={<Small>No changes recorded for this filter.</Small>}
        columns={[
          { key: "when", header: "When", width: "120px", frozen: true, cell: (r) => <Small>{r.at}</Small> },
          { key: "who", header: "Who", width: "140px", cell: (r) => <Small>{`${r.actor} · ${SOURCE_WORDS[r.source] ?? r.source}`}</Small> },
          { key: "record", header: "Record", width: "130px", cell: (r) => (r.href ? <Link href={r.href}>{r.table}</Link> : r.table) },
          { key: "field", header: "Field", width: "110px", cell: (r) => r.field ?? "created" },
          { key: "change", header: "Change", cell: (r) => <span className={k.small} style={{ overflowWrap: "anywhere", color: "var(--ink)" }}>{r.change}</span> },
          { key: "reason", header: "Reason", width: "180px", cell: (r) => <span className={k.muted}>{r.reason ?? "—"}</span> },
        ]}
        foot={<Pager page={page.page} pageSize={page.pageSize} total={page.total} hrefFor={href} />}
        howToRead={[
          { term: "When", text: "When the change was saved. The newest change is at the top, 50 to a page." },
          { term: "Who", text: "The user who made the change, then how: Person, Job, AI or Webhook. With no user it says a person, a job, the AI or a webhook." },
          { term: "Record", text: "The kind of record that changed. It links to the record when it has its own page: accounts, facts, people, saved pages, briefs and events." },
          { term: "Field", text: "The field that changed; created means the whole record was added." },
          { term: "Change", text: "The old value, an arrow, then the new value. Only the new value shows when there was none before; long values are cut short." },
          { term: "Reason", text: "The reason given with the change; a dash means none was given." },
        ]}
      />
    </Stack>
  );
}

function JobSwitch({ job, enabled, canSwitch }: { job: string; enabled: boolean; canSwitch: boolean }) {
  const [isPending, start] = useTransition();
  const [msg, setMsg] = useState<ActionResult | null>(null);
  const router = useRouter();
  return (
    <Stack gap={1}>
      <label className={k.row} style={{ minHeight: "var(--control)", gap: "var(--s2)" }}>
        <input
          type="checkbox"
          role="switch"
          aria-label={`${job} switch`}
          checked={enabled}
          disabled={!canSwitch || isPending}
          style={{ width: 18, height: 18, accentColor: "var(--ink)" }}
          onChange={(e) => {
            const isChecked = e.target.checked;
            start(async () => {
              const r = await setJobSwitchAction({ job, enabled: isChecked });
              setMsg(r);
              if (r.ok) router.refresh();
            });
          }}
        />
        <span className={k.small}>{enabled ? "On" : "Off"}</span>
      </label>
      {msg && !msg.ok ? <span className={k.errorText}>{msg.message}</span> : null}
    </Stack>
  );
}

/** Settings › Jobs: each job's switch, last run and failures in the last 7 days. */
export function JobsView({ page }: { page: JobsPage }) {
  return (
    <PlainList>
      {page.rows.map((j) => (
        <li key={j.job}>
          <div className={k.row} style={{ alignItems: "flex-start", gap: "var(--s4)", flexWrap: "wrap" }}>
            <JobSwitch job={j.job} enabled={j.enabled} canSwitch={page.canSwitch} />
            <div className={k.stack} style={{ flex: 1, minWidth: "min(260px, 100%)", gap: "var(--s1)" }}>
              <div className={k.row} style={{ gap: "var(--s2)", flexWrap: "wrap" }}>
                <b>{j.job}</b>
                {j.lastStatus ? <span className={k.small}>{j.lastStatus}</span> : null}
                {j.failedLast7 > 0 ? <span className={k.errorText}>{`${j.failedLast7} failed in 7 days`}</span> : null}
              </div>
              {j.note ? <span className={k.small}>{screenNote(j.note)}</span> : null}
              <span className={k.small}>{`Last run: ${j.lastStarted ?? "none in 7 days"}${j.changedOn ? ` · switch set by ${j.changedBy ?? "a job"} on ${j.changedOn}` : ""}`}</span>
              {j.lastError ? <span className={k.errorText} style={{ overflowWrap: "anywhere" }}>{j.lastError}</span> : null}
            </div>
          </div>
        </li>
      ))}
    </PlainList>
  );
}

/** Rule keys in words (remediation plan Phase 5 item 6): never the raw key as a heading. */
const RULE_NAMES: Record<string, string> = {
  ai_budget: "AI budgets",
  claim_key: "Fact matching",
  confidence: "Evidence",
  country_priority: "Country priority",
  crm_match: "CRM matching",
  data_checks: "Data quality checks",
  freshness: "Freshness",
  keywords: "Keywords",
  lead: "Lead qualification",
  media: "Images and video",
  operator_classes: "Operator types",
  pre_read: "Pre-read check",
  priority: "Priority",
  proof_quote: "Proof quotes",
  radar: "Radar schedule",
  recheck: "Lead re-check",
  scoring: "Scoring",
  search: "Search",
  signal_priority: "Signal priority",
  source_tiers: "Source tiers",
  stage_ladder: "Stage ladder",
  warm_path_weights: "Warm introduction strength",
};
const ruleName = (rule: string) => RULE_NAMES[rule] ?? "Other rule";

/** "highMinVerifiedDji" → "High min verified dji": a parameter name as words. */
const paramName = (key: string) => {
  const w = key.replace(/_/g, " ").replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase();
  return w.charAt(0).toUpperCase() + w.slice(1);
};
const paramValue = (v: unknown): string =>
  v === null || v === undefined
    ? "—"
    : typeof v === "object"
      ? Array.isArray(v) && v.every((x) => typeof x !== "object")
        ? v.join(", ")
        : JSON.stringify(v)
      : String(v);

/** The params as labelled rows; the raw JSON stays under Technical details. */
function ParamRows({ params }: { params: string }) {
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(params);
  } catch {
    parsed = null;
  }
  const entries = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? Object.entries(parsed as Record<string, unknown>) : [];
  return (
    <Stack gap={2}>
      {entries.length ? (
        <dl style={{ display: "grid", gridTemplateColumns: "minmax(0, 260px) minmax(0, 1fr)", gap: "var(--s1) var(--s4)", margin: 0 }}>
          {entries.map(([key, v]) => (
            <div key={key} style={{ display: "contents" }}>
              <dt className={k.small}>{paramName(key)}</dt>
              <dd style={{ margin: 0, overflowWrap: "anywhere" }}>{paramValue(v)}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      <Disclosure summary="Technical details">
        <pre
          className={k.small}
          style={{ margin: 0, padding: "var(--s3)", background: "var(--fill)", borderRadius: "var(--radius)", whiteSpace: "pre-wrap", overflowWrap: "anywhere", color: "var(--ink)" }}
        >
          {params}
        </pre>
      </Disclosure>
    </Stack>
  );
}

/** Settings › Rule versions (read only). */
export function RuleVersionsView({ rows }: { rows: RuleVersionRow[] }) {
  const rules = [...new Set(rows.map((r) => r.rule))];
  return (
    <Stack gap={4}>
      {rules.map((rule) => (
        <Stack key={rule} gap={1}>
          <b>{ruleName(rule)}</b>
          {rows
            .filter((r) => r.rule === rule)
            .map((r) => (
              <Disclosure key={r.id} summary={`v${r.version}${r.live ? " · Live" : ""}`}>
                <Stack gap={2}>
                  <span className={k.small}>{`Valid from ${r.validFrom ?? "?"}${r.validTo ? ` to ${r.validTo}` : " (open)"}`}</span>
                  {r.reason ? <span style={{ color: "var(--ink)" }}>{r.reason}</span> : null}
                  <ParamRows params={r.params} />
                </Stack>
              </Disclosure>
            ))}
        </Stack>
      ))}
    </Stack>
  );
}
