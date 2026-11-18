import { NextResponse } from "next/server";
import { marketReportFileUrl } from "@/modules/markets/server";

/** Opens a Ready report file from the private market-reports bucket (short-lived signed link). */
export async function GET(_req: Request, ctx: RouteContext<"/markets/reports/[id]">) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new NextResponse("Not found", { status: 404 });
  const url = await marketReportFileUrl(id);
  if (!url) return new NextResponse("This report has no file yet.", { status: 404 });
  return NextResponse.redirect(url);
}
