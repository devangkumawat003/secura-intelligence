"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ActionList,
  ActionListItem,
  Badge,
  Box,
  Button,
  Checkbox,
  ChevronLeftIcon,
  ChevronRightIcon,
  Dropdown,
  DropdownOverlay,
  EmptyState,
  Heading,
  SearchIcon,
  SelectInput,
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
  UsersIcon,
} from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { HiddenCrmLine } from "@/modules/crm";
import { AppLink } from "@/shared/ui/app-link";
import { FieldHelp, LabelWithHelp, type FieldHelpContent } from "@/shared/ui/field-help";
import { BUYING_ROLE_HELP, BUYING_ROLE_WORDS, CHAMPION_STATUS_WORDS, LEVEL_WORDS } from "@/shared/ui/words";
import { groupChampionRows, type ChampionGroupBy } from "../rules/group";
import { BUYING_ROLES, CHAMPION_STATUSES } from "../rules/vocab";
import type { ChampionListParams, ChampionListResult, ChampionListRow } from "../server/types";
import { buyingRoleText, ChampionStatusBadge, programRoleText } from "./bits";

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

const buyingFilterText = (v: string) =>
  v === "none" ? "No buying role" : (BUYING_ROLE_WORDS[v as keyof typeof BUYING_ROLE_WORDS]?.label ?? v);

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
    <Box width={{ base: "100%", s: "190px" }} display="flex" flexDirection="column" gap="spacing.2">
      {help && <LabelWithHelp label={label} help={help} />}
      <Dropdown selectionType="single">
        <SelectInput
          {...(help ? { accessibilityLabel: label } : { label })}
          value={value ?? ALL}
          onChange={({ values }) => {
            const v = values[0];
            onChange(!v || v === ALL ? null : v);
          }}
        />
        <DropdownOverlay>
          <ActionList>
            {[{ value: ALL, title: allLabel }, ...options].map((o) => (
              <ActionListItem key={o.value} title={o.title} value={o.value} />
            ))}
          </ActionList>
        </DropdownOverlay>
      </Dropdown>
    </Box>
  );
}

const Muted = ({ children }: { children: string }) => (
  <Text size="small" color="surface.text.gray.muted">
    {children}
  </Text>
);

function groupTitle(by: ChampionGroupBy, key: string, rows: ChampionListRow[]): string {
  if (by === "status") return CHAMPION_STATUS_WORDS[key as keyof typeof CHAMPION_STATUS_WORDS]?.label ?? key;
  if (by === "buying_role") return buyingFilterText(key);
  if (by === "agency") return rows[0]?.agency.name ?? "Agency";
  return "";
}

