# The Europe brief: findings first, leads, evidence sections, method and sources at the back.
# Format stays fixed; every number and list is computed from the exports in core.py. Copy follows the human-writing skill:
# plain words, no dashes, no coined labels. Run through run.sh.
import collections, html, math, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import core as C

CN = C.CN
e = lambda s: html.escape("" if s is None else str(s), quote=True)
CITED = []

def fdate(iso):
    m = re.match(r"(\d{4})-(\d{2})-(\d{2})", str(iso or ""))
    return f'{int(m[3])} {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][int(m[2]) - 1]} {m[1]}' if m else ""

def norm(t):
    return re.sub(r"\W+", "", (t or "").lower())

def undash(t):
    return re.sub(r"\s*[—–]\s*", ", ", t or "")

def cite(cc, url):
    if url:
        CITED.append((cc, url))

def link(url, label=None):
    if not url or url.startswith("secura://"):
        return e(label or "Saved in Secura Intelligence")
    return '<a href="' + e(url) + '" target="_blank" rel="noopener">' + e(label or C.host(url)) + "</a>"

def quote(en, q, url, date, cc=None):
    en, q = (en or "").strip(), (q or "").strip()
    main = en or q
    orig = q if (en and q and norm(en) != norm(q)) else ""
    cite(cc, url)
    when = (" · " + fdate(date)) if date else ""
    return "<blockquote><p>" + e(undash(main)) + "</p>" + (('<p class="orig">' + e(orig) + "</p>") if orig else "") + "<cite>" + link(url) + when + "</cite></blockquote>"

CHIP = {"Verified": "ok", "Likely": "mid", "Single weak source": "low", "Conflicting": "bad"}
def chip(c, by_hand=False):
    return '<span class="chip ' + CHIP.get(c, "low") + '">' + e(c) + "</span>" + (' <span class="muted small">Set by hand</span>' if by_hand else "")

def ev_word(x):
    """Evidence word for an agency's best dock fact; a hand-set Verified says so (owner, 10 Nov 2026)."""
    w = x["best"]["confidence"]
    return w + (", set by hand" if x["best"].get("by_hand") else "")

def person_li(p, cc):
    u = (p.get("source") or {}).get("url") if isinstance(p.get("source"), dict) else p.get("url")
    cite(cc, u)
    return "<li><b>" + e(p["name"]) + "</b>, " + e(p.get("role_as_written") or p.get("role") or "") + ((" · " + link(u, "source")) if u else "") + "</li>"

def plural(n, one, many):
    return f"{n} {one if n == 1 else many}"

def by_country(items, render, open_first=0, label=lambda n: f"{n}"):
    """Group items by country, then agency type. render(list) returns the inner html for one agency type."""
    g = collections.defaultdict(lambda: collections.defaultdict(list))
    for x in items:
        g[x["cc"]][x["type"]].append(x)
    out = []
    for i, cc in enumerate(sorted(g, key=lambda c: (-sum(len(v) for v in g[c].values()), CN.get(c, c)))):
        inner = "".join('<h4 class="tg">' + e(t) + "</h4>" + render(g[cc][t]) for t in sorted(g[cc], key=C.tsort_key))
        n = sum(len(v) for v in g[cc].values())
        out.append('<details class="cty"' + (" open" if i < open_first else "") + "><summary><span>" + e(CN.get(cc, cc)) + '</span><span class="muted small">' + e(label(n)) + "</span></summary><div>" + inner + "</div></details>")
    return "".join(out) or '<p class="muted">None yet.</p>'

_HELP_N = [0]
def th(h, cls=""):
    """A column header. h is a label, or (label, what the column means) to add a ? that explains it on hover, focus or tap."""
    c = (' class="' + cls + '"') if cls else ""
    if isinstance(h, tuple):
        _HELP_N[0] += 1
        hid = "help" + str(_HELP_N[0])
        return ("<th" + c + ">" + e(h[0]) + ' <span class="help"><button type="button" class="q" aria-label="What ' + e(h[0]) + ' means" aria-describedby="' + hid + '">?</button>'
                + '<span class="tip" role="tooltip" id="' + hid + '">' + e(h[1]) + "</span></span></th>")
    return "<th" + c + ">" + e(h) + "</th>"

def table(head, rows):
    return '<div class="tbl"><table><thead><tr>' + "".join(th(h) for h in head) + "</tr></thead><tbody>" + "".join(rows) + "</tbody></table></div>"

SECTIONS = []
def section(sid, title, body, lede=None):
    SECTIONS.append((sid, title))
    return '<section id="' + sid + '"><h2>' + e(title) + "</h2>" + (('<p class="lede2">' + lede + "</p>") if lede else "") + body + "</section>"

EU = C.H["europe"]
ST = C.D["stages"]["europe"]
BS = C.BS
TOP, LEFT, NOMAKER, COMPET = C.TOP, C.LEFT_OUT, C.NOMAKER, C.COMPET
n_top = len(TOP)
parts = []

# ---------------------------------------------------------------- 1 findings
n_citymesh = sum(1 for x in COMPET if "Citymesh" in x["vendors"])
dji_v_ff = [x for x in LEFT if x["best"]["confidence"] == "Verified"]
dji_v_open = [x for x in TOP if x["best"]["confidence"] == "Verified"]
single = [x for x in TOP + LEFT if x["best"]["confidence"] != "Verified"]
single_open = [x for x in TOP if x["best"]["confidence"] != "Verified"]
names = lambda xs: ", ".join(x["agency"] for x in xs)
ch_rule = [r for r in C.CH.get("rows", []) if r["level"] in ("ban", "restriction")]
findings = [
    (f"{C.DJI_V} agencies have a Verified DJI dock. {len(dji_v_ff)} of them are already with sales.",
     f"{names(dji_v_open) or 'None'} {'is' if len(dji_v_open) == 1 else 'are'} the open {'one' if len(dji_v_open) == 1 else 'ones'}. The rest sit in FlytForce: {names(dji_v_ff)}."),
    (f"{len(single)} more agencies name a DJI dock that is not Verified yet.",
     f"Most rest on a news story, a trade article or a video. One official page each turns them into Verified DJI docks. {len(single_open)} of them are not in FlytForce and are in the top leads."),
    (f"Citymesh runs the docks at {n_citymesh} Belgian agencies.",
     "The provider owns the drone and the station, and often flies it. Skyflow, Azur Drones and Mapture.ai run the same model in Germany, France and the Netherlands. These agreements end: Zone 1 ended its Citymesh deal in June 2026 and Genk did not continue its trial."),
    ("National programmes decide who sells.",
     "Six UK forces fly drones as first responders on over £11m of Home Office money, with eight more joining. Norway's police drone lot is worth NOK 150M and Equipnor, ELEFUN and Nokia hold it. Sweden's police are rolling out docks across the country. In these markets the framework picks the dock."),
    (f"{len(ch_rule)} countries have a binding rule that can keep Chinese drones out of some public buyers.",
     "Lithuania's procurement law is the only one that names China and covers civil public buyers. The others are general security or home-market clauses, such as Switzerland's army Blue Label and Türkiye's 15% domestic preference. Most of Europe has no rule at all."),
]
fl = "".join("<li><h3>" + e(h) + "</h3><p>" + e(b) + "</p></li>" for h, b in findings)
parts.append(section("findings", "What we found", '<ol class="find">' + fl + "</ol>"))

# ---------------------------------------------------------------- 2 docks by country (chart)
segs = [("dji_v", "Verified DJI dock", "var(--c1)"), ("dji_1", "DJI dock, not Verified yet", "var(--c2)"), ("nomaker", "Dock, maker not named", "var(--c3)"), ("compet", "Competitor dock", "var(--c4)")]
order = sorted(C.BYCC, key=lambda c: -sum(C.BYCC[c].values()))
mx = max([sum(C.BYCC[c].values()) for c in order] or [1])
LW, BW, RH = 130, 440, 26
svg = []
for i, c in enumerate(order):
    y, x = i * RH + 6, LW
    for k, _, col in segs:
        v = C.BYCC[c].get(k, 0)
        if v:
            w = BW * v / mx
            svg.append(f'<rect x="{x:.1f}" y="{y}" width="{max(w - 1.5, 1):.1f}" height="16" rx="2" fill="{col}"><title>{e(CN[c])}: {v}</title></rect>')
            x += w
    svg.append(f'<text class="lb" x="{LW - 10}" y="{y + 12.5}" text-anchor="end">{e(CN[c])}</text><text class="vl" x="{x + 6:.1f}" y="{y + 12.5}">{sum(C.BYCC[c].values())}</text>')
chart = f'<svg viewBox="0 0 {LW + BW + 40} {len(order) * RH + 10}" role="img" aria-label="Agencies with a dock, by country">{"".join(svg)}</svg>'
legend = "".join('<span><i style="background:' + col + '"></i>' + e(lab) + "</span>" for _, lab, col in segs)
parts.append(section("docks", "Docks by country", f'<div class="chart"><p><b>Agencies with a dock, by type of dock</b></p><p class="muted small">n={C.DOCK_AGENCIES} agencies. Each counts once, by its strongest dock fact.</p>{chart}<div class="legend">{legend}</div></div>'))

