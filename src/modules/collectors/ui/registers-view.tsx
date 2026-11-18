"use client";

import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Button, EmptyState, Popover, Small, Stack, TableCard, Tag, kitStyles as k } from "@/shared/kit";
import { DATA_SOURCE_WORDS } from "@/shared/ui/words";
import { FAA_WAIVERS_URL } from "../rules/faa";
import { FIND_A_TENDER_CONFIG } from "../rules/ocds";
import { groupStatus, type SourceStatus } from "../rules/source-status";
import { TED_COUNTRY } from "../rules/ted";
import { confirmRegisterTermsAction, runFeedNowAction, saveRegisterAction, setFeedEnabledAction } from "../server/actions";
import type { CoverageGap, RegisterView } from "../server/registers";
import { Dialog } from "./dialog";
import { Message, OnOff, useCollectorAction } from "./feeds-view";

const W = DATA_SOURCE_WORDS;

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (cc: string) => {
  try {
    return regionNames.of(cc) ?? cc;
  } catch {
    return cc;
  }
};
const formatDate = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(new Date(iso))
    : null;
const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(iso)) + " UTC";

// ---------------------------------------------------------------------------
// Add / edit
// ---------------------------------------------------------------------------

type Preset = "find_a_tender" | "ted" | "ocds" | "rss_atom" | "faa_part107";
const CATALOGUE: readonly { key: Preset | "list_page"; ready: boolean }[] = [
  { key: "find_a_tender", ready: true },
  { key: "ted", ready: true },
  { key: "ocds", ready: true },
  { key: "rss_atom", ready: true },
  { key: "list_page", ready: false },
  { key: "faa_part107", ready: true },
];

type Draft = {
  feedId: string | null;
  name: string;
  adapter: RegisterView["adapter"];
  authority: string;
  country: string;
  url: string;
  apiUrl: string;
  noticeUrl: string;
  register: string;
  words: string;
  cadenceDays: string;
};

function presetDraft(p: Exclude<Preset, "ted">): Draft {
  const base: Draft = {
    feedId: null,
    name: "",
    adapter: "ocds",
    authority: "",
    country: "",
    url: "",
    apiUrl: "",
    noticeUrl: "",
    register: "",
    words: "",
    cadenceDays: "1",
  };
  if (p === "find_a_tender")
    return {
      ...base,
      name: W.connectors.find_a_tender,
      authority: "Find a Tender",
      country: "GB",
      apiUrl: FIND_A_TENDER_CONFIG.apiUrl,
      noticeUrl: FIND_A_TENDER_CONFIG.noticeUrl,
      register: FIND_A_TENDER_CONFIG.register,
    };
  if (p === "rss_atom") return { ...base, adapter: "rss_atom" };
  // P9d: the FAA's public list of Part 107 waivers (US). Only public-safety operators are saved.
  if (p === "faa_part107")
    return {
      ...base,
      adapter: "faa_part107",
      name: W.connectors.faa_part107,
      authority: "Federal Aviation Administration",
      country: "US",
      url: FAA_WAIVERS_URL,
      cadenceDays: "7",
    };
  return base;
}

function fromView(r: RegisterView): Draft {
  const c = r.config;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    feedId: r.id,
    name: r.name,
    adapter: r.adapter,
    authority: r.authority ?? "",
    country: r.country ?? "",
    url: r.url ?? "",
    apiUrl: str(c.apiUrl),
    noticeUrl: str(c.noticeUrl),
    register: str(c.register),
    words: Array.isArray(c.words) ? c.words.filter((w): w is string => typeof w === "string").join(", ") : "",
    cadenceDays: String(r.cadenceDays),
  };
}

function TextField({
  label,
  value,
  onChange,
  hint,
  required,
  placeholder,
  maxLength,
  type,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  required?: boolean;
  placeholder?: string;
  maxLength?: number;
  type?: string;
}) {
  return (
    <label className={k.field}>
      <span className={k.small}>{required ? `${label} (required)` : label}</span>
      <input
        className={k.control}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        placeholder={placeholder}
        maxLength={maxLength}
      />
      {hint ? <span className={k.small}>{hint}</span> : null}
    </label>
  );
}

