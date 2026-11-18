import { PageHeader } from "@/shared/kit";
import { LoadingBlock } from "@/shared/ui/loading";

/** Static shell for `/champions` while the list streams in. */
export function ChampionsListSkeleton() {
  return (
    <div aria-busy="true">
      <PageHeader eyebrow="Records, DFR" title="Champions" />
      <LoadingBlock rows={8} />
    </div>
  );
}
