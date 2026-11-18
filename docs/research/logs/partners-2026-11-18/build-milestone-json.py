# Builds docs/research/partners/milestone-events.json and checks every quote against the saved page text
# (docs/research/logs/partners-2026-11-18/text/<id>.txt, exported with scripts/research/page-text.mts).
# Run: python3 -I docs/research/logs/partners-2026-11-18/build-milestone-json.py
import json, os, re, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = os.path.join(HERE, "text")
OUT = os.path.join(HERE, "..", "..", "partners", "milestone-events.json")

def P(fullName, title, titleWords, role, topic="", item=None):
    d = {"fullName": fullName, "title": title, "titleWords": titleWords, "role": role, "topic": topic}
    if item: d["item"] = item
    return d

MS = "Milestone Systems"
E = []
def ev(key, item, name, year, start, end, city, country, role, words, booth, people, status, otherItems=None, nameWords=None):
    d = {"key": key, "item": item, "name": name, "year": year, "start": start, "end": end, "city": city, "country": country,
         "role": role, "words": words, "booth": booth, "people": people, "status": status}
    if otherItems: d["otherItems"] = otherItems
    E.append(d)

# ---- Trade shows and third-party conferences ----
ev("iscw25", "9df96f25-da42-4f30-828f-92d5e20fd9e9", "ISC West 2025", 2025, "2025-03-31", "2025-04-04", "Las Vegas", "US",
   "exhibitor, speaker", "is exhibiting and speaking at ISC West 2025", "18053",
   [P("Morten Illum", "Chief Revenue Officer", "Morten Illum, Chief Revenue Officer at Milestone", "spokesperson"),
    P("Tim Palmquist", "Vice President of Milestone Systems Americas", "Tim Palmquist, Vice President of Milestone Systems Americas", "spokesperson"),
    P("Rahul Yadav", "Chief Technology Officer", "Rahul Yadav, Chief Technology Officer at Milestone Systems", "spokesperson")],
   "announced", ["6bdc47c6-6b49-4408-b838-6994a5625c28", "bbf30271-5c10-4c43-93af-19b6141836c4", "d01f6e45-8104-4491-843a-15da353208ee"])
ev("iscw26", "622b5d20-4b1b-465a-b35d-dce36bafb537", "ISC West 2026", 2026, "2026-03-23", "2026-03-27", "Las Vegas", "US",
   "exhibitor", "the Milestone booth (#18053)", "18053",
   [P("Andrew Burnett", "Chief Technology Officer", "Andrew Burnett, Chief Technology Officer, Milestone Systems", "spokesperson", item="ffcbb54c-8409-4ee8-8c68-fa905ff0d502")],
   "announced", ["ffcbb54c-8409-4ee8-8c68-fa905ff0d502", "d6f84f37-14c4-45e1-acf0-22401334276f"])
ev("gsx24", "d01f6e45-8104-4491-843a-15da353208ee", "GSX 2024", 2024, "", "", "", "US",
   "exhibitor", "See it at GSX 2024 Booth #1675", "1675", [], "announced")
ev("gsx25", "1fc05db5-c575-41cd-8577-699a8cf1b49d", "Global Security Exchange (GSX) 2025", 2025, "2025-09-29", "2025-10-01", "New Orleans", "US",
   "exhibitor", "Global Security Exchange (GSX) 2025, Sept. 29-Oct. 1 in New Orleans (Booth 719)", "719",
   [P("Tim Palmquist", "Vice President, Americas", "Tim Palmquist, Vice President, Americas, Milestone Systems", "spokesperson")],
   "announced", ["77a19a7f-ec6b-4835-8158-ffb4d432a5d5"])
ev("gsx26", "d01f6e45-8104-4491-843a-15da353208ee", "GSX 2026", 2026, "", "", "", "US",
   "exhibitor", "GSX 2026 booth 2312", "2312", [], "announced")
