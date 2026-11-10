/**
 * Seeds the PRD's invented example data (6.6 walkthrough, 10.5 worked trace)
 * through the real write path: RPCs called as seed-bot@flytbase.com (admin).
 * Only mention/alias/event rows (no RPC yet) and Storage uploads use the
 * service client. Idempotent; `--force` removes and reseeds.
 * Usage: npm run seed:example [-- --force]
 */
import { cleanText, contentHash, normalizeUrl } from "@/modules/evidence";
import { suggestAgencyType, type AgencyType } from "@/modules/accounts";
import type { Json } from "@/shared/db/types";
import { EVENT, PAGES, type PageKey } from "./example-data";
import {
  anchor,
  check,
  emptyManifest,
  findExampleIds,
  hasAnything,
  loadEnv,
  must,
  readManifest,
  removeExample,
  seedUserClient,
  serviceClient,
  SNAPSHOT_BUCKET,
  SNAPSHOT_PREFIX,
  writeManifest,
  type Db,
  type Manifest,
} from "./lib";

type Ctx = { user: Db; service: Db; userId: string; manifest: Manifest; items: Record<PageKey, string> };

const SEED_REASON = "PRD example data seed (invented, .example URLs)";

async function addPage(user: Db, service: Db, manifest: Manifest, key: PageKey): Promise<string> {
  const page = PAGES[key];
  const text = cleanText(page.text);
  const hash = contentHash(page.text);
  const snapshotPath = `${SNAPSHOT_PREFIX}/${hash}.txt`;
  const up = await service.storage
    .from(SNAPSHOT_BUCKET)
    .upload(snapshotPath, Buffer.from(text, "utf8"), { contentType: "text/plain; charset=utf-8", upsert: true });
  if (up.error) throw new Error(`upload ${snapshotPath}: ${up.error.message}`);
  manifest.storagePaths.push(snapshotPath);

  const rows = must(
    `add_source_item ${page.key}`,
    await user.rpc("add_source_item", {
      p_url: page.url,
      p_normalized_url: normalizeUrl(page.url),
      p_content_hash: hash,
      p_tier: page.tier,
      p_snapshot_path: snapshotPath,
      p_title: page.title,
      p_publisher: page.publisher,
      p_publish_date: page.publishDate,
      p_language: page.language,
      p_is_primary_publisher: "isPrimaryPublisher" in page ? page.isPrimaryPublisher : false,
    }),
  );
  const id = rows[0]?.item_id;
  if (!id) throw new Error(`add_source_item ${page.key}: no id`);
  manifest.sourceItems[page.key] = id;
  return id;
}

type MentionTarget =
  | { kind: "account"; accountId?: string }
  | { kind: "person"; personId?: string }
  | { kind: "event"; editionId?: string };

/** Inserts a mention (service client: no mention RPC yet). With a target it is 'linked', else 'proposed'. */
async function addMention(ctx: Ctx, key: PageKey, rawText: string, target: MentionTarget): Promise<string> {
  const { prefix, suffix } = anchor(PAGES[key].text, rawText);
  const resolvedId =
    target.kind === "account" ? target.accountId : target.kind === "person" ? target.personId : target.editionId;
  const row = must(
    `mention "${rawText}"`,
    await ctx.service
      .from("mention")
      .insert({
        source_item_id: ctx.items[key],
        entity_kind: target.kind,
        raw_text: rawText,
        text_prefix: prefix,
        text_suffix: suffix,
        normalised_text: rawText.toLowerCase(),
        context: { seed: "example" },
        resolution: resolvedId ? "linked" : "proposed",
        resolved_account_id: target.kind === "account" ? (target.accountId ?? null) : null,
        resolved_person_id: target.kind === "person" ? (target.personId ?? null) : null,
        resolved_edition_id: target.kind === "event" ? (target.editionId ?? null) : null,
        resolved_by: resolvedId ? ctx.userId : null,
        proposed_by: ctx.userId,
        created_by: ctx.userId,
      })
      .select("id")
      .single(),
  );
  ctx.manifest.mentions.push(row.id);
  return row.id;
}

type AccountDef = {
  label: string;
  page: PageKey;
  rawText: string;
  kind: "agency" | "parent_body" | "si";
  canonicalName: string;
  countryCode: string;
  nativeName?: string;
  region?: string;
  domain?: string;
  parentId?: string;
  dfr?: { fallbackType: AgencyType; sizeBand: "unit" | "local" | "regional" | "national"; forceType?: boolean };
};

