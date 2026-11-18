# Batch rest (18 Nov 2026): build docs/research/partners/<slug>-events.json from the rows below, after checking every
# event name, role words, person name and title words against the saved text in text/<id>.txt (normalised the same
# way as the app's quote check: NFKC, collapsed whitespace, straight quotes). A miss stops the build.
import json, os, re, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, "../../../partners"))
TEXT = os.path.join(HERE, "text")

def norm(s):
    s = unicodedata.normalize("NFKC", s)
    s = s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    s = s.replace("**", "").replace("\\|", "|")
    return re.sub(r"\s+", " ", s).strip()

_cache = {}
def text(i):
    if i not in _cache:
        hits = [f for f in os.listdir(TEXT) if f.startswith(i)]
        if len(hits) != 1: sys.exit(f"page {i}: {len(hits)} text files")
        _cache[i] = norm(open(os.path.join(TEXT, hits[0])).read())
    return _cache[i]
def full(i):
    return [f for f in os.listdir(TEXT) if f.startswith(i)][0][:36]

misses = []
def check(pages, q, what):
    if not q: return
    if not any(norm(q) in text(p) for p in pages): misses.append(f"{what}: {q!r} not on {pages}")

NG24, NG25, NG26 = "8f607a64", "7bfc2ac2", "a004b046"
def ng(key, item, year, start, people):
    return dict(key=key, item=item, name="NestGen", year=year, start=start, end=start, city="", country="", role="speaker", words="", booth="", people=people, status="held")
def sp(name, company, topic, role="speaker"):
    return dict(fullName=name, title="", titleWords=f"{name}, {company}", role=role, topic=topic)

