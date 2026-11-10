/**
 * Native keyword lists per language (FR-SRC-4: from real headlines and saved pages, never machine-translated;
 * principle 7, native language first). The lists now include the Phase 0 words: block H of each
 * docs/research/<cc>/country-map.md, every word seen on a saved page, approved by the owner on 6 Nov 2026.
 * Words a map showed to mean something else on real pages were removed (Danish "dok" = "Dok." document numbers,
 * Dutch "eerste hulp" = first aid, Finnish "ensivaste" = EMS first response and "telakka" = shipyard, Swedish
 * "första insats" = first response in general, Portuguese "guarda municipal" = not the Portuguese body). The word
 * sort needs a drone word anywhere on the page, not next to the dock word, so an ambiguous word alone is not safe.
 * Extended only by a person (Settings › Keywords, later). `rule_version` `keywords` params `native` overrides a
 * language's lists when present.
 */
export type LanguageKeywords = {
  /** Words that mean drone / UAV in that language. */
  drone: readonly string[];
  /** Words that mean a dock, a drone station, or drones as first responders. */
  dock: readonly string[];
  /** Words for police / fire / emergency bodies (topic feeds). */
  agency: readonly string[];
};

export const NATIVE_KEYWORDS: Record<string, LanguageKeywords> = {
  // Additions from docs/research/gb/country-map.md and docs/research/ie/country-map.md block H (6 Nov 2026).
  en: {
    drone: ["drone", "drones", "UAV", "UAS", "unmanned aircraft", "unmanned aerial", "uncrewed aircraft", "uncrewed aerial", "RPAS"],
    dock: [
      "dock", "drone-in-a-box", "drone as first responder", "docked", "drone station", "first responder drone", "DFR", "DIAB", "nest",
      "drone in a box", "drones in a box", "docking station", "dockstation", "automated drone station", "drone-as-a-first-responder", "drone-as-first-responder", "drones as a first responder", "drones as first responder",
    ],
    agency: ["police", "fire department", "fire brigade", "sheriff", "emergency services", "Constabulary", "Fire and Rescue", "Garda", "Gardaí", "Civil Defence", "Coast Guard", "Coastguard", "fire service"],
  },
  // Additions from docs/research/no/country-map.md block H (6 Nov 2026).
  no: {
    drone: ["drone", "droner", "dronene", "dronar", "dronepilot"],
    dock: ["dronestasjon", "dronestasjoner", "dokk", "første respons", "førsterespons", "dronehangar", "automatiserte hangarer", "droneboks", "dronebokser", "drone-i-boks", "drone i boks", "docking-stasjon"],
    agency: ["politiet", "politi", "brannvesen", "brannvesenet", "nødetatene", "brann og redning", "brann- og redningsvesen", "Sivilforsvaret", "Hovedredningssentralen", "Redningsselskapet", "luftambulanse", "Kystvakten", "Tolletaten"],
  },
  // From docs/research/dk/country-map.md block H (6 Nov 2026). Removed "dok": on Danish pages it is only "Dok." (document number).
  da: {
    drone: ["drone", "droner", "dronen", "dronerne", "droneberedskab", "fjernpilot", "ubemandede luftfartøjer", "statsluftfartøjer"],
    dock: ["dronestation", "førsterespons", "first responder", "drone-dockingstation", "DJI Dock", "første responder"],
    agency: ["politiet", "politi", "brandvæsen", "beredskab", "Rigspolitiet", "Brand & Redning", "redningsberedskab"],
  },
  // From docs/research/se/country-map.md block H (6 Nov 2026). Removed "första insats": seen only as first response by all services in general.
  sv: {
    drone: ["drönare", "drönaren", "UAV", "drönarna", "polisdrönare", "obemannade luftfartyg"],
    dock: ["drönarstation", "docka", "först på plats", "drönarstationer", "dockningsstation", "drönare som första respondent", "förstarespondent", "drönarbasen", "DJI Dock"],
    agency: ["polisen", "polis", "räddningstjänsten", "räddningstjänst", "Polismyndigheten", "SOS Alarm", "Kustbevakningen", "Tullverket"],
  },
  // Additions from docs/research/de/country-map.md, docs/research/at/country-map.md, docs/research/ch/country-map.md and
  // docs/research/li/country-map.md block H (6 Nov 2026).
  de: {
    drone: ["Drohne", "Drohnen", "UAV", "unbemannte", "Multikopter", "Fernpilot"],
    dock: [
      "Drohnenstation", "Dock", "Ersthelfer", "First Responder", "Drohnenhangar",
      "Drohnendock", "Drohnen-Dock", "Dockingstation", "Drohnenport", "Droneport", "Drone-port", "Drohnen-Hangar", "Drohnengarage", "Andockstation", "Drohnennetzwerk",
      "automatisierte Flugeinsätze", "automatisierte Drohne", "Vorausdrohne", "Vorauserkundungsdrohne",
    ],
    agency: ["Polizei", "Feuerwehr", "Rettungsdienst", "Innenministerium", "Katastrophenschutz", "Zivilschutz", "Bergrettung", "Blaulichtorganisationen"],
  },
  nl: {
    drone: ["drone", "drones", "onbemand", "RPAS", "op afstand bestuurde"],
    // Added from saved Belgian pages (owner, 3 Nov 2026): drone-in-a-box (Dendermonde, Brasschaat, Antwerp tender),
    // dronehaven (Ingelmunster), dronenetwerk (Zwevegem), autonome drone (Sint-Truiden), automatische drone (Drone4D).
    // From docs/research/nl/country-map.md and docs/research/be/country-map.md block H (6 Nov 2026): dronebox and the rest.
    // Removed "eerste hulp": on Dutch pages it means first aid only.
    dock: ["drone-in-a-box", "dronestation", "dock", "dronehaven", "dronenetwerk", "autonome drone", "automatische drone", "first responder", "dronebox", "drone docks", "dockingstation", "drone-in-the-box", "DIBS"],
    agency: ["politie", "brandweer", "veiligheidsregio", "meldkamer", "Kustwacht", "Marechaussee", "Civiele Bescherming"],
  },
  fr: {
    // From docs/research/fr/country-map.md, docs/research/lu/country-map.md and docs/research/mc/country-map.md block H (6 Nov 2026).
    drone: ["drone", "drones", "aéronef sans pilote", "aéronefs sans équipage", "télépilote", "télépiloté", "télé-pilote", "aéronefs non habités"],
    // Added from saved Belgian pages (owner, 3 Nov 2026): drone-in-a-box / réseau DIAB (Bruxelles-Ixelles tender),
    // station d'accueil (Drone Parts Center), drones automatisés (Hainaut-Centre), drone autonome (PIM Consult).
    // From docs/research/fr/country-map.md and docs/research/ch/country-map.md block H (6 Nov 2026): boîtier climatisé and the rest.
    dock: ["drone-in-a-box", "station d'accueil", "dock", "station de drones", "drones automatisés", "drone autonome", "primo-intervenant", "premier intervenant", "drone en première intervention", "drone de surveillance automatisé", "boîtier climatisé", "réseau suisse de drones"],
    // From docs/research/fr/country-map.md, docs/research/ch/country-map.md and docs/research/lu/country-map.md block H (6 Nov 2026).
    agency: ["police", "gendarmerie", "pompiers", "sapeurs-pompiers", "préfecture", "SDIS", "SDMIS", "police municipale", "police nationale", "police cantonale", "Police grand-ducale", "CGDIS"],
  },
  // Additions from docs/research/es/country-map.md block H (6 Nov 2026).
  es: {
    drone: ["dron", "drones", "UAV", "no tripulado", "no tripuladas", "RPAS"],
    dock: ["estación de drones", "dock", "primer interviniente", "primera respuesta", "estaciones de drones", "estaciones automáticas", "bases autónomas", "dron autónomo", "drones autónomos", "patrullas aéreas", "dron-in-the-box"],
    agency: ["policía", "guardia civil", "bomberos", "emergencias", "ayuntamiento", "Policía Local", "Policía Nacional", "Policía Portuaria", "Protección Civil", "Ertzaintza", "salvamento marítimo"],
  },
  // Catalan. From docs/research/ad/country-map.md and docs/research/es/country-map.md block H (6 Nov 2026).
  ca: {
    drone: ["drons", "dron", "aeronaus no tripulades", "aeronaus pilotades per control remot", "equip de drons"],
    dock: ["niu de drons", "drone-in-the-box"],
    agency: ["Policia", "Bombers", "Protecció Civil", "Mossos d'Esquadra", "Policia Portuària", "Grup de Rescat de Muntanya"],
  },
  // From docs/research/pt/country-map.md block H (6 Nov 2026). Removed "guarda municipal": the Portuguese body is the "polícia municipal".
  pt: {
    drone: ["drone", "drones", "UAV", "não tripulado", "não tripulada", "aeronaves não pilotadas", "RPAS", "VANT"],
    dock: ["estação de drones", "dock", "primeira resposta", "primeiro interveniente", "vigilância aérea autónoma"],
    agency: ["polícia", "PSP", "GNR", "bombeiros", "proteção civil", "polícia municipal", "Guarda Nacional Republicana", "Autoridade Marítima"],
  },
  // Additions from docs/research/it/country-map.md, docs/research/ch/country-map.md, docs/research/sm/country-map.md and
  // docs/research/va/country-map.md block H (6 Nov 2026). Not added: "nido"/"nidi" (also "asilo nido", kindergarten), "base station", APR (also "apr", April).
  it: {
    drone: ["drone", "droni", "UAV", "a pilotaggio remoto", "SAPR", "aeromobile senza equipaggio"],
    dock: ["stazione droni", "dock", "primo intervento", "primo soccorso", "docking station", "stazioni autonome per droni", "stazioni automatiche", "hub per droni", "droni in a box", "rete di droni"],
    agency: ["polizia", "carabinieri", "vigili del fuoco", "polizia locale", "protezione civile", "guardia di finanza", "guardia costiera", "Gendarmeria", "Polizia Civile"],
  },
  // Additions from docs/research/pl/country-map.md block H (6 Nov 2026).
  pl: {
    drone: ["dron", "drony", "bezzałogowy", "drona", "dronów", "bezzałogowe", "bezzałogowiec", "BSP", "dronowej", "dronowych"],
    dock: ["stacja dronów", "dok", "pierwsza pomoc", "stacja dokująca", "stacją dokującą", "stacji dokującej", "stację dokującą", "stacje dokujące", "stacji dokujących", "bazą dokującą", "dron automatyczny", "pierwszy na miejscu"],
    agency: ["policja", "straż pożarna", "straż miejska", "OSP", "straż gminna", "Straży Granicznej", "GOPR", "TOPR"],
  },
  // From docs/research/fi/country-map.md block H (6 Nov 2026). Removed "ensivaste" (EMS first response) and "telakka"
  // (mostly shipyard; the sort cannot ask for it next to drooni), kept only its dock compounds.
  fi: {
    drone: ["drooni", "droonit", "miehittämätön", "droonin", "drooneja", "miehittämättömien", "lennokki", "lennokkeja", "kuvauskopteri", "RPAS"],
    dock: ["drooniasema", "telakointiasema", "telakointi-asema", "telakkaratkaisu", "droonilaatikot", "laskeutumis- ja latausasema", "ensipartio", "DIB"],
    agency: ["poliisi", "pelastuslaitos", "pelastustoimi", "Rajavartiolaitos", "Tulli", "ensihoito", "Hätäkeskuslaitos", "VPK"],
  },
  // Czech. From docs/research/cz/country-map.md block H (6 Nov 2026).
  cs: {
    drone: ["dron", "drony", "dronů", "bezpilotní", "dronová", "dronové"],
    dock: ["dokovací stanice", "dokovací stanici", "dron v boxu", "dronu v boxu", "hangár", "Docku 3"],
    agency: ["policie", "městská policie", "hasiči", "HZS", "JSDH", "záchranná služba"],
  },
  // Slovak. From docs/research/sk/country-map.md block H (6 Nov 2026).
  sk: {
    drone: ["dron", "drony", "dronov", "dronu", "bezpilotné lietadlo", "bezpilotný", "bezpilotných", "bezpilotné prostriedky"],
    dock: ["dron v boxe", "dronom v boxe"],
    agency: ["polícia", "Policajný zbor", "Hasičský a záchranný zbor", "Horská záchranná služba", "mestská polícia"],
  },
  // Slovenian. From docs/research/si/country-map.md block H (6 Nov 2026). Not added: "dronska postaja", "dok" (not seen on a Slovenian page).
  sl: {
    drone: ["dron", "droni", "dronov", "brezpilotni letalnik", "brezpilotnih letalnikov", "brezpilotni zrakoplov", "brezpilotne zrakoplove", "brezpilotnih zrakoplovov", "pilot na daljavo"],
    dock: ["DJI Dock", "avtomatskim vzletanjem", "fiksne platforme", "avtomatske postaje"],
    agency: ["policija", "policijska uprava", "gasilske enote", "prostovoljno gasilsko društvo", "Civilna zaščita", "Uprava za zaščito in reševanje", "Gorska reševalna zveza"],
  },
  // Hungarian. From docs/research/hu/country-map.md block H (6 Nov 2026).
  hu: {
    drone: ["drón", "drónok", "drónt", "drónnal", "pilóta nélküli légijármű", "pilóta nélküli állami légijármű", "pilóta nélküli légi jármű", "drónpilóta", "drónflotta"],
    dock: ["dokkoló", "dokkolóállomás", "dokkoló állomás", "drónfészek", "drón-a-dobozból", "DJI Dock", "első reagáló"],
    agency: ["rendőrség", "rendőr-főkapitányság", "katasztrófavédelmi", "tűzoltó", "mentőállomás"],
  },
  // Croatian. From docs/research/hr/country-map.md block H (6 Nov 2026). Not added: "dok", "dron stanica" (not seen on a Croatian page).
  // Also used for Bosnia and Herzegovina and Montenegro (their maps propose hr): additions from
  // docs/research/ba/country-map.md and docs/research/me/country-map.md block H (6 Nov 2026), incl. the "vazduhoplov" forms.
  hr: {
    drone: [
      "dron", "dronovi", "dronova", "bespilotna letjelica", "bespilotne letjelice", "bespilotni zrakoplov", "bespilotnog zrakoplova", "udaljeni pilot",
      "dronove", "bespilotnih letjelica", "bespilotnu letjelicu", "zrakoplov na daljinsko upravljanje", "bespilotni vazduhoplov", "bespilotnih vazduhoplova",
    ],
    dock: ["DJI Dock", "DroneBox stanica"],
    agency: [
      "policija", "vatrogasna postrojba", "civilna zaštita", "civilne zaštite", "HGSS", "vatrogasci", "Hrvatska gorska služba spašavanja",
      "Granična policija", "Uprava policije", "Federalna uprava policije", "Državna agencija za istrage i zaštitu", "vatrogasne jedinice",
      "Ministarstvo unutrašnjih poslova", "Direktorat za zaštitu i spašavanje", "OKC 112",
    ],
  },
  // Icelandic. From docs/research/is/country-map.md block H (6 Nov 2026).
  is: {
    drone: ["dróni", "dróna", "drónar", "drónum", "lögregludróna", "lögregludrónar", "flugdróna", "flugdrónum", "drónaflug", "ómannað loftfar", "ómannaðra loftfara", "mannlaust loftfar", "fjarflugmaður"],
    dock: ["dokkum", "dokkudróna", "dokkudrónar", "fyrsta viðbragð", "drónaviðbragð", "fyrstir á vettvang"],
    agency: ["lögreglan", "slökkvilið", "Almannavarnir", "Landhelgisgæslan", "björgunarsveitir", "Landsbjörg", "Neyðarlínan", "Ríkislögreglustjóri"],
  },
  // Estonian. From docs/research/ee/country-map.md block H (6 Nov 2026). Not added: "esmaseks reageerimiseks" (first
  // response in general), "dokkimisjaam" (not seen on a page; only "dokkimis- ja laadimisjaamades"). "droonipesa" is also the
  // name of a Defence League training centre (map warning); the sort still needs a drone word.
  et: {
    drone: ["droon", "droonid", "drooni", "droonide", "mehitamata õhusõiduk", "kaugpiloot"],
    dock: ["pesadroon", "droonijaam", "droonipesa", "pesadroonid", "dokidroonid", "dokkimis- ja laadimisjaamades", "droon kui esmareageerija"],
    agency: ["politsei", "Päästeamet", "PPA", "Politsei- ja Piirivalveamet", "päästekomando", "Häirekeskus", "prefektuur", "Kaitseliit", "vanglateenistus", "Keskkonnaamet"],
  },
  // Latvian. From docs/research/lv/country-map.md block H (6 Nov 2026).
  lv: {
    drone: ["drons", "droni", "dronu", "dronus", "bezpilota gaisa kuģis", "bezpilota lidaparāts", "bezpilota lidaparātu", "tālvadības pilots"],
    dock: ["dokstacija", "dronu stacija", "doks", "dokstacijas"],
    agency: ["Valsts policija", "pašvaldības policija", "VUGD", "Valsts robežsardze", "ostas policija", "Valsts ugunsdzēsības un glābšanas dienests", "Ieslodzījuma vietu pārvalde"],
  },
  // Lithuanian. From docs/research/lt/country-map.md block H (6 Nov 2026). Not added: "bazinė stotis" (not seen on a page)
  // and "bazinių stočių" (seen for the Vilnius docks, but also the word for mobile-network base stations; owner to decide).
  lt: {
    drone: ["dronas", "dronai", "dronų", "dronais", "bepilotis orlaivis", "bepiločiai orlaiviai", "bepiločių orlaivių", "nepilotuojami orlaiviai"],
    dock: ["dronų stotelė", "dronų dėžė", "reaguoti dronais", "į įvykio vietą atskrenda dronas"],
    agency: ["Policijos departamentas", "Viešojo saugumo tarnyba", "Valstybės sienos apsaugos tarnyba", "Priešgaisrinės apsaugos ir gelbėjimo departamentas", "Lietuvos šaulių sąjunga", "savivaldybė"],
  },
  // Romanian (also Moldova once its map exists). From docs/research/ro/country-map.md block H (6 Nov 2026). Not added:
  // "stație de andocare", "antidronă" (search results only), ISU, pompieri, jandarmeria (not seen on a saved page).
  ro: {
    drone: ["dronă", "dronele", "dronei", "aeronave fără pilot la bord", "sistem de aeronavă fără pilot la bord", "vehicule aeriene fără echipaj uman la bord", "dispozitive de zbor fără pilot"],
    dock: ["platformă de andocare", "stație autonomă", "prim respondent", "platformă fixă de andocare", "stație andocată", "drona ca prim respondent"],
    agency: ["poliția", "jandarmi", "Situații de Urgență", "Poliția Locală", "Poliția de Frontieră", "Salvamont", "Gărzii de Coastă", "Inspectoratul General al Poliției Române", "Brigada Specială de Intervenție"],
  },
  // Bulgarian (Cyrillic). From docs/research/bg/country-map.md block H (6 Nov 2026). Not added: "док станция", "дрон в кутия"
  // (search results only).
  bg: {
    drone: [
      "дрон", "дронове", "дрона", "безпилотен летателен апарат", "безпилотни летателни апарата", "безпилотна летателна система", "безпилотни летателни системи",
      "БЛС", "безпилотно въздухоплавателно средство", "безпилотни въздухоплавателни средства", "БВС", "дистанционно управляващ пилот",
    ],
    dock: ["докинг станция", "дрон станции", "Dock станции"],
    agency: ["Гранична полиция", "Пожарна безопасност", "РДПБЗН", "Национална полиция", "ОДМВР", "Митници", "Планинска спасителна служба", "спешна медицинска помощ", "доброволни формирования", "община"],
  },
  // Greek, for Greece and Cyprus. From docs/research/gr/country-map.md and docs/research/cy/country-map.md block H (6 Nov 2026),
  // with the Cypriot forms (ΜΕΑ, ΣΜΕΑ, Σ.Μ.Ε.Α, τετρακόπτερο). Not added: "σε σταθερή βάση" (also "on a regular basis"),
  // "σταθμού βάσης" (meaning not confirmed, cy map), "Μ.Ε.Α" (as a substring it sits inside "Α.Μ.Ε.Α.", persons with disabilities).
  el: {
    drone: [
      "ΣμηΕΑ", "μη επανδρωμένα αεροσκάφη", "μη επανδρωμένων εναέριων οχημάτων", "ΜΗ ΣΤΕΛΕΧΩΜΕΝΩΝ ΜΕΣΩΝ", "πολυκόπτερο",
      "ΜΕΑ", "ΣΜΕΑ", "Σ.Μ.Ε.Α", "τετρακόπτερο",
    ],
    dock: ["DJI Dock", "droneport", "σταθμού σύνδεσης", "Σταθμός που φιλοξενεί, φορτίζει και απογειώνει μόνος του το drone"],
    agency: [
      "Ελληνική Αστυνομία", "Πυροσβεστικό Σώμα", "Πολιτικής Προστασίας", "Λιμενικό Σώμα", "ΓΕ.Π.Α.Δ.", "ΠΕ.ΠΥ.Δ.", "Δασαρχείο",
      "Αστυνομία Κύπρου", "Πυροσβεστική Υπηρεσία Κύπρου", "Πολιτική Άμυνα", "Τμήμα Δασών", "Αρχή Λιμένων Κύπρου",
    ],
  },
  // Turkish. From docs/research/tr/country-map.md block H (6 Nov 2026). Not added: "en yakın olay yerine intikal" (any emergency
  // response), "drone barınağı" (search results only); "Devlet insansız hava aracı", "ENDÜSTRİYEL DRONE" are already matched.
  tr: {
    drone: ["dron", "dronlar", "insansız hava aracı", "İHA", "insansız hava araçları", "Pilotsuz hava araçları"],
    dock: [
      "drone istasyonu", "dron istasyonu", "Otonom Drone İstasyonu", "otonom uçuş istasyonu", "Otonom İstasyon", "Robotik Drone İstasyonu", "dock kapağı",
      "yuvasında saklanıp şarj olma", "otonom polis dronları", "olay anında ilk müdahale görüntüsü",
    ],
    agency: [
      "Emniyet Müdürlüğü", "Jandarma Genel Komutanlığı", "İtfaiye Dairesi Başkanlığı", "AFAD", "Emniyet Genel Müdürlüğü", "Sahil Güvenlik Komutanlığı",
      "il afet ve acil durum müdürlükleri", "Büyükşehir Belediyesi", "İl Özel İdaresi", "Göç İdaresi Başkanlığı",
    ],
  },
  // Albanian, for Albania and Kosovo. From docs/research/al/country-map.md and docs/research/xk/country-map.md block H (6 Nov 2026).
  // Not added: "stacion dronësh", "stacion karikimi" (not on an official page), SAP (also the software company), AKMC, AME.
  sq: {
    drone: ["dron", "dronë", "dronët", "dronëve", "droni", "drona", "avion pa pilot", "pa pilot", "avionëve pa pilot", "sistemit ajror pa pilot", "mjeteve ajrore pa pilot"],
    dock: ["DJI Dock", "dron autonom", "karikime autonome"],
    agency: [
      "policia", "zjarrfikës", "Mbrojtja Civile", "Policia e Shtetit", "Policia e Kosovës", "Drejtoria Vendore e Policisë", "Policisë Rrugore", "policinë bashkiake",
      "Policisë Kufitare", "MZSH", "Agjencia Kombëtare e Mbrojtjes Civile", "Agjencia për Menaxhimin e Emergjencave", "Njësitë Profesionale të Zjarrfikjes", "Agjencia Pyjore", "komuna", "bashki",
    ],
  },
  // Macedonian (Cyrillic). From docs/research/mk/country-map.md block H (6 Nov 2026). Not added: "дрон станица", "док станица"
  // (not on an official page), "полиција" (not seen on a saved page).
  mk: {
    drone: ["дрон", "дронови", "дронот", "беспилотни воздухоплови", "воздухоплов без екипаж", "воздухоплови без екипаж", "УАС", "беспилотен воздухопловен систем"],
    dock: ["DJI Dock", "беспилотна станица"],
    agency: ["МВР", "противпожарна единица", "ТППЕ", "Сектор за внатрешни работи", "Дирекција за заштита и спасување", "Центар за управување со кризи", "Одделот за воздухопловни единици", "општина"],
  },
  // Serbian, Latin and Cyrillic, for Serbia and the Serbian pages of Kosovo. From docs/research/rs/country-map.md and
  // docs/research/xk/country-map.md block H (6 Nov 2026). Not added: Cyrillic "дрон", "дронови", "беспилотне летелице" and
  // Latin "bespilotna letelica" (not yet seen on a saved page); never "dok" (Serbian "while").
  sr: {
    drone: ["dron", "dronovi", "dronova", "dronove", "bespilotne letelice", "bespilotnih letelica", "bespilotni vazduhoplov", "беспилотни ваздухоплов", "sistem bespilotnog vazduhoplova", "daljinski pilot", "kvadkopter", "dronovima"],
    dock: ["DJI Dock", "dock stanica", "autonomna stanica za dronove", "Dron u kutiji"],
    agency: [
      "policija", "policijska uprava", "Vatrogasno-spasilačka jedinica", "Ministarstvo unutrašnjih poslova", "Žandarmerija", "saobraćajna policija", "granična policija",
      "Uprava za vanredne situacije", "Сектор за ванредне ситуације", "ватрогасно-спасилачке јединице", "цивилна заштита", "Горска служба спасавања",
      "Uprava za izvršenje krivičnih sankcija", "Управа царина", "opština", "Kosovska policija", "Regionalna direkcija policije",
    ],
  },
  // Ukrainian. From docs/research/ua/country-map.md block H (6 Nov 2026). Not added: "док-станція" alone (on Prozorro it also means
  // laptop and radio charging docks, map warning), "дрон у коробці" (search results only), "поліція", "ДСНС" (not seen as written).
  uk: {
    drone: ["дрон", "дрони", "БпЛА", "БПЛА", "квадрокоптер", "безпілотні літальні апарати", "дрона", "дронів", "квадрокоптери", "безпілотне повітряне судно", "безпілотні системи"],
    dock: ["Станція DJI Dock", "дрон-у-коробці", "докінг-станції"],
    agency: [
      "поліції", "рятувальники", "Державної служби України з надзвичайних ситуацій", "Головне управління Національної поліції", "Департамент патрульної поліції",
      "державний пожежно-рятувальний загін", "прикордонної служби", "мобільний прикордонний загін", "Муніципальна варта", "митні органи", "Адміністрація морських портів України",
    ],
  },
};