ev("iacp25", "1fc05db5-c575-41cd-8577-699a8cf1b49d", "International Association of Chiefs of Police (IACP) Conference", 2025, "2025-10-18", "2025-10-21", "Denver", "US",
   "exhibitor", "International Association of Chiefs of Police (IACP) Conference, Oct. 18-21 in Denver (Booth 4011)", "4011",
   [P("Tim Palmquist", "Vice President, Americas", "Tim Palmquist, Vice President, Americas, Milestone Systems", "spokesperson")],
   "announced", ["1e5fd520-85ad-4ade-a170-c4a858a137f5"])
ev("intersec24", "d05b9bf8-8c98-4aed-8994-f671a9c40c9b", "Intersec 2024", 2024, "", "", "", "AE",
   "exhibitor", "Among the top exhibitors, Milestone Systems", "", [], "announced")
ev("intersec25", "61cb096f-309b-45c7-aced-b377961e4ca8", "Intersec 2025", 2025, "", "", "", "AE",
   "participant (the page does not say exhibitor or booth)", "We are proud to participate for the 15th time in Intersec 2025", "",
   [P("Louise Bou Rached", "Regional Director of META", "Louise Bou Rached, Regional Director of META at Milestone Systems", "spokesperson")],
   "held")
ev("intersec26", "56db8ddb-e516-4132-b541-e119ee06caf1", "Intersec Dubai 2026", 2026, "", "", "Dubai", "AE",
   "exhibitor", "Milestone Systems will be present at booth H1S24 at Intersec Dubai.", "H1S24",
   [P("Louise Bou Rached", "Director – Middle East, Turkey and Africa", "Louise Bou Rached, Director – Middle East, Turkey and Africa, Milestone Systems", "spokesperson"),
    P("Martin Stockfleth Larsen", "Chief Marketing Officer", "Martin Stockfleth Larsen, Chief Marketing Officer, Milestone Systems", "interviewed at the show", item="9da3475b-1e4e-456b-8328-e9c5c92dd283")],
   "announced", ["3694522a-541d-432e-aba1-0773967f4f1c", "69dd5b2f-01db-4961-993b-35a666295b18", "9da3475b-1e4e-456b-8328-e9c5c92dd283", "ab52334d-562f-46c7-8b60-a655feb1e875"])
ev("intersecksa25", "5d009a7a-1298-4b24-92f4-8a26c282cd96", "Intersec Saudi Arabia 2025", 2025, "", "", "", "SA",
   "exhibitor", "Milestone Systems will showcase its latest innovations at Intersec Saudi Arabia 2025", "",
   [P("Louise Bou Rached", "Director of Middle East, Turkey and Africa", "Louise Bou Rached, Director of Middle East, Turkey and Africa", "spokesperson"),
    P("Firas Al-Beiruti", "KSA Country Manager", "Firas Al-Beiruti, KSA Country Manager, Milestone Systems", "spokesperson")],
   "announced")
ev("essen26", "f19ae7dc-93dd-4ba2-bbba-50411bf3da44", "Security Essen 2026", 2026, "2026-09-22", "2026-09-25", "Essen", "DE",
   "exhibitor", "Weitere Informationen erhalten Besucher auf der Security Essen in Halle 5, Stand 5A17", "Halle 5, Stand 5A17",
   [P("Line Bang Riecke Hjardemaal", "Vice President Western Europe", "Line Bang Riecke Hjardemaal, Vice President Western Europe bei Milestone Systems", "spokesperson")],
   "announced", ["514bce9a-a302-4a7d-9c80-190360d7a57a"])
ev("asial25", "9edf9f98-fb3b-4a01-bcae-cbf5bba46928", "Security Exhibition & Conference 2025", 2025, "", "", "", "AU",
   "exhibitor", "Make sure you visit them at stand W41 at the Security Exhibition & Conference", "W41",
   [P("Maddie Nguyen", "Marketing Specialist", "Milestone Systems Marketing Specialist, Maddie Nguyen", "interviewed before the show")],
   "announced")
ev("asial26", "753946ae-a5ca-4f70-9cc2-5852fb92ad0f", "ASIAL Security Exhibition 2026", 2026, "", "", "Sydney", "AU",
   "exhibitor", "thank everyone who visited the Milestone stand", "", [], "held")
