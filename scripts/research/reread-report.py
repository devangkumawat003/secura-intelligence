"""Second read, step 4 (owner, 4 Nov 2026; plan ~/.claude/plans/okay-so-all-the-wobbly-pancake.md). Pure file work.
Builds the Belgium picture only from the checked findings (checked.jsonl), the page facts (pages.jsonl), the app's
earlier suggestions (answers.jsonl) and the accounts' accepted state (accounts.json). Writes <work>/report.json.
Every count is a count of findings or agencies with its n; a fact seen only in this read is "Pending review", never proof.
Usage: python3 -I scripts/research/reread-report.py <work dir>"""
import json, os, sys, re, unicodedata, collections

W = sys.argv[1]
J = lambda f: [json.loads(l) for l in open(os.path.join(W, f), encoding="utf8") if l.strip()]
pages = {p["id"]: p for p in J("pages.jsonl")}
findings = J("checked.jsonl")
answers = J("answers.jsonl")
summaries = {s["page_id"]: s for s in J("page-summaries.jsonl")}
acc = json.load(open(os.path.join(W, "accounts.json"), encoding="utf8"))
results = {}
for f in sorted(os.listdir(os.path.join(W, "results"))):
    for r in J(os.path.join("results", f)):
        results[r["page_id"]] = r

def fold(s):
    s = unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower()
    s = re.sub(r"[^a-z0-9]+", " ", s).strip()
    return re.sub(r"^(de|la|le|les|het|the|l) ", "", s)

# Account names: canonical, native and aliases.
accounts = {a["account_id"]: a for a in acc["accounts"]}
name_ix = collections.defaultdict(set)
for a in acc["accounts"]:
    for n in (a.get("canonical_name"), a.get("native_name")):
        if n: name_ix[fold(n)].add(a["account_id"])
for al in acc["aliases"]:
    if al.get("alias") and al["account_id"] in accounts: name_ix[fold(al["alias"])].add(al["account_id"])
BODY = re.compile(r"\b(politiezone|politie zone|lokale politie|politie|pz|zp|zone de police|zone de police locale|police locale|police|polizeizone|polizei|"
                  r"hulpverleningszone|hvz|brandweerzone|brandweer zone|brandweer|brandweerpost|zone de secours|zone|hilfeleistungszone|"
                  r"van|de|du|des|la|le|het|der|regio|region|en|et|und)\b")
def core(s):
    s = re.sub(r"\(\s*\d{4}\s*\)", " ", s or "")  # zone numbers like (5297)
    return re.sub(r"\s+", " ", BODY.sub(" ", fold(s))).strip()
def acronyms(s):
    return set(re.findall(r"\(([A-Z][A-Z&.]{2,})\)", s or ""))
core_ix = collections.defaultdict(set)
for a in acc["accounts"]:
    for n in (a.get("canonical_name"), a.get("native_name")):
        if n and len(core(n)) >= 4: core_ix[core(n)].add(a["account_id"])
for al in acc["aliases"]:
    if al.get("alias") and al["account_id"] in accounts and len(core(al["alias"])) >= 4: core_ix[core(al["alias"])].add(al["account_id"])
acr_ix = collections.defaultdict(set); first_ix = collections.defaultdict(set)
for a in acc["accounts"]:
    for n in (a.get("canonical_name"), a.get("native_name")):
        for x in acronyms(n): acr_ix[x].add(a["account_id"])
        c = core(n)
        if c: first_ix[c.split(" ")[0]].add(a["account_id"])
FEDERAL = {fold(x) for x in ["Federal Police", "Federal Police Belgium", "Police Fédérale", "Police Fédérale Belge", "Federale Politie", "la police fédérale", "de federale politie", "Belgian Federal Police"]}
GENERIC = {fold(x) for x in ["federal", "fédéral", "politie", "police", "politiezone", "zone de police", "brandweer", "pompiers", "zone de secours", "hulpverleningszone",
           "lokale politie", "police locale", "federale politie", "police federale", "gemeente", "commune", "stad", "ville", "gemeenteraad", "conseil communal"]}

