# Shared data for the Europe brief. Everything here is computed from the exports, so the brief keeps its format as data grows.
# Inputs (WORK dir): eu-data.json (build_data.py), eu-raw.json (report-eu.mts), ff.json (ff-dump.mts), allsrc.json (source-index.mts).
# Inputs (repo): docs/research/europe-report/{market,qual,china}.json, written from the country research files.
import collections, difflib, json, os, re, unicodedata

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
WORK = os.environ.get("REPORT_WORK", os.path.join(os.environ.get("TMPDIR", "/tmp"), "secura-report-eu"))
TEXT = os.path.join(REPO, "docs", "research", "europe-report")

def load(path, default=None):
    return json.load(open(path)) if os.path.exists(path) else default

D = load(os.path.join(WORK, "eu-data.json"))
RAW = load(os.path.join(WORK, "eu-raw.json"))
FF = load(os.path.join(WORK, "ff.json"), {"companies": [], "contacts": []})
ALLSRC = load(os.path.join(WORK, "allsrc.json"), [])
M = load(os.path.join(TEXT, "market.json"), {})
Q = load(os.path.join(TEXT, "qual.json"), {})
CH = load(os.path.join(TEXT, "china.json"), {"rows": [], "findings": []})

CN = dict(D["meta"]["countries"])
CN.update({"AD": "Andorra", "AL": "Albania", "AT": "Austria", "BA": "Bosnia and Herzegovina", "BG": "Bulgaria", "CY": "Cyprus", "CZ": "Czechia", "EE": "Estonia", "GR": "Greece", "HR": "Croatia", "HU": "Hungary", "IT": "Italy", "LT": "Lithuania", "LV": "Latvia", "MC": "Monaco", "MD": "Moldova", "ME": "Montenegro", "MK": "North Macedonia", "MT": "Malta", "PL": "Poland", "PT": "Portugal", "RO": "Romania", "RS": "Serbia", "SI": "Slovenia", "SK": "Slovakia", "SM": "San Marino", "TR": "Türkiye", "UA": "Ukraine", "VA": "Vatican City", "XK": "Kosovo"})
TYPE_ORDER = ["National police", "Local police", "Military police", "Fire", "EMS", "Search and rescue", "Emergency management", "Coast guard", "Border guard", "Customs", "Corrections", "Port authority", "Airport operator", "Municipality", "Regional government", "Ministry of interior", "Ministry of defence", "Environment agency", "Forestry", "Campus public safety"]
TYPES = D["meta"]["agency_types"]
CONF_RANK = {"Verified": 3, "Likely": 2, "Single weak source": 1, "Conflicting": 0}
H = D["headline"]

def tlabel(k):
    return TYPES.get(k, (k or "Type not set").replace("_", " ").capitalize())

def tsort_key(t):
    return TYPE_ORDER.index(t) if t in TYPE_ORDER else 99

def nkey(t):
    t = unicodedata.normalize("NFKD", t or "").encode("ascii", "ignore").decode().lower()
    return " ".join(re.findall("[a-z0-9]+", re.sub(r"\(\d+\)", "", t)))

def host(u):
    return re.sub(r"^www\.", "", re.sub(r"^https?://", "", (u or "").lower()).split("/")[0])

ACC = {a["account_id"]: a for a in RAW["accounts"]}
BY_URL = {x["url"]: x for x in ALLSRC}
BY_PID = {x["id"][:8]: x for x in ALLSRC}

# ---------------------------------------------------------------- FlytForce dedupe
FF_DOM = {}
for c in FF["companies"]:
    if c.get("domain"):
        FF_DOM.setdefault(host(c["domain"]), c)