ev("esm25", "c712efeb-10c5-4d55-b2d0-8defafac41bb", "Expo Seguridad México 2025", 2025, "2025-06-24", "2025-06-26", "Ciudad de México", "MX",
   "exhibitor", "Milestone esta-rá ubicado en el estand 3035 de la feria", "3035",
   [P("José Brito", "Solutions Engineering Manager LATAM", "José Brito, Solutions Engineering Manager LATAM", "spokesperson")],
   "announced")
ev("ess25", "c3ac9dc0-2484-4d07-bbd8-7604270b77f3", "ESS+ 2025 International Security Fair", 2025, "2025-08-27", "2025-08-29", "Bogotá", "CO",
   "participant (the page says it will participate; no booth given)", "Milestone Systems will participate in the ESS+ 2025 International Security Fair", "", [], "announced")
ev("adria25", "cf26fd47-8ba5-432f-bcd6-95253137f4a1", "Adria Security Summit 2025", 2025, "2025-10-08", "2025-10-09", "Skopje", "MK",
   "award winner (a&s Adria Awards, Video Surveillance)", "Winner of the Video Surveillance category at the Adria Security Summit Awards 2025", "",
   [P("Michal Hillel", "Director for Central Eastern Europe & Israel", "Michal Hillel, Director for Central Eastern Europe & Israel", "spokesperson")],
   "held", ["2d12cf75-4a9b-4450-b653-9323cba2badd"])
ev("bss26", "be3c1871-5a85-4eaa-a388-15a661682995", "Bulgarian Security Summit", 2026, "2026-10-28", "2026-10-29", "Sofia", "BG",
   "speaker (opening presentation)", "The conference programme opened with Andrew Burnett, Chief Technology Officer at Milestone Systems", "",
   [P("Andrew Burnett", "Chief Technology Officer", "Andrew Burnett, Chief Technology Officer at Milestone Systems", "speaker", "Making the Right Choices in the AI Era")],
   "held", ["13eacf39-5dd4-486c-89e3-e891c01f505a"])
ev("trygg26", "1776ab60-fac3-479b-872e-6cdfa6856019", "Trygg & Säker", 2026, "", "", "Göteborg", "SE",
   "speaker", "Mats Ståhl, Western Europe Key Account Manager, Milestone", "",
   [P("Mats Ståhl", "Western Europe Key Account Manager", "Mats Ståhl, Western Europe Key Account Manager, Milestone", "speaker", "Framtidens videoövervakning – data, teknik och nya regelverk")],
   "announced", ["9b42e0f3-6140-4e7d-8b91-303ef4b6007a"])
ev("infopol26", "7fd13d1a-c7aa-46a3-9130-2daccfa70ba0", "INFOPOL | XPO112", 2026, "", "", "Kortrijk", "BE",
   "exhibitor", "MILESTONE SYSTEMS\nBREDA\nNL\n3120", "3120", [], "held")

# ---- Milestone's own events (organiser) ----
def own(key, item, name, year, start, end, city, country, words, people=None, status="announced", other=None):
    ev(key, item, name, year, start, end, city, country, "organiser", words, "", people or [], status, other)

own("police25", "7dbbaaa7-b700-4b25-af43-832bf16051a2", "Police Summit 2025: A 360° View on the Future of Policing", 2025, "2025-09-17", "2025-09-17", "Brussels", "BE",
    "Official Opening & Guest Registration\n802 Networks & Milestone",
    [P("Paul Dortmans", "", "Paul Dortmans (Milestone Systems)", "speaker", "Opening Remarks & Strategic Context"),
     P("Frederik Claus", "", "Frederik Claus (Milestone Systems)", "speaker", "Milestone Xprotect: Benefits for Policing"),
     P("Dave Müller", "", "Dave M&uuml;ller (Milestone Systems)", "speaker", "From Video to Evidence, the Xprotect Evidence Manager"),
     P("Florian Leibovici", "", "Florian Leibovici (Milestone Systems)", "speaker", "Instant insights, immediate impact with video analytics"),
     P("Roy Band", "", "Roy Band - Milestone Systems", "speaker", "Next Gen AI in Security - Glimpse into the Future")],
    other=["09bae07e-adb7-4b0e-bbd5-33c9fcc3a41a"])
