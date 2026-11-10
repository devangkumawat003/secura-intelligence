// Server Component for /researcher: the person's conversations and the open one. Render inside <Suspense>.
import { randomUUID } from "node:crypto";
import { listThreads, loadThreadMessages } from "../server/threads";
import { ResearcherPageView } from "./page-view";

type SearchParams = Record<string, string | string[] | undefined>;

export async function ResearcherPagePanel({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const asked = typeof sp.c === "string" && /^[0-9a-f-]{36}$/i.test(sp.c) ? sp.c : null;
  const threads = await listThreads(40);
  const messages = asked ? await loadThreadMessages(asked) : [];
  return <ResearcherPageView threads={threads} threadId={asked ?? randomUUID()} initialMessages={messages} />;
}
