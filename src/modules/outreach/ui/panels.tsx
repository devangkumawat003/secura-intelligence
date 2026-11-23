import Link from "next/link";
import {
  ActionForm,
  Banner,
  Button,
  DataTable,
  Disclosure,
  EmptyState,
  Field,
  formatDay,
  H3,
  Input,
  LinkButton,
  listParams,
  Muted,
  Num,
  Pager,
  PageHeader,
  Section,
  Small,
  Stack,
  TextArea,
} from "@/shared/kit";
import { getCurrentAppUser } from "@/modules/admin/server";
import { Icon } from "@/shared/shell/icons";
import { summaryText } from "../rules/playbook";
import { CAMPAIGN_STATUS_WORD, CAMPAIGNS_GET_WORD, fileKind, RESOURCE_KIND_WORD } from "../rules/vocab";
import { recordGdprSignoffAction } from "../server/actions";
import { getGdprSignoff, listCampaigns, listPlaybooks, listResources } from "../server/queries";
import type { CampaignRow, ResourceRow } from "../server/types";
import { OUTREACH_INTRO, OutreachTabs, SendingBanner, Summary } from "./common";
import { ResourceDownload, ResourceUpload } from "./resource-actions";

type SP = Record<string, string | string[] | undefined>;

/* ---------------- Campaigns ---------------- */

function campaignAction(c: CampaignRow) {
  if (c.status === "draft") return <Link href={`/outreach/campaigns/${c.id}`}>Finish setup</Link>;
  if (c.status === "ready") return <Link href={`/outreach/campaigns/new/4?campaign=${c.id}`}>Review and launch</Link>;
  return <Muted>—</Muted>;
}

export async function CampaignsPanel({ searchParams }: { searchParams: SP }) {
  const lp = listParams("/outreach/campaigns", searchParams);
  const [gdpr, list] = await Promise.all([getGdprSignoff(), listCampaigns(lp.offset, lp.pageSize)]);
  return (
    <>
      <PageHeader title="Outreach" description={OUTREACH_INTRO} actions={<LinkButton href="/outreach/campaigns/new/1" variant="primary">New campaign</LinkButton>} />
      <OutreachTabs active="/outreach/campaigns" />
      <SendingBanner gdprRecorded={!!gdpr} />
      <DataTable
        caption="Campaigns"
        rows={list.rows}
        rowKey={(r) => r.id}
        columns={[
          { key: "name", header: "Campaign", frozen: true, cell: (r) => <b>{r.name}</b> },
          {
            key: "audience",
            header: "Audience",
            cell: (r) =>
              r.audience ? (
                <span>
                  {r.audience.name}
                  {r.audienceAccounts !== null ? ` · ${r.audienceAccounts.toLocaleString("en-GB")} ${r.audienceAccounts === 1 ? "account" : "accounts"}` : ""}
                </span>
              ) : (
                <Muted>Not picked yet</Muted>
              ),
          },
          { key: "contacts", header: "Contacts", align: "right", cell: (r) => <Num>{r.contacts.toLocaleString("en-GB")}</Num> },
          { key: "accounts", header: "Accounts", align: "right", cell: (r) => <Num>{r.contactAccounts.toLocaleString("en-GB")}</Num> },
          { key: "playbook", header: "Playbook", cell: (r) => (r.playbook ? <Link href={`/outreach/playbooks/${r.playbook.id}`}>{r.playbook.name}</Link> : <Muted>Not picked yet</Muted>) },
          { key: "status", header: "Status", cell: (r) => CAMPAIGN_STATUS_WORD[r.status] },
          { key: "action", header: "", cell: (r) => <span style={{ whiteSpace: "nowrap" }}>{campaignAction(r)}</span> },
        ]}
        empty={
          <EmptyState title="No campaigns yet." action={<LinkButton href="/outreach/campaigns/new/1">New campaign</LinkButton>}>
            A campaign sends one playbook to a saved view of accounts. Sending stays off until lemlist is connected.
          </EmptyState>
        }
        foot={
          <>
            <span>
              {list.total.toLocaleString("en-GB")} {list.total === 1 ? "campaign" : "campaigns"} · {list.people.toLocaleString("en-GB")} people in campaigns
            </span>
            {list.total > lp.pageSize ? <Pager page={lp.page} pageSize={lp.pageSize} total={list.total} hrefFor={(p) => lp.href({ page: p })} /> : null}
          </>
        }
        howToRead={[
          { term: "Campaign", text: "The campaign's name. The newest campaign is at the top." },
          { term: "Audience", text: "The saved view or the one account the campaign goes to, with how many accounts that is today." },
          { term: "Contacts", text: "Contacts saved on the campaign. Removed contacts are not counted." },
          { term: "Accounts", text: "The accounts those contacts work at." },
          { term: "Playbook", text: "The playbook the campaign sends. Click it to open the emails and talking points." },
          { term: "Status", text: "Draft, Ready, Running, Paused or Stopped. The last column holds the one action for that status: Finish setup for a draft, Review and launch when ready." },
        ]}
      />
    </>
  );
}

