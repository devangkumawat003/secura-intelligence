"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Checkbox, EmptyState, PageHeader, TableCard } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { HiddenCrmLine } from "@/modules/crm";
import { AppLink } from "@/shared/ui/app-link";
import { FieldHelp, LabelWithHelp, type FieldHelpContent } from "@/shared/ui/field-help";
import { BUYING_ROLE_HELP, BUYING_ROLE_WORDS, CHAMPION_STATUS_WORDS, LEVEL_WORDS } from "@/shared/ui/words";
import { groupChampionRows, type ChampionGroupBy } from "../rules/group";
import { BUYING_ROLES, CHAMPION_STATUSES } from "../rules/vocab";
import type { ChampionListParams, ChampionListResult, ChampionListRow } from "../server/types";
import { buyingRoleText, ChampionStatusBadge, programRoleText } from "./bits";
import c from "./champions.module.css";

type FilterKey = "status" | "buyingRole" | "country" | "owner";
const ALL = "all";
const GROUP_LABEL: Record<ChampionGroupBy, string> = {
  none: "No grouping",
  status: "Status",
  agency: "Agency",
  buying_role: "Buying role",
};

function hrefFor(params: ChampionListParams, overrides: Partial<Record<FilterKey | "page" | "groupBy" | "showClosed" | "showCrm", string | null>>) {
  const merged: Record<string, string | null> = {
    status: params.status,
    buyingRole: params.buyingRole,
    country: params.country,
    owner: params.owner,
    groupBy: params.groupBy === "none" ? null : params.groupBy,
    showClosed: params.showClosed ? "1" : null,
    showCrm: params.showCrm ? "1" : null,
    page: null, // any filter change starts again at page 1
    ...overrides,
  };
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) qs.set(k, v);
  const s = qs.toString();
  return s ? `/champions?${s}` : "/champions";
}

const buyingFilterText = (v: string) => (v === "none" ? "No buying role" : (BUYING_ROLE_WORDS[v as keyof typeof BUYING_ROLE_WORDS]?.label ?? v));

function FilterSelect({
  label,
  value,
  options,
  allLabel,
  onChange,
  help,
}: {
  label: string;
  value: string | null;
  options: { value: string; title: string }[];
  allLabel: string;
  onChange: (value: string | null) => void;
  help?: FieldHelpContent;
}) {
  return (
    <div className={k.field} style={{ width: "100%", maxWidth: 200 }}>
      {help ? <LabelWithHelp label={label} help={help} /> : <span className={k.small}>{label}</span>}
      <select
        className={k.control}
        aria-label={label}
        value={value ?? ALL}
        onChange={(e) => onChange(!e.target.value || e.target.value === ALL ? null : e.target.value)}
      >
        {[{ value: ALL, title: allLabel }, ...options].map((o) => (
          <option key={o.value} value={o.value}>
            {o.title}
          </option>
        ))}
      </select>
    </div>
  );
}

const Muted = ({ children }: { children: string }) => <span className={k.muted}>{children}</span>;

function groupTitle(by: ChampionGroupBy, key: string, rows: ChampionListRow[]): string {
  if (by === "status") return CHAMPION_STATUS_WORDS[key as keyof typeof CHAMPION_STATUS_WORDS]?.label ?? key;
  if (by === "buying_role") return buyingFilterText(key);
  if (by === "agency") return rows[0]?.agency.name ?? "Agency";
  return "";
}

