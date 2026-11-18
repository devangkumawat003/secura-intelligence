# Builds docs/research/partners/<slug>-events.json for batch americas (18 Nov 2026). Every quote is checked against the
# saved text in text/ (dumped with page-text.mts) before writing; a miss stops the build.
import json, os, re, unicodedata, glob, sys
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, "../../../partners"))
def text(pid):
    for f in glob.glob(os.path.join(HERE, "text", pid[:8] + "*.txt")):
        return open(f).read()
    raise SystemExit(f"no text for {pid}")
def norm(s):
    s = unicodedata.normalize("NFKC", s).replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    return re.sub(r"\s+", " ", s).strip()
def on(pids, q):
    return any(norm(q) in norm(text(p)) for p in pids)
I = {
 "ng26": "a004b046-b506-4e7a-b42a-73438bd7c369", "ng25": "7bfc2ac2-2346-4ae4-8656-85336e34b012", "ng24": "8f607a64-c199-4c16-92e4-8587528f1934",
 "cuav26": "252c7fd6-2cd1-43c8-b0a2-eb717ed47e29", "elev26": "83a94b17-7c27-4b08-a5c0-c5c94086cad1", "elev25": "e69be541-00b1-47e5-adc0-d62e4e3945a8",
 "nsa24": "bf9bb048-152e-4ea9-8224-0fb774169d2f", "iacp26": "70401daa-ee68-48e9-a73d-a66c63adee21", "iacp26m": "516320d2-cd19-4271-aff3-bcb5e7de6e07",
 "edrs26": "ecdaac22-c14b-4fbf-91bb-a3a3633fc440", "geo26": "4931311d-9666-4e15-a23a-77dabcf96c03", "re26": "c00fa49d-d762-43ac-b729-8258795cf7eb",
 "tsps26": "0080165b-7e5e-4b3f-99e8-46fc372c731a", "seiler26": "215302cf-4a94-4600-b94a-a22e63d0948a",
 "uvtdemo25": "66cbd848-10e5-4464-83c2-0e12ba4f3191", "uvtdemo24": "72244e0c-a506-476e-8884-abc6b5c46cd0",
 "mass26": "254c2e08-3aa2-4779-973c-14fc6a79070b", "fia26": "2600ca96-e12e-4d87-8f60-dbef643b85bb",
}
P = lambda fullName, titleWords, role, topic="", title="": dict(fullName=fullName, title=title, titleWords=titleWords, role=role, topic=topic)
def NG(year, people, key=None):
    d = {2024: ("ng24", "2024-02-24"), 2025: ("ng25", "2025-02-25"), 2026: ("ng26", "2026-09-29")}[year]
    return dict(key=key or f"nestgen{str(year)[2:]}", item=I[d[0]], name="NestGen", year=year, start=d[1], end=d[1], city="", country="", role="speaker", words="", booth="", people=people, status="held")