# ---------------------------------------------------------------- 3 top leads
# Next steps and notes below come from the Kundlis of 10 Nov 2026 (docs/research/eu/kundli/<slug>.md, sections 1, 7 and 8).
NEXT = {
    "British Transport Police": "Contact Simon Bachelor, head of the drones programme. BTP owns and flies 10+ DJI Dock 3 boxes at seven sites and plans up to 14, with a new flight operations room in London. iRed is the DJI dealer on the call-off, which runs to 2 Sep 2028.",
    "Kristiansandsregionen brann og redning IKS": "Approach Glenn Lunden, who leads the drone-in-a-box project, with a plan for KBR to run its own docks. UAS Norway holds the flight permit and trains Norway's fire services, so it is also a route to the next ones.",
    "Police Commissioner for Northeast Iceland": "Approach Bergur Jónsson. Eight DJI Dock 3 units have been in service across the district since June 2026. Offer help with the numbers the trial's year-one report has to show.",
    "Hamburg Police": "Get one police or city page that names the DJI Dock 3, then approach Sebastian Krause, who runs the trailer test. The police chief plans drones on station roofs to replace the helicopters, inside a 60 million euro package to 2030.",
    "Sant Josep de sa Talaia Town Council": "Approach José Antonio Granados, chief of the local police, who runs the six bases. Wolf Avionic built the network: find out which software it runs first.",
    "Municipality of Breda": "Not a lead. Mapture ran the Dock 2 test for the city and it ended in December 2024. Ask Hans Nouwens, Bredata project leader, about the city-centre plans and the ban on Chinese-made cameras at Hazeldonk.",
    "Province of Noord-Holland": "Not a lead yet: the province gives the site and runs the evaluation, Rijkswaterstaat owns and flies the drone. After the evaluation at the end of 2026, ask about a box of its own in 2027. Buyer: Jeroen Olthof, Gedeputeerde Mobiliteit.",
    "Rijkswaterstaat (Directorate-General for Public Works and Water Management)": "Approach Ariea Vermeulen about testing several drone boxes at once under Drone2Go in 2026. The Kooysluis trial runs to April or May 2027, with Dronebotics' own software.",
    "Sant Antoni de Portmany Town Council": "Not a lead. The dock is one line in a tourist-tax project and no purchase is published. Watch for the order, and approach Tomás Monzó, chief of the local police, before he writes the specification.",
    "Calabria Region": "Reach Marco Angilletti, technical owner of the hub project, and Raffaele Mangiardi before the 5 million euro hub tender (OIS) is written. Dron-e already supports the Control Room and lists FlytBase as a partner.",
    "Bohemian Switzerland National Park Administration": "Approach Jaroslav Hocko, the fire prevention officer who runs the drones. The park got money on 1 Oct 2026 to buy new docking stations.",
    "Tatra Volunteer Mountain Rescue": "Approach Marcin Józefowicz before the 2027 season. TOPR owns one Dock 3, liked a six-month test of lent docks, and names Kasprowy Wierch and huts in two valleys as its next sites.",
    "Bodzanowice Volunteer Fire Brigade": "No unit member is named on a saved page. Go through Michał Junik of SNH Group, the dealer who delivered and trained, or Wojciech Wiecha, the gmina fire commander. Eight firefighters finish pilot training in late 2026.",
    "Lipowa Municipality": "Go through SNH Group, the dealer, or Jan Binda, the gmina fire commander. The EU project that paid for the dock runs to 30 Sep 2027.",
    "Croatian Mountain Rescue Service": "Not a lead yet. Send Filip Biočić, head of the drone department, Dock 4 material with TOPR's results as a peer reference.",
    "Fire and Rescue Corps": "Not a lead. The dock was the DJI importer TELINK's one-day demo on 21 May 2024. HaZZ bought three FlyCart 30 in 2026: watch the ministry's orders page for a dock order.",
}
EXTRA = {
    "Province of Noord-Holland": [("The drone flies no further than 2 kilometres from its base station at the Kooysluis, because this is a trial.", "omdat het om een proef gaat vliegt die drone niet verder dan 2 kilometer vanuit zijn basisstation bij de Kooysluis", "https://www.noord-holland.nl/Actueel/Archief/2025/November_2025/Succesvolle_proef_met_drone_voor_incidenten_krijgt_vervolg", "2025-11-24")],
    "Rijkswaterstaat (Directorate-General for Public Works and Water Management)": [("Rijkswaterstaat is testing a drone box, which serves as a charging point and a take-off and landing platform for the drone", "", "https://www.rijkswaterstaat.nl/en/news/archive/2026/02/rijkswaterstaat-tests-remotely-operated-drones-for-faster-incident-response", "2026-02-11")],
}
NOTE = {
    "Province of Noord-Holland": "The province's own page confirms the trial and its base station. It names no maker. Trade pages name a DJI Dock 2; the supplier says it delivered a DJI Dock 3 for the follow-up phase.",
    "Rijkswaterstaat (Directorate-General for Public Works and Water Management)": "Rijkswaterstaat's own page confirms the drone box and names no maker. Two trade pages say DJI Dock 2; the supplier Dronebotics says DJI Dock 3 with a Matrice 4TD for the follow-up phase.",
    "Hamburg Police": "Two newspapers (WELT, Bild) show the dock trailer and name DJI. No police or city page confirms it yet.",
    "Kristiansandsregionen brann og redning IKS": "KBR's own 2024 annual report confirms a drone-in-a-box on the Kristiansand station roof. Only DJI's own material names the Dock 2. UAS Norway runs the flights, and we found no KBR purchase.",
    "Calabria Region": "The ENAC authorisation for the DJI Matrice 3DT ran from 18 Jul 2025 to 31 Jul 2026. No page names a dock model or site, so a dock in use today is not proven.",
    "Police Commissioner for Northeast Iceland": "The police commissioner's letter of 5 Sep 2025 names the DJI Dock 3 and FlightHub 2 on premises. The police own and fly the docks.",
    "Bohemian Switzerland National Park Administration": "The park's own pages show two drone stations flown by its staff. The DJI model comes from a dealer post only.",
    "Bodzanowice Volunteer Fire Brigade": "Gmina Olesno bought two drones with thermal cameras on a TED tender. The DJI Dock 3 appears only in the delivery reports.",
    "Sant Josep de sa Talaia Town Council": "The town's own page shows six autonomous bases. Two local newspapers name the DJI Dock 3; the town does not.",
    "Croatian Mountain Rescue Service": "HGSS tested a prototype DJI Dock 4 for DJI before launch. No page shows it kept a dock or plans to buy one.",
}
SHORT = {"Rijkswaterstaat (Directorate-General for Public Works and Water Management)": "Rijkswaterstaat", "Kristiansandsregionen brann og redning IKS": "Kristiansand fire service (KBR)"}
def model_of(x):
    for r in sorted(x["dji_docks"], key=lambda r: -C.CONF_RANK.get(r["confidence"], 0)):
        m = " ".join(v for v in [r.get("vendor_as_written"), r.get("model_as_written")] if v and v != "Unknown")
        if m:
            return ("DJI " + m).replace("DJI DJI", "DJI") if not m.startswith("DJI") else m.replace("DJI DJI", "DJI")
    return "DJI dock"
def lead_card(i, x):
    docks = sorted(x["dji_docks"], key=lambda r: -C.CONF_RANK.get(r["confidence"], 0))[:2]
    q = "".join(quote((r.get("source") or {}).get("en"), (r.get("source") or {}).get("quote"), (r.get("source") or {}).get("url"), (r.get("source") or {}).get("date"), x["cc"]) for r in docks)
    q += "".join(quote(a, b, c, d, x["cc"]) for a, b, c, d in EXTRA.get(x["agency"], []))
    if x["agency"] in NOTE:
        q += '<p class="note">' + e(NOTE[x["agency"]]) + "</p>"
    ppl = "".join(person_li(p, x["cc"]) for p in x["people"]) or '<li class="muted">Nobody named on a saved page yet.</li>'
    return ('<article class="lead"><header><span class="rank">' + str(i) + "</span><div><h3>" + e(SHORT.get(x["agency"], x["agency"])) + '</h3><p class="muted">' + e(CN[x["cc"]]) + " · " + e(x["type"]) + " · " + e(model_of(x)) + "</p></div></header>"
            + q + '<div class="who"><h4>Who to contact</h4><ul>' + ppl + "</ul></div>" + (('<p class="next"><b>Next step.</b> ' + e(NEXT[x["agency"]]) + "</p>") if x["agency"] in NEXT else "") + "</article>")
leads_html = "".join(lead_card(i, x) for i, x in enumerate(TOP, 1))
nobody = [SHORT.get(x["agency"], x["agency"]) for x in TOP if not x["people"]]
parts.append(section("leads", "Top leads", leads_html, f"A saved page names a DJI dock at each agency, and none is in FlytForce. Ranked by dock evidence, then by whether we can name a person. {sum(1 for x in TOP if x['people'])} of the {n_top} have someone to contact."))

