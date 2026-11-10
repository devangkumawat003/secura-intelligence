import { NextResponse } from "next/server";
import { answerSetJsonSchema } from "@/modules/extraction";
import { createClient } from "@/shared/supabase/server";

/** GET /imports/research/schema — the answer format as JSON Schema (signed-in users). */
export async function GET() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) return NextResponse.json({ error: "sign in first" }, { status: 401 });
  return NextResponse.json(answerSetJsonSchema(), { headers: { "cache-control": "no-store" } });
}