function ChampionsTable({ rows, title, isPending, onOpen }: { rows: ChampionListRow[]; title: string; isPending: boolean; onOpen: (href: string) => void }) {
  return (
    <div aria-busy={isPending}>
      <p className={k.small} style={{ marginBottom: "var(--s2)" }}>
        <span className={k.num}>{title}</span>
      </p>
      <TableCard>
        <div className={k.tableWrap}>
          <table className={k.table}>
            <thead>
              <tr>
                <th scope="col">Person</th>
                <th scope="col">Agency</th>
                <th scope="col">Status</th>
                <th scope="col">Part in the program</th>
                <th scope="col">
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    Buying role
                    <FieldHelp field="Buying role" help={BUYING_ROLE_HELP} />
                  </span>
                </th>
                <th scope="col">Level</th>
                <th scope="col">Last checked in role</th>
                <th scope="col">Owner</th>
                <th scope="col">Added</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} onClick={() => r.person.id && onOpen(`/people/${r.person.id}`)} style={r.person.id ? { cursor: "pointer" } : undefined}>
                  <td>
                    <div className={c.stack} style={{ gap: 2 }}>
                      {r.person.id ? (
                        <AppLink href={`/people/${r.person.id}`} size="small">
                          {r.person.name}
                        </AppLink>
                      ) : (
                        <Muted>{r.person.name}</Muted>
                      )}
                      {r.jobTitle && <span className={k.small}>{r.jobTitle}</span>}
                    </div>
                  </td>
                  <td>
                    <div className={c.stack} style={{ gap: 2 }}>
                      {r.agency.id ? (
                        <AppLink href={`/accounts/${r.agency.id}`} size="small">
                          {r.agency.name}
                        </AppLink>
                      ) : (
                        <Muted>{r.agency.name}</Muted>
                      )}
                      {r.countryName && <span className={k.small}>{r.countryName}</span>}
                    </div>
                  </td>
                  <td>
                    <ChampionStatusBadge status={r.status} size="xsmall" />
                  </td>
                  <td>{r.championRole ? programRoleText(r.championRole) : <Muted>Not set</Muted>}</td>
                  <td>{r.buyingRole ? buyingRoleText(r.buyingRole) : <Muted>Not set</Muted>}</td>
                  <td>{r.level ? LEVEL_WORDS[r.level].label : <Muted>Not known</Muted>}</td>
                  <td>
                    {r.lastChecked ? (
                      <div className={c.stack} style={{ gap: 2 }}>
                        <span className={k.num}>{r.lastChecked}</span>
                        <span className={k.small}>{r.lastCheckedAgo ?? ""}</span>
                      </div>
                    ) : (
                      <Muted>Never</Muted>
                    )}
                  </td>
                  <td>{r.ownerName ? r.ownerName : <Muted>No owner</Muted>}</td>
                  <td>
                    <span className={k.num}>{r.createdDate ?? "—"}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </TableCard>
    </div>
  );
}

