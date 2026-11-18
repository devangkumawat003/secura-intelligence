import { accountsCsv } from "@/modules/accounts/server";

/** Accounts › Export CSV: the selected rows (`?ids=`), or the list's own filters. */
export async function GET(req: Request) {
  const params = Object.fromEntries(new URL(req.url).searchParams.entries());
  const csv = await accountsCsv(params);
  const day = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="accounts-${day}.csv"`,
      "cache-control": "no-store",
    },
  });
}
