import { signalsCsv, signalFiltersFrom } from "@/modules/recommendations/server";
import { getScopeCountry } from "@/shared/shell/scope";

/** Signals › Export: the filtered list as CSV (same filters and scope as the page). */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const scope = await getScopeCountry();
  const filters = signalFiltersFrom((n) => (params.get(n) ?? "").trim());
  if (scope) filters.country = "";
  const csv = await signalsCsv(filters, scope);
  const day = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="signals-${day}.csv"`,
      "cache-control": "no-store",
    },
  });
}
