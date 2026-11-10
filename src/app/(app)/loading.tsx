import { LoadingBlock } from "@/shared/ui/loading";

/** P12: shown while a page's server work runs (each section still streams in its own Suspense). */
export default function AppLoading() {
  return <LoadingBlock rows={8} />;
}
