"use client";

import { useState, useTransition, type FormEvent, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import NextLink from "next/link";
import { useRouter } from "next/navigation";
import {
  ActionList,
  ActionListItem,
  Badge,
  Box,
  BuildingIcon,
  Button,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpDownIcon,
  ChevronUpIcon,
  Dropdown,
  DropdownButton,
  DropdownOverlay,
  EmptyState,
  FilterChipGroup,
  FilterChipSelectInput,
  Heading,
  LayoutIcon,
  Link,
  ListView,
  ListViewFilters,
  QuickFilter,
  QuickFilterGroup,
  SearchIcon,
  SearchInput,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
  TableToolbar,
  Tag,
  Text,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { DFR_STAGES } from "@/modules/claims";
import { CRM_SYSTEMS, CRM_SYSTEM_WORDS, CrmChips, HiddenCrmLine, WAY_IN_WORDS, WayInChip } from "@/modules/crm";
import { AppLink } from "@/shared/ui/app-link";
import { useMediaQuery } from "@/shared/ui/assistant-panel";
import { StageChip, STAGE_TEXT } from "@/shared/ui/stage-chip";
import { ACCOUNTS_OVERVIEW_WORDS, BLOCK_STRENGTH_WORDS, SCUBA_TIER_WORDS } from "@/shared/ui/words";
import { AGENCY_TYPES } from "../rules/agency-type";
import { ACCOUNT_KINDS, type AccountListParams, type AccountListResult, type AccountListRow, type AccountSort, type CountryOption } from "../server/types";
import { DockVendorBadges } from "./dock-vendor-badges";
import { COLUMNS, clampWidth, gridTemplate, resetWidth, setShown, setWidth, visibleColumns, type ColumnDef, type ColumnKey, type ColumnPrefs } from "./columns";
import { useColumnPrefs } from "./columns-store";
import { listUnitsAction } from "../server/tree-actions";
import { AGENCY_TYPE_LABELS, KIND_LABELS } from "./labels";
import { hrefFor, type ListKey } from "./list-href";
import { ResearchStatusChip } from "./research-status-chip";

type FilterKey = "q" | "country" | "kind" | "agencyType" | "stage" | "tier" | "wayIn" | "crm" | "view" | "has";
/** The column's natural direction (mirrors the server). */
const NATURAL_ASC: Record<AccountSort, boolean> = { tier: true, name: true, country: true, type: true, last_claim: false, added: false, facts: false, pending: false };
const TIER_TEXT: Record<string, string> = {
  "1": SCUBA_TIER_WORDS[1].label,
  "2": SCUBA_TIER_WORDS[2].label,
  "3": SCUBA_TIER_WORDS[3].label,
  none: "Not scored",
};
const WAY_IN_TEXT: Record<string, string> = {
  any: "Any way in",
  warm: WAY_IN_WORDS.warm.label,
  nearby: WAY_IN_WORDS.nearby.label,
  set: WAY_IN_WORDS.set.label,
  none: "No way in yet",
};
const CRM_TEXT: Record<string, string> = {
  any: "Any CRM",
  ...Object.fromEntries(CRM_SYSTEMS.map((s) => [s, CRM_SYSTEM_WORDS[s]])),
  none: "Not in a CRM",
};

const muted = (text = "—") => (
  <Text size="small" color="surface.text.gray.muted">
    {text}
  </Text>
);
const num = (v: number) => <span style={{ fontVariantNumeric: "tabular-nums" }}>{v.toLocaleString("en-GB")}</span>;

/** One cell of a row, by column. */
function cell(key: ColumnKey, r: AccountListRow): ReactNode {
  switch (key) {
    case "account":
      return (
        <Box paddingY="spacing.2" minWidth="0px">
          {/* A plain left-aligned link: Blade's Link centres text that wraps. */}
          <NextLink href={`/accounts/${r.id}`} style={{ textDecoration: "none" }} onClick={(e) => e.stopPropagation()}>
            <Text size="small" weight="medium" color="interactive.text.primary.normal">
              {r.name}
            </Text>
          </NextLink>
          {r.nativeName && r.nativeName !== r.name && (
            <Text size="small" color="surface.text.gray.muted" truncateAfterLines={1}>
              {r.nativeName}
            </Text>
          )}
          {r.blockStrength && (
            <Badge size="xsmall" color={r.blockStrength === "never" ? "negative" : "notice"}>
              {BLOCK_STRENGTH_WORDS[r.blockStrength].label}
            </Badge>
          )}
        </Box>
      );
    case "type":
      return (
        <Box minWidth="0px">
          <Text size="small">{r.agencyType ? AGENCY_TYPE_LABELS[r.agencyType] : KIND_LABELS[r.kind]}</Text>
          {r.agencyType && (
            <Text size="small" color="surface.text.gray.muted">
              {KIND_LABELS[r.kind]}
            </Text>
          )}
        </Box>
      );
    case "country":
      return r.countryName ? <Text size="small">{r.countryName}</Text> : muted();
    case "stage":
      return (
        <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
          <StageChip stage={r.stage} isStale={r.stageStale} size="xsmall" />
          {r.djiDockProven && (
            <Badge size="xsmall" color="positive">
              DJI dock
            </Badge>
          )}
          {!r.djiDockProven && r.parentDjiDock && (
            <Text size="small" color="surface.text.gray.muted">
              DJI dock at parent
            </Text>
          )}
        </Box>
      );
    case "dockVendor":
      return <DockVendorBadges vendors={r.dockVendors} />;
    case "tier":
      if (!r.hasFacts) return <ResearchStatusChip status={r.researchStatus} size="xsmall" />;
      if (r.tier === null) return muted("Not scored");
      return (
        <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
          <Text size="small" weight="semibold">
            {`${TIER_TEXT[String(r.tier)] ?? `Tier ${r.tier}`}${r.score === null ? "" : ` · ${r.score}/15`}`}
          </Text>
          {(r.tierIsManual || r.tierHasHandParts) && (
            <Badge size="xsmall" color="neutral" emphasis="intense">
              set by hand
            </Badge>
          )}
        </Box>
      );
    case "pending":
      return r.openAnswers > 0 ? (
        <AppLink href={`/accounts/${r.id}/review`} size="small">
          {`${r.openAnswers} to review`}
        </AppLink>
      ) : (
        muted()
      );
    case "facts":
      return <Text size="small">{num(r.claimCount)}</Text>;
    case "lastFact":
      return r.lastClaimDate ? (
        <Box>
          <Text size="small">{r.lastClaimDate}</Text>
          <Text size="small" color="surface.text.gray.muted">
            {r.lastClaimAgo ?? ""}
          </Text>
        </Box>
      ) : (
        muted()
      );
    case "added":
      return r.addedOn ? (
        <Box>
          <Text size="small">{r.addedOn}</Text>
          <Text size="small" color="surface.text.gray.muted">
            {r.addedAgo ?? ""}
          </Text>
        </Box>
      ) : (
        muted()
      );
    case "wayIn":
      return r.wayIn ? <WayInChip wayIn={r.wayIn} size="xsmall" /> : muted();
    case "crm":
      return r.crmSystems.length > 0 ? <CrmChips systems={r.crmSystems} size="xsmall" /> : muted();
    case "owner":
      return r.ownerName ? (
        <Text size="small">{r.ownerName}</Text>
      ) : (
        <Badge size="xsmall" color="notice">
          No owner
        </Badge>
      );
  }
}

/**
 * A header: the label (a sort button when the column sorts on the server) and a
 * drag handle on its right edge (keyboard: Left/Right; double-click or Enter resets).
 */
function HeaderContent({
  col,
  width,
  params,
  onSort,
  onDrag,
  onCommit,
  onReset,
}: {
  col: ColumnDef;
  width: number;
  params: AccountListParams;
  onSort: (sort: AccountSort, dir: "asc" | "desc") => void;
  onDrag: (key: ColumnKey, px: number) => void;
  onCommit: (key: ColumnKey, px: number) => void;
  onReset: (key: ColumnKey) => void;
}) {
  const [start, setStart] = useState<{ x: number; w: number } | null>(null);
  const isSorted = col.sort !== null && params.sort === col.sort;
  const asc = isSorted ? (params.dir ? params.dir === "asc" : NATURAL_ASC[col.sort as AccountSort]) : null;
  const nextDir: "asc" | "desc" = col.sort === null ? "asc" : isSorted ? (asc ? "desc" : "asc") : NATURAL_ASC[col.sort] ? "asc" : "desc";

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setStart({ x: e.clientX, w: width });
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (start) onDrag(col.key, clampWidth(col.key, start.w + e.clientX - start.x));
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    if (!start) return;
    onCommit(col.key, clampWidth(col.key, start.w + e.clientX - start.x));
    setStart(null);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      onCommit(col.key, clampWidth(col.key, width + (e.key === "ArrowRight" ? 16 : -16)));
    } else if (e.key === "Enter") {
      e.preventDefault();
      onReset(col.key);
    }
  };

  return (
    <Box position="relative" display="flex" alignItems="center" width="100%" minWidth="0px" paddingRight="spacing.4">
      {col.sort ? (
        <Link
          variant="button"
          color={isSorted ? "primary" : "neutral"}
          size="small"
          icon={isSorted ? (asc ? ChevronUpIcon : ChevronDownIcon) : ChevronUpDownIcon}
          iconPosition="right"
          accessibilityLabel={`${col.label}${col.help ? ` (${col.help})` : ""}: ${isSorted ? `sorted ${asc ? "ascending" : "descending"}, ` : ""}sort ${nextDir === "asc" ? "ascending" : "descending"}`}
          onClick={() => onSort(col.sort as AccountSort, nextDir)}
        >
          {col.label}
        </Link>
      ) : (
        <Text size="small" weight="semibold">
          {col.label}
        </Text>
      )}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={`Resize ${col.label}`}
        aria-valuenow={width}
        aria-valuemin={col.min}
        aria-valuemax={720}
        tabIndex={0}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onDoubleClick={() => onReset(col.key)}
        onKeyDown={onKeyDown}
        onClick={(e) => e.stopPropagation()}
        style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 10, cursor: "col-resize", display: "flex", justifyContent: "center", touchAction: "none" }}
      >
        <Box width="2px" height="100%" backgroundColor={start ? "surface.background.primary.intense" : "surface.background.gray.moderate"} />
      </div>
    </Box>
  );
}