/* ---------------- Playbooks ---------------- */

export async function PlaybooksPanel() {
  const rows = await listPlaybooks();
  return (
    <>
      <PageHeader title="Outreach" description={OUTREACH_INTRO} actions={<LinkButton href="/outreach/playbooks/new" variant="primary">New playbook</LinkButton>} />
      <OutreachTabs active="/outreach/playbooks" />
      <Section title="Playbooks" icon={<Icon name="outreach" size={16} />}>
        <DataTable
          caption="Playbooks"
          rows={rows}
          rowKey={(r) => r.id}
          columns={[
            { key: "name", header: "Playbook", frozen: true, cell: (r) => <Link href={`/outreach/playbooks/${r.id}`}>{r.name}</Link> },
            { key: "emails", header: "Emails", cell: (r) => summaryText(r.steps).replace(/^(\d+) emails? over/, "$1 over") },
            { key: "fits", header: "Fits", cell: (r) => r.fitsViewName ?? r.fits ?? <Muted>—</Muted> },
            { key: "used", header: "Used by", cell: (r) => (r.campaigns === 0 ? "0" : `${r.campaigns} ${r.campaigns === 1 ? "campaign" : "campaigns"}`) },
            { key: "version", header: "Version", cell: (r) => (r.version ? `v${r.version}, ${r.status}` : <Muted>Not saved</Muted>) },
          ]}
          empty={
            <EmptyState title="No playbooks yet." action={<LinkButton href="/outreach/playbooks/new">New playbook</LinkButton>}>
              Marketing writes each playbook: the emails, the waits between them and the talking points for calls.
            </EmptyState>
          }
          howToRead={[
            { term: "Playbook", text: "A reusable email sequence with talking points for calls. Emails are written by marketing; the app never writes or sends them on its own." },
            { term: "Emails", text: "How many emails and over how many days, from the latest saved version. Talking points only means it has no emails." },
            { term: "Fits", text: "The saved view of accounts it is written for, or the note on who it fits; a dash means none was given." },
            { term: "Used by", text: "How many campaigns send this playbook." },
            { term: "Version", text: "The latest saved version and whether the playbook is a draft or ready. Not saved means no version yet." },
          ]}
        />
      </Section>
    </>
  );
}

/* ---------------- Resources ---------------- */

function resourceColumns() {
  return [
    {
      key: "name",
      header: "Resource",
      frozen: true as const,
      cell: (r: ResourceRow) => (r.latest ? <ResourceDownload versionId={r.latest.id} label={r.name} /> : <span>{r.name}</span>),
    },
    {
      key: "kind",
      header: "Kind",
      cell: (r: ResourceRow) => {
        const ext = fileKind(r.latest?.fileName);
        return `${RESOURCE_KIND_WORD[r.kind]}${ext ? ` (${ext})` : ""}`;
      },
    },
    {
      key: "version",
      header: "Version",
      cell: (r: ResourceRow) =>
        r.latest ? (
          <Stack gap={1}>
            <span>
              v{r.latest.version}, {formatDay(r.latest.uploadedAt)}
            </span>
            {r.versions.length > 1 ? (
              <Disclosure summary={`${r.versions.length} versions`}>
                <ul style={{ margin: 0, paddingLeft: "var(--s4)" }}>
                  {r.versions.map((v) => (
                    <li key={v.id}>
                      <ResourceDownload versionId={v.id} label={`v${v.version}, ${formatDay(v.uploadedAt)}`} />
                      {v.uploadedBy ? <Small> · {v.uploadedBy}</Small> : null}
                    </li>
                  ))}
                </ul>
              </Disclosure>
            ) : null}
          </Stack>
        ) : (
          <Muted>No file yet</Muted>
        ),
    },
    { key: "used", header: "Used by", cell: (r: ResourceRow) => (r.usedBy === 0 ? "0" : `${r.usedBy} ${r.usedBy === 1 ? "playbook" : "playbooks"}`) },
    { key: "get", header: "Version used", cell: (r: ResourceRow) => CAMPAIGNS_GET_WORD[r.campaignsGet] },
    { key: "upload", header: "", cell: (r: ResourceRow) => <ResourceUpload resource={{ id: r.id, name: r.name }} /> },
  ];
}