/**
 * Vendor words: DJI and the competitors (a competitor dock is evidence too, owner decision 2). A vendor hit counts like
 * a dock word in the word sort. Dock makers and networks seen active on country-map pages added 6 Nov 2026: Dronehub
 * (cz, pl), Dronus (it, de), Azur Drones and Skeyetech (fr, dk), Skyflow (de), Everdrone (no, dk, se), Avy (nl, be),
 * Swisscom Broadcast (ch), DroneMatrix and D-Hive (be), FireDock (de), Skynest (fi). Second pass (6 Nov 2026): DBOX (lt),
 * Hextronics and the ADESCO drone-in-a-box service (gr), Dronehub already listed (ua), and the Turkish dock products and services
 * KORGAN‐M (as written on the page, with U+2010; and with a plain hyphen), MET İleri Teknoloji, GBSoft and Vechür (tr).
 */
export const VENDOR_WORDS = [
  "DJI", "Dock 2", "Dock 3", "Skydio", "Flock Safety", "BRINC", "Axon", "Dock 4", "Matrice 5TD", "Matrice 4TD", "Matrice 4D", "Matrice 3TD", "Matrice 3D", "Nokia Drone Networks", "Citymesh",
  "Dronehub", "Dronus", "Azur Drones", "Skeyetech", "Skyflow", "Everdrone", "Avy", "Swisscom Broadcast", "DroneMatrix", "D-Hive", "FireDock", "Skynest",
  "DBOX", "Hextronics", "ADESCO", "KORGAN‐M", "KORGAN-M", "MET İleri Teknoloji", "GBSoft", "Vechür",
] as const;

