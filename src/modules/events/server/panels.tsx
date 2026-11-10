import "server-only";
import { notFound } from "next/navigation";
import { EventPage, EventsListView } from "../ui/events-view";
import { PersonEventsView } from "../ui/person-events-view";
import { getEventPage, listCommunityReach, listEventReach } from "./reach";
import { getPersonAppearances, getPersonMemberships } from "./queries";
import type { ProofFactOption } from "./types";

/**
 * A person's events and communities with add forms. Render inside <Suspense>.
 * `proofFacts` are the person's live facts (the caller reads them from claims),
 * offered as optional proof.
 */
export async function PersonEventsPanel({
  personId,
  personName,
  proofFacts,
}: {
  personId: string;
  personName: string;
  proofFacts: ProofFactOption[];
}) {
  const [appearances, memberships] = await Promise.all([getPersonAppearances(personId), getPersonMemberships(personId)]);
  return (
    <PersonEventsView
      personId={personId}
      personName={personName}
      appearances={appearances}
      memberships={memberships}
      proofFacts={proofFacts}
    />
  );
}

/** /events (P9e): events or communities ranked by who of ours appears there. Render inside <Suspense>. */
export async function EventsPanel({ searchParams }: { searchParams: Promise<{ tab?: string | string[] }> }) {
  const sp = await searchParams;
  const tab = (Array.isArray(sp.tab) ? sp.tab[0] : sp.tab) === "communities" ? "communities" : "events";
  const [events, communities] = await Promise.all([tab === "events" ? listEventReach() : Promise.resolve([]), tab === "communities" ? listCommunityReach() : Promise.resolve([])]);
  return <EventsListView tab={tab} events={events} communities={communities} />;
}

/** /events/[id] (P9e). Render inside <Suspense>. */
export async function EventPagePanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const view = await getEventPage(id);
  if (!view) notFound();
  return <EventPage view={view} />;
}
