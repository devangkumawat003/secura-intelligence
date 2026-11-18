"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { V7_SIGNAL_WORDS as W } from "@/shared/ui/words";

// S-local-36: watch an account. Own rows only, through audited RPCs. (The bell and "Mark all as read"
// live in the app shell: src/shared/shell/notifications.tsx.)

type Result = { ok: true; message?: string } | { ok: false; error: string };

const failed = (err: unknown, what: string): Result => {
  unstable_rethrow(err);
  console.error(`admin: ${what} failed`, err);
  return { ok: false, error: `Could not ${what}. Try again.` };
};

const watchSchema = z.object({ accountId: z.uuid(), watch: z.boolean() });

export async function setWatchAction(input: z.input<typeof watchSchema>): Promise<Result> {
  try {
    await requireUser();
    const parsed = watchSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Unknown account." };
    const supabase = await createClient();
    const { error } = parsed.data.watch
      ? await supabase.rpc("watch_account", { p_account_id: parsed.data.accountId })
      : await supabase.rpc("unwatch_account", { p_account_id: parsed.data.accountId });
    if (error) {
      console.error("admin: watch failed", error);
      return { ok: false, error: error.code === "42501" ? "You don't have permission to watch accounts." : error.code === "P0002" ? "The account was not found." : "Could not save. Try again." };
    }
    revalidatePath(`/accounts/${parsed.data.accountId}`);
    return { ok: true, message: parsed.data.watch ? W.watched : W.unwatched };
  } catch (err) {
    return failed(err, "save the watch");
  }
}
