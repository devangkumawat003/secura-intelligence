import type { ReactNode } from "react";
import { Banner, Button, Row, Tabs, TextLink } from "@/shared/kit";
import { segments, variableLabel } from "../rules/playbook";
import s from "./outreach.module.css";

export const OUTREACH_INTRO = "A playbook is a reusable email sequence; a campaign sends one playbook to a list of contacts on a schedule.";

export function OutreachTabs({ active }: { active: "/outreach/campaigns" | "/outreach/playbooks" | "/outreach/resources" }) {
  return (
    <Tabs
      label="Outreach"
      active={active}
      items={[
        { label: "Campaigns", href: "/outreach/campaigns" },
        { label: "Playbooks", href: "/outreach/playbooks" },
        { label: "Resources", href: "/outreach/resources" },
      ]}
    />
  );
}

/** V7_Campaigns banner: lemlist not connected; EU blocked until the GDPR sign-off. */
export function SendingBanner({ gdprRecorded }: { gdprRecorded: boolean }) {
  return (
    <Banner>
      <Row gap={3} justify="between">
        <span>
          lemlist not connected.{" "}
          {gdprRecorded ? "GDPR legal sign-off for EU and EEA contacts is recorded." : "Sending to EU contacts stays blocked until GDPR legal sign-off is recorded."}
        </span>
        <Row gap={2}>
          <Button disabled title="Sending is on hold: lemlist is not connected in this version, so campaigns cannot launch.">
            Connect lemlist
          </Button>
          {gdprRecorded ? null : <TextLink href="/settings/compliance">Record GDPR sign-off</TextLink>}
        </Row>
      </Row>
    </Banner>
  );
}

export function Summary({ items }: { items: Array<[string, ReactNode]> }) {
  return (
    <dl className={s.summary}>
      {items.map(([k, v]) => (
        <div key={k} style={{ display: "contents" }}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Chip({ name }: { name: string }) {
  return <span className={s.chip}>{name}</span>;
}

/** Text with `{{key}}` tokens shown as chips (read-only). */
export function WithChips({ text }: { text: string }) {
  return (
    <>
      {segments(text).map((seg, i) => (seg.kind === "text" ? <span key={i}>{seg.text}</span> : <Chip key={i} name={variableLabel(seg.key)} />))}
    </>
  );
}
