"""Second read, step 5 (owner, 4 Nov 2026): one self-contained HTML page built only from <work>/report.json.
Usage: python3 -I scripts/research/reread-html.py <work dir> <out.html>"""
import json, sys, html

W, OUT = sys.argv[1], sys.argv[2]
r = json.load(open(f"{W}/report.json", encoding="utf8"))
data = json.dumps(r, ensure_ascii=False).replace("</", "<\\/")

PAGE = r"""<title>Belgium Drone Market Research</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap">
<style>
/* Layout: a field report. Summary figures, then market, events, next best action, account profiles; quotes in the page's own words. */
:root {
  --bg: #f6f7f2; --surface: #ffffff; --fg: #1b1f17; --muted: #5d6656; --line: #dfe3d6;
  --accent: #4d7c0f; --accent-soft: #ecf5dc; --warn: #9a5b00; --warn-soft: #fbefd9; --bad: #a3322a; --bad-soft: #f8e1de;
  --sans: "Public Sans", system-ui, -apple-system, "Segoe UI", sans-serif; --mono: "JetBrains Mono", ui-monospace, Menlo, monospace;
}
@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {
  --bg: #11140f; --surface: #181c15; --fg: #e8ecdf; --muted: #9aa48f; --line: #2b3125;
  --accent: #a3e635; --accent-soft: #23301a; --warn: #f2b45a; --warn-soft: #33270f; --bad: #f08a80; --bad-soft: #3a1c19; color-scheme: dark } }
:root[data-theme="dark"] {
  --bg: #11140f; --surface: #181c15; --fg: #e8ecdf; --muted: #9aa48f; --line: #2b3125;
  --accent: #a3e635; --accent-soft: #23301a; --warn: #f2b45a; --warn-soft: #33270f; --bad: #f08a80; --bad-soft: #3a1c19; color-scheme: dark }
body { background: var(--bg); color: var(--fg); font: 15px/1.55 var(--sans); }
.wrap { max-width: 1120px; margin: 0 auto; padding-block: 28px 64px; padding-left: max(16px, env(safe-area-inset-left, 0px)); padding-right: max(16px, env(safe-area-inset-right, 0px)); display: grid; gap: 40px; }
h1 { font-size: 30px; line-height: 1.15; margin: 0; text-wrap: balance; letter-spacing: -0.01em; }
h2 { font-size: 20px; margin: 0 0 4px; text-wrap: balance; }
h3 { font-size: 15px; margin: 0; }
p { margin: 0; max-width: 68ch; }
.lede { color: var(--muted); margin-top: 8px; }
.eyebrow { font: 500 11px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
section { display: grid; gap: 14px; min-width: 0; }
.figures { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1px; background: var(--line); border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
.fig { background: var(--surface); padding: 14px 16px; display: grid; gap: 2px; }
.fig b { font: 600 24px/1.1 var(--sans); font-variant-numeric: tabular-nums; }
.fig span { color: var(--muted); font-size: 13px; }
.tbl { overflow-x: auto; border: 1px solid var(--line); border-radius: 8px; background: var(--surface); }
table { border-collapse: collapse; width: 100%; font-size: 14px; }
th, td { text-align: left; padding: 9px 12px; border-bottom: 1px solid var(--line); vertical-align: top; }
th { font: 500 11px/1.3 var(--mono); letter-spacing: .06em; text-transform: uppercase; color: var(--muted); background: var(--bg); position: sticky; top: 0; }
tr:last-child td { border-bottom: 0; }
td.n { font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }
.chip { display: inline-block; font: 500 12px/1.6 var(--sans); padding: 0 8px; border-radius: 999px; background: var(--bg); border: 1px solid var(--line); margin: 1px 2px 1px 0; white-space: nowrap; }
.chip.ok { background: var(--accent-soft); border-color: transparent; color: var(--accent); }
.chip.warn { background: var(--warn-soft); border-color: transparent; color: var(--warn); }
.chip.bad { background: var(--bad-soft); border-color: transparent; color: var(--bad); }
.muted { color: var(--muted); }
.bar { display: grid; grid-template-columns: minmax(110px, 180px) 1fr 44px; gap: 10px; align-items: center; font-size: 14px; }
.bar i { display: block; height: 10px; border-radius: 3px; background: var(--accent); }
.bars { display: grid; gap: 6px; background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 14px 16px; }
.cols { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
.cols > * { min-width: 0; }
.controls { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
input[type=search], select { font: inherit; color: var(--fg); background: var(--surface); border: 1px solid var(--line); border-radius: 6px; padding: 7px 10px; min-width: 0; }
input[type=search] { flex: 1 1 240px; }
input:focus-visible, select:focus-visible, button:focus-visible, summary:focus-visible, a:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
details.acc { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; }
details.acc + details.acc { margin-top: 8px; }
details.acc > summary { cursor: pointer; padding: 12px 14px; display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: baseline; list-style: none; }
details.acc > summary::-webkit-details-marker { display: none; }
details.acc > summary h3 { flex: 1 1 260px; min-width: 0; }
.body { padding: 0 14px 14px; display: grid; gap: 12px; }
.topic { display: grid; gap: 8px; }
.q { border-left: 2px solid var(--line); padding: 2px 0 2px 12px; display: grid; gap: 3px; min-width: 0; }
.q .w { font-style: italic; overflow-wrap: anywhere; }
.q .en { color: var(--muted); font-size: 13.5px; overflow-wrap: anywhere; }
.q .meta { font: 12px/1.4 var(--mono); color: var(--muted); overflow-wrap: anywhere; }
.q .meta a { color: var(--accent); }
.q .vals { display: flex; flex-wrap: wrap; gap: 2px; }
a { color: var(--accent); }
.note { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 14px 16px; display: grid; gap: 8px; }
.note li { margin: 2px 0; }
ul { margin: 0; padding-left: 20px; }
.more { font: inherit; color: var(--accent); background: none; border: 1px solid var(--line); border-radius: 6px; padding: 7px 12px; cursor: pointer; justify-self: start; }
@media (prefers-reduced-motion: no-preference) { details.acc[open] > .body { animation: in .15s ease-out; } @keyframes in { from { opacity: .4 } to { opacity: 1 } } }
</style>
<div class="wrap">
  <header>
    <div class="eyebrow">Secura Intelligence · Belgium · second read, 4 Nov 2026</div>
    <h1>Belgium Drone Market Research</h1>
    <p class="lede" id="lede"></p>
    <p class="lede">Every fact below is a quote from a page we saved, checked word for word against that page. Nothing here is accepted in the app yet: anything not already accepted there is <b>Pending review</b>.</p>
  </header>
  <section aria-labelledby="h-fig"><h2 id="h-fig" class="eyebrow">Summary</h2><div class="figures" id="figures"></div></section>
  <section aria-labelledby="h-missed">
    <div><h2 id="h-missed">What the app's reader missed</h2><p class="lede">For each fact found in this read: did the app's reader leave a suggestion of the same kind on the same page, and what happened to it?</p></div>
    <div class="tbl"><table id="missed"></table></div>
  </section>
  <section aria-labelledby="h-comp">
    <div><h2 id="h-comp">Competitors</h2><p class="lede">Companies other than DJI that sell or run drones, docks, software or services to Belgian bodies, by number of Belgian accounts they are tied to. FlytBase and Secura are shown as our own.</p></div>
    <div class="tbl"><table id="comp"></table></div>
  </section>
  <section aria-labelledby="h-mkt">
    <h2 id="h-mkt">Docks, drones and stage</h2>
    <div class="cols">
      <div class="topic"><h3>Docks by vendor <span class="muted">(Belgian bodies)</span></h3><div class="bars" id="docks"></div></div>
      <div class="topic"><h3>Drone makers <span class="muted">(Belgian bodies)</span></h3><div class="bars" id="drones"></div></div>
      <div class="topic"><h3>Highest stage seen <span class="muted">(Belgian bodies)</span></h3><div class="bars" id="stages"></div></div>
      <div class="topic"><h3>Bodies flying drones or docks, by type</h3><div class="bars" id="segs"></div></div>
    </div>
    <div class="topic"><h3>Models named</h3><div class="tbl"><table id="models"></table></div></div>
  </section>
  <section aria-labelledby="h-ev">
    <div><h2 id="h-ev">Events</h2><p class="lede">Industry events named on the pages: drone, public-safety, police, fire and security fairs and conferences, with who spoke, exhibited or attended.</p></div>
    <div class="tbl"><table id="events"></table></div>
  </section>
  <section aria-labelledby="h-nba">
    <div><h2 id="h-nba">Next best action</h2><p class="lede">Each account against the lead rule: a Proven DJI dock fact, a champion, and SCUBA Tier 1 or 2. State from the app; "Pending review" marks a DJI dock seen in these pages but not yet accepted.</p></div>
    <div class="controls"><input type="search" id="nbaq" placeholder="Filter accounts" aria-label="Filter accounts"><select id="nbaf" aria-label="Show"><option value="all">All accounts with findings</option><option value="dji">DJI dock seen in pages</option><option value="comp">Competitor dock seen</option><option value="one">One step from a lead</option></select></div>
    <div class="tbl"><table id="nba"></table></div>
  </section>
  <section aria-labelledby="h-prof">
    <div><h2 id="h-prof">Account profiles</h2><p class="lede">Everything the pages say per body: drones, docks, competitors, events and stage, each with its quote and page. Bodies we do not hold yet are marked "Not in our accounts".</p></div>
    <div class="controls"><input type="search" id="pq" placeholder="Search a body, vendor, model or place" aria-label="Search profiles"><select id="pf" aria-label="Which bodies"><option value="be">Belgian bodies</option><option value="acc">In our accounts</option><option value="new">Not in our accounts</option><option value="out">Outside Belgium or unclear</option></select></div>
    <div id="profiles"></div>
    <button class="more" id="pmore" type="button">Show more</button>
  </section>
  <section aria-labelledby="h-meth">
    <h2 id="h-meth">Method and limits</h2>
    <div class="note" id="method"></div>
  </section>
</div>
<script id="data" type="application/json">__DATA__</script>
<script>
const R = JSON.parse(document.getElementById("data").textContent);
const C = R.counts, M = R.market;
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const n = (x) => (x ?? 0).toLocaleString("en-GB");
const TOPIC = { drone_use: "Drone use", dock: "Docks", competitor: "Competitors", event: "Events", stage: "Stage" };
const STAGE = { intent: "Intent", pilot: "Pilot", procurement: "Procurement", deployed: "Deployed", expanded: "Expanded", ended: "Ended", "not stated": "Not stated" };
const TYPE = { police_local: "Local police", police_national: "Federal police", fire: "Fire", emergency_management: "Civil protection / crisis", port_authority: "Port", corrections: "Prisons", regional_government: "Province / region", municipality: "Municipality", ems: "Ambulance / EMS", airport_operator: "Airport", ministry_of_interior: "Interior", search_and_rescue: "Search and rescue", environment_agency: "Environment", ministry_of_defence: "Defence", customs: "Customs" };

document.getElementById("lede").textContent = `${n(C.pages_read)} of ${n(C.pages_saved)} saved Belgian pages were read again, one AI agent per page, looking for drone use, docks, competitors, events and stage.`;
const figs = [[C.findings_kept, "facts found, quote checked"], [C.pages_with_findings, "pages with at least one fact"], [C.pages_with_findings_but_no_app_suggestion, "of them had no app suggestion at all"], [C.agencies_in_accounts, "of our accounts appear"], [C.agencies_not_in_accounts_belgian, "Belgian bodies not in our accounts"], [M.competitors.filter((c) => !(c.kinds.own)).length, "competitor companies named"], [R.events.length, "events named"]];
document.getElementById("figures").innerHTML = figs.map(([v, l]) => `<div class="fig"><b>${n(v)}</b><span>${esc(l)}</span></div>`).join("");

// What we missed
const ST = ["accepted", "pending review", "rejected", "not suggested", "no field in the app's reader"];
const byT = {}; R.missed.by_topic_status.forEach((x) => { (byT[x.topic] ??= {})[x.status] = x.n; });
const chipFor = { accepted: "ok", "pending review": "warn", rejected: "bad", "not suggested": "bad", "no field in the app's reader": "bad" };
document.getElementById("missed").innerHTML = `<thead><tr><th>Facts about</th>${ST.map((s) => `<th class="n">${esc(s === "no field in the app's reader" ? "No field in the app" : s[0].toUpperCase() + s.slice(1))}</th>`).join("")}<th class="n">Total</th></tr></thead><tbody>` +
  Object.keys(TOPIC).filter((t) => byT[t]).map((t) => { const row = byT[t]; const tot = ST.reduce((a, s) => a + (row[s] ?? 0), 0);
    return `<tr><td>${TOPIC[t]}</td>${ST.map((s) => `<td class="n">${row[s] ? `<span class="chip ${chipFor[s]}">${n(row[s])}</span>` : '<span class="muted">0</span>'}</td>`).join("")}<td class="n">${n(tot)}</td></tr>`; }).join("") + "</tbody>";

// Competitors
const KIND = { dock: "Docks", drone_maker: "Drone maker", integrator: "Integrator / dealer", software: "Software", services: "Services", counter_drone: "Counter-drone", own: "Our own", unstated: "Not stated" };
const REL = { supplier: "Supplier", trial: "Trial", consulted: "Invited to quote", tender_bidder: "Bidder", tender_winner: "Winner", partner: "Partner", mentioned: "Mentioned", unstated: "Not stated" };
const top = (o, map) => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<span class="chip">${esc(map[k] ?? k)} · ${v}</span>`).join("");
document.getElementById("comp").innerHTML = `<thead><tr><th>Company</th><th>What it is</th><th>Relation to Belgian bodies</th><th>Belgian accounts tied</th><th class="n">Sources</th></tr></thead><tbody>` +
  M.competitors.filter((c) => c.findings > 0).map((c) => `<tr><td><b>${esc(c.company)}</b>${c.kinds.own ? ' <span class="chip ok">Our own</span>' : ""}</td><td>${top(c.kinds, KIND)}</td><td>${top(c.relations, REL)}</td><td>${c.agencies.length ? c.agencies.slice(0, 8).map(esc).join(", ") + (c.agencies.length > 8 ? ` <span class="muted">+${c.agencies.length - 8} more</span>` : "") : '<span class="muted">none named</span>'}</td><td class="n">${c.n_origins}</td></tr>`).join("") + "</tbody>";

// Bars
const bars = (id, obj, label = (k) => k) => { const rows = Object.entries(obj).map(([k, v]) => [k, Array.isArray(v) ? v.length : v]).sort((a, b) => b[1] - a[1]).slice(0, 12); const max = Math.max(1, ...rows.map((x) => x[1]));
  document.getElementById(id).innerHTML = rows.length ? rows.map(([k, v]) => `<div class="bar"><span>${esc(label(k))}</span><i style="width:${(v / max) * 100}%" aria-hidden="true"></i><span class="n" style="text-align:right;font-variant-numeric:tabular-nums">${v}</span></div>`).join("") : '<span class="muted">None found</span>'; };
bars("docks", M.dock_by_vendor, (k) => (k === "Unknown" ? "Maker not named" : k));
bars("drones", M.drone_by_vendor);
bars("stages", M.agencies_by_highest_stage_seen, (k) => STAGE[k] ?? k);
bars("segs", M.drone_agencies_by_segment, (k) => TYPE[k] ?? (k === "not in our accounts" ? "Not in our accounts" : k));
document.getElementById("models").innerHTML = `<thead><tr><th>Model as written</th><th>Bodies</th><th class="n">Count</th></tr></thead><tbody>` + Object.entries(M.models).slice(0, 40).map(([m, a]) => `<tr><td>${esc(m)}</td><td>${a.slice(0, 6).map(esc).join(", ")}${a.length > 6 ? ` <span class="muted">+${a.length - 6}</span>` : ""}</td><td class="n">${a.length}</td></tr>`).join("") + "</tbody>";

// Events
const ROLE = { speaker: "Speaker", moderator: "Moderator", exhibitor: "Exhibitor", attendee: "Attendee", organiser: "Organiser", sponsor: "Sponsor" };
document.getElementById("events").innerHTML = `<thead><tr><th>Event as written</th><th>Date and place</th><th>People and bodies</th><th class="n">Sources</th></tr></thead><tbody>` +
  R.events.map((e) => `<tr><td><b>${esc(e.event)}</b><div class="muted" style="font-size:13px">${e.cites[0] ? `<a href="${esc(e.cites[0].url)}" target="_blank" rel="noopener">source</a>` : ""}</div></td><td>${esc([e.dates.join(", "), e.places.join(", ")].filter(Boolean).join(" · ")) || '<span class="muted">not stated</span>'}</td><td>${e.people.map((p) => `<span class="chip">${esc(p.person)}${p.role ? " · " + esc(ROLE[p.role] ?? p.role) : ""}</span>`).join("")} ${e.agencies.map(esc).join(", ")}</td><td class="n">${e.n_origins}</td></tr>`).join("") + "</tbody>";

// Next best action
const nbaRows = () => { const q = document.getElementById("nbaq").value.toLowerCase(), f = document.getElementById("nbaf").value;
  return R.next_steps.filter((x) => x.n_findings > 0 || x.missing.length < 3).filter((x) => !q || x.name.toLowerCase().includes(q))
    .filter((x) => f === "all" || (f === "dji" && x.dji_dock_seen) || (f === "comp" && x.competitor_dock_seen) || (f === "one" && x.missing.length === 1)); };
const drawNba = () => { const rows = nbaRows();
  document.getElementById("nba").innerHTML = `<thead><tr><th>Account</th><th>Type</th><th>Docks seen in pages</th><th>Stage seen</th><th>Still missing for a lead</th><th class="n">Facts</th></tr></thead><tbody>` +
    (rows.length ? rows.slice(0, 150).map((x) => `<tr><td><b>${esc(x.name)}</b>${x.region ? `<div class="muted" style="font-size:13px">${esc(x.region)}</div>` : ""}</td><td>${esc(TYPE[x.agency_type] ?? x.agency_type)}</td><td>${x.dock_vendors.map((v) => `<span class="chip ${v === "DJI" ? "ok" : v === "Unknown" ? "" : "warn"}">${esc(v === "Unknown" ? "Maker not named" : v)}</span>`).join("") || '<span class="muted">none</span>'}</td><td>${x.stages_seen.map((s) => `<span class="chip">${STAGE[s]}</span>`).join("") || '<span class="muted">not stated</span>'}</td><td>${x.missing.length ? x.missing.map((m) => `<span class="chip ${m.includes("Pending review") ? "warn" : "bad"}">${esc(m)}</span>`).join("") : '<span class="chip ok">Meets the lead rule</span>'}</td><td class="n">${x.n_findings}</td></tr>`).join("") : '<tr><td colspan="6" class="muted">No accounts match this filter.</td></tr>') + "</tbody>"; };
document.getElementById("nbaq").addEventListener("input", drawNba); document.getElementById("nbaf").addEventListener("change", drawNba); drawNba();

// Profiles
let shown = 30;
const fieldChips = (r) => ["vendor", "model", "count", "site", "use", "operator", "company", "kind", "product", "relation", "event", "place", "person", "role", "stage", "subject"].filter((k) => r[k]).map((k) => `<span class="chip">${esc(k === "stage" ? STAGE[r[k]] : k === "kind" ? KIND[r[k]] ?? r[k] : k === "relation" ? REL[r[k]] ?? r[k] : k === "role" ? ROLE[r[k]] ?? r[k] : r[k])}</span>`).join("");
const quote = (r) => { const c = r.cite; return `<div class="q"><div class="vals">${fieldChips(r)}${c.past ? '<span class="chip">Past</span>' : ""}</div><div class="w">“${esc(c.words)}”</div>${c.en ? `<div class="en">${esc(c.en)}</div>` : ""}<div class="meta"><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.url.replace(/^https?:\/\/(www\.)?/, "").slice(0, 70))}</a>${c.date ? ` · date in the words: ${esc(c.date)}` : c.publish_date ? ` · seen in an article from ${esc(c.publish_date)}` : ""}${c.wayback ? " · archive copy" : ""}</div></div>`; };
const profMatch = (p, q, f) => (f === "be" ? p.belgian : f === "acc" ? !!p.account_id : f === "new" ? p.belgian && !p.account_id : !p.belgian) && (!q || JSON.stringify([p.name, p.names_seen, p.dock_vendors, p.drone_vendors, p.models, p.region]).toLowerCase().includes(q));
const drawProfiles = () => { const q = document.getElementById("pq").value.toLowerCase(), f = document.getElementById("pf").value;
  const list = R.profiles.filter((p) => profMatch(p, q, f));
  document.getElementById("profiles").innerHTML = list.length ? list.slice(0, shown).map((p) => `<details class="acc"><summary><h3>${esc(p.name)}</h3>${p.account_id ? "" : '<span class="chip warn">Not in our accounts</span>'}${p.dock_vendors.map((v) => `<span class="chip ${v === "DJI" ? "ok" : v === "Unknown" ? "" : "warn"}">Dock: ${esc(v === "Unknown" ? "maker not named" : v)}</span>`).join("")}${p.stages_seen.length ? `<span class="chip">${STAGE[p.stages_seen.at(-1)]}</span>` : ""}<span class="muted" style="font-size:13px">${p.n_origins} source${p.n_origins === 1 ? "" : "s"}</span></summary><div class="body">${p.names_seen.length > 1 || (p.names_seen[0] && p.names_seen[0] !== p.name) ? `<div class="muted" style="font-size:13px">Written on the pages as: ${p.names_seen.map(esc).join(" · ")}</div>` : ""}${Object.keys(TOPIC).filter((t) => p[t]?.length).map((t) => `<div class="topic"><div class="eyebrow">${TOPIC[t]} · ${p[t].length}</div>${p[t].map(quote).join("")}</div>`).join("")}</div></details>`).join("") : '<p class="muted">No bodies match this search.</p>';
  document.getElementById("pmore").hidden = list.length <= shown; };
document.getElementById("pq").addEventListener("input", () => { shown = 30; drawProfiles(); }); document.getElementById("pf").addEventListener("change", () => { shown = 30; drawProfiles(); });
document.getElementById("pmore").addEventListener("click", () => { shown += 40; drawProfiles(); }); drawProfiles();

// Method
const unmatched = R.profiles.filter((p) => p.belgian && !p.account_id).length;
document.getElementById("method").innerHTML = `<ul>
<li>Pages: every page a Belgian research source saved (${n(C.pages_saved)}). Pages with any drone, dock, vendor or event word were read: ${n(C.pages_read)}. The other pages had none of those words and were not read.</li>
<li>One AI agent read one page, and only that page, with fixed rules: exact quotes only, values inside the quote, "will" and "plans to" never mean deployed, a date only when the words state it.</li>
<li>Code then checked every fact: the quote is on the saved page, and the company, event, person and agency are shown. A detail that fails (stage, vendor, model, count, date) is removed, and the fact is kept without it.</li>
<li>Bodies are matched to our accounts by name, alias, zone name or acronym; fire never matches police and a list of zones never matches one zone. ${n(unmatched)} Belgian bodies are not in our accounts, and ${n(C.findings_agency_unclear)} facts name no specific body.</li>
<li>Counts are bodies or sources (one story copied across sites counts once), never a score. Market counts include only Belgian bodies.</li>
<li>This read wrote nothing to the app. Turning these facts into app suggestions is a separate step.</li></ul>`;
</script>"""
open(OUT, "w", encoding="utf8").write(PAGE.replace("__DATA__", data))
print(f"wrote {OUT} ({len(PAGE) + len(data):,} bytes)")
