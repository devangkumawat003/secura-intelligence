# Netherlands: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 5 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show NL <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words.

"DJI" has two meanings in Dutch sources. In this file **DJI** means the drone maker; the prison service is always written **Dienst Justitiële Inrichtingen**. Amounts are EUR excl. btw (net of VAT) unless a line says otherwise.

## Summary
- **DJI docks, two found.** Breda had a permit for BVLOS tests from "één dronebox, van het type DJI Dock 2", shared by several bodies, with police and fire involved (Dronewatch, Jun 2024; VNG lists the project as 2025) `55ec3582`, `72301c90`. Rijkswaterstaat and the Provincie Noord-Holland run a remote incident drone from a "base station at Kooysluis", Den Helder, since Dec 2025; Dronewatch names it a "DJI Dock 2", the RWS page names no maker `c9c32fef`, `c3b9bcdc`. Both rest on trade press for the hardware.
- **Docks with an unconfirmed maker.** The Utrecht safety region's fire DFR pilot in Veenendaal (from Jun 2026) uses Dronebotics' private dronebox network on five business parks; Dronebotics says in general "Voor drone beveiliging werkt Dronebotics met DJI Docks", but no pilot page names the hardware ⚠ `757c1618`, `75e21186`, `5c812d8b`. The police "noodhulpdrone" flies one winged drone from politiebureau Nijverdal for a twelve-month trial; police pages name no maker. Avy says it "works with a Dutch regional police force on drone as a first responder", ⚠ link to Nijverdal not confirmed `555fc085`, `bbdefafc`, `86776446`. The cross-government programme Drone2Go tests a "dronebox" at Stellendam and a police BVLOS POC aimed at 112 calls `04d27ca2`, `9cf42920`.
- **No ban on Chinese drones.** "De Aanbestedingswet 2012 biedt geen basis om producten van het bedrijf DJI uit te sluiten" (minister, 18 Nov 2021) `1b49decd`. Police use DJI only "voor reguliere processen" `f28de2ff`. Buyers must weigh "nationale veiligheidsoverwegingen" (2024) `b5e559cb`. On 26 Nov 2025 the Defence state secretary said "koop geen Chinese rotzooi", a spoken remark, not a decision `348e2293`.
- **Police, fire and customs fly under the national ROABL, not the EU rules.** "De nationale Regeling op Afstand Bestuurde Luchtvaarttuigen (ROABL) uit 2015 is voor de brandweer, douane en politie van toepassing"; BVLOS needs "een ontheffing van de Inspectie Leefomgeving en Transport (ILT)" `98d1c0cf`. IenW promised a decision on changing this in Q3 2024; none found ⚠ `9a8976ce`. Every change of time, place or area needs a new ILT assessment `9a8976ce`.
- **Thresholds 2026 and 2027:** EU notice from 140,000 for central government supplies and services, 216,000 for other buyers, 432,000 for utilities `fd179134`, `01375166`. Below that, single-quote buying runs to 50,000 for the Rijk `44314a71` and in the regions sampled `aa5169f7`, `8854fa6e`. A safety region director can usually sign 100,000 to 125,000 `fe3179e1`, `147c18bf`. One dock or a few fits inside a director's mandate.
- **Few, large buyers.** One national Politie with legal personality `749e7d7d`; 25 veiligheidsregio's, which by law buy "gemeenschappelijk materieel" for fire and crisis work `b1933f32`; 25 ambulance regions (RAV) `a9646588`; one prison service `aa0c3287`. "De brandweer is onderdeel van de veiligheidsregio" `701c4755`, so the 342 municipalities `3d6c373a` are not fire buyers.
- **Existing drone frameworks (switching windows):** police drones from Dutch Drone Group B.V., 1,500,000, signed 1 Dec 2021 `e6bd5ddb`; six Rijk services (Douane, FIOD, BCN, NVWA, ILT, RWS), 4,836,744, from 1 Aug 2023, about 285 drones `a1fddf77`; prison drone team UAS from COBBS Industries B.V., 1,000,000, 48 months plus three 12-month extensions `9ae65f77`. None covers docks ⚠. End dates of the first two not parsed ⚠.

