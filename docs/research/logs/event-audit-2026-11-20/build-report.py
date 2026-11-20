"""Target events to the end of 2027: the manager report (owner, 20 Nov 2026).

Facts come from the app's database (audit-final.json, scripts/research/event-target-audit.mts). The research agents'
p*-verdicts.json add only the verdict (target / closed / one-off / duplicate), the audience line in the organiser's
own words, and "not announced" for a next edition the organiser has not published. Every synopsis is built from those
facts; nothing is written that the data does not hold.

    python3 docs/research/logs/event-audit-2026-11-20/build-report.py [audit.json]
"""
import glob
import html
import json
import os
import re
import sys
from datetime import date

HERE = os.path.dirname(os.path.abspath(__file__))
AUDIT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "audit-final.json")
OUT = os.path.join(HERE, "report", "target-events-2027.html")
TODAY = date(2026, 11, 20)

audit = json.load(open(AUDIT))
verdicts = {}
for f in sorted(glob.glob(os.path.join(HERE, "p*-verdicts.json"))):
    for s in json.load(open(f))["series"]:
        verdicts[s["id"]] = s

MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
COUNTRY = {
    "AE": "United Arab Emirates", "AL": "Albania", "AT": "Austria", "AU": "Australia", "BA": "Bosnia and Herzegovina", "BE": "Belgium",
    "BG": "Bulgaria", "CA": "Canada", "CH": "Switzerland", "CZ": "Czechia", "DE": "Germany", "DK": "Denmark", "EE": "Estonia",
    "EG": "Egypt", "ES": "Spain", "FI": "Finland", "FR": "France", "GB": "United Kingdom", "GR": "Greece", "HR": "Croatia",
    "HU": "Hungary", "IE": "Ireland", "IS": "Iceland", "IT": "Italy", "LU": "Luxembourg", "LV": "Latvia", "ME": "Montenegro",
    "MK": "North Macedonia", "MT": "Malta", "MX": "Mexico", "MY": "Malaysia", "NG": "Nigeria", "NL": "Netherlands", "NO": "Norway",
    "PL": "Poland", "PT": "Portugal", "QA": "Qatar", "RO": "Romania", "RS": "Serbia", "SA": "Saudi Arabia", "SE": "Sweden",
    "SI": "Slovenia", "SK": "Slovakia", "TH": "Thailand", "TR": "Türkiye", "UA": "Ukraine", "US": "United States",
}
CADENCE = {"annual": "Yearly", "biennial": "Every 2 years", "irregular": "Irregular", "one_off": "Once"}
TOPIC = {"dfr": "DFR", "docked_drones": "Docked drones", "drone_autonomy": "Drone autonomy", "drones": "Drones"}
REASON = {
    "priority_partner": "Milestone or Genetec attends, in a country with Tier 1–2 accounts",
    "accounts_high": "4 or more Tier 1–2 accounts attend",
    "scale_high": "10,000 or more attendees",
    "partner": "a partner attends",
    "accounts_medium": "1 to 3 Tier 1–2 accounts attend",
    "scale_medium": "1,000 or more attendees",
    "nothing_found": "no partner, account or scale figure found",
}
# FlytBase / NestGen are us: never a row (owner).
OURS = re.compile(r"\b(nestgen|flytbase)\b", re.I)


def iso(d):
    return date.fromisoformat(d) if d else None


def day(d):
    x = iso(d)
    return f"{x.day} {MONTHS[x.month - 1]} {x.year}" if x else ""


def span(a, b):
    x, y = iso(a), iso(b or a)
    if not x:
        return ""
    if x == y:
        return day(a)
    if x.year == y.year and x.month == y.month:
        return f"{x.day} to {y.day} {MONTHS[x.month - 1]} {x.year}"
    if x.year == y.year:
        return f"{x.day} {MONTHS[x.month - 1]} to {y.day} {MONTHS[y.month - 1]} {x.year}"
    return f"{day(a)} to {day(b)}"


def year_of(e):
    if not e:
        return None
    return e.get("year") or (int(e["start"][:4]) if e.get("start") else None)


