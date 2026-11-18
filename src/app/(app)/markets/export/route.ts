import { marketsCsv } from "@/modules/markets/server";

/** Markets › Export: the Countries table as CSV (same filters as the page). */
export async function GET(req: Request) {
  const view = new URL(req.url).searchParams.get("view") ?? "";
  const csv = await marketsCsv(view);
  const day = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="markets-${day}.csv"`,
      "cache-control": "no-store",
    },
  });
}
