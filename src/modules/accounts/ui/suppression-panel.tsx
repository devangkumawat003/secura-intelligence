import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { SUPPRESSION_REASONS } from "../rules/suppression";
import { SuppressionCard, type SuppressionRowView } from "./suppression-card";

const row = z.object({
  id: z.uuid(),
  email: z.string().nullable(),
  reason: z.enum(SUPPRESSION_REASONS),
  source: z.string().nullable(),
  verified_at: z.string().nullable(),
  expires_at: z.string().nullable(),
  created_at: z.string(),
});

const formatDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null;

/** Account page › Never email: the agency's suppression rows (active and ended). Render inside <Suspense>. */
export async function SuppressionPanel({ accountId }: { accountId: string }) {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("suppression").select("id, email, reason, source, verified_at, expires_at, created_at").eq("account_id", accountId).order("created_at", { ascending: false }).limit(50);
  if (error) throw new Error(`Could not load suppression: ${error.message}`);
  // Server Component: the clock is read once per request, after the query (not render-pure, and not meant to be).
  const now = new Date().getTime();
  const rows: SuppressionRowView[] = z.array(row).parse(data ?? []).map((r) => ({
    id: r.id,
    email: r.email,
    reason: r.reason,
    source: r.source,
    verifiedOn: formatDate(r.verified_at),
    expiresOn: formatDate(r.expires_at),
    active: r.expires_at === null || new Date(r.expires_at).getTime() > now,
    addedOn: formatDate(r.created_at) ?? "",
  }));
  return <SuppressionCard accountId={accountId} rows={rows} />;
}
