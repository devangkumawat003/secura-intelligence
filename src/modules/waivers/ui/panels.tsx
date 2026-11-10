import "server-only";
import { getWaiversPage } from "../server/queries";
import { WaiversView } from "./waivers-view";

/** `/waivers` (P9d). Render inside <Suspense>. */
export async function WaiversPanel({ searchParams }: { searchParams: Promise<{ filter?: string | string[]; page?: string | string[] }> }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return <WaiversView page={await getWaiversPage({ filter: one(sp.filter), page: one(sp.page) })} />;
}