own("mxdasia24", "6b94dbfb-f1b8-479f-9148-f3b7cff1c392", "Milestone XPerience Days 2024 Asia and SPAC", 2024, "2024-05-13", "2024-05-15", "Jakarta", "ID",
    "Milestone XPerience Days 2024 Asia and SPAC will be held on", other=["7284536e-250a-4f9c-9c82-ae00ee59a863"])
own("mxdnordics24", "219c8e5b-f0bc-48ea-a981-7dc62a9f16d9", "MILESTONE XPERIENCE DAYS Nordics 2024", 2024, "2024-05-21", "2024-05-21", "Gothenburg", "SE",
    "we will again be hosting a MILESTONE XPERIENCE DAYS Nordics 2024", other=["bb094ae9-c509-45af-8233-a5f5f045e9f1"])
own("mxdbenelux24", "c8d35363-5b18-4a61-9b80-de87c5c9371c", "MILESTONE XPERIENCE DAYS Benelux 2024", 2024, "2024-06-07", "2024-06-07", "Eindhoven", "NL",
    "MILESTONE XPERIENCE DAYS Benelux 2024 - June 7", other=["87ecb4b7-9d51-4be9-bde5-12495103026a"])
own("mxdegypt24", "e3492284-b6e6-4d79-9ccc-2a7d71f43633", "MILESTONE XPERIENCE DAYS Egypt 2024", 2024, "2024-07-24", "2024-07-24", "Cairo Heliopolis", "EG",
    "we will again be hosting a MILESTONE XPERIENCE DAYS Egypt 2024", other=["ade916b9-fe4b-47ab-8efc-f4ead90c6ca5"])
own("mxddubai24", "d1d24e9e-b76e-4af2-8d32-87be14b752f0", "MILESTONE XPERIENCE DAYS Middle East in Dubai 2024", 2024, "2024-09-09", "2024-09-10", "Dubai", "AE",
    "we will again be hosting a MILESTONE XPERIENCE DAYS Middle East in Dubai 2024", other=["36c17d0e-e8d8-4a31-af15-60c92012d977"])
own("mxdfrance24", "d21430e0-d568-4484-a57e-06394d00b38d", "MILESTONE XPERIENCE DAYS France 2024", 2024, "2024-09-12", "2024-09-12", "Paris", "FR",
    "we will again be hosting a MILESTONE XPERIENCE DAYS France 2024", other=["7c15e7a3-6035-4707-9cc2-2038e14413b5"])
own("mxduk24", "1c38856d-35f4-4e3a-8625-f2b65609b84b", "MILESTONE XPERIENCE DAYS United Kingdom 2024", 2024, "2024-09-18", "2024-09-18", "Sutton Coldfield", "GB",
    "we will again be hosting a MILESTONE XPERIENCE DAYS United Kingdom 2024", other=["762147f9-3cd4-4391-8ff2-9ed6b9b77e23"])
own("mxditalia24", "972363df-2ec9-4036-915a-e1ad4bf2e61e", "MILESTONE XPERIENCE DAYS Italia 2024", 2024, "2024-09-23", "2024-09-23", "Milano", "IT",
    "MILESTONE XPERIENCE DAYS Italia 2024 - September 23", other=["6812375c-82d9-4408-a5d5-beca1692aaab"])
own("mxdsaudi24", "c406bfb3-f55e-43d5-810b-bbd394084e21", "MILESTONE XPERIENCE DAYS Saudi Arabia 2024", 2024, "2024-11-12", "2024-11-12", "Riyadh", "SA",
    "MILESTONE XPERIENCE DAYS Saudi Arabia 2024 - November 12", other=["b648ca78-1351-429f-a19f-6ff7b2b3b85f"])
own("mxddach24", "7aa8a8fe-6bb3-4c76-817d-49d22ab7d329", "MILESTONE XPERIENCE DAYS DACH 2024", 2024, "2024-11-14", "2024-11-14", "München", "DE",
    "MILESTONE XPERIENCE DAYS DACH 2024 - November 14", other=["ca6add01-3c04-4447-acf1-f52326e0adc7"])