/**
 * DJI aircraft that fly only from a dock (Dock 2: Matrice 3D/3TD; Dock 3: Matrice 4D/4TD; Dock 4: Matrice 5D/5TD, launched
 * 14 Oct 2026 per DJI's release): a page naming one implies
 * a dock even when it never says "dock" (owner, 3 Nov 2026). Swapped spellings Italian pages and the ENAC register use
 * ("Matrice 3DT", "M3DT", "Matrice 4DT", M4DT by the same pattern) from docs/research/it/country-map.md, and the Czech
 * "Matrice 3D-T" from docs/research/cz/country-map.md (6 Nov 2026).
 */
export const DOCK_ONLY_AIRCRAFT = [
  "Matrice 3D", "Matrice 3TD", "M3D", "M3TD", "Matrice 4D", "Matrice 4TD", "M4D", "M4TD", "Matrice 5D", "Matrice 5TD", "M5D", "M5TD",
  "Matrice 3DT", "M3DT", "Matrice 4DT", "M4DT", "Matrice 3D-T",
] as const;

/** Country → default language, for agencies with no language set. */
export const COUNTRY_LANGUAGE: Record<string, string> = {
  NO: "no", DK: "da", SE: "sv", FI: "fi", DE: "de", AT: "de", CH: "de", NL: "nl", BE: "nl", FR: "fr", ES: "es", PT: "pt", BR: "pt", IT: "it", PL: "pl",
  US: "en", GB: "en", IE: "en", CA: "en", AU: "en", NZ: "en",
  // Phase 0 country maps (owner, 6 Nov 2026): docs/research/<cc>/country-map.md block H and J.
  CZ: "cs", SK: "sk", HU: "hu", HR: "hr", IS: "is", SI: "sl", LU: "fr", LI: "de", MC: "fr", SM: "it", VA: "it", AD: "ca", MT: "en",
  // Second pass (6 Nov 2026). BA and ME use hr, as their maps propose; XK uses sq (its Serbian pages: the sr list, by language).
  EE: "et", LV: "lv", LT: "lt", RO: "ro", BG: "bg", GR: "el", CY: "el", TR: "tr", AL: "sq", MK: "mk", XK: "sq", RS: "sr", BA: "hr", ME: "hr", UA: "uk",
  // Moldova searches with the Romanian list (docs/research/md/country-map.md block H, 6 Nov 2026).
  MD: "ro",
};

