import "server-only";
import { tool, type ToolSet } from "ai";
import { z } from "zod";
import { getAccount, getAgencyReview, listAccounts, listReviewQueue, parseAccountListParams } from "@/modules/accounts/server";
import { planCountries, regionCountries } from "@/modules/collectors";
import { listResearchRuns, researcherWebTools, type ResearcherWebTools } from "@/modules/collectors/server";
import { getPageAi, getPageTranslation, getSavedPage, getSnapshotText } from "@/modules/evidence/server";
import { aiProviderConfig, readPage, translatePage, verifyPage, type Db } from "@/modules/extraction/server";
import { getLeadsPage } from "@/modules/leads/server";
import { summarizeEvents } from "@/modules/events/server";
import { summarizeWaivers } from "@/modules/waivers/server";
import { getAccountTimeline, getPriorityAccounts } from "@/modules/recommendations/server";
import { summarizeTenders } from "@/modules/tenders/server";
import { listPendingNames, listProcessingErrors } from "@/modules/todo/server";
import { compact } from "../rules/compact";
import { WRITE_TOOL_DESCRIPTIONS, WRITE_TOOL_INPUTS, WRITE_TOOLS } from "../rules/write-tools";

/**
 * The Researcher's tools (P10d). Reads and the web run at once with the
 * person's own client (RLS) or the feeds' service client (collector rows only);
 * AI jobs run as the person. Write tools have no `execute`: the model can only
 * propose them, and the chat asks the person (see ../rules/write-tools.ts).
 */
export type ToolOutput = { ok: boolean; summary: string; data?: unknown; links?: { label: string; href: string }[]; costUsd?: number };

export type ToolTrace = { tool: string; input: string; resultCount: number | null; savedItemIds: string[]; costUsd: number; ok: boolean };

export type ResearcherToolsOptions = {
  db: Db;
  /** Called after every tool call that ran (for the ai_run trace and the cost). */
  onTrace: (t: ToolTrace) => Promise<void> | void;
  /** Cost already spent in this turn; paid tools refuse above the cap. */
  spent: () => number;
  perTurnUsd: number;
};

const ok = (summary: string, extra: Omit<ToolOutput, "ok" | "summary"> = {}): ToolOutput => ({ ok: true, summary, ...extra });
const fail = (summary: string): ToolOutput => ({ ok: false, summary });
const errText = (err: unknown) => (err instanceof Error ? err.message : String(err)).slice(0, 300);