FILES = {
 "drone-nerds": ("Drone Nerds", [
   dict(key="cuav26", item=I["cuav26"], name="Commercial UAV Expo", year=2026, start="2026-09-01", end="2026-09-03", city="Las Vegas", country="US", role="exhibitor", words="Drone Nerds, Booth 831.", booth="831", people=[], status="announced"),
   dict(key="elev25", item=I["elev25"], name="ElevateUAV Summit", year=2025, start="2025-10-21", end="2025-10-22", city="Miami", country="US", role="organiser", words="The ElevateUAV Summit, hosted by Drone Nerds", booth="", people=[], status="announced"),
   dict(key="elev26", item=I["elev26"], name="ElevateUAV Summit", year=2026, start="2026-11-17", end="2026-11-18", city="Hallandale Beach", country="US", role="organiser", words="Drone Nerds is bringing its ElevateUAV Summit back for a fourth year", booth="", people=[], status="announced"),
   dict(key="nsa24", item=I["nsa24"], name="National Sheriffs Association’s Winter Conference", year=2024, start="2024-02-03", end="2024-02-06", city="Washington DC", country="US", role="exhibitor", words="Drone Nerds will be at NSA Winter Expo from February 3rd through February 6th at booth #27.", booth="27", people=[], status="announced"),
   NG(2025, [P("Jeremy Schneiderman", "Jeremy Schneiderman, Drone Nerds", "panellist", "AI-Powered Skies and the Future of Autonomous Drones")]),
 ]),
 "multicopter-warehouse": ("Multicopter Warehouse", [
   dict(key="iacp26", item=I["iacp26"], otherItems=[I["iacp26m"]], name="International Association of Chiefs of Police (IACP) Conference", year=2026, start="2026-10-24", end="2026-10-27", city="", country="US", role="exhibitor", words="Visit Booth 1489 to explore the latest drone technology for law enforcement and public safety", booth="1489", people=[], status="announced"),
   dict(key="edrs26", item=I["edrs26"], name="Energy Drone and Robotics Summit", year=2026, start="", end="", city="Houston", country="US", role="exhibitor", words="Visit us at Booth #407", booth="407 (with FlytBase)", people=[], status="announced"),
   dict(key="geoweek26", item=I["geo26"], name="GeoWeek", year=2026, start="2026-02-16", end="2026-02-18", city="Denver", country="US", role="exhibitor", words="Visit us at Booth #1011", booth="1011", people=[], status="announced"),
   dict(key="re26", item=I["re26"], name="RE+ 2026", year=2026, start="2026-11-17", end="2026-11-19", city="", country="US", role="exhibitor", words="MultiCopter Warehouse is exhibiting at RE+ 2026! Visit us in the West Hall at Booth W16110", booth="West Hall, W16110", people=[], status="announced"),
   dict(key="tsps26", item=I["tsps26"], name="2026 Texas Society of Professional Surveyors Conference", year=2026, start="2026-10-07", end="2026-10-10", city="", country="US", role="exhibitor", words="Visit Booth 301", booth="301 (with GeoShack)", people=[], status="announced"),
 ]),
 "volatus-aerospace": ("Volatus Aerospace", [
   dict(key="mass26", item=I["mass26"], name="Maritime & Arctic Security & Safety (MASS) Conference", year=2026, start="2026-07-13", end="2026-07-16", city="St. John's", country="CA", role="exhibitor", words="Visitors are invited to meet the Volatus team at Booth 3 throughout the conference", booth="3", people=[], status="announced"),
   dict(key="fia26", item=I["fia26"], name="Farnborough International Airshow", year=2026, start="2026-07-20", end="2026-07-24", city="Farnborough", country="GB", role="delegation", words="As part of the Team Canada delegation, Volatus will join leading Canadian aerospace and defence innovators", booth="Canadian Pavilion", people=[], status="announced"),
   NG(2024, [P("Glen Lynch", "Glen Lynch, Volatus Aerospace Corp.", "panellist", "CxO Panel Drone Autonomy Vision 2030"), P("Reno Mathews", "Reno Mathews, Volatus Aerospace", "speaker", "Mapping Out the US Regulatory Landscape")]),
 ]),
 "uvt": ("UVT", [
   NG(2024, [P("Chris Fink", "Chris Fink, Unmanned Vehicle Technologies (UVT)", "speaker", "Best Practices for Data Security in the Era of Drone Docks")]),
   NG(2025, [P("Christopher Baker", "Christopher Baker, UVT", "speaker", "Optimizing Facility Operations with Multi-Use Drone Fleets & Centralized Security Operations Center"),
             P("Matt Rybar", "Matt Rybar, UVT", "speaker", "Optimizing Facility Operations with Multi-Use Drone Fleets & Centralized Security Operations Center; Integrating Aerial Security with Enterprise-Grade Autonomous Drone Solutions"),
             P("Chris Fink", "Chris Fink, UVT", "speaker", "Integrating Aerial Security with Enterprise-Grade Autonomous Drone Solutions")]),
   NG(2026, [P("Christopher Baker", "Christopher Baker, Unmanned Vehicle Technologies (UVT)", "speaker", "Enabling Drone as a First Responder for High-Value Residential Communities")]),
   dict(key="uvtdemo25", item=I["uvtdemo25"], name="FotoKite & DJI Dock 3 Demonstration", year=2025, start="2025-05-19", end="2025-05-19", city="", country="US", role="organiser", words="Join Us for a Docked + Tethered Drone Demonstration at UVT's Innovation Center in Michigan.", booth="", people=[], status="announced"),
   dict(key="uvtdemo24", item=I["uvtdemo24"], name="Michigan Remote Operations Demonstration", year=2024, start="2024-05-06", end="2024-05-06", city="Fenton", country="US", role="organiser", words="a public safety drone demonstration hosted at the Unmanned Vehicle Technologies, Michigan Demonstration Site", booth="", people=[], status="announced"),
 ]),
 "titan-protection": ("Titan Protection", [
   NG(2025, [P("Ryan Smith", "Ryan Smith, Titan Protection", "speaker", "AI-Powered Skies and the Future of Autonomous Drones; Advancing Security with Remote Pilots & Autonomous Response and Patrol")]),
   NG(2026, [P("Ryan Smith", "Ryan Smith, Titan Protection", "speaker", "Blending Human Patrols & Autonomous Drones for 24/7 Perimeter Security")]),
 ]),
 "akaki-kunchulia-consulting": ("Akaki Kunchulia Consulting", [
   NG(2025, [P("Akaki Kunchulia", "Akaki Kunchulia, Akaki Kunchulia Consulting", "speaker", "Understanding the FAA Regulatory Framework for Docked BVLOS Operations")]),
 ]),
 "uavlatam": ("UAVLatam", [
   NG(2025, [P("Juan Bergelund", "Juan Bergelund, UAV Latam", "speaker", "AI-Powered Detection with Docked Drones in High-Stakes Environments")]),
 ]),
 "dslr-pros": ("DSLR Pros", [
   NG(2026, [P("Shanear Chiquette", "Shanear Chiquette, DSLRPros", "speaker", "Turnkey Autonomy in the Wild: Mobile Docking, BVLOS, and Managed Field Ops")]),
 ]),
 "walross-tech": ("Walross Tech", [
   NG(2026, [P("Rodrigo Mendoza", "Rodrigo Mendoza, Walross Tech & Innovation", "speaker", "Minimizing Fixed Camera Infrastructure in Large Industrial Sites with Autonomous Drones")]),
 ]),
 "martin-fablet": ("Martin Fablet", [
   NG(2026, [P("Federico De Hoyos", "Federico De Hoyos, Martín Fablet y Cía.", "speaker", "From a Gunshot Alert to a Drone Overhead in Minutes Across Montevideo, Uruguay")]),
 ]),
 "cp-galassi": ("C.P Galassi Ltda", [
   NG(2026, [P("Carlos Galassi", "Carlos Galassi, OCA Drones", "speaker", "How Bahia State Civil Police Monitored a Million-Person Crowd at the World's Biggest Street Party with Drones")]),
 ]),
 "exodrone": ("ExoDrone", [
   NG(2026, [P("Jean-Francois Pominville", "Jean-Francois Pominville, Exo Drone", "speaker", "How GardaWorld Runs Drone-Powered Security from Exo Drone's Centralized Command Center")]),
 ]),
 "seiler": ("Seiler", [
   dict(key="techday26", item=I["seiler26"], name="Seiler 2nd Annual Tech Day", year=2026, start="2026-01-27", end="2026-01-27", city="Noblesville", country="US", role="organiser", words="Seiler will host a free pre-conference Tech Day this January 27th, 2026!", booth="", people=[], status="announced"),
   dict(key="ispls26", item=I["seiler26"], newSeries=True, name="ISPLS Conference", year=2026, start="", end="", city="Noblesville", country="US", role="exhibitor", words="We will see you all at the conference at our booths #101-104 & 121", booth="101-104 and 121", people=[], status="announced"),
 ]),
 "flytbase": ("FlytBase", [
   NG(2024, [P("Achal Negi", "Achal Negi, FlytBase", "speaker", "Integrating Autonomous Enterprise Solutions with Docks"),
             P("Dhiraj Dhule", "Dhiraj Dhule, FlytBase", "speaker", "Integrating Autonomous Enterprise Solutions with Docks; Best Practices for Data Security in the Era of Drone Docks"),
             P("Nitin Gupta", "Nitin Gupta, FlytBase", "panellist", "CxO Panel Drone Autonomy Vision 2030"),
             P("Neel Sharma", "Neel Sharma, FlytBase", "speaker", "Getting Started with Autonomous Dock Operations"),
             P("Jeet Sigalkar", "Jeet Sigalkar, FlytBase", "speaker", "Getting Started with Autonomous Dock Operations")]),
   NG(2025, [P("Havish Bychapur", "Havish Bychapur, FlytBase", "speaker", "Role of UTM, FTS & DAA for Large-scale BVLOS Operations"),
             P("Dhiraj Dhule", "Dhiraj Dhule, FlytBase", "speaker", "Ensuring Enterprise-Grade Data Security with FlytBase Shield"),
             P("Nitin Gupta", "Nitin Gupta, FlytBase", "speaker", "AI-Powered Skies and the Future of Autonomous Drones")]),
   NG(2026, [P("Dhiraj Dhule", "Dhiraj Dhule, FlytBase", "speaker", "Redefining Automated Drone Operations in Oil and Gas with an Asset-First Approach")]),
 ]),
}
miss = 0
for slug, (partner, evs) in FILES.items():
    for e in evs:
        pages = [e["item"]] + e.get("otherItems", [])
        checks = [("name", e["name"], pages)] + ([("words", e["words"], pages)] if e["words"] else [])
        for p in e["people"]:
            checks += [("person", p["fullName"], pages), ("titleWords", p["titleWords"], pages)]
        for what, q, pp in checks:
            if not on(pp, q): print(f"MISS {slug} {e['key']} {what}: {q}"); miss += 1
if miss: sys.exit(f"{miss} misses, nothing written")
for slug, (partner, evs) in FILES.items():
    with open(os.path.join(OUT, f"{slug}-events.json"), "w") as f:
        json.dump({"partner": partner, "made": "2026-11-18", "batch": "americas", "events": evs}, f, ensure_ascii=False, indent=1)
    print("wrote", slug, len(evs))
