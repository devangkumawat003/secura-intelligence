import "server-only";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { CRM_STATUS_WORDS, CRM_SYSTEM_WORDS } from "@/modules/crm";
import { editionTitle } from "@/modules/events";
import { EventRowProof, EventRowReview } from "@/modules/events/server";
import { EVENT_REVIEW_WORDS } from "@/shared/ui/words-v8-events";
import {
  ActionForm,
  ClearFiltersButton,
  DataTable,
  EmptyState,
  FilterBar,
  formatDay,
  KeyFields,
  listParams,
  Muted,
  Num,
  PageHeader,
  Pager,
  Section,
  Small,
  Stack,
  StatusLine,
  Switch,
  TextLink,
  type Column,
} from "@/shared/kit";
import { countryName } from "@/shared/shell/scope";
import { EVENT_WORDS, PARTNER_WORDS as W, V7_EVENT_WORDS } from "@/shared/ui/words";
import type { PartnerEdition } from "../rules/events";
import { setPartnerPriorityAction } from "./actions";
import { PARTNER_TYPES, type PartnerSource } from "../rules/vocab";
import { getPartner, listPartners, type PartnerEditionView, type PartnerListRow } from "./queries";

type SP = Record<string, string | string[] | undefined>;

const PendingWord = EVENT_REVIEW_WORDS.pendingReview;
const presenceWord = (role: string) => (EVENT_WORDS.presenceRoles as Record<string, string>)[role] ?? role;
const appearanceWord = (role: string) => (EVENT_WORDS.appearanceRoles as Record<string, string>)[role] ?? role;
const crmWord = (system: string | null) => (system ? (CRM_SYSTEM_WORDS as Record<string, string>)[system] ?? system : W.sources.crm);
function sourceText(source: PartnerSource, crmSystem: string | null): string {
  if (source === "website") return W.sources.website;
  if (source === "crm") return crmWord(crmSystem);
  return `${W.sources.website}, ${crmWord(crmSystem)}`;
}
const editionName = (e: Pick<PartnerEdition, "seriesName" | "seriesNameOriginal" | "editionLabel">) => editionTitle(e.seriesName, e.editionLabel, e.seriesNameOriginal);
const editionWhen = (e: Pick<PartnerEdition, "startDate" | "year">) => (e.startDate ? formatDay(e.startDate) : e.year ? String(e.year) : EVENT_WORDS.noDate);

/** `/partners` (S-local-58): every partner, filters in the URL, 50 a page. Render inside <Suspense>. */
export async function PartnersListPanel({ searchParams }: { searchParams: SP }) {
  const lp = listParams("/partners", searchParams);
  const list = await listPartners({ type: lp.get("type"), region: lp.get("region"), source: lp.get("source"), q: lp.get("q"), offset: lp.offset, limit: lp.pageSize });
  const filtered = Boolean(lp.get("type") || lp.get("region") || lp.get("source") || lp.get("q"));
  const cols: Column<PartnerListRow>[] = [
    {
      key: "name",
      header: W.columns.name,
      frozen: true,
      cell: (r) => <TextLink href={`/partners/${r.id}`}>{r.name}</TextLink>,
    },
    { key: "country", header: W.columns.country, cell: (r) => (r.countryCode ? countryName(r.countryCode) : <Muted>—</Muted>) },
    { key: "type", header: W.columns.type, cell: (r) => W.types[r.type] },
    { key: "region", header: W.columns.region, cell: (r) => r.region ?? <Muted>{W.notListed}</Muted> },
    { key: "source", header: W.columns.source, cell: (r) => sourceText(r.source, r.crmSystem) },
    { key: "events", header: W.columns.events, align: "right", cell: (r) => <Num>{r.events}</Num> },
    {
      key: "next",
      header: W.columns.nextEvent,
      cell: (r) =>
        r.next ? (
          <Stack gap={1}>
            <TextLink href={`/events/${r.next.editionId}`}>{editionName(r.next)}</TextLink>
            <Small>{editionWhen(r.next)}</Small>
          </Stack>
        ) : (
          <Muted>{W.noEvent}</Muted>
        ),
    },
  ];
  return (
    <Stack gap={4}>
      <PageHeader title={W.title} description={W.description} />
      <FilterBar
        selects={[
          { name: "type", label: W.filters.type, options: PARTNER_TYPES.map((t) => ({ value: t, label: W.types[t] })) },
          { name: "region", label: W.filters.region, options: list.regions.map((r) => ({ value: r, label: r })) },
          { name: "source", label: W.filters.source, options: (Object.keys(W.sourceOptions) as Array<keyof typeof W.sourceOptions>).map((s) => ({ value: s, label: W.sourceOptions[s] })) },
        ]}
        search={{ label: W.filters.search, placeholder: W.filters.searchPlaceholder }}
      />
      <DataTable
        caption={W.title}
        rows={list.rows}
        rowKey={(r) => r.id}
        columns={cols}
        empty={filtered ? <EmptyState title={W.empty} action={<ClearFiltersButton />} /> : <EmptyState title={W.emptyAll} />}
        foot={<Pager page={lp.page} pageSize={lp.pageSize} total={list.total} hrefFor={(p) => lp.href({ page: p })} sortNote={W.sortNote} />}
        howToRead={[
          { term: "Name", text: "The partner company; opens the partner's record. The list is sorted by name." },
          { term: "Country", text: "The country of the partner's account." },
          { term: "Type", text: "Technology, Reseller, System integrator, Distributor or Other." },
          { term: "Region", text: "The region the partner covers; Not listed when none is given." },
          { term: "Source", text: "Where the partner comes from: Website is the Secura partners page, otherwise the CRM it is in, or both." },
          { term: "Events", text: "Event editions where the partner is listed, or where one of its people appears, each counted once." },
          { term: "Next event", text: "The soonest edition the partner attends that is expected or confirmed and has not ended; No event known when there is none." },
        ]}
      />
    </Stack>
  );
}