def attendees(e):
    for f in (e or {}).get("figures", []):
        m = re.match(r"attendees:(\d+)", f)
        if m:
            return int(m.group(1)), "*" in f, re.search(r"\((\w+)\)", f).group(1) if "(" in f else None
    return None


def names(xs, n=3):
    xs = [x for x in xs if x]
    if not xs:
        return ""
    head = xs[:n]
    rest = len(xs) - len(head)
    text = ", ".join(head[:-1]) + (" and " if len(head) > 1 else "") + head[-1] if rest <= 0 else ", ".join(head) + f" and {rest} more"
    return text


def clean_audience(a):
    a = (a or "").strip().rstrip(".")
    if not a:
        return ""
    return a[0].upper() + a[1:]


AUD_EN_PATH = os.path.join(HERE, "report", "audience-en.json")
AUD_EN = json.load(open(AUD_EN_PATH)) if os.path.exists(AUD_EN_PATH) else {}
rows, excluded = [], []
for r in audit["rows"]:
    v = verdicts.get(r["id"], {})
    name = r.get("english") or r["name"]
    if OURS.search(r["name"]) or OURS.search(name):
        continue
    verdict = v.get("verdict") or "not_checked"
    if verdict in ("closed", "one_off", "duplicate", "not_an_event"):
        excluded.append({"name": name, "original": r["name"] if r.get("english") else None, "country": r.get("country"), "verdict": verdict,
                         "duplicateOf": v.get("duplicateOf"), "audience": clean_audience(AUD_EN.get(v.get("audience") or "", v.get("audience"))),
                         "note": (v.get("next") or {}).get("note") or ""})
        continue
    nx, last = r.get("next"), r.get("last")
    vn = v.get("next") or {}

    # Next edition
    if nx and nx.get("start"):
        next_text = span(nx["start"], nx.get("end")) + (f", {nx['city']}" if nx.get("city") else "")
        next_state = "dated"
    elif nx:
        next_text = f"{year_of(nx)}, dates not announced"
        next_state = "year"
    elif vn.get("status") == "not_announced":
        next_text = "Not announced"
        next_state = "not_announced"
    else:
        next_text = "Not in the app yet"
        next_state = "unknown"
    nyear = year_of(nx)

    # Cadence
    cad = CADENCE.get(r.get("cadence"), r.get("cadence"))
    if r.get("cadenceBasis") == "words":
        cad_note = f"“{r['cadenceWords']}”" if r.get("cadenceWords") else "stated by the organiser"
        cad_state = "proven"
    elif r.get("cadenceBasis") == "editions":
        cad_note = "from the edition years on the organiser's site"
        cad_state = "proven"
    else:
        cad = CADENCE.get(r.get("cadenceFromYears"), "Not proven yet") if r.get("cadenceFromYears") not in (None, "unknown") else "Not proven yet"
        cad_note = "from the editions in the app only" if cad != "Not proven yet" else ""
        cad_state = "editions_in_app" if cad != "Not proven yet" else "unproven"

    pp_next = sorted(set((nx or {}).get("priorityPartners", [])))
    pp_last = sorted(set((last or {}).get("priorityPartners", [])))
    p_next = sorted(set((nx or {}).get("partners", [])) - set(pp_next))
    p_last = sorted(set((last or {}).get("partners", [])) - set(pp_last))
    t_next = sorted(set((nx or {}).get("tier12", [])))
    t_last = sorted(set((last or {}).get("tier12", [])))
    a_next, a_last = (nx or {}).get("accounts", 0), (last or {}).get("accounts", 0)

    def topics(e):
        t = (e or {}).get("topics", {})
        return [TOPIC[k] for k in ("dfr", "docked_drones", "drone_autonomy") if t.get(k)]

    s_next, s_last = (nx or {}).get("sessions", 0), (last or {}).get("sessions", 0)
    prog = lambda e: (e or {}).get("programme", "not_checked") if e else "none"
    cfs = (nx or {}).get("cfs")
    cfs_deadline = (nx or {}).get("cfsDeadline")
    vc = v.get("cfs") or {}
    if cfs:
        cfs_state = "open" if not cfs_deadline or iso(cfs_deadline) >= TODAY else "closed"
    elif vc.get("status") == "none_found":
        cfs_state = "none_found"
    else:
        cfs_state = "not_checked"

    att_n, att_l = attendees(nx), attendees(last)
    att = att_n or att_l

    # Synopsis (owner: "a small paragraph that builds a case for us of why we should go"). Facts only, no label:
    # 1. who attends (the organiser's words, in English); 2. what we can prove about our accounts, Milestone / Genetec,
    # other partners and drone sessions, with the year; 3. scale and the next edition. A thin case says so plainly.
    TL = {"DFR": "DFR", "Docked drones": "docked drones", "Drone autonomy": "drone autonomy"}
    ly = year_of(last)
    parts = []
    aud = clean_audience(AUD_EN.get(v.get("audience") or "", v.get("audience")))
    if aud:
        parts.append(f"{aud}.")
    ev = []
    who, wyr = (t_next, nyear) if t_next else (t_last, ly)
    if who:
        ev.append(f"{len(who)} Tier 1–2 account{'s' if len(who) != 1 else ''} took part in {wyr} ({names(who)})")
    elif a_next or a_last:
        n_, y_ = (a_next, nyear) if a_next else (a_last, ly)
        ev.append(f"one of our accounts took part in {y_}, not a Tier 1–2 one" if n_ == 1 else f"{n_} of our accounts took part in {y_}, none of them Tier 1–2")
    if pp_next:
        ev.append(f"{names(pp_next)} {'are' if len(pp_next) > 1 else 'is'} confirmed for {nyear}")
    if pp_last and set(pp_last) - set(pp_next):
        ev.append(f"{names(sorted(set(pp_last) - set(pp_next)))} attended in {ly}")
    other = sorted(set(p_next) | set(p_last))
    if other:
        ev.append(f"{names(other, 3)} {'were' if len(other) > 1 else 'was'} there too")
    titles = (nx or {}).get("sessionTitles") if s_next else (last or {}).get("sessionTitles") if s_last else []
    if s_next or s_last:
        n_, y_ = (s_next, nyear) if s_next else (s_last, ly)
        tp = [TL[t] for t in (topics(nx) if s_next else topics(last))]
        on = f" on {', '.join(tp)}" if tp else ""
        if n_ == 1:
            ev.append(f"the {y_} programme had a drone session{on}" + (f": “{titles[0]}”" if titles else ""))
        else:
            ev.append(f"the {y_} programme had {n_} drone sessions{on}" + (f", among them “{titles[0]}”" if titles else ""))
    elif prog(last) == "none_on_programme" or prog(nx) == "none_on_programme":
        ev.append(f"the {ly if prog(last) == 'none_on_programme' else nyear} programme had no session on drones")
    if ev:
        s_ = "; ".join(ev) if len(ev) > 2 else " and ".join(ev)
        parts.append(s_[0].upper() + s_[1:] + ".")
    if not (who or a_next or a_last or pp_next or pp_last or other or s_next or s_last):
        parts.append("No account, partner or drone session is on record yet, so the case rests on the audience alone.")
    elif not (who or pp_next or pp_last) and not (s_next or s_last):
        parts.append("The case is thin: no Tier 1–2 account, priority partner or drone session is on record.")
    tail = []
    if att_n or att_l:
        val, pend, basis = att_n or att_l
        yr = nyear if att_n else ly
        tail.append(f"{'about ' if basis == 'typical' else ''}{val:,} attendees {'expected' if basis == 'expected' else 'reported'} for {yr}")
    if next_state == "dated":
        nt = f"the next edition is {next_text}"
        if cfs_state == "open":
            nt += f", and the call for speakers is open{' until ' + day(cfs_deadline) if cfs_deadline else ''}"
        tail.append(nt)
    elif next_state == "not_announced":
        tail.append("the organiser has not announced the next edition yet")
    elif next_state == "year":
        tail.append(f"the {nyear} edition has no dates yet")
    if tail:
        t_ = "; ".join(tail)
        parts.append(t_[0].upper() + t_[1:] + ".")
    synopsis = " ".join(p.strip() for p in parts if p.strip())

    rows.append({
        "id": r["id"], "name": name, "original": r["name"] if r.get("english") else None, "country": r.get("country"),
        "countryName": COUNTRY.get(r.get("country") or "", r.get("country") or "Several countries"),
        "group": r["group"], "verdict": verdict,
        "priority": r["priority"], "priorityReason": REASON.get(r["priorityReason"], r["priorityReason"]), "priorityBasis": r.get("priorityBasis"),
        "next": next_text, "nextState": next_state, "nextStart": (nx or {}).get("start"), "nextYear": nyear, "nextStatus": (nx or {}).get("status"),
        "last": span(last["start"], last.get("end")) if last and last.get("start") else (str(ly) if ly else ""), "lastYear": ly,
        "cadence": cad, "cadenceNote": cad_note, "cadenceState": cad_state,
        "website": r.get("website"),
        "cfs": cfs, "cfsDeadline": day(cfs_deadline) if cfs_deadline else None, "cfsState": cfs_state,
        "ppNext": pp_next, "ppLast": pp_last, "pNext": p_next, "pLast": p_last,
        "accNext": a_next, "accLast": a_last, "t12Next": t_next, "t12Last": t_last,
        "sNext": s_next, "sLast": s_last, "topicsNext": topics(nx), "topicsLast": topics(last),
        "progNext": prog(nx), "progLast": prog(last), "titles": (titles or [])[:4],
        "attendees": f"{att[0]:,}" if att else None,
        "synopsis": synopsis,
    })