own("mtdromania25", "f5a091c7-9c1e-4daf-9bfc-c3cc5343d909", "MILESTONE TECHNOLOGY DAY 2025 ROMANIA", 2025, "2025-04-16", "2025-04-16", "Bucharest", "RO",
    "We are excited to invite you to\nMilestone Technology Day Romania",
    [P("Borislava Kenarova", "Regional Sales Manager", "Borislava Kenarova (Regional Sales Manager, Milestone Systems)", "speaker", "Milestone in the Region"),
     P("Michal Hillel", "Sales Director", "Michal Hillel (Sales Director, Milestone Systems)", "speaker", "Your security, your way"),
     P("Harel Benbenisti", "Analytics Business Manager", "Harel Benbenisti (Analytics Business Manager, Milestone Systems)", "speaker", "The ROI of AI-Driven Video Analytics"),
     P("Martyn Beech", "VSaaS Solution Engineer", "Martyn Beech (VSaaS Solution Engineer, Milestone Systems)", "speaker", "The Rise of Cloud and hybrid VMS"),
     P("Barry Norton", "Fellow, Emerging Products", "Barry Norton (Fellow, Emerging Products, Milestone Systems)", "speaker", "The Promise of Generative AI in the Physical Security Industry"),
     P("Kliment Todorov", "Director of Engineering", "Kliment Todorov from Milestone Systems (Director of Engineering)", "panellist", "Panel Discussion: How to Build a Future-Proof VMS Architecture")],
    other=["e7840983-546a-4c05-894a-53a495e878ec"])
own("mtdbenelux25", "67b62c05-e8f8-48fe-a3d3-fe4f1199f6de", "MILESTONE TECHNOLOGY DAY 2025 BENELUX", 2025, "2025-05-08", "2025-05-08", "Eindhoven-Best", "NL",
    "MILESTONE TECHNOLOGY DAY 2025 BENELUX - May 8",
    [P("Sam Asahad", "", "Sam Asahad – Milestone Systems", "speaker", "Your security, your way"),
     P("Thomas Bille", "", "Thomas Bille – Milestone Systems", "speaker", "Milestone Product portfolio"),
     P("David Short", "", "David Short – Milestone Systems", "speaker", "Why cloud matters in Physical Security"),
     P("Taylor Seidel", "", "Taylor Seidel – Milestone Systems", "speaker", "Milestone Roadmap – A small glimpse into the future"),
     P("Barry Norton", "", "Barry Norton – Milestone Systems", "speaker", "Emerging Technology for Milestone: Project Hafnia"),
     P("Paul Dortmans", "", "Paul Dortmans - Milestone Systems", "speaker", "Tombola and Thank you Speech")],
    other=["f5375be6-c8be-4114-8686-5bdcc333dc9a"])
own("mtdqatar25", "94eb8a4c-e4c7-429d-bf37-e15d9d7572ad", "MILESTONE TECHNOLOGY DAY 2025 QATAR", 2025, "2025-05-27", "2025-05-27", "Doha", "QA",
    "MILESTONE TECHNOLOGY DAY 2025 &bull; QATAR - May 27, 2025")
own("mxduk25", "a9cee707-c253-41b1-b2cb-0c3cf1817b2b", "MILESTONE XPERIENCE DAYS 2025 & VIP Gala Dinner: UK", 2025, "2025-06-03", "2025-06-04", "Sutton Coldfield", "GB",
    "once again Milestone systems will host our", other=["faf4616b-dd76-4d84-b909-237d20ed2ba6"])
own("mtdegypt25", "0502d09c-a5b7-466a-a3da-295be5e9005f", "MILESTONE TECHNOLOGY DAY EGYPT 2025", 2025, "2025-07-23", "2025-07-23", "Cairo", "EG",
    "Milestone Technology Day Egypt 2025 - July 23, 2025",
    [P("Mohamed Elnashar", "Channel Business Manager - Levant & North Africa", "Mohamed Elnashar (Channel Business Manager - Levant & North Africa, Milestone Systems)", "contact for the event", item="438ce49c-20b8-494e-9910-29aacafe2cc9")],
    other=["438ce49c-20b8-494e-9910-29aacafe2cc9"])