async function createAccount(ctx: Ctx, def: AccountDef): Promise<string> {
  const mentionId = await addMention(ctx, def.page, def.rawText, { kind: "account" });
  const args = {
    p_kind: def.kind,
    p_canonical_name: def.canonicalName,
    p_country_code: def.countryCode,
    p_native_name: def.nativeName,
    p_region: def.region,
    p_domain: def.domain,
    p_parent_account_id: def.parentId,
    p_mention_id: mentionId,
  };
  let res = await ctx.user.rpc("create_account", args);
  if (res.error?.hint === "strong_match") {
    console.warn(`  ${def.canonicalName}: ${res.error.message}; creating with a reason`);
    res = await ctx.user.rpc("create_account", { ...args, p_reason: SEED_REASON });
  }
  const id = must(`create_account ${def.canonicalName}`, res);
  ctx.manifest.accounts[def.label] = id;

  if (def.dfr) {
    const suggested = suggestAgencyType(def.canonicalName)?.type;
    const agencyType = def.dfr.forceType || !suggested ? def.dfr.fallbackType : suggested;
    if (suggested && suggested !== agencyType) {
      console.log(`  ${def.canonicalName}: suggested ${suggested}, using ${agencyType}`);
    }
    check(
      `set_dfr_profile ${def.canonicalName}`,
      await ctx.user.rpc("set_dfr_profile", {
        p_account_id: id,
        p_agency_type: agencyType,
        p_size_band: def.dfr.sizeBand,
      }),
    );
  }
  return id;
}

type ClaimDef = {
  label: string;
  type: "stage" | "dock_deployment" | "person_role";
  accountId?: string;
  personId?: string;
  value?: Json;
  stage?: string;
  eventDate?: string;
  datePrecision?: "day" | "month" | "year";
  nextAction?: string;
};

async function createClaim(ctx: Ctx, def: ClaimDef): Promise<string> {
  const id = must(
    `create_claim ${def.label}`,
    await ctx.user.rpc("create_claim", {
      p_claim_type: def.type,
      p_subject_account_id: def.accountId,
      p_subject_person_id: def.personId,
      p_value: def.value ?? {},
      p_stage: def.stage,
      p_event_date: def.eventDate,
      p_date_precision: def.datePrecision,
      p_next_action: def.nextAction,
      p_owner_user_id: ctx.userId,
    }),
  );
  ctx.manifest.claims[def.label] = id;
  return id;
}

async function addEvidence(
  ctx: Ctx,
  claimId: string,
  key: PageKey,
  quote: string,
  opts: { stance?: "supports" | "contradicts"; translation?: string } = {},
): Promise<{ confidence: string; disputed: boolean }> {
  const { prefix, suffix } = anchor(PAGES[key].text, quote); // throws unless verbatim in the snapshot
  check(
    `add_evidence ${PAGES[key].key}`,
    await ctx.user.rpc("add_evidence", {
      p_claim_id: claimId,
      p_source_item_id: ctx.items[key],
      p_quote: quote,
      p_stance: opts.stance ?? "supports",
      p_quote_prefix: prefix,
      p_quote_suffix: suffix,
      p_quote_translation: opts.translation,
      p_captured_via: "manual",
    }),
  );
  return must(
    "read claim",
    await ctx.user.from("claim").select("confidence, disputed").eq("id", claimId).single(),
  );
}