FIRE_W = re.compile(r"\b(brandweer\w*|pompiers?|secours|hulpverlening\w*|hilfeleistung\w*|feuerwehr|fire|incendie)\b")
POLICE_W = re.compile(r"\b(politi\w*|police|polizei\w*|pz|zp|polic\w*)\b")
def family(s):
    f = fold(s)
    return "fire" if FIRE_W.search(f) else "police" if POLICE_W.search(f) else None
def acc_family(aid):
    t = accounts[aid]["agency_type"] or ""
    return "fire" if t == "fire" else "police" if t.startswith("police") else "other"
def is_list(s):
    return "," in s or bool(re.search(r"\s(en|et|and|und)\s", fold(s))) and bool(re.search(r"\b(politiezones|zones|zonen)\b", fold(s)))
def ok_family(name, aid):
    fam = family(name)
    return fam is None or fam == acc_family(aid)

def resolve(name, page):
    """The account a name on this page refers to: exact name or alias first; then a page-linked account whose name
    contains the name or the other way round (8+ letters). Generic words never resolve. Returns (id, how)."""
    k = fold(name)
    if not k or k in GENERIC: return None, None
    hit = name_ix.get(k)
    if hit and len(hit) == 1: return next(iter(hit)), "name"
    if k in FEDERAL:
        fed = [a["account_id"] for a in acc["accounts"] if a["agency_type"] == "police_national" and fold(a["canonical_name"]) == "belgian federal police"]
        if len(fed) == 1: return fed[0], "name"
    c = core(name)
    if len(c) >= 4:
        hit = core_ix.get(c)
        if hit and len(hit) == 1 and ok_family(name, next(iter(hit))) and not is_list(name): return next(iter(hit)), "core_name"
        if " " not in c and len(c) >= 5 and family(name):
            hit = first_ix.get(c)
            if hit and len(hit) == 1 and ok_family(name, next(iter(hit))): return next(iter(hit)), "core_first_word"
    for x in acronyms(name):
        hit = acr_ix.get(x)
        if hit and len(hit) == 1: return next(iter(hit)), "acronym"
    linked = [x["id"] for x in page.get("accounts", []) if x["id"] in accounts]
    cands = []
    for aid in linked:
        a = accounts[aid]
        for n in [a.get("canonical_name"), a.get("native_name")] + [al["alias"] for al in acc["aliases"] if al["account_id"] == aid]:
            fn = fold(n)
            if len(k) >= 8 and fn and (k in fn or fn in k): cands.append(aid); break
    cands = sorted(c for c in set(cands) if ok_family(name, c))
    if len(cands) == 1 and not is_list(name): return cands[0], "page_link"
    return None, None

for f in findings:
    page = pages[f["page_id"]]
    f["url"] = page["url"]; f["title"] = page["title"]; f["publish_date"] = page["publish_date"]; f["origin_id"] = page["origin_id"]
    f["wayback"] = page["wayback"]; f["feeds"] = page["feeds"]
    name = f.get("agency")
    aid, how = resolve(name, page) if name else (None, None)
    if not aid and (f.get("agencyUnclear") or not name):
        pa = (results.get(f["page_id"], {}).get("pageAgencies") or [])
        if len(pa) == 1:
            aid, how = resolve(pa[0], page)
            if aid: how = "only_body_on_page"; name = name or pa[0]
    f["account_id"] = aid; f["match"] = how; f["agency_as_written"] = name

def agency_key(f):
    return ("acc", f["account_id"]) if f["account_id"] else (("name", fold(f["agency_as_written"])) if f.get("agency_as_written") and fold(f["agency_as_written"]) not in GENERIC else ("unclear", None))

LADDER = ["intent", "pilot", "procurement", "deployed", "expanded", "ended"]
cite = lambda f: {"words": f["words"], "en": f.get("wordsEnglish"), "url": f["url"], "page_id": f["page_id"], "publish_date": f["publish_date"], "date": f.get("date"), "past": bool(f.get("past")), "wayback": f["wayback"]}

