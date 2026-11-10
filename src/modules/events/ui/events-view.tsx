"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Button,
  Divider,
  Heading,
  Link,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
  Tabs,
  TabList,
  TabItem,
  Text,
  TextArea,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { SectionCard } from "@/shared/ui/section-card";
import { SelectField } from "@/shared/ui/select-field";
import { EVENT_WORDS as W } from "@/shared/ui/words";
import { PRESENCE_ROLES, type PresenceRole } from "../rules/vocab";
import { addEventPresenceAction, addExpectedEditionAction, searchAccountsForEventAction, setEditionDatesAction } from "../server/reach-actions";
import type { CommunityReachRow, EventAttendee, EventEditionView, EventPageView, EventReachRow } from "../server/reach";
import type { EventsActionResult } from "../server/types";

const fmtDay = (iso: string | null) => (iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null);
const statusColor = { expected: "notice", confirmed: "positive", past: "neutral", cancelled: "negative" } as const;

function Count({ n, href }: { n: number; href: string }) {
  return n > 0 ? (
    <AppLink href={href} size="small">
      {String(n)}
    </AppLink>
  ) : (
    <Text size="small" color="surface.text.gray.muted">
      0
    </Text>
  );
}

/** /events: events and communities ranked by who of ours appears there (plain counts). */
export function EventsListView({ tab, events, communities }: { tab: "events" | "communities"; events: EventReachRow[]; communities: CommunityReachRow[] }) {
  const router = useRouter();
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <Tabs value={tab} onChange={(v) => router.push(v === "communities" ? "/events?tab=communities" : "/events")}>
        <TabList>
          <TabItem value="events">{W.tabs.events}</TabItem>
          <TabItem value="communities">{W.tabs.communities}</TabItem>
        </TabList>
      </Tabs>
      {tab === "events" ? (
        events.length === 0 ? (
          <Text color="surface.text.gray.muted">{W.empty}</Text>
        ) : (
          <Box overflowX="auto">
            <Table data={{ nodes: events.map((e) => ({ ...e, id: e.seriesId })) }} rowDensity="compact" gridTemplateColumns="minmax(220px, 2fr) minmax(170px, 1fr) 110px 80px 80px 100px 120px">
              {(rows) => (
                <>
                  <TableHeader>
                    <TableHeaderRow>
                      <TableHeaderCell>{W.columns.event}</TableHeaderCell>
                      <TableHeaderCell>{W.columns.next}</TableHeaderCell>
                      <TableHeaderCell>{`${W.columns.champions} (${W.columns.tier1})`}</TableHeaderCell>
                      <TableHeaderCell>{W.columns.leads}</TableHeaderCell>
                      <TableHeaderCell>{W.columns.customers}</TableHeaderCell>
                      <TableHeaderCell>{W.columns.targetAccounts}</TableHeaderCell>
                      <TableHeaderCell>{W.columns.people}</TableHeaderCell>
                    </TableHeaderRow>
                  </TableHeader>
                  <TableBody>
                    {rows.map((r) => {
                      const href = `/events/${r.seriesId}`;
                      return (
                        <TableRow key={r.id} item={r}>
                          <TableCell>
                            <AppLink href={href} size="small">
                              {r.name}
                            </AppLink>
                          </TableCell>
                          <TableCell>
                            {r.next ? (
                              <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
                                <Text size="small">{r.next.label}</Text>
                                <Badge size="small" color={statusColor[r.next.status as keyof typeof statusColor] ?? "neutral"}>
                                  {W.status[r.next.status as keyof typeof W.status] ?? r.next.status}
                                </Badge>
                              </Box>
                            ) : (
                              <Text size="small" color="surface.text.gray.muted">
                                —
                              </Text>
                            )}
                          </TableCell>
                          <TableCell>
                            <Box display="flex" gap="spacing.1" alignItems="center">
                              <Count n={r.champions} href={href} />
                              <Text size="small" color="surface.text.gray.muted">{`(${r.tier1Champions})`}</Text>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Count n={r.leads} href={href} />
                          </TableCell>
                          <TableCell>
                            <Count n={r.customers} href={href} />
                          </TableCell>
                          <TableCell>
                            <Count n={r.targetAccounts} href={href} />
                          </TableCell>
                          <TableCell>
                            <Count n={r.people} href={href} />
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </>
              )}
            </Table>
          </Box>
        )
      ) : communities.length === 0 ? (
        <Text color="surface.text.gray.muted">{W.emptyCommunities}</Text>
      ) : (
        <Box overflowX="auto">
          <Table data={{ nodes: communities.map((c) => ({ ...c, id: c.communityId })) }} rowDensity="compact" gridTemplateColumns="minmax(220px, 2fr) 110px 80px 80px 100px 100px">
            {(rows) => (
              <>
                <TableHeader>
                  <TableHeaderRow>
                    <TableHeaderCell>{W.columns.community}</TableHeaderCell>
                    <TableHeaderCell>{`${W.columns.champions} (${W.columns.tier1})`}</TableHeaderCell>
                    <TableHeaderCell>{W.columns.leads}</TableHeaderCell>
                    <TableHeaderCell>{W.columns.customers}</TableHeaderCell>
                    <TableHeaderCell>{W.columns.targetAccounts}</TableHeaderCell>
                    <TableHeaderCell>{W.columns.members}</TableHeaderCell>
                  </TableHeaderRow>
                </TableHeader>
                <TableBody>
                  {rows.map((r) => (
                    <TableRow key={r.id} item={r}>
                      <TableCell>
                        {r.url ? (
                          <Link href={r.url} target="_blank" size="small">
                            {r.name}
                          </Link>
                        ) : (
                          <Text size="small">{r.name}</Text>
                        )}
                      </TableCell>
                      <TableCell>{`${r.champions} (${r.tier1Champions})`}</TableCell>
                      <TableCell>{String(r.leads)}</TableCell>
                      <TableCell>{String(r.customers)}</TableCell>
                      <TableCell>{String(r.targetAccounts)}</TableCell>
                      <TableCell>{String(r.people)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </>
            )}
          </Table>
        </Box>
      )}
    </Box>
  );
}

function useEventAction() {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<EventsActionResult | null>(null);
  const router = useRouter();
  const run = (call: () => Promise<EventsActionResult>, onOk?: () => void) => {
    setMessage(null);
    start(async () => {
      const r = await call();
      setMessage(r);
      if (r.ok) {
        onOk?.();
        router.refresh();
      }
    });
  };
  return { run, isPending, message };
}

function Msg({ m }: { m: EventsActionResult | null }) {
  return m ? <Alert color={m.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={m.message} /> : null;
}

function DatesModal({ edition, onClose }: { edition: EventEditionView; onClose: () => void }) {
  const { run, isPending, message } = useEventAction();
  const [start, setStart] = useState(edition.start ?? "");
  const [end, setEnd] = useState(edition.end ?? "");
  const [city, setCity] = useState(edition.city ?? "");
  const [url, setUrl] = useState(edition.url ?? "");
  return (
    <Modal isOpen onDismiss={onClose} accessibilityLabel={W.setDates}>
      <ModalHeader title={`${W.setDates}: ${edition.label}`} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <TextInput label={W.startDate} type="text" placeholder="YYYY-MM-DD" value={start} onChange={({ value }) => setStart(value ?? "")} />
          <TextInput label={W.endDate} type="text" placeholder="YYYY-MM-DD" value={end} onChange={({ value }) => setEnd(value ?? "")} />
          <TextInput label={W.city} value={city} onChange={({ value }) => setCity(value ?? "")} />
          <TextInput label={W.eventWebsite} value={url} onChange={({ value }) => setUrl(value ?? "")} />
          <Msg m={message} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            Cancel
          </Button>
          <Button variant="primary" icon={ACTION_ICONS.save} isLoading={isPending} onClick={() => run(() => setEditionDatesAction({ editionId: edition.id, start, end, city, url }), onClose)}>
            Save
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

function AddAccountModal({ edition, onClose }: { edition: EventEditionView; onClose: () => void }) {
  const { run, isPending, message } = useEventAction();
  const [q, setQ] = useState("");
  const [options, setOptions] = useState<{ id: string; name: string; country: string | null }[]>([]);
  const [accountId, setAccountId] = useState("");
  const [role, setRole] = useState<PresenceRole>("exhibitor");
  const [page, setPage] = useState("");
  const [words, setWords] = useState("");
  return (
    <Modal isOpen onDismiss={onClose} size="medium" accessibilityLabel={W.addAccount}>
      <ModalHeader title={`${W.addAccount}: ${edition.label}`} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <TextInput
            label={W.accountLabel}
            placeholder="Search by name"
            value={q}
            onChange={({ value }) => {
              setQ(value ?? "");
              if ((value ?? "").trim().length >= 2) void searchAccountsForEventAction({ q: value ?? "" }).then(setOptions);
            }}
          />
          {options.length > 0 && (
            <SelectField label="Choose the account" value={accountId} items={options.map((o) => ({ value: o.id, title: `${o.name}${o.country ? ` (${o.country})` : ""}` }))} onChange={setAccountId} />
          )}
          <SelectField label={W.roleLabel} value={role} items={PRESENCE_ROLES.map((r) => ({ value: r, title: W.presenceRoles[r] }))} onChange={(v) => setRole(v as PresenceRole)} />
          <TextInput label={W.pageLabel} helpText={W.pageHelp} value={page} onChange={({ value }) => setPage(value ?? "")} />
          <TextArea label={W.wordsLabel} helpText={W.wordsHelp} value={words} onChange={({ value }) => setWords(value ?? "")} numberOfLines={3} />
          <Msg m={message} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            Cancel
          </Button>
          <Button variant="primary" icon={ACTION_ICONS.add} isLoading={isPending} isDisabled={!accountId} onClick={() => run(() => addEventPresenceAction({ editionId: edition.id, accountId, role, page, words }), onClose)}>
            {W.addAccount}
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

function AttendeeRow({ a }: { a: EventAttendee }) {
  const role = a.via === "person" ? (W.appearanceRoles as Record<string, string>)[a.role] ?? a.role : (W.presenceRoles as Record<string, string>)[a.role] ?? a.role;
  return (
    <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap" paddingY="spacing.2">
      <AppLink href={`/accounts/${a.accountId}`} size="small">
        {a.accountName}
      </AppLink>
      {a.personId && a.personName ? (
        <AppLink href={`/people/${a.personId}`} size="xsmall">
          {W.viaPerson(a.personName, role)}
        </AppLink>
      ) : (
        <Text size="xsmall" color="surface.text.gray.muted">
          {role}
        </Text>
      )}
      {a.isChampion && <Badge size="small" color="positive">{W.champion}</Badge>}
      {a.hasOpenLead && <Badge size="small" color="positive">{W.lead}</Badge>}
      {a.isCustomer && <Badge size="small" color="information">{W.customer}</Badge>}
      {a.tier && <Badge size="small" color="neutral">{`Tier ${a.tier}`}</Badge>}
    </Box>
  );
}

function EditionCard({ e, canEdit }: { e: EventEditionView; canEdit: boolean }) {
  const [modal, setModal] = useState<"dates" | "account" | null>(null);
  const when = e.start ? [fmtDay(e.start), e.end && e.end !== e.start ? fmtDay(e.end) : null].filter(Boolean).join(" – ") : W.noDate;
  return (
    <SectionCard
      title={e.label}
      about={[when, e.city, e.country].filter(Boolean).join(" · ")}
      actions={
        canEdit ? (
          <Box display="flex" gap="spacing.2" flexWrap="wrap">
            <Badge size="small" color={statusColor[e.status]}>
              {W.status[e.status]}
            </Badge>
            {e.status !== "past" && (
              <Button size="xsmall" variant="tertiary" icon={ACTION_ICONS.edit} onClick={() => setModal("dates")}>
                {W.setDates}
              </Button>
            )}
            <Button size="xsmall" variant="tertiary" icon={ACTION_ICONS.add} onClick={() => setModal("account")}>
              {W.addAccount}
            </Button>
          </Box>
        ) : (
          <Badge size="small" color={statusColor[e.status]}>
            {W.status[e.status]}
          </Badge>
        )
      }
    >
      <Text size="small" weight="semibold">{`${W.whoIsThere} · ${e.attendees.length}`}</Text>
      {e.attendees.length === 0 ? (
        <Text size="small" color="surface.text.gray.muted">
          {W.noOneYet}
        </Text>
      ) : (
        e.attendees.map((a, i) => (
          <Box key={`${a.accountId}-${a.personId ?? a.role}-${i}`}>
            {i > 0 && <Divider />}
            <AttendeeRow a={a} />
          </Box>
        ))
      )}
      {modal === "dates" && <DatesModal edition={e} onClose={() => setModal(null)} />}
      {modal === "account" && <AddAccountModal edition={e} onClose={() => setModal(null)} />}
    </SectionCard>
  );
}

/** /events/[id]: one event, its editions and who of ours was or will be there. */
export function EventPage({ view }: { view: EventPageView }) {
  const { run, isPending, message } = useEventAction();
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" gap="spacing.4" flexWrap="wrap">
        <Box>
          <AppLink href="/events" size="small">
            {W.title}
          </AppLink>
          <Heading as="h1" size="large">
            {view.name}
          </Heading>
          {view.website && (
            <Link href={view.website} target="_blank" size="small">
              {view.website}
            </Link>
          )}
        </Box>
        {view.canEdit && (
          <Box display="flex" flexDirection="column" alignItems="flex-end" gap="spacing.2">
            <Button variant="secondary" size="small" icon={ACTION_ICONS.add} isLoading={isPending} onClick={() => run(() => addExpectedEditionAction({ seriesId: view.seriesId }))}>
              {W.addExpected}
            </Button>
            <Text size="xsmall" color="surface.text.gray.muted">
              {W.addExpectedHint}
            </Text>
          </Box>
        )}
      </Box>
      <Msg m={message} />
      <Heading as="h2" size="small">
        {W.editions}
      </Heading>
      {view.editions.map((e) => (
        <EditionCard key={e.id} e={e} canEdit={view.canEdit} />
      ))}
    </Box>
  );
}