own("mxdnordics25", "184befd4-33d9-4624-b0b1-f1b368fbde81", "MILESTONE XPERIENCE DAYS NORDICS 2025", 2025, "2025-09-09", "2025-09-09", "Stockholm", "SE",
    "once again Milestone Systems will host our", other=["6f00a502-18aa-404e-bc12-40139fab21f6"])
own("mxddubai25", "9583947d-623e-46c6-88b1-33071bb4e722", "MILESTONE XPERIENCE DAYS DUBAI 2025", 2025, "2025-09-16", "2025-09-17", "Dubai", "AE",
    "Milestone XPerience Days Dubai", other=["b66984cb-8e98-408f-8bf8-dcba2e6357b2", "e00e8e56-733f-4b01-9970-5f4ccc43dfa7"])
own("mxddach25", "b67ae26f-190c-48f1-a099-b1561274489a", "MILESTONE XPERIENCE DAYS DACH 2025", 2025, "2025-09-25", "2025-09-25", "Frankfurt", "DE",
    "Milestone Systems is once again organising the",
    [P("Markus Poth", "Channel Business Manager CH", "Markus Poth – Channel Business Manager CH", "speaker", "Willkommen zum Milestone XPerience Day"),
     P("Klaus Stürmann", "Sales Manager DACH", "Klaus Stürmann – Sales Manager DACH", "speaker", "DACH Update & Your Security, Your Way"),
     P("Taylor Seidel", "Head of Inbound Product Marketing", "Taylor Seidel – Head of Inbound Product Marketing", "speaker", "The Milestone Product Portfolio; Milestone Product Roadmap"),
     P("David Short", "VSaaS Business Manager", "David Short – VSaaS Business Manager", "speaker", "Why Cloud Matters in Physical Security"),
     P("Barry Norton", "Fellow Emerging Products", "Barry Norton – Fellow Emerging Products", "speaker", "Project Hafnia: The Training and Application of Generative AI in Security")],
    other=["4735f869-442c-4b06-8b3b-6a6b1fd2b734"])
own("mtdpoland25", "e6b87794-424f-4f3b-a690-27c87753b381", "MILESTONE TECHNOLOGY DAY POLAND 2025", 2025, "2025-10-30", "2025-10-30", "Warsaw", "PL",
    "We are excited to invite you to\nMilestone Technology Day Poland",
    [P("Michal Hillel", "Sales Director", "Michal Hillel (Sales Director, Milestone Systems)", "speaker", "Your security, your way"),
     P("Borislava Kenarova", "Regional Sales Manager", "Borislava Kenarova (Regional Sales Manager, Milestone Systems)", "speaker", "Your security, your way"),
     P("Sebastian Döllner", "VP, Technology Partnerships & Open Platform", "Sebastian Döllner (VP, Technology Partnerships & Open Platform, Milestone Systems)", "speaker", "Empowering Innovation: Milestone's Open Platform"),
     P("Tanya Tzigularova", "Distribution Channel Manager", "Tanya Tzigularova (Distribution Channel Manager, Milestone Systems)", "speaker", "Beyond Security: Real-World Video Applications"),
     P("Wojciech Graboń", "Channel Business Manager", "Wojciech Graboń (Channel Business Manager, Milestone Systems)", "speaker", "Beyond Security: Real-World Video Applications"),
     P("Thomas Bille", "VP Product Marketing", "Thomas Bille (VP Product Marketing, Milestone Systems)", "speaker", "Unlock the power of video with Milestone's portfolio"),
     P("Barry Norton", "Fellow Emerging Products", "Barry Norton – Fellow Emerging Products", "speaker", "Project Hafnia"),
     P("David Short", "VSaaS Business Manager", "David Short (VSaaS Business Manager, Milestone Systems)", "speaker", "Why Cloud Matters in Physical Security"),
     P("Florian Leibovici", "Analytics Business Manager", "Florian Leibovici (Analytics Business Manager, Milestone Systems)", "speaker", "Video Analytics: Instant Insights, Immediate Impact")],
    other=["4431347e-b61f-44ea-9081-8d423856cb84"])