function RegisterModal({ initial, onClose }: { initial: Draft; onClose: () => void }) {
  const { run, isPending, message } = useCollectorAction();
  const [d, setD] = useState(initial);
  const set = (key: keyof Draft) => (v: string) => setD((x) => ({ ...x, [key]: v }));
  const save = () => {
    const words = d.words
      .split(",")
      .map((w) => w.trim())
      .filter(Boolean);
    const config =
      d.adapter === "ocds"
        ? {
            apiUrl: d.apiUrl.trim(),
            noticeUrl: d.noticeUrl.trim(),
            register: d.register.trim(),
            ...(words.length ? { words } : {}),
          }
        : {};
    run(() =>
      saveRegisterAction({
        feedId: d.feedId,
        name: d.name,
        kind: d.adapter === "faa_part107" ? "waiver" : "tender",
        adapter: d.adapter,
        authority: d.authority,
        country: d.country,
        url: d.adapter === "ocds" ? d.apiUrl.trim() : d.url.trim(),
        config,
        cadenceDays: Number(d.cadenceDays) || 1,
      }),
    );
  };
  return (
    <Dialog
      title={d.feedId ? W.edit : W.add}
      subtitle={`${W.connector}: ${W.connectors[d.adapter]}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" onClick={onClose} disabled={isPending}>
            {W.close}
          </Button>
          <Button variant="primary" disabled={isPending} aria-busy={isPending} onClick={save}>
            {W.save}
          </Button>
        </>
      }
    >
      <TextField label={W.name} value={d.name} onChange={set("name")} required />
      <div className={k.row} style={{ alignItems: "flex-start", gap: "var(--s4)" }}>
        <div style={{ flex: "2 1 200px", minWidth: 0 }}>
          <TextField label={W.publisher} value={d.authority} onChange={set("authority")} required />
        </div>
        <div style={{ flex: "1 1 120px", minWidth: 0 }}>
          <TextField label={W.country} value={d.country} onChange={(v) => set("country")(v.toUpperCase())} placeholder="CA" maxLength={2} required />
        </div>
      </div>
      {d.adapter === "ocds" && (
        <>
          <TextField label={W.apiEndpoint} value={d.apiUrl} onChange={set("apiUrl")} hint={W.apiEndpointHint} required />
          <TextField label={W.noticeUrl} value={d.noticeUrl} onChange={set("noticeUrl")} hint={W.noticeUrlHint} required />
          <TextField label={W.sourceId} value={d.register} onChange={set("register")} hint={W.sourceIdHint} required />
          <label className={k.field}>
            <span className={k.small}>{`${W.keywords} (optional)`}</span>
            <textarea className={k.control} rows={2} value={d.words} onChange={(e) => set("words")(e.target.value)} />
            <span className={k.small}>{W.keywordsHint}</span>
          </label>
        </>
      )}
      {d.adapter === "rss_atom" && <TextField label={W.feedUrl} value={d.url} onChange={set("url")} required />}
      <TextField label={W.frequency} type="number" value={d.cadenceDays} onChange={set("cadenceDays")} />
      <Message m={message} />
    </Dialog>
  );
}

/** TED: pick countries; one data source per country, named and filled in automatically. */
function TedCountriesModal({ existing, preselected, onClose }: { existing: readonly string[]; preselected: readonly string[]; onClose: () => void }) {
  const { run, isPending, message } = useCollectorAction();
  const options = Object.keys(TED_COUNTRY)
    .filter((cc) => !existing.includes(cc))
    .sort((a, b) => countryName(a).localeCompare(countryName(b)));
  const [picked, setPicked] = useState<string[]>(preselected.filter((c) => options.includes(c)));
  const add = () =>
    run(async () => {
      for (const cc of picked) {
        const r = await saveRegisterAction({
          feedId: null,
          name: `EU tenders (TED): ${cc}`,
          kind: "tender",
          adapter: "ted",
          authority: "TED (Tenders Electronic Daily)",
          country: cc,
          url: "ted",
          config: {},
          cadenceDays: 1,
        });
        if (!r.ok) return { ok: false, message: `${cc}: ${r.message}` };
      }
      return { ok: true, message: W.addCount(picked.length) };
    });
  return (
    <Dialog
      title={`${W.add}: ${W.connectors.ted}`}
      subtitle={W.tedCountriesHint}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" onClick={onClose} disabled={isPending}>
            {W.close}
          </Button>
          <Button variant="primary" aria-busy={isPending} disabled={isPending || picked.length === 0} onClick={add}>
            {W.addCount(picked.length)}
          </Button>
        </>
      }
    >
      <fieldset
        className={k.stack}
        style={{
          border: 0,
          padding: 0,
          margin: 0,
          gap: 0,
          maxHeight: 320,
          overflowY: "auto",
        }}
      >
        <legend className={k.small}>{W.tedCountries}</legend>
        {options.map((cc) => (
          <label key={cc} className={k.row} style={{ minHeight: "var(--control)", gap: "var(--s2)" }}>
            <input
              type="checkbox"
              checked={picked.includes(cc)}
              onChange={() => setPicked((p) => (p.includes(cc) ? p.filter((x) => x !== cc) : [...p, cc]))}
              style={{ width: 16, height: 16, accentColor: "var(--ink)" }}
            />
            <span>{`${countryName(cc)} (${cc})`}</span>
          </label>
        ))}
      </fieldset>
      <Message m={message} />
    </Dialog>
  );
}

/** Add data source: a connector catalogue (Fivetran / Airbyte pattern); coming-soon connectors are shown, not hidden. */
function CatalogueModal({ onPick, onClose }: { onPick: (p: Preset) => void; onClose: () => void }) {
  return (
    <Dialog
      title={W.add}
      subtitle={W.chooseConnector}
      onClose={onClose}
      footer={
        <Button variant="text" onClick={onClose}>
          {W.close}
        </Button>
      }
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: "var(--s3)",
        }}
      >
        {CATALOGUE.map((c) => (
          <button
            key={c.key}
            type="button"
            disabled={!c.ready}
            aria-label={W.connectors[c.key]}
            onClick={c.ready ? () => onPick(c.key as Preset) : undefined}
            className={k.card}
            style={{
              textAlign: "left",
              font: "inherit",
              color: "inherit",
              cursor: c.ready ? "pointer" : "not-allowed",
              opacity: c.ready ? 1 : 0.6,
              padding: "var(--s4)",
            }}
          >
            <span className={k.row} style={{ gap: "var(--s2)" }}>
              <b>{W.connectors[c.key].replace(" (coming soon)", "")}</b>
              {!c.ready && <Small>{W.comingSoon}</Small>}
            </span>
            <Small>{W.connectorCards[c.key]}</Small>
          </button>
        ))}
      </div>
    </Dialog>
  );
}

function TermsModal({ r, onClose }: { r: RegisterView; onClose: () => void }) {
  const { run, isPending, message } = useCollectorAction();
  const [note, setNote] = useState("");
  return (
    <Dialog
      title={W.reviewTitle(r.name)}
      subtitle={W.reviewSubtitle}
      onClose={onClose}
      footer={
        <>
          <Button variant="text" onClick={onClose} disabled={isPending}>
            {W.close}
          </Button>
          <Button variant="primary" disabled={isPending} aria-busy={isPending} onClick={() => run(() => confirmRegisterTermsAction({ feedId: r.id, note }))}>
            {W.markReviewed}
          </Button>
        </>
      }
    >
      <label className={k.field}>
        <span className={k.small}>{`${W.reviewNotes} (required)`}</span>
        <textarea className={k.control} rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder={W.reviewNotesPlaceholder} required />
      </label>
      <Message m={message} />
    </Dialog>
  );
}

// ---------------------------------------------------------------------------
// Rows: one per connector source; TED countries grouped into one row
// ---------------------------------------------------------------------------

type Group = {
  id: string;
  name: string;
  connector: string;
  members: RegisterView[];
};

function groupSources(registers: readonly RegisterView[]): Group[] {
  const ted = registers.filter((r) => r.adapter === "ted");
  const others = registers.filter((r) => r.adapter !== "ted");
  const groups: Group[] = others.map((r) => ({
    id: r.id,
    name: r.name,
    connector: r.authority && r.authority !== r.name ? `${W.connectors[r.adapter]} · ${r.authority}` : W.connectors[r.adapter],
    members: [r],
  }));
  if (ted.length)
    groups.unshift({
      id: "ted",
      name: W.connectors.ted,
      connector: "Tenders Electronic Daily",
      members: ted,
    });
  return groups;
}

function StatusBadge({ status }: { status: SourceStatus }) {
  return (
    <span className={status === "failing" ? k.errorText : undefined} style={{ fontWeight: 500 }}>
      {W.status[status]}
    </span>
  );
}

function latest(values: (string | null)[], pick: "max" | "min"): string | null {
  const v = values.filter((x): x is string => x !== null).sort();
  return (pick === "max" ? v[v.length - 1] : v[0]) ?? null;
}

const menuItem = {
  display: "flex",
  width: "100%",
  minHeight: "var(--control)",
  alignItems: "center",
  padding: "0 var(--s3)",
  border: 0,
  background: "none",
  textAlign: "left",
  font: "inherit",
  color: "var(--ink)",
  cursor: "pointer",
  borderRadius: "var(--radius)",
} as const;

function RowMenu({ g, canManage, onOpen }: { g: Group; canManage: boolean; onOpen: () => void }) {
  const { run, isPending, message } = useCollectorAction();
  const single = g.members.length === 1 ? g.members[0] : undefined;
  return (
    <div className={k.stack} style={{ alignItems: "flex-end", gap: 2 }}>
      <Popover label={`${W.moreActions}: ${g.name}`} button={<span aria-hidden="true">…</span>}>
        <button type="button" style={menuItem} onClick={onOpen}>
          {W.viewDetails}
        </button>
        {canManage && single && single.enabled ? (
          <button type="button" style={menuItem} disabled={isPending} onClick={() => run(() => runFeedNowAction({ feedId: single.id }))}>
            {W.syncNow}
          </button>
        ) : null}
      </Popover>
      <Message m={message} />
    </div>
  );
}

function SourcesTable({ groups, canManage, onOpen }: { groups: Group[]; canManage: boolean; onOpen: (id: string) => void }) {
  return (
    <TableCard>
      <div className={k.tableWrap}>
        <table className={k.table}>
          <thead>
            <tr>
              <th scope="col">{W.columns.source}</th>
              <th scope="col">{W.columns.countries}</th>
              <th scope="col">{W.columns.status}</th>
              <th scope="col">{W.columns.lastSync}</th>
              <th scope="col">{W.columns.nextSync}</th>
              <th scope="col" className={k.right}>
                {W.columns.notices}
              </th>
              <th scope="col">
                <span className={k.visuallyHidden}>{W.moreActions}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => {
              const status = groupStatus(g.members.map((m) => m.status));
              const countries = g.members.map((m) => m.country).filter((c): c is string => !!c);
              const total = g.members.reduce((n, m) => n + m.records, 0);
              const week = g.members.reduce((n, m) => n + m.recordsWeek, 0);
              return (
                <tr key={g.id}>
                  <td>
                    <div className={k.stack} style={{ gap: 2, alignItems: "flex-start", minWidth: 0 }}>
                      <button type="button" className={k.textBtn} style={{ minHeight: 0, padding: 0, textAlign: "left" }} onClick={() => onOpen(g.id)}>
                        {g.name}
                      </button>
                      <Small>{g.connector}</Small>
                    </div>
                  </td>
                  <td>{countries.length > 3 ? `${countries.slice(0, 3).join(", ")} +${countries.length - 3}` : countries.join(", ") || "—"}</td>
                  <td>
                    <StatusBadge status={status} />
                  </td>
                  <td className={status === "failing" ? k.errorText : undefined}>
                    {formatDate(
                      latest(
                        g.members.map((m) => m.lastRunAt),
                        "max",
                      ),
                    ) ?? W.never}
                  </td>
                  <td>
                    {formatDate(
                      latest(
                        g.members.map((m) => m.nextSyncAt),
                        "min",
                      ),
                    ) ?? W.notScheduled}
                  </td>
                  <td className={k.right}>
                    <div className={k.stack} style={{ gap: 2 }}>
                      <span className={k.num}>{String(total)}</span>
                      {week > 0 && <Small>{W.thisWeek(week)}</Small>}
                    </div>
                  </td>
                  <td>
                    <RowMenu g={g} canManage={canManage} onOpen={() => onOpen(g.id)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </TableCard>
  );
}

// ---------------------------------------------------------------------------
// Details drawer
// ---------------------------------------------------------------------------

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      className={k.row}
      style={{
        alignItems: "flex-start",
        gap: "var(--s2) var(--s4)",
        padding: "var(--s2) 0",
      }}
    >
      <span className={k.small} style={{ width: 140, flexShrink: 0 }}>
        {label}
      </span>
      <div style={{ minWidth: 0, flex: "1 1 160px" }}>{children}</div>
    </div>
  );
}

function SyncHistory({ r }: { r: RegisterView }) {
  if (r.runs.length === 0) return <Small>{W.noRuns}</Small>;
  return (
    <ul className={k.plainList}>
      {r.runs.map((run, i) => (
        <li key={`${run.startedAt}-${i}`}>
          <Stack gap={1}>
            <div className={k.row} style={{ justifyContent: "space-between" }}>
              <span className={k.num}>{formatDateTime(run.startedAt)}</span>
              <span className={run.status === "failed" ? k.errorText : k.small}>
                {run.status === "failed" ? W.status.failing : (W.stopReason[run.stopReason ?? "done"] ?? W.stopReason.done ?? "")}
              </span>
            </div>
            <Small>{`${W.fetched} ${run.fetched ?? 0} · ${W.saved} ${run.saved ?? 0}`}</Small>
            {run.error && (
              <span className={k.errorText} style={{ overflowWrap: "anywhere" }}>
                {run.error.slice(0, 300)}
              </span>
            )}
          </Stack>
        </li>
      ))}
    </ul>
  );
}

function SourceDetails({ r, canManage, showName }: { r: RegisterView; canManage: boolean; showName: boolean }) {
  const { run, isPending, message } = useCollectorAction();
  const [editing, setEditing] = useState(false);
  const [terms, setTerms] = useState(false);
  return (
    <Stack gap={4}>
      <div className={k.row} style={{ justifyContent: "space-between" }}>
        <div className={k.row}>
          {showName && <h3 className={k.h3}>{r.country ? `${countryName(r.country)} (${r.country})` : r.name}</h3>}
          <StatusBadge status={r.status} />
        </div>
        {canManage && (
          <div className={k.row}>
            <OnOff
              label={`${r.name}: ${W.status.active}`}
              checked={r.enabled}
              disabled={isPending || !r.termsCheckedAt}
              onChange={(on) => run(() => setFeedEnabledAction({ feedId: r.id, enabled: on }))}
            />
            <Button disabled={!r.enabled || isPending} aria-busy={isPending} onClick={() => run(() => runFeedNowAction({ feedId: r.id }))}>
              {W.syncNow}
            </Button>
            {r.adapter !== "ted" && (
              <Button variant="text" onClick={() => setEditing(true)}>
                {W.editButton}
              </Button>
            )}
          </div>
        )}
      </div>
      <Small>{W.statusHint[r.status]}</Small>
      {r.lastError && (
        <span className={k.errorText} style={{ overflowWrap: "anywhere" }}>
          {r.lastError.slice(0, 400)}
        </span>
      )}
      <Message m={message} />

      <div>
        <Field label={W.connector}>{W.connectors[r.adapter]}</Field>
        {r.authority && <Field label={W.publisher}>{r.authority}</Field>}
        {r.country && <Field label={W.country}>{`${countryName(r.country)} (${r.country})`}</Field>}
        <Field label={W.frequencyLabel}>{W.every(r.cadenceDays)}</Field>
        <Field label={W.columns.nextSync}>{formatDate(r.nextSyncAt) ?? W.notScheduled}</Field>
        <Field label={W.columns.notices}>
          <div className={k.row}>
            <span>{`${r.records}${r.recordsWeek ? ` (${W.thisWeek(r.recordsWeek)})` : ""}`}</span>
            <Link href={`/research/feeds/${r.id}`}>{W.viewNotices}</Link>
          </div>
        </Field>
        {(r.searchWords.length > 0 || r.searchCpv.length > 0) && (
          <Field label={W.searchTerms}>
            <Stack gap={2}>
              <div className={k.row} style={{ gap: "var(--s2)" }}>
                {r.searchWords.map((w) => (
                  <Tag key={w}>{w}</Tag>
                ))}
              </div>
              {r.searchCpv.length > 0 && <Small>{`${W.cpvCodes}: ${r.searchCpv.join(", ")}`}</Small>}
            </Stack>
          </Field>
        )}
        <Field label={W.termsOfUse}>
          {r.termsCheckedAt ? (
            <Stack gap={1}>
              <span>{W.termsReviewedBy(r.termsCheckedBy ?? "a teammate", formatDate(r.termsCheckedAt) ?? "")}</span>
              {r.termsNote && <Small>{r.termsNote}</Small>}
            </Stack>
          ) : (
            <div className={k.stack} style={{ alignItems: "flex-start", gap: "var(--s2)" }}>
              <span style={{ fontWeight: 500 }}>{W.terms.notReviewed}</span>
              {canManage && <Button onClick={() => setTerms(true)}>{W.reviewTerms}</Button>}
            </div>
          )}
        </Field>
      </div>

      <Stack gap={3}>
        <b>{W.syncHistory}</b>
        <SyncHistory r={r} />
      </Stack>
      {editing && <RegisterModal initial={fromView(r)} onClose={() => setEditing(false)} />}
      {terms && <TermsModal r={r} onClose={() => setTerms(false)} />}
    </Stack>
  );
}

function DetailsDrawer({ g, canManage, onClose, onAddCountries }: { g: Group; canManage: boolean; onClose: () => void; onAddCountries: () => void }) {
  const grouped = g.members.length > 1 || g.id === "ted";
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <>
      <div className={k.drawerScrim} aria-hidden="true" onClick={onClose} />
      <aside className={k.drawer} role="dialog" aria-modal="true" aria-label={`${W.details}: ${g.name}`}>
        <div className={k.drawerHead}>
          <div className={k.stack} style={{ gap: 2, minWidth: 0 }}>
            <h2 className={k.section}>{g.name}</h2>
            <Small>{grouped ? `${g.connector} · ${W.countriesCount(g.members.length)}` : g.connector}</Small>
          </div>
          <Button onClick={onClose}>{W.close}</Button>
        </div>
        <div className={k.drawerBody}>
          {grouped && canManage && (
            <div>
              <Button onClick={onAddCountries}>{W.addCountries}</Button>
            </div>
          )}
          {g.members.map((m) => (
            <div
              key={m.id}
              style={
                grouped
                  ? {
                      paddingBottom: "var(--s5)",
                      borderBottom: "1px solid var(--hairline)",
                    }
                  : undefined
              }
            >
              <SourceDetails r={m} canManage={canManage} showName={grouped} />
            </div>
          ))}
        </div>
      </aside>
    </>
  );
}

// ---------------------------------------------------------------------------
// Coverage gaps
// ---------------------------------------------------------------------------

const GAPS_SHOWN = 6;

function CoverageGaps({ gaps, canManage, onAddTed }: { gaps: CoverageGap[]; canManage: boolean; onAddTed: (cc: string) => void }) {
  const [all, setAll] = useState(false);
  const shown = all ? gaps : gaps.slice(0, GAPS_SHOWN);
  return (
    <section className={k.sectionBlock}>
      <Stack gap={1}>
        <h3 className={k.h3}>{W.coverageTitle}</h3>
        <Small>{gaps.length ? W.coverageHint : W.coverageNone}</Small>
      </Stack>
      {shown.length > 0 && (
        <ul className={k.plainList}>
          {shown.map((g) => (
            <li key={g.country}>
              <div className={k.row} style={{ justifyContent: "space-between" }}>
                <div className={k.row}>
                  <b>{`${countryName(g.country)} (${g.country})`}</b>
                  <Small>{W.coverageAccounts(g.accounts)}</Small>
                  <Small>{g.onTed ? W.coverageOnTed : W.coverageNoConnector}</Small>
                </div>
                {canManage && g.onTed && (
                  <Button variant="text" onClick={() => onAddTed(g.country)}>
                    {W.addTedFor(g.country)}
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {gaps.length > GAPS_SHOWN && !all && (
        <div>
          <Button variant="text" onClick={() => setAll(true)}>
            {W.coverageMore(gaps.length - GAPS_SHOWN)}
          </Button>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

/** Settings › Data sources (owner decision 13; audit 2 Nov 2026): sources table, details drawer, coverage gaps, connector catalogue. */
export function RegistersView({ registers, canManage, gaps }: { registers: RegisterView[]; canManage: boolean; gaps: CoverageGap[] }) {
  const groups = useMemo(() => groupSources(registers), [registers]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [catalogue, setCatalogue] = useState(false);
  const [form, setForm] = useState<Draft | null>(null);
  const [ted, setTed] = useState<string[] | null>(null);
  const open = groups.find((g) => g.id === openId) ?? null;
  const tedCountries = registers.filter((r) => r.adapter === "ted").map((r) => r.country ?? "");
  const closeDrawer = useCallback(() => setOpenId(null), []);
  const pick = (p: Preset) => {
    setCatalogue(false);
    if (p === "ted") setTed([]);
    else setForm(presetDraft(p));
  };
  return (
    <div className={k.stack} style={{ gap: "var(--s6)" }}>
      <div
        className={k.row}
        style={{
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "var(--s4)",
        }}
      >
        <details className={k.disclose} style={{ flex: "1 1 280px", minWidth: 0 }}>
          <summary>{W.flowTitle}</summary>
          <ol
            className={k.stack}
            style={{
              gap: "var(--s2)",
              maxWidth: 640,
              margin: "var(--s2) 0 0",
              paddingLeft: "var(--s5)",
            }}
          >
            {W.flowSteps.map((step) => (
              <li key={step} className={k.small}>
                {step}
              </li>
            ))}
          </ol>
        </details>
        {canManage && (
          <Button variant="primary" onClick={() => setCatalogue(true)}>
            {W.add}
          </Button>
        )}
      </div>

      {groups.length === 0 ? (
        <EmptyState title={W.emptyTitle}>{W.empty}</EmptyState>
      ) : (
        <SourcesTable groups={groups} canManage={canManage} onOpen={setOpenId} />
      )}

      <CoverageGaps gaps={gaps} canManage={canManage} onAddTed={(cc) => setTed([cc])} />

      {open && <DetailsDrawer g={open} canManage={canManage} onClose={closeDrawer} onAddCountries={() => setTed([])} />}
      {catalogue && <CatalogueModal onPick={pick} onClose={() => setCatalogue(false)} />}
      {form && <RegisterModal initial={form} onClose={() => setForm(null)} />}
      {ted && <TedCountriesModal existing={tedCountries} preselected={ted} onClose={() => setTed(null)} />}
    </div>
  );
}
