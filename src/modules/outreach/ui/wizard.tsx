import Link from "next/link";
import { notFound, unstable_rethrow } from "next/navigation";
import type { ReactNode } from "react";
import { DockAtAccountCell, getDockSummaries } from "@/modules/accounts/server";
import { listSavedViews } from "@/modules/admin/server";
import { personalFieldsOn, WriteNowButton } from "@/modules/extraction/server";
import {
  AiText,
  Banner,
  Breadcrumb,
  Button,
  DataTable,
  EmptyState,
  Field,
  H3,
  Input,
  LinkButton,
  listParams,
  Muted,
  Pager,
  PageHeader,
  RecordLayout,
  Section,
  Select,
  Small,
  Stack,
  Stepper,
} from "@/shared/kit";
import { Icon } from "@/shared/shell/icons";
import { V7_ACCOUNT_WORDS as ACCOUNT_WORDS } from "@/shared/ui/words";
import { beforeLaunchChecks, canLaunch } from "../rules/before-launch";
import { euEeaWord } from "../rules/eu-eea";
import { summaryText } from "../rules/playbook";
import { DAYS, DEFAULT_SCHEDULE, scheduleText } from "../rules/schedule";
import { SENDING_WORD } from "../rules/sending-state";
import { WIZARD_STEPS } from "../rules/vocab";
import { saveAudienceAction, saveDraftAction, savePlaybookChoiceAction, saveScheduleAction } from "../server/actions";
import {
  audienceAccountCount,
  audienceContacts,
  audienceRef,
  campaignContactLines,
  campaignContacts,
  getCampaign,
  getGdprSignoff,
  listPlaybooks,
  listSenders,
  messagingPlaybookFor,
} from "../server/queries";
import type { AudienceContacts, AudienceRef, CampaignContactLines, CampaignDetail, ContactRow } from "../server/types";
import { AudienceRadios, type AudienceOption } from "./audience-radios";
import { Summary } from "./common";
import { PersonalLinesActions } from "./personal-lines";
import s from "./outreach.module.css";

type SP = Record<string, string | string[] | undefined>;
const FORM = "wizard-step";
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const countryName = (cc: string) => {
  try {
    return regionNames.of(cc) ?? cc;
  } catch {
    return cc;
  }
};
const plural = (n: number, one: string, many: string) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;

const DESCRIPTIONS = [
  "Step 1 of 4: pick who receives it. Audiences are saved views on Accounts, so they stay current.",
  "Step 2 of 4: pick the playbook. The campaign never edits the emails; the playbook owns them.",
  "Step 3 of 4: when it sends and from whom.",
  "Step 4 of 4: check and launch. Launch stays off until every check passes.",
] as const;

function stepHref(step: number, campaignId: string | null) {
  return campaignId ? `/outreach/campaigns/new/${step}?campaign=${campaignId}` : undefined;
}

function contactsLine(c: AudienceContacts) {
  return `${c.total.toLocaleString("en-GB")} named, ${c.withEmail.toLocaleString("en-GB")} with a verified email`;
}

function CampaignSummary({ audience, accounts, contacts, campaign, step }: { audience: AudienceRef; accounts: number | null; contacts: AudienceContacts | null; campaign: CampaignDetail | null; step: number }) {
  const items: Array<[string, ReactNode]> = [
    ["Audience", audience?.name ?? <Muted>Not picked yet</Muted>],
    ["Accounts", accounts === null ? "—" : accounts.toLocaleString("en-GB")],
    ["Contacts", contacts ? contactsLine(contacts) : "—"],
  ];
  if (step === 2 && contacts) {
    const skipped = contacts.byState.needs_email + contacts.byState.opted_out;
    items.push(["Skipped", skipped === 0 ? "0" : `${skipped} · ${contacts.byState.needs_email > 0 ? "needs an email" : "opted out"}`]);
  }
  if (step !== 2) {
    items.push(["Playbook", campaign?.playbook ? `${campaign.playbook.name}${campaign.playbook.version ? `, v${campaign.playbook.version}` : ""}` : <Muted>Not picked yet</Muted>]);
  }
  if (step === 4) items.push(["Schedule", campaign?.schedule ? scheduleText(campaign.schedule) : <Muted>Not set yet</Muted>]);
  if (step === 4) items.push(["Sender", campaign?.sender ?? <Muted>Not set yet</Muted>]);
  return (
    <Section>
      <H3>Campaign summary</H3>
      <Summary items={items} />
    </Section>
  );
}