# ---------------------------------------------------------------- 4 pilots and purchases that name a DJI dock
OFFICIAL = {"Tender or award notice", "Official text, pasted", "Council or agency record"}
def what_named(d):
    w = (d.get("q") or "") + " " + (d.get("en") or "")
    return "DJI dock" if re.search(r"dock", w, re.I) else "Dock drone (Matrice 4TD, 3TD, 4D)"
def paper_rows(items):
    rows = []
    for p in items:
        d = sorted(p["docs"], key=lambda d: (d["kind"] not in OFFICIAL, -C.CONF_RANK.get(d["conf"], 0)))[0]
        rows.append("<tr><td><b>" + e(p["agency"]) + "</b>" + ('<span class="tag">In FlytForce</span>' if p["ff"] else "") + "</td><td>" + e(p["stage"]) + "</td><td>" + e(what_named(d)) + "</td><td>" + e(d["kind"]) + " " + chip(d["conf"]) + "</td><td>" + quote(d["en"], d["q"], d["url"], d["date"], p["cc"]) + "</td></tr>")
    return table(["Agency", "Stage", "What is named", "Document", "The words"], rows)
paper_off = [p for p in C.PAPER if any(d["kind"] in OFFICIAL for d in p["docs"])]
paper_press = [p for p in C.PAPER if p not in paper_off]
body = ("<h3>Named in a tender, award, invoice or council record (" + str(len(paper_off)) + ")</h3>" + by_country(paper_off, paper_rows, open_first=99, label=lambda n: plural(n, "agency", "agencies"))
        + "<h3>Named in press or vendor material only (" + str(len(paper_press)) + ")</h3>" + by_country(paper_press, paper_rows, label=lambda n: plural(n, "agency", "agencies")))
parts.append(section("pilots", "Pilots and purchases that name a DJI dock", body, "Agencies testing or buying, where the words on the page name a DJI dock or a drone built for one. Agencies already in FlytForce are marked, not removed, because the documents still show how the market buys."))

# ---------------------------------------------------------------- 5 planned deployments
PLAN_DOCK = re.compile(r"dock|drone.?in.?a.?box|dronebox|drone.?box|droneboks|drohnenbox|dockingstation|docking station|hangar|dronestasjon|station d'accueil|dronehaven|basisstation|base station", re.I)
plans = [dict(p, docky=bool(PLAN_DOCK.search(((p.get("source") or {}).get("quote") or "") + " " + ((p.get("source") or {}).get("en") or "")))) for p in C.plan_rows]
dock_plans = [p for p in plans if p["docky"]]
def plan_rows(items):
    return table(["Agency", "Confidence", "What the page says"], ["<tr><td><b>" + e(p["agency"]) + "</b></td><td>" + chip(p["confidence"]) + "</td><td>" + quote((p.get("source") or {}).get("en"), (p.get("source") or {}).get("quote"), (p.get("source") or {}).get("url"), (p.get("source") or {}).get("date"), p["cc"]) + "</td></tr>" for p in items])
pc = collections.Counter(p["cc"] for p in plans)
body = ("<h3>Plans that name a dock (" + str(len(dock_plans)) + ")</h3>" + by_country(dock_plans, plan_rows, open_first=99, label=lambda n: plural(n, "plan", "plans"))
        + "<h3>All drone plans, by country</h3>" + by_country([p for p in plans if not p["docky"]], plan_rows, label=lambda n: plural(n, "plan", "plans")))
parts.append(section("planned", "Planned deployments", body, f"{len({p['account_id'] for p in plans})} agencies say on a saved page what they will do next with drones ({', '.join(CN[c] + ' ' + str(v) for c, v in pc.most_common(5))}). A plan never counts as a deployment."))

# ---------------------------------------------------------------- 6 buying signals
tc = BS["tender_counts"]
tc_rows = ["<tr><td><b>" + e(CN.get(c, c)) + '</b></td><td class="r"><b>' + str(len(C.DOCK_TENDERS.get(c, []))) + '</b></td><td class="r">' + f'{v["tenders"]:,}' + '</td><td class="r">' + f'{v["awarded"]:,}' + "</td></tr>" for c, v in sorted(tc.items(), key=lambda kv: (-len(C.DOCK_TENDERS.get(kv[0], [])), -kv[1]["tenders"])) if v["tenders"]]
dt_items = [dict(x, cc=cc, type="Dock notices") for cc, xs in C.DOCK_TENDERS.items() for x in xs]
def dt_rows(items):
    rows = []
    for x in items:
        cite(x["cc"], x.get("url"))
        amt = f'{int(x["amount"]):,}' if isinstance(x.get("amount"), (int, float)) and x["amount"] else ""
        rows.append("<tr><td><b>" + e(x["buyer"]) + "</b></td><td>" + e(undash(x.get("title") or "")) + '<span class="muted small" style="display:block">' + link(x.get("url"), x.get("reference") or "Notice") + ((" · " + str(x["notices"]) + " notices") if x.get("notices", 1) > 1 else "") + "</span></td><td>" + fdate(x.get("published_on")) + '</td><td class="r">' + amt + "</td><td>" + e({"open": "No award yet", "awarded": "Awarded"}.get(x.get("lifecycle"), x.get("lifecycle") or "")) + "</td></tr>")
    return table(["Buyer", "Notice", "Published", "Value", "Status"], rows)
n_open_dock = sum(1 for x in dt_items if x.get("lifecycle") == "open")
body = ("<h3>Dock tenders (" + str(len(dt_items)) + ")</h3>" + by_country(dt_items, dt_rows, open_first=99, label=lambda n: plural(n, "notice", "notices"))
        + '<p class="muted small">' + str(C.DROPPED_TEST_CENTRE) + " notices that only name Ostend's test centre called Drone Dock are left out. It is a place name, not a dock.</p>"
        + "<h3>What we read</h3>"
        + table(["Country",
                 ("Dock notices", "Tender notices that buy a drone dock or drone-in-a-box, after removing duplicates and the Ostend test centre. These are the ones that matter."),
                 ("Drone tenders read", "Every public tender notice we read that mentions drones, from TED and the national portals. Counts notices, not tenders: one tender can have several notices."),
                 ("Of those, awarded", "Drone tender notices that name a winning supplier.")], tc_rows))
parts.append(section("signals", "Buying signals", body, f"{len(dt_items)} tender notices buy a drone dock, {n_open_dock} of them with no award yet. To find them we read {BS['europe']['tenders']:,} drone tender notices across Europe."))

# ---------------------------------------------------------------- 7 watch list, 8 already with sales
def watch_rows(items, provider=False):
    rows = []
    for x in items:
        s = x["best"].get("source") or {}
        cite(x["cc"], s.get("url"))
        who = "; ".join(p["name"] + " (" + (p.get("role_as_written") or "") + ")" for p in x["people"]) or "Nobody named yet"
        rows.append("<tr><td><b>" + e(x["agency"]) + "</b></td>" + (("<td>" + e(", ".join(x["vendors"])) + "</td>") if provider else "") + "<td>" + e(who) + "</td><td>" + link(s.get("url")) + "</td></tr>")
    return table(["Agency"] + (["Provider"] if provider else []) + ["Who we know", "Source"], rows)
body = ("<h3>Dock, maker not named (" + str(len(NOMAKER)) + ")</h3><p>If the maker is DJI, the agency moves into the top leads. Oslo is the likeliest: the Norwegian police buy the DJI Dock 3.</p>" + by_country(NOMAKER, watch_rows, open_first=99, label=lambda n: plural(n, "agency", "agencies"))
        + "<h3>Competitor docks (" + str(len(COMPET)) + ")</h3><p>Not leads under the DJI rule. Watch them for the end of a provider agreement or trial.</p>" + by_country(COMPET, lambda xs: watch_rows(xs, True), label=lambda n: plural(n, "agency", "agencies"))
        + '<p class="muted small">None of these agencies is in FlytForce. People who are FlytForce contacts are left out.</p>')
parts.append(section("watch", "Watch list", body))
left_rows = ["<tr><td>" + e(CN[x["cc"]]) + "</td><td><b>" + e(x["agency"]) + "</b></td><td>" + chip(x["best"]["confidence"], x["best"].get("by_hand", False)) + "</td><td>" + e(x["ff"]) + "</td></tr>" for x in LEFT]
parts.append(section("sales", "Already with sales", table(["Country", "Agency", "DJI dock", "In FlytForce"], left_rows), "These agencies have DJI dock evidence too, but FlytForce already holds them."))

PROOF = {"quoted": "Quoted", "speaking": "Speaking", "named_in_case_study": "Named", "filmed": "Filmed", "posting": "Posting", "signing": "Signing"}
champ_acc = []
for aid, ppl in C.leads_by_acc.items():
    a_ = C.ACC.get(aid)
    if a_ and ppl:
        champ_acc.append({"account_id": aid, "cc": a_["country_code"], "type": C.tlabel(a_.get("agency_type")), "agency": a_["canonical_name"], "people": ppl, "ff": C.in_flytforce(aid), "dji": aid in C.by_acc and C.by_acc[aid]["dji"]})