const RESOURCE_HOW_TO_READ = [
  { term: "Resource", text: "The resource's name. Click it to download the latest version." },
  { term: "Kind", text: "Report, Battlecard or Case study, with the file type." },
  { term: "Version", text: "The latest version and the day it was uploaded. Earlier versions stay in the history, listed under it when there is more than one." },
  { term: "Used by", text: "How many playbooks attach this resource." },
  { term: "Version used", text: "Always the latest: after a new version is uploaded, campaigns use it from their next email. Not sent to contacts: campaigns do not send it." },
];

export async function ResourcesPanel() {
  const rows = await listResources();
  const studies = rows.filter((r) => r.kind === "case_study");
  const others = rows.filter((r) => r.kind !== "case_study");
  return (
    <>
      <PageHeader title="Outreach" description="Resources: one-pagers, reports and case studies that playbooks attach or link." actions={<ResourceUpload resource={null} />} />
      <OutreachTabs active="/outreach/resources" />
      <Section title="Resources" icon={<Icon name="outreach" size={16} />}>
        <DataTable
          caption="Resources"
          rows={others}
          rowKey={(r) => r.id}
          columns={resourceColumns()}
          empty={<EmptyState title="No resources yet.">Upload a report or a battlecard; playbooks can then attach it.</EmptyState>}
          howToRead={RESOURCE_HOW_TO_READ}
        />
      </Section>
      <Section title="Case studies" icon={<Icon name="outreach" size={16} />}>
        {studies.length === 0 ? (
          <Stack gap={1}>
            <H3>None yet</H3>
            <Muted>A case study needs a customer who agreed to be named. Add one when a reference is confirmed.</Muted>
          </Stack>
        ) : (
          <DataTable caption="Case studies" rows={studies} rowKey={(r) => r.id} columns={resourceColumns()} howToRead={RESOURCE_HOW_TO_READ} />
        )}
      </Section>
    </>
  );
}

/* ---------------- Settings › GDPR sign-off ---------------- */

export async function ComplianceSettingsPanel() {
  const [gdpr, me] = await Promise.all([getGdprSignoff(), getCurrentAppUser()]);
  const isAdmin = me.user?.role === "admin";
  return (
    <Stack gap={4}>
      <Muted>
        No campaign may send to contacts at agencies in the EU or EEA until GDPR legal sign-off is recorded here. Sending itself stays off while lemlist is not connected.
      </Muted>
      {gdpr ? (
        <Summary
          items={[
            ["Status", "Recorded"],
            ["Signed by", gdpr.signedBy],
            ["Signed on", formatDay(gdpr.signedOn)],
            ["Document", /^https?:\/\//.test(gdpr.document) ? <a href={gdpr.document} target="_blank" rel="noreferrer noopener">{gdpr.document}</a> : gdpr.document],
            ["Recorded", formatDay(gdpr.recordedAt)],
          ]}
        />
      ) : (
        <Banner>GDPR legal sign-off for EU and EEA contacts: Not recorded.</Banner>
      )}
      {isAdmin ? (
        <ActionForm action={recordGdprSignoffAction}>
            <Stack gap={3}>
              <H3>{gdpr ? "Record a new sign-off" : "Record GDPR sign-off"}</H3>
              <Field label="Signed by" hint="The lawyer or officer who gave the sign-off.">
                <Input name="signed_by" required maxLength={200} />
              </Field>
              <Field label="Signed on">
                <Input name="signed_on" type="date" required />
              </Field>
              <Field label="Document" hint="A link to the signed document, or where it is kept.">
                <TextArea name="document" required rows={2} maxLength={1000} />
              </Field>
              <div>
                <Button type="submit" variant="primary">
                  Record GDPR sign-off
                </Button>
              </div>
            </Stack>
        </ActionForm>
      ) : (
        <Small>Only an admin can record the GDPR sign-off.</Small>
      )}
    </Stack>
  );
}
