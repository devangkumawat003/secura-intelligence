import "server-only";
// Server Components of the blocking module: the /blocked page body and the
// To do › Came back section. Blade lives only in the client views.
import { BlockedHeader, BlockedListView } from "../ui/blocked-list-view";
import { CameBackCards } from "../ui/came-back-cards";
import { LoadingBlock } from "@/shared/ui/loading";
import { listBlocks, listCameBack, parseBlockListParams } from "./queries";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** `/blocked` body (header with count, filters, table). Render inside <Suspense>. */
export async function BlockedPagePanel({ searchParams }: { searchParams: SearchParams }) {
  const params = parseBlockListParams(await searchParams);
  const result = await listBlocks(params);
  return (
    <>
      <BlockedHeader total={result.total} />
      <BlockedListView result={result} params={params} />
    </>
  );
}

/** Fallback while the Blocked list loads. */
export function BlockedPageSkeleton() {
  return (
    <>
      <BlockedHeader />
      <LoadingBlock rows={6} />
    </>
  );
}

/** To do › Came back: waiting cards, oldest first. Render inside <Suspense>. */
export async function CameBackSection({ limit }: { limit: number }) {
  const cards = await listCameBack(limit);
  return <CameBackCards cards={cards} />;
}