async function ContactsTable({ contacts, path, sp }: { contacts: AudienceContacts; path: string; sp: SP }) {
  const lp = listParams(path, sp);
  const page = Math.max(1, Number.parseInt(lp.get("cpage") || "1", 10) || 1);
  const rows = contacts.contacts.slice((page - 1) * 50, page * 50);
  const docks = await getDockSummaries(rows.map((r) => r.accountId));
  return (
    <DataTable<ContactRow>
      caption="Contacts in this audience"
      rows={rows}
      rowKey={(r) => `${r.personId}:${r.accountId}`}
      columns={[
        { key: "name", header: "Contact", frozen: true, cell: (r) => <Link href={`/people/${r.personId}`}>{r.name}</Link> },
        { key: "account", header: "Account", cell: (r) => <Link href={`/accounts/${r.accountId}`}>{r.accountName}</Link> },
        { key: "dock", header: ACCOUNT_WORDS.columns.dock, cell: (r) => <DockAtAccountCell dock={docks.get(r.accountId)} /> },
        { key: "sending", header: "Sending", cell: (r) => (r.state === "ready" ? <span className={s.ok}>Ready</span> : SENDING_WORD[r.state]) },
      ]}
      empty={<EmptyState title="Nobody named at these accounts yet.">Find a champion on an account&apos;s Contacts tab; named people appear here.</EmptyState>}
      howToRead={[
        { term: "Contact", text: "A person with a current job at one of the audience's accounts, 50 to a page." },
        { term: "Account", text: "The agency the contact works at." },
        { term: ACCOUNT_WORDS.columns.dock, text: "The dock models at that account and how many docks; “4+” means at least 4." },
        { term: "Sending", text: "Ready, or why the contact would be left out, checked in this order: opted out, no valid work email, then an EU or EEA contact before GDPR sign-off is recorded." },
      ]}
      foot={
        <>
          <span>
            {plural(contacts.total, "contact", "contacts")} named across{" "}
            {contacts.capped ? `the first 500 of ${plural(contacts.accounts, "account", "accounts")}` : plural(contacts.accounts, "account", "accounts")}
          </span>
          {contacts.total > 50 ? <Pager page={page} pageSize={50} total={contacts.total} hrefFor={(p) => lp.href({ cpage: p })} /> : null}
        </>
      }
    />
  );
}

/**
 * V7-10: each saved contact's Opening line and Why now. AI drafts show the AI mark and wait for a person;
 * an approved pair is plain text. A contact is Ready only once its lines are approved.
 */