FF_NAMES = [(nkey(c["name"]), c) for c in FF["companies"] if c.get("name") and len(nkey(c["name"])) >= 5]
FF_PEOPLE = {nkey(p.get("fullName")) for p in FF["contacts"] if p.get("fullName")}
# Matches checked by hand on 6 Nov 2026 (name, website, contact email domain). Keep adding here when a new one is found.
FF_HAND = {
    "Police zone CARMA (5909)": "In FlytForce as PZ CARMA, with an open deal",
    "Police zone Westkust (5461)": "In FlytForce as PZ Westkust, with an open deal",
    "Port Authority of Barcelona": "In FlytForce as Port de Barcelona, with an open deal",
    "Midt-Norge 110 Emergency Centre": "Its contact Sverre Hogstad also works at TBRT, which is in FlytForce with an open deal",
    "Norwegian Police Service": "In FlytForce as Politiet, with contacts",
    "Swedish Police Authority": "In FlytForce as Polisen, with contacts",
    "Metropolitan Police Service": "In FlytForce as Metropolitan Police",
    "Civil Guard": "In FlytForce as Guardiacivil, with contacts",
    "Kiel Fire Department (Berufsfeuerwehr)": "In FlytForce as BF Kiel (deal lost) and Landeshauptstadt Kiel",
    "Dublin Fire Brigade": "Its parent body, Dublin City Council, is in FlytForce",
}
_ff_cache = {}
def in_flytforce(aid):
    if aid in _ff_cache:
        return _ff_cache[aid]
    a = ACC.get(aid, {})
    res = None
    if a.get("canonical_name") in FF_HAND:
        res = FF_HAND[a["canonical_name"]]
    elif any(x["account_id"] == aid for x in RAW["crm"]):
        res = "Linked to FlytForce in Secura Intelligence"
    else:
        d = host(a.get("domain"))
        if d and d in FF_DOM:
            res = f'In FlytForce as {FF_DOM[d]["name"]}'
        else:
            for nm in {nkey(a.get("canonical_name")), nkey(a.get("native_name"))}:
                if len(nm) < 6:
                    continue
                for k, c in FF_NAMES:
                    if abs(len(k) - len(nm)) > 0.2 * max(len(k), len(nm)):
                        continue
                    sm = difflib.SequenceMatcher(None, nm, k)
                    if sm.real_quick_ratio() >= 0.9 and sm.quick_ratio() >= 0.9 and sm.ratio() >= 0.9:
                        res = f'In FlytForce as {c["name"]}'
                        break
                if res:
                    break
    _ff_cache[aid] = res
    return res

# ---------------------------------------------------------------- people, stages, plans
leads_by_acc = collections.defaultdict(list)
for cc, ts in D["contacts"]["drone_leads"].items():
    for t, rows in ts.items():
        for r in rows:
            if nkey(r["name"]) not in FF_PEOPLE:
                leads_by_acc[r["account_id"]].append(dict(r, cc=cc))
prog_by_acc = {r["account_id"]: dict(r, cc=cc) for cc, ts in D["programs"].items() for rows in ts.values() for r in rows}
plan_rows = [dict(r, cc=cc) for cc, ts in D["planned_deployments"]["rows"].items() for rows in ts.values() for r in rows]
PEOPLE = {p["id"]: p for p in RAW["people"]}
apollo_by_acc = collections.defaultdict(list)
for j in RAW["employment"]:
    if not j.get("end_date") and j.get("person_id") in PEOPLE and nkey(PEOPLE[j["person_id"]]["full_name"]) not in FF_PEOPLE:
        apollo_by_acc[j["account_id"]].append(j)

def people_of(aid):
    return leads_by_acc.get(aid, [])

# ---------------------------------------------------------------- docks
docks_rows = D["docks"]["rows"]
by_acc = {}
for cc, ts in docks_rows.items():
    for t, rows in ts.items():
        for r in rows:
            x = by_acc.setdefault(r["account_id"], {"account_id": r["account_id"], "cc": cc, "type": t, "agency": r["agency"], "native": r.get("native_name"), "docks": []})
            x["docks"].append(r)