async function seed(ctx: Ctx): Promise<void> {
  // 1. Land: pages (source items) with snapshots.
  console.log("Pages…");
  for (const key of Object.keys(PAGES) as PageKey[]) {
    ctx.items[key] = await addPage(ctx.user, ctx.service, ctx.manifest, key);
  }
  // itm-103 translates itm-101 (one origin, FR-SRC-6).
  check(
    "set_item_origin itm-103",
    await ctx.user.rpc("set_item_origin", {
      p_item_id: ctx.items.itm103,
      p_origin_item_id: ctx.items.itm101,
      p_derivation: "translation",
    }),
  );

  // 2–3. Mentions → accounts.
  console.log("Accounts…");
  const ministry = await createAccount(ctx, {
    label: "ministry",
    page: "itm104",
    rawText: "Ministério da Administração Interna",
    kind: "parent_body",
    canonicalName: "Ministério da Administração Interna",
    countryCode: "PT",
    dfr: { fallbackType: "ministry_of_interior", sizeBand: "national" },
  });
  const skyline = await createAccount(ctx, {
    label: "skyline",
    page: "itm101",
    rawText: "Skyline Integrations",
    kind: "si",
    canonicalName: "Skyline Integrations",
    countryCode: "PT",
    region: "Lisboa",
    domain: "skyline-integrations.example",
  });
  const grt = await createAccount(ctx, {
    label: "grt",
    page: "itm101",
    rawText: "Tagus Regional Guard",
    kind: "agency",
    canonicalName: "Tagus Regional Guard",
    nativeName: "Guarda Regional do Tejo",
    countryCode: "PT",
    region: "Lisboa e Vale do Tejo",
    domain: "grt.example",
    parentId: ministry,
    dfr: { fallbackType: "police_national", sizeBand: "regional", forceType: true },
  });
  // Abbreviation alias (no alias RPC yet → service client).
  const alias = must(
    "alias GRT",
    await ctx.service
      .from("account_alias")
      .insert({
        account_id: grt,
        alias: "GRT",
        alias_type: "abbreviation",
        source_item_id: ctx.items.itm101,
        created_by: ctx.userId,
      })
      .select("id")
      .single(),
  );
  ctx.manifest.aliases.push(alias.id);
  // The other names on the GRT pages resolve to the same records (10.5 step 3).
  await addMention(ctx, "itm101", "GRT", { kind: "account", accountId: grt });
  await addMention(ctx, "itm103", "Guarda Regional do Tejo", { kind: "account", accountId: grt });
  await addMention(ctx, "itm103", "GRT", { kind: "account", accountId: grt });
  await addMention(ctx, "itm103", "Skyline Integrations", { kind: "account", accountId: skyline });
  await addMention(ctx, "itm104", "Tagus Regional Guard", { kind: "account", accountId: grt });
  await addMention(ctx, "itm104", "Skyline Integrations", { kind: "account", accountId: skyline });

  const cascais = await createAccount(ctx, {
    label: "cascais",
    page: "cascaisNews",
    rawText: "Bombeiros Voluntários de Cascais",
    kind: "agency",
    canonicalName: "Bombeiros Voluntários de Cascais",
    countryCode: "PT",
    region: "Lisboa",
    dfr: { fallbackType: "fire", sizeBand: "local" },
  });
  await addMention(ctx, "cascaisBlog", "Bombeiros Voluntários de Cascais", { kind: "account", accountId: cascais });
  const musterstadt = await createAccount(ctx, {
    label: "musterstadt",
    page: "musterstadt",
    rawText: "Polizei Musterstadt",
    kind: "agency",
    canonicalName: "Polizei Musterstadt",
    countryCode: "DE",
    dfr: { fallbackType: "police_local", sizeBand: "local" },
  });
  const lakeview = await createAccount(ctx, {
    label: "lakeview",
    page: "lakeview",
    rawText: "Lakeview County Sheriff's Office",
    kind: "agency",
    canonicalName: "Lakeview County Sheriff's Office",
    countryCode: "US",
    domain: "lakeviewcounty.example",
    dfr: { fallbackType: "police_local", sizeBand: "local" },
  });
  const villanueva = await createAccount(ctx, {
    label: "villanueva",
    page: "villanueva",
    rawText: "Policía Local de Villanueva",
    kind: "agency",
    canonicalName: "Policía Local de Villanueva",
    countryCode: "ES",
    domain: "villanueva.example",
    dfr: { fallbackType: "police_local", sizeBand: "local" },
  });

  // 4. Person.
  console.log("People and events…");
  const personMention = await addMention(ctx, "itm101", "Commander Maria Costa", { kind: "person" });
  const maria = must(
    "create_person Maria Costa",
    await ctx.user.rpc("create_person", { p_full_name: "Maria Costa", p_country_code: "PT", p_mention_id: personMention }),
  );
  ctx.manifest.persons.maria = maria;
  await addMention(ctx, "itm104", "Commander Maria Costa", { kind: "person", personId: maria });

  // 5. Event series + edition (no event RPC yet → service client).
  const series = must(
    "event_series",
    await ctx.service
      .from("event_series")
      .insert({
        name: EVENT.seriesName,
        aliases: ["IETF Iberia"],
        event_type: "conference",
        cadence: "annual",
        usual_month: 11,
        usual_city: "Lisbon",
        usual_country_code: "PT",
        website: EVENT.website,
        relevance_tier: 1,
        created_by: ctx.userId,
      })
      .select("id")
      .single(),
  );
  ctx.manifest.eventSeries.push(series.id);
  const edition = must(
    "event_edition",
    await ctx.service
      .from("event_edition")
      .insert({
        series_id: series.id,
        edition_label: EVENT.editionLabel,
        year: 2026,
        start_date: "2026-11-18",
        end_date: "2026-11-19",
        date_precision: "day",
        city: "Lisbon",
        country_code: "PT",
        status: "confirmed",
        url: EVENT.editionUrl,
        created_by: ctx.userId,
      })
      .select("id")
      .single(),
  );
  ctx.manifest.eventEditions.push(edition.id);
  await addMention(ctx, "itm101", "Iberian Emergency Tech Forum 2026", { kind: "event", editionId: edition.id });

  // 6–7. Claims + evidence; the DB recomputes confidence after each quote.
  console.log("Claims…");
  const trace: Array<{ step: string; confidence: string; disputed: boolean }> = [];
  const grtStage = await createClaim(ctx, {
    label: "grt_stage_pilot",
    type: "stage",
    accountId: grt,
    stage: "pilot",
    eventDate: "2026-05-14",
    datePrecision: "day",
    nextAction: "find a primary source",
  });
  trace.push({
    step: "+ itm-101 (strong)",
    ...(await addEvidence(ctx, grtStage, "itm101", "In May 2026, Tagus Regional Guard began a pilot of docked drones for first response")),
  });
  trace.push({
    step: "+ itm-103 (strong, translation of itm-101)",
    ...(await addEvidence(
      ctx,
      grtStage,
      "itm103",
      "A Guarda Regional do Tejo (GRT) iniciou em maio de 2026 um projeto-piloto de drones em estações automáticas para a primeira resposta",
      { translation: "Guarda Regional do Tejo (GRT) began a pilot of drones in automatic docking stations for first response in May 2026" },
    )),
  });
  trace.push({
    step: "+ itm-104 (primary, GRT press release)",
    ...(await addEvidence(ctx, grtStage, "itm104", "the Guard has been running a pilot of docked drones since 14 May 2026")),
  });
  console.log("GRT stage=pilot confidence trace:");
  console.table(trace);

  const grtDock = await createClaim(ctx, {
    label: "grt_dock_deployment",
    type: "dock_deployment",
    accountId: grt,
    value: { vendor: "DJI", model: "Dock 2", count: 3, site: "Santarém" },
    eventDate: "2026-05-14",
    datePrecision: "day",
  });
  await addEvidence(ctx, grtDock, "itm104", "The Guard has installed three DJI Dock 2 stations at the Santarém district command");

  const role = await createClaim(ctx, {
    label: "maria_person_role",
    type: "person_role",
    accountId: grt,
    personId: maria,
    value: { roleTitle: "Commander, Drone Unit", proofType: "quoted", championRole: "running" },
  });
  await addEvidence(ctx, role, "itm101", "Commander Maria Costa, who leads the GRT Drone Unit");
  await addEvidence(ctx, role, "itm104", "The pilot is led by Commander Maria Costa, head of the Drone Unit");
  const employment = must(
    "add_employment",
    await ctx.user.rpc("add_employment", {
      p_person_id: maria,
      p_account_id: grt,
      p_title: "Commander, Drone Unit",
      p_title_native: "Comandante, Unidade de Drones",
      p_unit: "Drone Unit",
      p_last_verified_at: new Date().toISOString(),
      p_verified_by_claim_id: role,
    }),
  );
  ctx.manifest.employments.push(employment);

  // P6a: level from the title, Maria as a possible champion, a talk and a community.
  must(
    "set_employment_level",
    await ctx.user.rpc("set_employment_level", { p_employment_id: employment, p_level: "command_staff", p_source: "title_pattern" }),
  );
  must(
    "create_champion Maria Costa",
    await ctx.user.rpc("create_champion", {
      p_person_id: maria,
      p_agency_account_id: grt,
      p_evidence_claim_id: role,
      p_champion_role: "running",
      p_buying_role: "champion",
    }),
  );
  must(
    "add_appearance Maria Costa",
    await ctx.user.rpc("add_appearance", {
      p_person_id: maria,
      p_edition_id: ctx.manifest.eventEditions[0] ?? "",
      p_role: "speaker",
      p_topic: "Running a docked-drone pilot in a regional guard",
    }),
  );
  const community = must(
    "create_community",
    await ctx.user.rpc("create_community", {
      p_name: "Iberian DFR Working Group (example)",
      p_type: "working_group",
      p_url: "https://iberian-dfr.example/",
    }),
  );
  must(
    "add_membership Maria Costa",
    await ctx.user.rpc("add_membership", { p_person_id: maria, p_community_id: community, p_role: "Founding member", p_since: "2025-03-01" }),
  );

  const cascaisIntent = await createClaim(ctx, {
    label: "cascais_stage_intent",
    type: "stage",
    accountId: cascais,
    stage: "intent",
    eventDate: "2026-07-02",
    datePrecision: "day",
    nextAction: "check with the council whether funding was approved",
  });
  await addEvidence(
    ctx,
    cascaisIntent,
    "cascaisNews",
    "Os Bombeiros Voluntários de Cascais pretendem adquirir drones com estação automática para apoiar o combate a incêndios florestais",
    { translation: "Bombeiros Voluntários de Cascais intend to acquire drones with automatic docking stations to support wildfire fighting" },
  );
  await addEvidence(
    ctx,
    cascaisIntent,
    "cascaisBlog",
    "the Cascais volunteer firefighters have no plans to buy docked drones this year",
    { stance: "contradicts" },
  );

  const musterPilot = await createClaim(ctx, {
    label: "musterstadt_stage_pilot",
    type: "stage",
    accountId: musterstadt,
    stage: "pilot",
    eventDate: "2026-08-01",
    datePrecision: "month",
    nextAction: "find a primary source",
  });
  await addEvidence(ctx, musterPilot, "musterstadt", "Die Polizei Musterstadt testet seit August 2026 Drohnen als Ersthelfer bei Notrufen", {
    translation: "Since August 2026, Polizei Musterstadt has been testing drones as first responders to emergency calls",
  });

  const lakeDock = await createClaim(ctx, {
    label: "lakeview_dock_deployment",
    type: "dock_deployment",
    accountId: lakeview,
    value: { vendor: "Skydio", model: "Dock", count: 2 },
    eventDate: "2026-09-08",
    datePrecision: "day",
  });
  await addEvidence(ctx, lakeDock, "lakeview", "Deputies now have two Skydio Dock stations in service");

  const villIntent = await createClaim(ctx, {
    label: "villanueva_stage_intent",
    type: "stage",
    accountId: villanueva,
    stage: "intent",
    eventDate: "2026-09-14",
    datePrecision: "day",
  });
  await addEvidence(ctx, villIntent, "villanueva", "El Ayuntamiento de Villanueva tiene previsto incorporar drones a la Policía Local en 2027", {
    translation: "Villanueva Town Council plans to add drones to the Local Police in 2027",
  });
}