const SHOWN = 2;
function Names({ items }: { items: Array<{ key: string; node: ReactNode }> }) {
  if (items.length === 0) return <Muted>{W.none}</Muted>;
  return (
    <Stack gap={1}>
      {items.slice(0, SHOWN).map((i) => (
        <span key={i.key}>{i.node}</span>
      ))}
      {items.length > SHOWN ? <Small>{V7_EVENT_WORDS.more(items.length - SHOWN)}</Small> : null}
    </Stack>
  );
}

/** `/partners/[id]`: header, key fields, the editions the partner attends with role, people and our accounts there. */
export async function PartnerRecordPanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getPartner(id);
  if (!p) notFound();
  const cols: Column<PartnerEditionView>[] = [
    {
      key: "edition",
      header: W.columns.edition,
      frozen: true,
      cell: (e) => (
        <Stack gap={1}>
          <TextLink href={`/events/${e.editionId}`}>{editionName(e)}</TextLink>
          <Small>{editionWhen(e)}</Small>
          {e.pending.map((x) => {
            const label = `${x.personName ? `${x.personName}, ${appearanceWord(x.role)}` : `${p.name}, ${presenceWord(x.role)}`}, ${editionName(e)}`;
            return (
              <Stack key={x.id} gap={1}>
                <Small>{`${PendingWord}: ${x.personName ? `${x.personName}, ${appearanceWord(x.role)}` : presenceWord(x.role)}`}</Small>
                <EventRowProof sourceItemId={x.sourceItemId} words={x.words} />
                <EventRowReview row={{ kind: x.kind, id: x.id }} label={label} />
              </Stack>
            );
          })}
        </Stack>
      ),
    },
    { key: "role", header: W.columns.role, cell: (e) => (e.roles.length ? e.roles.map(presenceWord).join(", ") : <Muted>{W.none}</Muted>) },
    {
      key: "people",
      header: W.columns.people,
      cell: (e) => <Names items={e.people.map((x) => ({ key: x.personId, node: <TextLink href={`/contacts/${x.personId}`}>{W.viaPerson(appearanceWord(x.role), x.name)}</TextLink> }))} />,
    },
    {
      key: "accounts",
      header: W.columns.accounts,
      cell: (e) => (
        <Stack gap={1}>
          <Num>{W.accountsAt(e.accounts.length)}</Num>
          {e.accounts.slice(0, 5).map((a) => (
            <TextLink key={a.accountId} href={`/accounts/${a.accountId}`}>
              {a.name}
            </TextLink>
          ))}
          {e.accounts.length > 5 ? (
            <TextLink href={`/events/${e.editionId}/attendees`}>{V7_EVENT_WORDS.more(e.accounts.length - 5)}</TextLink>
          ) : null}
        </Stack>
      ),
    },
  ];
  return (
    <Stack gap={4}>
      <PageHeader
        title={p.name}
        description={[W.types[p.type], p.countryCode ? countryName(p.countryCode) : null, p.region].filter(Boolean).join(", ")}
        actions={
          <ActionForm action={setPartnerPriorityAction}>
            <input type="hidden" name="partnerId" value={p.id} />
            <input type="hidden" name="priority" value={p.isPriority ? "false" : "true"} />
            <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s2)" }} title={W.priorityHelp}>
              <Small>{W.priority}</Small>
              <Switch on={p.isPriority} label={W.priority} />
            </span>
          </ActionForm>
        }
      />
      <StatusLine items={[sourceText(p.source, p.crm?.system ?? null), p.crm?.status ? (CRM_STATUS_WORDS as Record<string, string>)[p.crm.status] ?? null : null]} />
      <KeyFields
        fields={[
          { label: W.kfType, value: W.types[p.type] },
          { label: W.kfRegion, value: p.region ?? <Muted>{W.notListed}</Muted> },
          { label: W.kfSource, value: sourceText(p.source, p.crm?.system ?? null), note: p.websiteItemId ? <TextLink href={`/pages/${p.websiteItemId}`}>{W.websitePage}</TextLink> : undefined },
          { label: W.kfEvents, value: <Num>{p.editions.length}</Num>, note: p.next ? editionName(p.next) : W.noEvent },
        ]}
      />
      {p.notes ? (
        <Section title={W.notes} id="notes">
          <p style={{ margin: 0 }}>{p.notes}</p>
        </Section>
      ) : null}
      <DataTable
        title={W.events}
        caption={W.events}
        rows={p.editions}
        rowKey={(e) => e.editionId}
        columns={cols}
        empty={<EmptyState title={W.eventsEmpty} />}
        foot={<Small>{W.sortedNewest}</Small>}
        howToRead={[
          { term: "Edition", text: "An event edition the partner attends, with its date, newest first and undated last. Rows still pending review show their proof with Keep and Undo." },
          { term: "Role", text: "How the partner company itself is listed: Exhibitor, Presenter, Delegation, Sponsor or Organiser; None when only its people are listed." },
          { term: "People", text: "The partner's people at the edition and their role there; the first two are shown." },
          { term: "Accounts", text: "Our accounts at the same edition, through their people or listed as an organisation, other partners left out." },
        ]}
      />
    </Stack>
  );
}

/** The Partners section on an event edition page. Render inside <Suspense>. */