for x in by_acc.values():
    x["dji"] = any(r["is_dji"] for r in x["docks"])
    x["dji_docks"] = [r for r in x["docks"] if r["is_dji"]]
    pool = x["dji_docks"] or x["docks"]
    x["best"] = max(pool, key=lambda r: CONF_RANK.get(r["confidence"], 0))
    x["vendors"] = sorted({r.get("vendor_as_written") for r in x["docks"] if r.get("vendor_as_written") and r["vendor_as_written"] not in ("Unknown", "DJI")} - {None})
    x["people"] = people_of(x["account_id"])
    x["ff"] = in_flytforce(x["account_id"])
def _rank(x):
    return (-CONF_RANK.get(x["best"]["confidence"], 0), -len(x["people"]), CN.get(x["cc"], x["cc"]), x["agency"])
TOP = sorted([x for x in by_acc.values() if x["dji"] and not x["ff"]], key=_rank)
LEFT_OUT = sorted([x for x in by_acc.values() if x["dji"] and x["ff"]], key=lambda x: (CN[x["cc"]], x["agency"]))
NOMAKER = sorted([x for x in by_acc.values() if not x["dji"] and not x["vendors"] and not x["ff"]], key=_rank)
COMPET = sorted([x for x in by_acc.values() if not x["dji"] and x["vendors"] and not x["ff"]], key=_rank)
OTHER_FF = [x for x in by_acc.values() if not x["dji"] and x["ff"]]
DOCK_AGENCIES = len(by_acc)
DJI_V = sum(1 for x in by_acc.values() if x["dji"] and x["best"]["confidence"] == "Verified")
DJI_ANY = sum(1 for x in by_acc.values() if x["dji"])

# ---------------------------------------------------------------- DJI dock or dock drone named in the paperwork, at testing or buying stage
DOCK_WORDS = re.compile(r"dji[^.]{0,40}dock|\bdock\s*[234]\b|matrice\s*[34]\s*t?d\b|\bm[34]td\b|\bm3d\b|\bm4d\b", re.I)
def doc_kind(url, quote):
    h = host(url)
    u = (url or "").lower()
    if any(k in h for k in ["ted.europa.eu", "doffin.no", "contractsfinder", "find-tender", "mercell", "evergabe", "simap", "hilma", "tendsign", "etenders", "placsp", "contrataciondelestado", "e-tendering", "tenderned", "udbud"]):
        return "Tender or award notice"
    if u.startswith("secura://pasted_text"):
        return "Official text, pasted"
    if u.startswith("secura://team_note"):
        return "Team note"
    if any(k in h for k in ["lokaalbeslist", "deliberations", "politie.be", "gemeente", "kommune", "raad", "council"]) or "/besluit" in u or "notul" in u:
        return "Council or agency record"
    if any(k in h for k in ["heliguy", "droniq", "geoaerospace", "dji.com", "instop", "dronewatch", "dronemag"]):
        return "Vendor or trade press"
    return "Press or other page"
STAGE_OF_INTEREST = {"Pilot", "Procurement"}
ev_by_claim = collections.defaultdict(list)
for x in RAW["evidence"]:
    ev_by_claim[x["claim_id"]].append(x)
SRC = {s["id"]: s for s in RAW["sources"]}
PAPER = {}
for c in RAW["claims"]:
    if c.get("status") == "rejected":
        continue
    for x in ev_by_claim[c["id"]]:
        words = (x.get("quote") or "") + " " + (x.get("quote_translation") or "")
        if not DOCK_WORDS.search(words):
            continue
        aid = c["subject_account_id"]
        a = ACC.get(aid)
        if not a:
            continue
        pg = prog_by_acc.get(aid, {})
        stage = pg.get("stage")
        s = SRC.get(x["source_item_id"], {})
        kind = doc_kind(s.get("url"), words)
        from_tender = kind == "Tender or award notice" or c["claim_type"] in ("tender", "grant")
        if stage not in STAGE_OF_INTEREST and not from_tender and (c.get("stage") or "") not in ("pilot", "procurement"):
            continue
        item = PAPER.setdefault(aid, {"account_id": aid, "cc": a["country_code"], "type": tlabel(a.get("agency_type")), "agency": a["canonical_name"], "stage": stage or (c.get("stage") or "").capitalize() or "Not placed", "docs": [], "ff": in_flytforce(aid), "people": people_of(aid)})
        conf = {"verified": "Verified", "likely": "Likely", "single_weak_source": "Single weak source", "sources_disagree": "Conflicting"}.get((c.get("confidence_override") or c.get("confidence") or "").lower(), "Single weak source")
        item["docs"].append({"kind": kind, "conf": conf, "en": x.get("quote_translation") or x.get("quote"), "q": x.get("quote"), "url": s.get("url"), "date": s.get("publish_date"), "claim": c["claim_type"]})
        break
