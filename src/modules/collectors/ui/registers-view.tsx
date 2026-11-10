"use client";

import { type ReactNode, useMemo, useState } from "react";
import {
  ActionList,
  ActionListItem,
  ActionListItemIcon,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  Collapsible,
  CollapsibleBody,
  CollapsibleLink,
  Drawer,
  DrawerBody,
  DrawerHeader,
  Dropdown,
  DropdownIconButton,
  DropdownOverlay,
  EmptyState,
  GlobeIcon,
  Heading,
  InfoIcon,
  Link,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  MoreHorizontalIcon,
  SelectInput,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
  Text,
  TextArea,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { DATA_SOURCE_WORDS } from "@/shared/ui/words";
import { FAA_WAIVERS_URL } from "../rules/faa";
import { FIND_A_TENDER_CONFIG } from "../rules/ocds";
import { groupStatus, type SourceStatus } from "../rules/source-status";
import { TED_COUNTRY } from "../rules/ted";
import { confirmRegisterTermsAction, runFeedNowAction, saveRegisterAction, setFeedEnabledAction } from "../server/actions";
import type { CoverageGap, RegisterView } from "../server/registers";
import { Message, useCollectorAction } from "./feeds-view";

const W = DATA_SOURCE_WORDS;

const STATUS_COLOR: Record<SourceStatus, "positive" | "neutral" | "negative" | "notice" | "information"> = {
  active: "positive",
  paused: "neutral",
  failing: "negative",
  overdue: "notice",
  needs_review: "notice",
  not_synced: "information",
};

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (cc: string) => {
  try {
    return regionNames.of(cc) ?? cc;
  } catch {
    return cc;
  }
};
const formatDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null;
const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso)) + " UTC";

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

type Draft = { feedId: string | null; name: string; adapter: RegisterView["adapter"]; authority: string; country: string; url: string; apiUrl: string; noticeUrl: string; register: string; words: string; cadenceDays: string };