function ChampionsTable({
  rows,
  title,
  isPending,
  onOpen,
}: {
  rows: ChampionListRow[];
  title: string;
  isPending: boolean;
  onOpen: (href: string) => void;
}) {
  return (
    <Table
      data={{ nodes: rows }}
      rowDensity="normal"
      isRefreshing={isPending}
      isHeaderSticky
      toolbar={<TableToolbar title={title} />}
    >
      {(nodes) => (
        <>
          <TableHeader>
            <TableHeaderRow>
              <TableHeaderCell>Person</TableHeaderCell>
              <TableHeaderCell>Agency</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell>Part in the program</TableHeaderCell>
              <TableHeaderCell>
                <Box display="flex" alignItems="center" gap="spacing.2">
                  Buying role
                  <FieldHelp field="Buying role" help={BUYING_ROLE_HELP} />
                </Box>
              </TableHeaderCell>
              <TableHeaderCell>Level</TableHeaderCell>
              <TableHeaderCell>Last checked in role</TableHeaderCell>
              <TableHeaderCell>Owner</TableHeaderCell>
              <TableHeaderCell>Added</TableHeaderCell>
            </TableHeaderRow>
          </TableHeader>
          <TableBody>
            {nodes.map((r) => (
              <TableRow key={r.id} item={r} onClick={() => r.person.id && onOpen(`/people/${r.person.id}`)}>
                <TableCell>
                  <Box paddingY="spacing.2">
                    {r.person.id ? (
                      <AppLink href={`/people/${r.person.id}`} size="small">
                        {r.person.name}
                      </AppLink>
                    ) : (
                      <Muted>{r.person.name}</Muted>
                    )}
                    {r.jobTitle && (
                      <Text size="xsmall" color="surface.text.gray.muted">
                        {r.jobTitle}
                      </Text>
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <Box>
                    {r.agency.id ? (
                      <AppLink href={`/accounts/${r.agency.id}`} size="small">
                        {r.agency.name}
                      </AppLink>
                    ) : (
                      <Muted>{r.agency.name}</Muted>
                    )}
                    {r.countryName && (
                      <Text size="xsmall" color="surface.text.gray.muted">
                        {r.countryName}
                      </Text>
                    )}
                  </Box>
                </TableCell>
                <TableCell>
                  <ChampionStatusBadge status={r.status} size="xsmall" />
                </TableCell>
                <TableCell>
                  {r.championRole ? <Text size="small">{programRoleText(r.championRole)}</Text> : <Muted>Not set</Muted>}
                </TableCell>
                <TableCell>
                  {r.buyingRole ? <Text size="small">{buyingRoleText(r.buyingRole)}</Text> : <Muted>Not set</Muted>}
                </TableCell>
                <TableCell>{r.level ? <Text size="small">{LEVEL_WORDS[r.level].label}</Text> : <Muted>Not known</Muted>}</TableCell>
                <TableCell>
                  {r.lastChecked ? (
                    <Box>
                      <Text size="small">
                        <span style={{ fontVariantNumeric: "tabular-nums" }}>{r.lastChecked}</span>
                      </Text>
                      <Text size="xsmall" color="surface.text.gray.muted">
                        {r.lastCheckedAgo ?? ""}
                      </Text>
                    </Box>
                  ) : (
                    <Muted>Never</Muted>
                  )}
                </TableCell>
                <TableCell>
                  {r.ownerName ? (
                    <Text size="small">{r.ownerName}</Text>
                  ) : (
                    <Badge size="xsmall" color="notice">
                      No owner
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  <Text size="small">
                    <span style={{ fontVariantNumeric: "tabular-nums" }}>{r.createdDate ?? "—"}</span>
                  </Text>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </>
      )}
    </Table>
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
  if (params.status) chips.push({ key: "status", label: `Status: ${CHAMPION_STATUS_WORDS[params.status].label}` });
  if (params.buyingRole) chips.push({ key: "buyingRole", label: `Buying role: ${buyingFilterText(params.buyingRole)}` });
  if (params.country)
    chips.push({ key: "country", label: `Country: ${result.countries.find((c) => c.value === params.country)?.title ?? params.country}` });
  if (params.owner)
    chips.push({ key: "owner", label: `Owner: ${result.owners.find((o) => o.value === params.owner)?.title ?? "Someone"}` });

  return (
    <Box display="flex" flexDirection="column" gap="spacing.6">
      {/* Masthead */}
      <Box>
        <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
          Records · DFR
        </Text>
        <Box display="flex" alignItems="baseline" gap="spacing.4" marginTop="spacing.2">
          <Heading as="h1" size="large">
            Champions
          </Heading>
          <Heading as="span" size="large" color="surface.text.gray.muted">
            {total.toLocaleString("en-GB")}
          </Heading>
        </Box>
        <Box marginTop="spacing.2" maxWidth="720px">
          <Text color="surface.text.gray.muted">
            People with a proven role in an agency&apos;s drone program, and where each one stands. Open a person to
            change roles or confirm a champion.
          </Text>
        </Box>
      </Box>

      {/* Applied filters */}
      {chips.length > 0 && (
        <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
          {chips.map((c) => (
            <Tag key={c.key} size="medium" onDismiss={() => set(c.key, null)}>
              {c.label}
            </Tag>
          ))}
          <Button variant="tertiary" size="small" onClick={() => go(hrefFor(params, { status: null, buyingRole: null, country: null, owner: null }))}>
            Clear all
          </Button>
        </Box>
      )}

      {/* Filter bar */}
      <Box display="flex" gap="spacing.4" flexWrap="wrap" alignItems="flex-end">
        <FilterSelect
          label="Status"
          allLabel={params.showClosed ? "All statuses" : "All open statuses"}
          value={params.status}
          options={CHAMPION_STATUSES.map((s) => ({ value: s, title: CHAMPION_STATUS_WORDS[s].label }))}
          onChange={(v) => set("status", v)}
        />
        <FilterSelect
          label="Buying role"
          help={BUYING_ROLE_HELP}
          allLabel="All buying roles"
          value={params.buyingRole}
          options={[...BUYING_ROLES, "none"].map((b) => ({ value: b, title: buyingFilterText(b) }))}
          onChange={(v) => set("buyingRole", v)}
        />
        <FilterSelect
          label="Agency country"
          allLabel="All countries"
          value={params.country}
          options={result.countries}
          onChange={(v) => set("country", v)}
        />
        <FilterSelect label="Owner" allLabel="Everyone" value={params.owner} options={result.owners} onChange={(v) => set("owner", v)} />
        <FilterSelect
          label="Group by"
          allLabel={GROUP_LABEL.none}
          value={params.groupBy === "none" ? null : params.groupBy}
          options={(["status", "agency", "buying_role"] as const).map((g) => ({ value: g, title: GROUP_LABEL[g] }))}
          onChange={(v) => set("groupBy", v)}
        />
        <Box paddingBottom="spacing.3">
          <Checkbox
            isChecked={params.showClosed || params.status === "lost"}
            isDisabled={params.status !== null}
            onChange={({ isChecked }) => set("showClosed", isChecked ? "1" : null)}
          >
            Show closed
          </Checkbox>
        </Box>
      </Box>

      <HiddenCrmLine
        count={result.hiddenCount}
        systems={result.hiddenSystems}
        showing={params.showCrm}
        showHref={hrefFor(params, { showCrm: "1" })}
        hideHref={hrefFor(params, { showCrm: null })}
        noun="champion records at agencies"
      />

      {/* Results */}
      {total === 0 ? (
        result.isFiltered ? (
          <EmptyState asset={<EmptyStateIcon icon={SearchIcon} />} title="No champion records match these filters" description="Clear the filters to see every record.">
            <Button variant="secondary" onClick={() => go(hrefFor(params, { status: null, buyingRole: null, country: null, owner: null }))}>
              Clear filters
            </Button>
          </EmptyState>
        ) : (
          <EmptyState
            asset={<EmptyStateIcon icon={UsersIcon} />}
            title="No champion records yet"
            description="Open a person whose role in a drone program is proven, and choose Make possible champion."
          />
        )
      ) : (
        <Box display="flex" flexDirection="column" gap="spacing.6">
          {params.groupBy === "none"
            ? groups.map((g) => (
                <ChampionsTable key={g.key} rows={g.rows} title={`${range} · newest first`} isPending={isPending} onOpen={go} />
              ))
            : groups.map((g) => (
                <ChampionsTable
                  key={g.key}
                  rows={g.rows}
                  title={`${groupTitle(params.groupBy, g.key, g.rows)} · ${g.rows.length} on this page`}
                  isPending={isPending}
                  onOpen={go}
                />
              ))}
          <Box display="flex" justifyContent="center" alignItems="center" gap="spacing.5">
            <Button
              variant="tertiary"
              size="small"
              icon={ChevronLeftIcon}
              isDisabled={page <= 1 || isPending}
              onClick={() => go(hrefFor(params, { page: page - 1 > 1 ? String(page - 1) : null }))}
            >
              Previous
            </Button>
            <Text size="small" color="surface.text.gray.muted">{`Page ${page} of ${pageCount} · ${range}`}</Text>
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
    </Box>
  );
}
