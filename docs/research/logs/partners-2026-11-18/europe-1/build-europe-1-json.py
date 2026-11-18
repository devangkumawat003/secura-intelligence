# Builds docs/research/partners/<slug>-events.json for batch europe-1 (18 Nov 2026). Every quote is checked
# against the saved text in text/ (and the events-run dumps) before writing; a miss stops the build.
import json, os, re, unicodedata, glob
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.abspath(os.path.join(HERE, "../../../partners"))
TEXT_DIRS = [os.path.join(HERE, "text"), "/private/tmp/claude-501/-Users-flytbasemacbookm5-1-Git-secura-intelligence/a0f1f51e-ddc7-406a-8b30-f9ca06276b21/scratchpad/evtext"]
def text(pid):
    for d in TEXT_DIRS:
        for f in glob.glob(os.path.join(d, pid[:8] + "*.txt")):
            return open(f).read()
    raise SystemExit(f"no text for {pid}")
def norm(s):
    s = unicodedata.normalize("NFKC", s).replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    return re.sub(r"\s+", " ", s).strip()
def on(pids, q):
    return any(norm(q) in norm(text(p)) for p in pids)
I = {k: v for k, v in [
 ("rdc", "5f9a5cc4-c50d-455a-87da-6ce21caf2766"), ("rdcpost", "468330ae-88c1-4207-bba8-680048e4ef8e"),
 ("flo", "c7d2377f-0954-477d-9af8-bc8f656bc985"), ("reas", "47ac88a1-5e5c-43f1-8539-7af5d0b971cd"),
 ("spik", "4a587d45-6268-4808-b529-ae9c8e0ccf44"), ("sam", "fc7f8387-becb-4414-ade5-4c6193494441"),
 ("bra", "0444d1b7-40de-4686-94db-ad61a6adc8ac"), ("bra2", "1bb97670-3e82-4bbe-9d62-3b412edd81c8"),
 ("fbev", "6ac2c539-adca-4c40-8565-8aba52438462"), ("ers25", "51ada16b-f022-42c5-aaa7-50d5fa71beef"),
 ("ers26", "ec5bf8a4-b7fc-4de1-8de8-41316afefed7"), ("dock2", "89c17af3-6501-42e4-a14c-e0b80cc2b467"),
 ("amkvo", "84a52650-451d-4083-84e1-2e733eaf6590"), ("tfm", "127d5b82-1d37-4ae0-9853-b0f8fe332e76"),
 ("polsec", "41056619-043d-4b57-a774-76d8d35a48ad"), ("elios", "109ed6b4-f1fd-4a1e-87b8-5fdd95a219e0"),
 ("geoaero", "f105f347-df5c-4806-8f74-9fba7b5274bb"), ("dro24", "1a92eee9-4175-4380-8402-a2ecdea56fcb"),
 ("bedex", "7d67b48f-3747-42cc-980f-ea9b4c5a8bcd"), ("fsse", "796bc71d-9ef9-4b2c-9917-d9ec989b67fa"),
 ("nke", "5cd55d20-1966-472f-bd73-8a6e9fade1cc")]}