async function printSummary(ctx: Ctx): Promise<void> {
  const accountIds = Object.values(ctx.manifest.accounts);
  const profiles = must(
    "v_dfr_account_profile",
    await ctx.user
      .from("v_dfr_account_profile")
      .select("canonical_name, kind, country_code, agency_type, size_band, stage, stage_event_date, tier, claim_count, alias_count")
      .in("account_id", accountIds)
      .order("canonical_name"),
  );
  console.log("\nAccounts (v_dfr_account_profile):");
  console.table(profiles);

  const claims = must(
    "claims",
    await ctx.user
      .from("claim")
      .select("id, claim_type, stage, event_date, value, confidence, disputed, subject_account_id")
      .in("id", Object.values(ctx.manifest.claims)),
  );
  const names = must(
    "account names",
    await ctx.user.from("account").select("id, canonical_name").in("id", accountIds),
  );
  const nameOf = new Map(names.map((n) => [n.id, n.canonical_name]));
  const labelOf = new Map(Object.entries(ctx.manifest.claims).map(([label, id]) => [id, label]));
  console.log("\nClaims:");
  console.table(
    claims.map((c) => ({
      claim: labelOf.get(c.id),
      account: c.subject_account_id ? nameOf.get(c.subject_account_id) : null,
      type: c.claim_type,
      stage: c.stage,
      event_date: c.event_date,
      value: c.claim_type === "stage" ? "" : JSON.stringify(c.value),
      confidence: c.confidence,
      disputed: c.disputed,
    })),
  );
}

async function main(): Promise<void> {
  const force = process.argv.includes("--force");
  const env = loadEnv();
  const service = serviceClient(env);

  const existing = await findExampleIds(service, readManifest());
  if (hasAnything(existing)) {
    if (!force) {
      console.log("Example data already seeded (use `npm run seed:example -- --force` to reseed).");
      return;
    }
    console.log("--force: removing existing example data…");
    await removeExample(service, readManifest());
  }

  const { client: user, userId } = await seedUserClient(env, service);
  const ctx: Ctx = {
    user,
    service,
    userId,
    manifest: emptyManifest(userId),
    items: {} as Record<PageKey, string>,
  };
  try {
    await seed(ctx);
  } finally {
    writeManifest(ctx.manifest); // even on failure, so seed:remove can clean up
  }
  await printSummary(ctx);
  console.log("\nExample data seeded. Remove with: npm run seed:remove");
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