## A. Country basics
- **Languages:** Dutch and Frisian in Fryslân: "De officiële talen in de provincie Fryslân zijn het Nederlands en het Fries" (Wet gebruik Friese taal) `39c02a9b`.
  - Bodies seated in Fryslân that are not central government may use Frisian ⚠ (the article is on the page; the exact duties are not quoted here).
  - Frisian names appear in official lists, so search words must include them: "Wetterskip Fryslân" (water board) `22982e7b`; "Provincie Fryslân" `c5e93291`; municipalities "Noardeast-Fryslân", "Súdwest-Fryslân", "Dantumadiel" in the Wvr annex `b1933f32`.
  - Elsewhere: Dutch ⚠ (no saved page states the national rule).
  - **Caribbean Netherlands** (Bonaire, Sint Eustatius, Saba): three "Caribisch openbaar lichaam", each "een bijzondere gemeente van Nederland" under the WolBES `1492c163`. Papiamentu and English may be used with government there ⚠ (seen only on a non-official copy of the Invoeringswet BES; not saved).
  - They have their own buyers: the Korps Politie Caribisch Nederland (KPCN), placed under the ministry, not under the national Politie `5b6ab78a` (⚠ the parent line is from the register's CSV export, not the saved text); one fire corps for the three islands ("een brandweerkorps voor de openbare lichamen Bonaire, Sint Eustatius en Saba") `dadfcb12`; a prison in "Caribisch Nederland" `d039cc4d`. Recommendation: leave them out for now (block J).
- **Levels:**

  | Level | Dutch word | Count | Own budget and buyer? | Proof |
  | --- | --- | --- | --- | --- |
  | State | Rijk (ministries, agentschappen, ZBOs) | 1 | Yes; agentschappen such as Dienst Justitiële Inrichtingen and Rijkswaterstaat; ZBOs such as Staatsbosbeheer, LVNL, Politieacademie | `d3f055a0`, `925a834e` |
  | Provinces | provincie: "een openbaar lichaam dat valt tussen rijk en gemeente" | 12 | Yes | `c5e93291` |
  | Municipalities | gemeente | 342 (1 Jan 2026, same as 2025) | Yes | `3d6c373a` |
  | Water boards | waterschap: "een regionaal openbaar lichaam" | 21 | Yes | `22982e7b`, `9ea5924c` |
  | Joint arrangements | gemeenschappelijke regeling (Wgr) | ⚠ about 437 rows in the register's CSV export; not every arrangement may be registered | Yes when it sets up an "openbaar lichaam" (each veiligheidsregio does) | `ffc17e69`, `b1933f32` |
  | Caribbean public bodies | Caribisch openbaar lichaam | 3 | Yes (out of scope for now) | `1492c163` |

  - The Register van Overheidsorganisaties (organisaties.overheid.nl, BZK) is the master list for every level; each list can be exported ("Exporteer ... (CSV-formaat)"), seen 5 Nov 2026 `ffc17e69`. The CBS list of municipalities with codes is an Excel download ("Tabel - Gemeenten alfabetisch 2026") `3d6c373a`.
  - Police are national and fire is regional, so no province or municipality runs a police or fire force ⚠ (inferred from `749e7d7d`, `701c4755`).
- **Reforms in the last 5 years (since Nov 2021):**
  - Police: the Landelijke Eenheid was split into "de Eenheid landelijke expertise en operaties" and the Eenheid landelijke opsporing en interventies (Stb. 2023, 442); "Dit besluit treedt in werking met ingang van 1 januari 2024" `03fcd139`. The Rijksoverheid page still says one Landelijke Eenheid (out of date) `8f49999f`; the register lists both new units `57b664b0`.
  - Ambulance: "De Wet ambulancezorgvoorzieningen treedt in werking met ingang van 1 januari 2021" (Stb. 2020, 489) `140305bc`. From then the RAV is the "aangewezen rechtspersoon" for ambulance care, replacing the Tijdelijke wet ambulancezorg (Twaz) `5bcc6e73`. The law was evaluated in 2025; the minister replied on 15 Jun 2026 `4faafb69`.
  - Wvr overhaul, proposed and not in force: Kamerbrief of 18 May 2026, "De verwachting is dat dit wetsvoorstel nog dit jaar aan uw Kamer zal worden aangeboden"; it also changes the Veiligheidswet BES `33866f16`. Earlier plan of 6 Feb 2025 `f663230e`. ⚠ The bill's new title "Wet crisisbeheersing en brandweerzorg" was seen in search results only. The law in force is the Wvr, version of 12 Jun 2026 `b1933f32`.
  - Control rooms: Politiewet 2012 art. 25a, "De politie heeft meldkamers. Er zijn tien meldkamers" `749e7d7d`. ⚠ The date the ten-room network replaced the older regional rooms is not on a saved page.
  - Municipal mergers (CBS): 1 Jan 2021, Appingedam, Delfzijl and Loppersum became Eemsdelta and Haaren was split `d6dc37fe`; 1 Jan 2022, Dijk en Waard, Maashorst and Land van Cuijk formed and Beemster joined Purmerend `b5d8a041`; 24 Mar 2022, Weesp joined Amsterdam `67126f08`, `b5d8a041`; 1 Jan 2023, Voorne aan Zee formed `67126f08`. Since then 342, unchanged on 1 Jan 2024, 2025 and 2026 `3d6c373a`. ⚠ Mergers planned for 2027 not checked.
  - A merger changes a safety region board, since its members are the mayors ⚠ (inferred from `701c4755`).
  - Coast guard: the Regeling organisatie Kustwacht Nederland (Stcrt. 2019, 28763) `bee92824` was changed in 2024 to add a "maritieme security plan" `a8d3bdb2`.
  - ⚠ Not checked: the date Douane became its own directorate-general (the register shows "Directoraat-generaal Douane" under Financiën `ddc5c792`); police district changes.
- **EU member.** The Aanbestedingswet 2012 builds on directive 2014/24/EU ("centrale aanbestedende dienst: een aanbestedende dienst, genoemd in bijlage I van richtlijn 2014/24/EU"), version in force from 30 Apr 2026 `e4f3f8ff`. The EU drone rules apply, with a national carve-out for police, fire and customs (block F) `9a8976ce`. ⚠ That Caribbean Netherlands is outside the EU is not on a saved page.

## B. The accounts, per segment
### National and shared bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | One national force: "De politie heeft rechtspersoonlijkheid" (Politiewet 2012 art. 26); the korpschef "vertegenwoordigt de politie in en buiten rechte" (art. 27) | Yes, one buyer. The Politiedienstencentrum runs support ("verzorgt de bedrijfsvoering"); ⚠ that it runs procurement is our reading | `749e7d7d`, `8f49999f` |
| Police units | 10 regional units (Amsterdam, Den Haag, Limburg, Midden-Nederland, Noord-Holland, Noord-Nederland, Oost-Brabant, Oost-Nederland, Rotterdam, Zeeland - West-Brabant), 2 national units, Politiedienstencentrum, LMS; units split into districten and basisteams | No: "Organisatieonderdelen" of the Politie | `57b664b0`, `8f49999f`, `03fcd139` |
| Military police and border | Koninklijke Marechaussee, "een krijgsmachtdeel van het ministerie van Defensie"; tasks include the "Grenspolitietaak" | Defence buys ⚠ (buyer not saved); brigade count ⚠ | `5985d10e` |
| Gendarmerie | The KMar is the only body of this kind ⚠ | | |
| Customs | Directoraat-generaal Douane, under Financiën; "Douane Landelijk kantoor" | ⚠ one buyer (Financiën or the DG); its drones come from a shared Rijk framework (block C) | `ddc5c792`, `a1fddf77` |
| Coast guard | Kustwacht: "De Kustwacht is een samenwerkingsverband van de ministers en de in artikel 6 genoemde diensten" (Rijkswaterstaat, ILT, KMar, Politie, Douane, FIOD, Staatstoezicht op de Mijnen, NVWA); "De Minister van Defensie is verantwoordelijk voor de organisatie en het beheer"; SAR is a listed task | No legal buyer of its own | `bee92824`, `a8d3bdb2` |
| Prisons | Dienst Justitiële Inrichtingen, an agentschap of Justitie en Veiligheid, "Met 50 locaties" and "16.000 medewerkers" | Yes; sites are units ⚠ (our reading of agentschap status) | `aa0c3287`, `d3f055a0` |
| Prison sites | 26 PI site entries, plus "Caribisch Nederland", 3 Justitieel Complexen (Schiphol, Zaanstad, Zeist), 2 detention centres, youth institutions, 11 forensic clinics, Pieter Baan Centrum, the new Justitieel Complex Vlissingen | Units | `d039cc4d` |
| Crisis (national) | NCTV, under Justitie en Veiligheid: "Het realiseren van optimale crisisbeheersing en crisiscommunicatie" ⚠ Nationaal Crisiscentrum not named on the saved text | Ministry | `70c1acb4` |
| Crisis (knowledge) | Instituut Fysieke Veiligheid ("Er is een Instituut Fysieke Veiligheid"; it "bezit rechtspersoonlijkheid", Wvr), now NIPV; Veiligheidsberaad = "de voorzitters van de veiligheidsregio’s gezamenlijk" | IFV yes ⚠ (whether it buys for regions); Veiligheidsberaad no | `b1933f32` |
| Water and roads | Rijkswaterstaat (agentschap) | Yes | `d3f055a0` |
| Air traffic | Luchtverkeersleiding Nederland (ZBO) | Yes | `925a834e` |
| Forestry and nature | Staatsbosbeheer (ZBO), "270.000 hectare" | Yes | `925a834e`, `4f0d38ac` |
| Water boards | 21, from Aa en Maas to Zuiderzeeland, incl. Wetterskip Fryslân | Each its own buyer | `22982e7b`, `9ea5924c` |
| Provinces | 12: Drenthe, Flevoland, Fryslân, Gelderland, Groningen, Limburg, Noord-Brabant, Noord-Holland, Overijssel, Utrecht, Zeeland, Zuid-Holland | Yes ⚠ (nature and regional airport tasks) | `c5e93291` |

### Fire, GHOR and crisis: the 25 veiligheidsregio's
- **Count and list.** "Nederland is verdeeld in 25 veiligheidsregio’s" `701c4755`. The legal list is the annex of the Wvr (art. 8), each region with its municipalities `b1933f32`. The register lists the joint arrangements by name (e.g. "Gemeenschappelijke regeling Veiligheidsregio Zeeland 2025") `ffc17e69`.
- **Legal form.** The colleges of the region's municipalities "treffen een gemeenschappelijke regeling, waarbij een openbaar lichaam wordt ingesteld met de aanduiding: veiligheidsregio" (Wvr art. 9) `b1933f32`. So each region is a separate legal buyer.
- **Tasks** (art. 10): a brandweer, a GHOR, the meldkamer function, and "het aanschaffen en beheren van gemeenschappelijk materieel" `b1933f32`. A drone or dock for fire or crisis work is bought by the region ⚠ (our reading).
- **Board.** All mayors of the region; the chair is appointed by royal decree `701c4755`, `b1933f32`.
- **Money:** "grotendeels (voor circa 85%) uit het Gemeentefonds door de gemeenten" ⚠ (page figures from 2019) `701c4755`. Details in block D.
- **Shared bodies.** Some regions share one arrangement with the GGD, e.g. "Gemeenschappelijke regeling Veiligheidsregio en Gemeentelijke Gezondheidsdienst Limburg-Noord" `ffc17e69`. ⚠ Gelderland-Midden and Brabant-Zuidoost were not found by name in the register text.
- **Border regions:** "Nederland kent 12 veiligheidsregio’s aan de landsgrens" `701c4755` (relevant to Interreg projects with DE and BE).
- **Company brigades.** The region "kan als bedrijfsbrandweerplichtig aanwijzen" a risky site, which must then keep a "bedrijfsbrandweer" `b1933f32`. These are company buyers (ports, chemical sites), outside the public account list for now.

### 112 control rooms (meldkamers)
- Ten meldkamers by law (Politiewet art. 25a), run by the police `749e7d7d`.
- LMS lists Amsterdam, Den Haag, Limburg, Midden-Nederland, Noord-Holland, Noord-Nederland, Oost-Brabant, Oost-Nederland, Rotterdam and Zeeland-West-Brabant; LMS is "een onderdeel van de politie maar werken ook voor de brandweer en ambulancezorg" `23c94cda`.
- So a meldkamer is not a separate buyer ⚠ (our reading). It is still a user: the Veenendaal pilot sends live images to the Meldkamer Midden-Nederland `75e21186`.

### Ambulance and EMS (RAV)
- "There are 25 RAV regions in the Netherlands" `a9646588`; the regions are the same as the safety regions ("gelijk aan die in Veiligheidsregio’s") `5bcc6e73`.
- Since 1 Jan 2021 the RAV is "the legal entity that is legally authorised to provide ambulance care" and keeps the ambulance dispatch centre `a9646588`. Each RAV is a separate buyer.
- Budget: "De Nederlandse Zorgautoriteit (NZa) bepaalt het budget dat elke RAV krijgt"; regions "1. Groningen" to "25. Flevoland" (Sectorkompas 2024) `561baf55`.
- ⚠ Legal form per RAV (foundation, company, part of a region or GGD) not saved.
- First responders and the Mobiel Medisch Team are "Geen onderdeel van de RAV" `5bcc6e73`.

### Search and rescue
- **Sea and large inland waters:** KNRM, "45 reddingstations" and "meer dan 1.600 vrijwilligers" (2025 report) `e68c9ead`; 2024 report: 45 stations and "1.500 vrijwilligers" `ceb4fc47`. Non-state, donor funded ⚠ (legal form not quoted).
- **Beach and inland water:** local Reddingsbrigades under Reddingsbrigade Nederland. The minister (24 May 2025): "Jullie zijn al onderdeel van de nationale reddingsvloot onder regie van de veiligheidsregio’s" `3a925daf`. ⚠ Number of brigades not on an official page.
- **Coordination:** the Kustwacht ("SAR-taken") `bee92824`.
- **Mountain rescue:** none ⚠ (no mountains).

### Ports and airports
- **Ports of national interest (Havennota 2020-2030):** Rotterdam, Amsterdam/Noordzeekanaalgebied, Moerdijk, North Sea Port, Groningen (Eemshaven and Delfzijl) `a15f40b1`. CBS port areas `9a829a27`.
- **Owners:** "De havenbedrijven van de havens van Rotterdam, Moerdijk, Amsterdam, North Sea Port en Groningen Seaports zijn in handen van Nederlandse publieke aandeelhouders" `c984fc42`. Each port company is its own buyer under the utilities rules (block E).
- **Airports:** Rotterdam The Hague, Lelystad, Groningen Airport Eelde and Maastricht Aachen are "vliegveld van nationale betekenis" `ad548217`. Royal Schiphol Group names "regional airports Eindhoven Airport, Rotterdam The Hague Airport and Lelystad Airport" in its group (Annual Report 2024) `aaad0309`. ⚠ Shareholders not saved (schiphol.nl returns 403).
- Airport police and border work is the KMar's `5985d10e`.

### Municipalities
- 342 gemeenten, each its own buyer, with codes from CBS (Excel) and the register (CSV) `3d6c373a`. They do not run fire or ambulance; their public-safety role is through the safety region board and handhaving (boa's) ⚠.

### Separate buyers and internal units
- **Separate legal buyers:** Politie (one), 25 veiligheidsregio's, 25 RAVs, Dienst Justitiële Inrichtingen, Douane/Financiën ⚠, Defence (for KMar and Kustwacht) ⚠, Rijkswaterstaat, Staatsbosbeheer, LVNL, IFV, 12 provinces, 21 water boards, 342 municipalities, port and airport companies, KNRM.
- **Internal units, not buyers:** the 10 regional police units, 2 national units, the Politiedienstencentrum, LMS and the 10 meldkamers; prison sites; fire posts and the GHOR inside each region; the Kustwacht (a partnership).
- **Outside the state but in the segment:** KNRM `e68c9ead`; Reddingsbrigades `3a925daf`; company brigades `b1933f32`; publicly owned port and airport companies `c984fc42`, `aaad0309`. ⚠ Not checked: Natuurmonumenten, provincial landscape trusts, ANWB air ambulance, Rode Kruis.

## C. The buying hierarchy: how a drone gets asked for, approved and bought
### Fire, GHOR and crisis management (veiligheidsregio)
1. **The body:** the algemeen bestuur is made up of "de burgemeesters van de deelnemende gemeenten" (Wvr art. 11) `b1933f32`. Its tasks include "het instellen en in stand houden van een brandweer" and "het aanschaffen en beheren van gemeenschappelijk materieel" (art. 10) `b1933f32`. So a fire drone is bought by the region, not the municipality.
2. **Who notices the need:** ⚠ no saved case paper. National fire drone teams grew out of a pilot by Twente and Midden- en West-Brabant that "in 2013 startte", then a national subproject "Vliegen met drones" and the "Uitrol landelijke vliegorganisatie voor de brandweer" from 2018 `3e27b01e` (Jan 2018 sheet). Today the national specialism is Team Digitale Verkenning (TDV), with "zeven veiligheidsregio's" having a team in early 2024 (NIPV via trade press) `95aff1c4`.
3. **The case and the budget:** the dagelijks bestuur sends the "algemene financiële en beleidsmatige kaders" (the kaderbrief) to the councils "vóór 30 april" (Wgr art. 34b) `c9343be4`; sends the ontwerpbegroting (draft budget) to the councils "twaalf weken" before the board sees it (art. 35) `c9343be4`; the councils may give a "zienswijze" `c9343be4`; the algemeen bestuur adopts it and sends it to gedeputeerde staten "vóór 15 september" (art. 34) `c9343be4`. Groningen's draft 2026 budget is "opgesteld aan de hand van de uitgangspunten in de kaderbrief 2025-2028" `631de470`.
4. **Who signs:** the dagelijks bestuur delegates by a mandaatbesluit or a Mandaat- en Volmachtregeling (mandate rules) published in the Blad gemeenschappelijke regeling `19f51ea1`, `fe3179e1`. Spending stays inside the adopted budget; contracts "buiten de vastgestelde financiële en beleidskaders" stay with the board (Fryslân) `19f51ea1`.
5. **Supervision:** gedeputeerde staten receive the budget and the accounts (Wgr art. 34) `c9343be4`. The region must run a "kostenevaluatie" every three years and a "visitatie" every five (Wvr art. 56) `b1933f32`.
6. **Cost sharing:** block D `631de470`.

**Signing limits, veiligheidsregio's (sample):**

| Region | Top delegate | Director level | Head level | Source |
| --- | --- | --- | --- | --- |
| Haaglanden (2023 rules) | commandant brandweer and directeur publieke gezondheid: contracts up to 2,500,000 "per handeling"; no cap for investments for which the board gave krediet | directeur bedrijfsvoering, directeur brandweerzorg: up to 100,000 | afdelingshoofden up to 25,000; teamhoofden and teamleiders (incl. "Teamleider Materieel") up to 10,000; chef werkplaats up to 5,000 | `fe3179e1`, `ec9b0485` |
| Utrecht (text from 2017) | ondermandaat (sub-delegation) only "toegestaan tot € 100.000,- inclusief" btw | | | `1db3f25e` ⚠ old text |
| Noord- en Oost-Gelderland (2017 rules) | budgethouder: within the budget; deelbudgethouder: up to the EU threshold for services and supplies | ondergemandateerde: up to 125,000 excl. btw | | `147c18bf` ⚠ old text |
| Groningen (amended Sep 2025) | algemeen directeur spends within the budget; from "€ 1 miljoen en hoger" the treasurer is told at once | | | `35f5c1f9` |
| Gooi en Vechtstreek (Dec 2025) | algemeen directeur keeps award decisions for EU tenders and acceptance of a "schenking" (gift) | | | `33f19a88` |

- **Range:** a director can usually sign up to about 100,000 to 125,000; above that a top director (Haaglanden: up to 2.5 million) or the board. ⚠ Five regions read out of 25.

### Police (Politie)
1. **One national body:** the Minister of Justitie en Veiligheid "stelt jaarlijks een begroting vast voor de politie"; "De korpschef is belast met de leiding en het beheer van de politie" `749e7d7d`. The 2027 budget shows police spending of 9,388,233 (x 1,000) on artikel 31 `e8c33032`.
2. **Who buys:** Politie buys in its own name on TED, e.g. "luchtvloot verzekering (helikopters en drones)", estimate 1,000,000, Jul 2024 `4df6b5ad`. Its drone framework "Levering inclusief onderhoud Onbemande Luchtvaartuigen 2020" went to Dutch Drone Group B.V., signed 1 Dec 2021, 1,500,000 `e6bd5ddb`. Older police drone notices (2019 to 2022, CPV 34711200) carry little beyond buyer and code `6f8cad41`, `8eddad0e`, `73010a72`, `93985b53`, `0fb4df0c`. ⚠ No police drone purchase on TenderNed or TED since 2022 (search 5 Nov 2026).
3. **Supervision:** the Tweede Kamer votes the JenV budget (artikel 31 Politie) `e8c33032`. ⚠ Internal police signing limits not found.
4. **National drone plans:**
   - Politie runs "POC4" (BVLOS) inside Drone2Go: "De politie onderzoekt of een op afstand bestuurde drone ondersteuning kan bieden bij 112 meldingen", testing at "Technology Base (voormalige vliegbasis) in Twente", aiming at live images in the meldkamer, and a proposed "Tijdelijk Gebied met Beperkingen (TGB) rond Nijverdal" `9cf42920`. This is the Dutch police DFR pilot. No dock word in the police section ⚠.
   - The next step is the "noodhulpdrone" from politiebureau Nijverdal: one drone, "een team van vijf piloten", twelve months, evaluated by TNO `555fc085`, `bbdefafc`.
   - The IenW minister confirmed "de politie rondom Twente Airport een oefening gaat doen met BVLOS vliegen" (Jun 2024) `9a8976ce`.
   - Counter-drone is separate (2019 notice for "Electronic warfare systems and counter measures") `006947de`.
5. **Champion:** the police unit is "team Onbemande Luchtvaartuigen bij de afdeling Luchtvaart van de politie" `aa9d526e`. ⚠ No named lead on a saved page. The Drone2Go report is signed by a "Projectleider Drone2Go" `9cf42920`.

### Other national bodies and their own drone buying
- **Douane, FIOD, BCN, NVWA, ILT and RWS:** one framework, "Levering en onderhoud drones tbv Douane, FIOD, BCN, NVWA, ILT en RWS", bought by IUC Belastingdienst (niet-openbaar) `dddc2c30`. Awarded Aug 2023, total 4,836,744: lot A (drones) to a group of Dronestars B.V., Skytools b.v. and Dutch Drone Group B.V.; lot B (maintenance) to Dutch Drone Group B.V.; about 285 drones over the term `a1fddf77`.
- **Prisons (Dienst Justitiële Inrichtingen):** its transport and support service DV&O "beschikt over een eigen droneteam"; tender for 12 UAS plus up to 15 more `87ef0a12`; awarded to COBBS Industries B.V., 1,000,000, contract 16 Dec 2025 `da4a8423`, `9ae65f77`.
- **Rijkswaterstaat (Drone2Go):** a "dronebox" at the RWS site in Stellendam to test 4G/5G links; a road trial with NDW and the Provincie Noord-Holland where a drone reaches an incident "zelfstandig, binnen enkele minuten" with live images to "de meldkamer of verkeerscentrale" `9cf42920`. ⚠ The full partner list was seen on an overview page that was not saved.
- **Defence:** COMMIT buys military UAS, e.g. 514 GUIDE systems, under "Directive 2009/81/EC" `21191328`; MUAS replacement consultation `0638bfa8`; a 2026 consultation for a "Framework Agreement Unmanned Aviation System" `5d8fab07`.

### Municipalities (gemeente)
- The college van burgemeester en wethouders decides "tot privaatrechtelijke rechtshandelingen van de gemeente" (Gemeentewet art. 160) `0dcce776`; the raad sets the begroting (art. 189) and sends it to gedeputeerde staten "vóór 15 november" (art. 191) `0dcce776`. The college informs the council first when a deal "ingrijpende gevolgen kan hebben" `0dcce776`.
- **Signing limits:** Goirle (Sep 2025): domeinmanagers, budgethouders and concerncontroller up to 100,000; projectleiders up to 50,000; the gemeentesecretaris from 100,000 to the EU threshold `fdab4d2d`. ⚠ Only one municipal mandate read.
- ⚠ No municipal council paper for a drone found. Breda's dock tests ran through its data team Bredata `55ec3582`.

### Ambulance (RAV)
- The Wet ambulancezorgvoorzieningen was evaluated end 2025; minister's reply 15 Jun 2026 `4faafb69`. Money comes from health insurers on NZa tariffs; innovation is paid from the "vrije marge" negotiated between RAV and insurer `4faafb69`. ⚠ No RAV drone purchase found.

### Champions and where they speak
- Fire (2018): a "kwartiermaker" at IFV (now NIPV) led the national subproject `3e27b01e`. Today: TDV at NIPV `95aff1c4`.
- Drone2Go: the "Projectleider Drone2Go" (RWS); its sensor day "bij de Brandweer | NIPV" and webinars are the shared stage for police, fire, customs and coast guard drone people `9cf42920`.
- Cross-border: Veiligheidsregio Twente is the Dutch public partner in Interreg "Emergency Drone" `6a941179`.
- ⚠ Titles such as "coördinator drones" not seen on any official page.

## D. How the money flows
- **Veiligheidsregio's:** the BDuR (Brede Doeluitkering Rampenbestrijding) is the state grant under Wvr art. 55 ("verleent Onze Minister een bijdrage") `b1933f32`. It is "ongeveer 15 procent van de inkomsten"; the rest comes from municipalities; it is split by the formula in "bijlage 2 van het Besluit veiligheidsregio's" `e8c33032`. Amounts: 267.1 million (2025), 276 (2026), 292.9 (2027); raised "per 2027 structureel" for resilience `e8c33032`.
  - Example: Groningen got 11,013,977 for 2025 out of 267,074,000 `6ab1001b`. A plan to cut the BDuR by 10% (27.7 million) from 2026 is in the Nov 2024 letter, which adds "het kabinet besloten dat de BDuR blijft bestaan als specifieke" grant `6ab1001b`. ⚠ Whether the cut went ahead is not clear.
- **Municipal share and cost key:** Groningen 2026: inwonerbijdrage (per-resident fee) of 0.93 GHOR, 1.35 crisis management, 2.46 municipal crisis tasks; fire by "een verdeelsleutel op basis van het aandeel voor brandweerzorg in het gemeentefonds"; total municipal contribution 53,808,557 `631de470`. ⚠ Other regions' keys not read.
- **Police:** the JenV budget, artikel 31: 9.39 billion in 2027; extra money for national security rising to "structureel € 462 mln. vanaf 2030" for the police `e8c33032`.
- **Ambulance:** health insurers, budgets on NZa tariffs `4faafb69`, `561baf55`.
- **Investment or operating:** regions carry capital charges and keep a reserve "Materieel VRG"; Groningen funds investments "in beginsel" from its own means, borrowing when needed `631de470`. In Haaglanden, contracts carrying out investment plans for which the board gave krediet sit outside the 2.5 million cap `fe3179e1`. ⚠ The activation threshold under the BBV not saved.
- **Budget calendar (buying moments):**
  - Veiligheidsregio: kaderbrief by 30 Apr; draft budget to councils 12 weeks before the board; zienswijze; adoption; to the province by 15 Sep `c9343be4`.
  - Municipality: budget adopted in the prior year; to the province by 15 Nov `0dcce776`. ⚠ Voorjaarsnota timing not saved.
  - State: the JenV draft budget for 2027 is Kamerstuk 37 020 VI `e8c33032`.
- **EU money:**
  - ISF and BMVI: "Subsidieregeling AMIF, ISF en BMVI 2021" to 2027, amended 2025 `05f4956d`. ⚠ Drone content of the national ISF programme not read.
  - Interreg Deutschland-Nederland "Emergency Drone": 5,209,498.48, to 30.09.2027, with Veiligheidsregio Twente; "drones in the case of a disaster" `6a941179`.
  - Medical drone network: a 2026 budget amendment ⚠ (a .docx, not saved; see `manual-sources.md`).
  - UCPM, Horizon: ⚠ not reached.
- **Vendor-funded models:** the Veenendaal pilot runs on Dronebotics' network, described as "a commercial drone solution made possible in part by entrepreneurs" of the local business club `549b80cf`, `757c1618`. ⚠ No public budget line from the region or the meldkamer. Port of Rotterdam paid Inspir8ion B.V. 1,600,000 (VEAT) to turn "DronePort Rotterdam" into a foundation `a6dab033`.

## E. Buying routes and money bands
- **The law:** Aanbestedingswet 2012 (version in force from 30 Apr 2026) `e4f3f8ff`; Aanbestedingsbesluit `148085cf`; Aanbestedingswet op defensie- en veiligheidsgebied (ADV) `4b655df6`. The 30 Apr 2026 version comes from the act on foreign subsidies (Stb. 2026, 59) `e3b19b04`, in force by Stb. 2026, 98 `cbfb80d8`.
- **Every buyer, also below the threshold:** choose procedure and invited firms "op basis van objectieve criteria" (art. 1.4) `e4f3f8ff`. Requirements must be proportional; the Gids Proportionaliteit "zoals gepubliceerd in Staatscourant 2021, nr. 41481" is binding for all buyers (Aanbestedingsbesluit art. 10) `148085cf`. Do not split contracts needlessly (art. 1.5) `e4f3f8ff`.
- **EU thresholds 2026 and 2027, excl. btw:** 140,000 (central government supplies and services), 216,000 (other buyers), 432,000 (utilities, replacing 443,000), 750,000 (social services), 5,404,000 (works, replacing 5,538,000) `fd179134`, `01375166`. Central government means contracts "door de staat te plaatsen" (art. 2.2) `e4f3f8ff`.

**Below the EU threshold, supplies and services:**

| Buyer | Single quote (enkelvoudig onderhands) | Several quotes (meervoudig onderhands) | Published nationally | Source |
| --- | --- | --- | --- | --- |
| Rijk (Circulaire grensbedragen, from 1 Jan 2025) | up to 50,000 | 50,000 to EU threshold | when there is a clear cross-border interest | `44314a71` |
| Rijk, works | up to 150,000 | 150,000 to 1,500,000 | 1,500,000 to EU threshold | `44314a71` |
| Veiligheidsregio Zuid-Limburg (2025) | 5,000 to 50,000, at least 1 quote; below 5,000 "vormvrij" | 50,000 to EU threshold, 3 to 5 quotes | | `aa5169f7` |
| Veiligheidsregio Utrecht (2023) | ⚠ bands not in the text; a "startformulier inkoop" above 50,000 | | | `60098a78` |
| De Wolden and Hoogeveen (2024 to 2025) | below 50,000 | 50,000 to 221,000 (old EU threshold), 3 to 5 quotes | | `8854fa6e` |
| Meppel (Nov 2025) | purchasing team support above 15,000 | | European above 750,000 (social services) | `cfaab549` |

- **Range:** single-quote limits cluster at 50,000 for supplies and services; several quotes from 50,000 to the EU threshold. ⚠ The VNG model policy not saved.
- **Utilities:** ports and airports are special-sector activities (art. 3.6: "luchthaven-, zeehaven-, binnenhaven- of andere aanlandingsfaciliteiten") `e4f3f8ff`, threshold 432,000 `01375166`. Havenbedrijf Rotterdam used a VEAT notice for DronePort `a6dab033`. TenneT tendered "Drone Dienstverlening" (estimate 3,000,000) `dd0c0bb3`. ⚠ Schiphol drone notices not found.
- **Defence and security (ADV):** applies to "militair materiaal" and "gevoelig materiaal" (ADV art. 2.1) `4b655df6`. Defence hired drone operator teams by "Single source procedure" on urgency `34b9ad88`. ⚠ Whether Politie uses the ADV for drones is not shown.
- **Security rules for Rijk contracts:** ABRO, in force 1 Jan 2026: a risk analysis decides whether a contract is a "Bijzondere opdracht" touching national security; then extra security terms apply `65f49882`. ⚠ No drone-specific or country-of-origin rule found.
- **Frameworks and central buyers:**
  - At most four years "behalve in uitzonderingsgevallen"; call-offs only by buyers "uitdrukkelijk" named in the notice (art. 2.140) `e4f3f8ff`. Buying through an aankoopcentrale counts as compliance (art. 2.11) `e4f3f8ff`.
  - Drone frameworks seen: Politie (Dutch Drone Group) `e6bd5ddb`; IUC Belastingdienst for six Rijk services (drones and maintenance, no dock words) `dddc2c30`, `a1fddf77`; Dienst Justitiële Inrichtingen for its drone team `87ef0a12`; Defence UAS framework under consultation `5d8fab07`. ⚠ No framework covering docks or dock services found.
- **Joint buying:** the safety regions are themselves joint bodies of municipalities (Wvr art. 9) `b1933f32`. ⚠ Joint drone buys between regions not found.
- **Rental, leasing, drone as a service:** leasing or rental with no fixed term is valued as "het maandelijks te betalen bedrag vermenigvuldigd met 48" (art. 2.20) `e4f3f8ff`. Seen: TenneT drone services `dd0c0bb3`; Defence drone teams for hire `34b9ad88`; Dronebotics rents a "mobiele DJI Dock 3 op een aanhanger" `b004c40c`. Contractor permits: block F.
- **Innovation:** the innovatiepartnerschap for "een innovatief product" that is "niet reeds op de markt beschikbaar" (art. 2.31a) `e4f3f8ff`; the Drone2Go POCs run as trials `9cf42920`. ⚠ SBIR for drones not saved.
- **Gifts:** in Gooi en Vechtstreek the algemeen directeur decides "tot aanvaarding of afwijzing van een schenking" `33f19a88`. ⚠ Police and municipal rules not saved.
- **Urgency and single supplier:** negotiated procedure without notice when only one firm can deliver for technical reasons (art. 2.32) `e4f3f8ff`; "aanvullende leveringen" by the original supplier when a change would cause "onevenredige technische moeilijkheden", normally at most "drie jaar" (art. 2.33) `e4f3f8ff`. This is the route for adding docks to an existing network.
- **Changes in the last 24 months:** Rijk Circulaire grensbedragen from 1 Jan 2025 `44314a71`; EU thresholds from 1 Jan 2026 `fd179134`; ABRO from 1 Jan 2026 `65f49882`; the foreign subsidies amendment, in force 30 Apr 2026 `e3b19b04`, `cbfb80d8`.
- **Pending:** bill 36 874 on stronger legal protection in procurement: mandatory "klachtenloketten", deadlines for complaints, a stronger role for the Commissie van Aanbestedingsexperts `f0e56cf4`, `a5c610f6`; the minister's letter of 9 Jul 2026 answers the Kamer, so it is still in the Tweede Kamer `5810bf40`.
- **Complaints:** the Commissie van Aanbestedingsexperts gives "niet-bindende adviezen naar aanleiding van klachten" `a55034bc`. Courts can annul a contract signed without EU publication (art. 4.15) `e4f3f8ff`. ⚠ The Commission's advice register and rechtspraak.nl not saved.
- **Word trap:** Politie's "Overdekt Drijvende Dokken" tender (estimate 2,400,000) is for boat docks for RHIB vessels, not drone docks `fc8aaef5`.

## F. Permissions to fly drones and docks
1. **State flights.**
   - The Netherlands moved state operations under the EU drone rules "per 1 juni 2022", "met uitzondering van militaire, douane-, politie-, brandbestrijdings-, en grenscontroleactiviteiten" (answer of the IenW minister received 5 Jun 2024 to questions of 16 May 2024) `9a8976ce`, `e1eea61d`.
   - So police, fire and customs fly under national rules: "De nationale Regeling op Afstand Bestuurde Luchtvaarttuigen (ROABL) uit 2015 is voor de brandweer, douane en politie van toepassing"; BVLOS is possible "met een ontheffing van de Inspectie Leefomgeving en Transport (ILT)" (IenW memo, 30 May 2024) `98d1c0cf`.
   - **Open decision.** IenW weighed "aanpassen van de nationale ROABL" against moving to the EU rules, with a decision note promised "vóór Q3 2024" `98d1c0cf`; the answer expected "in het derde kwartaal van 2024 een besluit" `9a8976ce`. ⚠ No later decision found (Staatscourant and Tweede Kamer searched, Nov 2026). Treat the ROABL route as current.
   - The ROABL had fire carve-outs from 2015 ("ten behoeve van de brandweertaak", incl. night flights) `6226a39b`.
   - Police drone use rests on the general task in the Politiewet; questions of 17 Sep 2026 challenge this for traffic enforcement, answer postponed ⚠ `6da02ebb`.
2. **Registration.** Police requirements cover "de verzekering en registratie van onze drones" `b0b8ca3d`. ⚠ No public state drone register found. Older ILT exemptions list the police unit's drones in an annex `43ade320`.
3. **Operator approval and training.**
   - Police: one national ILT exemption held through an approved "Operationeel Handboek"; a "centrale luchtvaartorganisatie" runs flight operations `c256350d`. External audits keep the exemption; privacy oversight sits with the police "Gegevensautoriteit" `aa9d526e`.
   - Police pilots hold "een officieel dronebrevet", plus extra training and regular tests `b0b8ca3d`.
   - Fire: the Instituut Fysieke Veiligheid applied as "Brandweer Nederland" and holds the ILT exemption for operational RPA use (12 Apr 2019) `6ddacc62`. TDV is the national drone specialism `95aff1c4`.
   - Prisons: the DV&O "beschikt over een eigen droneteam" `87ef0a12`.
   - ⚠ No police or NIPV course page saved.
4. **BVLOS and docks.**
   - ILT judges every flight on risk, the same for private and state operators, using "het in Europees verband gebruikte afwegingskader"; a permit can run longer if time, place and area stay the same; "Bij elke wijziging van één van de voorwaarden is een nieuwe afweging nodig" `9a8976ce`.
   - No Dutch rule names docks, dronebox or drone-in-a-box ⚠ (none found). The Dutch Drone Delta checklist with Rijkswaterstaat, NLR and Antea (Feb 2026) says existing rules "nog niet altijd goed" fit dronebox operations, and covers SORA, Remote ID, zoning plans, permits and foundations `c3b9bcdc`.
   - Police: ILT exemption for automated BVLOS tests around the former Twente air base `34a98d6a`; the next phase flies from "politiebureau Nijverdal" `555fc085`, `bbdefafc`. ⚠ The exemption date (4 Apr 2024) comes from search snippets.
   - Fire: Brandweer Twente flew a drone beyond sight from "the roof of the barracks in Glanerbrug" `c3b471eb`; Dronewatch calls it "een dronebox op het dak" and says it did not lead to a national roll-out `75e21186`.
   - Breda: permit from IenW for BVLOS tests from "één dronebox, van het type DJI Dock 2" (Jun 2024) `55ec3582`.
5. **Airspace.**
   - LVNL: drone flights in CTRs are filed through GoDrone; from 1 Sep 2026 also the military CTRs (Leeuwarden, Volkel, Gilze-Rijen, Deelen, Woensdrecht, De Kooy, Eindhoven, De Peel), assessed centrally `fe80360b`.
   - GoDrone gives "(pre-) approval of mission plans, NEVER a clearance"; the tower gives the clearance by radio `3cd20530`.
   - Police have exemptions for "veel no-fly zones"; DJI changed the geofencing on police request (2021) `1b49decd`.
   - State operator BVLOS needs "gecontroleerde omstandigheden" where all airspace users are electronically visible (Twente) `9a8976ce`.
6. **Camera and privacy.**
   - The data protection authority's camera rules (Stcrt. 2016, 4971) have a drone chapter: a drone camera "maakt eerder een grotere inbreuk op de persoonlijke levenssfeer dan een statische camera" `b5a52f49`.
   - Police did a gegevensbeschermingseffectbeoordeling (GEB) and a security check before buying DJI drones `f28de2ff`; images from the noodhulpdrone are deleted "na een korte tijd automatisch" `555fc085`.
   - Municipal camera surveillance runs on art. 151c Gemeentewet ⚠ (search snippets only). No municipal camera permission for police drones like Belgium's was found ⚠.
   - Breda: images only for "het oorspronkelijke doel" (alderman) `55ec3582`. Flevoland's security dock plan was checked against the AVG `c393dc14`.
7. **Dock site permits.** No rule found ⚠. The checklist lists "bestemmingsplannen, vergunningen, fysieke inrichting en veiligheid op de grond" `c3b9bcdc`. Docks sit on a fire station roof (Glanerbrug `c3b471eb`), business roofs (Flevoland `c393dc14`), a lock site (Kooysluis `c9c32fef`) or a trailer `b004c40c`.
8. **Civil operators.** ILT grants permits; commercial BVLOS permits carry "dezelfde (operationele) beperkingen als de staatsoperaties" `9a8976ce`. Commercial dock networks hold their own permits: in Veenendaal "de benodigde operationele toestemmingen voor deze locaties al zijn geregeld" `75e21186`.
9. **Public records.**
   - ROABL exemptions were published in the Staatscourant, e.g. the police Landelijke Eenheid (20 Dec 2018) `43ade320` and Brandweer Nederland (12 Apr 2019) `6ddacc62`. ⚠ The 2024 Twente BVLOS exemption was not found in the Staatscourant.
   - Tenders and awards: TenderNed and TED (block G) `a1fddf77`, `e6bd5ddb`, `9ae65f77`.
10. **Time to permit.** No figure ⚠. Breda: "een complex proces" `55ec3582`. Moving from hand-flown drones to a dock means a new ILT assessment `9a8976ce` and, in a CTR, a GoDrone mission plan plus tower clearance `3cd20530`. Veenendaal shows the shortcut: join a network that already has permits `75e21186`.
11. **Chinese drones: no ban, no exclusion; political words against them.**
    - 18 Nov 2021: "De Aanbestedingswet 2012 biedt geen basis om producten van het bedrijf DJI uit te sluiten" `1b49decd`.
    - Same day: police use DJI drones "alleen voor reguliere processen", not where "vertrouwelijke informatie wordt verwerkt"; "Niet kan worden uitgesloten dat deze beelden ... toch bij DJI en/of Chinese overheid terecht komen" `f28de2ff`. Police fly with DJI Smart Controllers, not the DJI app `1b49decd`. Rijkswaterstaat bought DJI drones in 2017 with its own data measures `88cb3d06`.
    - Defence: "Chinese dronefabrikanten een risico kunnen vormen"; use is "meestal niet mogelijk bij operationeel optreden" `1b49decd`, `88cb3d06`.
    - Procurement guidance: since 2018 there is "instrumentarium" for weighing national security risks; in 2021 the minister saw "geen reden tot aanscherping" `1b49decd`. On 13 Mar 2024 (Chinese routers at a safety region) the cabinet said policy requires "dat nationale veiligheidsoverwegingen meegewogen worden bij de inkoop", for central and local government `b5e559cb`.
    - 26 Nov 2025, Defence state secretary in a Kamer committee: "Eigenlijk is dat gewoon Chinese troep" and "Mijn advies zou zijn: koop geen Chinese rotzooi" `348e2293`. A spoken remark, not a decision.
    - ⚠ No motion, law or Rijksoverheid guidance banning DJI found (to Nov 2026).

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 5 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026).

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | Register van Overheidsorganisaties, organisaties.overheid.nl | BZK | Every public body by type, with parent | Free | Blocks only `/*/correctieformulier` | CSV export per list | `ffc17e69`, `22982e7b` (no drone) | Universe import | None |
| 1 | Accounts | CBS municipal lists, cbs.nl | CBS | Municipalities by year, mergers | Free | Crawl-delay 1; blocks error pages and annual plans | Excel | `3d6c373a` (no drone) | Universe import | None |
| 1 | Accounts | Laws: wetten.overheid.nl (Wvr annex, Politiewet) | KOOP (BZK) | Laws in force, all versions | Free | Allows all for `*` except search results, print, `/service/`; **forbids GPTBot, ClaudeBot, anthropic-ai** | XML in repository.officiele-overheidspublicaties.nl (no robots file, `404`) | `b1933f32` | Proof pages; large laws from the XML | None |
| 1 | Accounts | Agency sites: dji.nl, marechaussee.nl, meldkamersamenwerking.nl, ambulancezorg.nl, knrm.nl | Agencies | Structure, sites | Free | dji.nl, marechaussee.nl no rules; meldkamersamenwerking allows all; ambulancezorg blocks `/cms/`; knrm blocks admin paths | None | `d039cc4d`, `23c94cda` | Proof pages | None |
| 2 | Decision | Blad gemeenschappelijke regeling and Gemeenteblad, zoek.officielebekendmakingen.nl | KOOP | Mandate rules, purchasing policy | Free | Blocks only search results and `/noindex/` | PDF per notice; ⚠ SRU interface not tried | `fe3179e1` (no drone) | Saved search | None |
| 2 | Decision | Council information, openraadsinformatie.nl | VNG / Open State | Council papers | Free | Allows all but `/admin`, `/api/export/` | ⚠ API not tried | ⚠ none saved | Saved search ⚠ | None |
| 3 | Tender, award | TenderNed, tenderned.nl | PIANOo (EZ) | Dutch notices above and below threshold | Free | Blocks only CMS, login, search paths | Per-notice PDF (`/papi/…/publicaties/<n>/pdf`) | `a1fddf77`, `e6bd5ddb`, `9ae65f77` | A TenderNed tender connector ⚠ not set up | ⚠ API terms |
| 3 | Tender, award | TED, ted.europa.eu | EU Publications Office | Above-threshold notices | Free | robots.txt answered `202` (bot check), empty | Open search API (`ted-save.mts`) | `87ef0a12`, `da4a8423`, `4df6b5ad` | TED connector for NL ⚠ not set up | None |
| 3 | Complaints | Commissie van Aanbestedingsexperts; rechtspraak.nl | Commission; courts | Advice, rulings | Free | Commission: no rules; rechtspraak blocks only its side-jobs register | ⚠ | `a55034bc` (the decree) | Saved search ⚠ | None |
| 4 | Budget | rijksfinancien.nl (state budget); safety region budgets | Finance ministry; regions | Budget articles; regional budgets | Free | rijksfinancien blocks only `/core/`, `/profiles/`; veiligheidsregiogroningen.nl allows all | Open data on rijksfinancien ⚠ not tried; PDF | `e8c33032`, `631de470` (no drone line) | Saved search | None |
| 5 | Grants | Interreg Deutschland-Nederland; ISF scheme in the Staatscourant | Interreg; JenV | Projects, schemes | Free | deutschland-nederland.eu blocks only `/wp-admin/` | None | `6a941179`, `05f4956d` | Saved search | None |
| 6 | Permission | Staatscourant (ILT exemptions), IenW and ILT pages, LVNL, GoDrone | KOOP, ILT, LVNL | Exemptions, rules, CTR procedure | Free | ilent.nl no rules; en.lvnl.nl allows all (but a Cloudflare check on fetch); static-map.godrone.nl answered `400`; godrone.nl has no robots file (`404`) | None | `6ddacc62`, `43ade320`, `fe80360b` | Saved search on "ontheffing" in the Staatscourant | ⚠ Woo request for unpublished exemptions |
| 7 | Privacy, oversight | Autoriteit Persoonsgegevens rules; police pages on oversight | AP, Politie | Camera rules; police privacy | Free | politie.nl answers **`403`** to plain fetch, robots.txt included | None | `b5a52f49`, `aa9d526e` | Saved search; politie.nl through Firecrawl | Firecrawl credits |
| 8 | Parliament | tweedekamer.nl; officielebekendmakingen (Kamerstukken, Aanhangsel) | Tweede Kamer, KOOP | Questions, answers, letters, motions | Free | tweedekamer.nl blocks only `/zoeken/`, admin and CMS paths | Tweede Kamer open data ⚠ not set up as a feed | `1b49decd`, `98d1c0cf`, `5accad05` | Saved search | None |
| 9 | Training | NIPV (archief.nipv.nl), police pages | NIPV, Politie | Guides, team pages | Free | archief.nipv.nl and nipv.nl return an empty robots file | None | `3e27b01e`, `b0b8ca3d` | Saved search | None |
| 10 | Events | VNG practice examples; Amsterdam Drone Week; Unmanned Valley | VNG, organisers | Programmes, cases | Free | vng.nl blocks only `/core/`, `/profiles/`, readme files; amsterdamdroneweek.com serves an HTML page, not a robots file | None | `72301c90`, `5087192a` | Saved search; event pages | None |
| 11 | News | dronewatch.nl, securitymanagement.nl, suasnews.com, hartvannederland.nl, bright.nl, nltimes.nl, nhnieuws.nl; Google News | Media | Articles | Free | dronewatch blocks only `/wp-admin/`; securitymanagement blocks PDFs; suasnews Crawl-delay 45; hartvannederland blocks query strings; nltimes answers `403`; nhnieuws Crawl-delay 7, `ai-train=no`; Google News allows only home, topics, stories and forbids ClaudeBot and GPTBot | Google News; ⚠ newsroom RSS not checked | `75e21186`, `55ec3582`, `95aff1c4` | Google News; Dronewatch as a newsroom feed ⚠ | None |
| 12 | Dealers | Dutch Drone Group, Dronestars, Skytools, COBBS (via awards); DroneLand; Dronebotics | Companies | Customers, products | Free | nl.dronebotics.nl blocks only `/wp-admin/` | None | `e6bd5ddb`, `5c812d8b` | Saved search | None |
| 13 | Competitors | Avy (avy.eu), Dronebotics network, Trigion | Companies | Use cases | Free | avy.eu allows all | None | `86776446`, `757c1618`, `c393dc14` | Saved search | Ask Avy and Dronebotics |
| 14 | Job ads | **not found**: no job ad saved ⚠ (candidates: werkenbijdepolitie.nl, werkenvoornederland.nl, not searched) | | | Free | ⚠ | ⚠ | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | robots.txt returned `404` | Wayback API | ⚠ none needed yet | Fallback in the collectors | None |
| 16 | Programmes | Drone2Go reports, open.rijkswaterstaat.nl; rijkswaterstaat.nl news | Rijkswaterstaat | Annual reports, POC results | Free | open.rijkswaterstaat.nl **blocks `/publish/pages/*`** (where the reports sit) for `*`; rijkswaterstaat.nl blocks `.aspx` and search | PDF | `9cf42920`, `04d27ca2`, `c9c32fef` | Saved search | None |

Other hosts fetched: rijksoverheid.nl and nctv.nl (no rules), pianoo.nl (blocks `/core/`, `/profiles/`, admin), cbs.nl (above), staatsbosbeheer.nl (blocks some named bots and search), zuid-holland.nl (blocks `/aspx/`), twente-airport.nl (allows all), iplo.nl (blocks PDF export paths), kustwacht.nl (Crawl-delay 10, blocks `/wp-admin/`), schiphol.nl (blocks search and flight filters), unievanwaterschappen.nl (allows `*`, forbids ClaudeBot, GPTBot and other AI bots, `ai-train=no`), data.consilium.europa.eu (`404` page), eur-lex.europa.eu (`202`, bot check), a.storyblok.com (`403`).

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Dutch only; no Frisian drone page found ⚠.

**Compared with the app's Dutch list today** (`src/modules/collectors/rules/keywords.ts`, built from Belgian pages): drone: drone, drones, onbemand; dock: drone-in-a-box, dronestation, dock, dronehaven, dronenetwerk, autonome drone, automatische drone, first responder, eerste hulp; agency: politie, brandweer, veiligheidsregio.
- Seen on saved NL pages: drone, drones, onbemand(e), drone-in-a-box `c393dc14`, dock `5c812d8b`, dronenetwerk ("een dekkend dronenetwerk") `04d27ca2`, automatische drone `34a98d6a`, politie, brandweer, veiligheidsregio.
- **Not seen on any saved NL page:** dronestation, dronehaven, autonome drone ⚠.
- Seen, but not in the drone sense: "first responder" appears inside "Drone as First Responder (DFR)" `757c1618` and as ambulance first responders (people) `4faafb69`; "eerste hulp" appears only as first aid `5bcc6e73`, `631de470`. Suggest dropping "eerste hulp".
- Missing from the app list and seen often: dronebox, droneboxen, droneboxnetwerk (below).

1. **Drone:** drone, drones `1b49decd`; dronebrevet `b0b8ca3d`; dronevliegers `c256350d`; droneteam `87ef0a12`; noodhulpdrone `555fc085`; politiedrones `fae947f7`; op afstand bestuurde luchtvaartuigen, RPA, RPAS `43ade320`; onbemande luchtvaartuigen `9a8976ce`; UAS, Unmanned Aircraft System `87ef0a12`; Onbemande Luchtvaartuigen (police unit) `aa9d526e`. ⚠ dronepiloot, verkenningsdrone: not seen.
2. **Dock:** dronebox, droneboxen, drone-in-a-box, drone docks `c393dc14`; drone docking stations, DiaB `c3b9bcdc`; docking station `55ec3582`; dockingstations, droneboxnetwerk `757c1618`; drone-in-the-box `04d27ca2`; dock `5c812d8b`; base station (English RWS page) `c9c32fef`. ⚠ dronehaven: only a Rotterdam street name (not saved). ⚠ dronestation, dronedock: no Dutch hits.
3. **DFR:** "Drone as First Responder (DFR)" `75e21186`, `757c1618`; automatische drone, "automatisch vliegen buiten het zicht van een piloot" `34a98d6a`; "waarschijnlijk al eerder ter plaatse" `bbdefafc`; "drones automatisch uitvliegen" `75e21186`. ⚠ "drone eerst ter plaatse", "drone als eerste responder": not found.
4. **DJI as written:** DJI-drones, Smart Controllers van DJI, Da Jiang Innovations `1b49decd`; DJI Dock 2 `55ec3582`, `c3b9bcdc`; DJI Dock 3, DJI Docks `5c812d8b`; DJI Matrice 4TD `c393dc14`; DJI Dock `eab0f8c2`. ⚠ Matrice 30(T): search snippet only. **Never confuse:** "DJI" as Dienst Justitiële Inrichtingen `28953fd7`, `87ef0a12`.
5. **Competitors and dock players:** Avy, Aera `86776446`; Dronebotics, Dronebotics Commando Centrum `5c812d8b`; Trigion `c393dc14`; Bredata `55ec3582`; Drone2Go `c9c32fef`.
6. **Agencies:** Landelijke Eenheid `43ade320`; meldkamer, centralist, basisteams `bbdefafc`; politiebureau `555fc085`; Meldkamer Midden-Nederland, brandweerpost, Team Digitale Verkenning (TDV) `75e21186`; veiligheidsregio `95aff1c4`; Brandweer Nederland, Instituut Fysieke Veiligheid `6ddacc62`; Dienst Justitiële Inrichtingen, Dienst Vervoer en Ondersteuning (DV&O) `87ef0a12`; Douane, FIOD, NVWA, ILT, RWS `a1fddf77`; Kustwacht `04d27ca2`; boa's `5accad05`; PI Vught `28953fd7`; regionale ambulancevoorziening (RAV) `5bcc6e73`; Marechaussee `5985d10e`.
7. **Procurement:** Aanbestedingswet 2012, raamovereenkomst, Europese aanbesteding `1b49decd`; Niet-openbaar `9ae65f77`; perceel `a1fddf77`; marktconsultatie `00ed63b4`; enkelvoudig onderhands, meervoudig onderhands `aa5169f7`; Mandaat- en Volmachtregeling `fe3179e1`; innovatiepartnerschap `e4f3f8ff`. ⚠ nadere opdracht, vooraankondiging: not seen on a drone page.
8. **Decision and budget:** motie, "verzoekt de regering" `5accad05`; Aanhangsel van de Handelingen `9a8976ce`; verslag van een wetgevingsoverleg, incidentele suppletoire begroting `348e2293`; wethouder `55ec3582`; ontwerpbegroting, zienswijze `c9343be4`; kaderbrief `631de470`; inwonerbijdrage `631de470`; algemeen bestuur, dagelijks bestuur `b1933f32`. ⚠ begrotingswijziging: no drone page saved.
9. **Permission:** ontheffing, Operationeel Handboek `c256350d`; landelijke ontheffing `aa9d526e`; BVLOS, staatsoperaties, beschikking `9a8976ce`; RPA-L, ROC `43ade320`; SORA, ILT-Luchtvaartautoriteit `c3b9bcdc`; vergunning `55ec3582`; GoDrone, mission plan, clearance, CTR `3cd20530`, `fe80360b`.
10. **Counter-drone (keep apart, not DFR):** bestrijden van onbemande luchtvaartuigen (drones), Tijdelijk beleidskader voor de bestrijding van drones `0c811633`; dronedetectiesysteem, counterdrone `28953fd7`; antidronesystemen, antidronemaatregelen `348e2293`.
11. **Events:** congres `72301c90`; "Drones in de gemeente" (Unmanned Valley, Katwijk, 27 Jun 2024) `55ec3582`. ⚠ beurs, symposium: not seen.

## I. Market context
1. **Drone and dock users** (docks only with dock words or a dock-only aircraft on the page):

   | Body | What | Dock maker | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Gemeente Breda (Bredata), with police and fire involved | BVLOS tests on Hazeldonk from one dronebox shared by several bodies, Jun 2024; VNG lists the project as 2025 | **DJI Dock 2** | Trade press for the hardware; VNG page for the project | `55ec3582`, `72301c90` |
   | Rijkswaterstaat with Provincie Noord-Holland and NDW (Drone2Go) | Remote incident drone from a "base station at Kooysluis", Den Helder, since Dec 2025 | **DJI Dock 2** per Dronewatch; the RWS page names no maker | RWS page plus trade press | `c9c32fef`, `c3b9bcdc` |
   | Meldkamer Midden-Nederland, brandweerpost Veenendaal, TDV, NIPV | Fire DFR pilot on Dronebotics' private dronebox network on five business parks, from Jun 2026 | Dronebotics says "Voor drone beveiliging werkt Dronebotics met DJI Docks"; ⚠ the pilot pages do not name the hardware | Vendor plus trade press | `757c1618`, `75e21186`, `549b80cf`, `5c812d8b` |
   | Brandweer Twente | BVLOS drone on the roof of the Glanerbrug station; no national roll-out | ⚠ not named | Airport page plus trade press | `c3b471eb`, `75e21186` |
   | Politie, Nijverdal | "Noodhulpdrone": one winged drone, five pilots, twelve months, TNO evaluation | ⚠ not named on police pages; Avy's DFR claim with "a Dutch regional police force" is unconfirmed as this trial | Police pages; Avy link unconfirmed | `555fc085`, `bbdefafc`, `86776446` |
   | Drone2Go (RWS, Politie, fire and NIPV, ILT, NVWA, Douane, Kustwacht) | Shared network plan; "drone-in-the-box"; a dronebox at Stellendam | ⚠ not named | RWS annual report 2024 | `04d27ca2` |
   | NVWA | "droneboxen" for nature monitoring | ⚠ | Trade press | `c3b9bcdc` |
   | Stichting Beveiliging Bedrijventerreinen Flevoland (private) | Eight droneboxes on business roofs, run from Trigion's control room with a live link to police | **DJI Matrice 4TD** (dock-only aircraft) | Trade press; not a public body | `c393dc14` |
   | Business parks in Zwijndrecht | Dronebotics dronebox system; tipped off police (May 2026) | DJI per Dronebotics' general claim ⚠ | Trade press; private | `194749d8`, `5c812d8b` |
   | Drone Class (flight school) | First DJI Dock in the Netherlands, Aug 2023 (advertorial) | **DJI Dock** | Weak | `eab0f8c2` |

   **Plain drones (no dock):** Politie: about 60 drones and 556 flights in 2019 (press, 2020) `865d00d1`; "ruim honderd DJI-drones" (press, 2021) `3a043d67`; DJI drones for forensics, crash analysis and public order `f28de2ff`. Fire: TDV 330 call-outs in 2023 `95aff1c4`. Six Rijk services: shared framework, about 285 drones `a1fddf77`. Dienst Justitiële Inrichtingen (DV&O): 12 UAS plus up to 15 more `9ae65f77`. Rijkswaterstaat: DJI drones since 2017 `88cb3d06`.
2. **DJI dealers and integrators:**
   - Dutch Drone Group B.V.: police framework, 1,500,000, signed 1 Dec 2021, five bids `e6bd5ddb`; also in both lots of the Rijk framework `a1fddf77`. ⚠ That it is the "Nederlandse leverancier" of the police DJI drones named in Nov 2021 `1b49decd` is likely but not stated.
   - Dronestars B.V. and Skytools b.v.: lot A of the Rijk framework `a1fddf77`.
   - COBBS Industries B.V.: the prison drone team UAS, 1,000,000 `9ae65f77`. ⚠ Maker not named.
   - DroneLand (Almere): "de grootste DJI Enterprise-dealer in de Benelux" (advertorial) `eab0f8c2`. ⚠ No public-body award found.
   - Dronebotics (Veenendaal region): DJI Docks with its own software; the data "in Nederland blijft" `5c812d8b`, `b004c40c`.
3. **Competitors and dock networks:**
   - **Avy (Amsterdam):** Aera plus dock, DFR "with a Dutch regional police force" and fire services `86776446`; fire page `4b3fff24`. ⚠ Contract terms not found.
   - **Dronebotics:** DJI Dock network, now carrying the Utrecht region pilot. Who pays: "made possible in part by entrepreneurs" of the local business club `549b80cf`, `757c1618`. ⚠ No end date or renewal found.
   - **Trigion:** runs the Flevoland docks from its control room `c393dc14`.
   - **Switching windows:** the noodhulpdrone trial is twelve months `bbdefafc` ⚠ start date not on the page; the Rijk framework from 1 Aug 2023 `a1fddf77` ⚠ duration not parsed; DV&O UAS 48 months plus three 12-month extensions `9ae65f77`; police framework from 1 Dec 2021 `e6bd5ddb` ⚠ end date not parsed.
4. **Bodies, events, media:**
   - Bodies: NIPV (TDV, licence holder for fire) `95aff1c4`, `6ddacc62`; Dutch Drone Delta `c3b9bcdc`; Drone2Go `04d27ca2`.
   - Events: "Drones in de gemeente", Unmanned Valley Katwijk `55ec3582`; Breda congress on the Hazeldonk lessons `72301c90`. Amsterdam Drone Week "will no longer take place" `5087192a`. ⚠ DroneHorizon and the Intertraffic drone day not saved.
   - Media: Dronewatch `75e21186`, Securitymanagement.nl `95aff1c4`.
   - DJI trained Dutch firefighters and paramedics in Enschede (2017) `0655bec8`.
5. **Parliament:**
   - 2021 DJI questions: SP `1b49decd`, VVD `f28de2ff`, PvdA `88cb3d06`; related `60168207`, `8852ca68`.
   - State operators and BVLOS (2024) `e1eea61d`, `9a8976ce`, `98d1c0cf`.
   - Motion of 23 Sep 2025: talk to the safety regions about "extra inzet van drones in het buitengebied" `5accad05`.
   - Open questions (Sep 2026): police drones for traffic fines `6da02ebb`; police drone surveillance `194a73e3`; answers postponed ⚠.
   - Counter-drone (not DFR): temporary policy framework of 19 Dec 2025 `0c811633`; drones at PI Vught `28953fd7`; Defence budget debate `348e2293`.
   - ⚠ No current police fleet count from parliament; the 2019 figure is press `865d00d1`.
6. **Price benchmarks** (all purchases, excl. btw):
   - Rijk framework: lot A drones, accessories and peripherals 4,505,451; lot B maintenance 331,293; total 4,836,744; about 285 drones `a1fddf77`. ⚠ About 15,800 per drone incl. accessories is our division, not on the page.
   - Police drone framework: 1,500,000 (estimate and award), Dec 2021 `e6bd5ddb`.
   - DV&O UAS: 1,000,000 for 12 plus up to 15 UAS over up to 7 years `9ae65f77`.
   - Police fleet insurance (helicopters and drones): estimate 1,000,000 `4df6b5ad`; market consultation on drone insurance, 2023 `00ed63b4`.
   - ⚠ No dock price, rental price or DFR service fee found on a Dutch public page. Dronebotics rents a DJI Dock 3 trailer, no price `b004c40c`.
7. **Dealer channel:** bodies buy through EU tenders with Dutch resellers holding frameworks; the 2021 answer says DJI could not be excluded `1b49decd`. Shared frameworks (six Rijk services on one contract) are the norm for central government `a1fddf77`. Docks so far arrive as a service from a private network (Veenendaal) or under a pilot permit (Breda), not by tender ⚠.

## J. Gaps and owner decisions
1. **Caribbean Netherlands, in or out?** KPCN (police), the island fire corps and the prison in Caribisch Nederland are separate buyers outside the EU and outside the national Politie `5b6ab78a`, `dadfcb12`, `d039cc4d`. Recommendation: out for now.
2. **Veenendaal hardware.** Which dock does the Utrecht region pilot use? Dronebotics says in general it works with DJI Docks, but no pilot page names the hardware. Ask Dronebotics or the region; if DJI, Veiligheidsregio Utrecht is a lead candidate.
3. **Noodhulpdrone hardware.** Which aircraft and dock does the police Nijverdal trial use, and is Avy the supplier? Ask the police, or file a Woo request (Wet open overheid).
4. **ILT exemption records.** The 2024 Twente BVLOS exemption and any dock exemptions after 2019 are not in the Staatscourant. A Woo request to ILT would give the list of state and dock exemptions.
5. **ROABL decision.** IenW's decision on the ROABL after Q3 2024 was not found. Ask IenW, or keep watching the Staatscourant.
6. **politie.nl answers 403** to plain fetch (robots.txt included). Some pages were saved anyway. Should we spend Firecrawl credits on the police organisation and news pages?
7. **Breda confirmation.** Get Breda's own words (council paper or city page) on the DJI Dock 2; today it rests on Dronewatch.
8. **Tender connectors for NL:** TenderNed (per-notice PDF and API) and TED, in Settings › Data sources ⚠ (not set up).
9. **Approve the Dutch word list** in H; remove "dronestation", "dronehaven", "autonome drone" and "eerste hulp" from the app list unless a Dutch page shows them; add dronebox, droneboxen and droneboxnetwerk.
10. **Not reached:** legal form of each RAV; KMar brigade count and Defence buyer; signing limits in the other 20 safety regions and in large cities; the VNG model purchasing policy; internal police signing limits; other regions' cost keys; Reddingsbrigade count; job ads.
11. **Bodies outside the account list for now:** company brigades (bedrijfsbrandweer), private dock networks (Flevoland, Zwijndrecht), Natuurmonumenten and landscape trusts.
12. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not usable or not used (do not cite):
- List dropped by the cleaner, replaced by a text save: `720c5cbe` Provincies, `35a61dc2` Politie, `3f49e286` Waterschappen, `3cd24d2b` Agentschappen, `b4e0c4a8` ZBOs (organisaties.overheid.nl); `136aa7bf` knrm.nl stations page.
- Too short (the reader keeps only the start of very large wetten.overheid.nl pages; replaced by XML saves): `1a33b4e5` Aanbestedingswet, `9f20b5aa` Aanbestedingsbesluit, `a3f59c26` ADV.
- Error page: `2ff42a95` wetten.overheid.nl ("Wetten.nl | Fout").
- Unreadable: `2aef7c9b` twente.com; `f92752ec` nhnieuws.nl (Kooysluis follow-up). Landing page only: `8b3af672` open.rijkswaterstaat.nl Drone2Go.
- TED notices with title only (old forms, Politie "Non-piloted aircraft"): `3c512bc0` 408068-2019, `7be78c63` 349340-2020, `0e9347be` 606742-2020; `997ad135` 284700-2021 (Gezamenlijke Brandweer, no text); `c1ecb81d` 24339-2023 and `3982af03` 522371-2023 (customs notice and award, superseded by TenderNed `dddc2c30`, `a1fddf77`).
- Not needed above: `6437ce3e` LVNL UTM tool tender (Oct 2026); `e2bfc776` Kamerbrief of 3 Oct 2025 (one drone mention, air-raid alerting).

## Full page ids
Every id cited above, in full (sorted):
```
006947de-5260-4d33-b8bb-2cf2e2f43e53 00ed63b4-0e32-41df-a56c-836f833b0746
01375166-9667-4c47-b39f-4740abd120bb 03fcd139-316a-434f-a6b7-6e6f99217624
04d27ca2-a608-41e6-b6d7-9e5e34c4e111 05f4956d-d8d2-42be-a799-a8e5b2945fd9
0638bfa8-14ae-47a1-b28a-2b91017ece41 0655bec8-655a-4217-b3d5-6b963fa4a236
0c811633-e365-41a0-b826-3205b80b53fe 0dcce776-22ac-4a62-bd43-0898bbdfa910
0fb4df0c-9d56-4444-bbca-2498deb50da5 140305bc-16b6-4a36-a6e8-fd13a5dfc922
147c18bf-6ad0-4366-8a7d-2a8cc8b68c9d 148085cf-71e5-4dc4-a150-b7db43d53d15
1492c163-5edf-4624-b9b9-7f24a34ece2f 194749d8-07cf-4f38-ac5a-da95aecac941
194a73e3-2e7d-4a6b-93be-26f6213842be 19f51ea1-ea63-429e-94a5-ecaccbf0f730
1b49decd-b206-4c85-97dc-777a6bb8d5f9 1db3f25e-56fc-4a48-9c1f-ba63332571a0
21191328-a473-457e-94bf-961c670189ce 22982e7b-0ad6-497b-a195-33561464a9cf
23c94cda-3b59-4c5e-95cd-12d49cba39a4 28953fd7-33d0-426f-9ebf-3ff9a8824367
33866f16-d41b-4090-9470-dfcb2c42f435 33f19a88-fdd7-4019-b12b-503ffed7ec81
348e2293-09ff-4ae5-a61c-c3794a3306ff 34a98d6a-5e25-44ea-bd46-7f17035bff80
34b9ad88-2869-49cc-bc1a-bf5d85b40438 35f5c1f9-d0fe-437c-91c7-32d9b5ec63b8
39c02a9b-4918-44de-8bf0-03aac96b2584 3a043d67-56b5-4fb6-96b0-895f7767eadd
3a925daf-83c6-4f8b-99d5-d0e3626b6830 3cd20530-66fb-49b1-80d0-5adfdd7b1914
3d6c373a-a296-4bff-b878-1d30d8b360e5 3e27b01e-0dcd-40c5-8497-1fe33c100fd9
43ade320-35d4-4b85-b3ab-191e080151f4 44314a71-422c-4477-8786-0ad7f116b2a0
4b3fff24-d5eb-4867-afc5-699fa2484618 4b655df6-09f1-4dee-aa26-00926281a343
4df6b5ad-a364-4aed-a5f8-67e16ef89fca 4f0d38ac-7d81-43c8-8295-72882f296164
4faafb69-0ee8-4dd8-827b-cfaeb34b8cbe 5087192a-407d-4a86-b15c-912f5c32dbfb
549b80cf-6f88-43f6-99cf-5c61733ffff7 555fc085-c7d3-4aa8-bf37-1a48f3316a69
55ec3582-6e3b-49d9-837b-caa78f48db10 561baf55-1af5-424a-97ca-8cad3855a389
57b664b0-260d-4b1b-825b-a4674cb4eae7 5810bf40-379c-49c0-bdb7-4df4c0873b7c
5985d10e-f4d7-4300-8ce9-7fc4a6537724 5accad05-6500-4d94-ad9e-7a5344b3e780
5b6ab78a-94ab-4c21-bd3e-935a2249febb 5bcc6e73-5ce3-4fae-b6b5-5cb63e3d0116
5c812d8b-c367-4481-be68-4000c877e309 5d8fab07-f727-42a2-b89a-56a4a60a0da4
60098a78-057e-4d8d-97b9-b44e7dab3a38 60168207-d9c7-4c2c-b9bf-6ce5411ef1c0
6226a39b-7abf-4e3d-b6ae-f6c0f5d27f9b 631de470-b2d6-4fb2-a4d4-bada4abb3cb9
65f49882-fc9d-409a-b545-6e02cdb95225 67126f08-b491-4a21-9852-e9f2bc504ffb
6a941179-ed6d-4b40-a643-b9c1c8bee7dd 6ab1001b-a524-4432-86c7-04038f7ef809
6da02ebb-2b23-428f-9fab-49b0de58775f 6ddacc62-11cf-47bb-956c-d5933f6029f3
6f8cad41-b4fc-4b70-b61c-32e7f5ee0d3b 701c4755-c9ea-458b-bf2c-a3e5ad914604
70c1acb4-8be8-4d0f-8378-530912dd2ba7 72301c90-1019-49fd-a6d3-8da5f810573a
73010a72-ee17-43dc-9339-301454eb28c6 749e7d7d-5a5b-4a7a-918e-e31b9340eab2
757c1618-2f07-4f8e-b7ae-8ed7f616ed5a 75e21186-aa7a-4ca7-818e-1bb878ba673e
865d00d1-bb65-4a2e-bc62-4dcc90653042 86776446-0f4f-4289-a551-2bd590aaa616
87ef0a12-1e00-477d-a7f5-6d347714f5bb 8852ca68-c61e-4331-b2a8-b31494337717
8854fa6e-64bf-4dc4-b37d-652fc44859ec 88cb3d06-80a1-481a-9aa1-393331a509d9
8eddad0e-cc4a-49bf-8499-86a8817491e1 8f49999f-d70d-4b64-92d9-b352194fe328
925a834e-3a40-4dc5-a6a5-37c6553ac179 93985b53-f812-4115-8faf-e28d7836888e
95aff1c4-b833-4ee4-af9f-cd917a872211 98d1c0cf-b12a-43bd-862f-4fd5f7b995af
9a829a27-1a4f-41a4-8b3d-bf4652460b27 9a8976ce-5f07-4145-964f-1514e731bf0f
9ae65f77-c946-4671-bfb6-4c75264e0b10 9cf42920-ad84-4ecc-a9c8-5677410ec8d4
9ea5924c-7e93-4d34-8cf3-a5f4664d7486 a15f40b1-f29f-4e9a-86bc-f058dd69489c
a1fddf77-5c6c-4aff-8676-991343cbe6ba a55034bc-0237-4a84-b9ab-4748ee90b704
a5c610f6-392e-4857-80d7-cfa1e8cbe4f0 a6dab033-271b-44cd-97b0-6eaa5e25cb31
a8d3bdb2-28e7-43a5-8e6d-4b3530ac3c30 a9646588-419f-4a81-b2a2-ec736225506a
aa0c3287-2698-46f1-9b51-7d0d025b6682 aa5169f7-7b1b-4929-a399-23df9860949b
aa9d526e-85a2-4758-b713-fb85c1ffda3a aaad0309-952c-4e3a-9f6e-8483af423559
ad548217-e553-4c36-b2ce-fb4667ddf56c b004c40c-aba0-49f3-87b1-491a318c97f8
b0b8ca3d-0280-47c3-84c9-518d800ce31a b1933f32-8a80-4522-a8f1-5ad8fa7a407a
b5a52f49-7abf-475e-8ccb-106c428edbf4 b5d8a041-25ff-48b5-a7f6-51d0cee0c877
b5e559cb-8b48-4fb3-aeeb-588be18f2239 bbdefafc-5232-41b8-a49e-13d2220eb4eb
bee92824-f71c-4668-8a21-b923d06c5464 c256350d-c707-4280-9433-d91b6f957245
c393dc14-87fe-4b21-9de6-c3f2c403afad c3b471eb-4e38-46fd-ac39-b8a97c7ecdd8
c3b9bcdc-2c0f-40c9-b3e8-4163bf16abe0 c5e93291-8a73-4ef5-9507-7679d9f704c0
c9343be4-3de0-408e-b699-b5d6ff05f4f6 c984fc42-b648-45ea-8579-10dea3a78743
c9c32fef-7489-4d57-8618-e6a003777fb3 cbfb80d8-aff6-4b35-adf8-8d614524e99a
ceb4fc47-1d17-4546-b309-6ea63ace3173 cfaab549-122a-4cec-97a9-e75f3ee6b668
d039cc4d-9f8a-4d2a-8413-2de2a701b22f d3f055a0-b1ef-4479-bffa-47d93f518348
d6dc37fe-8dd7-48ab-908a-db7b97d5caf0 da4a8423-094b-4724-ad6c-4babcb530be4
dadfcb12-0606-4a93-81e5-7fb90143e3d9 dd0c0bb3-2f4c-41d6-a246-c984a863fdcc
ddc5c792-2d16-4627-80c8-d4922cebf8b6 dddc2c30-38f8-4da0-b8c3-183a5e25ddde
e1eea61d-0221-4ee5-9645-009b74df91cd e3b19b04-2d3b-43a6-a0ca-70360b98e60c
e4f3f8ff-a7d7-4be2-9255-4d2a083e8dde e68c9ead-f26c-4721-87d9-cccf16d14fb6
e6bd5ddb-2e9b-4cfa-8fc7-58ed84b9f751 e8c33032-f81d-41c5-a08d-fbbbc2facaef
eab0f8c2-9473-482b-b7e7-8c4310d2517f ec9b0485-693f-47de-b0be-600605be939f
f0e56cf4-4050-45d7-9061-c96933287990 f28de2ff-e449-4be3-bcfc-469a4fb8104d
f663230e-ba69-4fc4-b97c-604d6630a158 fae947f7-f586-4778-a520-4daf5146c7df
fc8aaef5-75ab-48d1-9059-dd755f2045b2 fd179134-9d88-43e8-86c7-83454ee68a6e
fdab4d2d-b8ed-4b04-a173-f778e2c45ce1 fe3179e1-b3bf-4f7a-a284-59cb3056af34
fe80360b-4cb3-4ee5-a73f-541bb65d880c ffc17e69-abc5-43dd-9b8b-cf55841627c5
```