# Per-agency profiles
prof = {}
for f in findings:
    k = agency_key(f)
    if k[0] == "unclear": continue
    p = prof.setdefault(k, {"account_id": f["account_id"], "name": accounts[f["account_id"]]["canonical_name"] if f["account_id"] else f["agency_as_written"],
                           "agency_type": accounts[f["account_id"]]["agency_type"] if f["account_id"] else None,
                           "region": accounts[f["account_id"]].get("region") if f["account_id"] else None,
                           "names_seen": set(), "drone_use": [], "dock": [], "competitor": [], "event": [], "stage": [], "pages": set(), "origins": set()})
    if f.get("agency_as_written"): p["names_seen"].add(f["agency_as_written"])
    host = re.sub(r"^https?://(web\.archive\.org/web/\d+/https?://)?", "", f["url"]).split("/")[0]
    p["k_be_page"] = p.get("k_be_page", False) or bool(re.search(r"\.(be|vlaanderen|brussels|wallonie|gent|antwerpen)$", host))
    row = {k2: f.get(k2) for k2 in ["vendor", "model", "count", "use", "operator", "site", "stage", "company", "kind", "product", "relation", "event", "place", "person", "role", "eventTopic", "subject"] if f.get(k2)}
    row["cite"] = cite(f)
    p[f["topic"]].append(row); p["pages"].add(f["page_id"]); p["origins"].add(f["origin_id"])
# Belgian or not: an account of ours is Belgian; a name we do not hold counts as Belgian only when it reads as a Belgian
# body (Dutch/French/German body words, or "Belg…"). Everything else is listed apart as "outside Belgium or unclear".
BE_WORDS = re.compile(r"\b(politie|politiezone|pz|zp|zone de police|police locale|police federale|federale politie|polizei|brandweer|hulpverleningszone|zone de secours|hilfeleistungszone|"
                      r"civiele bescherming|protection civile|gemeente|stad|commune|ville|provincie|province|provincial|provinciaal|vlaams|wallon|bruxelles|brussel|belg\w*|defensie|douane|gevangenis|prison)\b")
for k, p in prof.items():
    p["belgian"] = bool(p["account_id"]) or bool(BE_WORDS.search(fold(p["name"]))) or p["k_be_page"]
for p in prof.values():
    st = [r["stage"] for t in ("drone_use", "dock", "stage", "competitor") for r in p[t] if r.get("stage") in LADDER]
    p["stages_seen"] = sorted(set(st), key=LADDER.index)
    p["dock_vendors"] = sorted({(r.get("vendor") or "Unknown") for r in p["dock"]})
    p["drone_vendors"] = sorted({r["vendor"] for r in p["drone_use"] if r.get("vendor")})
    p["models"] = sorted({r["model"] for r in p["drone_use"] + p["dock"] if r.get("model")})
    p["names_seen"] = sorted(p["names_seen"]); p["n_pages"] = len(p["pages"]); p["n_origins"] = len(p["origins"]); del p["pages"], p["origins"]

# Market view
def canon_company(s):
    k = fold(s)
    for a, b in [("citymesh", "Citymesh"), ("nokia", "Nokia"), ("skydio", "Skydio"), ("flock", "Flock Safety"), ("brinc", "BRINC"), ("axon", "Axon"), ("parrot", "Parrot"),
                 ("autel", "Autel"), ("flir", "Teledyne FLIR"), ("quantum", "Quantum Systems"), ("skeye", "SkeyDrone"), ("dedrone", "Dedrone"), ("dronesense", "DroneSense"),
                 ("drone parts center", "Drone Parts Center"), ("droneland", "DroneLand"), ("flytbase", "FlytBase"), ("secura", "Secura"), ("sabca", "Sabca")]:
        if a in k: return b
    return (s or "").strip()
