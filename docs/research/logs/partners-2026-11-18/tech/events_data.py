# Data for build.py: one entry per partner file. Every name, role word, title and date is quoted from the saved page text.
IACP = "International Association of Chiefs of Police (IACP) Conference"

FILES["genetec"] = ("Genetec", [
    ev("iscw24", "080d44e9", "ISC West", 2024, "exhibitor", "Be sure to swing by our booth #13062 to get a first peek", "13062", country="US",
       people=[pp("Phil Malencsik", "Account Executive, Public Sector", "Phil Malencsik, Genetec Account Executive, Public Sector", "panellist", "moderator: RTCCs: What is real time and how can it impact operations?")],
       joinSeries="ISC West"),
    ev("iscw25", "f1378d6b", "ISC West 2025", 2025, "exhibitor", "En ISC West 2025, en el stand #13062", "13062", country="US",
       people=[pp("Jason de Souza", "director general para Latinoamérica", "Jason de Souza, director general para Latinoamérica de Genetec Inc.", "spokesperson")],
       joinSeries="ISC West"),
    ev("iscw27", "73856f65", "ISC West", 2027, "exhibitor", "Las Vegas, Nevada, Booth #13062", "13062", "2027-04-07", "2027-04-09", "Las Vegas", "US", joinSeries="ISC West"),
    ev("iacp25", "cce00d7a", "IACP 2025", 2025, "exhibitor", "Genetec's offerings firsthand at booth #1085", "1085", country="US",
       people=[pp("Phil Malencsik", "Vertical Account Manager", "Phil Malencsik, Vertical Account Manager at Genetec", "spokesperson")],
       status="held", otherItems=["b6224b34", "1e5fd520"], joinSeries=IACP),
    ev("intersec26", "7982bc7f", "Intersec 2026", 2026, "exhibitor", "visit Genetec at Intersec 2026 in Sheikh Saeed Hall, stand S1-D18", "Sheikh Saeed Hall, S1-D18", "2026-01-12", "2026-01-14", "Dubai", "AE",
       people=[pp("Firas Jadalla", "Regional Director, Middle East, Turkey and Africa", "Firas Jadalla, Regional Director, Middle East, Turkey and Africa, Genetec Inc.", "spokesperson")],
       joinSeries="Intersec"),
    ev("apcocan26", "73856f65", "APCO Canada", 2026, "exhibitor", "Halifax, Nova Scotia, Booth #601", "601", "2026-11-16", "2026-11-19", "Halifax", "CA", newSeries=True),
])

FILES["avigilon"] = ("Avigilon", [
    ev("iscw26", "4a6d701f", "ISC West 2026", 2026, "exhibitor", "Avigilon will be exhibiting at ISC West at Motorola Solutions’ booth #14059", "14059 (Motorola Solutions booth)", country="US",
       people=[pp("John Kim", "Senior Director of Product and Design", "John Kim, Senior Director of Product and Design at Avigilon", "spokesperson")],
       joinSeries="ISC West"),
    ev("intersec26", "55323017", "Intersec 2026", 2026, "exhibitor", "Intersec attendees are invited to visit Avigilon at Motorola Solutions’ stand SA-C11", "SA-C11 (Motorola Solutions stand)", "2026-01-12", "2026-01-14", "Dubai", "AE",
       joinSeries="Intersec"),
])

FILES["astrid"] = ("ASTRID", [
    ev("infopol26", "0b1126a7", "Infopol / XPO 112", 2026, "exhibitor", "ASTRID se réjouit de vous accueillir à Kortrijk XPO (Hall 2, stand 238)", "Hall 2, stand 238", "2026-04-28", "2026-04-30", "Kortrijk", "BE", joinSeries="Infopol Xpo"),
    ev("ccw25", "9837e0a1", "Critical Communications World", 2025, "organiser", "The event is organised in collaboration with TCCA (The Critical Communications Association) and ASTRID", "", "2025-06-17", "2025-06-19", "Brussels", "BE",
       people=[pp("Salvator Vella", "CEO", "Salvator Vella, CEO – ASTRID", "speaker", "plenary opening session")],
       status="announced", otherItems=["53711145"], newSeries=True),
    ev("userdays25", "53711145", "ASTRID User Days", 2025, "organiser", "ASTRID organisera ses User Days sur le même site", "", "2025-06-17", "2025-06-19", "Bruxelles", "BE",
       people=[pp("Daniël Haché", "Directeur général adjoint", "notre Directeur général adjoint, Daniël Haché", "spokesperson")],
       otherItems=["9837e0a1"], newSeries=True),
    ev("userdays27", "c3821d43", "ASTRID User Days", 2027, "organiser", "The ASTRID User Days will return on Wednesday 13 and Thursday 14 October 2027 at the Brabanthal in Leuven", "", "2027-10-13", "2027-10-14", "Leuven", "BE",
       people=[pp("Daniel Haché", "Director External Relations ASTRID", "Daniel Haché\nDirector External Relations ASTRID", "spokesperson")],
       joinSeries="ASTRID User Days"),
])

