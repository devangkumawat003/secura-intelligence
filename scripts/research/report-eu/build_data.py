"""Build eu-data.json for the Europe drone/DFR report from eu-raw.json (export of scripts/research/report-eu.mts).
Owner decision 16: the report is built only from database rows. This script only reshapes them.
Rules here:
- A fact = a claim whose status is not 'rejected'. Only accounts with >= 1 fact appear in lists;
  all accounts count in the universe numbers.
- Confidence word: confidence_override wins, else confidence. confirmed -> Verified, likely -> Likely,
  unverified -> Single weak source, contradicted -> Conflicting. A hand-set override is marked by_hand (owner, 10 Nov 2026).
- Every list is grouped country -> agency type.
- Champions are left out (owner, 6 Nov 2026).
Run: python3 -I build_data.py [eu-raw.json] [eu-data.json]
"""
import json, os, re, sys
from collections import Counter, defaultdict
from datetime import datetime, timezone
from urllib.parse import urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
RAW = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "eu-raw.json")
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "eu-data.json")
R = json.load(open(RAW))

TYPE_LABELS = {
    "police_local": "Local police", "police_national": "National police", "ministry_of_interior": "Ministry of interior",
    "fire": "Fire", "ministry_of_defence": "Ministry of defence", "emergency_management": "Emergency management",
    "search_and_rescue": "Search and rescue", "corrections": "Corrections", "campus_public_safety": "Campus public safety",
    "ems": "EMS", "border_guard": "Border guard", "coast_guard": "Coast guard", "customs": "Customs",
    "military_police": "Military police", "port_authority": "Port authority", "airport_operator": "Airport operator",
    "municipality": "Municipality", "regional_government": "Regional government", "environment_agency": "Environment agency",
    "forestry": "Forestry", None: "Type not set",
}
TYPE_ORDER = list(TYPE_LABELS)
POLICE_FIRE = {"police_local", "police_national", "fire"}
COUNTRY_NAMES = {
    "AD": "Andorra", "AL": "Albania", "AT": "Austria", "BA": "Bosnia and Herzegovina", "BE": "Belgium", "BG": "Bulgaria",
    "CH": "Switzerland", "CY": "Cyprus", "CZ": "Czechia", "DE": "Germany", "DK": "Denmark", "EE": "Estonia", "ES": "Spain",
    "FI": "Finland", "FR": "France", "GB": "United Kingdom", "GR": "Greece", "HR": "Croatia", "HU": "Hungary", "IE": "Ireland",
    "IS": "Iceland", "IT": "Italy", "LI": "Liechtenstein", "LT": "Lithuania", "LU": "Luxembourg", "LV": "Latvia", "MC": "Monaco",
    "MD": "Moldova", "ME": "Montenegro", "MK": "North Macedonia", "MT": "Malta", "NL": "Netherlands", "NO": "Norway",
    "PL": "Poland", "PT": "Portugal", "RO": "Romania", "RS": "Serbia", "SE": "Sweden", "SI": "Slovenia", "SK": "Slovakia",
    "SM": "San Marino", "TR": "Turkey", "UA": "Ukraine", "VA": "Vatican City", "XK": "Kosovo",
}
CONF_WORD = {"verified": "Verified", "likely": "Likely", "single_weak_source": "Single weak source", "sources_disagree": "Conflicting"}
STAGES = ["intent", "pilot", "procurement", "deployed", "expanded", "ended"]
STAGE_WORD = {"intent": "Evaluating", "pilot": "Pilot", "procurement": "Procurement", "deployed": "Deployed", "expanded": "Expanded", "ended": "Ended"}
TIER_WORD = {"primary": "Primary", "strong": "Strong", "weak": "Weak"}
# Vendor names matched in dock claims and tender supplier names (word as written is kept beside it).
VENDORS = [
    ("DJI", r"\bdji\b|matrice|\bm4td\b|\bm3td\b|dock ?[234]\b"), ("Skydio", r"skydio"), ("Nokia", r"nokia"),
    ("Citymesh", r"citymesh"), ("Flock Safety", r"\bflock\b"), ("BRINC", r"\bbrinc\b"), ("Axon", r"\baxon\b"),
    ("Everdrone", r"everdrone"), ("Aviant", r"aviant"), ("DroneMatrix", r"drone ?matrix"), ("Sky-Hero", r"sky-?hero"),
    ("DBOX", r"\bd-?box\b"), ("Percepto", r"percepto"), ("Parrot", r"\bparrot\b"), ("Autel", r"\bautel\b"),
    ("Airobotics", r"airobotics"), ("Hextronics", r"hextronics"), ("Heisha", r"heisha"), ("Azur Drones", r"azur ?drones|skeyetech"),
    ("Quantum Systems", r"quantum[- ]systems"), ("Elistair", r"elistair"), ("Flyability", r"flyability"),
    ("FlytBase", r"flytbase"), ("Teledyne FLIR", r"\bflir\b|teledyne"), ("Shield AI", r"shield ?ai|v-?bat"),
]