own("devsum25", "02859ce0-1f54-47dd-92de-8505d6d4b90a", "Milestone Developer Summit 2025", 2025, "", "", "Copenhagen", "DK",
    "The Milestone Developer Summit 2025, dedicated to innovators, developers, and technology partners in video technology, took place at the historic Carlsberg Museum in Copenhagen",
    [P("Sebastian Döllner", "VP of Technology Partnerships & Open Platform", "Sebastian Döllner, VP of Technology Partnerships & Open Platform", "spokesperson"),
     P("Roland Harwood", "Community Lead - Hafnia", "Roland Harwood, Community Lead - Hafnia", "named in the photo caption with the hackathon winner")],
    status="held", other=["a754e4a0-9813-4821-a36e-4412583e0d72", "20036594-d078-41a7-9f29-affa3fbf6d83"])
own("mxdsaudi25", "bd597c56-b193-46d1-9aa6-e48f811f6aa2", "MILESTONE XPERIENCE DAYS | SAUDI ARABIA 2025", 2025, "2025-11-11", "2025-11-11", "Riyadh", "SA",
    "Milestone XPerience Days | Saudi Arabia 2025", other=["c8259e63-00da-41e7-bdd2-a96ea13681b6"])
own("mxdsp26", "66263d69-6785-4ff8-bc29-48784df19650", "MILESTONE XPERIENCE DAYS SOUTH PACIFIC 2026", 2026, "2026-03-18", "2026-03-19", "Port Douglas, Queensland", "AU",
    "Milestone XPerience Days South Pacific",
    [P("Jordan Cullis", "Regional Director for Milestone Systems South Pacific", "Jordan Cullis, Regional Director for Milestone Systems South Pacific", "spokesperson", item="c874c042-6757-4e65-af2e-0f978295ebc5")],
    other=["70b05efb-291a-4ee9-b45e-cfe64ba080f3", "c874c042-6757-4e65-af2e-0f978295ebc5"])
own("mtdbenelux26", "462cd13b-1412-4ba2-83e7-88471a96b986", "Milestone Technology Day Benelux 2026", 2026, "2026-05-07", "2026-05-07", "Eindhoven – Best", "NL",
    "Join us for Milestone Technology Day 2026 Benelux",
    [P("Paul Dortmans", "Sales Manager – Benelux", "Paul Dortmans, Sales Manager – Benelux", "speaker", "Welcome to What's Next: The Benelux Vision for Tomorrow"),
     P("Thomas Bille", "VP Product Marketing", "Thomas Bille, VP Product Marketing", "speaker", "The Milestone Roadmap: Turning Innovation into Impact"),
     P("David Short", "VSaaS Business Manager EMEA", "David Short, VSaaS Business Manager EMEA", "speaker", "Cloud without Compromise: The Hybrid Milestone Approach"),
     P("Gerard Otterspeer", "Senior Sales Manager, Benelux", "Gerard Otterspeer, Senior Sales Manager, Benelux", "speaker", "QSIGHT: Intelligentie die werkt in de echte wereld"),
     P("Gijs van den Heuvel", "Senior Global Technology Partner Manager", "Gijs van den Heuvel, Senior Global Technology Partner Manager", "speaker", "QSIGHT: Intelligentie die werkt in de echte wereld"),
     P("Barry Norton", "Fellow - Emerging Products", "Barry Norton, Fellow - Emerging Products", "speaker", "Video AI: Let's be Accurate")],
    other=["4ac52086-b290-45c7-8985-12f5c9e2eefa", "6ac2c539-adca-4c40-8565-8aba52438462"])
own("mtdpoland26", "22e6c6a6-18f3-4edb-b650-a408e8a78b01", "Milestone Technology Day Poland 2026", 2026, "2026-10-14", "2026-10-14", "Warsaw", "PL",
    "Milestone Systems and leading technology partners showcase",
    [P("Michal Hillel", "Director of Sales for Central, Eastern Europe and Israel", "Michal Hillel, Director of Sales for Central, Eastern Europe and Israel at Milestone Systems", "speaker", "Making the Right Choices in the AI Era"),
     P("Thomas Bille", "VP Product & Partner Marketing", "Thomas Bille, VP Product & Partner Marketing at Milestone Systems", "speaker", "The Milestone Roadmap: Turning Innovation into Impact")],
    other=["7e24652d-d1af-470e-ad28-49b450d1045c"])
