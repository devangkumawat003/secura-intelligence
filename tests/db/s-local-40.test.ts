import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { RUN_ID, anonClient, expectData, loose, runDbTests, serviceClient, signInAs, type Db } from "./helpers";

/**
 * S-local-40 (V7-7): feed level / trust / notify / schedule through the extended
 * create_feed and set_feed_settings; v_source_tree (level + feed rows); member
 * invites (admin only, domain-checked, one open invite per email, cancel) and
 * the first sign-in taking the invited role. Anon reads nothing.
 */
const mine = { feeds: new Set<string>(), invites: new Set<string>(), users: new Set<string>() };

async function cleanup() {
  if (!runDbTests) return;
  const svc = loose(serviceClient());
  const feeds = [...mine.feeds];
  if (feeds.length) {
    await svc.from("audit_log").delete().in("entity_id", feeds);
    await svc.from("feed").delete().in("id", feeds);
  }
  const invites = [...mine.invites];
  if (invites.length) {
    await svc.from("audit_log").delete().in("entity_id", invites);
    await svc.from("app_user_invite").delete().in("id", invites);
  }
  for (const id of mine.users) {
    await svc.from("audit_log").delete().eq("entity_id", id);
    await svc.from("app_user_invite").delete().eq("accepted_user_id", id);
    await svc.from("app_user").delete().eq("id", id);
    await serviceClient().auth.admin.deleteUser(id);
  }
}

describe.skipIf(!runDbTests)("S-local-40 sources tree and invites", { timeout: 60_000 }, () => {
  let member: Db;
  let approver: Db;
  let admin: Db;

  beforeAll(async () => {
    [member, approver, admin] = await Promise.all([signInAs("member"), signInAs("approver"), signInAs("admin")]);
  }, 30_000);

  afterAll(cleanup, 120_000);

  it("anon reads neither the tree nor the invites", async () => {
    const anon = anonClient();
    const tree = await anon.from("v_source_tree").select("row_kind").limit(1);
    expect(tree.data ?? []).toEqual([]);
    const inv = await anon.from("app_user_invite").select("id").limit(1);
    expect(inv.data ?? []).toEqual([]);
  });

  it("create_feed takes level, trust, notify and schedule; set_feed_settings maps the schedule to a cadence", async () => {
    const id = expectData(
      await approver.rpc("create_feed", {
        p_kind: "topic",
        p_lane: "news",
        p_name: `S40 test ${RUN_ID}`,
        p_country: "ZZ",
        p_trust: "weak",
        p_notify: "every_page",
        p_schedule: "daily",
      }),
      "create_feed",
    );
    mine.feeds.add(id);
    const row = expectData(await serviceClient().from("feed").select("level, trust, notify, schedule, cadence_days, applies_to").eq("id", id).single(), "feed");
    expect(row).toMatchObject({ level: "country", trust: "weak", notify: "every_page", schedule: "daily", cadence_days: 1, applies_to: { scope: "all" } });

    expectData(await approver.rpc("set_feed_settings", { p_feed_id: id, p_schedule: "monthly" }).then((r) => ({ ...r, data: true })), "set_feed_settings");
    const after = expectData(await serviceClient().from("feed").select("schedule, cadence_days").eq("id", id).single(), "feed");
    expect(after).toEqual({ schedule: "monthly", cadence_days: 30 });

    const bad = await approver.rpc("set_feed_settings", { p_feed_id: id, p_trust: "certain" });
    expect(bad.error?.code).toBe("23514");

    const denied = await member.rpc("set_feed_settings", { p_feed_id: id, p_schedule: "weekly" });
    expect(denied.error?.code).toBe("42501");

    const tree = expectData(await approver.from("v_source_tree").select("row_kind, level, country, schedule, status").eq("feed_id", id), "tree");
    expect(tree).toEqual([{ row_kind: "feed", level: "country", country: "ZZ", schedule: "monthly", status: "off" }]);
    const level = expectData(await approver.from("v_source_tree").select("sources").eq("row_kind", "level").eq("country", "ZZ"), "level row");
    expect(level[0]?.sources).toBeGreaterThanOrEqual(1);
  });

  it("only an admin invites; the email must be in the company domain and have no open invite; cancel closes it", async () => {
    const email = `s40-invite-${RUN_ID}@flytbase.com`;
    const denied = await approver.rpc("invite_member", { p_email: email, p_role: "member" });
    expect(denied.error?.code).toBe("42501");

    const outside = await admin.rpc("invite_member", { p_email: `x-${RUN_ID}@example.com`, p_role: "member" });
    expect(outside.error?.code).toBe("22023");

    const id = expectData(await admin.rpc("invite_member", { p_email: email.toUpperCase(), p_role: "approver" }), "invite_member");
    mine.invites.add(id);
    const again = await admin.rpc("invite_member", { p_email: email, p_role: "member" });
    expect(again.error?.code).toBe("P0001");

    const seenByMember = await member.from("app_user_invite").select("id").eq("id", id);
    expect(seenByMember.data ?? []).toEqual([]);
    const seenByAdmin = expectData(await admin.from("app_user_invite").select("email, role").eq("id", id), "invites");
    expect(seenByAdmin).toEqual([{ email, role: "approver" }]);

    expectData(await admin.rpc("cancel_invite", { p_invite_id: id }).then((r) => ({ ...r, data: true })), "cancel_invite");
    const twice = await admin.rpc("cancel_invite", { p_invite_id: id });
    expect(twice.error?.code).toBe("P0002");
  });

  it("the first sign-in with an invited email gets the invited role", async () => {
    const email = `s40-join-${RUN_ID}@flytbase.com`;
    const id = expectData(await admin.rpc("invite_member", { p_email: email, p_role: "approver" }), "invite_member");
    mine.invites.add(id);
    const created = await serviceClient().auth.admin.createUser({ email, email_confirm: true, password: `S40-${RUN_ID}-Aa1!` });
    if (created.error || !created.data.user) throw new Error(`createUser: ${created.error?.message}`);
    mine.users.add(created.data.user.id);
    const user = expectData(await serviceClient().from("app_user").select("role").eq("id", created.data.user.id).single(), "app_user");
    expect(user.role).toBe("approver");
    const invite = expectData(await serviceClient().from("app_user_invite").select("accepted_at, accepted_user_id").eq("id", id).single(), "invite");
    expect(invite.accepted_user_id).toBe(created.data.user.id);
    expect(invite.accepted_at).not.toBeNull();
  });
});