CHECK = {c["person_id"]: c for c in C.load(os.path.join(C.TEXT, "champ-check.json"), []) if c.get("person_id")}
VERDICT = {"champion": ("Meets both tests", "ok", 0), "influencer_no_voice": ("Has power, no pro-drone words yet", "mid", 1), "voice_no_power": ("In favour, no buying power", "low", 2),
           "unclear": ("Unclear", "low", 3), "not_a_fit": ("Not a fit", "bad", 4)}
def verdict_of(p):
    c = CHECK.get(p.get("person_id"))
    return (c["verdict"] if c and c.get("verdict") in VERDICT else None), c
def champ_rows(items):
    rows = []
    for x in sorted(items, key=lambda x: (not x["dji"], min(VERDICT.get(verdict_of(p)[0], ("", "", 9))[2] for p in x["people"]), x["agency"])):
        rows.append('<tr class="ag"><td colspan="4"><b>' + e(x["agency"]) + "</b>" + (' <span class="tag">DJI dock</span>' if x["dji"] else "") + (' <span class="tag">In FlytForce</span>' if x["ff"] else "") + "</td></tr>")
        for p in sorted(x["people"], key=lambda p: (VERDICT.get(verdict_of(p)[0], ("", "", 9))[2], -C.CONF_RANK.get(p["confidence"], 0))):
            v, c = verdict_of(p)
            c = c or {}
            s_ = p.get("source") or {}
            if v:
                lab, cls, _ = VERDICT[v]
                check = '<span class="chip ' + cls + '">' + e(lab) + "</span>" + ('<p class="small muted">' + e(c.get("reason") or "") + "</p>" if c.get("reason") else "")
            else:
                check = '<span class="muted small">Not checked yet</span>'
            words = quote(c.get("evidence_quote_en") or s_.get("en"), s_.get("quote") if not c.get("evidence_quote_en") else "", s_.get("url"), s_.get("date"), x["cc"]) if c.get("evidence_quote_en") or s_ else ""
            rows.append('<tr data-v="' + (v or "none") + '"><td><b>' + e(p["name"]) + '</b><p class="small muted">' + e(p.get("role_as_written") or "") + "</p></td><td>" + check + "</td><td>" + e(PROOF.get(p.get("proof_type"), p.get("proof_type") or "")) + "</td><td>" + words + "</td></tr>")
    return table(["Name and role", "Champion check", "Proof", "The words"], rows)
n_champ = sum(len(x["people"]) for x in champ_acc)
vc = collections.Counter(verdict_of(p)[0] or "none" for x in champ_acc for p in x["people"])
n_meet = vc.get("champion", 0)
summary = ""
if CHECK:
    summary = ('<div class="nums four"><div><b>' + str(n_meet) + '</b><span>meet both tests: in favour of drones, and power to decide or steer</span></div>'
               '<div><b>' + str(vc.get("influencer_no_voice", 0)) + '</b><span>have power, but no pro-drone words of their own yet</span></div>'
               '<div><b>' + str(vc.get("voice_no_power", 0)) + '</b><span>speak in favour, but cannot buy or steer</span></div>'
               '<div><b>' + str(vc.get("not_a_fit", 0) + vc.get("unclear", 0)) + '</b><span>not a fit, or the pages do not settle it</span></div></div>'
               '<label class="only"><input type="checkbox" id="onlyChamp"> Show only people who meet both tests</label>')
lede = (f"{n_champ:,} people at {len(champ_acc):,} accounts, each checked against two tests: they speak in favour of drones in their own words on a saved page, and they have the power to decide or steer what the agency buys. "
        f"{n_meet} pass both. Accounts with a DJI dock come first. FlytForce contacts are left out.") if CHECK else f"{n_champ:,} champion candidates at {len(champ_acc):,} accounts."
parts.append(section("champions", "Champions", summary + by_country(champ_acc, champ_rows, label=lambda n: plural(n, "account", "accounts")), lede))

# ---------------------------------------------------------------- 9 market overview
def market_country(cc, m):
    wd = "".join('<div class="layer"><span>' + e(x["layer"]) + "</span><span>" + e(x["text"]) + "</span></div>" for x in m.get("who_decides", []))
    hb = "".join('<div class="step"><b>' + e(x["step"]) + '</b><span class="muted">' + e(x["text"]) + "</span></div>" for x in m.get("how_to_buy", []))
    fw = m.get("frameworks", [])
    fwt = table(["Framework", "Run by", "Covers", "Used by"], ["<tr><td><b>" + e(f.get("name")) + "</b></td><td>" + e(f.get("run_by")) + "</td><td>" + e(f.get("covers")) + "</td><td>" + e(f.get("used_by")) + "</td></tr>" for f in fw]) if fw else '<p class="muted small">No drone framework found.</p>'
    tk = "".join("<li>" + e(x) + "</li>" for x in m.get("framework_takeaways", []))
    return ('<details class="cty"><summary><span>' + e(m.get("name") or CN.get(cc)) + '</span><span class="muted small">who decides, how they buy</span></summary><div class="mk">'
            + "<h4>Who decides</h4><div class=\"layers\">" + wd + "</div><h4>How an agency buys</h4><div class=\"flow\">" + hb + "</div>"
            + (('<p class="muted small">' + e(m["thresholds_note"]) + "</p>") if m.get("thresholds_note") else "")
            + "<h4>Frameworks</h4>" + fwt + (('<ul class="plain small">' + tk + "</ul>") if tk else "")
            + (('<p class="note"><b>Still to check.</b> ' + e(m["still_to_check"]) + "</p>") if m.get("still_to_check") else "") + "</div></details>")
mk_order = sorted(C.M, key=lambda c: (-C.H["by_country"].get(c, {}).get("with_drone_program", 0), CN.get(c, c)))
parts.append(section("market", "Market overview", "".join(market_country(c, C.M[c]) for c in mk_order), "Who decides and how each country buys, from the country research files. Thresholds are in local currency."))

# ---------------------------------------------------------------- 10 DJI resellers
dealer_items = []
for k, v in C.Q.get("dji_dealers", {}).items():
    if isinstance(v, list):
        for d in v:
            dealer_items.append(dict(d, cc=k.upper(), type="DJI Enterprise dealers"))
def dealer_rows(items):
    return table(["Dealer", "Town", "What we found"], ["<tr><td><b>" + e(d.get("dealer")) + "</b></td><td>" + e(d.get("town") or "") + "</td><td>" + e(d.get("what")) + ((' <span class="muted">Original: ' + e(d["quote_native"]) + "</span>") if d.get("quote_native") else "") + "</td></tr>" for d in items])
parts.append(section("resellers", "DJI resellers", by_country(dealer_items, dealer_rows, label=lambda n: plural(n, "dealer", "dealers")), "The dealers that sell DJI docks and drones to public bodies, and what the research files show about each. A dealer's own claims are marked as theirs."))

# ---------------------------------------------------------------- 11 events
ev_items = []
for k, v in C.Q.get("events", {}).items():
    if k == "others":
        continue
    for ev in v.get("events", []):
        ev_items.append(dict(ev, cc=k.upper(), type="Events"))
def ev_rows(items):
    rows = []
    for ev in items:
        bt = collections.defaultdict(list)
        for w in ev.get("who", []):
            bt[C.tlabel(w.get("type"))].append(w.get("agency") + ((" (" + w["role"] + ")") if w.get("role") else ""))
        who = "<br>".join('<span class="muted">' + e(t) + ":</span> " + e("; ".join(v)) for t, v in sorted(bt.items(), key=lambda kv: C.tsort_key(kv[0])))
        rows.append("<tr><td><b>" + e(ev.get("name")) + "</b> " + e(ev.get("year") or "") + "</td><td>" + e(ev.get("city") or "") + "</td><td>" + who + "</td><td>" + e(undash(ev.get("note") or "")) + "</td></tr>")
    return table([("Event", "The event's name and year."), ("City", "Where it took place."),
                  ("Our agencies there", "Agencies from our list that spoke, presented or exhibited, grouped by agency type. Their role is in brackets."),
                  ("What the source says", "The date, the topic, or what was shown there, from the saved page.")], rows)
parts.append(section("events", "Events", by_country(ev_items, ev_rows, open_first=2, label=lambda n: plural(n, "event", "events")), "Where public-safety drone teams speak and exhibit. Only Belgium has had a full events pass so far; in other countries an event appears only when a saved page named it."))

