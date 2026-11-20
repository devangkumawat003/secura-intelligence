# Private security companies in Europe: source map (Phase 0)

What this is: the official and primary sources that list private security companies, country by country, so we can later load a proven universe of private security accounts (ICP: large guarding and remote-monitoring firms such as Securitas, G4S / Allied Universal, Prosegur) and then look for docked drones (drone-in-a-box) among them. Phase 0 only: nothing was written to the database and no code changed.

Checked 19 Nov 2026 with WebSearch, WebFetch and curl (browser User-Agent). Rules used:
- Every row has a URL that was opened. "Not checked" = not opened or not reachable. "Search snippet" = seen only in a search result, not opened. ⚠ = not confirmed on an opened page.
- Record counts are counted by us from the opened list unless marked "stated".
- robots.txt is recorded, not obeyed (owner, 5 Nov 2026). No logins, paywalls, bot-check solving or LinkedIn. Sources we could not fetch are in `manual-sources.md`.

## Sources that cover many countries
- CoESS (Confederation of European Security Services) members, opened 19 Nov 2026: https://www.coess.org/about.php?page=members&members=full and https://www.coess.org/about.php?page=members&members=associated . CoESS says it has 23 national associations. Full members: AT VSÖ, BE ARXIA, BG NAFTSO, HR CSA (HCZ), EE ESA (ETEL), FI PALTA, FR GES, DE BDSW, IT ConFederSicurezza, LU FEDIL Security Services, MT MPSA, MK Chamber for Private Security, PT AES, RO RSIA, SI ZRSZV, ES APROSER, SE Almega Säkerhetsföretagen, CH VSSU/ASSC, NL Nederlandse Veiligheidsbranche, TR GÜSOD, GB BSIA. Associated: NO NHO (nhosh.no), RS NCPSC. Sponsors: G4S and Securitas (platinum), Prosegur and Verisure (gold). robots.txt: none (404). No CoESS member found for DK, IE, PL, GR, CZ, SK, HU and the micro-states.
- CoESS Facts & Figures (per-country counts of firms and guards; newest edition on the page is 2015, so dated): https://www.coess.org/newsroom.php?page=facts-and-figures
- Group sites: Avarn Security says it operates in Norway, Sweden and Finland only (https://www.avarnsecurity.com/). Seris links country sites for BE, FR and NL (https://seris.com/). Prosegur's European country sites in its footer: UK, DE, ES, PT (https://www.prosegur.com/en). Every g4s.com country page returns HTTP 247 (bot block), so G4S entities below come from registers and association lists.

## Summary
| Country | Register (public? format) | Association + member list | Size source | Notes |
| --- | --- | --- | --- | --- |
| GB | SIA Register of Approved Contractors: yes, public, HTML (search form plus full-register view, about 719 rows) | BSIA (CoESS full): public member lists per section (Security Officer Services, Alarm Receiving Centres, others) | Infologue Top 100 UK Security Companies 2025 (revenue ranking, free page) | The ACS register is voluntary; individual SIA licences are a separate register |
| DE | Bewacherregister: yes, but closed (only authorities and licensed firms may query, § 9 BewachRV) | BDSW (CoESS full): public member lists with name, website, address | Lünendonk-Liste Sicherheitsdienstleister (annual; PDF behind a firewall, ranking quoted in trade press) | Use BDSW lists and the Lünendonk ranking as the universe |
| FR | CNAPS public directory: yes, public search form (company by name or SIRET; JSON API behind it); no bulk list | GES (CoESS full): public directory of member firms with address; GPMSE (remote monitoring): member directory page | No free ranking found; Xerfi studies are paid | Securitas, Seris, Onet, Samsic seen |
| ES | Ministry of the Interior / Policía Nacional list of registered security companies: yes, public PDF, updated 01/02/2026, about 1,333 entries | APROSER (CoESS full): public list of member firms (logos and links) | APROSER sector figures (totals, no ranking) | Register shows activities incl. CRA (alarm receiving centre) |
| IT | Prefecture licence (art. 134 TULPS); lists are published per prefecture as PDF/DOCX, no national list; prefettura.interno.gov.it blocks our client (403) | ConFederSicurezza (CoESS full), ASSIV, ANIVP: no public member list found | None free found | Lists go to manual sources |
| NL | Justis Wpbr register: yes, public, HTML with search and filters, 3,864 results (updated 18-11-2026), KvK number per firm | Nederlandse Veiligheidsbranche (CoESS full): member and keurmerk pages load, lists drawn by script (not read) | Security Management "omzetonderzoek" (2019 top 10 free; full list in paid magazine) | Register covers guarding and detective agencies |
| BE | FOD Binnenlandse Zaken (DG Veiligheid en Preventie) list of licensed guarding companies: yes, public PDF (151 entries, printed 15-01-2024), with KBO number and licensed activities | ARXIA (CoESS full): public member list with address | FOD annual report 2020 (145 firms, 19,724 agents) | Licensed activities include "bewakingscentrale" (alarm centre) |
| SE | No published list. Authorisation by the county boards (Länsstyrelsen); 284 authorised firms stated in 2018–2019 | Almega Säkerhetsföretagen (CoESS full): public member list, 189 members with org. no. | Säkerhetsföretagen Årsrapport 2025 (sector totals, no ranking) | Register only by request to each county board |
| NO | Yes, public, an HTML page linking one approval PDF per firm, by police district (181 PDFs) | NHO Service og Handel, Sikkerhet og Beredskap (CoESS associated): no public member list | NHO SH "Statistikk og trender sikkerhet 2018" (sector totals) | Approval PDFs list the districts and service types per firm |
| DK | Yes, public, an HTML list on politi.dk with name, address and phone (~428 entries) | DI VSI: public list with addresses and websites (~41); SikkerhedsBranchen: public list. Neither is in CoESS | DI VSI Årsrapport 2024 (sector totals) | No CoESS member in DK |
| FI | Licence holder list on poliisi.fi: not checked (Cloudflare bot check) | SVLL (works through PALTA, the CoESS full member): public member list (~13) | SVLL: members hold >90% of sector turnover and staff (stated) | Register goes to manual sources |
| PL | Concession from MSWiA; no public list found | Polska Izba Ochrony (not in CoESS): public member search | Rzeczpospolita Lista 500 (2026) ranks Seris Konsalnet and Impel | No CoESS member in PL |
| PT | PSP Departamento de Segurança Privada (SIGESP): yes, public list and PDF of licence (alvará) holders, 76 companies (PDF generated 2026-11-19) | AES (CoESS full): public member list (7 firms) | None found | Alvará type (A–D, Lei 34/2013) per firm |
| IE | PSA public register of licensed contractors (by law, free of charge): not checked (bot check plus certificate error) | ISIA (not in CoESS): public member lists per division | none found | Securitas Ireland markets drone-in-a-box |
| AT | Security guarding (Bewachungsgewerbe) is a regulated trade (GewO §§ 129–130); public trade register search GISA, a JS form | VSÖ (CoESS full): site blocks us (403), not checked; WKO Berufsgruppe Bewachungsgewerbe (no list) | none found | Member list goes to manual sources |
| CH | No national register; licensing is cantonal. Concordat cantons (FR VD VS NE GE JU) publish lists, e.g. Vaud PDF (~65 rows, 19 Aug 2026) | VSSU/ASSC (CoESS full): public member list, 86 active members with address and website | none found | German-speaking cantons not checked |
| AD | A security register exists by law (Llei 8/2022, art. 7) under the Interior ministry; public access not found | None | None | Micro-state |
| AL | Law 75/2014; licences reportedly issued by QKB with State Police inspection (search snippet only) | Not found | Not found | Licences withdrawn after protest violence (press snippet) |
| BA | Split by entity: cantonal MUPs issue operating permits in the FBiH; Brčko District Police in Brčko; Republika Srpska not checked | Not found | Not found | No single register |
| BG | Licence from the ГДНП director; the mvr.bg pages sit behind a Cloudflare challenge | NAFTSO (CoESS full), member list yes (about 42 rows, with licence numbers) | None found | — |
| CY | Licences from the Cyprus Police; no public register found | None found | Press: about 200 licensed companies (2020) | — |
| CZ | No dedicated licence register. The trade licence ("koncesovaná živnost") sits in the RŽP trade register (public, JavaScript search app) | KPKB ČR exists, but its site could not be reached; no member list | Securitas ČR annual-report figures in the press | Czechia has no special private-security law; security firms are licensed as a trade |
| EE | MTR public search of security activity licences (HTML) | ETEL (CoESS full); member list partly rendered | Via Baltica/ERR 2022 figures | MTR robots.txt disallows everything |
| GR | Licence held by the Hellenic Police; no public register found | No association found | No official ranking; commercial directories only | ESA Security Solutions announces a drone partnership |
| HR | The MUP licence list is sent on request through an HCZ form (name, OIB, e-mail, mobile) | HCZ (CoESS full), member list yes | "Analiza djelatnosti privatne zaštite 2026" (download behind a form) | — |
| HU | The SZVMSZK chamber publishes a public HTML business register (168 rows) | The SZVMSZK chamber is mandatory; not a CoESS member | Monthly headcount PDFs (Létszámstatisztika) | The register lists the G4S entity as CRITERION |
| IS | Licences from the Ríkislögreglustjóri; a "List of licensees" page exists but the list is not in the HTML | None found | Competition Authority 2006 (search snippet) | Securitas hf is Icelandic, not Securitas AB |
| LI | No specific private-security licence regime found | None | None | Micro-state |
| LT | The police open-data set exists, but every source sits behind a Cloudflare challenge | No association found | Not found | Every official source blocked us |
| LU | Ministry of Justice PDF of authorised firms, 13 Oct 2026 (about 20 firms) | FEDIL Security Services (CoESS full); member directory not opened | The register itself | Register includes a separate activity for alarm-centre management |
| LV | A security register exists by law (MK Nr. 369/2022) but no public company list was found | No association found | Not found | The rules name the "apsardzes vadības centrs" (the ARC) |
| MC | The Minister of State authorises each company, each assignment and the staff; no public list | None | None | Micro-state |
| MD | The police publish PDF lists of authorised private guard organisations (search snippet); politia.md reset the connection | Not found | Not found | — |
| ME | Approval (odobrenje) from the Interior ministry, valid 7 years, under the Zakon o zaštiti lica i imovine (2018); no public list found | Not found | Not found | — |
| MK | The Chamber issues licences and publishes a list of security agencies (HTML) | Chamber (CoESS full), list yes (about 36 agencies) | None | The Chamber holds public powers |
| MT | Licences from the Commissioner of Police; police and gazette sites behind Cloudflare | MPSA (CoESS full; 7 members; no list) | MPSA intro: 38 licensed agencies, about 6,000 guards, under €100 M | — |
| RO | Licence by IGPR; register not checked (politiaromana.ro unreachable) | ARIS/RSIA (CoESS full), member list yes | termene.ro firm figures (search snippets only) | Licences need SRI prior opinion |
| RS | Licences from MUP; no public list found | CoESS associated member "NCPSC" not identified | Novosti: 1,720 legal entities on MUP record | — |
| SI | Licence-holder XLSX dated 19-11-2026, public (about 171 holders) | ZRSZV (CoESS full), member list yes (filterable by staff size) | ZRSZV member filter by staff count | Best public register in this part |
| SK | Licences by the Interior Ministry; no public list found | SKSB, member list yes (38) | A ministry document gives operator counts (search snippet only) | — |
| SM | Licence regime under Decreto-Legge 26 ottobre 2009 n. 148 (search snippet only); no register found | None | None | Micro-state |
| TR | Operating permits from the Interior Ministry; no public company list found | GÜSOD (CoESS full), corporate member list yes | EGM "Veriler" statistics menu | Corporate members include the multinationals |
| UA | Licences from МВС; the register sits behind Cloudflare | Not checked | Not checked | Martial-law drone rules not checked |
| VA | Not checked | — | — | Not checked; no private-security market expected |
| XK | Law 04/L-004 on private security services; licensing by the Interior ministry (search snippet); no public list found | Not found | Not found | A new draft law was published in 2023 (snippet) |

## GB United Kingdom

### Licensing register
- Authority: Security Industry Authority (SIA), Approved Contractor Scheme (ACS). Individuals need an SIA licence; company approval (ACS) is voluntary. — https://www.services.sia.homeoffice.gov.uk/Pages/acs-roac.aspx
- Full list view: https://www.services.sia.homeoffice.gov.uk/Pages/acs-roac.aspx?all (opened with curl, 19 Nov 2026)
- Lists: company name, approved activities (SG security guarding, CCTV public space surveillance, KH key holding, DS door supervision, CViT, CP close protection, VI), approval expiry date. Filters by activity and region. No address on the list. Public without login: yes. Format: HTML (SharePoint page). Records: about 719 rows (counted by expiry dates on the full view). An FOI reply (FOI 0581, published 30 Mar 2026) says the register is the public source and gives no download: https://www.gov.uk/government/publications/request-for-a-list-of-all-sia-approved-contractors/request-for-a-list-of-all-sia-approved-contractors
- robots.txt: none (the path returns a "File Not Found" page).

### Associations
- BSIA, British Security Industry Association (CoESS full) — https://www.bsia.co.uk/ ; robots.txt: allows all except /client/ and /ppclp/.
  - Member directory with 14 sections: https://www.bsia.co.uk/members-directory/
  - Security Officer Services members (name and address, public): https://www.bsia.co.uk/sos-members/ (lists Securitas, G4S Secure Solutions (UK), Mitie Security, Corps Security, OCS Group UK, Bidvest Noonan, Wilson James, among others)
  - Alarm Receiving Centres members: https://www.bsia.co.uk/arc-members/ (lists Securitas, Corps, Mitie, G4S Fire & Security Systems, ADT, Chubb, Cougar Monitoring, EMCS, among others)
  - Video Surveillance Systems members (covers remote video monitoring): https://www.bsia.co.uk/vss-members/ (link seen, page not opened)

### Size sources
- Infologue Top 100 UK Security Companies 2025, 25th edition, ranked by UK regulated-security revenue (SIA-licensable activities, no cash in transit), data supplied by the companies — https://www.infologue.com/exclusive/top-best-security-companies-uk-2025/ ; robots.txt: allows all. Top 10: Mitie £1,179m; Allied Universal/G4S (incl. TSS) £710m; OCS Group UK £395m; Securitas Security Services £345m; Bidvest Noonan £302m; CIS Security £180m; Kingdom £175m; ICTS (UK) £166m; Wilson James £142m; ASEL £132m. Earlier editions are linked from https://www.infologue.com/.

### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Mitie Security Ltd | Mitie | https://www.mitie.com/all-services/security/ | Infologue #1; BSIA SOS and ARC lists; SIA register |
| G4S Secure Solutions (UK) Ltd | Allied Universal | https://www.g4s.com/en-gb (bot check, HTTP 247: not opened); group https://www.aus.com/ | Infologue #2; BSIA SOS list; SIA register |
| OCS Group UK Ltd | OCS | https://ocs.com/uk/ | Infologue #3; BSIA SOS list; SIA register |
| Securitas Security Services (UK) Ltd | Securitas | https://www.securitas.uk.com/ | Infologue #4; BSIA SOS and ARC lists; SIA register |
| Bidvest Noonan (UK) Ltd | Bidvest | https://bidvestnoonan.com/ | Infologue #5; BSIA SOS list; SIA register |
| Kingdom | Kingdom Group | https://www.kingdom.co.uk/ | Infologue #7 |
| Wilson James Ltd | Wilson James | https://wilsonjames.co.uk/ | Infologue #9; BSIA SOS list; SIA register |
| Corps Security (UK) Ltd | Corps | https://www.corpssecurity.co.uk/ | Infologue #11; BSIA SOS and ARC lists; SIA register |
| Allied Universal (Europe) Ltd | Allied Universal | https://www.aus.com/ | SIA register |

CIS Security (#6) and ICTS (#8): websites not checked.

### Native words
- private security company: security company, security services provider, "SIA Approved Contractor" ; guarding: manned guarding, security officers, mobile patrols, key holding ; alarm receiving centre / remote monitoring: alarm receiving centre (ARC), remote video response centre (RVRC), remote video monitoring, monitoring centre ; drone: drone, UAS, UAV ; drone-in-a-box / docking station: drone-in-a-box, drone dock, docking station, autonomous drone.

### Notes
- Company approval is voluntary, so the ACS register is a strong but not complete universe of ICP firms. Large firms hold ACS approval.
- Certification bodies NSI and SSAIB publish certified-company directories (ARC and guarding): not checked.

## DE Germany

### Licensing register
- Authority: licence under § 34a Gewerbeordnung from the local trade office; the national Bewacherregister is run by BAFA. — Access rules: https://www.gesetze-im-internet.de/bewachrv/__9.html
- Lists: firms and guards. Public without login: no. § 9 BewachRV lets the register authority admit only enforcement and supervising authorities and § 34a licensed firms. Format: closed portal. Records: not stated. robots.txt: not checked (not a public source).

### Associations
- BDSW Bundesverband der Sicherheitswirtschaft (CoESS full) — https://www.bdsw.de/ ; robots.txt: returns 403 to our client.
  - Full members (ordentliche Mitglieder), public, with company, e-mail, website and address per branch: https://www.bdsw.de/die-mitglieder/ordentliche-mitglieder
  - Firms operating across regions (überregionale): https://www.bdsw.de/die-mitglieder/ueberregionale (lists Securitas GmbH Sicherheitsdienste, KÖTTER SE & Co. KG, WISAG Sicherheit & Service Holding, Klüh Security, Piepenbrock Sicherheit, Pond Security Service, ISS Facility Services Holding, among others)
  - Other lists linked from the menu: certified members, extraordinary members, cyber-security members.
- VdS Schadenverhütung, directory of VdS-recognised alarm receiving centres (Notruf- und Service-Leitstellen, NSL): https://vds.de/zertifikate/verzeichnis/V3182 . The page loads; the list is drawn by script and was not read. robots.txt: none (returns an HTML page).

### Size sources
- Lünendonk-Liste "Führende Sicherheitsdienstleister in Deutschland" (top 25, annual). Press release PDF https://www.luenendonk.de/wp-content/uploads/2026/07/LUE_SEC_2026_PI_f.pdf is blocked by a Sucuri firewall (403): goes to manual sources. robots.txt: 403.
- The 2025 ranking (business year 2025) as reported by produktion.de: https://www.produktion.de/technik/sicherheitsdienstleister-wachsen-nur-um-46-prozent/2704229 ; robots.txt: allows all except /cse?q=. Order given: Securitas €1,239.1m; Kötter €659.0m; Kieler Wach- und Sicherheitsgesellschaft (with Sicherheit Nord) about €558m; Niedersächsische Wach- und Schließgesellschaft (with VSU); WISAG €310.4m; Pond €292.2m; Klüh; Piepenbrock; W.I.S.; Apleona €145.9m; ICTS Germany €136.5m; Stölting €135.0m; Dussmann €124.0m; Nürnberger Wach- und Schließgesellschaft €118.6m; Siba about €117m; All Service €87.0m; Ardor €65.7m (closes the top 25).
- BDSW/BDGW/BDLS statistics sheet (sector totals): https://www.bdsw.de/images/statistiksatz/2024/Statistiksatz_BDSW_BDGW_BDLS_15_04_2024.pdf (seen in search, not opened).

### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas GmbH Sicherheitsdienste | Securitas | https://www.securitas.de/ | BDSW überregionale list; Lünendonk #1 (produktion.de) |
| KÖTTER SE & Co. KG Security | Kötter | https://www.koetter.de/ | BDSW lists; Lünendonk #2 |
| WISAG Sicherheit & Service Holding | WISAG | https://www.wisag.de/ | BDSW lists; Lünendonk #5 |
| Pond Security Service GmbH | Pond | https://www.pond-security.com/ | BDSW lists; Lünendonk #6 |
| Klüh Security GmbH | Klüh | https://www.klueh.de/ | BDSW lists; Lünendonk #7 |
| Piepenbrock Sicherheit GmbH + Co. KG | Piepenbrock | https://www.piepenbrock.de/ | BDSW lists; Lünendonk #8 |
| Prosegur Deutschland | Prosegur | https://www.prosegur.de/ | site title: cash logistics (not guarding ICP) |

Kieler Wach- und Sicherheitsgesellschaft and Niedersächsische Wach- und Schließgesellschaft (Lünendonk #3, #4): websites not checked.

### Native words
- private security company: Sicherheitsdienst, Sicherheitsunternehmen, Bewachungsunternehmen, Sicherheitsdienstleister ; guarding: Bewachung, Objektschutz, Werkschutz, Revierdienst, Interventionsdienst ; alarm receiving centre / remote monitoring: Notruf- und Service-Leitstelle (NSL), Alarmempfangsstelle, Videoleitstelle, Video-Fernüberwachung, Fernüberwachung ; drone: Drohne, UAS ; drone-in-a-box / docking station: Drohnenstation, Dockingstation, Drohnen-Dock, Drohnenhangar, "Drone-in-a-Box".

### Notes
- The national register is closed by law, so the universe must come from BDSW lists, the Lünendonk ranking and the commercial register (Handelsregister).

## FR France

### Licensing register
- Authority: CNAPS (Conseil national des activités privées de sécurité, Ministry of the Interior). Companies need an "autorisation d'exercer"; managers an "agrément"; agents a "carte professionnelle". — https://cnaps.interieur.gouv.fr/
- Public directory ("Annuaire public"): https://espace-consultation.cnaps.interieur.gouv.fr/annuaire/app — an Angular app. Its code offers "Rechercher une entreprise de sécurité" (by company name / SIRET) and "Rechercher un agent", calling /api/back/public/annuaire/search/personne-morale. Results fields shown in the code: Raison sociale, SIRET, Activité. A CSV check of up to 50 rows is offered for agents.
- Public without login: yes (search). Format: search form + JSON API; no bulk download seen. Records: not stated. robots.txt: none on either host (404).
- Foreign firms also need a CNAPS authorisation: https://cnaps.interieur.gouv.fr/Vos-demarches/Vous-etes-une-entreprise/Foreign-companies-how-to-operate-in-France (seen in search, not opened).

### Associations
- GES, Groupement des Entreprises de Sécurité (CoESS full) — https://ges-securite-privee.org/ ; member directory (public, company, address, phone, e-mail, website): https://ges-securite-privee.org/le-groupement-des-entreprises-de-securite-ges/annuaires-des-entreprises-securite-privee ; robots.txt: allows all except WooCommerce paths. Securitas France was not found on the GES directory text; Seris Security (Saint-Nazaire branch) and Byblos group firms were.
- GPMSE, Groupement professionnel des métiers de la sécurité électronique (covers remote monitoring / télésurveillance) — https://www.gpmse.com/ ; member directory https://www.gpmse.com/annuaire-des-adherents/ (page loads; list drawn by script, not read); map of members https://www.gpmse.com/carte-de-france-de-nos-adherents/ (not opened). robots.txt: allows all except WordPress admin paths.
- USP, Union des entreprises de sécurité privée: website not checked (usp-securite.fr did not answer; usp-securite.org is a parked domain).

### Size sources
- None free found. Xerfi "Le marché des services de sécurité" (paid): https://www.xerfi.com/presentationetude/le-marche-des-services-de-securite_SAE08 (seen in search, not opened) — manual source.

### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas France | Securitas | https://www.securitas.fr/ | company site |
| SERIS | Seris | https://seris.fr/ (site title: "1er groupe français sur le marché de la sécurité professionnelle") | company site; GES directory |
| Onet (Onet Sécurité) | Onet | https://www.onet.fr/ | company site |
| Samsic | Samsic | https://www.samsic.fr/ | company site |
| Protectim Security Group | Protectim | https://www.protectim.fr/ (Cloudflare check: not opened) | Xerfi search result only |

### Native words
- private security company: entreprise de sécurité privée, société de sécurité, société de gardiennage ; guarding: surveillance humaine, gardiennage, agent de sécurité, rondes, intervention ; alarm receiving centre / remote monitoring: télésurveillance, centre de télésurveillance, station de télésurveillance, vidéoprotection à distance, levée de doute ; drone: drone ; drone-in-a-box / docking station: station d'accueil, station de recharge, drone autonome, "drone-in-a-box", dock.

### Notes
- The CNAPS directory answers one search at a time; a universe needs names first (GES directory, SIRENE NAF code 80.10Z "Activités de sécurité privée" — not checked).

## ES Spain

### Licensing register
- Authority: Ministerio del Interior, Registro Nacional de Seguridad Privada, run by the Policía Nacional (Unidad Central de Seguridad Privada); some regions keep their own register (marked "A"). — Procedure: https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/seguridad/empresas-de-seguridad/autorizacion-e-inscripcion/ (seen in search, not opened)
- List: "Listado de empresas inscritas actualizado 01/02/2026" — https://policia.es/miscelanea/seguridad_privada/sector/empresas_inscritas_09_02_26.pdf (opened, 102 pages)
- Lists: register number, date, company, CIF (tax id), address, town, province, region, scope per activity (E state / A regional / N none) for V vigilancia, PP protección de personas, INS instalación, DF/TF depósito/transporte de fondos, CRA central receptora de alarmas, DE/TE, and an e-mail. Public: yes. Format: PDF. Records: about 1,333 (counted). Older editions exist (2023, 2024). robots.txt: allows all.

### Associations
- APROSER, Asociación Profesional de Compañías Privadas de Servicios de Seguridad (CoESS full) — https://www.aproser.es/web/ ; members: https://www.aproser.es/web/miembros-asociados/ (links to Alse, Clece Seguridad, Grupo Sureste, Eulen Seguridad, Grupo Sagital, Ilunion Seguridad, Loomis, Prosegur, Prosegur Cash, Pycseca, Sabico, Securitas, Trablisa, Grupo Omega). robots.txt: none (returns the 404 page).

### Size sources
- APROSER "Cifras y datos del sector": https://www.aproser.es/web/cifras-y-datos-del-sector/ — 2025 sector revenue €5,657m (vigilancia €3,337m; sistemas y alarmas €1,969m; transporte de fondos €351m). No company ranking.

### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Prosegur Soluciones Integrales de Seguridad España | Prosegur | https://www.prosegur.es/ | register PDF; APROSER |
| Securitas Seguridad España | Securitas | https://www.securitas.es/ | register PDF; APROSER |
| Eulen Seguridad | Grupo Eulen | https://www.eulen.com/es/servicios/seguridad/ | register PDF (no. 9); APROSER |
| Ilunion Seguridad | Ilunion | https://www.ilunionservicios.com/es/seguridad/vigilancia-fisica | register PDF; APROSER |
| Sureste Seguridad | Grupo Sureste | https://gruposureste.es/ | register PDF; APROSER |
| Clece Seguridad | Clece | https://cleceseguridad.com/ | register PDF; APROSER |
| Trablisa | Trablisa | https://www.trablisa.es/ (did not answer) | register PDF; APROSER |

### Native words
- private security company: empresa de seguridad privada, empresa de seguridad ; guarding: vigilancia y seguridad, vigilantes de seguridad, servicios de vigilancia ; alarm receiving centre / remote monitoring: central receptora de alarmas (CRA), centro de control, videovigilancia remota, acuda ; drone: dron, RPAS, UAS ; drone-in-a-box / docking station: dron en caja, estación de acoplamiento, base de carga, dock, "drone-in-a-box".

### Notes
- Catalonia and the Basque Country keep regional registers (entries marked "A"); their own lists were not checked.

## IT Italy

### Licensing register
- Authority: the Prefetto of each province licenses "istituti di vigilanza privata" (art. 134 TULPS, D.M. 269/2010). Each prefecture publishes its own list on prefettura.interno.gov.it (search shows lists for e.g. Prato, Firenze, Monza e Brianza, Padova, Venezia, Campobasso). Lists are stated to be non-exhaustive because licences now reach beyond one province.
- Example: https://prefettura.interno.gov.it/sites/default/files/76/2024-02/elenco_istituti_di_vigilanza.pdf — not checked (Akamai 403 for curl and WebFetch). robots.txt: also 403.
- Public without login: yes in principle (published files). Format: PDF/DOCX per prefecture. Records: not stated (a press figure says about 1,200 firms, undated: https://www.ladige.it/cronaca/in-italia-sono-1200-le-aziende-private-di-vigilanza-swqerddb, not opened).

### Associations
- ConFederSicurezza (CoESS full) — https://www.confedersicurezza.it/ ; member list: none public found ; robots.txt: 404 (none).
- ASSIV, Associazione Italiana Vigilanza e Servizi di Sicurezza — https://www.assiv.it/ ; member list: none public found ; robots.txt: allows all.
- ANIVP, Associazione Nazionale Istituti di Vigilanza — https://www.anivp.it/ ; member list: none public found (an "associazione" page exists) ; robots.txt: allows all except /wp-admin/.

### Size sources
- None free found. ConFederSicurezza "Osservatorio" gives sector value (about €3.6bn, 2023, per search summary; not opened).

### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Sicuritalia | Sicuritalia | https://www.sicuritalia.it/ (Cloudflare check: not opened) | group overview PDF in search results |
| Italpol | Italpol | https://www.italpol.it/ | company site |
| Cosmopol | Cosmopol | https://cosmopol.it/ | company site |
| IVRI | IVRI | https://www.ivri.it/ (Cloudflare check: not opened) | — |
| Battistolli | Battistolli | https://www.battistolli.it/ (Cloudflare check: not opened) | — |

- securitas.it redirects to the Securitas group site (https://www.securitas.com/en/): no Italian Securitas guarding site seen.

### Native words
- private security company: istituto di vigilanza privata, società di vigilanza, impresa di sicurezza privata ; guarding: vigilanza armata, guardie particolari giurate (GPG), piantonamento, servizi fiduciari, portierato ; alarm receiving centre / remote monitoring: centrale operativa, telesorveglianza, televigilanza, videosorveglianza da remoto, pronto intervento ; drone: drone, APR (aeromobile a pilotaggio remoto), UAS ; drone-in-a-box / docking station: stazione di ricarica, docking station, hangar per droni, "drone in a box".

### Notes
- Prefecture lists sit behind Akamai; Firecrawl or a person must fetch them. Only firms with art. 134 licence may guard property, so the prefecture lists are the proven universe.

## NL Netherlands

### Licensing register
- Authority: Justis (Ministry of Justice and Security), permit under the Wpbr (Wet particuliere beveiligingsorganisaties en recherchebureaus). — https://www.justis.nl/registers/wpbr-register
- Lists: company name, KvK number, permit end date, category (rubriek BD, HBD, HND, ND, PAC, PGW, POB, VTC), one detail page per firm. Public without login: yes. Format: HTML list with filters (by category and permit year) and detail pages; older PDF snapshots exist (e.g. https://www.justis.nl/sites/default/files/2023-07/Lijst%20vergunninghouders%20Wpbr%20per%203%20juli%202023.pdf, not opened). Records: 3,864 (stated on the page, updated 18-11-2026). robots.txt: Drupal default (blocks /core/, /profiles/ and readme files only).

### Associations
- De Nederlandse Veiligheidsbranche (CoESS full) — https://www.veiligheidsbranche.nl/ ; members page https://www.veiligheidsbranche.nl/over-ons/leden/ and keurmerk holders https://www.veiligheidsbranche.nl/keurmerken/keurmerkhouders/ load, but the lists are drawn by script and were not read ; robots.txt: allows all. Also publishes a yearly "Branchescan" (sector totals).

### Size sources
- Security Management, revenue survey of private security organisations (PBO), 2019: https://www.securitymanagement.nl/omzetonderzoek-pbos-2019-g4s-blijft-de-nummer-1/ — 1 G4S €410.5m, 2 Trigion €362m, 3 Securitas €354m, then NVD Beveiligingsgroep, D&B The Facility Group, Profi-Sec Security, Intergarde, Randstad Bewaking, MAATbeveiliging, Seris Security. Full study in the paid magazine. robots.txt: 400 (none readable).

### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Trigion | Facilicom | https://www.facilicom.nl/trigion-beveiliging (trigion.nl redirects here; title "de grootste veiligheidspartner van Nederland") | company site; SM 2019 #2 |
| Securitas Nederland | Securitas | https://www.securitas.nl/ | company site; SM 2019 #3 |
| G4S Nederland | Allied Universal | https://www.g4s.com/nl-nl (bot check: not opened) | SM 2019 #1 |
| Seris Security | Seris | https://seris.nl/ (bot check: not opened) | SM 2019 #10; seris.com country links |

### Native words
- private security company: particuliere beveiligingsorganisatie (PBO), beveiligingsbedrijf ; guarding: beveiliging, objectbeveiliging, surveillance, mobiele surveillance, alarmopvolging ; alarm receiving centre / remote monitoring: particuliere alarmcentrale (PAC), meldkamer, videobewaking op afstand, remote monitoring ; drone: drone ; drone-in-a-box / docking station: dronestation, dockingstation, drone-in-a-box, dronehangar.

### Notes
- The register mixes guarding firms, alarm centres (PAC) and detective agencies; filter by rubriek.

## BE Belgium

### Licensing register
- Authority: FOD Binnenlandse Zaken / SPF Intérieur, Directie Private Veiligheid (law of 2 October 2017). — https://www.besafe.be/nl/private-veiligheid
- List: "Lijst van de vergunde bewakingsondernemingen / Liste des entreprises de gardiennage autorisées" — https://www.besafe.be/sites/default/files/2022-07/bewakingsondernemingen.pdf (opened; 98 pages; pages stamped 15-01-2024).
- Lists: name, address, phone, KBO/BCE number, e-mail, trade name, licensed activities (static and mobile guarding, protection of persons, alarm centre activities, events, etc.). Public: yes. Format: PDF. Records: 151 (counted by KBO entries). Separate PDFs for alarm-system and camera-system firms and internal security services are in the same folder (seen in search, not opened). robots.txt: Drupal default (allows content).

### Associations
- ARXIA, Beroepsvereniging van de private veiligheidssector (CoESS full) — https://www.arxia.be/ ; member list (public, address, phone): https://www.arxia.be/leden (lists Securitas, G4S Secure Solutions, SERIS Security, Brink's Solutions Belgium, Loomis Belgium, among others) ; robots.txt: Drupal default.

### Size sources
- FOD annual report 2020 (Jaarrapport 2020): https://www.besafe.be/sites/default/files/2023-01/Jaarrapport%202020.pdf — 145 guarding companies, 19,724 guarding agents in guarding companies. No company ranking.

### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas (NV), Securitas Alert Services (alarm centre) | Securitas | https://www.securitas.be/ | FOD list; ARXIA |
| G4S Secure Solutions, G4S Secure Monitoring | Allied Universal | https://www.g4s.com/nl-be (bot check: not opened) | FOD list; ARXIA |
| SERIS Security | Seris | https://www.seris.be/nl | FOD list; ARXIA |
| Torann (trigion.be redirects here) | not checked | https://www.torann.be/nl | redirect only |

### Native words
- private security company: bewakingsonderneming / entreprise de gardiennage, private veiligheid / sécurité privée ; guarding: bewaking, statische bewaking, mobiele bewaking / gardiennage statique, gardiennage mobile ; alarm receiving centre / remote monitoring: bewakingscentrale, alarmcentrale / centrale de gardiennage, centrale d'alarme, télésurveillance ; drone: drone ; drone-in-a-box / docking station: dronestation, dockingstation / station d'accueil, drone-in-a-box.

### Notes
- Belgian mobile guarding and alarm-centre activities are separately licensed, so the PDF can be filtered to ICP firms (static + mobile + bewakingscentrale).
- ⚠ Drone use by guarding firms: search snippets (a sector training brochure, a 2019 VRT article) say the 2017 law lets security staff operate drones under conditions. Not opened; check the law text before relying on it.

## SE Sweden

### Licensing register
- Authority: Länsstyrelsen (21 county boards; the board where the firm's management sits decides). Example page: https://www.lansstyrelsen.se/stockholm/samhalle/tillstand-for-att-utova-verksamhet/bevakningsforetag.html
- Lists: no list of authorised security companies (auktoriserade bevakningsföretag) on the county pages (Stockholm page opened, no list or download); public without login: n/a; format: none; records: "Det finns i nuläget 284 auktoriserade bevakningsföretag och cirka 35 000 personer som godkänts" (stated, national supervision report 2018–2019: https://www.lansstyrelsen.se/download/18.68fbc90d193243b379e48106/1732526174073/L%C3%A4nsstyrelsernas%20nationella%20tillsyn%20av%20auktoriserade%20bevakningsf%C3%B6retag%20under%20perioden%202018%E2%80%932019.pdf); robots.txt: allows all apart from a few action/query paths (`/*.html.printable`, `?sv.state=` and similar).
### Associations
- Almega Säkerhetsföretagen (CoESS full member). Site: https://www.sakerhetsforetagen.se/ ; member list: https://www.sakerhetsforetagen.se/om-oss/vara-medlemmar/ (search screen. The data is embedded in the page as base64 + deflate JSON: 189 members, each with name and full org. no. On screen the org. no. shows as masked, "XXXX"). About page: "around 200 member companies with close to 30,000 employees". robots.txt: allows all apart from /wp/wp-admin/.
### Size sources
- Säkerhetsföretagen Årsrapport 2025: 24,000 employees in the security sector in 2024, of which ~16,800 in security services; SEK 34bn net turnover. Sector totals only, no company ranking. https://www.sakerhetsforetagen.se/app/uploads/sites/11/2025/08/Arsrapport-2025-Sakerhetsforetagen-1.pdf (it also names "drönarverksamhet" as a growth area).
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas Sverige AB (also Securitas AB, Securitas Intelligent Services AB) | Securitas | https://www.securitas.se/ | Säkerhetsföretagen member data (vara-medlemmar) |
| Avarn Security AB | Avarn | https://www.avarnsecurity.se/ | Säkerhetsföretagen member data |
| Addici Security AB | — | https://www.addici.se/ | Säkerhetsföretagen member data |
| Loomis Sverige AB (cash, not guarding) | Loomis | not checked | Säkerhetsföretagen member data |
| Sector Alarm AB / Verisure Sverige AB (alarm monitoring, mostly residential) | Sector Alarm / Verisure | not checked | Säkerhetsföretagen member data |
### Native words
- private security company: bevakningsföretag (auktoriserat bevakningsföretag), säkerhetsföretag
- guarding: bevakning, väktare, ordningsvakt
- alarm receiving centre / remote monitoring: larmcentral, fjärrbevakning / distansbevakning
- drone: drönare
- drone-in-a-box / docking station: drönarstation, dockningsstation, "drone-in-a-box"
### Notes
- G4S and Prosegur do not appear in the Säkerhetsföretagen member data.
- Search results say Avarn got a BVLOS drone permit for commercial guarding in Sweden. Not opened, so ⚠ not checked.
- The register has to be asked for from each county board as a public document (allmän handling); it is not published.

## NO Norway

### Licensing register
- Authority: Politiet (police districts; the district of the head office manages the firm). https://www.politiet.no/tjenester/vaktvirksomhet/godkjente-vaktselskap
- Lists: approved security companies (godkjente vaktselskap), with the police districts and the type of guarding each is approved for; public without login: yes; format: an HTML page per district linking one PDF approval letter per firm; records: 181 PDFs counted (Oslo 54, Øst 27, Sør-Øst 18, Vest 17, Trøndelag 12, Sør-Vest 11, Møre og Romsdal 10, Agder 9, Innlandet 9, Nordland 7, Troms 4, Finnmark 3; Svalbard listed); robots.txt: disallows /api/, /episerver/, /sok, search query strings and a few others. The list itself is not blocked.
### Associations
- NHO Service og Handel, branch association Sikkerhet og Beredskap (CoESS associated member). https://www.nhosh.no/bransjer/sikkerhet-og-beredskap/ ; member list: none public (https://www.nhosh.no/om-oss/vare-medlemmer/ shows no list); robots.txt: disallows /episerver/cms/ and /util/.
### Size sources
- NHO SH "Statistikk og trender sikkerhet 2018": member turnover by service type, no company ranking. https://www.nhosh.no/contentassets/0f127e6eef90488fb55cf3051ac17fd2/statistikk-og-trender_sikkerhet2018.pdf
- "Vekterbransjens samfunnsbidrag i Norge" (r2023_16): the URL https://arbeidsmandsforbundet.no/wp-content/uploads/2023/09/r2023_16-Vekterbransjens-samfunnsbidrag-i-Norge.pdf returned an HTML page, not the PDF. Not checked.
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas AS (also Securitas Technology AS, Securitas Transport Aviation Security, PSS Securitas AS) | Securitas | https://www.securitas.no/ | politiet.no approval list (oslo-pd/securitas-as.pdf etc.) |
| Avarn Security AS (also Avarn Security Aviation AS) | Avarn | https://www.avarnsecurity.no/ | politiet.no approval list (oslo-pd/avarn-security-as.pdf) |
| Nokas Verdihåndtering AS (cash) | Nokas | https://www.nokas.no/ | politiet.no approval list |
| Sector Alarm AS (alarm centre; several entities) | Sector Alarm | not checked | politiet.no approval list |
| Verisure AS (alarm, mostly residential) | Verisure | not checked | politiet.no approval list |
| Nasjonal Vaktservice AS, Gardia AS | — | not checked | politiet.no approval list |
### Native words
- private security company: vaktselskap, vaktforetak, vaktvirksomhet
- guarding: vakthold, vekter, vakttjenester
- alarm receiving centre / remote monitoring: vaktsentral (the term in police rules: https://www.politi.no/globalassets/tjenester-admin/vaktvirksomhet/krav-til-vaktsentral---kommunikasjonsutstyr---politiet.no.pdf, search result, not opened), alarmsentral, fjernovervåking
- drone: drone
- drone-in-a-box / docking station: "drone i boks", dronestasjon, dokkingstasjon
### Notes
- A G4S entity does not appear in the politiet.no approval file names.
- The approval PDFs can be fetched one by one; firm name, org. no. and districts are in each PDF.

## DK Denmark

### Licensing register
- Authority: Rigspolitiet (keeps the register of authorised security companies, autoriserede vagtvirksomheder). https://politi.dk/drift-af-virksomhed/vagtvirksomhed/autoriserede-vagtvirksomheder
- Lists: company name, address and phone; public without login: yes; format: one HTML page; records: ~428 (counted by "Tlf." entries); robots.txt: none (/robots.txt returns 404). Alarm centres need their own approval (form "ansøgning om godkendelse af kontrolcentral" on https://politi.dk/drift-af-virksomhed/vagtvirksomhed).
### Associations
- VSI, Vagt- og Sikkerhedsindustrien, in DI (Dansk Industri) (not in CoESS). https://www.danskindustri.dk/medlemsforeninger/vsi/om-vsi/ ; member list: https://www.danskindustri.dk/medlemsforeninger/vsi/om-vsi/medlemmer/ (name, address, website; ~41 entries); robots.txt: disallows /episerver, /DownloadDocument and search query strings.
- SikkerhedsBranchen (not in CoESS). https://www.sikkerhedsbranchen.dk/ ; member list: https://www.sikkerhedsbranchen.dk/medlemmer/ (name, addresses, contact person, certificates, service regions); robots.txt: allows all apart from a mailpoet path and one PDF.
### Size sources
- DI VSI Årsrapport 2024 (turnover, jobs and staff for the sector): https://www.danskindustri.dk/medlemsforeninger/vsi/nyheder-og-analyser/arsrapport/
- The SikkerhedsBranchen member page says G4S Denmark has "omkring 1.800 ansatte".
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas A/S | Securitas | https://www.securitas.dk/ | politi.dk register; VSI member list |
| G4S Security Services A/S (also G4S Specialised Security Services A/S) | G4S / Allied Universal ("G4S er en del af Allied Universal") | https://www.g4s.dk/ (listed; www.g4s.com/da-dk blocks curl with status 247) | politi.dk register; VSI and SikkerhedsBranchen member lists |
| ISS Security A/S | ISS | https://www.issworld.com/ | politi.dk register; VSI member list |
| Nokas Værdihåndtering A/S (cash) | Nokas | https://www.nokas.dk/ | politi.dk register; VSI member list |
| Loomis Danmark A/S (cash) | Loomis | not checked | politi.dk register; VSI member list |
| Verisure A/S, Sector Alarmsystemer ApS (alarm) | Verisure / Sector Alarm | not checked | politi.dk register |
### Native words
- private security company: vagtvirksomhed, vagtselskab, sikkerhedsfirma
- guarding: vagt, vagtydelser, fast vagt, alarmpatrulje
- alarm receiving centre / remote monitoring: kontrolcentral, alarmcentral, fjernovervågning
- drone: drone
- drone-in-a-box / docking station: dronedock, dockingstation, "drone-in-a-box"
### Notes
- The Avarn name does not appear in the Danish register.

## FI Finland

### Licensing register
- Authority: Poliisi (Poliisihallitus, Turvallisuusalan valvonta) issues one security industry business licence (turvallisuusalan elinkeinolupa). https://poliisi.fi/turvallisuusalan-elinkeinolupa (linked from SVLL)
- Lists: not checked. A list of licence holders ("luettelo turvallisuusalan elinkeinoluvan haltijoista") was on poliisi.fi in the past (per an Aalto publication found in search, not opened). Public without login: unknown; format: unknown; records: unknown; robots.txt: not readable, because poliisi.fi serves a Cloudflare managed challenge to curl and WebFetch (HTTP 403).
### Associations
- PALTA, Service Sector Employers (CoESS full member for Finland). https://www.palta.fi/ ; member federations: https://www.palta.fi/tietoa-paltasta/paltan-jasenliitot/ (lists SVLL); robots.txt: disallows /wp-admin/ only.
- Suomen Vartioliikkeitten Liitto (SVLL). https://svll.fi/ ; member list: https://svll.fi/jasenyritykset/ (~13 firms with links); robots.txt: empty response.
### Size sources
- SVLL: "Liiton jäsenet edustavat yli 90% yksityisen turvallisuusalan liikevaihdosta ja työntekijämäärästä" (stated) https://svll.fi/jasenyritykset/
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas Oy (also Securitas Technology Oy) | Securitas | https://www.securitas.fi/ | SVLL member list |
| Avarn Security Oy | Avarn | https://www.avarnsecurity.fi/ | SVLL member list |
| Palmia Oy | — (Helsinki-owned services firm) | https://www.palmia.fi/ | SVLL member list |
| Loomis Suomi Oy (cash) | Loomis | https://fi.loomis.com/fi-fi | SVLL member list |
| Verisure Oy (alarm) | Verisure | https://www.verisure.fi/ (linked) | SVLL member list |
| KMV-Turvapalvelut Oy, Etelävartiointi Oy, Certego | — | https://www.kmvoy.fi/ , https://etelavartiointi.fi/ , https://www.certego.fi/ (linked) | SVLL member list |
### Native words
- private security company: vartioimisliike, turvallisuusalan yritys (yksityinen turvallisuusala)
- guarding: vartiointi, vartija
- alarm receiving centre / remote monitoring: hälytyskeskus, etävalvonta, valvomo
- drone: drooni, lennokki, miehittämätön ilma-alus
- drone-in-a-box / docking station: droonitelakka, telakka, "drone-in-a-box"
### Notes
- The national register goes to manual sources (bot check).

## PL Poland

### Licensing register
- Authority: MSWiA (Ministry of the Interior and Administration), concession for protection of persons and property services (koncesja na usługi w zakresie ochrony osób i mienia), under the Act on the protection of persons and property (ustawa o ochronie osób i mienia, https://api.sejm.gov.pl/eli/acts/DU/1997/740/text.html, search result, not opened).
- Lists: no public list of concession holders found on gov.pl/web/mswia (tried paths /koncesje etc., which redirect to the gov.pl home); public without login: n/a; format: n/a; records: unknown; robots.txt (www.gov.pl): Allow: /.
### Associations
- Polska Izba Ochrony (PIO) (not in CoESS). https://www.piooim.pl/ ; member list: https://www.piooim.pl/firmy-czlonkowskie/ (search by name, voivodeship, city and service profile, including "monitorowanie sygnałów alarmowych" and "usługi robotyczne". Results load from the form; the default page shows no names). robots.txt: none (returns an HTML page).
### Size sources
- Rzeczpospolita "Lista 500" 2026 supplement: Seris Konsalnet Holding SA GK (Warszawa), position 345, PKD 8010, revenue PLN 1,290,932k, 16,248 employees (20th largest employer); Impel SA GK (Wrocław), position 142, revenue PLN 3,709,045k (multi-service). https://ebooki.rp.pl/wp-content/uploads/2026/05/Dodatek_lista-500-2026.pdf ; robots.txt: allows all.
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Seris Konsalnet Holding SA | Seris | https://seris.pl/ (konsalnet.pl redirects here) | Lista 500 2026 |
| Impel SA | Impel | https://impel.pl/ | Lista 500 2026 |
| Securitas Polska | Securitas | https://www.securitas.pl/ | own site (title "Securitas Polska") |
| Solid Security | Solid | https://solidsecurity.pl/ | own site only, size not verified |
### Native words
- private security company: agencja ochrony, firma ochrony / firma ochroniarska, SUFO (specjalistyczna uzbrojona formacja ochronna)
- guarding: ochrona fizyczna osób i mienia, pracownik ochrony
- alarm receiving centre / remote monitoring: stacja monitorowania alarmów, centrum monitorowania, monitorowanie sygnałów alarmowych
- drone: dron, bezzałogowy statek powietrzny (BSP)
- drone-in-a-box / docking station: stacja dokująca, dron w stacji dokującej, "drone-in-a-box"
### Notes
- The register goes to manual sources: an access-to-public-information request (wniosek o udostępnienie informacji publicznej) to MSWiA for the list of concession holders.
- No G4S Poland website checked (g4s.pl did not resolve).

## PT Portugal

### Licensing register
- Authority: PSP (Polícia de Segurança Pública), Departamento de Segurança Privada, Lei 34/2013. — https://www.psp.pt/depsegurancaprivada (linked, psp.pt did not answer our client)
- List: https://sigesponline.psp.pt/pages/listagens/empresas_alvara/detalhe.xhtml — search by alvará type, plus "Listagens de Empresas em PDF" (all alvarás, or A, B, C, D). The PDF "Lista de Empresas de Segurança" downloads through a form post (no login).
- Lists: company, NIPC (tax id), alvará number and type, law, issue date; the search detail adds address, phone, e-mail. Public: yes. Format: HTML search + PDF. Records: 76 companies (counted in the PDF, 19 Nov 2026). Separate lists for self-protection (autoproteção) licences, training bodies and prior registration. robots.txt: request rejected by the site's firewall (none readable).

### Associations
- AES, Associação de Empresas de Segurança (CoESS full) — https://www.aes-empresasdeseguranca.com/ ; members https://www.aes-empresasdeseguranca.com/associadas (robots.txt: allows all except /admin/) (Prosegur - Companhia de Segurança; Securitas - Serviços e Tecnologia de Segurança; Securitas Transport Aviation Security; Strong Charon; Trablisa ESEGUR; Loomis Portugal; Prosegur Logística e Tratamento de Valores)

### Size sources
- None free found. The government's annual private security report (Relatório Anual de Segurança Privada) gives sector totals (2020 report: 83 companies, 127 alvarás, per search summary): https://portugal.gov.pt/gc22/comunicacao/noticias/relatorio-anual-de-seguranca-privada-de-2020-aprovado-por-unanimidade (not opened).

### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas - Serviços e Tecnologia de Segurança S.A. | Securitas | https://www.securitas.pt/ | PSP PDF (alvará 22C); AES |
| Prosegur - Companhia de Segurança, Lda | Prosegur | https://www.prosegur.pt/ | PSP PDF (24C); AES |
| Strong Charon, Soluções de Segurança S.A. | Strong Charon | https://strongcharon.pt/ (title: "A maior empresa nacional de soluções de segurança") | PSP PDF (41B); AES |
| Prestibel - Empresa de Segurança S.A. | Prestibel | https://www.prestibel.pt/pt/ | PSP PDF (1C) |
| 2045 - Empresa de Segurança S.A. | 2045 | https://2045.pt/ | PSP PDF (16A/B/C) |
| Trablisa ESEGUR - Serviços de Segurança S.A. | Trablisa | not checked | PSP PDF (37B); AES |

### Native words
- private security company: empresa de segurança privada ; guarding: vigilância, segurança privada, vigilante, rondas ; alarm receiving centre / remote monitoring: central de receção e monitorização de alarmes (CRA), central de monitorização, videovigilância remota ; drone: drone, UAS, aeronave não tripulada ; drone-in-a-box / docking station: estação de acoplamento, base de carregamento, doca, "drone-in-a-box".

### Notes
- Small, complete universe: 76 companies. Which services each alvará type (A–D) covers is set in Lei 34/2013 (not checked here); check before filtering.

## IE Ireland

### Licensing register
- Authority: Private Security Authority (PSA). gov.ie service page: https://www.gov.ie/en/department-of-justice-home-affairs-and-migration/services/register-of-licence-holders-at-the-private-security-authority/ ("two registers ... one for contractors and one for employees ... can be searched by a number of criteria").
- Lists: not checked. https://psa.gov.ie/ serves a JavaScript bot check (F5 TSPD) to curl; www.psa.gov.ie fails the TLS certificate check (curl exit 60, and WebFetch says "unable to verify the first certificate"). Public without login: yes per gov.ie; format: search form (per gov.ie); records: unknown; robots.txt: psa.gov.ie/robots.txt returns 404.
### Associations
- Irish Security Industry Association (ISIA) (not in CoESS). https://isia.ie/ ; member lists by division: Guarding https://isia.ie/divisions-guarding-services/ (21 members), Monitoring (alarm receiving centres) https://isia.ie/divisions-monitoring/ (6 members), others on https://isia.ie/member-divisions/ ; robots.txt: blocks only WooCommerce paths.
### Size sources
- none found
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas Ireland | Securitas | https://www.securitas.ie/ | own site, including drone page https://www.securitas.ie/products-and-services/electronic-security/drone-solutions/ |
| G4S Secure Solutions (Ire) Ltd; G4S Monitoring Ireland | G4S / Allied Universal | not checked | ISIA guarding and monitoring division lists |
| Bidvest Noonan | Bidvest | https://bidvestnoonan.com/ | ISIA guarding division list |
| Mitie (Ireland) | Mitie | https://mitie.ie/ | ISIA guarding division list |
| OCS One Complete Solution | OCS | https://ocs.com/uk/ireland-facilities-management/ | ISIA guarding division list |
### Native words
- English: private security company / security contractor (PSA), guarding (static guarding, mobile patrol), alarm receiving centre / monitoring centre (ARC), remote video monitoring, drone, drone-in-a-box, docking station. Irish-language terms are not used in industry pages.
### Notes
- **Securitas Ireland markets "Drone-in-a-box technology ... scheduled drone patrols with physical response"** on its own site (opened). This is a direct ICP signal.
- The PSA register goes to manual sources (bot check and certificate error).

## AT Austria

### Licensing register
- Authority: the trade authorities (Bezirksverwaltungsbehörde); register GISA (Gewerbeinformationssystem Austria). Search: https://www.gisa.gv.at/abfrage (redirects to a form page; wildcard search; by Bundesland / district). Legal basis per the WKO Carinthia PDF: "Gewerbeordnung 1994 (§§ 129 und 130 GewO) ... 'Bewachungsgewerbe'" and the "Betrieb von Notrufzentralen" is within its scope (§ 129 Abs 4). https://wko.at/ktn/gewerbe-handwerk/gewerbliche-dienstleister/allgemeine-informationen-zum-sicherheitsgewerbe-in-oesterrei.pdf
- Lists: trade licence holders (name, trade, location) via the search; public without login: yes (form loads with no login); format: JavaScript search form, not a list; records: unknown; robots.txt: none (404).
### Associations
- VSÖ, Verband der Sicherheitsunternehmen Österreichs (CoESS full member). https://www.vsoe.at/ returns HTTP 403 to curl and WebFetch. Member list: not checked; robots.txt: not readable (403).
- WKO Fachverband der gewerblichen Dienstleister, Berufsgruppe Bewachungsgewerbe (signs the collective agreement for guards, Wachorgane). Upper Austria page found in search: https://www.wko.at/ooe/gewerbe-handwerk/gewerbliche-dienstleister/bewachungsgewerbe-ooe (not opened); no public member list found; robots.txt (wko.at): allows all apart from a few sitemap/auth paths.
### Size sources
- none found
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas (Austria) | Securitas | https://www.securitas.at/ | own site |
| ÖWD | — | https://www.owd.at/ (www.oewd.at redirects here) | own site |
| Loomis Austria (cash) | Loomis | https://at.loomis.com/de-at/ | own site |
| G4S Austria | G4S / Allied Universal | not checked (www.g4s.com/de-at blocks curl) | — |
### Native words
- private security company: Sicherheitsunternehmen, Bewachungsunternehmen, Sicherheitsdienst (Bewachungsgewerbe)
- guarding: Bewachung, Objektschutz, Revierdienst / Revierstreifen
- alarm receiving centre / remote monitoring: Notrufzentrale, Alarmempfangszentrale, Fernüberwachung / Videofernüberwachung
- drone: Drohne
- drone-in-a-box / docking station: Drohnenstation, Dockingstation, "Drone-in-a-Box"
### Notes
- GISA rows can be pulled per Bundesland with the trade "Bewachungsgewerbe" in a browser; the form is JavaScript-only, so curl gets no rows.

## CH Switzerland

### Licensing register
- Authority: the cantons. In French-speaking Switzerland, the Concordat of 18 Oct 1996 on security companies (Concordat sur les entreprises de sécurité) applies (FR, VD, VS, NE, GE, JU per search; Concordat text not opened). Vaud list: https://www.vd.ch/fileadmin/user_upload/themes/securite/police/Entreprises_de_s%C3%A9curit%C3%A9_Documents/20260819_-_liste-entreprises-aou%CC%82t2026.pdf
- Lists (Vaud): company, address, phone, person responsible; public without login: yes; format: PDF, 4 pages, "Etat au 19 août 2026"; records: ~65 (counted by legal-form suffix); robots.txt (vd.ch): Allow / (disallows config/private paths).
- Geneva and the other concordat cantons, and German-speaking cantons: not checked.
### Associations
- VSSU / ASSC, Verband Schweizerischer Sicherheitsdienstleistungs-Unternehmen (CoESS full member). https://vssu.org/ ; member list: https://vssu.org/mitglied-werden/mitgliederliste/ (iframe https://forms.vssu.org/mitglieder_aktiv.aspx?lang=de, HTML table: name, address, phone, year joined, email, website; 86 active members counted); associated members: https://vssu.org/mitglied-werden/mitgliederliste-assoziierte-mitglieder/ (not opened); robots.txt: disallows /wp-admin/, **crawl-delay: 10**.
### Size sources
- none found
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas AG (Zollikofen) | Securitas | https://www.securitas.ch/ | VSSU member list |
| Protectas SA (Lausanne; also Protectas Aviation Security AG) | Securitas group (⚠ ownership not checked) | https://www.protectas.com/ | VSSU member list |
| Certas AG (alarm management) | — (⚠ ownership not checked) | https://www.certas.ch/ | VSSU member list; Vaud list (CERTAS SA) |
| Broncos Security AG | — | https://www.broncos-security.ch/ | VSSU member list |
| Prosegur SA (Lugano) | Prosegur | https://www.prosegur.ch/ | VSSU member list |
| Loomis Schweiz AG, Brink's Schweiz AG (cash) | Loomis / Brink's | not checked | VSSU member list |
### Native words
- private security company: DE Sicherheitsdienst / Sicherheitsunternehmen; FR entreprise de sécurité (privée); IT impresa / agenzia di sicurezza privata
- guarding: DE Bewachung, Objektschutz; FR surveillance, gardiennage; IT sorveglianza, vigilanza
- alarm receiving centre / remote monitoring: DE Alarmzentrale, Notrufzentrale, Zentralendienst (VSSU term), Fernüberwachung; FR centrale d'alarme, télésurveillance; IT centrale operativa, telesorveglianza
- drone: Drohne / drone / drone
- drone-in-a-box / docking station: Drohnenstation / Dockingstation; station d'accueil / station de recharge; stazione di ricarica / docking station; "drone-in-a-box"
### Notes
- To cover Switzerland, collect one list per canton; only Vaud was opened.

## AD Andorra
- Law: Llei 8/2022, del 31 de març, de seguretat privada: https://www.consellgeneral.ad/fitxers/documents/lleis-2022/llei-8-2022-del-31-de-marc-de-seguretat-privada (opened). Art. 7 creates the Registre de seguretat privada, which enters all security companies, guards and detectives automatically and sits with the Interior ministry. Art. 8 requires prior authorisation from the Interior ministry. The law does not mention drones. robots.txt: disallows */@@search only.
- Words: empresa de seguretat privada ; vigilància ; vigilant privat.

## AL Albania
- The government consultation PDF https://www.konsultimipublik.gov.al/documents/RENJK_527_Relacion-SHPSF-17.10.2022.pdf returned 212 bytes to curl and an empty page to WebFetch, so it was not read. Press (balkanweb.com, search snippet): State Police withdrew the licences of "Myrto Security 1.3A" and "Major Security".
- Words: shoqëri private e sigurisë fizike (SHPSF) ; roje sigurie ; dron.

## BA Bosnia and Herzegovina
- From search snippets only (FBiH law on agencies and internal services for protection of persons and property; Brčko law on paragraf.ba). The cantonal law PDF on propisi.ks.gov.ba would not connect.
- Words: agencija za zaštitu ljudi i imovine ; fizička zaštita ; tehnička zaštita ; dron.

## BG Bulgaria

### Licensing register
- Authority: the Director of ГДНП (Main Directorate National Police) at МВР, under ЗЧОД (innovires.com blog, search snippet).
- Lists: not checked. https://www.mvr.bg/gdnp/ returned a Cloudflare "Just a moment..." page (403) ; robots.txt: 403.
### Associations
- NAFTSO – Национална асоциация на фирми за търговска сигурност и охрана (CoESS full): https://naftso.org/ ; member list: https://naftso.org/членове (opened). It is an HTML table of about 42 rows, each with the company's licence numbers (e.g. 3С СОТ Бургас, № 561/2005), address and website. Members include VIP Security (vipsecurity.bg), Bodu SOD (bodusod.bg), Group 7 (group7-bg.com), Kremak, Strong-S, Petromax Security and Certus. G4S, Securitas and SOT 161 are not on it. robots.txt: disallows /wp-admin/ only.
### Size sources
- None found.
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| G4S (BG) | G4S | g4s.bg redirects to connect.g4s.com | redirect only |
| VIP Security | national | http://www.vipsecurity.bg (not opened) | naftso.org/членове |
### Native words
- private security company: охранителна фирма, частна охранителна дейност ; guarding: охрана, физическа охрана ; alarm receiving centre / remote monitoring: СОД (сигнално-охранителна дейност), мониторингов център (search term) ; drone: дрон ; drone-in-a-box: док станция (search term only).


## CY Cyprus

### Licensing register
- Authority: Cyprus Police (Private Security Services Law 2007). Legal500 article: https://www.legal500.com/intelligence/cyprus/government-public-sector/the-establishment-of-an-agency-offering-general-or-special-security-services (opened). It says security services are "a regulated activity that can only be carried on by persons licensed … by the Cyprus Police" and that guarding firms need a 24/7 head office.
- Lists: none found.
### Associations
- None found.
### Size sources
- Tala News, 25.12.2020, citing Phileleftheros and the police spokesperson: https://talanews.blogspot.com/2020/12/private-security-guard-numbers.html (opened). About 200 licensed companies; 2,413 of 3,600 registered guards are employed by them.
### Known large firms (ICP)
- Not checked.
### Native words
- private security company: εταιρεία ιδιωτικής ασφάλειας ; guarding: φύλαξη ; alarm receiving centre: κέντρο λήψης σημάτων (search term) ; drone: drone ; drone-in-a-box: not seen.
### Notes
- The Department of Merchant Shipping keeps a list of approved private ship security contractors (search snippet). It is maritime and not ICP.


## CZ Czechia

### Licensing register
- Authority: the trade licensing offices (živnostenský úřad), under zákon 455/1991 Sb. The trades are "Ostraha majetku a osob" and "Poskytování technických služeb k ochraně majetku a osob". RŽP portal: https://rzp.gov.cz/portal/cs/ (opened; it is a JavaScript application).
- Lists: every trade licence holder, searchable by trade (obor) ; public without login: yes ; format: JavaScript search app, no bulk file found ; records: not stated (an e15 search snippet says ">6,000 commercial security subjects"; not opened) ; robots.txt: none (404).
### Associations
- Komora podniků komerční bezpečnosti ČR (KPKB, not a CoESS member). Profile at https://www.estav.cz/kpkb (opened). Its own site, kpkbcr.cz, timed out to curl and refused the WebFetch connection, so it was not checked. Member list: none found.
### Size sources
- Ekonomický deník, from the Securitas ČR annual report: https://ekonomickydenik.cz/2-miliardy-bezpecnostni-agentura-securitas-rekord/ (opened). Securitas ČR had 2.021 bn CZK turnover in 2025 and 1,582 average staff, and the article calls it "největšího poskytovatele služeb ostrahy".
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| SECURITAS ČR | Securitas AB | https://www.securitas.cz/ | securitas.cz; ekonomickydenik.cz |
| G4S (CZ) | G4S / Allied Universal | not checked (g4s.com/cs-cz blocked) | — |
### Native words
- private security company: bezpečnostní agentura, soukromá bezpečnostní služba (SBS) ; guarding: ostraha, fyzická ostraha ; alarm receiving centre / remote monitoring: PCO (pult centralizované ochrany), dohledové centrum, kamerový videodohled ; drone: dron ; drone-in-a-box / docking station: dokovací stanice (not seen on a page; search term only).
### Notes
- The securitas.cz terms come from the opened page. A government RIA on a separate private-security law exists (vlada.gov.cz, search snippet only).


## EE Estonia

### Licensing register
- Authority: TTJA, via the Majandustegevuse register (Turvategevuse seadus). Search page "Turvaettevõtetele väljastatud tegevusload": https://mtr.ttja.ee/taotluse_tulemus/eriotsing/turvateenus?_reset=1&m=149 (opened).
- Lists: licence holders, with optional fields for address, contacts, activity type and places of activity; 20 to 250 rows per page ; public without login: yes ; format: HTML search ; records: not stated ; robots.txt: "Disallow: /".
### Associations
- Eesti Turvaettevõtete Liit (ETEL, CoESS full): https://www.etel.ee/ ; member list: https://www.etel.ee/liidust/liikmed (opened). Only 5 names appear in the server HTML (Firetek, Hedengren Eesti, Merko Ehitus Eesti, Tondi Tulekaitse, Puutumatu); the full list loads by script. robots.txt: disallows /files/, /photos/ and /admin/.
### Size sources
- Via Baltica (citing ERR), 27.7.2023: https://viabaltica.fi/estonia-security-firms-report-rise-in-turnover-profit-in-2022/ (opened). G4S Eesti had EUR 59.5 mn turnover and 1,880 staff in 2022. Viking Security (TKM Grupp) had EUR 15.2 mn and 493 staff. Forus Security (former USS) had EUR 31 mn.
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| G4S Eesti AS | G4S | g4s.ee does not resolve | viabaltica.fi |
| Forus Security | Forus | https://forus.ee/ (group site) | viabaltica.fi; forus.ee |
| Viking Security AS | Tallinna Kaubamaja Grupp | https://vikingsecurity.ee/ | viabaltica.fi; vikingsecurity.ee |
### Native words
- private security company: turvaettevõte ; guarding: turvateenus, mehitatud valve ; alarm receiving centre / remote monitoring: tehniline valve, valvekeskus (search term) ; drone: droon ; drone-in-a-box: not seen.


## GR Greece

### Licensing register
- Authority: Hellenic Police (Directorate of Public Security; the decision is made at HQ), under Law 2518/1997. The licence lasts 5 years. https://en.mitos.gov.gr/index.php/ΔΔ:Operating_Licence_for_a_Private_Security_Service_Company (opened).
- Lists: none ; public without login: n/a ; format: n/a ; records: n/a ; robots.txt (en.mitos.gov.gr): none.
### Associations
- None found in a Greek-language search. Greece has no CoESS member.
### Size sources
- None official. Infobel ranks ESA Security Solutions, a G4S Greek entity, ICTS Ellas, Brink's Hermes and Mega Guard (search snippet only; not opened).
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| ESA Security Solutions S.A. | CORDIA Group | https://esasecurity.gr/ | esasecurity.gr (calls itself "Η μεγαλύτερη Εταιρεία Παροχής Ολοκληρωμένων Λύσεων Ασφαλείας") |
| ICTS Hellas S.A. | ICTS | https://www.icts.gr/ | icts.gr (Remote Monitoring, Site Security, port security) |
### Native words
- private security company: ιδιωτική επιχείρηση παροχής υπηρεσιών ασφαλείας (security) ; guarding: φύλαξη ; alarm receiving centre / remote monitoring: κέντρο λήψης σημάτων (search term only), Remote Monitoring (used in English on icts.gr) ; drone: drone, μη επανδρωμένο αεροσκάφος ; drone-in-a-box: not seen.
### Notes
- esasecurity.gr has a news item: "ESA Security Solutions & ALTUS LSA – Στρατηγική Συνεργασία που Αναδιαμορφώνει την Ασφάλεια μέσω Τεχνολογίας Drones". This is a direct lead for the drone research.
- robots.txt: esasecurity.gr disallows /wp-admin/ only; icts.gr allows /.


## HR Croatia

### Licensing register
- Authority: MUP RH (Zakon o privatnoj zaštiti). HCZ offers "Popis licenciranih pravnih osoba i obrta … prema bazi MUP-a RH" as a request form: https://hcz.hr/popis-ovlastenih/ (opened). A mup.gov.hr probe returned 404.
- Lists: legal entities and sole traders licensed for private protection ; public without login: no (form asks for name, company, OIB, address, e-mail and mobile) ; format: sent on request ; robots.txt (hcz.hr): disallows /nova/wp-admin/ only.
### Associations
- Hrvatski ceh zaštitara (HCZ, "Strukovna zaštitarska komora"; CoESS full as CSA): https://hcz.hr/ ; member list: https://hcz.hr/clanice/ (opened; filters for tjelesna zaštita, tehnička zaštita, projektiranje, bankarsko-novčarska; paginated). Members include Securitas Hrvatska d.o.o., KLEMM SIGURNOST d.o.o., SIGURNOST d.o.o., Lynx Security d.o.o. and Fina gotovinski servisi d.o.o.
### Size sources
- "Analiza djelatnosti privatne zaštite 2026": https://hcz.hr/analiza-privatne-zastite-2026-preuzimanje/ (opened; the download needs a name and e-mail).
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas Hrvatska d.o.o. | Securitas AB | https://www.securitas.com.hr/ | hcz.hr/clanice; securitas.com.hr |
| KLEMM SIGURNOST d.o.o. | national | not checked | hcz.hr/clanice |
### Native words
- private security company: zaštitarska tvrtka, privatna zaštita ; guarding: tjelesna zaštita ; alarm receiving centre / remote monitoring: dojavni centar, centar za nadzor (search terms) ; drone: dron ; drone-in-a-box: dok stanica (search term only).


## HU Hungary

### Licensing register
- Authority: the police license firms (Szvmt., 2005. évi CXXXIII.). The professional chamber SZVMSZK publishes "Vállalkozások névjegyzéke": https://szakmaikamara.hu/vallalkozasok-nevjegyzeke/ (opened).
- Lists: name, ID (e.g. 0101/T/25442), county, website, phone, e-mail, activities (e.g. távfelügyelet), address ; public without login: yes ; format: HTML table ; records: 168 rows ; robots.txt: disallows /wp-admin/ and /imunify-bot-check (the site has an Imunify bot check, which did not trigger).
### Associations
- SZVMSZK – Személy-, Vagyonvédelmi és Magánnyomozói Szakmai Kamara (not a CoESS member): https://szakmaikamara.hu/ ; its member businesses are the register above.
### Size sources
- Létszámstatisztika (monthly headcount of registered guards, PDF): https://szakmaikamara.hu/letszamstatisztika/ (opened). The latest file is Letszamstatisztika_2026-11-02.pdf.
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| SECURITAS Biztonsági Szolgáltatások Magyarország Kft. | Securitas AB | https://www.securitas.hu/ | SZVMSZK register; securitas.hu |
| CRITERION Biztonsági Szolgáltatások Zrt. (+ CRITERION Biztonságtechnikai Zrt.) | G4S (the register gives g4s.hu as its website) | g4s.hu (not opened) | SZVMSZK register |
| VALTON-SEC Zrt. | national | valton.hu (not opened) | SZVMSZK register |
| CIVIL BIZTONSÁGI SZOLGÁLAT Zrt. (+ Civil Rendszertechnika és Távfelügyelet Kft.) | national | civil.hu (not opened) | SZVMSZK register |
### Native words
- private security company: vagyonvédelmi vállalkozás ; guarding: őrzés, őrző-védő ; alarm receiving centre / remote monitoring: távfelügyelet, diszpécserközpont ; drone: drón ; drone-in-a-box: dokkolóállomás (search term only).


## IS Iceland

### Licensing register
- Authority: Ríkislögreglustjóri (National Commissioner of Police), under lög um öryggisþjónustu nr. 58/1997. https://island.is/en/licence-for-professional-security-services (opened). It lists patrol or camera monitoring, transfer of valuables, receiving fire, water-leak and intrusion alarm calls, and bodyguards.
- Lists: https://island.is/en/licence-for-professional-security-services/list-of-licensees (opened; the list is drawn by script and is not in the fetched HTML) ; robots.txt: none (404).
### Associations
- None found.
### Size sources
- Samkeppniseftirlitið decision 34/2006 puts Securitas at about 60% share (search snippet only).
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas hf. | Icelandic (not Securitas AB) | https://www.securitas.is/ | securitas.is |
| Öryggismiðstöð Íslands hf. | Icelandic | https://www.oryggi.is/ | oryggi.is (runs a 24/7 stjórnstöð with video and alarm monitoring) |
### Native words
- private security company: öryggisfyrirtæki ; guarding: öryggisgæsla, vaktferðir ; alarm receiving centre / remote monitoring: stjórnstöð, myndvöktun frá stjórnstöð, vöktun öryggiskerfa ; drone: dróni ; drone-in-a-box: not seen.


## LI Liechtenstein
- Connecting an alarm system to the police centre needs Landespolizei approval: https://www.landespolizei.li/informationen/gefahrenmeldeanlagen (opened; "Die Aufschaltung bedarf einer Bewilligung der Landespolizei").
- securitas.li redirects to https://www.securitas.ch/ (Swiss Securitas AG). Securitas (Liechtenstein) AG appears in hithorizons (search snippet only).

## LT Lithuania

### Licensing register
- Authority: Policijos departamentas, under the Asmens ir turto saugos įstatymas (IX-2327).
- Lists: Statistics Lithuania publishes "Open data on activities licensed by the Lithuanian Police" (monthly), pointing to licencijavimas.lt: https://duomenys.stat.gov.lt/en/?p=17272. It returned 403 to both WebFetch and curl. https://www.licencijavimas.lt/ shows a Cloudflare "Just a moment" page; data.gov.lt returned "URL blocked". Not checked.
### Associations
- None found.
### Size sources
- None found.
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| G4S Lietuva UAB | G4S | g4s.lt redirects to g4s.com/lt-lt (blocked) | 1551.lt (search snippet only) |
| Baltijos saugos grupė UAB | national | not checked | 1551.lt (search snippet only) |
### Native words
- private security company: saugos įmonė, apsaugos įmonė ; guarding: fizinė apsauga ; alarm receiving centre / remote monitoring: stebėjimo centras, pultas (search terms) ; drone: dronas ; drone-in-a-box: dronų stotelė (search term only).


## LU Luxembourg

### Licensing register
- Authority: Ministère de la Justice, Service armes et gardiennage (loi du 12 novembre 2002; RGD du 22 août 2003). Guichet page: https://guichet.public.lu/en/entreprises/sectoriel/inscriptions-agrements-specifiques/agrement-gardiennage.html (opened).
- File: "TABLEAU DES ENTREPRISES DE GARDIENNAGE agréées…", dated 13 octobre 2026: https://mj.gouvernement.lu/dam-assets/services-aux-citoyens/gardiennage/tableau-des-entreprises-de-gardiennage.pdf (downloaded, 5 pages).
- Lists: grouped by activity: 1 Surveillance de biens mobiliers et immobiliers; 2 Gestion de centre d'alarmes; 4 Protection de personnes; 5 Transport de fonds ou de valeurs exclusivement internationaux. Columns: dénomination et adresse, date of the agrément ; public: yes ; format: PDF ; records: about 20 distinct firms ; robots.txt (mj.gouvernement.lu): blocks named SEO bots only.
- Reform bill n° 8031 (text voted 2026-07-08 per chd.lu; search snippet only).
### Associations
- FEDIL Security Services (CoESS full): http://www.fedil.lu. The fedil.lu navigation has a "Member Directory" (not opened); the sector page probe returned 404.
### Size sources
- The register above.
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| SECURITAS LUXEMBOURG S.A. | Securitas AB | https://www.securitas.lu/ | MJ register; securitas.lu |
| G4S SECURITY SOLUTIONS s.à r.l. / G4S SECURE SOLUTIONS s.à r.l. | G4S | not checked | MJ register |
| BRINK'S SECURITY LUXEMBOURG S.A. | Brink's | not checked | MJ register |
| DUSSMANN SECURITY s.à r.l. | Dussmann | not checked | MJ register |
### Native words
- private security company: entreprise de gardiennage / Bewachungsunternehmen ; guarding: gardiennage, surveillance ; alarm receiving centre / remote monitoring: centre d'alarmes, télésurveillance ; drone: drone ; drone-in-a-box: station d'accueil (search term).


## LV Latvia

### Licensing register
- Authority: Valsts policija, under the Apsardzes darbības likums and MK noteikumi Nr. 369 (21.06.2022) "par apsardzes darbības reģistru … un prasībām apsardzes vadības centram": https://m.likumi.lv/ta/id/364210 (opened; amendment text).
- Lists: the police licence page https://www.vp.gov.lv/lv/valsts-policijas-licencu-sertifikatu-saraksts (opened via WebFetch) has DOCX lists for detective agencies, weapons and explosives, updated 06.11.2026. It has no list of security companies. robots.txt (vp.gov.lv): allows core assets; no blocking lines seen.
### Associations
- None found.
### Size sources
- None found.
### Known large firms (ICP)
- Not checked.
### Native words
- private security company: apsardzes komersants ; guarding: apsardze, apsardzes pakalpojumi ; alarm receiving centre / remote monitoring: apsardzes vadības centrs ; drone: drons ; drone-in-a-box: not seen.


## MC Monaco
- Act no. 1.264 of 23 Dec 2002 and Ordinance no. 15.699 of 26 Feb 2003. monentreprise.gouv.mc approval page (opened via WebFetch; curl got 403 "Request Rejected"). The page mentions no public list.

## MD Moldova
- The PDF https://www.politia.md/sites/default/files/autorizatia_pentru_activitatea_particulara_de_paza_0.pdf was not opened: curl got "connection reset" and WebFetch got ECONNRESET.
- Words: activitate particulară de pază ; pază ; dronă.

## ME Montenegro
- Law text: https://caa.me/sites/default/files/zakon_o_zastiti_lica_i_imovine.pdf (opened). The ministry decides within 90 days, "Odobrenje se izdaje na vrijeme od sedam godina", and firms must be in the Centralni registar privrednih subjekata. The law does not mention drones. robots.txt (caa.me): Crawl-delay 10.
- Words: zaštita lica i imovine ; fizička zaštita ; tehnička zaštita ; dron.

## MK North Macedonia
- Комора на Република Северна Македонија за приватно обезбедување: https://obezbeduvanje.org.mk/ (opened). Its public powers cover training, the professional exam, the security licence, ID cards and shooting tests.
- List "Агенции за обезбедување": https://obezbeduvanje.org.mk/agencii-za-obezbeduvanje/ (opened). About 36 entries with address, phone, e-mail and website, including MDN Обезбедување (mdn.com.mk), Securitas-m (securitas-m.com, Tetovo; a local company name), Video Alarm (videoalarm.com.mk) and Алајанс Секјурити. G4S is not on the list. robots.txt: disallows /wp-admin/ only.
- Words: приватно обезбедување ; физичко обезбедување ; техничко обезбедување ; дрон.

## MT Malta

### Licensing register
- Authority: Commissioner of Police (Private Guards and Community Officers Act, Cap. 389). pulizija.gov.mt and the gov.mt gazette show Cloudflare pages (403). The Gazette publishes applicant notices (search snippet).
### Associations
- MPSA – Malta Private Security Association (CoESS full). Intro PDF: https://coess.org/documents/mpsa-introduction.pdf (opened). Founded in 2024 with 7 founding members; no names listed.
### Size sources
- The same PDF gives 38 licensed private guard agencies, about 6,000 private guards (5,500 +/-), and sector revenue "just under €100,000,000 per annum (2023 - National Statistics Office)".
### Known large firms (ICP)
- G4S Security Services (Malta) and Security Services Malta (MaltaToday, search snippet only; that page shows a Cloudflare check).
### Native words
- private security company: private guard agency (PGA) ; guarding: private guards ; alarm receiving centre: CCTV & alarm monitoring ; drone: drone.


## RO Romania

### Licensing register
- Authority: Inspectoratul General al Poliției Române (IGPR), with a prior opinion from SRI, under Legea 333/2003. The Direcția de Ordine Publică supervises.
- Lists: not checked. politiaromana.ro gave "Could not resolve host" to curl and ENOTFOUND to WebFetch ; robots.txt: not checked.
### Associations
- ARIS – Asociația Română a Industriei de Securitate (RSIA, CoESS full): https://www.arisonline.ro/ ; member list: https://www.arisonline.ro/membri/ (opened). It lists 18 numbered members, including SC Global Security Sistem SA (founding member), Civitas PSG, Guard One, ALD Security Management, Guardo AM Security, CGPB Securitate and Morar Pază și Protecție. robots.txt: "User-agent: *" with no disallow lines.
### Size sources
- termene.ro company profiles (search snippets only). Securitas Services Romania SRL had 154.96 M RON turnover and 1,674 staff in 2025. There are 1,715 active firms under CAEN 8001.
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas Services Romania SRL | Securitas AB | not found (securitas.ro does not resolve) | termene.ro (search snippet only) |
| Global Security Sistem SA | national | not checked | arisonline.ro/membri |
### Native words
- private security company: societate specializată de pază și protecție ; guarding: pază, pază și protecție ; alarm receiving centre / remote monitoring: dispecerat de monitorizare (search term, not seen on a page) ; drone: dronă ; drone-in-a-box: stație de andocare (search term only).


## RS Serbia

### Licensing register
- Authority: MUP Srbije (Zakon o privatnom obezbeđenju, 2013). Documents page: https://www.mup.gov.rs/wps/portal/sr/gradjani/dokumenta/privatno%20obezbedjenje (opened; no company list). robots.txt: no answer.
### Associations
- CoESS associated member "NCPSC": no website found. PKS (Privredna komora Srbije) has an "Udruženje za privatno obezbeđenje" (search snippet only; not opened).
### Size sources
- Novosti: https://www.novosti.rs/drustvo/vesti/1022400/cuvari-ponovo-proveri-ove-sledece-godine-isticu-prve-dozvole-rad-pripadnika-privatnog-obezbedjenja (opened). It says "U evidenciji MUP upisano je 1.720 pravnih lica koja se bave privatnim obezbeđenjem" (undated).
### Known large firms (ICP)
- Not checked.
### Native words
- private security company: agencija za privatno obezbeđenje ; guarding: fizičko obezbeđenje ; alarm receiving centre / remote monitoring: tehnička zaštita, dojavni centar (search term) ; drone: dron ; drone-in-a-box: not seen.


## SI Slovenia

### Licensing register
- Authority: MNZJU, Direktorat za policijo in druge varnostne naloge, Sektor za zasebno varstvo in občinska redarstva (ZZasV-1): https://www.gov.si/drzavni-organi/ministrstva/ministrstvo-za-notranje-zadeve-in-javno-upravo/o-ministrstvu/direktorat-za-policijo-in-druge-varnostne-naloge/sektor-za-zasebno-varstvo-in-obcinska-redarstva/ (opened).
- File: https://www.gov.si/assets/ministrstva/MNZJU/Dokumenti/DPDVN/Zasebno-varovanje/2025/Seznam-imetnikov-licenc_19-11-2026.xlsx (downloaded).
- Lists: company name plus one column per licence type (VAROVANJE LJUDI IN PREMOŽENJA, VAROVANJE OSEB, VAROVANJE JAVNIH ZBIRANJ, PREVOZ IN VAROVANJE GOTOVINE…) holding the decision number (e.g. 2510-3/2022/9) ; public without login: yes ; format: XLSX ; records: 173 rows (about 171 holders) ; robots.txt (gov.si): disallows /admin, /resources and /pomoc only.
- Also on the page: in-house security providers (Evidenca-izvajalcev-internega-varovanja-29.1.2025_internet.xlsx) and revoked-licence lists. spot.gov.si lists a separate "licence to manage a security control centre" (search snippet only).
### Associations
- ZRSZV – Zbornica za razvoj slovenskega zasebnega varovanja (CoESS full): https://www.zrszv.si/ ; member list: https://www.zrszv.si/varnostna-podjetja (opened; filter by region, licence type and number of security staff). Members include SINTAL d.o.o. (and its Celje, Maribor, Koroška, Obala and Fiva companies), VALINA VAROVANJE, G4S d.o.o., GVS d.o.o., VARNOST VIČ d.d., AKTIVA VAROVANJE d.d., PROSIGNAL, SUPRIMA and IBS VAROVANJE. robots.txt: Crawl-delay 30; disallows /db/, /engine/ and /modules/.
### Size sources
- The ZRSZV member filter "število varnostnega osebja" (above).
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| SINTAL d.o.o. (group of regional companies) | national | not checked | zrszv.si; licence xlsx (8 SINTAL rows) |
| G4S d.o.o. | G4S | not checked | zrszv.si; licence xlsx |
| VARNOST VIČ d.d. | national | not checked | zrszv.si; licence xlsx |
| AKTIVA VAROVANJE d.d. | national | not checked | zrszv.si; licence xlsx |
### Native words
- private security company: družba za zasebno varovanje ; guarding: varovanje ljudi in premoženja, fizično varovanje ; alarm receiving centre / remote monitoring: varnostno-nadzorni center (VNC) ; drone: dron ; drone-in-a-box: priklopna postaja (search term only).


## SK Slovakia

### Licensing register
- Authority: Úrad súkromných bezpečnostných služieb, Prezídium PZ (MV SR), under zákon 473/2005 (search snippet). A minv.sk probe returned 404.
- Lists: none found ; records: an economy.gov.sk document says 596 operators at 31.12.2023, or 811 including in-house security (search snippet only) ; robots.txt: not checked for minv.sk.
### Associations
- Slovenská komora súkromnej bezpečnosti (SKSB, not a CoESS member): https://www.sksb.sk/ ; member list: https://www.sksb.sk/clenovia.html (opened). It lists 38 members with addresses; e-mails are hidden behind JavaScript. They include SECURITAS SK s.r.o., ABAS SR Management, B+N Slovakia Security Services, EAGLE SECURITY a.s., SPIE INVIZO, ŽOS Bezpečnosť, Mark2 Corporation Slovakia and SECAR. robots.txt: none.
### Size sources
- None found.
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| SECURITAS SK s.r.o. | Securitas AB | https://www.securitas-sk.sk/ | sksb.sk; securitas-sk.sk |
| B+N Slovakia Security Services | B+N | not checked | sksb.sk |
| EAGLE SECURITY a.s. | national | not checked | sksb.sk |
### Native words
- private security company: súkromná bezpečnostná služba (SBS) ; guarding: strážna služba, fyzická ochrana ; alarm receiving centre / remote monitoring: PCO (pult centralizovanej ochrany), dohľad ; drone: dron ; drone-in-a-box: dokovacia stanica (search term only).


## SM San Marino
- Security firms must use sworn guards from the Registro delle Guardie Giurate. Armed service needs authorisation from the head of the Police Department. Sources: consigliograndeegenerale.sm, search snippets only; not opened.

## TR Turkey

### Licensing register
- Authority: İçişleri Bakanlığı (faaliyet izni), under Law 5188. EGM Özel Güvenlik Denetleme Başkanlığı: https://www.egm.gov.tr/ozelguvenlik (opened; has a "Veriler" and "2019 Yılı Verileri" menu; no company list).
- robots.txt (egm.gov.tr): disallows /kurumlar, /kullanicilar and /ortak_icerik. Note that the EGM exam PDFs sit under /kurumlar.
### Associations
- GÜSOD – Güvenlik Servisleri Organizasyon Derneği (CoESS full): https://gusod.com.tr/ ; corporate members: http://gusod.com.tr/tuzel-uyeler (opened). They are BANTAŞ, ÇETİN GROUP, DESMER, BRINKS, G4S, ISS PROSER, LOOMİS, PRONET, SECURİTAS, TAV GÜV. and TEPE SAVUNMA. robots.txt: disallows /wp-admin/ only.
### Size sources
- EGM statistics (menu only; not read).
### Known large firms (ICP)
| Firm | Group | Website | Seen on |
| --- | --- | --- | --- |
| Securitas (TR) | Securitas AB | https://www.securitas.com.tr/ | gusod tüzel üyeler; securitas.com.tr |
| G4S (TR) | G4S | not checked | gusod tüzel üyeler |
| ISS Proser | ISS | not checked | gusod tüzel üyeler |
| Pronet | national (alarm monitoring) | not checked | gusod tüzel üyeler |
| TAV Güvenlik | TAV | not checked | gusod tüzel üyeler |
| Tepe Savunma | Tepe | not checked | gusod tüzel üyeler |
### Native words
- private security company: özel güvenlik şirketi ; guarding: özel güvenlik hizmeti, koruma ve güvenlik ; alarm receiving centre / remote monitoring: alarm izleme merkezi (search term) ; drone: dron, İHA ; drone-in-a-box: dron istasyonu (search term only).


## UA Ukraine

### Licensing register
- Authority: МВС України, for "охоронна діяльність". Licence conditions: КМУ № 960 of 18.11.2015 (kodeksy.com.ua, search snippet). https://mvs.gov.ua/ shows a Cloudflare "Attention Required" page (403). data.gov.ua returned 400 to search and 403 to the API. Not checked.
### Associations / Size sources / Known large firms
- Not checked.
### Native words
- private security company: охоронна компанія ; guarding: охорона, фізична охорона ; alarm receiving centre / remote monitoring: пульт централізованого спостереження (ПЦС) (search term) ; drone: дрон, БПЛА ; drone-in-a-box: док-станція (search term).


## VA Vatican City
**Summary row:** | VA | Not checked | — | — | Not checked; no private-security market expected |

## XK Kosovo
- The ministry's licensing instruction https://sshps.rks-gov.net/Dokumentet/UA%20per%20Procedurat%20e%20Lincencimit%2023112011.pdf did not connect.
- Words: kompani private e sigurisë ; shërbime private të sigurisë ; dron.