FILES["aloft"] = ("Aloft", [
    ev("xpo24", "c036de69", "AUVSI Xponential", 2024, "exhibitor, speaker", "We’ll be exhibiting at the New York Pavillion (Booth 3637)", "3637 (New York Pavillion)", "2024-04-22", "2024-04-25", "San Diego", "US",
       people=[pp("Jon Hegranes", "Founder and CEO", "Jon Hegranes (Aloft, Founder and CEO)", "panellist", "Elevating AAM Integration: The Vital Role of UTM Solutions")],
       newSeries=True),
    ev("cuav24", "d2af267f", "Commercial UAV Expo", 2024, "speaker (product launch)", "At the Commercial UAV Expo this Wednesday, Aloft will introduce its latest advancements in UTM technology", country="US",
       partnerPresents=True, joinSeries="Commercial UAV Expo"),
    ev("xpo25", "756b8526", "AUVSI Xponential 2025", 2025, "exhibitor", "can experience the integrated solution at both the Aloft and uAvionix booths", "", city="Houston", country="US",
       people=[pp("Jon Hegranes", "Founder & CEO", "Jon Hegranes, Founder & CEO of Aloft", "spokesperson")],
       joinSeries="AUVSI Xponential"),
])

FILES["uavionix"] = ("uAvionix", [
    ev("xpo25", "39b70940", "AUVSI XPONENTIAL 2025", 2025, "exhibitor", "AUVSI Xponential in Houston, Booth #3033", "3033", "2025-05-19", "2025-05-22", "Houston", "US",
       people=[pp("Cyriel Kronenburg", "VP of UAS and Aviation Networks", "Cyriel Kronenburg, VP of UAS and Aviation Networks at uAvionix", "spokesperson", item="756b8526")],
       otherItems=["756b8526"], joinSeries="AUVSI Xponential"),
])

FILES["dji"] = ("DJI", [
    ev("cuav26", "b8beacec", "Commercial UAV Expo", 2026, "exhibitor", "DJI Enterprise has filled Booth 903 at Commercial UAV Expo in Las Vegas", "903", city="Las Vegas", country="US", status="held", joinSeries="Commercial UAV Expo"),
    ev("cuav26s", "b8beacec", "Commercial UAV Expo", 2026, "sponsor", "DJI is a Silver sponsor of the show", "", city="Las Vegas", country="US", status="held", joinSeries="Commercial UAV Expo"),
])

FILES["skeydrone"] = ("Skeydrone", [
    ev("dronevision25", "3bb55819", "Dronevision", 2025, "speaker", "", "", country="BE",
       people=[pp("Jean-Pierre De Muyt", "Head of Regulatory Affairs", "Jean-Pierre De Muyt, Head of Regulatory Affairs pour Skeydrone", "speaker", "Les défis de la gestion du trafic non habité; La voie vers un tout nouveau cadre réglementaire : l’U-space", item="5038aa71")],
       status="held", otherItems=["5038aa71"], joinSeries="Dronevision"),
])

FILES["dedrone"] = ("Dedrone", [
    ev("dronehorizon26", "5a38a685", "DroneHorizon", 2026, "speaker", "", "", "2026-09-15", "2026-09-15", "Antwerp", "BE",
       people=[pp("Jürgen Wirtgen", "Regional Director", "Regional Director Dedrone", "speaker", item="ea89374d")],
       otherItems=["ea89374d"], joinSeries="DroneHorizon"),
])

FILES["datafromsky"] = ("DataFromSky", [
    ev("intertraffic24", "ed5d109a", "Intertraffic Amsterdam", 2024, "exhibitor", "Join us on our stand No. 01.511 in Hall 1", "Hall 1, 01.511", city="Amsterdam", country="NL", joinSeries="Intertraffic"),
])

FILES["genetec"][1].append(
    ev("essen26", "b7cedfc8", "security essen", 2026, "exhibitor", "Exhibitor list 2026\nGenetec\nGenetec\nHall 8\nStand 8C13", "Hall 8, Stand 8C13", city="Essen", country="DE", joinSeries="Security Essen"))

FILES["hexagon"] = ("Hexagon", [
    ev("iacp25", "1e5fd520", "IACP 2025", 2025, "exhibitor", "Hexagon and Leica Geosystems", "", country="US", joinSeries=IACP),
    ev("bapco26", "a7f42b13", "BAPCO 2026", 2026, "exhibitor", "Visit stand F15.", "F15", country="GB", newSeries=True),
])

FILES["senhive"] = ("Senhive", [
    ev("bedex27", "4dec073d", "Bedex", 2027, "exhibitor", "Exhibitor at Bedex: SENHIVE", "", "2027-04-12", "2027-04-14", "Brussels", "BE", joinSeries="BEDEX"),
])

FILES["dji"][1].extend([
    ev("securex26", "83c664ee", "Securex 2026", 2026, "exhibitor", "Poznań International Fair, Pavilion 8A, Booth 25", "Pavilion 8A, Booth 25", "2026-04-14", "2026-04-16", "Poznań", "PL", newSeries=True),
    ev("firesafety26", "83c664ee", "FireSafety & Security EVENT 2026", 2026, "exhibitor", "Rabanthallen, Den Bosch,Booth J.45,Hall 6", "Hall 6, Booth J.45", "2026-04-15", "2026-04-16", "Den Bosch", "NL", joinSeries="FireSafety & Security Event"),
])