/** `/champions`: every champion record, filtered, grouped and paged (Dock Radar operating table). */
export function ChampionsListView({ result, params }: { result: ChampionListResult; params: ChampionListParams }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const go = (href: string) => startTransition(() => router.push(href));
  const set = (key: FilterKey | "groupBy" | "showClosed", value: string | null) => go(hrefFor(params, { [key]: value }));

  const { rows, total, page, pageSize } = result;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(total, page * pageSize);
  const range = `${firstRow.toLocaleString("en-GB")}–${lastRow.toLocaleString("en-GB")} of ${total.toLocaleString("en-GB")}`;
  const groups = groupChampionRows(rows, params.groupBy);

  const chips: { key: FilterKey; label: string }[] = [];
  if (params.status)
    chips.push({
      key: "status",
      label: `Status: ${CHAMPION_STATUS_WORDS[params.status].label}`,
    });
  if (params.buyingRole)
    chips.push({
      key: "buyingRole",
      label: `Buying role: ${buyingFilterText(params.buyingRole)}`,
    });
  if (params.country)
    chips.push({
      key: "country",
      label: `Country: ${result.countries.find((c) => c.value === params.country)?.title ?? params.country}`,
    });
  if (params.owner)
    chips.push({
      key: "owner",
      label: `Owner: ${result.owners.find((o) => o.value === params.owner)?.title ?? "Someone"}`,
    });

  const clearFilters = () =>
    go(
      hrefFor(params, {
        status: null,
        buyingRole: null,
        country: null,
        owner: null,
      }),
    );

  return (
    <div className={c.stack} style={{ gap: "var(--s4)" }}>
      <PageHeader
        eyebrow="Records, DFR"
        title={
          <>
            Champions
            <span className={k.muted}>{` ${total.toLocaleString("en-GB")}`}</span>
          </>
        }
        description="People with a proven role in an agency's drone program, and where each one stands. Open a person to change roles or confirm a champion."
      />

      {chips.length > 0 && (
        <div className={c.wrap}>
          {chips.map((ch) => (
            <span key={ch.key} className={k.tag} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              {ch.label}
              <button
                type="button"
                className={k.textBtn}
                style={{ minHeight: 0, padding: 0 }}
                aria-label={`Remove filter ${ch.label}`}
                onClick={() => set(ch.key, null)}
              >
                ×
              </button>
            </span>
          ))}
          <Button variant="text" onClick={clearFilters}>
            Clear all
          </Button>
        </div>
      )}

      <div className={c.wrap} style={{ alignItems: "flex-end", gap: "var(--s4)" }}>
        <FilterSelect
          label="Status"
          allLabel={params.showClosed ? "All statuses" : "All open statuses"}
          value={params.status}
          options={CHAMPION_STATUSES.map((s) => ({
            value: s,
            title: CHAMPION_STATUS_WORDS[s].label,
          }))}
          onChange={(v) => set("status", v)}
        />
        <FilterSelect
          label="Buying role"
          help={BUYING_ROLE_HELP}
          allLabel="All buying roles"
          value={params.buyingRole}
          options={[...BUYING_ROLES, "none"].map((b) => ({
            value: b,
            title: buyingFilterText(b),
          }))}
          onChange={(v) => set("buyingRole", v)}
        />
        <FilterSelect label="Agency country" allLabel="All countries" value={params.country} options={result.countries} onChange={(v) => set("country", v)} />
        <FilterSelect label="Owner" allLabel="Everyone" value={params.owner} options={result.owners} onChange={(v) => set("owner", v)} />
        <FilterSelect
          label="Group by"
          allLabel={GROUP_LABEL.none}
          value={params.groupBy === "none" ? null : params.groupBy}
          options={(["status", "agency", "buying_role"] as const).map((g) => ({
            value: g,
            title: GROUP_LABEL[g],
          }))}
          onChange={(v) => set("groupBy", v)}
        />
        <Checkbox
          label="Show closed"
          checked={params.showClosed || params.status === "lost"}
          disabled={params.status !== null}
          onChange={(e) => set("showClosed", e.target.checked ? "1" : null)}
        />
      </div>

      <HiddenCrmLine
        count={result.hiddenCount}
        systems={result.hiddenSystems}
        showing={params.showCrm}
        showHref={hrefFor(params, { showCrm: "1" })}
        hideHref={hrefFor(params, { showCrm: null })}
        noun="champion records at agencies"
      />

      {total === 0 ? (
        result.isFiltered ? (
          <EmptyState
            title="No champion records match these filters"
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          >
            Clear the filters to see every record.
          </EmptyState>
        ) : (
          <EmptyState title="No champion records yet">Open a person whose role in a drone program is proven, and choose Make possible champion.</EmptyState>
        )
      ) : (
        <div className={c.stack} style={{ gap: "var(--s5)" }}>
          {params.groupBy === "none"
            ? groups.map((g) => <ChampionsTable key={g.key} rows={g.rows} title={`${range}, newest first`} isPending={isPending} onOpen={go} />)
            : groups.map((g) => (
                <ChampionsTable
                  key={g.key}
                  rows={g.rows}
                  title={`${groupTitle(params.groupBy, g.key, g.rows)}, ${g.rows.length} on this page`}
                  isPending={isPending}
                  onOpen={go}
                />
              ))}
          <div className={k.tableFoot} style={{ justifyContent: "center", gap: "var(--s4)" }}>
            <Button
              variant="text"
              disabled={page <= 1 || isPending}
              onClick={() =>
                go(
                  hrefFor(params, {
                    page: page - 1 > 1 ? String(page - 1) : null,
                  }),
                )
              }
            >
              Previous
            </Button>
            <span className={k.small}>{`Page ${page} of ${pageCount}, ${range}`}</span>
            <Button variant="text" disabled={page >= pageCount || isPending} onClick={() => go(hrefFor(params, { page: String(page + 1) }))}>
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