type Units = { status: "loading" } | { status: "error"; message: string } | { status: "ok"; rows: AccountListRow[]; all: boolean };
type TreeRow = AccountListRow & { depth: number };

/** The table's rows: top-level rows with each open parent's units after it (one level deeper; a cycle stops). */
function treeRows(rows: AccountListRow[], grouped: boolean, open: ReadonlySet<string>, units: Record<string, Units>): TreeRow[] {
  const out: TreeRow[] = [];
  const visit = (r: AccountListRow, depth: number, path: ReadonlySet<string>) => {
    out.push({ ...r, depth });
    const u = units[r.id];
    if (!grouped || !open.has(r.id) || u?.status !== "ok" || path.has(r.id)) return;
    const next = new Set(path).add(r.id);
    for (const c of u.rows) visit(c, depth + 1, next);
  };
  for (const r of rows) visit(r, 0, new Set());
  return out;
}

/** The Account cell in Group by parent: expand button, indentation, the units' roll-ups. */
function TreeAccountCell({ row, isOpen, units, onToggle, onShowAll }: { row: TreeRow; isOpen: boolean; units: Units | undefined; onToggle: () => void; onShowAll: () => void }) {
  const W = ACCOUNTS_OVERVIEW_WORDS;
  const rollup =
    row.childCount > 0
      ? [
          row.matchedUnits ? W.unitsMatch(row.matchedUnits, row.childCount) : W.units(row.childCount),
          row.childrenPending > 0 ? W.unitsPending(row.childrenPending) : null,
          row.childrenDji > 0 ? W.unitsDji(row.childrenDji) : null,
          row.childrenBestTier !== null ? W.unitsBestTier(row.childrenBestTier) : null,
        ].filter(Boolean)
      : [];
  return (
    <Box display="flex" gap="spacing.2" alignItems="flex-start" paddingLeft={row.depth > 0 ? `${Math.min(row.depth, 3) * 16}px` : "spacing.0"} minWidth="0px">
      {row.childCount > 0 ? (
        <Button
          size="small"
          variant="tertiary"
          icon={isOpen ? ChevronDownIcon : ChevronRightIcon}
          isLoading={isOpen && units?.status === "loading"}
          accessibilityLabel={isOpen ? W.hideUnits(row.name) : W.showUnits(row.childCount, row.name)}
          onClick={(e) => {
            e?.stopPropagation();
            onToggle();
          }}
        />
      ) : (
        <Box width="32px" flexShrink={0} />
      )}
      <Box minWidth="0px" flex="1">
        {cell("account", row)}
        {rollup.length > 0 && (
          <Text size="small" color="surface.text.gray.muted">
            {rollup.join(" · ")}
          </Text>
        )}
        {isOpen && units?.status === "ok" && !units.all && row.matchedUnits !== null && units.rows.length < row.childCount && (
          <Link
            variant="button"
            size="small"
            icon={ACTION_ICONS.expand}
            onClick={(e) => {
              e?.stopPropagation();
              onShowAll();
            }}
          >
            {W.showAllUnits(row.childCount)}
          </Link>
        )}
        {isOpen && units?.status === "error" && (
          <Text size="small" color="feedback.text.negative.intense">
            {units.message}
          </Text>
        )}
      </Box>
    </Box>
  );
}

