"use server";

import { unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { listUnits, parseAccountListParams } from "./queries";
import type { AccountListRow } from "./types";

/** S-local-19: an expanded row's units, with the list's current filters and sort (from its URL query). */
const inputSchema = z.object({ parentId: z.uuid(), query: z.record(z.string(), z.string()).default({}), all: z.boolean().default(false) });

export type UnitsResult = { ok: true; rows: AccountListRow[] } | { ok: false; message: string };

export async function listUnitsAction(input: z.input<typeof inputSchema>): Promise<UnitsResult> {
  try {
    const parsed = inputSchema.safeParse(input);
    if (!parsed.success) return { ok: false, message: "Unknown account." };
    return { ok: true, rows: await listUnits(parsed.data.parentId, parseAccountListParams(parsed.data.query), parsed.data.all) };
  } catch (err) {
    unstable_rethrow(err);
    console.error("listUnitsAction failed", err);
    return { ok: false, message: "Could not load the units. Try again." };
  }
}