def vendor_of(text):
    t = (text or "").lower()
    hits = [name for name, rx in VENDORS if re.search(rx, t)]
    return hits or (["Other or not named"] if t.strip() else ["Not named"])


def host(url):
    try:
        h = urlparse(url or "").netloc.lower()
        return h[4:] if h.startswith("www.") else h
    except Exception:
        return ""


def conf_word(c):
    return CONF_WORD.get(c.get("confidence_override") or c.get("confidence"), c.get("confidence_override") or c.get("confidence") or "Not set")


notes = []
accounts = {str(a["account_id"]): a for a in R["accounts"]}
sources = {str(s["id"]): s for s in R["sources"]}
people = {str(p["id"]): p for p in R["people"] + R.get("extraPeople", [])}
cc_of = lambda aid: (accounts.get(aid) or {}).get("country_code")
type_of = lambda aid: (accounts.get(aid) or {}).get("agency_type")

claim_status = Counter(c.get("status") for c in R["claims"])
claims = [c for c in R["claims"] if c.get("status") != "rejected"]
ev_by_claim = defaultdict(list)
for e in R["evidence"]:
    ev_by_claim[str(e["claim_id"])].append(e)
claims_no_ev = [c for c in claims if not ev_by_claim.get(str(c["id"]))]
if claims_no_ev:
    notes.append(f"{len(claims_no_ev)} accepted claims have no evidence row (kept in counts, flagged has_evidence=false).")
by_acc = defaultdict(list)
for c in claims:
    by_acc[str(c["subject_account_id"])].append(c)
fact_ids = set(by_acc)


def best_ev(c):
    """The evidence row to quote: supporting stance first, then highest source tier, then newest page."""
    rank = {"primary": 0, "strong": 1, "weak": 2}
    evs = ev_by_claim.get(str(c["id"]), [])
    def key(e):
        s = sources.get(str(e.get("source_item_id")), {})
        return (0 if e.get("stance", "supports") == "supports" else 1, rank.get(s.get("tier"), 3), -(int((s.get("publish_date") or "0000")[:4] or 0)))
    evs = sorted(evs, key=key)
    if not evs:
        return None
    e = evs[0]
    s = sources.get(str(e.get("source_item_id")), {})
    return {"quote": e.get("quote"), "en": e.get("quote_translation"), "url": s.get("url"), "host": host(s.get("url")),
            "date": s.get("publish_date"), "tier": TIER_WORD.get(s.get("tier"), s.get("tier")), "via": e.get("captured_via")}


def n_sources(c):
    return len({str(e.get("source_item_id")) for e in ev_by_claim.get(str(c["id"]), [])})


def group(rows, key_acc="account_id"):
    """country -> agency type label -> rows, both in a stable order."""
    out = {}
    for r in rows:
        aid = r[key_acc]
        cc = cc_of(aid) or "??"
        t = TYPE_LABELS.get(type_of(aid), type_of(aid))
        out.setdefault(cc, {}).setdefault(t, []).append(r)
    ordered = {}
    for cc in sorted(out):
        ordered[cc] = {t: out[cc][t] for t in sorted(out[cc], key=lambda x: [TYPE_LABELS.get(k) for k in TYPE_ORDER].index(x) if x in TYPE_LABELS.values() else 99)}
    return ordered


def acc_base(aid):
    a = accounts[aid]
    return {"account_id": aid, "agency": a.get("canonical_name"), "native_name": a.get("native_name"), "region": a.get("region"),
            "type": TYPE_LABELS.get(a.get("agency_type"), a.get("agency_type"))}


