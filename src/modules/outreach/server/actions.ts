"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { stepsSchema, variablesUsed } from "../rules/playbook";
import { DAYS, scheduleSchema } from "../rules/schedule";
import { CAMPAIGNS_GET, PLAYBOOK_STATUSES, RESOURCE_KINDS, RESOURCE_MAX_BYTES } from "../rules/vocab";
import { audienceContacts, audienceRef } from "./queries";
import type { OutreachActionResult } from "./types";

// Server Actions for Outreach (S-local-39). Every write goes through an audited RPC.
// Nothing here sends: Launch is blocked (lemlist not connected, owner decision 1).

const BUCKET = "resources";

type DbError = { code?: string | null; message?: string | null; hint?: string | null };
function plain(e: DbError, fallback: string): string {
  if (e.code === "42501") return "You don't have permission to do this.";
  if (e.hint === "launch_blocked") return "Launch is blocked: lemlist is not connected.";
  if (e.hint === "not_editable") return "This campaign can no longer be changed.";
  if (e.hint === "steps") return "Each step must be an email or a wait of at least 1 day.";
  if (e.code === "P0002") return "It was not found. Reload the page.";
  if (e.code === "23514") return "Check the fields.";
  return fallback;
}

const wizard = (step: number, campaignId: string | null, extra: Record<string, string> = {}) => {
  const qs = new URLSearchParams({ ...(campaignId ? { campaign: campaignId } : {}), ...extra }).toString();
  return `/outreach/campaigns/new/${step}${qs ? `?${qs}` : ""}`;
};
const str = (fd: FormData, k: string) => {
  const v = fd.get(k);
  return typeof v === "string" ? v.trim() : "";
};
const uuidOrNull = (v: string) => (z.uuid().safeParse(v).success ? v : null);

/* ---------------- wizard step 1: audience ---------------- */

export async function saveAudienceAction(fd: FormData): Promise<void> {
  await requireUser();
  const campaignId = uuidOrNull(str(fd, "campaign"));
  // Radio value "view:<id>" or "account:<id>".
  const [kind, picked] = str(fd, "audience").split(":");
  const viewId = kind === "view" ? uuidOrNull(picked ?? "") : null;
  const accountId = kind === "account" ? uuidOrNull(picked ?? "") : null;
  const back = (error: string) =>
    redirect(wizard(1, campaignId, { ...(viewId ? { view: viewId } : {}), ...(accountId ? { account: accountId } : {}), error }));
  if (!viewId && !accountId) back("Pick an audience.");
  const audience = await audienceRef(viewId, accountId);
  if (!audience) back("That audience was not found.");
  const name = str(fd, "name") || audience?.name || "Campaign";
  const supabase = await createClient();
  let id = campaignId;
  if (!id) {
    const { data, error } = await supabase.rpc("create_campaign", { p_name: name, p_audience_view_id: viewId as string, p_audience_account_id: accountId as string });
    if (error || !data) return back(plain(error ?? {}, "Could not create the campaign."));
    id = data;
  } else {
    const { error } = await supabase.rpc("set_campaign_audience", { p_campaign_id: id, p_name: name, p_audience_view_id: viewId as string, p_audience_account_id: accountId as string });
    if (error) return back(plain(error, "Could not save the audience."));
  }
  const contacts = await audienceContacts(audience);
  const { error } = await supabase.rpc("set_campaign_contacts", {
    p_campaign_id: id,
    p_contacts: contacts.contacts.map((c) => ({ person_id: c.personId, account_id: c.accountId })),
  });
  if (error) {
    console.error("outreach: set_campaign_contacts failed", error);
    return back(plain(error, "Could not save the contacts."));
  }
  revalidatePath("/outreach", "layout");
  redirect(wizard(2, id));
}

/* ---------------- wizard step 2: playbook ---------------- */

export async function savePlaybookChoiceAction(fd: FormData): Promise<void> {
  await requireUser();
  const campaignId = uuidOrNull(str(fd, "campaign"));
  if (!campaignId) redirect(wizard(1, null));
  const playbookId = uuidOrNull(str(fd, "playbook"));
  if (!playbookId) redirect(wizard(2, campaignId, { error: "Pick a playbook." }));
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_campaign_playbook", { p_campaign_id: campaignId as string, p_playbook_id: playbookId as string, p_mode: "latest" });
  if (error) redirect(wizard(2, campaignId, { error: plain(error, "Could not save the playbook.") }));
  revalidatePath("/outreach", "layout");
  redirect(wizard(3, campaignId));
}

/* ---------------- wizard step 3: schedule ---------------- */