function presetDraft(p: Exclude<Preset, "ted">): Draft {
  const base: Draft = { feedId: null, name: "", adapter: "ocds", authority: "", country: "", url: "", apiUrl: "", noticeUrl: "", register: "", words: "", cadenceDays: "1" };
  if (p === "find_a_tender") return { ...base, name: W.connectors.find_a_tender, authority: "Find a Tender", country: "GB", apiUrl: FIND_A_TENDER_CONFIG.apiUrl, noticeUrl: FIND_A_TENDER_CONFIG.noticeUrl, register: FIND_A_TENDER_CONFIG.register };
  if (p === "rss_atom") return { ...base, adapter: "rss_atom" };
  // P9d: the FAA's public list of Part 107 waivers (US). Only public-safety operators are saved.
  if (p === "faa_part107") return { ...base, adapter: "faa_part107", name: W.connectors.faa_part107, authority: "Federal Aviation Administration", country: "US", url: FAA_WAIVERS_URL, cadenceDays: "7" };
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

function RegisterModal({ initial, onClose }: { initial: Draft; onClose: () => void }) {
  const { run, isPending, message } = useCollectorAction();
  const [d, setD] = useState(initial);
  const set = (k: keyof Draft) => (v: string) => setD((x) => ({ ...x, [k]: v }));
  const save = () => {
    const words = d.words
      .split(",")
      .map((w) => w.trim())
      .filter(Boolean);
    const config = d.adapter === "ocds" ? { apiUrl: d.apiUrl.trim(), noticeUrl: d.noticeUrl.trim(), register: d.register.trim(), ...(words.length ? { words } : {}) } : {};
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
    <Modal isOpen onDismiss={onClose} size="medium" accessibilityLabel={d.feedId ? W.edit : W.add}>
      <ModalHeader title={d.feedId ? W.edit : W.add} subtitle={`${W.connector}: ${W.connectors[d.adapter]}`} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <TextInput label={W.name} value={d.name} onChange={({ value }) => set("name")(value ?? "")} necessityIndicator="required" />
          <Box display="flex" gap="spacing.4" flexWrap="wrap">
            <Box flex="2" minWidth="200px">
              <TextInput label={W.publisher} value={d.authority} onChange={({ value }) => set("authority")(value ?? "")} necessityIndicator="required" />
            </Box>
            <Box flex="1" minWidth="120px">
              <TextInput label={W.country} value={d.country} onChange={({ value }) => set("country")((value ?? "").toUpperCase())} placeholder="CA" maxCharacters={2} necessityIndicator="required" />
            </Box>
          </Box>
          {d.adapter === "ocds" && (
            <>
              <TextInput label={W.apiEndpoint} value={d.apiUrl} onChange={({ value }) => set("apiUrl")(value ?? "")} helpText={W.apiEndpointHint} necessityIndicator="required" />
              <TextInput label={W.noticeUrl} value={d.noticeUrl} onChange={({ value }) => set("noticeUrl")(value ?? "")} helpText={W.noticeUrlHint} necessityIndicator="required" />
              <TextInput label={W.sourceId} value={d.register} onChange={({ value }) => set("register")(value ?? "")} helpText={W.sourceIdHint} necessityIndicator="required" />
              <TextArea label={W.keywords} necessityIndicator="optional" value={d.words} onChange={({ value }) => set("words")(value ?? "")} numberOfLines={2} helpText={W.keywordsHint} />
            </>
          )}
          {d.adapter === "rss_atom" && <TextInput label={W.feedUrl} value={d.url} onChange={({ value }) => set("url")(value ?? "")} necessityIndicator="required" />}
          <TextInput label={W.frequency} type="number" value={d.cadenceDays} onChange={({ value }) => set("cadenceDays")(value ?? "")} />
          <Message m={message} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            {W.close}
          </Button>
          <Button icon={ACTION_ICONS.save} variant="primary" isLoading={isPending} onClick={save}>
            {W.save}
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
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
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel={W.add}>
      <ModalHeader title={`${W.add}: ${W.connectors.ted}`} subtitle={W.tedCountriesHint} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <Dropdown selectionType="multiple">
            <SelectInput label={W.tedCountries} value={picked} onChange={({ values }) => setPicked(values)} />
            <DropdownOverlay>
              <ActionList>
                {options.map((cc) => (
                  <ActionListItem key={cc} value={cc} title={`${countryName(cc)} (${cc})`} />
                ))}
              </ActionList>
            </DropdownOverlay>
          </Dropdown>
          <Message m={message} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            {W.close}
          </Button>
          <Button icon={ACTION_ICONS.add} variant="primary" isLoading={isPending} isDisabled={picked.length === 0} onClick={add}>
            {W.addCount(picked.length)}
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

/** Add data source: a connector catalogue (Fivetran / Airbyte pattern); coming-soon connectors are shown, not hidden. */
function CatalogueModal({ onPick, onClose }: { onPick: (p: Preset) => void; onClose: () => void }) {
  return (
    <Modal isOpen onDismiss={onClose} size="medium" accessibilityLabel={W.add}>
      <ModalHeader title={W.add} subtitle={W.chooseConnector} />
      <ModalBody>
        <Box display="grid" gridTemplateColumns={{ base: "1fr", s: "1fr 1fr" }} gap="spacing.4">
          {CATALOGUE.map((c) => (
            <Card
              key={c.key}
              padding="spacing.5"
              elevation="none"
              isDisabled={!c.ready}
              accessibilityLabel={W.connectors[c.key]}
              onClick={c.ready ? () => onPick(c.key as Preset) : undefined}
            >
              <CardBody>
                <Box display="flex" flexDirection="column" gap="spacing.2">
                  <Box display="flex" alignItems="center" gap="spacing.2" flexWrap="wrap">
                    <Text weight="semibold">{W.connectors[c.key].replace(" (coming soon)", "")}</Text>
                    {!c.ready && (
                      <Badge size="small" color="neutral">
                        {W.comingSoon}
                      </Badge>
                    )}
                  </Box>
                  <Text size="small" color="surface.text.gray.muted">
                    {W.connectorCards[c.key]}
                  </Text>
                </Box>
              </CardBody>
            </Card>
          ))}
        </Box>
      </ModalBody>
    </Modal>
  );
}

function TermsModal({ r, onClose }: { r: RegisterView; onClose: () => void }) {
  const { run, isPending, message } = useCollectorAction();
  const [note, setNote] = useState("");
  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel={W.reviewTitle(r.name)}>
      <ModalHeader title={W.reviewTitle(r.name)} subtitle={W.reviewSubtitle} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <TextArea label={W.reviewNotes} value={note} onChange={({ value }) => setNote(value ?? "")} numberOfLines={3} placeholder={W.reviewNotesPlaceholder} necessityIndicator="required" />
          <Message m={message} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            {W.close}
          </Button>
          <Button icon={ACTION_ICONS.accept} variant="primary" isLoading={isPending} onClick={() => run(() => confirmRegisterTermsAction({ feedId: r.id, note }))}>
            {W.markReviewed}
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Rows: one per connector source; TED countries grouped into one row
// ---------------------------------------------------------------------------

type Group = { id: string; name: string; connector: string; members: RegisterView[] };

function groupSources(registers: readonly RegisterView[]): Group[] {
  const ted = registers.filter((r) => r.adapter === "ted");
  const others = registers.filter((r) => r.adapter !== "ted");
  const groups: Group[] = others.map((r) => ({ id: r.id, name: r.name, connector: r.authority && r.authority !== r.name ? `${W.connectors[r.adapter]} · ${r.authority}` : W.connectors[r.adapter], members: [r] }));
  if (ted.length) groups.unshift({ id: "ted", name: W.connectors.ted, connector: "Tenders Electronic Daily", members: ted });
  return groups;
}

function StatusBadge({ status }: { status: SourceStatus }) {
  return (
    <Badge size="small" color={STATUS_COLOR[status]}>
      {W.status[status]}
    </Badge>
  );
}

function latest(values: (string | null)[], pick: "max" | "min"): string | null {
  const v = values.filter((x): x is string => x !== null).sort();
  return (pick === "max" ? v[v.length - 1] : v[0]) ?? null;
}

function RowMenu({ g, canManage, onOpen }: { g: Group; canManage: boolean; onOpen: () => void }) {
  const { run, isPending, message } = useCollectorAction();
  const single = g.members.length === 1 ? g.members[0] : undefined;
  const items = [
    <ActionListItem key="details" value="details" title={W.viewDetails} leading={<ActionListItemIcon icon={InfoIcon} />} onClick={onOpen} />,
    ...(canManage && single && single.enabled
      ? [<ActionListItem key="sync" value="sync" title={W.syncNow} leading={<ActionListItemIcon icon={ACTION_ICONS.refresh} />} isDisabled={isPending} onClick={() => run(() => runFeedNowAction({ feedId: single.id }))} />]
      : []),
  ];
  return (
    <Box display="flex" flexDirection="column" alignItems="flex-end" gap="spacing.1">
      <Dropdown selectionType="single">
        <DropdownIconButton icon={MoreHorizontalIcon} accessibilityLabel={`${W.moreActions}: ${g.name}`} size="small" />
        <DropdownOverlay>
          <ActionList>{items}</ActionList>
        </DropdownOverlay>
      </Dropdown>
      <Message m={message} />
    </Box>
  );
}

function SourcesTable({ groups, canManage, onOpen }: { groups: Group[]; canManage: boolean; onOpen: (id: string) => void }) {
  const nodes = groups.map((g) => ({ ...g }));
  return (
    <Box overflowX="auto">
      <Table data={{ nodes }} rowDensity="comfortable" gridTemplateColumns="minmax(220px, 1.6fr) minmax(120px, 1fr) 130px 120px 120px 120px 56px">
        {(rows) => (
          <>
            <TableHeader>
              <TableHeaderRow>
                <TableHeaderCell>{W.columns.source}</TableHeaderCell>
                <TableHeaderCell>{W.columns.countries}</TableHeaderCell>
                <TableHeaderCell>{W.columns.status}</TableHeaderCell>
                <TableHeaderCell>{W.columns.lastSync}</TableHeaderCell>
                <TableHeaderCell>{W.columns.nextSync}</TableHeaderCell>
                <TableHeaderCell>{W.columns.notices}</TableHeaderCell>
                <TableHeaderCell>{""}</TableHeaderCell>
              </TableHeaderRow>
            </TableHeader>
            <TableBody>
              {rows.map((g) => {
                const status = groupStatus(g.members.map((m) => m.status));
                const countries = g.members.map((m) => m.country).filter((c): c is string => !!c);
                const total = g.members.reduce((n, m) => n + m.records, 0);
                const week = g.members.reduce((n, m) => n + m.recordsWeek, 0);
                return (
                  <TableRow key={g.id} item={g}>
                    <TableCell>
                      <Box display="flex" flexDirection="column" alignItems="flex-start" gap="spacing.1" paddingY="spacing.2" minWidth="0px">
                        <Link variant="button" size="medium" onClick={() => onOpen(g.id)}>
                          {g.name}
                        </Link>
                        <Text size="xsmall" color="surface.text.gray.muted">
                          {g.connector}
                        </Text>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Text size="small">{countries.length > 3 ? `${countries.slice(0, 3).join(", ")} +${countries.length - 3}` : countries.join(", ") || "—"}</Text>
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={status} />
                    </TableCell>
                    <TableCell>
                      <Text size="small" color={status === "failing" ? "feedback.text.negative.intense" : "surface.text.gray.normal"}>
                        {formatDate(latest(g.members.map((m) => m.lastRunAt), "max")) ?? W.never}
                      </Text>
                    </TableCell>
                    <TableCell>
                      <Text size="small">{formatDate(latest(g.members.map((m) => m.nextSyncAt), "min")) ?? W.notScheduled}</Text>
                    </TableCell>
                    <TableCell>
                      <Box display="flex" flexDirection="column" gap="spacing.1">
                        <Text size="small">{String(total)}</Text>
                        {week > 0 && (
                          <Text size="xsmall" color="feedback.text.positive.intense">
                            {W.thisWeek(week)}
                          </Text>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <RowMenu g={g} canManage={canManage} onOpen={() => onOpen(g.id)} />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </>
        )}
      </Table>
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Details drawer
// ---------------------------------------------------------------------------

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box display="flex" gap="spacing.4" paddingY="spacing.2">
      <Box width="140px" flexShrink={0}>
        <Text size="small" color="surface.text.gray.muted">
          {label}
        </Text>
      </Box>
      <Box minWidth="0px" flex="1">
        {children}
      </Box>
    </Box>
  );
}

function SyncHistory({ r }: { r: RegisterView }) {
  if (r.runs.length === 0) {
    return (
      <Text size="small" color="surface.text.gray.muted">
        {W.noRuns}
      </Text>
    );
  }
  return (
    <Box display="flex" flexDirection="column" borderWidth="thin" borderColor="surface.border.gray.muted" borderRadius="medium">
      {r.runs.map((run, i) => (
        <Box key={`${run.startedAt}-${i}`} display="flex" flexDirection="column" gap="spacing.1" padding="spacing.3" borderTopWidth={i === 0 ? undefined : "thin"} borderTopColor="surface.border.gray.muted">
          <Box display="flex" alignItems="center" justifyContent="space-between" gap="spacing.3" flexWrap="wrap">
            <Text size="small">{formatDateTime(run.startedAt)}</Text>
            <Badge size="small" color={run.status === "failed" ? "negative" : run.status === "succeeded" ? "positive" : "neutral"}>
              {run.status === "failed" ? W.status.failing : (W.stopReason[run.stopReason ?? "done"] ?? W.stopReason.done ?? "")}
            </Badge>
          </Box>
          <Text size="xsmall" color="surface.text.gray.muted">{`${W.fetched} ${run.fetched ?? 0} · ${W.saved} ${run.saved ?? 0}`}</Text>
          {run.error && (
            <Text size="xsmall" color="feedback.text.negative.intense">
              {run.error.slice(0, 300)}
            </Text>
          )}
        </Box>
      ))}
    </Box>
  );
}

function SourceDetails({ r, canManage, showName }: { r: RegisterView; canManage: boolean; showName: boolean }) {
  const { run, isPending, message } = useCollectorAction();
  const [editing, setEditing] = useState(false);
  const [terms, setTerms] = useState(false);
  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      <Box display="flex" alignItems="center" justifyContent="space-between" gap="spacing.3" flexWrap="wrap">
        <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
          {showName && (
            <Heading as="h3" size="small">
              {r.country ? `${countryName(r.country)} (${r.country})` : r.name}
            </Heading>
          )}
          <StatusBadge status={r.status} />
        </Box>
        {canManage && (
          <Box display="flex" alignItems="center" gap="spacing.3">
            <Switch accessibilityLabel={`${r.name}: ${W.status.active}`} isChecked={r.enabled} isDisabled={isPending || !r.termsCheckedAt} size="small" onChange={({ isChecked }) => run(() => setFeedEnabledAction({ feedId: r.id, enabled: isChecked }))} />
            <Button icon={ACTION_ICONS.refresh} size="small" variant="secondary" isLoading={isPending} isDisabled={!r.enabled} onClick={() => run(() => runFeedNowAction({ feedId: r.id }))}>
              {W.syncNow}
            </Button>
            {r.adapter !== "ted" && (
              <Button icon={ACTION_ICONS.edit} size="small" variant="tertiary" onClick={() => setEditing(true)}>
                {W.editButton}
              </Button>
            )}
          </Box>
        )}
      </Box>
      <Text size="small" color="surface.text.gray.muted">
        {W.statusHint[r.status]}
      </Text>
      {r.lastError && (
        <Text size="small" color="feedback.text.negative.intense">
          {r.lastError.slice(0, 400)}
        </Text>
      )}
      <Message m={message} />

      <Box>
        <Field label={W.connector}>
          <Text size="small">{W.connectors[r.adapter]}</Text>
        </Field>
        {r.authority && (
          <Field label={W.publisher}>
            <Text size="small">{r.authority}</Text>
          </Field>
        )}
        {r.country && (
          <Field label={W.country}>
            <Text size="small">{`${countryName(r.country)} (${r.country})`}</Text>
          </Field>
        )}
        <Field label={W.frequencyLabel}>
          <Text size="small">{W.every(r.cadenceDays)}</Text>
        </Field>
        <Field label={W.columns.nextSync}>
          <Text size="small">{formatDate(r.nextSyncAt) ?? W.notScheduled}</Text>
        </Field>
        <Field label={W.columns.notices}>
          <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
            <Text size="small">{`${r.records}${r.recordsWeek ? ` (${W.thisWeek(r.recordsWeek)})` : ""}`}</Text>
            <AppLink href={`/research/feeds/${r.id}`} size="small">
              {W.viewNotices}
            </AppLink>
          </Box>
        </Field>
        {(r.searchWords.length > 0 || r.searchCpv.length > 0) && (
          <Field label={W.searchTerms}>
            <Box display="flex" flexDirection="column" gap="spacing.2">
              <Box display="flex" gap="spacing.2" flexWrap="wrap">
                {r.searchWords.map((w) => (
                  <Badge key={w} size="small" color="neutral">
                    {w}
                  </Badge>
                ))}
              </Box>
              {r.searchCpv.length > 0 && <Text size="xsmall" color="surface.text.gray.muted">{`${W.cpvCodes}: ${r.searchCpv.join(", ")}`}</Text>}
            </Box>
          </Field>
        )}
        <Field label={W.termsOfUse}>
          {r.termsCheckedAt ? (
            <Box display="flex" flexDirection="column" gap="spacing.1">
              <Text size="small">{W.termsReviewedBy(r.termsCheckedBy ?? "a teammate", formatDate(r.termsCheckedAt) ?? "")}</Text>
              {r.termsNote && (
                <Text size="xsmall" color="surface.text.gray.muted">
                  {r.termsNote}
                </Text>
              )}
            </Box>
          ) : (
            <Box display="flex" flexDirection="column" alignItems="flex-start" gap="spacing.2">
              <Badge size="small" color="notice">
                {W.terms.notReviewed}
              </Badge>
              {canManage && (
                <Button icon={ACTION_ICONS.review} size="small" variant="secondary" onClick={() => setTerms(true)}>
                  {W.reviewTerms}
                </Button>
              )}
            </Box>
          )}
        </Field>
      </Box>

      <Box display="flex" flexDirection="column" gap="spacing.3">
        <Text size="small" weight="semibold">
          {W.syncHistory}
        </Text>
        <SyncHistory r={r} />
      </Box>
      {editing && <RegisterModal initial={fromView(r)} onClose={() => setEditing(false)} />}
      {terms && <TermsModal r={r} onClose={() => setTerms(false)} />}
    </Box>
  );
}

function DetailsDrawer({ g, canManage, onClose, onAddCountries }: { g: Group; canManage: boolean; onClose: () => void; onAddCountries: () => void }) {
  const grouped = g.members.length > 1 || g.id === "ted";
  return (
    <Drawer isOpen onDismiss={onClose} accessibilityLabel={`${W.details}: ${g.name}`}>
      <DrawerHeader title={g.name} subtitle={grouped ? `${g.connector} · ${W.countriesCount(g.members.length)}` : g.connector} />
      <DrawerBody>
        <Box display="flex" flexDirection="column" gap="spacing.7">
          {grouped && canManage && (
            <Box>
              <Button icon={ACTION_ICONS.add} size="small" variant="secondary" onClick={onAddCountries}>
                {W.addCountries}
              </Button>
            </Box>
          )}
          {g.members.map((m) => (
            <Box key={m.id} paddingBottom="spacing.6" borderBottomWidth={grouped ? "thin" : undefined} borderBottomColor="surface.border.gray.muted">
              <SourceDetails r={m} canManage={canManage} showName={grouped} />
            </Box>
          ))}
        </Box>
      </DrawerBody>
    </Drawer>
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
    <Box display="flex" flexDirection="column" gap="spacing.3" padding="spacing.5" borderWidth="thin" borderColor="surface.border.gray.muted" borderRadius="medium" backgroundColor="surface.background.gray.intense">
      <Box display="flex" flexDirection="column" gap="spacing.1">
        <Heading as="h3" size="small">
          {W.coverageTitle}
        </Heading>
        <Text size="small" color="surface.text.gray.muted">
          {gaps.length ? W.coverageHint : W.coverageNone}
        </Text>
      </Box>
      {shown.map((g) => (
        <Box key={g.country} display="flex" alignItems="center" justifyContent="space-between" gap="spacing.3" flexWrap="wrap" paddingY="spacing.1">
          <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
            <Text size="small" weight="semibold">{`${countryName(g.country)} (${g.country})`}</Text>
            <Text size="small" color="surface.text.gray.muted">
              {W.coverageAccounts(g.accounts)}
            </Text>
            <Badge size="small" color={g.onTed ? "information" : "neutral"}>
              {g.onTed ? W.coverageOnTed : W.coverageNoConnector}
            </Badge>
          </Box>
          {canManage && g.onTed && (
            <Button icon={ACTION_ICONS.add} size="xsmall" variant="tertiary" onClick={() => onAddTed(g.country)}>
              {W.addTedFor(g.country)}
            </Button>
          )}
        </Box>
      ))}
      {gaps.length > GAPS_SHOWN && !all && (
        <Box>
          <Button icon={ACTION_ICONS.expand} size="xsmall" variant="tertiary" onClick={() => setAll(true)}>
            {W.coverageMore(gaps.length - GAPS_SHOWN)}
          </Button>
        </Box>
      )}
    </Box>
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
  const pick = (p: Preset) => {
    setCatalogue(false);
    if (p === "ted") setTed([]);
    else setForm(presetDraft(p));
  };
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6">
      <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap="spacing.4" flexWrap="wrap">
        <Collapsible>
          <CollapsibleLink>{W.flowTitle}</CollapsibleLink>
          <CollapsibleBody>
            <Box display="flex" flexDirection="column" gap="spacing.2" maxWidth="640px" marginTop="spacing.2">
              {W.flowSteps.map((step, i) => (
                <Box key={step} display="flex" gap="spacing.3">
                  <Text size="small" weight="semibold">{`${i + 1}.`}</Text>
                  <Text size="small" color="surface.text.gray.muted">
                    {step}
                  </Text>
                </Box>
              ))}
            </Box>
          </CollapsibleBody>
        </Collapsible>
        {canManage && (
          <Button icon={ACTION_ICONS.add} variant="primary" size="small" onClick={() => setCatalogue(true)}>
            {W.add}
          </Button>
        )}
      </Box>

      {groups.length === 0 ? <EmptyState asset={<EmptyStateIcon icon={GlobeIcon} />} title={W.emptyTitle} description={W.empty} /> : <SourcesTable groups={groups} canManage={canManage} onOpen={setOpenId} />}

      <CoverageGaps gaps={gaps} canManage={canManage} onAddTed={(cc) => setTed([cc])} />

      {open && <DetailsDrawer g={open} canManage={canManage} onClose={() => setOpenId(null)} onAddCountries={() => setTed([])} />}
      {catalogue && <CatalogueModal onPick={pick} onClose={() => setCatalogue(false)} />}
      {form && <RegisterModal initial={form} onClose={() => setForm(null)} />}
      {ted && <TedCountriesModal existing={tedCountries} preselected={ted} onClose={() => setTed(null)} />}
    </Box>
  );
}