order = {"high": 0, "medium": 1, "low": 2}
rows.sort(key=lambda x: (order[x["priority"]], x["nextStart"] or f"{x['nextYear'] or 9999}-12-31", x["name"]))

n = len(rows)
summary = {
    "events": n,
    "high": sum(1 for x in rows if x["priority"] == "high"),
    "medium": sum(1 for x in rows if x["priority"] == "medium"),
    "low": sum(1 for x in rows if x["priority"] == "low"),
    "dated": sum(1 for x in rows if x["nextState"] == "dated"),
    "notAnnounced": sum(1 for x in rows if x["nextState"] in ("not_announced", "unknown")),
    "mg": sum(1 for x in rows if x["ppNext"] or x["ppLast"]),
    "t12": sum(1 for x in rows if x["t12Next"] or x["t12Last"]),
    "drone": sum(1 for x in rows if x["sNext"] or x["sLast"]),
    "dfrish": sum(1 for x in rows if x["topicsNext"] or x["topicsLast"]),
    "cfsOpen": sum(1 for x in rows if x["cfsState"] == "open"),
    "website": sum(1 for x in rows if x["website"]),
    "cadence": sum(1 for x in rows if x["cadenceState"] == "proven"),
    "excluded": len(excluded),
    "checked": sum(1 for x in rows if x["verdict"] == "target"),
}
QUALITY = """
<p><b>These records are wrong in the app today. They are listed here and not hidden, and a fix is waiting on approval (S-local-109).</b> None of them changes an event's priority, except the Genetec row on Intersec Saudi Arabia 2026.</p>
<ul>
<li><b>Intersec Saudi Arabia 2026 did not take place.</b> Messe Frankfurt postponed it to October 2027, but the app holds a past 2026 edition (16 to 18 Nov) with a Genetec row. Read Intersec Saudi Arabia as a 2027 event.</li>
<li><b>Cities copied from the series.</b> When a page names no city, the app gives a new edition the series' usual city. Treat the city as unconfirmed for SäkerhetsDagen 2027, Archibald Reiss Days 2026, DronTech Asia 2027 (Bangkok in the app; the organiser says Kuala Lumpur), SOBRA 2027, Adria Security Summit 2027, Brannvesenkonferansen 2027, Redningskonferansen 2025, Expo Seguridad México 2026 and 2027, Borderless Border Management 2027, Kiirabi 2026 and Požární ochrana 2027.</li>
<li><b>Proof pages from another event.</b> 16 speaker or partner rows cite a page about a different event: Milestone speakers at Developer Summit 2026, XPerience Days DACH 2025, Technology Day Benelux 2025 and Poland 2026, XPerience Days USA 2026 and Bulgarian Security Summit 2026; Milestone at ISC West 2027 and GTC Berlin 2026; Droniq speakers at ILA 2026, Security Essen 2024 and 2026 and HUSUM WIND 2025. In most cases the person did attend and only the proof page is wrong. Three Milestone speaker rows (Benelux 2025, Poland 2026) are not on that edition's page at all.</li>
<li><b>One speaker who did not attend.</b> Airport Issues Conference 2026: a speaker from the draft agenda is not in the post-event recap.</li>
<li><b>Wrong website in the app</b> for about 30 series: a news article, a press release, a programme file or another year's page. Where research found the organiser's own site, this report shows that one.</li>
<li><b>Past editions still marked Expected</b> with no dates, for about 20 editions (Intersec 2024, INTERPOL European Regional Conference 2024 and 2025, Salon des maires 2024, Emergency Services Show 2024 and others). They do not affect the next editions shown here.</li>
<li><b>Dates to correct:</b> Tecnosec 2026 (5 to 6 Nov, not 6 Nov), ICAR 2026 (6 to 11 Oct, not to 10 Oct), Fagforbundet's fire conference 2026 (18 to 19 Mar, not from 17 Mar), Belügyi Drón Kupa 2025 (16 to 17 Sep, not 17 Sep).</li>
</ul>
<p>Not yet proven: Genetec's rows on the US vertical events and Canasa 2027 rest on Genetec's own events page, which lists the edition but not Genetec's role there.</p>
"""
METHOD = f"""
<ul>
<li><b>Which events.</b> Every series with an edition between 20 Nov 2026 and 31 Dec 2027 in the app, plus every recurring series without one yet whose past editions showed a strong signal: Milestone or Genetec, 3 or more Tier 1–2 accounts, a drone session, or 2 or more editions with a partner or an account. That made 251 series. Research then left out {summary['excluded']}: closed to companies, held once, duplicates and our own event.</li>
<li><b>How each was checked.</b> Research agents read each organiser's official site first, then its press releases, and saved every page they used. For each event they checked the next and last edition's dates, the website, the call for speakers, the cadence, the programme, partners and our accounts. Listing sites were used only when nothing else gave a date. Dates already in the app were compared with the official page.</li>
<li><b>What counts.</b> A fact is shown only when a saved page states it in its own words, and the app checks those words against the page. A drone session counts only when its own title, track or description is about drones. Milestone and Genetec rows were each opened at their source page and checked for that edition.</li>
<li><b>Programme states.</b> "None on the programme" means the programme was read and has no drone session. "Programme not published" means the organiser has not put it online yet. "Not checked" means no one has read it yet. These are kept apart so a no is a real no.</li>
<li><b>Cadence</b> comes from the organiser's own words where they give it, otherwise from the edition years on the organiser's site. "Not proven yet" means neither was found.</li>
<li><b>Gaps.</b> Pages behind logins, event apps, LinkedIn and some PDF programmes could not be read. They are logged per country for manual entry. Most 2027 programmes and attendee lists are not published yet, so next-edition attendance is thin: priority leans on the last edition.</li>
</ul>
"""
data = {"today": "20 Nov 2026", "summary": summary, "rows": rows, "excluded": sorted(excluded, key=lambda x: (x["verdict"], x["name"])), "quality": QUALITY, "method": METHOD}
os.makedirs(os.path.dirname(OUT), exist_ok=True)
json.dump(data, open(os.path.join(HERE, "report", "report-data.json"), "w"), ensure_ascii=False, indent=1)
tpl = open(os.path.join(HERE, "report", "template.html")).read()
open(OUT, "w").write(tpl.replace("/*__DATA__*/null", json.dumps(data, ensure_ascii=False).replace("</", "<\\/")))
print(OUT, summary)