comp = {}
for f in findings:
    if f["topic"] != "competitor" or not f.get("company"): continue
    c = canon_company(f["company"])
    e = comp.setdefault(c, {"company": c, "kinds": collections.Counter(), "relations": collections.Counter(), "agencies": set(), "origins": set(), "findings": 0, "cites": []})
    e["kinds"][f.get("kind") or "unstated"] += 1; e["relations"][f.get("relation") or "unstated"] += 1; e["findings"] += 1; e["origins"].add(f["origin_id"])
    k = agency_key(f)
    if k[0] != "unclear" and prof.get(k, {}).get("belgian"): e["agencies"].add(prof[k]["name"])
    if len(e["cites"]) < 6: e["cites"].append(cite(f))
competitors = sorted(({**e, "kinds": dict(e["kinds"]), "relations": dict(e["relations"]), "agencies": sorted(x for x in e["agencies"] if x), "n_origins": len(e["origins"]), "origins": None} for e in comp.values()), key=lambda e: (-len(e["agencies"]), -e["n_origins"]))
for e in competitors: del e["origins"]

dock_by_vendor = collections.defaultdict(set); drone_by_vendor = collections.defaultdict(set); model_count = collections.defaultdict(set)
for k, p in prof.items():
    if not p["belgian"]: continue
    for v in p["dock_vendors"]: dock_by_vendor[v].add(p["name"])
    for v in p["drone_vendors"]: drone_by_vendor[canon_company(v) if fold(v) != "dji" else "DJI"].add(p["name"])
    for m in p["models"]: model_count[m].add(p["name"])
BEp = [p for p in prof.values() if p["belgian"]]
stage_top = collections.Counter((p["stages_seen"][-1] if p["stages_seen"] else "not stated") for p in BEp)
seg = collections.Counter(p["agency_type"] or "not in our accounts" for p in BEp if p["drone_use"] or p["dock"])

# Events
ev = {}
for f in findings:
    if f["topic"] != "event" or not f.get("event"): continue
    k = fold(f["event"])[:60]
    e = ev.setdefault(k, {"event": f["event"], "dates": set(), "places": set(), "people": [], "agencies": set(), "origins": set(), "cites": []})
    if f.get("date"): e["dates"].add(f["date"])
    if f.get("place"): e["places"].add(f["place"])
    if f.get("person"): e["people"].append({"person": f["person"], "role": f.get("role"), "agency": f.get("agency_as_written")})
    ak = agency_key(f)
    if ak[0] != "unclear": e["agencies"].add(prof.get(ak, {}).get("name") or f.get("agency_as_written"))
    e["origins"].add(f["origin_id"])
    if len(e["cites"]) < 4: e["cites"].append(cite(f))
events = sorted(({**e, "dates": sorted(e["dates"]), "places": sorted(e["places"]), "agencies": sorted(x for x in e["agencies"] if x), "n_origins": len(e.pop("origins"))} for e in ev.values()), key=lambda e: (-e["n_origins"], e["event"]))

# What we missed: per finding, did the app's reader leave a suggestion of the same question on the same page?
ans_by_page = collections.defaultdict(list)
for a in answers: ans_by_page[a["source_item_id"]].append(a)
QMAP = {"dock": "dock", "stage": "stage", "drone_use": "stage", "competitor": None, "event": None}
missed = collections.Counter(); missed_by_feed = collections.defaultdict(collections.Counter)
for f in findings:
    q = QMAP[f["topic"]]
    if q is None: status = "no field in the app's reader"
    else:
        st = {a["status"] for a in ans_by_page[f["page_id"]] if a["question"] == q}
        status = "accepted" if "accepted" in st or "edited" in st else "pending review" if "proposed" in st else "rejected" if "rejected" in st else "not suggested"
    missed[(f["topic"], status)] += 1
    for fd in f["feeds"]: missed_by_feed[fd][status] += 1
pages_with_findings = {f["page_id"] for f in findings}
pages_no_app_suggestion = sum(1 for pid in pages_with_findings if not ans_by_page[pid])