own("devsum26", "98b02729-a980-4ac0-8f0b-1d52b16b6811", "Milestone Developer Summit 2026", 2026, "2026-11-10", "2026-11-11", "Copenhagen", "DK",
    "Milestone Developer Summit 2026\nNovember 10-11, 2026\nCopenhagen, Denmark",
    [P("Jeppe Frandsen", "CEO", "Jeppe Frandsen, CEO, Milestone Systems", "speaker", "Welcome from Milestone Systems CEO"),
     P("Andrew Burnett", "CTO", "Andrew Burnett, CTO, Milestone Systems", "speaker", "Technology Vision: Shaping What’s Next"),
     P("Sebastian Dollner", "VP, Technology Partnerships & Open Platform", "Sebastian Dollner, VP, Technology Partnerships & Open Platform", "speaker", "The Future of the Milestone Technology Ecosystem"),
     P("Barry Norton", "Fellow, Emerging Products", "Dr. Barry Norton, Fellow, Emerging Products", "speaker", "Cascading Analytics"),
     P("Ed Mauser", "VP Data & AI Services", "Ed Mauser, VP Data & AI Services", "speaker", "Introduction Milestone Data & AI Services"),
     P("Dylan Hecklau", "Director Product Management", "Dylan Hecklau, Director Product Management", "speaker", "Beyond Integration: Turning Innovation into Customer Value"),
     P("Yuvarani Ganesan", "Lead Product Manager for Developer Experience", "Yuvarani Ganesan, Lead Product Manager for Developer Experience at Milestone Systems", "speaker", "Beyond Integration: Turning Innovation into Customer Value"),
     P("Riccardo Conti", "Software Engineer, Experience Development Surveil", "Riccardo Conti, Software Engineer, Experience Development Surveil", "speaker", "AI Workflows for Fast and Secure MFE Development")])
own("mxdus26", "0d98dfc7-67d5-4f54-b39c-35a76b7fc2e7", "Milestone XPerience Days USA 2026", 2026, "2026-06-03", "2026-06-04", "Las Vegas", "US",
    "Milestone XPerience Days USA 2026",
    [P("Andrew Burnett", "Chief Technology Officer", "Andrew Burnett, Chief Technology Officer at Milestone Systems", "speaker", "fireside chat on day two of MXD", item="9a6c049b-a4e1-44a9-a9c3-d03cc621a60e"),
     P("Tim Palmquist", "Vice President for North America", "Tim Palmquist, Vice President for North America at Milestone Systems", "spokesperson", item="9a6c049b-a4e1-44a9-a9c3-d03cc621a60e")],
    status="held", other=["9a6c049b-a4e1-44a9-a9c3-d03cc621a60e"])

def norm(s):
    s = unicodedata.normalize("NFKC", s).replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"')
    return re.sub(r"\s+", " ", s).strip().lower()

cache = {}
def text(i):
    if i not in cache:
        p = os.path.join(TEXT, i + ".txt")
        cache[i] = norm(open(p, encoding="utf8").read()) if os.path.exists(p) else None
    return cache[i]

bad = 0
for e in E:
    t = text(e["item"])
    if t is None: print("NO TEXT", e["key"], e["item"]); bad += 1; continue
    for label, w in (("words", e["words"]), ("booth", e["booth"].split(",")[-1].replace("Stand", "").strip())):
        if w and norm(w) not in t: print("MISS", e["key"], label, repr(w)); bad += 1
    for p in e["people"]:
        pt = text(p.get("item", e["item"]))
        for w in (p["titleWords"],):
            if norm(w) not in (pt or ""): print("MISS", e["key"], p["fullName"], repr(w)); bad += 1
        if p["topic"] and p["role"] in ("speaker", "panellist"):
            first = p["topic"].split(";")[0].strip()
            if norm(first) not in (pt or ""): print("TOPIC?", e["key"], p["fullName"], repr(first))
json.dump({"partner": "Milestone Systems", "made": "2026-11-18", "events": E}, open(OUT, "w", encoding="utf8"), ensure_ascii=False, indent=2)
print({"events": len(E), "problems": bad})