# ---------- universe and headline chain ----------
def latest(cs):
    return sorted(cs, key=lambda c: (c.get("event_date") or "", STAGES.index(c["stage"]) if c.get("stage") in STAGES else -1), reverse=True)[0]


chain_keys = ["agencies_checked", "with_public_evidence", "with_drone_program", "with_dock", "with_confirmed_dock", "with_confirmed_dji_dock"]
acc_flags = {}
flag_diff = []
for aid, a in accounts.items():
    cs = by_acc.get(aid, [])
    docks = [c for c in cs if c["claim_type"] == "dock_deployment"]
    conf_docks = [c for c in docks if (c.get("confidence_override") or c.get("confidence")) == "verified"]
    dji = [c for c in conf_docks if "DJI" in vendor_of(json.dumps((c.get("value") or {}).get("vendor", "")) + " " + str((c.get("value") or {}).get("model", "")))]
    stage_cs = [c for c in cs if c["claim_type"] == "stage" and c.get("stage")]
    acc_flags[aid] = {"agencies_checked": True, "with_public_evidence": bool(cs), "with_drone_program": bool(stage_cs), "with_dock": bool(docks),
                      "with_confirmed_dock": bool(conf_docks), "with_confirmed_dji_dock": bool(dji)}
    if bool(dji) != bool(a.get("dji_dock_proven")):
        flag_diff.append(f"{a.get('canonical_name')} ({a.get('country_code')}, view {a.get('dji_dock_proven')}, own claims {bool(dji)}, parent {a.get('parent_account_id')})")


if flag_diff:
    notes.append(f"{len(flag_diff)} accounts: the app's dji_dock_proven flag differs from their own accepted DJI dock claims (this file counts own claims only; likely inherited from a parent account): " + "; ".join(flag_diff))


def chain(ids):
    return {k: sum(1 for i in ids if acc_flags[i][k]) for k in chain_keys}


countries = sorted({a.get("country_code") for a in accounts.values() if a.get("country_code")})
ids_by_cc = defaultdict(list)
for aid, a in accounts.items():
    ids_by_cc[a.get("country_code")].append(aid)

universe = {"europe": {"accounts": len(accounts), "by_type": dict(Counter(TYPE_LABELS.get(a.get("agency_type")) for a in accounts.values()).most_common())},
            "by_country": {cc: {"name": COUNTRY_NAMES.get(cc, cc), "accounts": len(ids_by_cc[cc]),
                                "by_type": dict(Counter(TYPE_LABELS.get(type_of(i)) for i in ids_by_cc[cc]).most_common()),
                                "research_status": dict(Counter(accounts[i].get("research_status") for i in ids_by_cc[cc]))} for cc in countries},
            "accounts_with_no_country": R.get("noCountry")}
headline = {"europe": chain(list(accounts)), "by_country": {cc: chain(ids_by_cc[cc]) for cc in countries},
            "by_country_type": {cc: {TYPE_LABELS.get(t): chain([i for i in ids_by_cc[cc] if type_of(i) == t]) for t in sorted({type_of(i) for i in ids_by_cc[cc]}, key=lambda x: TYPE_ORDER.index(x) if x in TYPE_ORDER else 99)} for cc in countries}}

# ---------- drone programs: current stage per agency ----------
programs_rows = []
for aid in fact_ids:
    a = accounts[aid]
    stage_cs = [c for c in by_acc[aid] if c["claim_type"] == "stage" and c.get("stage")]
    if not stage_cs:
        continue
    if a.get("stage"):
        cur, basis = a["stage"], "Most recent verified stage"
        src_c = next((c for c in sorted(stage_cs, key=lambda c: c.get("event_date") or "", reverse=True) if c["stage"] == cur), latest(stage_cs))
    else:
        src_c = latest(stage_cs)
        cur, basis = src_c["stage"], "Most recent stage fact (not verified)"
    programs_rows.append({**acc_base(aid), "stage": STAGE_WORD.get(cur, cur), "stage_basis": basis, "confidence": conf_word(src_c),
                          "event_date": a.get("stage_event_date") or src_c.get("event_date"), "date_quote": src_c.get("date_quote"),
                          "out_of_date": bool(a.get("stage_stale")), "stage_facts": len(stage_cs), "source": best_ev(src_c)})