PAPER = sorted(PAPER.values(), key=lambda p: (CN.get(p["cc"], p["cc"]), tsort_key(p["type"]), p["agency"]))

# ---------------------------------------------------------------- dock tenders (one row per notice; Ostend's test centre called Drone Dock is a place name)
BS = D["buying_signals"]
DOCK_TENDERS, DROPPED_TEST_CENTRE = {}, 0
for cc, rows in BS["dock_tenders"].items():
    seen = {}
    for x in rows:
        w = " ".join(d.get("words", "") for d in (x.get("dock_words") or []))
        if "Drone Dock" in w and any(k in w for k in ("testcentrum", "test-en innovatiecentrum", "testinfrastructuur")):
            DROPPED_TEST_CENTRE += 1
            continue
        key = (x["buyer"], re.sub(r"^(Copy of |Contract award notice - (Revised )?)", "", x["title"] or "")[:40])
        prev = seen.get(key)
        if prev:
            prev["notices"] += 1
            if (x.get("published_on") or "") > (prev.get("published_on") or ""):
                seen[key] = dict(x, notices=prev["notices"])
        else:
            seen[key] = dict(x, notices=1)
    if seen:
        DOCK_TENDERS[cc] = sorted(seen.values(), key=lambda x: x.get("published_on") or "", reverse=True)

# ---------------------------------------------------------------- chart counts per country
BYCC = collections.defaultdict(collections.Counter)
for x in by_acc.values():
    if x["dji"]:
        BYCC[x["cc"]]["dji_v" if x["best"]["confidence"] == "Verified" else "dji_1"] += 1
    elif x["vendors"]:
        BYCC[x["cc"]]["compet"] += 1
    else:
        BYCC[x["cc"]]["nomaker"] += 1

# ---------------------------------------------------------------- contacts: every current job, with where the person comes from
LEVEL_WORDS = {"agency_head": "Agency head", "command_staff": "Command staff", "unit_lead": "Unit lead", "operator": "Operator", "civilian": "Civilian staff"}
CONTACTS = collections.defaultdict(list)
for j in RAW["employment"]:
    if j.get("end_date"):
        continue
    pp = PEOPLE.get(j.get("person_id"))
    a = ACC.get(j.get("account_id"))
    if not pp or not a or nkey(pp["full_name"]) in FF_PEOPLE:
        continue
    lead = next((r for r in leads_by_acc.get(a["account_id"], []) if r.get("person_id") == pp["id"] or nkey(r["name"]) == nkey(pp["full_name"])), None)
    CONTACTS[a["account_id"]].append({"name": pp["full_name"], "title": j.get("title") or j.get("title_native") or "", "level": LEVEL_WORDS.get(j.get("seniority_level") or "", ""),
                                      "lead": lead, "url": ((lead or {}).get("source") or {}).get("url")})
CONTACT_AGENCIES = sorted(({"account_id": aid, "cc": ACC[aid]["country_code"], "type": tlabel(ACC[aid].get("agency_type")), "agency": ACC[aid]["canonical_name"],
                            "people": sorted(v, key=lambda c: (c["lead"] is None, c["name"])), "ff": in_flytforce(aid), "dock": aid in by_acc} for aid, v in CONTACTS.items()),
                          key=lambda x: (CN.get(x["cc"], x["cc"]), tsort_key(x["type"]), x["agency"]))
