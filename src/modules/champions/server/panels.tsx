import "server-only";
// Server Components: fetch with the queries, hand plain props to the client views.
import { ChampionProfileView } from "../ui/champion-profile-view";
import { ChampionsListView } from "../ui/champions-list-view";
import { PersonChampionsView } from "../ui/person-champions-view";
import { getChampionProfile, getPersonChampions, listChampions, parseChampionListParams } from "./queries";

type SearchParams = Record<string, string | string[] | undefined>;

/**
 * Champion records for one person, plus "Make possible champion" from a proven
 * role fact. The person page gives the section title; render inside <Suspense>.
 */
export async function PersonChampionsPanel({ personId }: { personId: string }) {
  const data = await getPersonChampions(personId);
  if (!data) return null;
  return <PersonChampionsView data={data} />;
}

/** Champion profile: the person's facts, events and communities, each with its source. Render inside <Suspense>. */
export async function ChampionProfilePanel({ personId }: { personId: string }) {
  return <ChampionProfileView groups={await getChampionProfile(personId)} />;
}

/** `/champions`: reads search params, lists one page. Render inside <Suspense>. */
export async function ChampionsListPanel({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = parseChampionListParams(await searchParams);
  const result = await listChampions(params);
  return <ChampionsListView result={result} params={{ ...params, page: result.page }} />;
}