programs_rows.sort(key=lambda r: (STAGES.index(next(k for k, v in STAGE_WORD.items() if v == r["stage"])) if r["stage"] in STAGE_WORD.values() else 9, r["agency"] or ""))


def stage_counts(rows):
    c = Counter(r["stage"] for r in rows)
    d = {STAGE_WORD[s]: c.get(STAGE_WORD[s], 0) for s in STAGES}
    d["Out of date"] = sum(1 for r in rows if r["out_of_date"])
    return d


stage_tab = {"europe": stage_counts(programs_rows),
             "by_country": {cc: stage_counts([r for r in programs_rows if cc_of(r["account_id"]) == cc]) for cc in countries},
             "by_country_type": {cc: {t: stage_counts(rs) for t, rs in g.items()} for cc, g in group(programs_rows).items()}}

# ---------- docks ----------
dock_rows = []
for aid in fact_ids:
    for c in by_acc[aid]:
        if c["claim_type"] != "dock_deployment":
            continue
        v = c.get("value") or {}
        vend = vendor_of(f"{v.get('vendor', '')} {v.get('model', '')}")
        dock_rows.append({**acc_base(aid), "claim_id": c["id"], "confidence": conf_word(c), "by_hand": bool(c.get("confidence_override") and c.get("confidence_override") != c.get("confidence")), "vendor_as_written": v.get("vendor"), "model_as_written": v.get("model"),
                          "vendor": vend, "is_dji": "DJI" in vend, "sites_at_least": v.get("count"), "site": v.get("site"), "stage": STAGE_WORD.get(c.get("stage"), c.get("stage")),
                          "event_date": c.get("event_date"), "date_quote": c.get("date_quote"), "disputed": bool(c.get("disputed")),
                          "sources": n_sources(c), "has_evidence": bool(ev_by_claim.get(str(c["id"]))), "source": best_ev(c)})
dock_rows.sort(key=lambda r: (["Verified", "Likely", "Single weak source", "Conflicting"].index(r["confidence"]) if r["confidence"] in CONF_WORD.values() else 9, r["agency"] or ""))


def dock_summary(rows):
    accs = {r["account_id"] for r in rows}
    return {"dock_facts": len(rows), "agencies": len(accs), "by_confidence": dict(Counter(r["confidence"] for r in rows)),
            "dji_agencies": len({r["account_id"] for r in rows if r["is_dji"]}),
            "verified_dji_agencies": len({r["account_id"] for r in rows if r["is_dji"] and r["confidence"] == "Verified"}),
            "sites_at_least": sum(r["sites_at_least"] or 0 for r in rows),
            "by_vendor": dict(Counter(v for r in rows for v in r["vendor"]).most_common())}


docks = {"europe": dock_summary(dock_rows), "by_country": {cc: dock_summary([r for r in dock_rows if cc_of(r["account_id"]) == cc]) for cc in countries if any(cc_of(r["account_id"]) == cc for r in dock_rows)},
         "rows": group(dock_rows)}

# ---------- planned deployments: intent stage facts ----------
planned_rows = []
for aid in fact_ids:
    for c in by_acc[aid]:
        if c["claim_type"] == "stage" and c.get("stage") == "intent":
            planned_rows.append({**acc_base(aid), "claim_id": c["id"], "confidence": conf_word(c), "summary": (c.get("value") or {}).get("summary"),
                                 "event_date": c.get("event_date"), "date_quote": c.get("date_quote"), "sources": n_sources(c), "source": best_ev(c)})
planned = {"europe": {"facts": len(planned_rows), "agencies": len({r["account_id"] for r in planned_rows})},
           "by_country": {cc: {"facts": n, "agencies": len({r["account_id"] for r in planned_rows if cc_of(r["account_id"]) == cc})} for cc, n in Counter(cc_of(r["account_id"]) for r in planned_rows).items()},
           "rows": group(planned_rows)}

