import Link from "next/link";
import { Card, Small, Tag, type Tone } from "@/shared/kit";
import { Icon } from "@/shared/shell/icons";
import { contactStatusWord } from "../rules/contacts";
import { groupOrgUnits } from "../rules/org-units";
import type { ContactStatus } from "../rules/vocab";
import s from "./org-chart.module.css";

/** Contact status colours (design.md §0): Champion leads, Decision maker accounts, Drone advocate contacts. */
const STATUS_TONE: Partial<Record<string, Tone>> = { champion: "leads", decision_maker: "accounts", drone_advocate: "contacts" };
const LEGEND: ContactStatus[] = ["champion", "decision_maker", "drone_advocate"];

type OrgPerson = { personId: string; name: string; title: string | null; status: ContactStatus | null };

function Person({ p }: { p: OrgPerson }) {
  const tone = p.status ? STATUS_TONE[p.status] : undefined;
  return (
    <Link href={`/contacts/${p.personId}`} className={s.person} data-tone={tone}>
      <span className={s.name}>{p.name}</span>
      {p.title ? (
        <span title={p.title} className={s.title}>
          <Small>{p.title}</Small>
        </span>
      ) : null}
      <span>{tone ? <Tag tone={tone}>{contactStatusWord(p.status)}</Tag> : <Small>{contactStatusWord(p.status)}</Small>}</span>
    </Link>
  );
}

/**
 * Org chart (board V9_AccContacts): the account on top, its leadership, then one column per unit
 * named in the contacts' own titles (`groupOrgUnits`). Contacts with no unit are only counted;
 * they are in the Contacts table below. Server-friendly; no client code.
 */
export function AccountOrgChart({ accountName, contacts, places }: { accountName: string; contacts: OrgPerson[]; places: string[] }) {
  const chart = groupOrgUnits(contacts, places, accountName);
  return (
    <Card
      title={
        <>
          Org chart <Small>{`${chart.placed} of ${contacts.length} ${contacts.length === 1 ? "contact" : "contacts"}`}</Small>
        </>
      }
      icon={<Icon name="contacts" size={16} />}
    >
      <div className={s.top}>
        <div className={s.rootNode}>{accountName}</div>
        {chart.leadership.length ? (
          <>
            <span className={s.stem} aria-hidden="true" />
            <div className={s.lead}>
              {chart.leadership.map((p) => (
                <Person key={p.personId} p={p} />
              ))}
            </div>
          </>
        ) : null}
        {chart.units.length ? <span className={s.stem} aria-hidden="true" /> : null}
      </div>
      {chart.units.length ? (
        <div className={s.units}>
          {chart.units.map((u) => (
            <section key={`${u.unit.kind}:${u.unit.key}`} className={s.unit} aria-label={u.unit.label}>
              <div className={s.unitHead}>
                <span>{u.unit.label}</span>
                <Small>{u.total}</Small>
              </div>
              {u.contacts.map((p) => (
                <Person key={p.personId} p={p} />
              ))}
              {u.more > 0 ? <Small>{`+${u.more} more`}</Small> : null}
            </section>
          ))}
        </div>
      ) : null}
      <div className={s.legend}>
        {LEGEND.map((st) => (
          <Tag key={st} tone={STATUS_TONE[st]}>
            {contactStatusWord(st)}
          </Tag>
        ))}
        <Small>
          {`Units come from each contact's own title.${chart.unplaced ? ` ${chart.unplaced} ${chart.unplaced === 1 ? "contact" : "contacts"} with no unit in their title ${chart.unplaced === 1 ? "is" : "are"} in the list below.` : ""}`}
        </Small>
      </div>
    </Card>
  );
}