# ---------------------------------------------------------------- 12 Chinese drone policy
LEVEL = {"ban": ("Ban", "bad"), "restriction": ("Restriction", "mid"), "review": ("Review or proposal", "low"), "advice": ("Official advice", "low"), "none_found": ("None found", "ok")}
LO = list(LEVEL)
rows_ch = C.CH.get("rows", [])
cnt = collections.Counter(r["level"] for r in rows_ch)
def ch_row(r):
    lab, cls = LEVEL.get(r["level"], (r["level"], "low"))
    links = []
    for pid in r.get("source_ids") or []:
        si = C.BY_PID.get(pid[:8])
        if si:
            links.append(link(si["url"]))
            cite(r["cc"], si["url"])
    words = ('<p class="small"><i>' + e(undash(r["quote_en"])) + "</i></p>" + (('<p class="small muted">' + e(r["quote_native"]) + "</p>") if r.get("quote_native") else "")) if r.get("quote_en") else ""
    return "<tr><td><b>" + e(r["country"]) + '</b></td><td><span class="chip ' + cls + '">' + e(lab) + "</span></td><td>" + e(r["rule"]) + '<p class="small muted">' + e(r.get("who") or "") + "</p>" + words + "</td><td>" + e(r["effect"]) + "</td><td>" + " ".join(links) + "</td></tr>"
ch_find = "".join("<li><h3>" + e(f["headline"]) + "</h3><p>" + e(f["body"]) + " <b>What to do:</b> " + e(f["decision"]) + '</p><p class="small muted">Base: ' + e(f["base"]) + "</p></li>" for f in C.CH.get("findings", []))
none = sorted(r["country"] for r in rows_ch if r["level"] == "none_found")
body = ('<ol class="find">' + ch_find + "</ol>" + table(["Country", "Level", "Rule, who it covers, the words", "What it means for a DJI dock", "Source"], [ch_row(r) for r in sorted(rows_ch, key=lambda r: (LO.index(r["level"]) if r["level"] in LO else 9, r["country"])) if r["level"] != "none_found"])
        + (('<p class="muted small">No rule found in: ' + e(", ".join(none)) + ".</p>") if none else ""))
parts.append(section("china", "Chinese drone policy", body, f"A DJI dock is Chinese hardware, so national rules on Chinese drones decide where we can sell. Across {len(rows_ch)} countries: {cnt['ban']} bans for some buyers, {cnt['restriction']} procurement rules that can exclude or disadvantage Chinese goods, {cnt['review']} reviews or proposals, {cnt['advice']} countries with official advice to hold back."))

# ---------------------------------------------------------------- 13 talk tracks
tts = "".join('<div class="tt"><h3>' + e(t["topic"]) + "</h3><dl><dt>Point of view</dt><dd>" + e(t["point_of_view"]) + "</dd><dt>Reframe</dt><dd>" + e(t["reframe"]) + "</dd><dt>Discovery question</dt><dd>" + e(t["discovery_question"]) + "</dd><dt>Benchmark</dt><dd>" + e(t["benchmark"]) + "</dd></dl></div>" for t in C.Q.get("talk_track_inputs", []))
parts.append(section("talk", "Talk tracks", tts, "For content, events and the first call after an agency gets in touch. Each starts from a number in the research."))

# ---------------------------------------------------------------- 14 fractal map (JSON state + renderer + CSS lines; complete on its own)
import json as _json
def it(t, d=None, links=None):
    o = {"t": t}
    if d: o["d"] = d
    if links: o["links"] = links
    return o
def lst(xs, f, limit=40):
    out = [f(x) for x in xs[:limit]]
    if len(xs) > limit:
        out.append(it(f"and {len(xs) - limit} more"))
    return out
dock_vendor_groups = collections.defaultdict(list)
for x in COMPET:
    for v in x["vendors"]:
        dock_vendor_groups[v].append(x)
champ_cc = collections.Counter(x["cc"] for x in champ_acc for _ in x["people"])
policy_by = collections.defaultdict(list)
for r in rows_ch:
    policy_by[r["level"]].append(r)
reseller_cc = collections.Counter(d["cc"] for d in dealer_items)
ev_cc = collections.defaultdict(list)
for ev in ev_items:
    ev_cc[ev["cc"]].append(ev)
dji_v_all = [x for x in C.by_acc.values() if x["dji"] and x["best"]["confidence"] == "Verified"]
dji_1_all = [x for x in C.by_acc.values() if x["dji"] and x["best"]["confidence"] != "Verified"]
loc = lambda x: CN.get(x["cc"], x["cc"]) + " · " + x["type"] + (" · in FlytForce" if x.get("ff") else "")
FX = {
  "map": {"title": f"{EU['with_drone_program']} agencies with a drone program", "sub": "police, fire, rescue, ports and other public bodies in " + str(len([c for c in C.H['by_country'] if C.H['by_country'][c]['with_drone_program']])) + " countries",
          "prospect": f"{C.DJI_ANY} agencies where a source names a DJI dock", "lead": f"{n_top} top leads", "leadSub": "DJI dock evidence, not in FlytForce. Next: a champion and a Tier 1 or 2 score make a qualified lead."},
  "sections": [
    {"id": "docks", "code": "CH 01", "short": "Docks", "kicker": "Find", "name": "Docks in use", "mode": f"{C.DOCK_AGENCIES} agencies",
     "objective": "Know every agency that runs or tests a dock, who makes it and how sure we are.", "why": "A Confirmed DJI dock is the first condition of a lead. Provider docks are switching candidates.",
     "p1": [x["agency"] + " (" + CN[x["cc"]] + ")" for x in TOP[:3]],
     "blocks": [
       {"type": "label", "title": f"{C.DOCK_AGENCIES} agencies · {C.DJI_ANY} name DJI"},
       {"type": "node", "title": f"Verified DJI dock · {len(dji_v_all)}", "desc": "An official record or two sources name a DJI dock.", "items": lst(sorted(dji_v_all, key=lambda x: x["agency"]), lambda x: it(x["agency"], loc(x)))},
       {"type": "node", "title": f"DJI dock, not Verified yet · {len(dji_1_all)}", "desc": "One news story, trade article or video. One official page each confirms it.", "items": lst(sorted(dji_1_all, key=lambda x: x["agency"]), lambda x: it(x["agency"], loc(x)))},
       {"type": "node", "title": f"Maker not named · {len(NOMAKER)}", "desc": "A dock on a saved page with no maker. If DJI, it becomes a top lead.", "items": lst(NOMAKER, lambda x: it(x["agency"], loc(x)))},
       {"type": "node", "title": f"Competitor docks · {len(COMPET)}", "desc": "Provider networks that own the drone and the station.", "items": [it(v + " · " + str(len(xs)), "; ".join(x["agency"] for x in xs[:12])) for v, xs in sorted(dock_vendor_groups.items(), key=lambda kv: -len(kv[1]))], "links": [{"to": "signals", "label": "Tenders"}]},
       {"type": "step", "title": f"DJI resellers · {len(dealer_items)} in {len(reseller_cc)} countries", "desc": "The dealers that sell DJI docks to public bodies.", "items": [it(CN.get(c, c), str(n_) + " dealers") for c, n_ in reseller_cc.most_common(12)]},
     ]},
    {"id": "signals", "code": "CH 02", "short": "Buying signals", "kicker": "Time", "name": "Tenders, pilots and purchases", "mode": f"{BS['europe']['tenders']:,} notices", "flow": True,
     "objective": "Catch every public notice and document where an agency buys drones or a dock.", "why": "The specification is written before the tender. Pilots and small buys come first.",
     "p1": [x["buyer"] + " (" + CN.get(x["cc"], x["cc"]) + ")" for x in dt_items if x.get("lifecycle") == "open"][:3],
     "blocks": [
       {"type": "step", "title": f"Tenders that mention drones · {BS['europe']['tenders']:,}", "desc": f"{BS['europe']['awarded']:,} of them name a winning supplier.", "items": [it(CN.get(c, c), str(v["tenders"]) + " notices, " + str(v["awarded"]) + " awarded") for c, v in sorted(tc.items(), key=lambda kv: -kv[1]["tenders"])[:10] if v["tenders"]]},
       {"type": "step", "title": f"Dock tenders · {len(dt_items)}", "desc": "Notices that buy a drone dock.", "items": lst(dt_items, lambda x: it(x["buyer"], CN.get(x["cc"], x["cc"]) + " · " + ({"open": "open", "awarded": "awarded"}.get(x.get("lifecycle"), x.get("lifecycle") or ""))))},
       {"type": "step", "title": f"Pilots and purchases naming a DJI dock · {len(C.PAPER)}", "desc": f"{len(paper_off)} in a tender, award, invoice or council record. {len(paper_press)} in press only.", "items": lst(C.PAPER, lambda p: it(p["agency"], CN.get(p["cc"], p["cc"]) + " · " + p["stage"])), "links": [{"to": "docks", "label": "Docks"}]},
       {"type": "step", "title": "Top leads", "desc": f"{n_top} agencies with DJI dock evidence, not in FlytForce."},
     ]},
    {"id": "plans", "code": "CH 03", "short": "Plans", "kicker": "Anticipate", "name": "Planned deployments", "mode": f"{len({p['account_id'] for p in plans})} agencies",
     "objective": "Know what agencies say they will do next, before they buy.", "why": "A plan is the earliest point to shape the specification. A plan never counts as a deployment.",
     "p1": [p["agency"] for p in dock_plans[:3]],
     "blocks": [
       {"type": "node", "title": f"Plans that name a dock · {len(dock_plans)}", "items": lst(dock_plans, lambda p: it(p["agency"], CN.get(p["cc"], p["cc"])))},
       {"type": "node", "title": "All drone plans, by country", "items": [it(CN.get(c, c), str(v) + " plans") for c, v in pc.most_common(15)]},
     ]},
    {"id": "people", "code": "CH 04", "short": "Champions", "kicker": "Reach", "name": "Champions", "mode": f"{n_champ} candidates",
     "objective": "Name the person who runs or speaks for the drone work at each account.", "why": "A lead needs an approachable champion. Most top leads still lack one.",
     "p1": [p["name"] + " (" + x["agency"] + ")" for x in TOP for p in x["people"]][:3],
     "blocks": [
       {"type": "node", "title": f"At DJI dock accounts · {sum(len(x['people']) for x in champ_acc if x['dji'])}", "items": lst([x for x in champ_acc if x["dji"]], lambda x: it(x["agency"], "; ".join(p["name"] for p in x["people"])))},
       {"type": "node", "title": "By country", "items": [it(CN.get(c, c), str(v) + " candidates") for c, v in champ_cc.most_common(15)]},
       {"type": "node", "title": f"Top leads with nobody named · {len(nobody)}", "idea": True, "tag": "Gap", "items": [it(t) for t in nobody], "links": [{"to": "events", "label": "Events"}]},
     ]},
    {"id": "events", "code": "CH 05", "short": "Events", "kicker": "Meet", "name": "Events", "mode": f"{len(ev_items)} events",
     "objective": "Know where drone teams speak and exhibit, so we meet champions in person.", "why": "Speakers are the people who already talk about their drone work in public.",
     "p1": [ev["name"] + " (" + CN.get(ev["cc"], ev["cc"]) + ")" for ev in ev_items[:3]],
     "blocks": [{"type": "node", "title": CN.get(c, c) + " · " + str(len(v)), "small": len(v) < 3, "items": [it(ev["name"] + (" " + str(ev.get("year")) if ev.get("year") else ""), ev.get("city") or "") for ev in v]} for c, v in sorted(ev_cc.items(), key=lambda kv: -len(kv[1]))]},
    {"id": "policy", "code": "CH 06", "short": "Policy", "kicker": "Qualify", "name": "Chinese drone policy", "mode": f"{len(rows_ch)} countries",
     "objective": "Know where national rules can keep a DJI dock out.", "why": "A DJI dock is Chinese hardware. A binding rule removes a market or a buyer group.",
     "p1": [r["country"] + ": " + r["rule"][:80] for r in policy_by.get("ban", [])][:3],
     "blocks": [{"type": "node", "title": LEVEL[k][0] + " · " + str(len(policy_by.get(k, []))), "small": k == "none_found", "items": ([it(r["country"], r["rule"]) for r in policy_by.get(k, [])] if k != "none_found" else [it(", ".join(r["country"] for r in policy_by.get(k, [])))])} for k in LO if policy_by.get(k)]},
  ],
  "xl": [{"from": "docks", "to": "signals", "label": "Competitor docks are re-tendered"}, {"from": "signals", "to": "docks", "label": "Pilots confirm the dock maker"}, {"from": "people", "to": "events", "label": "Speakers become champions"}],
}
FX_JSON = _json.dumps(FX, ensure_ascii=False).replace("</", "<\\/")
fx_html = ('<div class="fx" id="fx"><script type="application/json" id="fx-state">' + FX_JSON + '</script>'
           '<div class="spine" id="fxMap"></div><div id="fxChannel"></div></div>'
           '<p class="muted small">Top to bottom: every agency with a drone program, six research channels, the agencies with a DJI dock, then the top leads. Click a channel to open it here. Dashed cards are gaps.</p>')