export async function saveScheduleAction(fd: FormData): Promise<void> {
  await requireUser();
  const campaignId = uuidOrNull(str(fd, "campaign"));
  if (!campaignId) redirect(wizard(1, null));
  const days = DAYS.map((d) => d.key).filter((k) => fd.getAll("days").includes(k));
  const parsed = scheduleSchema.safeParse({
    days,
    start_hour: Number(str(fd, "start_hour")),
    end_hour: Number(str(fd, "end_hour")),
    timezone: "contact",
    start_date: str(fd, "start_date") || null,
  });
  if (!parsed.success) {
    const msg = days.length === 0 ? "Pick at least one sending day." : (parsed.error.issues[0]?.message ?? "Check the schedule.");
    redirect(wizard(3, campaignId, { error: msg }));
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_campaign_schedule", { p_campaign_id: campaignId as string, p_schedule: parsed.data, p_sender: str(fd, "sender") });
  if (error) redirect(wizard(3, campaignId, { error: plain(error, "Could not save the schedule.") }));
  revalidatePath("/outreach", "layout");
  redirect(wizard(4, campaignId));
}

/* ---------------- wizard step 4: save as draft ---------------- */

export async function saveDraftAction(fd: FormData): Promise<void> {
  await requireUser();
  const campaignId = uuidOrNull(str(fd, "campaign"));
  if (!campaignId) redirect("/outreach/campaigns");
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_campaign_status", { p_campaign_id: campaignId as string, p_status: "draft" });
  if (error) redirect(wizard(4, campaignId, { error: plain(error, "Could not save the draft.") }));
  revalidatePath("/outreach", "layout");
  redirect("/outreach/campaigns");
}

/* ---------------- playbooks ---------------- */

const playbookInput = z.object({
  playbookId: z.uuid().nullable(),
  name: z.string().trim().min(1, "Give the playbook a name.").max(200),
  fits: z.string().trim().max(300).default(""),
  fitsViewId: z.uuid().nullable(),
  status: z.enum(PLAYBOOK_STATUSES),
  steps: stepsSchema,
  talkingPoints: z.string().max(20_000).default(""),
});

/** Every save is a new version. Returns the playbook id and version. */
export async function savePlaybookVersionAction(
  input: z.input<typeof playbookInput>,
): Promise<OutreachActionResult & { playbookId?: string; version?: number }> {
  try {
    await requireUser();
    const parsed = playbookInput.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the playbook." };
    const p = parsed.data;
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("save_playbook_version", {
      p_playbook_id: p.playbookId as string,
      p_name: p.name,
      p_fits: p.fits,
      p_fits_view_id: p.fitsViewId as string,
      p_status: p.status,
      p_steps: p.steps,
      p_variables: variablesUsed(p.steps),
      p_talking_points: p.talkingPoints,
    });
    if (error) {
      console.error("outreach: save_playbook_version failed", error);
      return { ok: false, error: plain(error, "Could not save the playbook.") };
    }
    const r = z.object({ playbook_id: z.uuid(), version: z.number().int() }).parse(data);
    revalidatePath("/outreach", "layout");
    return { ok: true, message: `Saved as v${r.version}.`, playbookId: r.playbook_id, version: r.version };
  } catch (err) {
    unstable_rethrow(err);
    console.error("outreach: save playbook failed", err);
    return { ok: false, error: "Could not save the playbook. Try again." };
  }
}

/* ---------------- resources ---------------- */

const resourceInput = z.object({
  resourceId: z.uuid().nullable(),
  name: z.string().trim().max(200),
  kind: z.enum(RESOURCE_KINDS),
  campaignsGet: z.enum(CAMPAIGNS_GET),
});

/** Upload a new resource, or a new version of one (`resource` set). */
export async function uploadResourceAction(fd: FormData): Promise<OutreachActionResult> {
  try {
    await requireUser();
    const parsed = resourceInput.safeParse({
      resourceId: uuidOrNull(str(fd, "resource")),
      name: str(fd, "name"),
      kind: str(fd, "kind") || "report",
      campaignsGet: str(fd, "campaigns_get") || "latest",
    });
    if (!parsed.success) return { ok: false, error: "Check the fields." };
    const file = fd.get("file");
    if (!(file instanceof File) || file.size === 0) return { ok: false, error: "Choose a file." };
    if (file.size > RESOURCE_MAX_BYTES) return { ok: false, error: "The file is larger than 15 MB." };
    const supabase = await createClient();
    let resourceId = parsed.data.resourceId;
    if (!resourceId) {
      if (!parsed.data.name) return { ok: false, error: "Give the resource a name." };
      const { data, error } = await supabase.rpc("create_resource", { p_name: parsed.data.name, p_kind: parsed.data.kind, p_campaigns_get: parsed.data.campaignsGet });
      if (error || !data) return { ok: false, error: plain(error ?? {}, "Could not add the resource.") };
      resourceId = data;
    }
    const safeName = file.name.replace(/[^\w.\-]+/g, "_").slice(-120) || "file";
    const path = `${resourceId}/${randomUUID()}-${safeName}`;
    const type = file.type || "application/octet-stream";
    const up = await supabase.storage.from(BUCKET).upload(path, file, { contentType: type, upsert: false });
    if (up.error) return { ok: false, error: `The file could not be stored: ${up.error.message}` };
    const { data: version, error } = await supabase.rpc("add_resource_version", {
      p_resource_id: resourceId,
      p_file_path: path,
      p_file_name: file.name.slice(0, 200) || safeName,
      p_file_type: type,
      p_size_bytes: file.size,
    });
    if (error) return { ok: false, error: plain(error, "Could not record the version.") };
    revalidatePath("/outreach", "layout");
    return { ok: true, message: `Uploaded as v${version}.` };
  } catch (err) {
    unstable_rethrow(err);
    console.error("outreach: upload resource failed", err);
    return { ok: false, error: "Could not upload the file. Try again." };
  }
}

/** A short-lived download link for one resource version. */
export async function resourceLinkAction(input: { versionId: string }): Promise<OutreachActionResult & { url?: string }> {
  try {
    await requireUser();
    const id = z.uuid().safeParse(input.versionId);
    if (!id.success) return { ok: false, error: "Unknown file." };
    const supabase = await createClient();
    const { data, error } = await supabase.from("resource_version").select("file_path, file_name").eq("id", id.data).maybeSingle();
    if (error || !data) return { ok: false, error: "File not found." };
    const signed = await supabase.storage.from(BUCKET).createSignedUrl(data.file_path, 120, { download: data.file_name });
    if (signed.error) return { ok: false, error: "Could not make a download link." };
    return { ok: true, url: signed.data.signedUrl };
  } catch (err) {
    unstable_rethrow(err);
    return { ok: false, error: "Could not open the file." };
  }
}

/* ---------------- GDPR sign-off (admin) ---------------- */

const signoffInput = z.object({
  signedBy: z.string().trim().min(2, "Who signed it?").max(200),
  signedOn: z.iso.date("Pick the date it was signed."),
  document: z.string().trim().min(3, "Add the document link or reference.").max(1000),
});

export async function recordGdprSignoffAction(fd: FormData): Promise<OutreachActionResult> {
  try {
    await requireUser();
    const parsed = signoffInput.safeParse({ signedBy: str(fd, "signed_by"), signedOn: str(fd, "signed_on"), document: str(fd, "document") });
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the fields." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("record_compliance_signoff", {
      p_region: "eu_eea",
      p_signed_by: parsed.data.signedBy,
      p_signed_on: parsed.data.signedOn,
      p_document: parsed.data.document,
    });
    if (error) return { ok: false, error: error.code === "42501" ? "Only an admin can record the GDPR sign-off." : plain(error, "Could not record the sign-off.") };
    revalidatePath("/outreach", "layout");
    revalidatePath("/settings", "layout");
    return { ok: true, message: "GDPR sign-off recorded." };
  } catch (err) {
    unstable_rethrow(err);
    console.error("outreach: record sign-off failed", err);
    return { ok: false, error: "Could not record the sign-off. Try again." };
  }
}

