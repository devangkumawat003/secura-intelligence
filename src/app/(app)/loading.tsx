import { PageSkeleton } from "@/shared/kit";

/** P12: shown while a page's server work runs (each section still streams in its own Suspense). Owner, 19 Nov 2026: the page's frame, not a bare "Loading…". */
export default function AppLoading() {
  return <PageSkeleton rows={8} />;
}