# heatmap by country: numbers in every cell, shaded within each column; a small card on hover, focus or tap
pol_by_cc = {r["cc"]: LEVEL.get(r["level"], (r["level"], ""))[0] for r in rows_ch}
top_cc = collections.Counter(x["cc"] for x in TOP)
dt_cc = collections.Counter(x["cc"] for x in dt_items)
HM_COLS = [("prog", "Drone programs"), ("docks", "Docks"), ("dji", "DJI docks"), ("top", "Top leads"), ("champ", "Champions"), ("plans", "Plans"), ("dockt", "Dock tenders"), ("tenders", "Drone tenders read")]
HM_HELP = {"prog": "Agencies whose reviewed facts show a drone program at any stage.", "docks": "Agencies with a dock on a saved page, any maker.", "dji": "Agencies where a source names a DJI dock.",
           "top": "Agencies with DJI dock evidence that are not in FlytForce.", "champ": "People a reviewed page names as running or speaking for the drone work.", "plans": "Plan facts: what agencies say they will do next.",
           "dockt": "Tender notices that buy a drone dock.", "tenders": "Every drone tender notice we read for the country."}
hm = []
for c in C.H["by_country"]:
    row = {"cc": c, "name": CN.get(c, c), "prog": C.H["by_country"][c].get("with_drone_program", 0), "docks": sum(C.BYCC.get(c, {}).values()),
           "dji": C.BYCC.get(c, {}).get("dji_v", 0) + C.BYCC.get(c, {}).get("dji_1", 0), "djiv": C.BYCC.get(c, {}).get("dji_v", 0), "top": top_cc.get(c, 0),
           "champ": champ_cc.get(c, 0), "plans": pc.get(c, 0), "tenders": tc.get(c, {}).get("tenders", 0), "dockt": dt_cc.get(c, 0), "policy": pol_by_cc.get(c, "Not researched")}
    if row["prog"] or row["docks"] or row["champ"]:
        hm.append(row)
hm.sort(key=lambda r: (-r["top"], -r["dji"], -r["prog"], r["name"]))
mx = {k: max([r[k] for r in hm] or [1]) or 1 for k, _ in HM_COLS}
def cell(r, k):
    v = r[k]
    pct = 0 if not v else round(18 + 72 * v / mx[k])
    return '<td class="hm-c' + (" hot" if pct >= 60 else "") + '" style="--p:' + str(pct) + '%">' + (f"{v:,}" if v else '<span class="z">0</span>') + "</td>"
def card_data(r):
    return _json.dumps({"n": r["name"], "rows": [["Drone programs", r["prog"]], ["Docks", r["docks"]], ["DJI docks", f'{r["dji"]} ({r["djiv"]} Verified)'], ["Top leads", r["top"]], ["Champions", r["champ"]], ["Dock tenders", r["dockt"]], ["Chinese drone rule", r["policy"]]]}, ensure_ascii=False)
hm_rows = "".join('<tr><th scope="row"><button type="button" class="hm-row" data-card="' + e(card_data(r)) + '">' + e(r["name"]) + "</button></th>" + "".join(cell(r, k) for k, _ in HM_COLS) + "</tr>" for r in hm)
heat = ('<h3>Countries</h3><p class="muted small">Each cell shows its number. Darker means higher within that column. Hover, focus or tap a country for its card.</p>'
        + '<div class="tbl hm"><table><thead><tr><th>Country</th>' + "".join(th((lab, HM_HELP[k]), "r") for k, lab in HM_COLS) + "</tr></thead><tbody>" + hm_rows + "</tbody></table></div>"
        + '<div class="legend"><span><i class="hm-sw" style="--p:18%"></i>Low</span><span><i class="hm-sw" style="--p:54%"></i>Middle</span><span><i class="hm-sw" style="--p:90%"></i>Highest in the column</span></div>'
        + '<div class="hm-card" id="hmCard" role="tooltip" hidden></div>')
parts.append(section("map", "Fractal map", fx_html))


# ---------------------------------------------------------------- 15 next steps, 16 method
nexts = [
    ("Reach " + (names(dji_v_open) or "the top lead") + " first.", ("They are the Verified DJI docks FlytForce does not hold." if len(dji_v_open) > 1 else "It is the Verified DJI dock FlytForce does not hold.")),
    ("Find one official page for each single-source DJI dock.", "A council decision, an award notice or the agency's own news is enough."),
    (f"Name a person at the {len(nobody)} leads with nobody named.", ", ".join(nobody) + "."),
    ("Find the dock maker at the watch-list agencies.", "Start with Oslo Police District and the Munich fire service."),
    ("Track provider agreement end dates.", "Contact the Citymesh and Skyflow agencies before they renew."),
]
parts.append(section("next", "What to do next", '<ol class="plain">' + "".join("<li><b>" + e(a) + "</b> " + e(b) + "</li>" for a, b in nexts) + "</ol>"))
parts.append(section("method", "How we did this", '<p class="small">Desk research, not a survey. For each country we searched tender portals, council records, agency websites, parliament records and the press in the local languages, and saved every page. An AI reader proposed facts page by page. A person accepted a fact only when its exact words were on the saved page. Plans never count as deployments and a hand-flown drone never counts as a dock. Leads were checked against FlytForce by website, name and contact email, then by hand.</p><dl class="def"><dt>Verified</dt><dd>An official record, or two independent sources. An approver may also set a fact Verified by hand; the report marks those Set by hand.</dd><dt>Likely</dt><dd>One credible source.</dd><dt>Single weak source</dt><dd>One weak source, such as a trade blog or a video.</dd><dt>DJI dock</dt><dd>A source names DJI for the dock itself, not only for a drone.</dd></dl><p class="muted small">Quotes show the English first and the page\'s own words below.</p>'))

