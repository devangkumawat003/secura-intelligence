# Private security: manual sources

Sources for the private security source map (`source-map.md`) that we could not fetch on 19 Nov 2026: login or form walls, bot checks, paywalls, lists drawn by script, and LinkedIn. The owner can add any of them by hand as pasted text, an uploaded file or a team note (owner decision 9), or Firecrawl can try them in Phase 1.

| Country | Source | Why not fetchable | URL |
| --- | --- | --- | --- |
| GB | G4S UK site (company detail) | www.g4s.com returns HTTP 247 (bot block) | https://www.g4s.com/en-gb |
| GB | NSI and SSAIB certified-company directories (ARC, guarding) | Not checked (time) | — |
| DE | Bewacherregister (national register of guarding firms) | Closed by law: only authorities and § 34a firms may query (§ 9 BewachRV) | https://www.gesetze-im-internet.de/bewachrv/__9.html |
| DE | Lünendonk-Liste Sicherheitsdienstleister 2026 (press release PDF with the top 25) | Sucuri firewall returns 403; the ranking is quoted by produktion.de | https://www.luenendonk.de/wp-content/uploads/2026/07/LUE_SEC_2026_PI_f.pdf |
| DE | VdS directory of recognised alarm receiving centres (NSL) | List is drawn by script; the page shell loads | https://vds.de/zertifikate/verzeichnis/V3182 |
| FR | Xerfi "Le marché des services de sécurité" (company ranking) | Paid study | https://www.xerfi.com/presentationetude/le-marche-des-services-de-securite_SAE08 |
| FR | GPMSE member directory (remote monitoring firms) | List is drawn by script | https://www.gpmse.com/annuaire-des-adherents/ |
| FR | Protectim Security Group site | Cloudflare check | https://www.protectim.fr/ |
| IT | Prefecture lists of licensed security institutes (art. 134 TULPS), one per province | Akamai returns 403 to curl and WebFetch | https://prefettura.interno.gov.it/sites/default/files/76/2024-02/elenco_istituti_di_vigilanza.pdf (example) |
| IT | Sicuritalia, IVRI, Battistolli sites | Cloudflare check | https://www.sicuritalia.it/ |
| NL | Nederlandse Veiligheidsbranche member and keurmerk lists | Lists are drawn by script | https://www.veiligheidsbranche.nl/over-ons/leden/ |
| NL | Security Management full revenue survey of PBOs | In the paid magazine | https://www.securitymanagement.nl/omzetonderzoek-pbos-2019-g4s-blijft-de-nummer-1/ |
| NL, BE | G4S Netherlands and Belgium sites | www.g4s.com returns HTTP 247 (bot block) | https://www.g4s.com/nl-nl |
| PT | psp.pt (Departamento de Segurança Privada pages) | Did not answer our client; the SIGESP list works | https://www.psp.pt/depsegurancaprivada |
| all | LinkedIn company pages of security firms (drone-in-a-box posts) | No LinkedIn collection (NFR-6); owner may paste posts by hand | — |
| SE | Register of authorised security companies (per county board) | Not published; request as a public document (allmän handling) from each Länsstyrelse | https://www.lansstyrelsen.se/stockholm/samhalle/tillstand-for-att-utova-verksamhet/bevakningsforetag.html |
| FI | Poliisi list of security industry licence holders | Cloudflare managed challenge (bot check) | https://poliisi.fi/turvallisuusalan-elinkeinolupa |
| PL | MSWiA list of security concession holders | No public list; request under the access-to-public-information law | https://www.gov.pl/web/mswia |
| PL | PIO member search results | Results load only from a form | https://www.piooim.pl/firmy-czlonkowskie/ |
| IE | PSA register of licensed contractors | JS bot check on psa.gov.ie; TLS certificate error on www.psa.gov.ie | https://psa.gov.ie/ |
| AT | VSÖ member list | HTTP 403 to non-browser clients | https://www.vsoe.at/ |
| AT | GISA rows for Bewachungsgewerbe | JavaScript-only search form | https://www.gisa.gv.at/abfrage |
| NO | "Vekterbransjens samfunnsbidrag i Norge" report | URL returns HTML, not the PDF | https://arbeidsmandsforbundet.no/wp-content/uploads/2023/09/r2023_16-Vekterbransjens-samfunnsbidrag-i-Norge.pdf |
| CH | Cantonal lists other than Vaud (GE, FR, VS, NE, JU and German-speaking cantons) | Not checked (time) | — |
| all | Any G4S country page on www.g4s.com | Returns HTTP 247 (bot block) to curl | https://www.g4s.com/da-dk |
| CZ | KPKB ČR member list | site timed out / connection refused | https://www.kpkbcr.cz/ |
| RO | IGPR licensed security companies | domain did not resolve from here (curl and WebFetch) | https://www.politiaromana.ro/ |
| RO | termene.ro CAEN 8001 ranking | commercial database (search snippets only) | https://termene.ro/ |
| BG | МВР / ГДНП register of ЗЧОД licences | Cloudflare challenge (bot check) | https://www.mvr.bg/gdnp/ |
| HR | MUP list of licensed legal entities (via HCZ) | sent only on request through a form (name, OIB, e-mail, mobile) | https://hcz.hr/popis-ovlastenih/ |
| HR | HCZ "Analiza djelatnosti privatne zaštite 2026" | download behind a name and e-mail form | https://hcz.hr/analiza-privatne-zastite-2026-preuzimanje/ |
| LT | Police licensed-activity open data | 403 / Cloudflare challenge | https://duomenys.stat.gov.lt/en/?p=17272 ; https://www.licencijavimas.lt/ |
| UA | МВС licence register / data.gov.ua | Cloudflare / 403 | https://mvs.gov.ua/ ; https://data.gov.ua/ |
| MT | Police private guard agency licences; Government Gazette notices | Cloudflare | https://pulizija.gov.mt/ ; https://www.gov.mt/en/Government/DOI/Government%20Gazette/ |
| MT | MaltaToday "32 companies registered" article | Cloudflare challenge | https://www.maltatoday.com.mt/news/national/127174/malta_has_32_companies_registered_to_provide_security_services |
| EE | ETEL full member list | rendered by script (only 5 names in HTML) | https://www.etel.ee/liidust/liikmed |
| IS | island.is list of licensees | rendered by script | https://island.is/en/licence-for-professional-security-services/list-of-licensees |
| MD | Police list of authorised private guard organisations (PDF) | connection reset | https://www.politia.md/sites/default/files/autorizatia_pentru_activitatea_particulara_de_paza_0.pdf |
| AL | Government consultation report on SHPSF | file came back empty | https://www.konsultimipublik.gov.al/documents/RENJK_527_Relacion-SHPSF-17.10.2022.pdf |
| XK | Interior ministry licensing instruction | did not connect | https://sshps.rks-gov.net/ |
| G4S (all) | g4s.com country pages | HTTP 247 bot block | https://www.g4s.com/ |