async function PersonalLinesSection({ campaignId, editable }: { campaignId: string; editable: boolean }) {
  const [rows, aiOn] = await Promise.all([campaignContactLines(campaignId), personalFieldsOn()]);
  const shown = rows.slice(0, 200);
  const docks = await getDockSummaries(shown.map((r) => r.accountId));
  const line = (r: CampaignContactLines, text: string | null) =>
    r.personalStatus === "approved" ? (text ? <span>{text}</span> : <Muted>—</Muted>) : <AiText as="span" text={aiOn ? text : null} />;
  const waiting = rows.filter((r) => r.personalStatus !== "approved").length;
  return (
    <Section title="Contacts" icon={<Icon name="contacts" size={16} />} description={waiting ? `${plural(waiting, "contact needs", "contacts need")} approval of the Opening line and Trigger event.` : undefined}>
      <DataTable<CampaignContactLines>
        caption="Contacts"
        rows={shown}
        rowKey={(r) => r.id}
        columns={[
          { key: "name", header: "Contact", frozen: true, cell: (r) => <Link href={`/contacts/${r.personId}`}>{r.name}</Link> },
          { key: "account", header: "Account", cell: (r) => <Link href={`/accounts/${r.accountId}`}>{r.accountName}</Link> },
          { key: "dock", header: ACCOUNT_WORDS.columns.dock, cell: (r) => <DockAtAccountCell dock={docks.get(r.accountId)} /> },
          { key: "opening", header: "Opening line", cell: (r) => line(r, r.openingLine) },
          { key: "why", header: "Trigger event", cell: (r) => line(r, r.whyNow) },
          { key: "sending", header: "Sending", cell: (r) => (r.state === "ready" ? <span className={s.ok}>Ready</span> : SENDING_WORD[r.state]) },
          {
            key: "actions",
            header: <span style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Actions</span>,
            cell: (r) =>
              editable ? (
                <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--s2)", alignItems: "center" }}>
                  {aiOn && r.personalStatus !== "approved" ? <WriteNowButton step="personal_fields" itemKey={r.id} /> : null}
                  <PersonalLinesActions id={r.id} name={r.name} openingLine={r.openingLine} whyNow={r.whyNow} status={r.personalStatus} />
                </div>
              ) : null,
          },
        ]}
        empty={<EmptyState title="Nobody saved on this campaign yet.">Pick the audience in step 1; its named contacts are saved here.</EmptyState>}
        howToRead={[
          { term: "Contact", text: "A contact saved on this campaign; the first 200 are shown." },
          { term: "Account", text: "The agency the contact works at." },
          { term: ACCOUNT_WORDS.columns.dock, text: "The dock models at that account and how many docks; “4+” means at least 4." },
          { term: "Opening line", text: "The first line of the email for this contact. An AI draft shows the AI mark and waits for a person; approved lines are plain text." },
          { term: "Trigger event", text: "The event that makes this a good time to write to the contact, with the same rules as the Opening line." },
          { term: "Sending", text: "Ready, or why not yet: opted out, no valid work email, an EU or EEA contact before GDPR sign-off, or lines still pending approval." },
          { term: "Actions", text: "Approve, edit or reject the two lines, or have the AI write them now. Only while the campaign is a draft or ready." },
        ]}
      />
    </Section>
  );
}

