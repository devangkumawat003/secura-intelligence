"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";

// S-local-36: "Mark all as read" in the bell (mark_notifications_read: own rows only, audited).

type Result = { ok: true } | { ok: false; error: string };
const schema = z.object({ ids: z.array(z.uuid()).max(200).optional() });

export async function markNotificationsReadAction(input: z.input<typeof schema> = {}): Promise<Result> {
  try {
    await requireUser();
    const parsed = schema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Unknown notification." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("mark_notifications_read", parsed.data.ids ? { p_ids: parsed.data.ids } : {});
    if (error) {
      console.error("shell: mark_notifications_read failed", error);
      return { ok: false, error: "Could not mark them as read. Try again." };
    }
    revalidatePath("/", "layout");
    return { ok: true };
  } catch (err) {
    unstable_rethrow(err);
    console.error("shell: mark notifications read failed", err);
    return { ok: false, error: "Could not mark them as read. Try again." };
  }
}