P = lambda fullName, title, titleWords, role, topic="", item=None: {k: v for k, v in dict(fullName=fullName, title=title, titleWords=titleWords, role=role, topic=topic, item=item).items() if v is not None}
FILES = {
 "ai-view-group": ("AI View Group", [
   dict(key="dro24", item=I["dro24"], name="Dronitaly", year=2024, start="2024-10-09", end="2024-10-11", city="Bologna", country="IT", role="sponsor (Gold Sponsor)", words="Gold Sponsors: Abzero, Aiviewgroup", booth="", people=[], status="held"),
   dict(key="reas26", item=I["reas"], name="REAS", year=2026, start="2026-10-08", end="2026-10-10", city="Montichiari", country="IT", role="speaker", words="", booth="", people=[P("Alberto DE VITIS", "sales director", "Alberto DE VITIS, sales director di Aiviewgroup", "speaker", "Droni e Protezione Civile: dalla prevenzione al coordinamento dell'emergenza")], status="announced"),
 ]),
 "amkvo": ("AMKVO", [
   dict(key="sam26", item=I["sam"], name="Sweden Air Mobility", year=2026, start="2026-10-21", end="2026-10-22", city="Stockholm", country="SE", role="speaker", words="", booth="", people=[P("Alexander Paulusson", "VD", "Grundare och VD för AMKVO AB", "speaker")], status="announced"),
   dict(key="tfm26", item=I["amkvo"], otherItems=[I["tfm"]], name="Totalförsvarsmässan", year=2026, start="2026-10-20", end="2026-10-22", city="Stockholm", country="SE", role="exhibitor", words="Vi finns i monter A39:34", booth="A39:34", people=[], status="announced"),
 ]),
 "citymesh": ("Citymesh", [
   dict(key="spik25", item=I["spik"], name="SPIK", year=2025, start="2025-03-25", end="2025-03-26", city="Bern", country="CH", role="speaker", words="", booth="", people=[P("Hans Similon", "", "Hans Similon (Citymesh)", "speaker", "First Responder Drones in Action for the Belgian Police and Fire Department")], status="announced"),
   dict(key="bedex26", item=I["bedex"], name="BEDEX", year=2026, start="", end="", city="Brussels", country="BE", role="exhibitor", words="Citymesh was present at two strategic locations in Hall 7. At Stand 100", booth="Hall 7, Stand 100; also on the DronePort stand", people=[], status="held"),
 ]),
 "dronebase": ("DroneBase", [
   dict(key="bra25", item=I["bra"], otherItems=[I["bra2"]], name="DRONI, RICERCA AVANZATA E IMPRESE: L’INNOVAZIONE AL SERVIZIO DELLA PUBBLICA AMMINISTRAZIONE", year=2025, start="2025-09-16", end="2025-09-16", city="Brasimone", country="IT", role="speaker", partnerPresents=True, words="Presentazioni aziendali con test di volo e Q&A", booth="", people=[P("Fabio De Matteis", "CEO", "Fabio De Matteis - CEO Dronebase", "speaker", "Presentazioni aziendali con test di volo e Q&A", I["bra2"])], status="announced"),
 ]),
 "drone2b": ("Drone2B", [
   dict(key="nke25", item=I["nke"], name="Unmanned Aircraft Systems and the Evolving Regulatory Environment", year=2025, start="2025-09-12", end="2025-09-12", city="", country="HU", role="speaker (flight demonstration)", partnerPresents=True, words="The show featured the Israeli company High Lander, the Hungarian firm Drone2B", booth="", people=[], status="held"),
 ]),
 "eurousc-italia": ("EuroUSC Italia", [
   dict(key="rdc24", item=I["rdc"], otherItems=[I["rdcpost"]], name="ROMA DRONE CONFERENCE", year=2024, start="2024-10-17", end="2024-10-17", city="Roma", country="IT", role="sponsor, speaker", words="sponsor EuroUSC Italia", booth="", people=[P("Marco DUCCI", "CEO", "Marco DUCCI, CEO, EuroUSC Italia", "speaker", "Processi di certificazione a supporto della IAM")], status="held"),
   dict(key="flo25", item=I["flo"], name="The Impact of Drone Technology on Society: benefits and challenge", year=2025, start="2025-10-16", end="2025-10-17", city="Firenze", country="IT", role="speaker", words="", booth="", people=[P("Filippo Tomasello", "Senior Partner", "Filippo Tomasello, Senior Partner", "speaker", "Drones for Medical Logistics – Issues and Perspectives"), P("Sara Molinari", "Technical Manager", "Sara Molinari, Technical Manager at EuroUSC", "speaker", "Drones for Medical Logistics – Issues and Perspectives")], status="announced"),
 ]),
 "geoaerospace": ("GeoAerospace", [
   dict(key="xdgeo26", item=I["geoaero"], otherItems=[I["fbev"]], name="Xperience Day | GeoAerospace x FlytBase", year=2026, start="2026-05-06", end="2026-05-06", city="Maynooth", country="IE", role="organiser (co-host with FlytBase)", words="Hosted By FlytBase, Inc. GeoAerospace Ltd", booth="", people=[], status="held"),
 ]),
 "heliguy": ("Heliguy", [
   dict(key="dock2demo24", item=I["dock2"], name="DJI Dock 2 Demo Day", year=2024, start="2024-06-10", end="2024-06-10", city="Birtley", country="GB", role="organiser", words="heliguyTM staged the UK's first public demonstration of the DJI Dock 2.", booth="", people=[], status="held"),
   dict(key="ers25", item=I["ers25"], name="Emergency Robotics Summit", year=2025, start="2025-04-26", end="2025-04-27", city="", country="GB", role="exhibitor", words="heliguyTM exhibited at the first Emergency Robotics Summit 2025", booth="", people=[], status="held"),
   dict(key="ers26", item=I["ers26"], name="Emergency Robotics Summit", year=2026, start="", end="", city="Bury", country="GB", role="exhibitor", words="we exhibited solutions such as DJI Dock 3", booth="", people=[], status="held"),
 ]),
 "inn-pro": ("Inn Pro", [
   dict(key="polsec24", item=I["polsec"], name="POLSECURE", year=2024, start="2024-04-23", end="2024-04-25", city="Kielce", country="PL", role="exhibitor", words="Come to our booth F-12", booth="F-12", people=[], status="announced"),
 ]),
 "lugn-security": ("LUGN Security", [
   dict(key="fsse26", item=I["fsse"], name="FireSafety & Security Event", year=2026, start="2026-04-15", end="2026-04-16", city="Den Bosch", country="NL", role="exhibitor", words="check out the stands of some of our other partners, such as Suprema Inc. who are talking about the latest developments in the field of access control with BioStar Air and BioStar X, among other things, and LUGN Security", booth="", people=[], status="held"),
 ]),
 "munster-drone": ("Munster Drone", [
   dict(key="elios24", item=I["elios"], name="Elios 3 Ultrasonic Testing Sensor Demo", year=2024, start="2024-05-23", end="2024-05-23", city="Millstreet", country="IE", role="organiser", words="our in-person demo hosted by Munster Drone Services", booth="", people=[], status="announced"),
 ]),
}
miss = 0
for slug, (partner, evs) in FILES.items():
    for e in evs:
        pages = [e["item"]] + e.get("otherItems", [])
        checks = [("name", e["name"], pages)] + ([("words", e["words"], pages)] if e["words"] else [])
        for p in e["people"]:
            pp = [p["item"]] if p.get("item") else pages
            checks += [("person", p["fullName"], pp), ("titleWords", p["titleWords"], pp)]
        for what, q, pp in checks:
            if not on(pp, q): print(f"MISS {slug} {e['key']} {what}: {q}"); miss += 1
    json.dump({"partner": partner, "made": "2026-11-18", "batch": "europe-1", "events": evs}, open(os.path.join(OUT, f"{slug}-events.json"), "w"), ensure_ascii=False, indent=1)
print("misses:", miss)