# ---------------------------------------------------------------- 17 sources (built last: every section above adds to CITED)
TIER = {"primary": "Primary", "strong": "Secondary", "weak": "Tertiary"}
seen, groups = set(), collections.defaultdict(list)
for cc, u in CITED:
    if u and u not in seen and not u.startswith("secura://"):
        seen.add(u)
        groups[cc or "XX"].append(u)
n, out = 0, []
for cc in sorted(groups, key=lambda c: CN.get(c, "Other")):
    items = []
    for u in groups[cc]:
        n += 1
        si = C.BY_URL.get(u, {})
        meta = " · ".join(v for v in [C.host(u), fdate(si.get("publish_date")), TIER.get(si.get("tier") or "", "")] if v)
        items.append('<li value="' + str(n) + '"><a href="' + e(u) + '" target="_blank" rel="noopener">' + e(undash((si.get("title") or "").strip() or C.host(u))) + '</a><span class="muted"> · ' + e(meta) + "</span></li>")
    out.append('<details class="cty"><summary><span>' + e(CN.get(cc, "Other")) + '</span><span class="muted small">' + str(len(items)) + ' pages</span></summary><div><ol class="srcs">' + "".join(items) + "</ol></div></details>")
parts.append(section("sources", "Sources", '<p class="small">Every page this brief cites, by country. Primary: an official record or the agency\'s own page. Secondary: press, trade media or vendor material. Tertiary: a weak source that never confirms a fact alone. Every page is saved in Secura Intelligence.</p>' + "".join(out)))


# ---------------------------------------------------------------- header lists (open in place)
def dock_kind(x):
    if x["dji"]:
        return ("DJI dock, " + ev_word(x)) if x["best"]["confidence"] == "Verified" else "DJI dock, " + x["best"]["confidence"]
    return ("Competitor: " + ", ".join(x["vendors"])) if x["vendors"] else "Dock, maker not named"
def hl_table(items, cols):
    g = collections.defaultdict(lambda: collections.defaultdict(list))
    for x in items:
        g[x["cc"]][x["type"]].append(x)
    rows = []
    for cc in sorted(g, key=lambda c: (-sum(len(v) for v in g[c].values()), CN.get(c, c))):
        rows.append('<tr class="hc"><td colspan="' + str(len(cols)) + '">' + e(CN.get(cc, cc)) + "</td></tr>")
        for t in sorted(g[cc], key=C.tsort_key):
            rows.append('<tr class="ht"><td colspan="' + str(len(cols)) + '">' + e(t) + "</td></tr>")
            for x in sorted(g[cc][t], key=lambda x: x["agency"]):
                rows.append("<tr>" + "".join("<td>" + f(x) + "</td>" for _, f in cols) + "</tr>")
    return table([h for h, _ in cols], rows)
all_docks = sorted(C.by_acc.values(), key=lambda x: x["agency"])
ff_cell = lambda x: e(x["ff"]) if x["ff"] else '<span class="muted">No</span>'
hl_docks = hl_table(all_docks, [("Agency", lambda x: "<b>" + e(x["agency"]) + "</b>"), ("Dock", lambda x: e(dock_kind(x))), ("In FlytForce", ff_cell)])
hl_dji = hl_table([x for x in all_docks if x["dji"]], [("Agency", lambda x: "<b>" + e(x["agency"]) + "</b>"), ("Dock as written", lambda x: e(model_of(x))), ("Evidence", lambda x: e(ev_word(x))), ("In FlytForce", ff_cell)])
hl_top = hl_table(TOP, [("Agency", lambda x: '<b><a href="#leads">' + e(SHORT.get(x["agency"], x["agency"])) + "</a></b>"), ("Dock as written", lambda x: e(model_of(x))), ("Who to contact", lambda x: e("; ".join(p["name"] for p in x["people"])) or '<span class="muted">Nobody named yet</span>')])
def panel(pid, title, inner):
    return ('<div class="hl" id="' + pid + '" hidden><div class="hl-top"><h3>' + e(title) + '</h3><button type="button" class="hl-close" data-close="' + pid + '">Close</button></div>' + inner + "</div>")
HEADER_LISTS = panel("hl-docks", f"{C.DOCK_AGENCIES} agencies with a dock", hl_docks) + panel("hl-dji", f"{C.DJI_ANY} agencies where a source names a DJI dock", hl_dji) + panel("hl-top", f"{n_top} top leads", hl_top)

