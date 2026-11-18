"use server";

import { cookies } from "next/headers";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { SCOPE_COOKIE } from "./scope";

const schema = z.union([z.literal(""), z.string().regex(/^[A-Z]{2}$/)]);

/** Set the Scope menu country ("" = All countries). A per-user convenience cookie. */
export async function setScopeCountry(country: string): Promise<{ ok: true } | { ok: false; error: string }> {
  await requireUser();
  const parsed = schema.safeParse(country.toUpperCase());
  if (!parsed.success) return { ok: false, error: "Unknown country." };
  const store = await cookies();
  if (parsed.data === "") store.delete(SCOPE_COOKIE);
  else store.set(SCOPE_COOKIE, parsed.data, { path: "/", sameSite: "lax", httpOnly: true, maxAge: 60 * 60 * 24 * 365 });
  return { ok: true };
}