export function languageFor(country: string | null | undefined, language: string | null | undefined): string {
  const l = (language ?? "").toLowerCase().slice(0, 2);
  if (l && NATIVE_KEYWORDS[l]) return l;
  return COUNTRY_LANGUAGE[(country ?? "").toUpperCase()] ?? "en";
}

/**
 * The language to search an agency in. Belgium (and other multilingual countries) has no single language: the agency's
 * own name decides ("Police Locale …", "Zone de secours …" → fr; "Polizei …", "Hilfeleistungszone …" → de; "Politie …",
 * "Brandweer …" → nl). Found 3 Nov 2026: every Belgian zone was searched in Dutch, so Walloon zones found no news.
 * Luxembourg's national buyers ("Police grand-ducale", "Corps grand-ducal d'incendie et de secours") and Swiss
 * "Police cantonale …" are French; Ticino's "Polizia cantonale", "polizia comunale", "pompieri" are Italian
 * (docs/research/lu/country-map.md and docs/research/ch/country-map.md, 6 Nov 2026).
 */
export function languageForAgency(country: string | null | undefined, nativeName: string | null | undefined): string {
  const n = (nativeName ?? "").toLowerCase();
  const c = (country ?? "").toUpperCase();
  if (c === "BE" || c === "CH" || c === "LU") {
    if (/\b(police locale|zone de police|zone de secours|pompiers|service d'incendie|police fédérale|protection civile|police cantonale|police grand-ducale|incendie et de secours)\b/.test(n)) return "fr";
    if (/\b(polizia|polizia cantonale|polizia comunale|pompieri)\b/.test(n)) return "it";
    if (/\b(polizei|polizeizone|hilfeleistungszone|feuerwehr)\b/.test(n)) return "de";
    if (/\b(politie|politiezone|brandweer|hulpverleningszone|federale politie)\b/.test(n)) return "nl";
  }
  return languageFor(country, null);
}

/** The lists for a language, with an optional override from rule_version params (`native[lang]`). */
export function keywordsFor(language: string, override?: Partial<Record<string, Partial<LanguageKeywords>>> | null): LanguageKeywords {
  const base = NATIVE_KEYWORDS[language] ?? NATIVE_KEYWORDS.en ?? { drone: [], dock: [], agency: [] };
  const o = override?.[language];
  return { drone: o?.drone ?? base.drone, dock: o?.dock ?? base.dock, agency: o?.agency ?? base.agency };
}