export function researcherTools(opts: ResearcherToolsOptions): ToolSet {
  const web = new Map<string, Promise<ResearcherWebTools>>();
  const webFor = (accountId: string | null | undefined, country: string | null | undefined) => {
    const key = `${accountId ?? ""}|${(country ?? "").toUpperCase()}`;
    let t = web.get(key);
    if (!t) {
      t = researcherWebTools({ accountId: accountId ?? null, country: country ?? null });
      web.set(key, t);
    }
    return t;
  };

  /** Runs a tool, records it in the trace, and turns a throw into a plain failure the model can relay. */
  const run = <I,>(name: string, paid: boolean, fn: (input: I) => Promise<ToolOutput>) => async (input: I): Promise<ToolOutput> => {
    if (paid && opts.spent() >= opts.perTurnUsd) return fail(`This turn's budget (${opts.perTurnUsd} USD) is used up. Answer with what you have.`);
    let out: ToolOutput;
    try {
      out = await fn(input);
    } catch (err) {
      out = fail(`${name} failed: ${errText(err)}`);
    }
    const data = out.data as { savedItemIds?: string[]; count?: number } | undefined;
    await opts.onTrace({
      tool: name,
      input: JSON.stringify(input).slice(0, 500),
      resultCount: typeof data?.count === "number" ? data.count : null,
      savedItemIds: data?.savedItemIds ?? [],
      costUsd: out.costUsd ?? 0,
      ok: out.ok,
    });
    return { ...out, data: out.data === undefined ? undefined : compact(out.data) };
  };

  const country = z.string().regex(/^[A-Za-z]{2}$/).transform((c) => c.toUpperCase());
  const uuid = z.uuid();

  const reads: ToolSet = {
    search_accounts: tool({
      description: "Find accounts we hold by name (any spelling or alias), optionally in one country. Returns ids, names, country, type, tier, stage.",
      inputSchema: z.object({ query: z.string().trim().max(100).default(""), country: country.optional() }),
      execute: run("search_accounts", false, async ({ query, country: cc }) => {
        const res = await listAccounts(parseAccountListParams({ q: query, ...(cc ? { country: cc } : {}), pageSize: "20", showCrm: "1" }));
        return ok(`${res.total} account${res.total === 1 ? "" : "s"} match.`, { data: { count: res.total, rows: res.rows } });
      }),
    }),
    get_account: tool({
      description: "One account in full: names, country, type, score and tier, accepted facts with their proof and confidence, people and champions, relations, dock standing.",
      inputSchema: z.object({ accountId: uuid }),
      execute: run("get_account", false, async ({ accountId }) => {
        const a = await getAccount(accountId);
        if (a.status !== "found") return fail("No such account (or it was merged).");
        return ok("The account.", { data: a, links: [{ label: "Open the account", href: `/accounts/${accountId}` }] });
      }),
    }),
    get_review: tool({
      description: "An account's pending AI suggestions, grouped into the facts they would make, with the page's words, both readers' verdicts, conflicts, gaps and the effect on the score. Use the answer ids to propose approve_suggestions / reject_suggestions.",
      inputSchema: z.object({ accountId: uuid }),
      execute: run("get_review", false, async ({ accountId }) => {
        const r = await getAgencyReview(accountId);
        return ok("The account's review.", { data: r, links: [{ label: "Open the review", href: `/accounts/${accountId}/review` }] });
      }),
    }),
    get_inbox: tool({
      description: "The Inbox: accounts with AI suggestions pending review, names waiting in Match review (with their English name, country, suggested type, website, parked suggestions, mention ids), processing errors.",
      inputSchema: z.object({}),
      execute: run("get_inbox", false, async () => {
        const [queue, names, errors] = await Promise.all([listReviewQueue({ page: 1 }), listPendingNames(40), listProcessingErrors(10)]);
        return ok(`${queue.total ?? queue.rows.length} accounts pending review, ${names.total} names in Match review, ${errors.total} processing errors.`, {
          // Every row carries the link the answer should use for it.
          data: {
            pendingReview: queue.rows.map((r) => ({ ...r, href: `/accounts/${r.accountId}/review` })),
            matchReview: names.rows.map((n) => ({ ...n, href: n.pages[0] ? `/pages/${n.pages[0].id}` : "/inbox" })),
            processingErrors: errors.rows.map((e) => ({ ...e, href: `/pages/${e.itemId}` })),
          },
          links: [{ label: "Open the Inbox", href: "/inbox" }],
        });
      }),
    }),
    get_page: tool({
      description: "A saved page: title, address, publisher, dates, language, trust level, what the AI suggested from it (with ids and status), and its English translation if one exists.",
      inputSchema: z.object({ itemId: uuid }),
      execute: run("get_page", false, async ({ itemId }) => {
        const page = await getSavedPage(itemId);
        if (page.status !== "ok") return fail("No such saved page.");
        const [ai, translation] = await Promise.all([getPageAi(itemId, null), getPageTranslation(itemId)]);
        return ok(page.page.title, {
          data: { page: page.page, ai, translation: translation ? { ...translation, text: translation.text.slice(0, 3000) } : null },
          links: [{ label: page.page.title, href: `/pages/${itemId}` }],
        });
      }),
    }),
    get_leads: tool({
      description: "The leads page: qualified leads, accounts that meet the lead rule and wait for a decision, and what blocks the others.",
      inputSchema: z.object({}),
      execute: run("get_leads", false, async () => ok("The leads.", { data: await getLeadsPage(), links: [{ label: "Open Leads", href: "/leads" }] })),
    }),
    get_priority_accounts: tool({
      description:
        "Priority accounts (owner decision 14): accounts ranked High / Medium by SCUBA tier, how many lead criteria they miss, and how recent their buying signals are; each with its latest buying signals (only 'Fact' counts as proof) and one next best action. Use it to answer 'what should I work on' or 'which accounts matter now'. You recommend; a person acts.",
      inputSchema: z.object({ account: z.string().optional().describe("an account id: its full buying-signal timeline instead of the list") }),
      execute: run("get_priority_accounts", false, async ({ account }) => {
        if (account && z.uuid().safeParse(account).success) {
          const view = await getPriorityAccounts(100);
          const row = view.rows.find((r) => r.accountId === account);
          const signals = await getAccountTimeline(account, row?.name ?? "This account", 30);
          return ok(`${signals.length} buying signal${signals.length === 1 ? "" : "s"}.`, { data: { priority: row ?? null, signals }, links: [{ label: "Open account", href: `/accounts/${account}` }] });
        }
        const view = await getPriorityAccounts(25);
        return ok(`${view.rows.length} priority account${view.rows.length === 1 ? "" : "s"} (${view.lowHidden} low not shown).`, { data: view, links: [{ label: "Open Inbox", href: "/inbox" }] });
      }),
    }),
    get_events: tool({
      description:
        "Events and communities (owner decision 15): each event with how many of our champions (Tier 1 apart), leads, customers and target accounts appear there across its editions, and its next edition (Expected / Confirmed). Use it to answer 'which events should we attend' or 'where does this champion speak'. Counts come only from saved pages.",
      inputSchema: z.object({}),
      execute: run("get_events", false, async () => {
        const r = await summarizeEvents(25);
        return ok(r.summary, { data: { count: r.rows.length }, links: [{ label: "Open Events", href: "/events" }] });
      }),
    }),
    get_waivers: tool({
      description:
        "Waivers (P9d): FAA Part 107 Certificates of Waiver of public-safety operators (police, sheriff, fire…): operator, account if matched, waiver number, regulations waived in plain words (beyond sight, night, over people), issued and expiration dates, docks the certificate names. Police COAs are not public, so absence proves nothing.",
      inputSchema: z.object({ filter: z.enum(["all", "issued30", "expiring", "dock", "unmatched", "matched"]).optional() }),
      execute: run("get_waivers", false, async ({ filter }) => {
        const r = await summarizeWaivers(filter ?? "all");
        return ok(r.summary, { data: { count: r.count }, links: [{ label: "Open Waivers", href: "/waivers" }] });
      }),
    }),
    get_tenders: tool({
      description:
        "The Tenders page: register notices about drones and docks, in your accounts or not, by lane (early = spec not written yet, closing_soon, open, closed, awarded, cancelled), with buyer, deadline, winning supplier, docks the notice names (with its words) and the bid stage. Use a tender id for decide_bid.",
      inputSchema: z.object({
        lane: z.enum(["early", "closing_soon", "open", "closed", "awarded", "cancelled", "all"]).optional(),
        country: country.optional(),
        accounts: z.enum(["all", "in", "out"]).optional().describe("in = buyer matched to an account; out = not yet"),
      }),
      execute: run("get_tenders", false, async ({ lane, country: c, accounts }) => {
        const r = await summarizeTenders({ lane, country: c ?? null, accounts });
        return ok(r.summary, { data: { count: r.count }, links: [{ label: "Open Tenders", href: "/tenders" }] });
      }),
    }),
    get_run: tool({
      description: "Progress of a background research or discovery run (its steps, pages saved, status). Without an id: the latest runs.",
      inputSchema: z.object({ runId: uuid.optional() }),
      execute: run("get_run", false, async ({ runId }) => {
        const runs = await listResearchRuns({ limit: 20 });
        if (!runId) return ok(`${runs.length} recent runs.`, { data: runs.map((r) => ({ ...r, steps: r.steps.length })) });
        const r = runs.find((x) => x.id === runId);
        return r ? ok(`Run ${r.status}.`, { data: r, links: [{ label: "Research runs", href: "/research?show=runs" }] }) : fail("No recent run with that id.");
      }),
    }),
    plan_region: tool({
      description: "Turn a region word (Nordics, DACH, Benelux, Europe, EU …) or a list of country codes into countries with their language, whether native keywords exist and whether the EU tender register covers them. No cost.",
      inputSchema: z.object({ region: z.string().trim().max(60).optional(), countries: z.array(country).max(60).optional() }),
      execute: run("plan_region", false, async ({ region, countries }) => {
        const codes = region ? (regionCountries(region) ?? []) : (countries ?? []);
        const plan = planCountries(codes.map((c) => c.toUpperCase()));
        if (plan.length === 0) return fail(region ? `"${region}" is not a region I know; give country codes.` : "No countries given.");
        return ok(`${plan.length} countr${plan.length === 1 ? "y" : "ies"}.`, { data: { count: plan.length, countries: plan } });
      }),
    }),
  };

  const collectors: ToolSet = {
    web_search: tool({
      description: "Search the web (Firecrawl) in one country. Write the query in that country's language. recent = the past year only. To stay on an agency's own site use site_search. Returns titles, addresses and snippets.",
      inputSchema: z.object({ query: z.string().trim().min(2).max(200), country: country.optional(), accountId: uuid.optional(), recent: z.boolean().optional() }),
      execute: run("web_search", true, async ({ query, country: cc, accountId, recent }) => {
        const t = await webFor(accountId, cc);
        const r = await t.webSearch(query, { recent });
        return ok(r.summary, { data: { count: r.count }, costUsd: r.costUsd ?? 0 });
      }),
    }),
    site_search: tool({
      description: "Search inside one website (an agency's own site), e.g. domain politiet.no, query 'drone'.",
      inputSchema: z.object({ domain: z.string().trim().min(3).max(120), query: z.string().trim().min(2).max(160), accountId: uuid.optional() }),
      execute: run("site_search", true, async ({ domain, query, accountId }) => {
        const t = await webFor(accountId, null);
        const r = await t.siteSearch(`site:${domain.replace(/^https?:\/\//, "").replace(/\/.*$/, "")} ${query}`);
        return ok(r.summary, { data: { count: r.count }, costUsd: r.costUsd ?? 0 });
      }),
    }),
    news_search: tool({
      description: "Search news (Google News) in one country and language. Only works when the news lane is switched on.",
      inputSchema: z.object({ query: z.string().trim().min(2).max(200), country: country.optional() }),
      execute: run("news_search", false, async ({ query, country: cc }) => {
        const t = await webFor(null, cc);
        if (!t.newsOn) return fail("The news lane is switched off (Research › Feeds). Use web_search.");
        const r = await t.newsSearch(query);
        return ok(r.summary, { data: { count: r.count } });
      }),
    }),
    tender_search: tool({
      description: "The EU tender register (TED) for one country, last 12 months, drones and related words. Returns notice titles, buyers, dates and addresses you can open_and_save.",
      inputSchema: z.object({ country, words: z.string().trim().max(80).default("") }),
      execute: run("tender_search", false, async ({ country: cc, words }) => {
        const t = await webFor(null, cc);
        const r = await t.tenderSearch(words);
        return ok(r.summary, { data: { count: r.count } });
      }),
    }),
    open_and_save: tool({
      description: "Open a URL a search returned and save it as a source page (the page reader then proposes facts from it; unknown agency names wait in Match review). With accountId the page is filed under that account. Returns the saved page id and the start of its text.",
      inputSchema: z.object({ url: z.url().max(2048), accountId: uuid.optional(), country: country.optional() }),
      execute: run("open_and_save", true, async ({ url, accountId, country: cc }) => {
        const t = await webFor(accountId, cc);
        const r = await t.openAndSave(url);
        const id = r.savedItemIds?.[0];
        return r.count > 0 && id
          ? ok(r.summary, { data: { count: 1, savedItemIds: r.savedItemIds }, links: [{ label: "The saved page", href: `/pages/${id}` }], costUsd: r.costUsd ?? 0 })
          : fail(r.summary);
      }),
    }),
    read_saved: tool({
      description: "Read the saved text of a page, from a character offset (default 0), up to 6000 characters.",
      inputSchema: z.object({ itemId: uuid, from: z.number().int().min(0).default(0), chars: z.number().int().min(200).max(6000).default(6000) }),
      execute: run("read_saved", false, async ({ itemId, from, chars }) => {
        const page = await getSavedPage(itemId);
        if (page.status !== "ok") return fail("No such saved page.");
        const snap = await getSnapshotText(page.page);
        if (snap.status === "missing") return fail(snap.message);
        const text = snap.text.slice(from, from + chars);
        return ok(`${page.page.title} · characters ${from}–${from + text.length} of ${snap.text.length}\n${text}`, { links: [{ label: page.page.title, href: `/pages/${itemId}` }] });
      }),
    }),
  };

  const aiJobs: ToolSet = {
    read_page: tool({
      description: "Run the page reader and the second reader on a saved page again (they propose AI suggestions; names we do not hold wait in Match review).",
      inputSchema: z.object({ itemId: uuid }),
      execute: run("read_page", true, async ({ itemId }) => {
        const provider = aiProviderConfig();
        if (!provider.config) return fail(provider.reason);
        const read = await readPage(opts.db, itemId, { config: provider.config, trigger: "ui" });
        if (read.status !== "succeeded") return fail(read.message);
        let extra = "";
        let cost = read.costUsd;
        if (read.proposals > 0) {
          const v = await verifyPage(opts.db, itemId, { config: provider.config, trigger: "ui" });
          extra = ` ${v.message}`;
          cost += v.costUsd;
        }
        return ok(`${read.message}${extra}`, { data: { count: read.proposals, agencies: read.agencies }, links: [{ label: "The page", href: `/pages/${itemId}` }], costUsd: cost });
      }),
    }),
    translate_page: tool({
      description: "Translate a saved page into English (once; cached). Returns the start of the translation.",
      inputSchema: z.object({ itemId: uuid }),
      execute: run("translate_page", true, async ({ itemId }) => {
        const r = await translatePage(opts.db, itemId, "ui");
        if (!r.ok) return fail(r.message);
        const t = await getPageTranslation(itemId);
        return ok(`${r.cached ? "Already translated" : "Translated"} (${r.chars} characters).\n${(t?.text ?? "").slice(0, 3000)}`, { links: [{ label: "The page", href: `/pages/${itemId}` }], costUsd: r.costUsd });
      }),
    }),
  };

  const writes: ToolSet = Object.fromEntries(WRITE_TOOLS.map((name) => [name, tool({
        description: WRITE_TOOL_DESCRIPTIONS[name],
        // The union of the eleven schemas does not narrow per name; each is a plain z.object.
        inputSchema: WRITE_TOOL_INPUTS[name] as unknown as z.ZodType<Record<string, unknown>>,
      })]));

  return { ...reads, ...collectors, ...aiJobs, ...writes };
}