/* ---------------- personal fields (V7-10, S-local-43) ---------------- */

const personalSchema = z.object({
  id: z.uuid(),
  opening_line: z.string().trim().max(400),
  why_now: z.string().trim().max(400),
});

/** A person approves (and may edit) a campaign contact's Opening line and Why now; only then can the contact be Ready. */
export async function approvePersonalFieldsAction(fd: FormData): Promise<{ ok: true; message?: string } | { ok: false; error: string }> {
  try {
    await requireUser();
    const parsed = personalSchema.safeParse({ id: str(fd, "id"), opening_line: str(fd, "opening_line"), why_now: str(fd, "why_now") });
    if (!parsed.success) return { ok: false, error: "Each line is 400 characters or fewer." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("approve_personal_fields", { p_campaign_contact_id: parsed.data.id, p_opening_line: parsed.data.opening_line, p_why_now: parsed.data.why_now });
    if (error) return { ok: false, error: plain(error, "Could not approve. Try again.") };
    revalidatePath("/outreach", "layout");
    return { ok: true, message: "Approved." };
  } catch (err) {
    unstable_rethrow(err);
    console.error("outreach: approve personal fields failed", err);
    return { ok: false, error: "Could not approve. Try again." };
  }
}

/** Clears an AI draft (or an approved pair) so it can be written again by hand or by AI. */
export async function rejectPersonalFieldsAction(fd: FormData): Promise<{ ok: true; message?: string } | { ok: false; error: string }> {
  try {
    await requireUser();
    const id = z.uuid().safeParse(str(fd, "id"));
    if (!id.success) return { ok: false, error: "Unknown contact." };
    const supabase = await createClient();
    const { error } = await supabase.rpc("reject_personal_fields", { p_campaign_contact_id: id.data });
    if (error) return { ok: false, error: plain(error, "Could not reject. Try again.") };
    revalidatePath("/outreach", "layout");
    return { ok: true, message: "Rejected." };
  } catch (err) {
    unstable_rethrow(err);
    console.error("outreach: reject personal fields failed", err);
    return { ok: false, error: "Could not reject. Try again." };
  }
}