# Next steps per account (accepted state from the app's profile view; this read only adds Pending review)
champs = collections.Counter(c["agency_account_id"] for c in acc["champions"] if c["status"] != "lost")
next_steps = []
for a in acc["accounts"]:
    p = prof.get(("acc", a["account_id"]))
    tier = a["fit_override"] if a.get("fit_override") is not None else a.get("tier")
    dji_seen = bool(p and any(fold(v) == "dji" for v in p["dock_vendors"]))
    comp_dock = bool(p and any(fold(v) not in ("dji", "unknown") for v in p["dock_vendors"]))
    missing = []
    if not a.get("dji_dock_proven"): missing.append("DJI dock fact (Pending review in these pages)" if dji_seen else "DJI dock fact")
    if not champs[a["account_id"]]: missing.append("champion")
    if tier not in (1, 2): missing.append("SCUBA Tier 1 or 2" if tier is None else f"SCUBA Tier 1 or 2 (now Tier {tier})")
    if not p and missing == ["DJI dock fact", "champion", "SCUBA Tier 1 or 2"]: continue
    next_steps.append({"account_id": a["account_id"], "name": a["canonical_name"], "agency_type": a["agency_type"], "region": a.get("region"), "tier": tier,
                       "dji_dock_proven": bool(a.get("dji_dock_proven")), "champions": champs[a["account_id"]], "stage_app": a.get("stage"),
                       "stages_seen": p["stages_seen"] if p else [], "dji_dock_seen": dji_seen, "competitor_dock_seen": comp_dock,
                       "dock_vendors": p["dock_vendors"] if p else [], "n_findings": sum(len(p[t]) for t in ("drone_use", "dock", "competitor", "event", "stage")) if p else 0,
                       "missing": missing})
next_steps.sort(key=lambda x: (len(x["missing"]), not x["dji_dock_seen"], -x["n_findings"]))

matches = collections.Counter((f.get("agency_as_written"), accounts[f["account_id"]]["canonical_name"], f["match"]) for f in findings if f["account_id"])
match_table = [{"as_written": a, "account": b, "how": h, "n": n} for (a, b, h), n in matches.most_common()]
out = {
    "counts": {"pages_saved": len(pages), "pages_read": len(results), "pages_with_findings": len(pages_with_findings), "findings_kept": len(findings),
               "pages_with_findings_but_no_app_suggestion": pages_no_app_suggestion, "agencies_with_findings": len(prof),
               "agencies_in_accounts": sum(1 for k in prof if k[0] == "acc"), "agencies_not_in_accounts_belgian": sum(1 for k, p in prof.items() if k[0] == "name" and p["belgian"]),
               "agencies_outside_belgium_or_unclear": sum(1 for p in prof.values() if not p["belgian"]),
               "findings_by_topic": dict(collections.Counter(f["topic"] for f in findings)),
               "findings_agency_unclear": sum(1 for f in findings if agency_key(f)[0] == "unclear")},
    "market": {"competitors": competitors, "dock_by_vendor": {k: sorted(v) for k, v in dock_by_vendor.items()}, "drone_by_vendor": {k: sorted(v) for k, v in drone_by_vendor.items()},
               "models": {k: sorted(v) for k, v in sorted(model_count.items(), key=lambda x: -len(x[1]))}, "agencies_by_highest_stage_seen": dict(stage_top), "drone_agencies_by_segment": dict(seg)},
    "events": events,
    "missed": {"by_topic_status": [{"topic": t, "status": s, "n": n} for (t, s), n in sorted(missed.items())], "by_feed": {k: dict(v) for k, v in missed_by_feed.items()}},
    "profiles": sorted(({**p, "key": list(k)} for k, p in prof.items()), key=lambda p: (p["account_id"] is None, -p["n_origins"])),
    "next_steps": next_steps,
    "matches": match_table,
}
json.dump(out, open(os.path.join(W, "report.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1, default=list)
print(json.dumps(out["counts"], indent=1))
