// Server Component: read search params, list one page of the signal queue.
import { listSignals, parseSignalParams } from "../../server/read/signals";
import { SignalsView } from "./signals-view";

type SearchParams = Record<string, string | string[] | undefined>;

/** Every fact to check ("Show all" from To do). Render inside <Suspense>. `basePath` = the route it is shown on. */
export async function SignalsPanel({ searchParams, basePath }: { searchParams: Promise<SearchParams>; basePath?: string }) {
  const params = parseSignalParams(await searchParams);
  const result = await listSignals(params);
  return <SignalsView result={result} params={{ ...params, page: result.page }} basePath={basePath} />;
}
