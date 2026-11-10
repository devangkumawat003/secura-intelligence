import "server-only";
// Server Components for the person page: fetch with the queries, hand plain
// props to the client views. Render inside <Suspense>.
import { Suspense, type ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { ChampionProfilePanel, PersonChampionsPanel } from "@/modules/champions/server";
import { IntroducersPanel } from "@/modules/crm/server";
import { PersonEventsPanel } from "@/modules/events/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionCard } from "@/shared/ui/section-card";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { EmailsView } from "../../ui/person/emails-view";
import { PersonFactsView } from "../../ui/person/facts-view";
import { JobsView } from "../../ui/person/jobs-view";
import { PersonBody, PersonMasthead } from "../../ui/person/person-view";
import { getPersonBlock, getPersonCore, getPersonEmails, getPersonFacts, getPersonJobs } from "./queries";

function Section({ title, about, label, children }: { title: string; about: string; label: string; children: ReactNode }) {
  return (
    <SectionCard title={title} about={about}>
      <SectionErrorBoundary label={label}>
        <Suspense fallback={<LoadingBlock rows={4} />}>{children}</Suspense>
      </SectionErrorBoundary>
    </SectionCard>
  );
}

async function EmailsSection({ personId }: { personId: string }) {
  return <EmailsView personId={personId} emails={await getPersonEmails(personId)} />;
}

async function FactsSection({ personId, personName }: { personId: string; personName: string }) {
  return <PersonFactsView facts={await getPersonFacts(personId, personName)} />;
}

async function EventsSection({ personId, personName }: { personId: string; personName: string }) {
  const facts = await getPersonFacts(personId, personName);
  return (
    <PersonEventsPanel
      personId={personId}
      personName={personName}
      proofFacts={facts.map((f) => ({ id: f.id, sentence: f.sentence }))}
    />
  );
}

/** `/people/[id]`: masthead + two columns of section cards (no tabs). Render inside <Suspense>. */
export async function PersonPagePanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lookup = await getPersonCore(id);
  if (lookup.status === "not_found") notFound();
  if (lookup.status === "merged") redirect(`/people/${lookup.winnerId}`);
  const person = lookup.person;
  const [jobs, block] = await Promise.all([getPersonJobs(person.id), getPersonBlock(person.id, person.name)]);

  return (
    <>
      <PersonMasthead person={person} currentJobs={jobs.filter((j) => j.isCurrent)} block={block} />
      <PersonBody
        left={
          <>
            <SectionCard title="Jobs" about="Where they work and have worked, newest first.">
              <JobsView jobs={jobs} />
            </SectionCard>
            <Section title="Work emails" about="Work emails only, with whether each one works." label="work emails">
              <EmailsSection personId={person.id} />
            </Section>
            <Section title="Facts about this person" about="What sources say about them, each with its status." label="facts">
              <FactsSection personId={person.id} personName={person.name} />
            </Section>
          </>
        }
        right={
          <>
            <Section title="Champion records" about="Where they could push for us, and how far they have come." label="champion records">
              <PersonChampionsPanel personId={person.id} />
            </Section>
            <Section title="Champion profile" about="Their proven facts, events and communities, each with its source." label="the champion profile">
              <ChampionProfilePanel personId={person.id} />
            </Section>
            <Section title="Who can introduce them" about="People and customers who already trust Secura and are linked to this person. Suggestions only." label="ways in">
              <IntroducersPanel personId={person.id} />
            </Section>
            <Section title="Events and communities" about="Events they spoke at or attended, and groups they belong to." label="events and communities">
              <EventsSection personId={person.id} personName={person.name} />
            </Section>
          </>
        }
      />
    </>
  );
}