# ---------- other public authorities ----------
other_rows = []
for aid in fact_ids:
    if type_of(aid) in POLICE_FIRE:
        continue
    cs = by_acc[aid]
    prog = next((r for r in programs_rows if r["account_id"] == aid), None)
    other_rows.append({**acc_base(aid), "facts": len(cs), "stage": prog["stage"] if prog else None, "dock": acc_flags[aid]["with_dock"],
                       "fact_types": dict(Counter(c["claim_type"] for c in cs)), "source": best_ev(sorted(cs, key=lambda c: c["claim_type"] != "dock_deployment")[0])})
other_univ = Counter((a.get("country_code"), TYPE_LABELS.get(a.get("agency_type"))) for a in accounts.values() if a.get("agency_type") not in POLICE_FIRE)
other = {"universe": {cc: {t: n for (c2, t), n in other_univ.items() if c2 == cc} for cc in countries},
         "with_facts": {cc: sum(1 for r in other_rows if cc_of(r["account_id"]) == cc) for cc in countries},
         "rows": group(other_rows)}

# ---------- competitors ----------
tenders = R["tenders"]
comp = defaultdict(lambda: {"dock_agencies": set(), "dock_facts": 0, "tenders": 0, "tender_buyers": set(), "countries": set(), "words": set()})
for r in dock_rows:
    for v in r["vendor"]:
        e = comp[v]; e["dock_facts"] += 1; e["dock_agencies"].add(r["account_id"]); e["countries"].add(cc_of(r["account_id"]))
        if r["vendor_as_written"]:
            e["words"].add(r["vendor_as_written"])
other_suppliers = Counter()
for t in tenders:
    for s in t.get("supplier_names") or []:
        for v in vendor_of(s):
            if v in ("Other or not named", "Not named"):
                other_suppliers[s.strip()[:120]] += 1
                continue
            e = comp[v]; e["tenders"] += 1; e["tender_buyers"].add(t.get("buyer_name") or t.get("account_name") or ""); e["countries"].add(t.get("country")); e["words"].add(s.strip()[:120])
competitors = sorted([{"vendor": k, "dock_agencies": len(v["dock_agencies"]), "dock_facts": v["dock_facts"], "awarded_tenders": v["tenders"],
                       "tender_buyers": len(v["tender_buyers"]), "countries": sorted(c for c in v["countries"] if c), "as_written": sorted(v["words"])[:10]}
                      for k, v in comp.items()], key=lambda x: (-(x["dock_agencies"] * 100 + x["awarded_tenders"]), x["vendor"]))
competitors_by_country = {}
for r in dock_rows:
    for v in r["vendor"]:
        competitors_by_country.setdefault(cc_of(r["account_id"]), Counter())[v] += 1
competitors_by_country = {cc: dict(c.most_common()) for cc, c in sorted(competitors_by_country.items())}

# ---------- buying signals: tenders and waivers ----------
waivers = R["waivers"]
tender_counts = {cc: {"tenders": sum(1 for t in tenders if t.get("country") == cc), "awarded": sum(1 for t in tenders if t.get("country") == cc and t.get("lifecycle") == "awarded"),
                      "dock_tenders": sum(1 for t in tenders if t.get("country") == cc and t.get("dock_words")),
                      "linked_to_account": sum(1 for t in tenders if t.get("country") == cc and t.get("account_id"))}
                 for cc in sorted({t.get("country") for t in tenders if t.get("country")})}
waiver_counts = {cc: {"waivers": sum(1 for w in waivers if w.get("country") == cc), "linked_to_account": sum(1 for w in waivers if w.get("country") == cc and w.get("account_id")),
                      "no_date": sum(1 for w in waivers if w.get("country") == cc and not w.get("issued_on"))}
                 for cc in sorted({w.get("country") for w in waivers if w.get("country")})}
tshape = lambda t: {"buyer": t.get("buyer_name") or t.get("account_name"), "account_id": t.get("account_id"), "title": t.get("title_en") or t.get("title"), "title_native": t.get("title"),
                    "amount": t.get("amount"), "lifecycle": t.get("lifecycle"), "published_on": t.get("published_on"), "awarded_on": t.get("awarded_on"),
                    "suppliers": t.get("supplier_names") or [], "dock_words": t.get("dock_words") or [], "url": t.get("url"), "reference": t.get("reference")}