P = {}
P["Advanced Media AMT"] = ("advanced-media-amt", [
    ng("nestgen24", NG24, 2024, "2024-02-24", [sp("Pejman Ghorbani", "Advanced Media Trading (AMT)", "Best Practices for Data Security in the Era of Drone Docks")]),
    dict(key="mavic4launch25", item="39bc5964", name="DJI MAVIC 4 PRO Product Launch", year=2025, start="2025-05-22", end="2025-05-22", city="Abu Dhabi", country="AE", role="organiser",
         words="Advanced Media would like to cordially invite you to the official launch of DJI Mavic 4 Pro", booth="", people=[], status="announced"),
])
P["Aerodyne"] = ("aerodyne", [
    ng("nestgen25", NG25, 2025, "2025-02-25", [sp("Azfar Helmi", "Aerodyne Group", "[Case-Study] Optimizing Warehouse Asset Monitoring with Docked Drones")]),
    dict(key="lima25", item="2b60a9de", name="LANGKAWI INTERNATIONAL MARITIME AND AEROSPACE EXHIBITION", year=2025, start="2025-05-20", end="2025-05-24", city="Langkawi", country="MY", role="exhibitor",
         words="AERODYNE GROUP | MALAYSIA | C014", booth="C014", people=[], status="announced"),
])
P["Aeronex"] = ("aeronex", [
    dict(key="wps25", item="a71248ed", name="World Police Summit 2025", year=2025, start="2025-05-13", end="2025-05-15", city="Dubai", country="AE", role="exhibitor",
         words="the GNSS.AE team visited the booth of our partner AERONEX, which showcased the latest public safety drone technologies from DJI Enterprise", booth="", people=[], status="held"),
])
P["AISC"] = ("aisc", [ng("nestgen26", NG26, 2026, "2026-09-29", [sp("Arshad Bari", "AISC", "Autonomous Drone-as-First-Responder (ADFR) for Public Safety: How NEOM Is Benefiting from ADFR")])])
P["ASY Electronics"] = ("asy-electronics", [ng("nestgen25", NG25, 2025, "2025-02-25", [sp("Alexander Yap", "ASY Electronics", "Securing the Future by Addressing Complex Security Challenges")])])
P["DroneHub"] = ("dronehub", [
    dict(key="dronetecx25", item="0e515d79", name="DroneTECX 2025", year=2025, start="", end="", city="Lagos", country="NG", role="exhibitor, speaker", partnerPresents=True,
         words="As both an exhibitor and conference speaker, Dronehub Africa had a front-row seat to the action.", booth="", people=[], status="held"),
])
P["FS Systems"] = ("fs-systems", [ng("nestgen26", NG26, 2026, "2026-09-29", [sp("Robert Peacock", "FS Systems", "Building a Proactive Mine Security Program at FQM Kansanshi with Autonomous Drones")])])
P["HDRT"] = ("hdrt", [ng("nestgen25", NG25, 2025, "2025-02-25", [sp("Wilmur Lubbe", "HDRT", "BVLOS-Approved Mobilization and Application of Perimeter Security in a Residential Estate")])])
P["Hover UAV"] = ("hover-uav", [
    ng("nestgen24", NG24, 2024, "2024-02-24", [sp("Jackie Dujmovic", "Hover UAV", "Building Blocks of a Successful Drone -in-a-Box Trial Program")]),
    ng("nestgen25", NG25, 2025, "2025-02-25", [sp("Dylan Bishop", "Hover UAV", "Navigating BVLOS Compliance for Remote Operations Center (ROC)"),
                                              sp("Jackie Dujmovic", "Hover UAV", "Navigating BVLOS Compliance for Remote Operations Center (ROC)")]),
])
P["Ibn Firnas Drone Center"] = ("ibn-firnas-drone-center", [
    ng("nestgen26", NG26, 2026, "2026-09-29", [sp("Mohammed Kapadia", "Ibn Firnas Drone Center", "Detecting Illegal Dumping and Encroachment Across OQGN's Gas Pipelines with AI Change Detection")]),
    dict(key="firnas25", item="e26a6a5b", otherItems=["595e38fc", "c78f7424"], name="Ibn Firnas Summit", year=2025, start="", end="", city="Muscat", country="OM", role="organiser",
         words="Organised by Ibn Firnas Drone Center in partnership with Ministry of Housing and Urban Planning", booth="",
         people=[dict(fullName="Mohammed bin Abdullah al Harthy", title="CEO", titleWords="Mohammed bin Abdullah al Harthy, CEO of Ibn Firnas Drone Center", role="spokesperson", topic="")], status="held"),
])
P["Ripper Corp"] = ("ripper-corp", [ng("nestgen26", NG26, 2026, "2026-09-29", [sp("Jason Young", "Ripper Corp", "Running Automated Livestock and Water-Trough Monitoring Across Midfield's Farms with Docked Drones")])])
P["Sensorem"] = ("sensorem", [
    ng("nestgen24", NG24, 2024, "2024-02-24", [sp("Ed Boxall", "Sensorem", "Building Blocks of a Successful Drone -in-a-Box Trial Program")]),
    ng("nestgen25", NG25, 2025, "2025-02-25", [sp("Cooper Smart", "Sensorem", "AI-powered Industrial Site Operations with SensHub in Regional Australia"),
                                              sp("Ed Boxall", "Sensorem", "AI-powered Industrial Site Operations with SensHub in Regional Australia")]),
])
P["SSASS Holdings"] = ("ssass-holdings", [ng("nestgen26", NG26, 2026, "2026-09-29", [sp("Dean Polley", "SSASS Holdings", "How Siyanda Bakgatla Built First-of-Its-Kind Docked Drone Operations at a Platinum Mine")])])
P["Yarra Drones"] = ("yarra-drones", [ng("nestgen26", NG26, 2026, "2026-09-29", [sp("Ravi Murty", "Yarra Drones", "How Latrobe City Council Built Australia's First OEM-Agnostic Drone Command Centre")])])
P["NineTenths"] = ("ninetenths", [
    dict(key="sadex25", item="77d9d4a9", otherItems=["569f16d1"], name="SADEX 2025", year=2025, start="2025-09-01", end="2025-09-03", city="Riyadh", country="SA", role="exhibitor",
         words="Location: Stand B7, Riyadh Front Exhibitions and Conferences Center", booth="B7", people=[], status="announced"),
])
P["TerraDrone"] = ("terradrone", [
    dict(key="leap24", item="55821619", name="LEAP", year=2024, start="2024-03-04", end="2024-03-07", city="Riyadh", country="SA", role="exhibitor",
         words="We invite all attendees to visit our booth at the startup zone H3.A148", booth="H3.A148",
         people=[dict(fullName="Kota Kandori", title="CEO General Manager of Terra Drone Arabia and Director of Terra Drone Corporation", titleWords="Kota Kandori, CEO General Manager of Terra Drone Arabia and Director of Terra Drone Corporation", role="spokesperson", topic="")], status="announced"),
    dict(key="fmf25", item="19abd096", name="Future Minerals Forum 2025", year=2025, start="2025-01-14", end="2025-01-16", city="Riyadh", country="SA", role="exhibitor",
         words="Exhibiting at the Hub of Excellence, Booth TB-02", booth="Hub of Excellence, TB-02",
         people=[dict(fullName="Mahmoud Attia", title="Technical & Business Director of Terra Drone Arabia", titleWords="Mahmoud Attia, Technical & Business Director of Terra Drone Arabia", role="spokesperson", topic="")], status="held"),
    dict(key="cspi25", item="11f6dfc2", name="国際 建設・測量展", year=2025, start="2025-06-18", end="2025-06-21", city="Chiba", country="JP", role="exhibitor",
         words="「第7回 国際 建設・測量展(CSPI-EXPO2025)」に出展します", booth="", people=[], status="announced"),
    dict(key="highways25", item="f56fd868", otherItems=["abc6cf06"], name="Highways Saudi Arabia 2025", year=2025, start="2025-10-19", end="2025-10-20", city="Riyadh", country="SA", role="sponsor",
         words="announced its participation as a Silver Sponsor at Highways Saudi Arabia 2025", booth="",
         people=[dict(fullName="Ryan Hadi", title="Country Manager of Terra Drone Arabia", titleWords="Ryan Hadi, Country Manager of Terra Drone Arabia", role="spokesperson", topic="")], status="held"),
])
P["Sorabot"] = ("sorabot", [
    dict(key="kobe25", item="a38b2299", name="震災と未来のこうべ博", year=2025, start="2025-04-26", end="2025-04-27", city="Kobe", country="JP", role="exhibitor",
         words="震災と未来のこうべ博 @兵庫県神戸市 メリケンパーク RedDotDroneJapan株式会社と共同出展", booth="", people=[], status="announced"),
    dict(key="demo25", item="a38b2299", name="DJI Dock3デモ飛行会 in 千葉県君津市", year=2025, start="2025-05-09", end="2025-05-09", city="Kimitsu", country="JP", role="organiser",
         words="主催 合同会社SORABOT、Dアカデミー株式会社", booth="", people=[], status="announced"),
    dict(key="cspi25", item="a38b2299", name="CSPI", joinSeries="国際 建設・測量展", year=2025, start="2025-06-18", end="2025-06-21", city="Chiba", country="JP", role="exhibitor",
         words="CSPI @千葉県千葉市 幕張メッセ Atos株式会社と共同出展", booth="", people=[], status="announced"),
])
P["Systronics"] = ("systronics", [
    dict(key="dta24", item="d4b6c1f6", otherItems=["1ee7ebb2"], name="DronTech Asia 2024", year=2024, start="2024-11-25", end="2024-11-27", city="Bangkok", country="TH", role="exhibitor",
         words="DronTech Asia 2024 Exhibitors: ST Engineering, SYSTRONICS", booth="", people=[], status="announced"),
    dict(key="dta26", item="b6809411", name="DronTech Asia 2026", year=2026, start="2026-11-11", end="2026-11-13", city="Bangkok", country="TH", role="speaker", partnerPresents=True,
         words="Indoor demonstrations will feature ONCOMMAND, Disaster Response ID4 Association Thailand (D.R.A.T.), SYSTRONICS and 13 ENTERPRISE.", booth="", people=[], status="announced"),
])
P["IoT squared"] = ("iot-squared", [
    dict(key="scewc25", item="149eba0c", name="SCEWC", year=2025, start="", end="", city="", country="ES", role="exhibitor",
         words="Find iot squared in our Exhibition Area, Stand D101 in Hall 3.", booth="Hall 3, Stand D101", people=[], status="announced"),
])

for partner, (slug, events) in P.items():
    for e in events:
        pages = [e["item"]] + e.get("otherItems", [])
        check(pages, e["name"], f"{partner} {e['key']} name")
        check(pages, e["words"], f"{partner} {e['key']} words")
        for p in e["people"]:
            check(pages, p["fullName"], f"{partner} {e['key']} person")
            check(pages, p["titleWords"], f"{partner} {e['key']} titleWords")
            check(pages, p["topic"], f"{partner} {e['key']} topic")
if misses:
    print("\n".join(misses)); sys.exit(1)
for partner, (slug, events) in P.items():
    for e in events:
        e["item"] = full(e["item"])
        if "otherItems" in e: e["otherItems"] = [full(x) for x in e["otherItems"]]
    path = os.path.join(OUT, f"{slug}-events.json")
    json.dump({"partner": partner, "made": "2026-11-18", "batch": "rest", "events": events}, open(path, "w"), ensure_ascii=False, indent=1)
    print("wrote", path, len(events))