/** `/accounts` (docs/design.md §6.4, S-local-18): overview, filters, applied chips, a sortable, resizable table. */
export function AccountsListView({
  result,
  params,
  countries,
  overview,
}: {
  result: AccountListResult;
  params: AccountListParams;
  countries: CountryOption[];
  /** The funnel, needs, breakdowns and quick views (streamed in separately). */
  overview: ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState(params.q);
  const [shownQ, setShownQ] = useState(params.q);
  const [prefs, savePrefs] = useColumnPrefs();
  const isWide = useMediaQuery("(min-width: 1024px)");
  const [drag, setDrag] = useState<{ key: ColumnKey; px: number } | null>(null);

  // S-local-19: Group by parent. Expanded parents and their loaded units, reset when the URL changes.
  const grouped = params.group === "parent";
  const queryKey = hrefFor(params, {});
  const [units, setUnits] = useState<Record<string, Units>>({});
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const [unitsKey, setUnitsKey] = useState(queryKey);
  if (unitsKey !== queryKey) {
    setUnitsKey(queryKey);
    setUnits({});
    setOpen(new Set());
  }
  const loadUnits = async (id: string, all: boolean) => {
    setUnits((u) => ({ ...u, [id]: { status: "loading" } }));
    const query = Object.fromEntries(new URLSearchParams(queryKey.split("?")[1] ?? ""));
    const r = await listUnitsAction({ parentId: id, query, all });
    setUnits((u) => ({ ...u, [id]: r.ok ? { status: "ok", rows: r.rows, all } : { status: "error", message: r.message } }));
  };
  const toggle = (r: AccountListRow) => {
    const isOpen = open.has(r.id);
    setOpen((o) => {
      const next = new Set(o);
      if (isOpen) next.delete(r.id);
      else next.add(r.id);
      return next;
    });
    if (!isOpen && !units[r.id]) void loadUnits(r.id, false);
  };
  if (shownQ !== params.q) {
    // URL changed (chip dismissed, Clear all): show the new search text.
    setShownQ(params.q);
    setSearch(params.q);
  }
  const go = (href: string) => startTransition(() => router.push(href));
  const set = (key: ListKey, value: string | null) => go(hrefFor(params, { [key]: value }));

  const { rows, total, page, pageSize } = result;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const firstRow = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastRow = Math.min(total, page * pageSize);

  const live: ColumnPrefs = drag ? setWidth(prefs, drag.key, drag.px) : prefs;
  const columns = visibleColumns(live);
  const widthOf = (c: ColumnDef) => live.widths[c.key] ?? c.width;

  function onSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    set("q", search.trim() || null);
  }

  const chip = (label: string, key: FilterKey, value: string | null, options: { value: string; title: string }[]) => (
    <Dropdown selectionType="single" key={key}>
      <FilterChipSelectInput
        label={label}
        value={value ?? undefined}
        onChange={({ values }) => set(key, values[0] ?? null)}
        onClearButtonClick={() => set(key, null)}
      />
      <DropdownOverlay>
        <ActionList>
          {options.map((o) => (
            <ActionListItem key={o.value} title={o.title} value={o.value} />
          ))}
        </ActionList>
      </DropdownOverlay>
    </Dropdown>
  );
  const clearAll = () =>
    go(hrefFor(params, { q: null, country: null, kind: null, agencyType: null, stage: null, tier: null, wayIn: null, crm: null, has: null, showBlocked: null }));

  // On narrow screens search and Columns sit under the views: beside them they squeeze the views to nothing.
  const toolbarActions = (
            <Box display="flex" gap="spacing.3" alignItems="center">
              <form onSubmit={onSearch} role="search" style={{ flex: 1, minWidth: 0 }}>
                <Box width={{ base: "100%", l: "280px" }} flex={{ base: "1", l: "none" }}>
                  <SearchInput
                    accessibilityLabel="Search accounts"
                    placeholder="Search name or alias"
                    size="medium"
                    value={search}
                    onChange={({ value }) => setSearch(value ?? "")}
                    onClearButtonClick={() => {
                      setSearch("");
                      if (params.q) set("q", null);
                    }}
                  />
                </Box>
              </form>
              <Dropdown selectionType="multiple">
                <DropdownButton variant="secondary" icon={LayoutIcon} size="medium">
                  Columns
                </DropdownButton>
                <DropdownOverlay>
                  <ActionList>
                    {COLUMNS.filter((c) => c.key !== "account").map((c) => {
                      const on = columns.some((v) => v.key === c.key);
                      return (
                        <ActionListItem
                          key={c.key}
                          value={c.key}
                          title={c.label}
                          isSelected={on}
                          onClick={() => savePrefs(setShown(prefs, on ? columns.filter((v) => v.key !== c.key).map((v) => v.key) : [...columns.map((v) => v.key), c.key]))}
                        />
                      );
                    })}
                    <ActionListItem title="Reset columns" value="reset" onClick={() => savePrefs(null)} />
                  </ActionList>
                </DropdownOverlay>
              </Dropdown>
            </Box>
  );

  return (
    <Box display="flex" flexDirection="column" gap="spacing.6">
      <Box display="flex" alignItems="baseline" gap="spacing.3">
        <Heading as="h1" size="large">
          Accounts
        </Heading>
        <Text size="large" color="surface.text.gray.muted">
          {grouped ? `${total.toLocaleString("en-GB")} top-level` : total.toLocaleString("en-GB")}
        </Text>
      </Box>

      {overview}

      <ListView>
        <ListViewFilters
          quickFilters={
            <QuickFilterGroup
              selectionType="single"
              name="view"
              value={params.view ?? "all"}
              onChange={({ values }) => {
                const v = values[0];
                go(hrefFor(params, { view: !v || v === "all" ? null : v, has: null, ...(v === "new" ? { sort: "added" } : {}) }));
              }}
            >
              {(["all", "ready", "new", "pending", "not_researched", "vendor_unknown"] as const).map((v) => (
                <QuickFilter key={v} value={v} title={ACCOUNTS_OVERVIEW_WORDS.views[v]} />
              ))}
            </QuickFilterGroup>
          }
          actions={isWide ? toolbarActions : undefined}
        >
          <FilterChipGroup onClearButtonClick={clearAll}>
            {chip("Country", "country", params.country, countries.map((c) => ({ value: c.code, title: c.name })))}
            {chip("Type", "agencyType", params.agencyType, AGENCY_TYPES.map((t) => ({ value: t, title: AGENCY_TYPE_LABELS[t] })))}
            {chip("Stage", "stage", params.stage, [...DFR_STAGES.map((st) => ({ value: st, title: STAGE_TEXT[st] })), { value: "none", title: "No stage" }])}
            {chip("Tier", "tier", params.tier, ["1", "2", "3", "none"].map((t) => ({ value: t, title: TIER_TEXT[t] ?? t })))}
            {chip("Way in", "wayIn", params.wayIn, ["any", "warm", "nearby", "set", "none"].map((w) => ({ value: w, title: WAY_IN_TEXT[w] ?? w })))}
            {chip("CRM", "crm", params.crm, ["any", ...CRM_SYSTEMS, "none"].map((c) => ({ value: c, title: CRM_TEXT[c] ?? c })))}
            {chip("Kind", "kind", params.kind, ACCOUNT_KINDS.map((k) => ({ value: k, title: KIND_LABELS[k] })))}
          </FilterChipGroup>
        </ListViewFilters>
        {!isWide && (
          <Box paddingX="spacing.4" paddingY="spacing.3" borderBottomWidth="thin" borderBottomColor="surface.border.gray.muted">
            {toolbarActions}
          </Box>
        )}

          <Box display="flex" alignItems="center" gap="spacing.4" flexWrap="wrap" paddingY="spacing.3">
            <Box display="flex" alignItems="center" gap="spacing.2">
              <Switch size="small" accessibilityLabel={ACCOUNTS_OVERVIEW_WORDS.groupByParent} isChecked={grouped} onChange={({ isChecked }) => go(hrefFor(params, { group: isChecked ? "parent" : null }))} />
              <Text size="small">{ACCOUNTS_OVERVIEW_WORDS.groupByParent}</Text>
            </Box>
            {params.has && (
              <Tag size="medium" onDismiss={() => set("has", null)}>
                {`Pipeline: ${ACCOUNTS_OVERVIEW_WORDS.steps[params.has].label}`}
              </Tag>
            )}
            {params.q && (
              <Tag size="medium" onDismiss={() => set("q", null)}>
                {`Search: ${params.q}`}
              </Tag>
            )}
            <Box display="flex" alignItems="center" gap="spacing.2">
              <Switch size="small" accessibilityLabel="Show blocked accounts" isChecked={params.showBlocked} onChange={({ isChecked }) => go(hrefFor(params, { showBlocked: isChecked ? "1" : null }))} />
              <Text size="small">Show blocked</Text>
            </Box>
            <HiddenCrmLine count={result.hiddenCount} systems={result.hiddenSystems} showing={params.showCrm} showHref={hrefFor(params, { showCrm: "1" })} hideHref={hrefFor(params, { showCrm: null })} />
          </Box>

      {/* Results */}
      {total === 0 ? (
        result.isFiltered ? (
          <EmptyState asset={<EmptyStateIcon icon={SearchIcon} />} title="No accounts match these filters" description="Try a broader search, or clear the filters to see every account.">
            <Button variant="secondary" onClick={() => go("/accounts")}>
              Clear filters
            </Button>
          </EmptyState>
        ) : (
          <EmptyState
            asset={<EmptyStateIcon icon={BuildingIcon} />}
            title="No accounts yet"
            description="Agencies come from saved pages, never typed in: add a page in To do, select the agency's name and match it."
          />
        )
      ) : (
        <Box>
          <Table
            data={{ nodes: treeRows(rows, grouped, open, units) }}
            rowDensity="normal"
            isRefreshing={isPending}
            isHeaderSticky
            isFirstColumnSticky
            gridTemplateColumns={gridTemplate(live)}
            toolbar={<TableToolbar title={`${firstRow.toLocaleString("en-GB")}–${lastRow.toLocaleString("en-GB")} of ${total.toLocaleString("en-GB")}`} />}
          >
            {(nodes) => (
              <>
                <TableHeader>
                  <TableHeaderRow>
                    {columns.map((c) => (
                      <TableHeaderCell key={c.key}>
                        <HeaderContent
                          col={c}
                          width={widthOf(c)}
                          params={params}
                          onSort={(sort, dir) => go(hrefFor(params, { sort: sort === "tier" ? null : sort, dir: (NATURAL_ASC[sort] ? "asc" : "desc") === dir ? null : dir }))}
                          onDrag={(key, px) => setDrag({ key, px })}
                          onCommit={(key, px) => {
                            setDrag(null);
                            savePrefs(setWidth(prefs, key, px));
                          }}
                          onReset={(key) => savePrefs(resetWidth(prefs, key))}
                        />
                      </TableHeaderCell>
                    ))}
                  </TableHeaderRow>
                </TableHeader>
                <TableBody>
                  {nodes.map((r) => (
                    <TableRow key={r.id} item={r} onClick={() => go(`/accounts/${r.id}`)}>
                      {columns.map((c) => (
                        <TableCell key={c.key}>
                          {c.key === "account" && grouped ? (
                            <TreeAccountCell row={r} isOpen={open.has(r.id)} units={units[r.id]} onToggle={() => toggle(r)} onShowAll={() => void loadUnits(r.id, true)} />
                          ) : (
                            cell(c.key, r)
                          )}
                        </TableCell>
                      ))}
                    </TableRow>
                  ))}
                </TableBody>
              </>
            )}
          </Table>
          <Box display="flex" justifyContent="center" alignItems="center" gap="spacing.5" marginTop="spacing.5">
            <Button
              variant="tertiary"
              size="small"
              icon={ChevronLeftIcon}
              isDisabled={page <= 1 || isPending}
              onClick={() => go(hrefFor(params, { page: page - 1 > 1 ? String(page - 1) : null }))}
            >
              Previous
            </Button>
            <Text size="small" color="surface.text.gray.muted">{`Page ${page} of ${pageCount}`}</Text>
            <Button
              variant="tertiary"
              size="small"
              icon={ChevronRightIcon}
              iconPosition="right"
              isDisabled={page >= pageCount || isPending}
              onClick={() => go(hrefFor(params, { page: String(page + 1) }))}
            >
              Next
            </Button>
          </Box>
        </Box>
      )}
      </ListView>
    </Box>
  );
}