export async function CampaignWizardPanel({ step, searchParams }: { step: number; searchParams: SP }) {
  if (![1, 2, 3, 4].includes(step)) notFound();
  const campaignId = first(searchParams.campaign) || null;
  const campaign = campaignId ? await getCampaign(campaignId) : null;
  if (campaignId && !campaign) notFound();
  if (step > 1 && !campaign) {
    return (
      <>
        <PageHeader title="New campaign" description={DESCRIPTIONS[0]} />
        <EmptyState title="Pick the audience first." action={<LinkButton href="/outreach/campaigns/new/1">Go to step 1</LinkButton>} />
      </>
    );
  }
  const editable = !campaign || campaign.status === "draft" || campaign.status === "ready";
  const error = first(searchParams.error);
  const path = `/outreach/campaigns/new/${step}`;

  let main: ReactNode;
  let next: ReactNode;
  let audience: AudienceRef = campaign?.audience ?? null;
  let contacts: AudienceContacts | null = null;

  if (step === 1) {
    const views = await listSavedViews("accounts");
    const qView = first(searchParams.view);
    const qAccount = first(searchParams.account);
    if (qView || qAccount) audience = await audienceRef(qView || null, qView ? null : qAccount || null);
    if (!audience && views[0]) audience = { kind: "view", id: views[0].id, name: views[0].name, archived: false };
    const counts = await Promise.all(views.map((v) => audienceAccountCount({ kind: "view", id: v.id, name: v.name, archived: false }).catch(() => null)));
    const options: AudienceOption[] = views.map((v, i) => ({ value: `view:${v.id}`, label: v.name, note: counts[i] === null || counts[i] === undefined ? "Saved view" : plural(counts[i] ?? 0, "account", "accounts") }));
    if (audience?.kind === "account") options.unshift({ value: `account:${audience.id}`, label: audience.name, note: "1 account" });
    if (audience?.kind === "view" && !options.some((o) => o.value === `view:${audience?.id}`)) options.unshift({ value: `view:${audience.id}`, label: audience.name, note: "Saved view" });
    contacts = audience ? await audienceContacts(audience) : null;
    const selected = audience ? `${audience.kind}:${audience.id}` : null;
    main = (
      <>
        <form id={FORM} action={saveAudienceAction}>
          {campaign ? <input type="hidden" name="campaign" value={campaign.id} /> : null}
          <Section title="Audience">
            {options.length === 0 ? (
              <EmptyState title="No saved views yet." action={<LinkButton href="/accounts">Open Accounts</LinkButton>}>
                Filter the Accounts list, then use Saved views › Save view. Each saved view can be picked here as an audience.
              </EmptyState>
            ) : (
              <Stack gap={3}>
                <AudienceRadios options={options} selected={selected} />
                <Field label="Campaign" hint="The name in the campaign list. Leave it empty to use the audience name.">
                  <Input name="name" defaultValue={campaign?.name ?? ""} maxLength={200} placeholder={audience?.name ?? ""} />
                </Field>
              </Stack>
            )}
          </Section>
        </form>
        {contacts ? (
          <Section title="Contacts in this audience" icon={<Icon name="contacts" size={16} />}>
            <ContactsTable contacts={contacts} path={path} sp={searchParams} />
          </Section>
        ) : null}
      </>
    );
    next = options.length ? (
      <Button type="submit" form={FORM} variant="primary" disabled={!editable}>
        Next: Playbook
      </Button>
    ) : null;
  } else {
    // Steps 2–4 read the contacts saved on the campaign.
    const c = campaign as CampaignDetail;
    const accounts = await audienceAccountCount(c.audience).catch(() => null);
    contacts = await campaignContacts(c.id, accounts ?? 0);
    if (step === 2) {
      const [playbooks, matrixPick] = await Promise.all([listPlaybooks(), messagingPlaybookFor(c.audience).catch((err: unknown) => {
        unstable_rethrow(err);
        return null;
      })]);
      const viewId = c.audience?.kind === "view" ? c.audience.id : null;
      // Recommended: the playbook whose Fits view is the audience, or the Messaging matrix cell confirmed for its country + segment.
      const recommended = (p: { id: string; fitsViewId: string | null }) => (!!viewId && p.fitsViewId === viewId) || p.id === matrixPick;
      const sorted = [...playbooks].sort((a, b) => Number(recommended(b)) - Number(recommended(a)));
      main = (
        <form id={FORM} action={savePlaybookChoiceAction}>
          <input type="hidden" name="campaign" value={c.id} />
          <Section title="Playbook">
            {sorted.length === 0 ? (
              <EmptyState title="No playbooks yet." action={<LinkButton href="/outreach/playbooks/new">New playbook</LinkButton>}>
                Marketing writes the playbook first; then pick it here.
              </EmptyState>
            ) : (
              <div role="radiogroup" aria-label="Playbook" style={{ display: "grid", gap: "var(--s2)" }}>
                {sorted.map((p, i) => (
                  <label key={p.id} className={s.radioCard}>
                    <input type="radio" name="playbook" value={p.id} required defaultChecked={c.playbook ? c.playbook.id === p.id : i === 0} />
                    <span style={{ display: "grid", gap: 2, flex: 1, minWidth: 0 }}>
                      <b>{p.name}</b>
                      {recommended(p) ? <Small>Recommended for this audience</Small> : null}
                      <Small>
                        {summaryText(p.steps)}
                        {p.version ? ` · v${p.version}` : ""}
                      </Small>
                    </span>
                    <Link href={`/outreach/playbooks/${p.id}`}>Preview</Link>
                  </label>
                ))}
              </div>
            )}
          </Section>
        </form>
      );
      next = sorted.length ? (
        <Button type="submit" form={FORM} variant="primary" disabled={!editable}>
          Next: Schedule
        </Button>
      ) : null;
    } else if (step === 3) {
      const sched = c.schedule ?? DEFAULT_SCHEDULE;
      const senders = await listSenders();
      const hours = Array.from({ length: 25 }, (_, h) => ({ value: String(h), label: `${String(h).padStart(2, "0")}:00` }));
      main = (
        <form id={FORM} action={saveScheduleAction}>
          <input type="hidden" name="campaign" value={c.id} />
          <Section title="Schedule">
            <Stack gap={4}>
              <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className={s.summary} style={{ display: "block", marginBottom: "var(--s2)" }}>
                  <Small>Sending days</Small>
                </legend>
                <div className={s.days}>
                  {DAYS.map((d) => (
                    <label key={d.key} style={{ display: "inline-flex", alignItems: "center", gap: "var(--s2)", minHeight: 44 }}>
                      <input type="checkbox" name="days" value={d.key} defaultChecked={sched.days.includes(d.key)} style={{ width: 16, height: 16 }} />
                      {d.label}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--s3)", alignItems: "end" }}>
                <Field label="Sending hours">
                  <Select name="start_hour" options={hours.slice(0, 24)} defaultValue={String(sched.start_hour)} aria-label="From" />
                </Field>
                <span style={{ minHeight: 44, display: "inline-flex", alignItems: "center" }}>to</span>
                <Field label="Until">
                  <Select name="end_hour" options={hours.slice(1)} defaultValue={String(sched.end_hour)} />
                </Field>
                <Small>in each contact&apos;s own time zone</Small>
              </div>
              <Field label="Sender">
                <Select name="sender" placeholder="Choose a sender" options={senders.map((e) => ({ value: e, label: e }))} defaultValue={c.sender ?? ""} />
              </Field>
              <Field label="Start" hint="Leave empty to start when launched.">
                <Input name="start_date" type="date" defaultValue={sched.start_date ?? ""} />
              </Field>
              <div>
                <Small>Stop when</Small>
                <div>A contact replies, books a meeting or opts out</div>
              </div>
              <Muted>Sending days and hours are passed to lemlist, which does the sending.</Muted>
            </Stack>
          </Section>
        </form>
      );
      next = (
        <Button type="submit" form={FORM} variant="primary" disabled={!editable}>
          Next: Review and launch
        </Button>
      );
    } else {
      const gdpr = await getGdprSignoff();
      const checks = beforeLaunchChecks({
        playbookSaved: !!c.playbook?.version,
        audiencePicked: !!c.audience,
        contacts: contacts.total,
        contactsWithEmail: contacts.withEmail,
        euContacts: contacts.euContacts,
        gdprSignedOff: !!gdpr,
      });
      // Always false in this build: lemlist is never connected (owner decision 1).
      const launchable = canLaunch(checks);
      const eu = contacts.euCountries;
      main = (
        <>
        <Section title="Before launch" icon={<Icon name="outreach" size={16} />}>
          <form id={FORM} action={saveDraftAction}>
            <input type="hidden" name="campaign" value={c.id} />
          </form>
          <DataTable
            caption="Before launch"
            rows={checks}
            rowKey={(r) => r.key}
            columns={[
              { key: "check", header: "Check", frozen: true, cell: (r) => r.label },
              { key: "status", header: "Status", cell: (r) => <span className={r.passed ? s.ok : s.bad}>{r.status}</span> },
            ]}
            howToRead={[
              { term: "Check", text: "What must be true before this campaign can launch." },
              { term: "Status", text: "Where each check stands; Launch stays off until every check passes. The email check passes with at least one contact who has a verified work email, and GDPR sign-off is not needed when no contact is in the EU or EEA." },
            ]}
          />
          {eu.length > 0 && !gdpr ? (
            <Muted>
              {eu.length === 1
                ? `${countryName(eu[0] ?? "")} is in the ${euEeaWord(eu[0] ?? "")}, so GDPR applies to these contacts.`
                : `${eu.map(countryName).join(", ")} are in the EU or EEA, so GDPR applies to these contacts.`}
            </Muted>
          ) : null}
        </Section>
        <PersonalLinesSection campaignId={c.id} editable={editable} />
        </>
      );
      next = (
        <>
          <Button type="submit" form={FORM} disabled={!editable}>
            Save as draft
          </Button>
          <Button variant="primary" disabled={!launchable} title="Launch stays off until every check passes.">
            Launch
          </Button>
        </>
      );
    }
  }

  const accounts = step === 1 ? (contacts?.accounts ?? (audience ? await audienceAccountCount(audience).catch(() => null) : null)) : await audienceAccountCount(campaign?.audience ?? null).catch(() => null);
  const cid = campaign?.id ?? null;
  return (
    <>
      <Breadcrumb items={[{ label: "Outreach", href: "/outreach/campaigns" }, { label: campaign ? campaign.name : "New campaign" }]} />
      <PageHeader title={campaign ? campaign.name : "New campaign"} description={DESCRIPTIONS[step - 1]} actions={next} />
      {error ? <Banner>{error}</Banner> : null}
      {!editable ? <Banner>This campaign is {campaign?.status} and can no longer be changed.</Banner> : null}
      <Stepper steps={WIZARD_STEPS.map((label, i) => ({ label, href: stepHref(i + 1, cid) }))} current={step} />
      <RecordLayout main={main} rail={<CampaignSummary audience={audience} accounts={accounts} contacts={contacts} campaign={campaign} step={step} />} />
    </>
  );
}