by_cc = lambda rows: {cc: [r for r in rows if r.get("country") == cc] for cc in sorted({r.get("country") for r in rows if r.get("country")})}
buying_signals = {
    "tender_counts": tender_counts, "waiver_counts": waiver_counts,
    "europe": {"tenders": len(tenders), "awarded": sum(1 for t in tenders if t.get("lifecycle") == "awarded"), "dock_tenders": sum(1 for t in tenders if t.get("dock_words")), "waivers": len(waivers)},
    "dock_tenders": {cc: [tshape(t) for t in sorted(rs, key=lambda t: t.get("published_on") or "", reverse=True)] for cc, rs in by_cc([t for t in tenders if t.get("dock_words")]).items()},
    "largest_notices": {cc: [tshape(t) for t in sorted([t for t in rs if t.get("amount")], key=lambda t: -float(t["amount"]))[:10]] for cc, rs in by_cc(tenders).items()},
    "waivers_by_year": {cc: dict(sorted(Counter((w.get("issued_on") or "no date")[:4] if w.get("issued_on") else "no date" for w in rs).items())) for cc, rs in by_cc(waivers).items()},
    "waivers_by_operator": {cc: dict(Counter(w.get("account_name") or w.get("operator_name") or "not named" for w in rs).most_common(25)) for cc, rs in by_cc(waivers).items()},
}

# ---------- contacts (fact accounts only) ----------
emp = [e for e in R["employment"] if str(e["account_id"]) in fact_ids and not e.get("end_date")]
contacts = {"by_country": {}, "rows_seniority": {}}
for cc in countries:
    es = [e for e in emp if cc_of(str(e["account_id"])) == cc]
    if not es:
        continue
    contacts["by_country"][cc] = {"people": len({e["person_id"] for e in es}), "agencies": len({e["account_id"] for e in es}),
                                  "seniority": dict(Counter(e.get("seniority_level") or "not set" for e in es).most_common())}
contacts["europe"] = {"people": len({e["person_id"] for e in emp}), "agencies": len({e["account_id"] for e in emp}),
                      "seniority": dict(Counter(e.get("seniority_level") or "not set" for e in emp).most_common())}
lead_rows = []
for aid in fact_ids:
    for c in by_acc[aid]:
        if c["claim_type"] != "person_role":
            continue
        v = c.get("value") or {}
        p = people.get(str(c.get("subject_person_id")), {})
        lead_rows.append({**acc_base(aid), "person_id": c.get("subject_person_id"), "name": p.get("full_name"), "role_as_written": v.get("roleTitle"),
                          "proof_type": v.get("proofType"), "buying_role": v.get("championRole"), "confidence": conf_word(c), "sources": n_sources(c), "source": best_ev(c)})
contacts["drone_leads"] = group(lead_rows)
contacts["drone_leads_count"] = {"europe": len(lead_rows), **{cc: n for cc, n in Counter(cc_of(r["account_id"]) for r in lead_rows).items()}}

# ---------- events linked to fact accounts ----------
series = {str(s["id"]): s for s in R["series"]}
editions = {str(e["id"]): e for e in R["editions"]}
person_acc = defaultdict(set)
for e in R["employment"]:
    if str(e["account_id"]) in fact_ids:
        person_acc[str(e["person_id"])].add(str(e["account_id"]))
ev = defaultdict(lambda: {"people": [], "agencies": []})
for a in R["appearances"]:
    accs = person_acc.get(str(a["person_id"]))
    if accs:
        p = people.get(str(a["person_id"]), {})
        ev[str(a["edition_id"])]["people"].append({"name": p.get("full_name"), "role": a.get("role"), "topic": a.get("topic"),
                                                   "agencies": [accounts[x]["canonical_name"] for x in accs], "countries": sorted({cc_of(x) for x in accs})})
for pr in R["presence"]:
    if str(pr.get("account_id")) in fact_ids:
        s = sources.get(str(pr.get("source_item_id")), {})
        ev[str(pr["edition_id"])]["agencies"].append({**acc_base(str(pr["account_id"])), "country": cc_of(str(pr["account_id"])), "role": pr.get("role"), "words": pr.get("words"), "url": s.get("url")})