# ---------------------------------------------------------------- page
toc = "".join('<li><a href="#' + sid + '">' + e(t) + "</a></li>" for sid, t in SECTIONS)
CSS = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "brief.css")).read()
SCRIPT = '''<script>
(function(){
  var links = Array.prototype.slice.call(document.querySelectorAll('nav.toc a'));
  var byId = {}; links.forEach(function(a){ byId[a.getAttribute('href').slice(1)] = a; });
  function mark(id){ links.forEach(function(a){ a.setAttribute('aria-current', a === byId[id] ? 'true' : 'false'); }); }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){ if (en.isIntersecting) mark(en.target.id); });
    }, { rootMargin: '-20% 0px -70% 0px' });
    Object.keys(byId).forEach(function(id){ var el = document.getElementById(id); if (el) io.observe(el); });
  }

  var btns = Array.prototype.slice.call(document.querySelectorAll('.num-btn'));
  function closeAll(){ btns.forEach(function(b){ b.setAttribute('aria-expanded','false'); var p=document.getElementById(b.getAttribute('aria-controls')); if (p) p.hidden = true; }); }
  btns.forEach(function(b){ b.addEventListener('click', function(){
    var open = b.getAttribute('aria-expanded') === 'true'; closeAll();
    if (!open) { b.setAttribute('aria-expanded','true'); var p=document.getElementById(b.getAttribute('aria-controls')); if (p) p.hidden = false; }
  }); });
  Array.prototype.slice.call(document.querySelectorAll('.hl-close')).forEach(function(c){ c.addEventListener('click', function(){ closeAll(); var b=document.querySelector('[aria-controls="'+c.getAttribute('data-close')+'"]'); if (b) b.focus({preventScroll:true}); }); });
  document.addEventListener('keydown', function(ev){ if (ev.key === 'Escape') closeAll(); });

  (function(){
    var st = document.getElementById('fx-state'); if (!st) return;
    var D = JSON.parse(st.textContent), mapEl = document.getElementById('fxMap'), chEl = document.getElementById('fxChannel');
    function h(tag, cls, html){ var el = document.createElement(tag); if (cls) el.className = cls; if (html != null) el.innerHTML = html; return el; }
    function esc(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    function items(list){ if (!list || !list.length) return ''; var lim = 8, out = '<ul class="fx-items">';
      list.forEach(function(x, i){ if (i === lim) out += '</ul><details class="fx-more"><summary>Show ' + (list.length - lim) + ' more</summary><ul class="fx-items">';
        out += '<li>' + esc(x.t) + (x.d ? ' <span>· ' + esc(x.d) + '</span>' : '') + '</li>'; });
      return out + (list.length > lim ? '</ul></details>' : '</ul>'); }
    function links(ls){ if (!ls || !ls.length) return ''; return '<div class="fx-links">' + ls.map(function(l){ return '<button type="button" class="fx-chip" data-go="' + esc(l.to) + '">' + esc(l.label) + '</button>'; }).join('') + '</div>'; }
    var sec = D.sections, cols = Math.min(sec.length, 6);
    mapEl.innerHTML = '<div class="fx-pos"><b>' + esc(D.map.title) + '</b><em>' + esc(D.map.sub) + '</em></div><div class="fx-v"></div>' +
      '<div class="map-grid" style="--cols:' + cols + '">' + sec.map(function(s){ return '<button type="button" class="mtile" data-ch="' + s.id + '" aria-pressed="false"><span class="code">' + esc(s.code) + '</span><b>' + esc(s.short) + '</b><em>' + esc(s.mode) + '</em></button>'; }).join('') + '</div>' +
      '<div class="fx-v"></div><div class="fx-out">' + esc(D.map.prospect) + '</div><div class="fx-v arrow"></div><div class="fx-lead"><b>' + esc(D.map.lead) + '</b><em>' + esc(D.map.leadSub) + '</em></div>';
    function open(id){
      var s = sec.filter(function(x){ return x.id === id; })[0]; if (!s) return;
      Array.prototype.forEach.call(mapEl.querySelectorAll('.mtile'), function(t){ t.setAttribute('aria-pressed', t.getAttribute('data-ch') === id ? 'true' : 'false'); });
      var out = '<div class="fx-sec' + (s.flow ? ' isflow' : '') + '"><div class="fx-hub"><span class="fx-mode">' + esc(s.code + ' · ' + s.kicker) + '</span><h3>' + esc(s.name) + '</h3><span class="fx-mode">' + esc(s.mode) + '</span><dl><dt>Objective</dt><dd>' + esc(s.objective) + '</dd><dt>Why</dt><dd>' + esc(s.why) + '</dd></dl></div>';
      if (s.p1 && s.p1.length) out += '<div class="fx-p1"><b>Priorities</b><ul>' + s.p1.map(function(p){ return '<li>' + esc(p) + '</li>'; }).join('') + '</ul></div>';
      out += '<div class="fx-flow">'; var side = 0, first = true;
      s.blocks.forEach(function(b){
        var body = '<h4>' + esc(b.title) + '</h4>' + (b.tag ? '<span class="fx-tag">' + esc(b.tag) + '</span>' : '') + (b.desc ? '<p>' + esc(b.desc) + '</p>' : '') + items(b.items) + links(b.links);
        if (b.type === 'label') { out += '<div class="fx-label">' + esc(b.title) + '</div>'; side = 0; }
        else if (b.type === 'node') { out += '<div class="fx-node ' + (side % 2 ? 'r' : 'l') + (b.small ? ' small' : '') + (b.idea ? ' idea' : '') + '">' + body + '</div>'; side++; }
        else { out += '<div class="fx-step' + (first ? '' : ' arrow') + (b.type === 'base' ? ' base' : '') + (b.type === 'start' ? ' start' : '') + '">' + body + '</div>'; side = 0; }
        first = false; });
      out += '</div>';
      var xl = (D.xl || []).filter(function(x){ return x.from === id; });
      if (xl.length) out += '<div class="fx-xl"><span class="eyebrow">Connects to</span>' + xl.map(function(x){ return '<button type="button" class="fx-chip" data-go="' + esc(x.to) + '">' + esc((sec.filter(function(y){ return y.id === x.to; })[0] || {}).short) + '</button><span class="muted small">' + esc(x.label) + '</span>'; }).join('') + '</div>';
      chEl.innerHTML = out + '</div>';
    }
    document.getElementById('fx').addEventListener('click', function(ev){
      var t = ev.target.closest('[data-ch],[data-go]'); if (!t) return;
      var top = mapEl.getBoundingClientRect().top;
      open(t.getAttribute('data-ch') || t.getAttribute('data-go'));
      var shift = mapEl.getBoundingClientRect().top - top; if (shift) window.scrollBy(0, shift);
    });
    open(sec[0].id);
  })();

  (function(){
    var card = document.getElementById('hmCard'); if (!card) return;
    function esc(t){ return String(t == null ? '' : t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
    function show(btn){
      var d = JSON.parse(btn.getAttribute('data-card'));
      card.innerHTML = '<b>' + esc(d.n) + '</b><dl>' + d.rows.map(function(r){ return '<dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>';
      card.hidden = false;
      var r = btn.getBoundingClientRect(), w = card.offsetWidth, hgt = card.offsetHeight;
      var x = Math.min(window.innerWidth - w - 12, r.right + 10), y = Math.min(window.innerHeight - hgt - 12, Math.max(12, r.top - 8));
      if (x < 12) x = 12;
      card.style.left = x + 'px'; card.style.top = y + 'px';
    }
    function hide(){ card.hidden = true; }
    Array.prototype.forEach.call(document.querySelectorAll('.hm-row'), function(b){
      b.addEventListener('mouseenter', function(){ show(b); }); b.addEventListener('mouseleave', hide);
      b.addEventListener('focus', function(){ show(b); }); b.addEventListener('blur', hide);
      b.addEventListener('click', function(){ if (card.hidden) show(b); else hide(); });
    });
    window.addEventListener('scroll', hide, {passive:true});
    document.addEventListener('keydown', function(ev){ if (ev.key === 'Escape') hide(); });
  })();

  (function(){
    var tip = document.createElement('div'); tip.className = 'qtip'; tip.setAttribute('role','tooltip'); tip.hidden = true; document.body.appendChild(tip);
    function show(q){ var t = document.getElementById(q.getAttribute('aria-describedby')); if (!t) return; tip.textContent = t.textContent; tip.hidden = false;
      var r = q.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      var x = Math.max(12, Math.min(window.innerWidth - w - 12, r.left + r.width / 2 - w / 2)), y = r.bottom + 8;
      if (y + h > window.innerHeight - 12) y = Math.max(12, r.top - h - 8);
      tip.style.left = x + 'px'; tip.style.top = y + 'px'; }
    function hide(){ tip.hidden = true; }
    Array.prototype.forEach.call(document.querySelectorAll('.q'), function(q){
      q.addEventListener('mouseenter', function(){ show(q); }); q.addEventListener('mouseleave', hide);
      q.addEventListener('focus', function(){ show(q); }); q.addEventListener('blur', hide);
      q.addEventListener('click', function(ev){ ev.stopPropagation(); if (tip.hidden) show(q); else hide(); });
    });
    window.addEventListener('scroll', hide, {passive:true}); document.addEventListener('keydown', function(ev){ if (ev.key === 'Escape') hide(); });
  })();

  (function(){
    var cb = document.getElementById('onlyChamp'); if (!cb) return;
    cb.addEventListener('change', function(){
      var sec = document.getElementById('champions');
      Array.prototype.forEach.call(sec.querySelectorAll('tr[data-v]'), function(tr){ tr.hidden = cb.checked && tr.getAttribute('data-v') !== 'champion'; });
      Array.prototype.forEach.call(sec.querySelectorAll('tr.ag'), function(ag){
        var n = ag.nextElementSibling, any = false;
        while (n && !n.classList.contains('ag')) { if (!n.hidden) any = true; n = n.nextElementSibling; }
        ag.hidden = cb.checked && !any; });
      Array.prototype.forEach.call(sec.querySelectorAll('details.cty'), function(d){ var vis = d.querySelector('tr[data-v]:not([hidden])'); d.hidden = cb.checked && !vis; if (cb.checked && vis) d.open = true; });
    });
  })();
  var nav = document.querySelector('nav.toc details');
  links.forEach(function(a){ a.addEventListener('click', function(){ if (window.innerWidth <= 960 && nav) nav.open = false; }); });
  if (window.innerWidth <= 960 && nav) nav.open = false;
})();
</script>'''
page = f'''<title>Europe DJI Dock Leads</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@80..100,600..800&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,600;1,8..60,400&family=IBM+Plex+Mono:wght@400;500&display=swap">
<style>{CSS}</style>
<div class="wrap">
<nav class="toc" aria-label="Sections"><details open><summary>Sections</summary><p class="eyebrow">Sections</p><ol>{toc}</ol></details></nav>
<main>
<header class="top">
  <span class="eyebrow">Secura · Europe drone research · {fdate(C.D["meta"]["exported_at"])} · Internal</span>
  <h1>Where the DJI docks are in European public safety</h1>
  <p class="lede">We researched public-safety drone use across Europe: police, fire, rescue, ports and other public bodies, in their own languages, every fact checked against the saved page. {C.DOCK_AGENCIES} agencies run or test a dock. At {C.DJI_ANY} of them a source names DJI. {len(LEFT)} of those are already in FlytForce, which leaves {n_top} to go after, led by {e(TOP[0]["agency"]) if TOP else "none"}.</p>
  <div class="nums" role="group" aria-label="Open a list">
    <button type="button" class="num-btn" aria-expanded="false" aria-controls="hl-docks"><b>{C.DOCK_AGENCIES}</b><span>agencies with a dock, in {len(C.BYCC)} countries</span></button>
    <button type="button" class="num-btn" aria-expanded="false" aria-controls="hl-dji"><b>{C.DJI_ANY}</b><span>where a source names a DJI dock, {C.DJI_V} Verified</span></button>
    <button type="button" class="num-btn" aria-expanded="false" aria-controls="hl-top"><b>{n_top}</b><span>top leads: DJI dock, not in FlytForce</span></button>
  </div>
  {HEADER_LISTS}
  <p class="muted small">Click a number to see the list behind it.</p>
</header>
{"".join(parts)}
<footer>Secura · Europe drone research · Data from Secura Intelligence and FlytForce, exported {fdate(C.D["meta"]["exported_at"])} · Internal use</footer>
</main>
</div>
{SCRIPT}'''
out_path = os.path.join(C.WORK, "europe-leads.html")
open(out_path, "w").write(page)
txt = re.sub(r'<p class="orig">.*?</p>|<p class="small muted">.*?</p>|Original: [^<]*', "", page)
print(out_path, len(page), "bytes ·", n, "sources · dashes in our text:", len(re.findall("[—–]", re.sub(r"<style>.*?</style>", "", txt, flags=re.S))))
