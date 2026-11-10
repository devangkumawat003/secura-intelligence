import "server-only";
import { RegistersView } from "../ui/registers-view";
import { getCoverageGaps, listRegisters } from "./registers";
import { notFound } from "next/navigation";
import { listHiddenPages } from "@/modules/evidence/server";
import { FeedView } from "../ui/feed-view";
import { FeedsView, HiddenPagesView } from "../ui/feeds-view";
import { ResearchCard, RunsView } from "../ui/research-card";
import { AskView } from "../ui/ask-view";
import { firecrawlConfig } from "./firecrawl";
import { aiProviderConfig } from "@/modules/extraction/server";
import { WatchCard } from "../ui/watch-card";
import { getAccountWatch, getFeed, getFeedsPage, listWatches } from "./queries";
import { getAccountResearch, listResearchRuns } from "./research";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** `/research[?show=feeds|watches|hidden]`. Render inside <Suspense>. */
export async function ResearchPanel({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.show) ? sp.show[0] : sp.show;
  const show = raw === "watches" || raw === "hidden" || raw === "runs" || raw === "ask" ? raw : "feeds";
  const v = await getFeedsPage();
  if (show === "ask") {
    const runs = await listResearchRuns({ limit: 20 });
    return (
      <>
        <FeedsView v={v} show={show} watches={[]} />
        <AskView runs={runs} firecrawlOn={firecrawlConfig() !== null} aiOn={aiProviderConfig().config !== null} />
      </>
    );
  }
  if (show === "runs") {
    const runs = await listResearchRuns({ limit: 50 });
    return (
      <>
        <FeedsView v={v} show={show} watches={[]} />
        <RunsView runs={runs} />
      </>
    );
  }
  const watches = show === "watches" ? await listWatches() : [];
  if (show === "hidden") {
    const hidden = await listHiddenPages({ limit: 100 });
    return (
      <>
        <FeedsView v={v} show={show} watches={[]} />
        <HiddenPagesView
          total={hidden.total}
          rows={hidden.rows.map((r) => ({ id: r.id, title: r.title, url: r.url, feedName: r.collected?.feedName ?? null, hint: r.collected?.accountHint?.name ?? null, wordSort: r.collected?.wordSort ?? null, status: r.status, judgeReason: r.collected?.judgeReason ?? null }))}
        />
      </>
    );
  }
  return <FeedsView v={v} show={show} watches={watches} />;
}

/** `/research/feeds/[id]`. Render inside <Suspense>. */
export async function FeedPanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = await getFeed(id);
  if (!v) notFound();
  return <FeedView v={v} />;
}

/** Account page › Watch. Render inside <Suspense>. */
export async function AccountWatchPanel({ accountId }: { accountId: string }) {
  return <WatchCard w={await getAccountWatch(accountId)} />;
}

/** Account page › Research. Render inside <Suspense>. */
export async function AccountResearchPanel({ accountId }: { accountId: string }) {
  return <ResearchCard v={await getAccountResearch(accountId)} />;
}

/** Settings › Registers (S-local-20). Render inside <Suspense>. */
export async function RegistersPanel() {
  const { registers, canManage } = await listRegisters();
  const gaps = await getCoverageGaps(registers.map((r) => r.country ?? "").filter(Boolean));
  return <RegistersView registers={registers} canManage={canManage} gaps={gaps} />;
}