events = []
for eid, d in ev.items():
    e = editions.get(eid, {})
    s = series.get(str(e.get("series_id")), {})
    events.append({"edition_id": eid, "name": s.get("name"), "label": e.get("edition_label"), "year": e.get("year"), "city": e.get("city"), "country": e.get("country_code"),
                   "start_date": e.get("start_date"), "status": e.get("status"), "url": e.get("url") or s.get("website"), "event_type": s.get("event_type"),
                   "people": d["people"], "agencies": d["agencies"],
                   "account_countries": sorted({c for p in d["people"] for c in p["countries"]} | {a["country"] for a in d["agencies"]})})
events.sort(key=lambda e: (-(e["year"] or 0), e["name"] or ""))
events_out = {"editions_total_in_db": len(R["editions"]), "linked_editions": len(events), "appearances_linked": sum(len(e["people"]) for e in events),
              "presence_linked": sum(len(e["agencies"]) for e in events),
              "by_account_country": {cc: [e["edition_id"] for e in events if cc in e["account_countries"]] for cc in countries if any(cc in e["account_countries"] for e in events)},
              "rows": events}

# ---------- methodology ----------
cited = defaultdict(set)  # source id -> countries citing it via evidence
for c in claims:
    for e in ev_by_claim.get(str(c["id"]), []):
        cited[str(e.get("source_item_id"))].add(cc_of(str(c["subject_account_id"])))
for r in R["register"]:
    if r.get("source_item_id"):
        cited[str(r["source_item_id"])].add(r.get("country"))


def src_stats(ids):
    ss = [sources[i] for i in ids if i in sources]
    return {"pages": len(ss), "by_tier": dict(Counter(TIER_WORD.get(s.get("tier"), s.get("tier") or "not set") for s in ss).most_common()),
            "by_language": dict(Counter(s.get("language") or "not set" for s in ss).most_common()),
            "by_year": dict(sorted(Counter((s.get("publish_date") or "")[:4] or "no date" for s in ss).items())),
            "by_capture": dict(Counter(s.get("capture_kind") or "web" for s in ss).most_common()),
            "wayback_copies": sum(1 for s in ss if "web.archive.org" in (s.get("url") or ""))}


ev_src = {str(e.get("source_item_id")) for c in claims for e in ev_by_claim.get(str(c["id"]), [])}
host_c = defaultdict(Counter)
for sid in ev_src:
    s = sources.get(sid)
    if s:
        for cc in cited[sid]:
            host_c[cc][host(s.get("url"))] += 1
        host_c["europe"][host(s.get("url"))] += 1
feeds_by_cc = defaultdict(list)
for f in R["feeds"]:
    cc = (f.get("country") or (str(f.get("source_url") or "").split(":")[1] if str(f.get("source_url") or "").startswith("research:") else "") or "").upper() or "??"
    feeds_by_cc[cc].append({"name": f.get("name"), "kind": f.get("kind"), "lane": f.get("lane"), "language": f.get("language"), "enabled": f.get("enabled"),
                            "pages": f.get("pages_total") or 0, "pages_with_facts": f.get("pages_with_facts") or 0, "last_run_at": f.get("last_run_at")})
methodology = {
    "sources_all": src_stats(set(cited)),
    "sources_behind_facts": {"europe": src_stats(ev_src), **{cc: src_stats({i for i in ev_src if cc in cited[i]}) for cc in countries if any(cc in cited[i] for i in ev_src)}},
    "feeds_by_country": {cc: {"feeds": len(fs), "pages": sum(x["pages"] for x in fs), "empty": sum(1 for x in fs if not x["pages"]),
                              "no_facts": sum(1 for x in fs if not x["pages_with_facts"]), "rows": sorted(fs, key=lambda x: -x["pages"])} for cc, fs in sorted(feeds_by_cc.items())},
    "hit_counts_export": R.get("hitCounts"),
    "top_hosts": {k: [{"host": h, "pages": n} for h, n in v.most_common(15)] for k, v in host_c.items()},
}