## Signal sources: drones, docks and software (20 Nov 2026)

Sources for `signal-sources.md` that we could not fetch on 20 Nov 2026. The owner can add any of them by hand as pasted text, an uploaded file or a team note. Where a way round exists (Google News `site:` query, Wayback copy), it is noted.

| Family | Source | Why not fetchable | URL |
| --- | --- | --- | --- |
| Press | IFSEC Insider | Cloudflare 403; Wayback copy of the feed works | https://www.ifsecglobal.com/ |
| Press | SecurityWorldMarket / Detektor | Cloudflare 403; Google News `site:` query works | https://www.securityworldmarket.com/ |
| Press | SourceSecurity.com | Cloudflare 403 | https://www.sourcesecurity.com/ |
| Press | Professional Security Magazine | Cloudflare challenge 403; Wayback copy of the feed works | https://professionalsecurity.co.uk/ |
| Press | asmag.com (a&s) | HTTP 403 | https://www.asmag.com/ |
| Press | Security Management NL (incl. articles on Securitas Moerdijk, LUGN, GPS Perimeter Systems) | JS bot check ("Checking your browser") | https://www.securitymanagement.nl/ |
| Press | Beveiliging.nl | TLS certificate does not match the host | https://www.beveiliging.nl/ |
| Press | Dutch IT Channel article on BauWatch and Drone Flight Company | HTTP 403 | https://www.dutchitchannel.nl/news/588629/beveiliger-bauwatch-werkt-samen-met-drone-flight-company |
| Press | NL Times "security companies using drones protect vital infrastructure" | HTTP 403 | https://nltimes.nl/2025/01/13/security-companies-using-drones-protect-vital-infrastructure |
| Company | LIOF news on LUGN Security (Intergarde partnership) | HTTP 403 | https://liof.nl/en/news-and-events/LUGN-Security-makes-Limburg-safer-with-security-drones |
| Company | G4S drone pages (UK and all countries) | HTTP 247 bot block; WebFetch got no text | https://www.g4s.com/en-gb/what-we-do/security-solutions/commercial-security-systems/cctv-systems-and-software/drone-surveillance-and-security |
| Company | Prosegur press list | list drawn by script | https://www.prosegur.com/en/media/press |
| Partners | Milestone Technology Partner Finder | list drawn by script | https://www.milestonesys.com/technology-partner-finder/ |
| Partners | Genetec Partner Integration Hub | JavaScript-only page | https://www.genetec.com/partners/partner-integration-hub |
| Partners | DJI Enterprise dealer locator | list drawn by script | https://www.dji.com/global/where-to-buy/enterprise-dealers |
| Partners | DJI Ecosystem products | list drawn by script | https://enterprise.dji.com/ecosystem |
| Partners | evalink integrations marketing page | /integrations returns 404 (only the docs page works) | https://evalink.io/integrations |
| Vendor | Nokia Drone Networks | page redirects to the home page; newsroom timed out | https://www.nokia.com/industrial-and-government/drone-networks/ |
| Vendor | Mobile World Live (Nokia and Swisscom Broadcast) | Cloudflare 403 | https://mobileworldlive.com/europe/nokia-inks-drone-safety-deal-with-swisscom-broadcast |
| Regulators | Transport Malta, Approved LUC Holders | HTTP 403 to curl and WebFetch | https://www.transport.gov.mt/Aviation/Drones/Light-UAS-Operator-Certificate-LUC-5640 |
| Regulators | IAA operational authorisation list | curl gets a 500 page; WebFetch reads it | https://www.iaa.ie/general-aviation/drones/operational-authorisation |
| Events | Milipol Paris | HTTP 403 | https://www.milipol.com/ |
| Events | Security Essen exhibitor directory | 503 maintenance page on 19 Nov; retry | https://www.security-essen.de/ |
| Events | SICUR exhibitor catalogue | list drawn by script; API endpoint not found | https://www.ifema.es/sicur/expositores/catalogo |
| Events | Expoprotection exhibitors and speakers | list drawn by script | https://www.expoprotection.com/fr-fr/qui-participe/liste-exposants.html |
| Events | XPONENTIAL Europe exhibitor index | list drawn by script | https://www.xponential-europe.com/vis/v1/en/catalogue |
| Tenders | Mercell | HTTP 403 | https://www.mercell.com/ |
| Tenders | evergabe-online | HTTP 400 to a direct search URL; needs the form | https://www.evergabe-online.de/search.html?3 |
| Tenders | PLACSP (ES) | no answer (timeout); use TED | https://contrataciondelestado.es/wps/portal/plataforma |
| Tenders | Hilma (FI) | JS shell | https://www.hankintailmoitukset.fi/fi/search?q=drooni |
| Tenders | udbud.dk | JS shell | https://udbud.dk/ |
| Hiring | StepStone DE, Indeed | HTTP 403 | https://www.stepstone.de/jobs/drohnenpilot |
| Hiring | werk.nl | redirect to login or consent | https://www.werk.nl/vacatures/?zoekterm=drone |
| Hiring | Jobindex | results not in the HTML | https://www.jobindex.dk/jobsoegning?q=drone |
| Hiring | Bundesagentur Jobbörse REST API | 403 with the public key | https://rest.arbeitsagentur.de/jobboerse/jobsuche-service/pc/v4/jobs |
| all | LinkedIn posts by security firms about docks | no LinkedIn collection (NFR-6); owner may paste posts | — |
