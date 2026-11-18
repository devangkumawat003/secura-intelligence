import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";

/** The bell's rows (S-local-36): the signed-in person's newest unread notifications (RLS: own rows only). */
export type BellNotification = { id: string; kind: string; ref: string; title: string; createdAt: string };

const row = z.object({ id: z.uuid(), kind: z.string(), ref: z.string(), title: z.string(), created_at: z.string() });

export async function getUnreadNotifications(limit = 10): Promise<{ items: BellNotification[]; unread: number }> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from("notification")
    .select("id, kind, ref, title, created_at", { count: "exact" })
    .eq("user_id", user.id)
    .is("read_at", null)
    .order("created_at", { ascending: false })
    .limit(Math.min(Math.max(1, limit), 50));
  if (error) throw new Error(`Notifications could not be loaded: ${error.message}`);
  const items = z.array(row).parse(data ?? []).map((r) => ({ id: r.id, kind: r.kind, ref: r.ref, title: r.title, createdAt: r.created_at }));
  return { items, unread: count ?? items.length };
}