# ---------- appendix: relation counts ----------
mres = Counter((m.get("entity_kind"), m.get("resolution")) for m in R.get("mentions", []))
appendix = {"relations": {
    "claims_accepted": len(claims), "claims_by_status": dict(claim_status), "claims_by_type": dict(Counter(c["claim_type"] for c in claims).most_common()),
    "claims_by_confidence": dict(Counter(conf_word(c) for c in claims)),
    "quotes_behind_claims": sum(len(ev_by_claim.get(str(c["id"]), [])) for c in claims),
    "accounts_with_facts": len(fact_ids),
    "open_ai_suggestions_pending_review": len(R.get("openAnswers", [])),
    "current_jobs_at_fact_accounts": len(emp),
    "event_appearances": len(R["appearances"]), "event_presence": len(R["presence"]),
    "register_records": len(R["register"]), "tenders_linked_to_accounts": sum(1 for t in tenders if t.get("account_id")),
    "waivers_linked_to_accounts": sum(1 for w in waivers if w.get("account_id")),
    "crm_links_to_eu_accounts": sum(1 for c in R["crm"] if str(c.get("account_id")) in accounts),
    "mentions_by_kind_resolution": {f"{k} / {r}": n for (k, r), n in sorted(mres.items(), key=lambda x: -x[1])},
    "pending_names": sum(int(p.get("mentions") or 0) for p in R.get("pending", [])),
    "table_counts": R.get("tableCounts"),
}}

# ---------- odd things ----------
if R.get("noCountry"):
    notes.append(f"{R['noCountry']} accounts in the database have no country and are outside every country list.")
notype = [a for a in accounts.values() if not a.get("agency_type")]
if notype:
    notes.append(f"{len(notype)} European accounts have no agency type.")
facts_off_list = [c for c in R["claims"] if str(c["subject_account_id"]) not in accounts]
if facts_off_list:
    notes.append(f"{len(facts_off_list)} claims point at accounts outside the export.")
dock_no_count = sum(1 for r in dock_rows if not r["sites_at_least"])
if dock_no_count:
    notes.append(f"{dock_no_count} dock facts give no number of sites.")

out = {
    "meta": {"exported_at": R.get("exported_at"), "built_at": datetime.now(timezone.utc).isoformat(), "countries": {cc: COUNTRY_NAMES.get(cc, cc) for cc in countries},
             "agency_types": {k: v for k, v in TYPE_LABELS.items() if k}, "confidence_words": CONF_WORD, "stage_words": STAGE_WORD,
             "rules": "Facts = claims with status not rejected. Lists hold only accounts with >= 1 fact; universe counts hold every account. Champions left out."},
    "universe": universe, "headline": headline, "stages": stage_tab, "docks": docks, "planned_deployments": planned,
    "programs": group(programs_rows), "other_authorities": other, "competitors": {"europe": competitors, "dock_vendors_by_country": competitors_by_country, "other_tender_suppliers": dict(other_suppliers.most_common(40))},
    "buying_signals": buying_signals, "contacts": contacts, "events": events_out, "methodology": methodology, "appendix": appendix, "notes": notes,
}
json.dump(out, open(OUT, "w"), ensure_ascii=False, indent=1, default=lambda o: sorted(o) if isinstance(o, set) else str(o))

# ---------- summary ----------
print("wrote", OUT, f"{os.path.getsize(OUT)//1024} KB")
print("keys:", list(out))
print(f"{'cc':4}{'accts':>7}{'evid':>6}{'prog':>6}{'dock':>6}{'cDock':>6}{'cDJI':>6} | stages E/P/Pr/D/X/End | tenders waivers leads")
for cc in countries:
    h = headline["by_country"][cc]; s = stage_tab["by_country"][cc]
    print(f"{cc:4}{h['agencies_checked']:>7}{h['with_public_evidence']:>6}{h['with_drone_program']:>6}{h['with_dock']:>6}{h['with_confirmed_dock']:>6}{h['with_confirmed_dji_dock']:>6} | "
          + "/".join(str(s[STAGE_WORD[x]]) for x in STAGES) + f" | {tender_counts.get(cc, {}).get('tenders', 0)} {waiver_counts.get(cc, {}).get('waivers', 0)} {contacts['drone_leads_count'].get(cc, 0)}")
h = headline["europe"]; print("EU ", h, stage_tab["europe"])
print("docks:", docks["europe"])
print("competitors top:", [(c["vendor"], c["dock_agencies"], c["awarded_tenders"]) for c in competitors[:12]])
print("events linked:", events_out["linked_editions"], "| planned rows:", planned["europe"], "| other authorities w/ facts:", len(other_rows))
print("claims by status:", dict(claim_status))
for n in notes[:30]:
    print("NOTE:", n)
