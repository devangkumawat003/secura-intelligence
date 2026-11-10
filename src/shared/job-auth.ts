import "server-only";
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { serverEnv } from "./server-env";

/**
 * The check every POST /api/jobs/* route makes (NFR-9): `Authorization:
 * Bearer $JOB_SECRET`, compared in constant time. Returns a response to send
 * back when the call is refused, or null when it may run.
 */
export function refuseJobCall(request: Request): NextResponse | null {
  const secret = serverEnv.JOB_SECRET;
  if (!secret) return NextResponse.json({ error: "JOB_SECRET is not set" }, { status: 503 });
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const want = Buffer.from(`Bearer ${secret}`);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  return null;
}
