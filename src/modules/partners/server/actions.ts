"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import type { ActionResult } from "@/shared/kit";
import { requireUser } from "@/shared/auth/session";
import { plainRpcError } from "@/shared/db-errors";
import { createClient } from "@/shared/supabase/server";
import { PARTNER_WORDS as W } from "@/shared/ui/words";

/** Priority partner on / off (S-local-91): session → Zod → set_partner_priority (accounts.write, audited). */
const schema = z.object({ partnerId: z.uuid(), priority: z.enum(["true", "false"]) });

export async function setPartnerPriorityAction(fd: FormData): Promise<ActionResult> {
  try {
    await requireUser();
    const parsed = schema.safeParse({ partnerId: fd.get("partnerId"), priority: fd.get("priority") });
    if (!parsed.success) return { ok: false, error: "Could not read the partner. Reload the page and try again." };
    const on = parsed.data.priority === "true";
    const supabase = await createClient();
    const { error } = await supabase.rpc("set_partner_priority", { p_partner_id: parsed.data.partnerId, p_priority: on });
    if (error) return { ok: false, error: plainRpcError(error, "Could not change the priority partner list. Try again.") };
    revalidatePath("/partners", "layout");
    revalidatePath("/events", "layout");
    return { ok: true, message: on ? W.priorityAdded : W.priorityRemoved };
  } catch (err) {
    unstable_rethrow(err);
    console.error("partners: set priority failed", err);
    return { ok: false, error: "Could not change the priority partner list. Try again." };
  }
}
