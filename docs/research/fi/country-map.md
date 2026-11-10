# Finland: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 5 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show FI <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are EUR as printed on the page, excluding VAT ("ilman arvonlisäveroa", alv 0 %) unless a line says otherwise. Laws are saved from Finlex open data (consolidated XML, `opendata.finlex.fi/.../statute-consolidated/<year>/<nr>/fin@`) or from the Finlex statute PDFs (`finlex.fi/api/media/statute/<id>/mainPdf/main.pdf`); the Finlex HTML pages save as empty shells. Some PDF quotes break across lines or columns in the saved text.

## Summary
- **The police run two drone-in-a-box trials, and the official wording is DFR.** Polamk's "Drone in a box" project puts a "sääsuojattu telakointiasema" (weather-proof docking station) on the Polamk roof in Tampere, "jota etäohjataan Sisä-Suomen poliisilaitoksen tilannekeskuksesta" (flown from the Sisä-Suomi police situation centre), and says "drooni voi toimia ensipartiona" (the drone can act as the first patrol) `9f474b13`; the project runs from "elokuu 2025" to "joulukuu 2026", is copied to "Kaakkois-Suomen poliisilaitoksen testialueelle" and uses no outside money `7f49585a`. In Kouvola (Kaakkois-Suomi) "Koekäytössä olevaa droonia säilytetään laatikossa Kouvolan pääpoliisiaseman katolla", in use "loppukesästä" 2026 `d84afe1f`, `bdc7dfc6`, `f1c6677f`. **No saved page names the dock maker** ⚠.
- **Skydata Oy is the likely supplier, not proven.** Its "Skybox" is a "drone-in-a-box" service "joka perustuu DJI Dock 3 drone latausalustaan", with "Flytbase hallintaratkaisu" `72521d49`, from "3 290 € / kk" `7a0b1f98`; it rents DJI DOCK 2, DJI M350 RTK and Skydio X 10 `f74939a5`. It won the police and Customs "Kuvauskopterit varusteineen" (2023) `cf3b7fdb`, the police "UAS- laitteet puitejärjestely" (2026, with Mikkelin Valokuvausliike and Lidarite) `7dfb20ba`, `cfbc58ab` and the border guard "UAS I1" (Dec 2025) `110d8508`; its reference list names Poliisiammattikorkeakoulu and Poliisihallitus `b3e6121c`. ⚠ No notice names the brand delivered, and no saved page states that Skydata is an authorised DJI dealer.
- **No rescue-service dock found.** Rescue drones are hand-flown (Lapin pelastuslaitos, "noin 8 000 euroa kappaleelta" `615d7082`; Helsinki, "kolmella asemalla" `075d3435`). The only docks on saved pages are RumbleTools' Skynest at the Port of Hanko `17e0b1a0` and a research fleet for universities and SYKE `5b9136d1`. Interest exists: a Palopäällystöpäivät 2026 talk on "Drone-in-a-Box (DIB)" with Varsinais-Suomen pelastuslaitos and Polamk `a01a2d16`.
- **Police, border guard, customs and rescue drones are state aircraft under Traficom OPS M1-35.** The Aviation Act 864/2014 covers aircraft used for Customs, police, border guard "tai pelastustoimen tehtävien suorittamiseen" `19a9d252`; OPS M1-35 "Valtion miehittämätön ilmailu" is in force from 1.1.2022, "toistaiseksi" `b730447b`. Normal flying is VLOS or E-VLOS (5.5); BVLOS only near obstacles, in a reserved area, or with a Traficom "poikkeuslupa" (6.1) `b730447b`. No rule names a dock ⚠.
- **No civil ban on Chinese drones; one security hook is new.** The Defence Forces no longer use DJI: "ettei Puolustusvoimissa ole enää käytössä DJI:n lennokkeja" (Kaleva citing HS, 2023) `d9e14a27`. No such line for police, rescue or border guard was found ⚠. Risk: since 18 Jun 2026 a buyer may exclude a bidder when "kansalliselle tai paikalliselle turvallisuudelle aiheutuva riski olisi ilmeinen" (hankintalaki § 81, point 12) and may set security conditions (§ 71) `a929b7ac`. ⚠ No drone case seen.
- **Fire and EMS buyers are the 21 wellbeing services counties plus the City of Helsinki** (since 1 Jan 2023) `1f578564`, `55fb0193`, served by 21 rescue services `b57966b5`. Rescue chiefs sign alone: "alle 500 000 euron" (Itä-Uusimaa) `7dedfff6` to "enintään 1 M€" (Pohjois-Savo) `5b984ba0` and 1 million (Kanta-Häme) `fd279f8f`; framework call-offs "ilman euromääräistä rajoitusta" (Vantaa ja Kerava) `90000f01`. Thresholds: national 60 000 euroa for goods and services `8d967ea8`; EU 140 000 euroa (central state) and 216 000 euroa (others) from 1 Jan 2026 `c9e99944`.
- **Åland: recommend out.** Own police ("egen polismyndighet") `8a532771`, own rescue law and two rescue authorities `cd136d35`, not a wellbeing county `f0e0392d`, outside the EU VAT area `5d3d0d8e`.
- **Recommendation: Finland is a real DJI dock lead country for police and rescue, most likely through a partner that already builds on FlytBase.** The national police are testing docks with a DFR purpose `9f474b13`, `d84afe1f`; the likely supplier offers a DJI Dock 3 service on FlytBase `72521d49` and holds the police and border guard frameworks `cfbc58ab`, `110d8508`; there is no civil DJI ban `d9e14a27`; rescue chiefs can buy a dock on their own signature `7dedfff6`, `5b984ba0`. **To confirm before any lead counts as Confirmed:** the dock maker at Polamk and Kouvola (ask Skydata through our partner channel), whether the police will buy docks after Dec 2026 `7f49585a`, and whether any buyer uses § 81 point 12 against DJI `a929b7ac` ⚠.

## A. Country basics

### A1. Languages
- **National languages:** Finnish and Swedish ⚠ (Kielilaki 423/2003 is the source, but its Finlex page saved as an empty shell; the constitution was not saved).
- **Bilingual municipalities 2023 to 2032** (Valtioneuvoston asetus kuntien kielellisestä asemasta, 1385/2022; "Tämä asetus tulee voimaan 1 päivänä tammikuuta 2023 ja on voimassa vuoden 2032 loppuun") `82d3bbf2`:
  - Uusimaa, Finnish majority: "Espoo, Hanko, Helsinki, Kauniainen, Kirkkonummi, Lapinjärvi, Lohja, Loviisa, Myrskylä, Porvoo, Sipoo, Siuntio ja Vantaa"; Swedish majority: "Inkoo ja Raasepori" `82d3bbf2`.
  - Varsinais-Suomi: Turku (Finnish majority); "Kemiönsaari ja Parainen" (Swedish majority) `82d3bbf2`.
  - Kymenlaakso: Pyhtää (Finnish majority) `82d3bbf2`.
  - Pohjanmaa: "Kaskinen ja Vaasa" (Finnish majority); "Korsnäs, Kristiinankaupunki, Kruunupyy, Luoto, Maalahti, Mustasaari, Närpiö, Pedersören kunta, Pietarsaari, Uusikaarlepyy ja Vöyri" (Swedish majority) `82d3bbf2`.
  - Keski-Pohjanmaa: Kokkola (Finnish majority) `82d3bbf2`.
  - All other mainland regions: "kaikki kunnat ovat suomenkielisiä" `82d3bbf2`.
  - Our count: 33 bilingual mainland municipalities (18 Finnish majority, 15 Swedish majority); none is Swedish-only `82d3bbf2`.
- **Where Swedish matters for us:** the bilingual zones fall in the four Uusimaa counties, Varsinais-Suomi, Kymenlaakso, Pohjanmaa and Keski-Pohjanmaa; search in both languages there (our reading of `82d3bbf2` with `1f578564`).
- **Sámi:** "Saamen kielilain soveltamisen ydinalue on saamelaisten kotiseutualue (Inari, Enontekiö, Utsjoki ja Sodankylän kunnan pohjoisosa)"; there a Sámi speaker may use Sámi with authorities including "Poliisissa" and "Lapin keskussairaalassa" `dd15b965`. Sámi search words are not needed for Phase 1 ⚠ (our judgement; Lapland bodies publish in Finnish).
- **Åland:** Swedish only ⚠ (not on a saved page); all saved Åland government pages are in Swedish `cd136d35`, `8a532771`.
- **Words seen on saved pages (Finnish / Swedish / English):**
  - hyvinvointialue / välfärdsområde / wellbeing services county `1f578564`, `351f5e0a`
  - pelastustoimi / räddningsväsendet / rescue services `1f578564`, `351f5e0a`
  - kuntayhtymä / samkommun / joint municipal authority `1f578564`, `351f5e0a`
  - HUS-yhtymä / HUS-sammanslutningen `1f578564`, `351f5e0a`
  - Helsingin kaupunki / Helsingfors stad `1f578564`, `351f5e0a`
  - pelastuslaitos / räddningsverk (in "Mariehamns räddningsverk") `b57966b5`, `cd136d35`
  - poliisilaitos / polisinrättning (in "polisinrättningarna i Inre Finland och Sydöstra Finland") `b062fc78`, `24aec02d`
  - Swedish names of the border guard and prison bodies: Gränsbevakningsväsendet `8d503c6e`; prisons ⚠ not saved.

### A2. Levels of government
| Level | Finnish (Swedish) word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | valtio: ministeriöt, virastot, liikelaitokset | 1 | Yes; most public-safety buying is national (police, border guard, customs, prisons, emergency centres) | `11a8abee`, `829e3672`, `ac07768b`, `5ec79151`, `21241997` |
| Regional state offices | elinvoimakeskus (10) and Lupa- ja valvontavirasto, from 1 Jan 2026 | 10 + 1 | State agencies, not public-safety buyers ⚠ | `9c95a680`, `97a52e72` |
| Wellbeing services counties | hyvinvointialue (välfärdsområde) | 21, plus the City of Helsinki with the same duties | Yes. "Hyvinvointialue on julkisoikeudellinen yhteisö, jolla on alueellaan itsehallinto"; council aluevaltuusto, board aluehallitus | `90b107a9`, `1f578564`, `ccfd3c0d` |
| Wellbeing joint authority | hyvinvointiyhtymä: HUS-yhtymä (Uusimaa specialised health care) | 1 | Yes | `1172f1aa` |
| Cooperation areas | yhteistyöalue | 5 | Coordination only; also "varautuminen laajojen ja pitkäkestoisten onnettomuuksien pelastustoimintaan" | `f0e0392d` |
| Municipalities | kunta (kommun) | 308 in 2025 and 2026 | Yes; no longer run fire or EMS | `49cca161`, `1f578564` |
| Joint municipal authorities | kuntayhtymä (samkommun) | No count saved ⚠ | Yes; the hospital districts' and rescue duties left them on 1 Jan 2023 | `1f578564` |
| Åland | landskapet Åland (Ahvenanmaa), 16 municipalities ⚠ | 1 | Yes; own rescue and own police | `8a532771`, `cd136d35` |

- **Statistics Finland classification:** "Hyvinvointialueet sekä Helsingin kaupunki ja Ahvenanmaa 2026", valid from 1.1.2026; "Hyvinvointialue on kunnista ja valtiosta erillinen julkisoikeudellinen yhteisö, joka vastaa alueellaan väestön sosiaali- ja terveydenhuollon sekä pelastustoimen järjestämisestä" `179c3a4d`. The full lists download from the stat.fi classification API (`data.stat.fi/api/classifications/v2/classifications/kunta_1_20260101/classificationItems`): 23 rows (21 counties, Helsinki, Åland); the municipality-to-county map gives Åland 16 municipalities and the mainland 292 ⚠ (API read on 5 Nov 2026, not a saved page).
- **The 21 counties** (law 616/2021 § 6, "Hyvinvointialueiden nimet ja alueet ovat:") `1f578564`: Varsinais-Suomen, Satakunnan, Kanta-Hämeen, Pirkanmaan, Päijät-Hämeen, Kymenlaakson, Etelä-Karjalan, Etelä-Savon, Pohjois-Savon, Pohjois-Karjalan, Keski-Suomen, Etelä-Pohjanmaan, Pohjanmaan, Keski-Pohjanmaan, Pohjois-Pohjanmaan, Kainuun, Lapin hyvinvointialue (one per maakunta), and in Uusimaa: Itä-Uudenmaan, Keski-Uudenmaan, Länsi-Uudenmaan, Vantaan ja Keravan hyvinvointialue `1f578564`.
  - Uusimaa members, from the same section: Itä-Uusimaa = Askola, Lapinjärvi, Loviisa, Myrskylä, Porvoo, Pukkila, Sipoo; Keski-Uusimaa = Hyvinkää, Järvenpää, Nurmijärvi, Mäntsälä, Tuusula, Pornainen; Länsi-Uusimaa = Espoo, Hanko, Inkoo, Karkkila, Kauniainen, Kirkkonummi, Lohja, Raasepori, Siuntio, Vihti; Vantaa-Kerava = Vantaa and Kerava `1f578564`.
- **Helsinki:** "Helsingin kaupunki ja Ahvenanmaa eivät muodosta hyvinvointialueita" `f0e0392d`; the rescue law applies "myös Helsingin kaupunkiin, ellei tässä laissa toisin säädetä" (613/2021 § 1) `55fb0193`. Helsinki is a municipality that runs health, social and rescue services itself `1172f1aa`, `55fb0193`.
- **Uusimaa health:** "Uudenmaan hyvinvointialueet ja Helsingin kaupunki sekä HUS-yhtymä järjestävät sosiaali- ja terveydenhuollon Uudellamaalla"; "HUS-yhtymä on hyvinvointialueesta annetun lain 58 §:ssä tarkoitettu hyvinvointiyhtymä" (615/2021) `1172f1aa`.
- **Business register:** YTJ (ytj.fi) and the PRH open data API ⚠ (not fetched; YTJ is a search app). Business id seen: Poliisi 2288666-6 `4bc1e23e`, `c42436ee`.

### A3. Reforms in the last 5 years (since Nov 2021)
- **Wellbeing services reform (in force).**
  - Counties founded when law 616/2021 entered into force: "perustetaan päivänä, jona tämä laki tulee voimaan" `1f578564`; law 611/2021 in force "1 päivänä heinäkuuta 2021" `1f578564`, `351f5e0a`.
  - Rescue moved on 1 Jan 2023: "Pelastustoimen järjestämisestä annetun lain mukainen pelastustoimen järjestämisvastuu siirtyy kunnilta ja kuntayhtymiltä hyvinvointialueille 1 päivänä tammikuuta 2023" `1f578564`; Swedish: "övergår från kommunerna och samkommunerna till välfärdsområdena den 1 januari 2023" `351f5e0a`. Social and health care moved the same day `1f578564`.
  - New rescue law: "Lagen om ordnande av räddningsväsendet (613/2021) träder i kraft den 1 januari 2023" `351f5e0a`; the interior ministry negotiates each year with each county on rescue tasks (613/2021) `55fb0193`.
  - Effect for us: fire and EMS left the municipalities and the old rescue areas; the buyer is now the county (or Helsinki) ⚠ (our reading).
- **Rescue services 22 to 21.** In Oct 2022 the network named "kaikkien 22 pelastuslaitoksen" `74bf79a2`; in 2026 the directors' meeting represents "kaikkia Suomen pelastuslaitoksia (21)" `46210b6c` and pelastustoimi.fi lists 21 `b57966b5`. ⚠ Which merger made the change is not on a saved page (lead: Oulu-Koillismaa and Jokilaaksot into Pohjois-Pohjanmaan pelastuslaitos; Kaleva, not saved).
- **Municipal mergers:** 2021: Honkajoki into Kankaanpää, count 309; 2022 to 2024 none; 1 Jan 2025: "Pertunmaan (588) kunta lakkautettiin ja liitettiin Mäntyharjun (507) kuntaan", count 308; 2026: "ei astu voimaan kuntaliitoksia" `49cca161`.
- **Regional state reform (in force 1 Jan 2026):** "Kymmenen alueellista elinvoimakeskusta perustetaan nykyisten 15 ELY-keskuksen pohjalta"; permit and supervision tasks moved to the new "Lupa- ja valvontavirasto" `9c95a680`. The ten: Etelä-Pohjanmaan, Kaakkois-Suomen, Keski-Suomen, Lapin, Sisä-Suomen, Pohjanmaan, Pohjois-Suomen, Itä-Suomen, Uudenmaan and Lounais-Suomen elinvoimakeskus `97a52e72`. ⚠ That the aluehallintovirastot (AVI), which gave opinions on rescue service levels, also ended and moved into Lupa- ja valvontavirasto is not on a saved page.
- **Emergency centres regrouped (in force):** "Hätäkeskuslaitoksen organisaatiorakenne uudistui 1.4.2026, kun Suomeen muodostettiin kolme hallinnollista hätäkeskusaluetta"; the Itä- ja Pohjois-Suomi area started 1.10.2026; "Hätäkeskusten lukumäärä ja sijaintipaikkakunnat pysyivät uudistuksessa nykyisellään" `39637547`.
- **Police:** 11 departments today `11a8abee`. ⚠ No police structure change in the last 5 years found on a saved page. Suojelupoliisi is not named as a police national unit on poliisi.fi `11a8abee` ⚠ (its move under the interior ministry is not on a saved page).
- **Customs:** "Tullissa on viisi osastoa sekä palveluyksiköitä" (Wayback copy of Jun 2026) `ac07768b`. ⚠ A 2025 reorganisation is in a search snippet only.
- **Procurement law reform 519/2026 (in force 18 Jun 2026):** see E `a929b7ac`.

### A4. EU, and which EU rules apply
- **EU member since 1 Jan 1995:** "EU:n jäsenmaa: 1.1.1995 alkaen" `c41b4e09`. The EU procurement directives apply through hankintalaki 1397/2016 and 1398/2016 (block E) `8d967ea8`, `e69734a0`.
- **Åland special status:** Protocol 2 of the accession treaty: "Ålands territorium - som skall anses vara ett tredje land" for VAT and excise rules `5d3d0d8e`. Åland has "egen budgetbefogenhet"; customs and state tax stay with Finland `8a532771`.
- NATO membership (2023) matters for defence buying but is not on a saved page ⚠.

### A5. Åland: in or out?
- **Own police:** "Även då det gäller polisverksamheten har Åland egen lagstiftningsbehörighet och således en egen polismyndighet" (Åland government, 2 May 2024) `8a532771`.
- **Own rescue:** "Enligt 18 § 6 p. Självstyrelselagen för Åland (1149/1991) tillhör brand- och räddningsväsendet landskapets lagstiftningsbehörighet"; "Åland har en egen räddningslag ÅFS 2006:106"; civil defence (befolkningsskydd) stays with Finland `cd136d35`. "På Åland finns det två räddningsmyndigheter varav den ena är Mariehamns räddningsverk och den andra räddningsområde Ålands landskommuner" `cd136d35`. ⚠ The page cites the Self-Government Act as 1149/1991; Finlex lists it as 1144/1991 (not saved).
- **Own health care and rescue organisation:** "Ahvenanmaa ei ole hyvinvointialue, vaan huolehtii sosiaali- ja terveydenhuollon ja pelastustoimen järjestämisestä alueellaan" `f0e0392d`. Ambulance on Åland: ÅHS ⚠ (not saved).
- **State bodies still present:** customs and state law apply as on the mainland `8a532771`; Rikosseuraamuslaitos has an "Ahvenanmaan toimipaikka" `5ec79151`. Border guard presence on Åland ⚠.
- **Recommendation: out of scope for Phase 1.** Three tiny buyers (police, two rescue authorities), Swedish only, own law, outside the VAT area. Revisit only if a dock lead appears there ⚠ (our judgement).

## B. The accounts, per segment

### National and state bodies
| Segment | Bodies | Separate buyer? | Proof |
| --- | --- | --- | --- |
| Police | Poliisihallitus; 11 poliisilaitosta; national units Keskusrikospoliisi and Poliisiammattikorkeakoulu (Polamk, Tampere) | One legal entity: departments share Y-tunnus 2288666-6 (two sampled). Poliisihallitus runs the drone tenders (block C) | `11a8abee`, `4bc1e23e`, `c42436ee`, `cfbc58ab` |
| Police departments | Helsingin, Hämeen, Itä-Suomen, Itä-Uudenmaan, Kaakkois-Suomen, Lapin, Lounais-Suomen, Länsi-Uudenmaan, Oulun, Pohjanmaan, Sisä-Suomen poliisilaitos | Units (own e-invoice address each, same business id) | `b062fc78`, `4bc1e23e`, `c42436ee` |
| Åland police | "egen polismyndighet" (official name not saved ⚠) | Own buyer, out of scope; orders on the police UAS framework | `8a532771`, `7dfb20ba` |
| Emergency centres | Hätäkeskuslaitos, "valtakunnallinen virasto, johon kuuluu hallinto ja kuusi hätäkeskusta"; areas: Etelä-Suomi (Kerava), Länsi-Suomi (Turku, Pori, Vaasa), Itä- ja Pohjois-Suomi (Oulu, Kuopio) | One buyer; centres are units | `21241997`, `39637547` |
| Border guard and coast guard | Rajavartiolaitos: "yhdeksän hallintoyksikköä": Rajavartiolaitoksen esikunta (also the interior ministry's border guard department), Kaakkois-Suomen, Pohjois-Karjalan, Kainuun and Lapin rajavartiostot, Suomenlahden and Länsi-Suomen merivartiostot, Vartiolentolaivue, Raja- ja merivartiokoulu | One agency ⚠ (whether units buy on their own not checked) | `829e3672` |
| Maritime SAR | Rajavartiolaitos runs the maritime rescue centres (MRCC Turku; MRSC Helsinki ⚠, page truncated): "kummallakin meripelastuksen johtokeskuksella" | Border guard units | `05ffb2f5` |
| Customs | Tulli: five departments incl. "tullivalvontaosasto" and "tullirikostutkintaosasto"; led by pääjohtaja | One agency; signs its own call-offs on the police UAS framework | `ac07768b`, `7dfb20ba` |
| Prisons | Rikosseuraamuslaitos, "valtakunnallinen virasto"; "seitsemään rikosseuraamuskeskukseen"; 27 prisons by our count (Helsingin, Suomenlinnan, Jokelan, Keravan, Vantaan, Huittisten, Käyrän, Köyliön, Turun, Hämeenlinnan, Kylmäkosken, Riihimäen, Vanajan ja Ojoisten, Juuan, Mikkelin, Naarajärven, Pyhäselän, Sulkavan, Jyväskylän, Kuopion, Vaasan, Vilppulan, Kestilän, Oulun, Sukevan, Vaalan, Ylitornion vankila) | One buyer; prisons are units ⚠ | `5ec79151` |
| Defence and military police | Puolustusvoimat; military police are trained as conscripts, e.g. Kaartin jääkärirykmentti trains "sotilaspoliiseja" | Military police are units, not buyers. Buyer: Puolustusvoimien logistiikkalaitos (TED notices) `6f0c4879`; its own procurement page was not saved ⚠ | `44eb632f`, `6f0c4879` |
| Forestry and nature | Metsähallitus, "valtion liikelaitos" that runs state land and water areas, "neljällä vastuualueella" | Yes, one buyer | `88ff5032` |
| Environment | Lupa- ja valvontavirasto and 10 elinvoimakeskukset (from 2026); SYKE (a research buyer of a dock fleet, block I) | State agencies ⚠ | `9c95a680`, `97a52e72`, `5b9136d1` |
| HEMS | FinnHEMS, "valtakunnallinen lääkärihelikopteri-toiminnasta vastaava valtionyhtiö", with the counties and HUS | Yes, state company | `3586ee1f` |
| Supply security | Huoltovarmuuskeskus (buys UAV and UGV for rescEU with STUK) | Yes | `2865862f` |

### Fire and rescue: 21 rescue services under 22 organisers
- **Organisers (järjestämisvastuu):** the 21 wellbeing counties and Helsinki `1f578564`, `55fb0193`. Each county is the legal buyer `90b107a9`; the rescue service is a unit of it ⚠ (our reading; county mail domains such as "pelastuslaitos@lapha.fi" and "pelastuslaitos@pohde.fi" on the list `b57966b5`). Some special rescue tasks (e.g. "merellinen pelastustoiminta", "öljyvahinkojen torjunta") are assigned to one county; the others "eivätkä ne saa järjestää, tuottaa tai hankkia muualta mainittuja palveluja" (613/2021) `26c80dac`.
- **List (pelastustoimi.fi, Wayback copy of 3 Jun 2026)** `b57966b5`: Etelä-Karjalan, Etelä-Pohjanmaan, Etelä-Savon, Helsingin kaupungin, Itä-Uudenmaan, Kainuun, Kanta-Hämeen, Keski-Pohjanmaan, Keski-Suomen, Keski-Uudenmaan, Kymenlaakson, Lapin, Länsi-Uudenmaan, Pirkanmaan, Pohjanmaan, Pohjois-Karjalan, Pohjois-Pohjanmaan, Pohjois-Savon, Päijät-Hämeen, Satakunnan, Varsinais-Suomen pelastuslaitos (21) `b57966b5`. The national network also says 21 `46210b6c`.
- **Shared body: Keski-Uudenmaan pelastuslaitos.** "Vantaan ja Keravan sekä Keski-Uudenmaan hyvinvointialueiden pelastuslautakunta" approves its budget; 2027 costs "yhteensä 43,3 miljoonaa euroa"; shares: Vantaa-Kerava "21,1 miljoonaa euroa", Keski-Uusimaa "19,5 miljoonaa euroa"; the budget joins "Vantaan ja Keravan hyvinvointialueen vuoden 2027 talousarvioesitykseen" (8 Oct 2026) `ccfd3c0d`. So Vantaa-Kerava is the host and buyer ⚠ (our reading; its hankintaohje covers Keski-Uudenmaan pelastuslaitos call-offs `90000f01`).
- **National network:** Pelastuslaitosten kumppanuusverkosto; its directors' contact has a hyvil.fi address `46210b6c`, the company is "Hyvinvointialueyhtiö Hyvil Oy" `a01a2d16`. That Hyvil runs the network is our reading ⚠. Not a buyer ⚠.
- **Ministry:** sisäministeriö negotiates "erikseen kunkin hyvinvointialueen kanssa vuosittain" on rescue tasks (613/2021) `55fb0193`.
- **Åland:** two rescue authorities, out of scope `cd136d35`.

### Ambulance and EMS
- **Who organises:** "Ensihoitopalveluiden järjestämisvastuu on hyvinvointialueilla"; "Pelastuslaitokset toimivat ensihoitopalveluiden toteuttajana kymmenellä hyvinvointialueella"; all rescue services do first response (ensivastetoiminta) `f71bc4d0`. Which ten counties ⚠ (not listed on the page).
- **Uusimaa:** HUS sets EMS response targets for the Uusimaa counties ("HUSin asettamista tavoitteista") `ccfd3c0d`; HUS-yhtymä is a hyvinvointiyhtymä `1172f1aa`.
- **HEMS:** FinnHEMS "tavoittaa lääkäri- ja lääkintähelikoptereillaan 80 prosenttia suomalaisista 30 minuutin sisällä hälytyksestä" `3586ee1f`.
- **Private ambulance operators** working for counties ⚠ (not checked).

### Search and rescue (sea, lakes, land)
- **Sea:** Rajavartiolaitos runs the maritime rescue centres `05ffb2f5`; its UAS I1 drones are bought for "meripelastustehtävät" among others `110d8508`.
- **Volunteer sea and lake rescue:** Suomen Meripelastusseura, founded 1897, "meri- ja järvipelastusyhdistysten keskusjärjestö"; areas: Suomenlahti, Saaristomeri, Pohjanlahti ja Pohjois-Suomi, Päijänne ja Kokemäenjoki, Vuoksen vesistöalue; main funder "STM Veikkauksen tuotoilla" `e8459fc6`. The central body handles "alusten hankinnasta" (boat buying) `ec2bb61c`. Member associations: 54 e-mail entries by our count ⚠ `88b19945`.
- **Land SAR:** Vapepa: "yli 50 järjestön tai muun yhteistyötahon verkosto"; most often alerted for missing-person searches; "yli 13 000 vapaaehtoista yli 1000 hälytysryhmässä"; Suomen Punainen Risti coordinates; Meripelastusseura and Suomen Lentopelastusseura coordinate sea and air volunteers `3e63391c`. Police lead land searches ⚠ (not on a saved page).
- **Mountain rescue:** none as a separate segment ⚠.

### Civil protection and emergency management
- State: sisäministeriö (rescue department) ⚠ (no own page saved); "Sisäministeriö johtaa, ohjaa ja valvoo yleisesti pelastustointa" `26c80dac`; the 5 cooperation areas plan for large, long accidents `f0e0392d`.
- SPEK, Suomen Pelastusalan Keskusjärjestö, "varautumisen, onnettomuuksien ehkäisyn ja palokuntatoiminnan asiantuntija", 42 member organisations, funded by Palosuojelurahasto, Huoltovarmuuskeskus and others `d043deaa`. Not a buyer of response equipment ⚠.
- Contract fire brigades: "Tänä päivänä maassamme toimii noin 700 sopimuspalokuntaa"; "Sopimuspalokunnat muodostavat keskeisen osan poikkeusolojen ja väestönsuojelun reservistä" (interior ministry, 5 Sep 2025, Wayback copy) `c19fb65a`. They are associations under contract with the rescue service ⚠ (contract form not saved). Some fly UAS for the county (block C) `72185d05`.

### Ports and airports
- **Airports:** "Finavialla on 20 hiilineutraalia lentoasemaa" `c5c12cd7`. Names and owner form not in the saved text ⚠; non-Finavia airfields ⚠.
- **Ports:** Suomen Satamat ry member list (28 members by our count), mostly port companies (e.g. Helsingin Satama Oy, Turun Satama Oy, Oulun Satama Oy), some municipal port units (Kuopion satamatoimi, Savonlinnan kaupunki satamapalvelut) and industrial ports `8fab2cbb`. HaminaKotka is not on the list ⚠. Each port company is its own buyer under the utilities law ⚠ `e69734a0`.

### Municipalities
- 308 kunnat (2026) `49cca161`; since 2023 they no longer run rescue or health care `1f578564`. Their public-safety role is now limited (land use, own preparedness) ⚠. Kuntaliitto is their association, not a buyer ⚠.

### Separate buyers and internal units
- **Separate legal buyers:** 21 wellbeing counties and the City of Helsinki (rescue, EMS) `1f578564`; HUS-yhtymä `1172f1aa`; Poliisi (one business id; Poliisihallitus tenders) `4bc1e23e`, `cfbc58ab`; Rajavartiolaitos `829e3672`, `110d8508`; Tulli `ac07768b`, `7dfb20ba`; Rikosseuraamuslaitos ⚠ `5ec79151`; Hätäkeskuslaitos `21241997`; Puolustusvoimien logistiikkalaitos `6f0c4879`; Metsähallitus `88ff5032`; FinnHEMS `3586ee1f`; Huoltovarmuuskeskus `2865862f`; Finavia `13a792c4`; 308 municipalities `49cca161`; port companies ⚠ `8fab2cbb`; Meripelastusseura (buys boats) `ec2bb61c`.
- **Internal units, not buyers:** the 21 rescue services (units of counties) ⚠ `b57966b5`; 11 police departments, KRP and Polamk `11a8abee`; 9 border guard units ⚠ `829e3672`; MRCC and MRSC `05ffb2f5`; 6 emergency centres `39637547`; 27 prisons and 7 sanction centres `5ec79151`; customs departments `ac07768b`; military police units `44eb632f`.
- **Shared bodies:** Keski-Uudenmaan pelastuslaitos (two counties, one board, hosted by Vantaa-Kerava) `ccfd3c0d`; HUS-yhtymä (Uusimaa health) `1172f1aa`; Hyvinvointialueyhtiö Hyvil Oy, the counties' company linked to the rescue network ⚠ `46210b6c`, `a01a2d16`; 5 cooperation areas `f0e0392d`.
- **Outside the state but in the segment:** about 700 sopimuspalokuntaa `c19fb65a`; Suomen Meripelastusseura and its member associations `e8459fc6`, `88b19945`; Vapepa and Suomen Punainen Risti `3e63391c`; SPEK `d043deaa`; Suomen Lentopelastusseura `3e63391c`.

## C. The buying hierarchy: how a drone gets asked for, approved and bought

### Fire and rescue, and ambulance (hyvinvointialue, välfärdsområde)
1. **Legal owner and top official:** the county organises rescue services `26c80dac`. The top official is the pelastusjohtaja (rescue chief), "pelastuslaitoksen ylin viranhaltija" (Etelä-Pohjanmaa hallintosääntö, 25 May 2026, § 33) `3ad7266a`; in Pohjois-Savo the "Pelastustoimen toimialajohtaja (pelastusjohtaja)" `5b984ba0`.
2. **Need and planning document: the palvelutasopäätös (servicenivåbeslut, service level decision).** "Aluevaltuusto päättää pelastustoimen palvelutasosta"; the decision defines "käytettävät voimavarat, tuotettavat palvelut ja niiden taso", must include "suunnitelma palvelutason kehittämisestä", is time-limited, and needs an opinion of the aluehallintovirasto before adoption (613/2021 § 6) `26c80dac`. Swedish: "Välfärdsområdesfullmäktige beslutar om räddningsväsendets servicenivå" `48a5bf48`. The government sets national strategic goals "joka neljäs vuosi" (§ 8) `26c80dac`. This is where a drone or dock capability first appears ⚠ (no palvelutasopäätös read yet).
3. **Who prepares it:** in Kanta-Häme the turvallisuuslautakunta (security committee) is to "tehdä esitys pelastustoimen palvelutasopäätökseksi", and "Turvallisuuslautakunnan esittelijänä toimii pelastusjohtaja" (hallintosääntö in force 1 Jun 2025) `fd279f8f`. The pelastusjohtaja can depart from the service level in exceptional conditions "pelastusjohtajan viranhaltijapäätöksellä" `fd279f8f`.
4. **Budget:** "Aluevaltuuston on kunkin vuoden loppuun mennessä hyväksyttävä hyvinvointialueelle seuraavaksi kalenterivuodeksi talousarvio", with a plan for three or more years (611/2021) `f84615e3`. Investments go in a yearly investointisuunnitelma for the next four years, sent to the ministries "kalenterivuoden loppuun mennessä" (§ 16) `f84615e3`.
5. **Who signs (sampled in five counties plus one operating rule):**

| County | Rule | Source |
| --- | --- | --- |
| Itä-Uusimaa (in force 12 Mar 2024; 2025 update kept the same limits) | Toimialajohtajat "alle 500 000 euron"; hyvinvointialuejohtaja "alle 1 000 000 euron"; the Varautuminen ja turvallisuus committee 1 to 5 million; aluehallitus 5 to 10 million; aluevaltuusto "yli 10 000 000 euron" (§ 22) | `7dedfff6` |
| Pohjois-Savo (in force 1 Jun 2025) | Toimialajohtaja (rescue: the pelastusjohtaja) "enintään 1 M€"; palvelualuejohtaja "enintään 500.000 €"; palveluyksikköjohtaja "enintään 100.000 €"; committee 1 to 5 M€; aluehallitus above 5 M€ | `5b984ba0` |
| Kanta-Häme (in force 1 Jun 2025) | Toimialajohtaja: "enintään 1 miljoonan euron arvoiset tavara ja palveluhankinnat" within the operating budget; hyvinvointialuejohtaja up to "enintään 10 miljoonan euron" (§ 23). That the pelastusjohtaja is the toimialajohtaja here is inferred from the "Pelastustoimen toimiala" heading ⚠ | `fd279f8f` |
| Pohjois-Pohjanmaa (Pohde, delegation in force 1 Jun 2026) | Equipment and vehicle leases for rescue: "Vain pelastusjohtaja" up to "enintään 150 000 euroa"; the technical manager up to 60 000 euroa. Procurement limits sit in the hallintosääntö, not read ⚠ | `87e034be` |
| Vantaa ja Kerava (hankintaohje) | For Keski-Uudenmaan pelastuslaitos call-offs on a contract or framework: "Toimialajohtajalla eli pelastusjohtajalla on tilausoikeus ilman euromääräistä rajoitusta"; palvelualuejohtaja 1 000 000 euroa; tehtäväalueen päällikkö 60 000 euroa | `90000f01` |
| Kymenlaakso (pelastustoimen toimintasääntö) | The pelastusjohtaja "päättää alaisensa toiminnan hankinnoista, ellei muuta ole määrätty tai säädetty"; no amount | `efa1a35e` |
| Etelä-Pohjanmaa (hallintosääntö 25 May 2026) | Amounts sit in a separate delegation rule, not read ⚠ | `3ad7266a` |

   - **Range:** the rescue chief (as toimialajohtaja) signs purchases up to 500 000 euros (Itä-Uusimaa) to 1 million euros (Pohjois-Savo, Kanta-Häme) `7dedfff6`, `5b984ba0`, `fd279f8f`; call-offs from an existing framework can have no cap (Vantaa ja Kerava) `90000f01`. A dock network well below 500 000 euros sits with the rescue chief in every county sampled. ⚠ Four counties with amounts read, out of 21 plus Helsinki.
6. **Document names (Finnish):** viranhaltijapäätös (official's decision) `fd279f8f`; hankintaoikaisu (procurement correction) `7dedfff6`, `8d967ea8`; hallintosääntö (rules of procedure) `5b984ba0`; toimintasääntö (operating rules) `efa1a35e`; hankintaohje (procurement instructions) `90000f01`; tilausoikeus (call-off right) `90000f01`. ⚠ Päätösesitys, pöytäkirja, hankintapäätös and delegointisääntö: not confirmed on a saved page.
7. **Supervision:** the aluehallintovirasto gives its opinion on the service level and receives the adopted decision; "Sisäministeriö johtaa, ohjaa ja valvoo yleisesti pelastustointa" `26c80dac`.
8. **Ambulance (ensihoito):** same county. In Pohde the ensihoito equipment leases sit with the hospital and ensihoito director up to 150 000 euroa `87e034be`. ⚠ No ensihoito drone purchase found.
9. **Real drone examples in this chain:**
   - Helsinki City Rescue Department "has deployed drones for fire monitoring purposes since 2020" (EASA info card) `bf14280c`. Helsinki is a city, not a county, for rescue ⚠ (its committee chain not read).
   - The Palosuojelurahasto paid vehicles for volunteer brigades that carry UAS kit: a vehicle "varustellaan UAS-toiminnan edellyttämillä invertterillä ja näytöllä" (Päijät-Häme, 2025 decisions) `72185d05`; 2026 decisions list "uas-tarvikkeet" in a vehicle `83cffd77`. Volunteer brigades fly for the county: "VPK tuottaa koko Päijät-Hämeen pelastuslaitoksen alueelle vesihuolto- ja UAS-toimintaa" `72185d05`.
   - Docks: no rescue dock purchase found ⚠.

### Police (one national police, Poliisihallitus)
1. **Who buys:** Poliisihallitus buys centrally for the police, with Ålands polismyndighet and Tulli in the same tenders `cf3b7fdb`, `7dfb20ba`.
2. **Drone purchases (TED), in one chain:** tender of 4 Sep 2023 (CPV 35613000) `0f61cbae`; award "Kuvauskopterit varusteineen" (camera copters with equipment), five lots, to Skydata Oy and Dustin Finland Oy, 3439480.62 EUR, contract 21 Nov 2023 `cf3b7fdb`; market consultation of 7 Oct 2025: Poliisihallitus "suunnittelee viranomaiskäyttöön soveltuvien UAS ... laitteiden hankintaa", incl. training, maintenance and service `1a0e0c06`; framework "UAS- laitteet puitejärjestely", published 17 Mar 2026, agreements "voimassa neljä (4) vuotta", Åland orders on it, Tulli signs its own `7dfb20ba`; award 17 Jun 2026 to Mikkelin Valokuvausliike Oy, Skydata Oy and Lidarite Oy, contract 1 Jun 2026 `cfbc58ab`. No value and no dock words on the 2026 notices ⚠.
3. **Counter-drone, not DFR:** "UAS- havainnointijärjestelmä" (passive detection), Frontline Responses Finland Oy, 6059520 EUR, Jun 2025 `7557fb5f`.
4. **Police drone plan and organisation (Jan 2023 slides, police to Traficom and LVM):** "Poliisin UAS-strategia"; organised through POHA, Polamk and police units with roles "UAS päällystövastaava", "UAS koordinaattori(t)", "UAS kouluttajat", "UAS kauko-ohjaajat"; rules: ilmailulaki, Traficom OPS M1-35 and a Poliisihallitus order with a "28-sivuinen toimintakäsikirja" `0a435c78`. ⚠ Slides from 2023; no newer plan saved.
5. **The dock trials (C10):** Polamk's "Drone in a box" project with the Sisä-Suomi and Kaakkois-Suomi police departments, "elokuu 2025" to "joulukuu 2026", "Projektissa ei käytetä ulkopuolista rahoitusta" `7f49585a`, `9f474b13`; the trial must establish "mitä vaatimuksia on juridisesti, teknisesti ja taktisesti" `f1c6677f`. So far a research project, not a purchase decision ⚠.
6. **Signing limits inside the police:** not found ⚠.

### Border guard (Rajavartiolaitos)
- "UAS I1-järjestelmän hankinta": UAVs of "1000 -2000 g" MTOW for "meripelastustehtävät, rikostorjunta" and search for missing people; awarded to Skydata Oy, 2000000 EUR, Dec 2025 `110d8508`. Its drone flying is state unmanned aviation under ilmailulaki and OPS M1-35 `4e34f78e`.
- Micro-UAS tender, estimated 450000 EUR (May 2026) `a91218d3`, cancelled because requirements were "unnecessarily strict" (Oct 2026) `3bebe928`.
- RFI (Apr 2026): FBG "is planning to procure UAS on 2027 and beyond", fleet life "at least 10 years", contract "expected to be signed on 2027" `2d0a1f08`.
- Counter-drone, NOT DFR: an "antidrönarsystem", "investeringen på 5 miljoner euro" `8d503c6e`. BMVI counter-drone money is reported in the press only ⚠.

### Defence (Puolustusvoimat)
- Puolustusvoimien logistiikkalaitos tendered UAVs (CPV 35613000) on 8 Jul 2020 `6f0c4879`. The Defence Forces dropped DJI (block F) `d9e14a27`. ⚠ No current Defence drone programme page saved.

### Airports and supply security
- Finavia RFI "Drone Solutions for Airport Operations" (10 Jul 2026), covering manufacturers, end-to-end solution providers and fleet management `13a792c4`. Docks not named ⚠.
- Huoltovarmuuskeskus with STUK: UAV and UGV with radiation meters for rescEU `2865862f`.

### Municipalities (kunta)
- "Valtuuston on vuoden loppuun mennessä hyväksyttävä kunnalle seuraavaksi kalenterivuodeksi talousarvio" (kuntalaki 410/2015) `1901b367`. Municipalities no longer run rescue services `1f578564`. ⚠ No municipal hallintosääntö sampled.

### National drone plans (C10)
- Police: UAS strategy and organisation `0a435c78`; dock trials `7f49585a`; UAS framework 2026 `7dfb20ba`.
- Border guard: new UAS fleet from 2027 `2d0a1f08`.
- Rescue: the Pelastusopisto project "Miehittämätön ilmailu pelastustoimessa ja viranomaisyhteistyössä" (4/2022 to 12/2023, budget 313 378 €, main funder Palosuojelurahasto; partners SM pelastusosasto, Poliisi, Rajavartiolaitos, pelastuslaitokset) built UAS training for incident commanders and instructors `dad735b6`. National basic operation models for rescue drones came from a Palosuojelurahasto project in 2019 `950a8e3d`. ⚠ No national rescue drone or dock plan from SM found.
- Industry: "Suomen Droonistrategia" (PIA ry, 31 Jan 2025) asks authorities to buy "yhteinen droonikalusto" `1c2a5929`. A recommendation, not a decision.
- Defence: ⚠ not found.

### Champions and where they speak (C11)
- Police role words: "UAS päällystövastaava", "UAS koordinaattori", "UAS kouluttajat", "UAS kauko-ohjaajat" `0a435c78`. The national UAS coordinator teaches at Polamk ("valtakunnallisena UAS-koordinaattorina") and presented the Polamk DIB project at Palopäällystöpäivät 2026 `a01a2d16`.
- Rescue: a Varsinais-Suomen pelastuslaitos officer spoke in the same DIB talk `a01a2d16`; the Helsinki rescue department ran a drone pilot in the EU CITYAM project `1545831c`; the Pelastusopisto project trained "UAS-kouluttajille" (future UAS instructors) `dad735b6`.
- Stages: Palopäällystöpäivät (15 to 16 Apr 2026, Tampere-talo) `088ae4b2`; Pelastustoimen ajankohtaispäivät (Pori, 26 to 27 Aug 2026) `e5290d1f`.

## D. How the money flows
- **Wellbeing services counties (no own tax):** "Kullekin hyvinvointialueelle myönnetään valtion rahoituksena euromäärä", the sum of social and health costs and "pelastustoimen laskennalliset kustannukset" (laki hyvinvointialueiden rahoituksesta 617/2021) `787dace9`. Rescue costs = a per-resident base price times residents, plus density and risk factors; base prices are set yearly by government decree (§ 21) `787dace9`. A county may get "lisärahoitus" if funding would endanger rescue services `787dace9`. ⚠ 2026 rescue funding amounts not saved.
- **Borrowing:** "Valtioneuvosto päättää vuosittain ... hyvinvointialueen tilikausittaisen valtuuden määrästä pitkäaikaisen lainan ottamiseksi", only for investments in the investment plan (611/2021 § 15) `f84615e3`. So a dock bought as an investment needs room in the borrowing authority or cash from operations; a lease or service sits in the operating budget ⚠ (inference).
- **Investment vs operating:** Kanta-Häme separates "talousarvion käyttötalousosan" purchases (toimialajohtaja up to 1 million) from "investointipäätösten toimeenpano" up to 1 000 000 € for equipment `fd279f8f`. Pohde lets the rescue chief sign equipment leases up to 150 000 euroa `87e034be`.
- **State (police, border guard, defence):** state budget lines ⚠ (budjetti.vm.fi and vm.fi answer a bot check; not saved). The police dock trial uses no outside money `7f49585a`.
- **Municipalities:** own budget, adopted by year end `1901b367`.
- **Budget calendar (buying moments):**
  - County and municipal budgets: adopted by the end of each year `f84615e3`, `1901b367`.
  - County investment plan: to the ministries by the end of the calendar year `f84615e3`.
  - Borrowing authority: a yearly government decision `f84615e3`.
  - Service level decision: time-limited; national goals every four years `26c80dac`.
  - State budget months: ⚠ not saved.
- **Palosuojelurahasto (Fire Protection Fund, Brandskyddsfonden):**
  - Grants "vuosittain noin 15 miljoonaa euroa"; special grants usually at most 50 %, general grants at most 75 % `5713ec85`.
  - Equipment grants ("Kalustohankeavustus") go to "hyvinvointialueille, Helsingin kaupungille ja Ahvenanmaan kunnille" and contract volunteer brigades; for counties "yksikköhinnan tulee olla vähintään 40 000 euroa"; brigades above 20 000 euroa (incl. VAT, sis. alv); at most 50 % `0b9c00da`. 2026: 2 232 115 euroa to 45 projects of 106 applications `0b9c00da`.
  - Drones: no drone-only equipment grant seen; grants paid vehicles fitted for UAS work `72185d05`, `83cffd77`, and the Pelastusopisto drone training project `dad735b6`. A dock with a unit price of 40 000 euros or more would meet the county floor ⚠ (not tested by any decision).
  - Law: grants under the palosuojelurahastolaki; the saved consolidated text (version 2019) still names "kunnille, pelastustoimen alueille ja sopimuspalokunnille" `dbf6d8ce`; the fund's own page names the counties `0b9c00da`. ⚠ A later amendment may exist.
  - General grants to SPEK and other organisations ("Yleisavustukset pelastusalan järjestöille") `5713ec85`.
- **EU money:**
  - ISF and BMVI: Finland takes part (programme pages not saved ⚠). The 2026 BMVI drone money is for counter-drone at the border, not DFR ⚠ (press only).
  - Interreg: the CITYAM project (Interreg Baltic Sea Region) piloted a drone dropping a rescue buoy with the Helsinki rescue department `1545831c`.
  - UCPM, Horizon: ⚠ no Finnish rescue drone project saved. rescEU: Huoltovarmuuskeskus UAV and UGV tender, estimated 11000000 EUR `2865862f`.
- **Business Finland:** the "Innovatiiviset julkiset hankinnat" funding service takes applications where "hakijana on julkinen organisaatio" `be1f75ed`. ⚠ Funding rates not saved.
- **Vendor-funded models:** none found ⚠. Skydata offers Skybox as a monthly service, which would sit in the operating budget `7a0b1f98`.

## E. Buying routes and money bands
- **The laws (Finlex open data):**
  - Laki julkisista hankinnoista ja käyttöoikeussopimuksista 1397/2016 (hankintalaki), consolidated `8d967ea8`; reform 519/2026 `a929b7ac`.
  - Erityisalojen hankintalaki 1398/2016 (utilities) `e69734a0`.
  - Laki puolustus- ja turvallisuushankinnoista 1531/2011 `34e8eada`.
  - Laki Hansel Oy -nimisestä osakeyhtiöstä 1096/2008 `c7214e18`.
- **National thresholds (kansalliset kynnysarvot), in force, unchanged by the 2026 reform:** "60 000 euroa tavarahankinnoissa, palveluhankinnoissa ja suunnittelukilpailuissa"; 150 000 euroa works; 400 000 euroa social and health services; 300 000 euroa other special services; 500 000 euroa concessions; below them the law does not apply (§ 25) `8d967ea8`. Law 519/2026 does not list § 25 among the amended sections `a929b7ac`.
- **EU thresholds from 1 Jan 2026 (alv 0):**

| Contract | State central authorities | Other contracting entities (counties, municipalities) | Proof |
| --- | --- | --- | --- |
| Supplies and services | 140 000 euroa | 216 000 euroa | `c9e99944` |
| Works | 5 404 000 euroa | 5 404 000 euroa | `c9e99944` |
| Utilities (1398/2016), supplies and services | 432 000 euroa | 432 000 euroa | `145d268b`, `e69734a0` |
| Utilities, works | 5 404 000 euroa | 5 404 000 euroa | `145d268b` |

  - Proof is the Commission's delegated act as filed with the Council; it applies "1 päivästä tammikuuta 2026" `c9e99944`. The Finnish law still prints the old values (134 000 and 207 000 euroa) and says Commission revisions replace them automatically (§ 26) `8d967ea8`.
  - Whether Poliisihallitus and Rajavartiolaitos each count as a "valtion keskushallintoviranomainen" is not confirmed ⚠.
  - Defence and security (1531/2011): the law prints EU values of "400 000 euroa" for supplies and services, and national thresholds of 100 000 euroa (supplies and services) and 500 000 euroa (works) `34e8eada`. ⚠ The 2026 EU value for directive 2009/81 not saved.
- **Below the national threshold:** the law does not apply; bodies follow their own rules:

| Buyer | Rule | Source |
| --- | --- | --- |
| Vantaa ja Kerava | Under 9 000 euroa: buy from the best supplier, ask for an offer by e-mail; 9 000 to 60 000 euroa: run with the procurement team; under 30 000 euroa a "hintatiedustelu" (price enquiry) with a market check; over 30 000 euroa the electronic small-purchase system, open to all suitable bidders | `90000f01` |
| Pirkanmaa | Small-purchase limits reported as 15 000 euroa (services) and 10 000 euroa (investments) | ⚠ press lead, guide not saved |

- **Between national and EU thresholds:** chapter 11 applies; the buyer must follow a procedure in line with the principles and describe it (§ 100) and publish a notice "verkko-osoitteessa www.hankintailmoitukset.fi" in Finnish or Swedish (§ 101, as amended by 519/2026) `a929b7ac`. Market Court sanctions (ineffectiveness, sanction fee) now apply only to national-threshold works and annex E services and to other purchases above the EU threshold (§ 154 as amended) `a929b7ac`; so a sub-EU drone supply contract cannot get those sanctions.
- **Above EU thresholds:** chapter 5 procedures, notices via HILMA to TED `8d967ea8`.
- **Frameworks and central purchasing:**
  - "Puitejärjestely voi olla voimassa enintään neljä vuotta" (§ 42) `8d967ea8`. Using a central purchasing body's contract or framework fulfils the buyer's duties (§ 20) `8d967ea8`.
  - Hansel: its customers are state agencies, and may also be "kunnat, kuntayhtymät, hyvinvointialueet, hyvinvointiyhtymät" (1096/2008 § 3) `c7214e18`. Vantaa ja Kerava may join "yhteishankintayksiköiden (kuten Hansel tai Sarastia)" tenders `90000f01`. Hansel's electronics DPS (2026) lists CPV 34711200 `f84fcc5f`. ⚠ No Hansel or KL-Kuntahankinnat drone framework found (web search, 5 Nov 2026).
  - Drone framework read in the notice itself: the police "UAS- laitteet puitejärjestely" (police, Åland police, Tulli only; 4 years from mid-2026; suppliers Mikkelin Valokuvausliike, Skydata, Lidarite) `7dfb20ba`, `cfbc58ab`. It names UAS equipment, not docks or dock services; no ceiling on the saved notice ⚠.
- **Purchasing partnerships and in-house:** the 2026 reform requires "vähintään kymmenen prosentin suora omistusosuus" in a company-form in-house entity; the new rule applies from 1 Jul 2027 (health from 1 Jul 2029); existing contracts usable to 30 Jun 2027 `a929b7ac`. The ministry release says counties and municipalities can use "yhteishankintoja ja muodostaa hankintarenkaita" `5825ed68`.
- **Rental, leasing, drone as a service:** leasing and rental count as supply contracts; for open-ended leases the value is "kuukausiarvoa kerrottuna luvulla 48" (§ 30) `8d967ea8`. So Skybox at "3 290 € / kk" `7a0b1f98` counts as 48 times the monthly fee ⚠ (our reading: above the national threshold) Pohde lets the rescue chief sign equipment leases up to 150 000 euroa `87e034be`. ⚠ No drone-as-a-service contract with a public body found; state flights need no "lentotyölupaa" (block F) `b730447b`, but who may fly for a rescue service is not stated ⚠.
- **Innovation procurement:** innovaatiokumppanuus (innovation partnership) when the need cannot be met with goods "markkinoilla jo saatavilla" (§ 38 and § 39) `8d967ea8`. From 18 Jun 2026 a market consultation (markkinakartoitus) is required when the value exceeds "kymmenen miljoonaa euroa" (§ 65) `a929b7ac`. Pohde lets a procurement manager sign "Koekäyttösopimusten" (trial-use agreements) `87e034be`. Business Finland funds public buyers' innovative procurement `be1f75ed`.
- **Gifts:** ⚠ no acceptance rule found. Pohde lets officials give away surplus equipment up to 60.000 euroa `87e034be` (outgoing, not incoming).
- **Urgency and single supplier:** suorahankinta (direct award) when only one supplier can deliver for technical reasons, or for extreme urgency (§ 40) `8d967ea8`; additional deliveries from the original supplier when a switch would cause incompatibility, normally at most three years (§ 41) `8d967ea8`. This is the route for adding docks to an existing network.
- **Security conditions (new 2026):** a buyer may set "turvallisuutta ja varautumista koskevia ehtoja" for the whole life cycle (§ 71) and may exclude a bidder whose reliability is so poor that "kansalliselle tai paikalliselle turvallisuudelle aiheutuva riski olisi ilmeinen" (§ 81, 12 kohta), in force 18 Jun 2026 `a929b7ac`. These are the hooks a buyer could use against a drone supplier on security grounds ⚠ (no drone case seen).
- **Changes in the last 24 months:**
  - Hankintalaki reform 519/2026 (HE 2/2026, TaVM 16/2026), confirmed 16 Jun 2026, in force 18 Jun 2026; § 75 (splitting into lots) and § 125 from 1 Oct 2026 `a929b7ac`, `5825ed68`. Lots: the buyer "on jaettava hankinta erillisiin osiin" unless justified (§ 75) `a929b7ac`. Tenders with one bidder after an open EU procedure must as a rule be rerun unless a market consultation was done `5825ed68`.
  - Further amendments 432/2026 and 798/2026 (exclusion grounds, § 80) ⚠ (seen in Finlex open data, not saved).
  - EU thresholds 2026 to 2027 from 1 Jan 2026 `c9e99944`.
  - National thresholds: no change ⚠ (one news headline claims they rise; the law text says 60 000 euroa `8d967ea8`).
- **Pending:** ⚠ no pending bill on the defence procurement law or thresholds found.
- **Complaints and supervision:** "Kilpailu- ja kuluttajavirasto valvoo tämän lain noudattamista" (chapter 15) `8d967ea8`. Appeals go to markkinaoikeus; a bidder may ask for hankintaoikaisu within "14 päivän kuluessa" (§ 133) `8d967ea8`. ⚠ No Market Court drone case found (web search).
- **TED check (5 Nov 2026, TED API, buyer country FIN, CPV 35613000 or drone words in the title):** 52 notices ⚠ (count from the API run, not a saved page). Buyers: Puolustusvoimat, Rajavartiolaitos, Poliisihallitus, Tulli, Finavia, Huoltovarmuuskeskus, VTT, GTK, universities. No wellbeing county or rescue department drone notice ⚠. The most relevant are saved (block G row 3).
- **HILMA:** hankintailmoitukset.fi is a script app; its open API needs a subscription key ⚠ (not searched). A HILMA attachment was saved once through its blob store `7c077406`.

## F. Permissions to fly drones and docks
1. **State flights.**
   - Aviation Act 864/2014, 2 § 16 and 17: "valtion ilmailulla ilmailua valtion" aircraft; a state aircraft is one used for Tulli, the police, the border guard "tai pelastustoimen tehtävien suorittamiseen" (original 2014 text) `19a9d252`; Swedish: "statsluftfartyg", "räddningsväsendets uppgifter" `6d51bfad`. ⚠ Only the 2014 original was saved; check later amendments before quoting this as current.
   - So police, border guard, customs and **rescue services** fly as state aviation. **Ambulance (ensihoito) is not named** in 2 § 17 ⚠; a county's ensihoito drone would by default be civil (EU) flying ⚠.
   - The rule: Traficom regulation **OPS M1-35 "Valtion miehittämätön ilmailu"**, issued 14.12.2021, in force 1.1.2022, valid "toistaiseksi" `b730447b`. It applies to drones over 250 g "kun niitä käytetään ilmailulain" § 2 state aviation (1.1) `b730447b`. Swedish version `1c159726`.
   - Other authority flying that is not state aviation follows EU 2019/945 and 2019/947; Traficom may give a "poikkeuslupa" for "yhteiskunnallisesti merkittävän tehtävän" (1.2) `b730447b`.
   - State flights need no "lentotyölupaa", and SERA and OPS M1-1 do not apply (3.1) `b730447b`.
   - Background: OPS M1-35 replaced the state part of OPS M1-32 when other drones moved to EU rules; consultation 15.9. to 20.10.2021; Poliisihallitus and Suomen Sopimuspalokuntien Liitto commented; the Liitto asked about "menettelyjen toimivuudesta kiireellisissä tilanteissa" `3ed5ecd1`.
   - Police layers (Traficom and LVM slides, 2023): Ilmailulaki, then OPS M1-35, then "Poliisihallituksen määräys", with a "28-sivuinen toimintakäsikirja" `0a435c78`. ⚠ The Poliisihallitus order itself was not found.
2. **Registration.** No state drone register found. Instead the operator "on ilmoitettava Liikenne- ja viestintävirastolle tiedot käyttäjästä sekä harjoitettavan toiminnan laatu ja laajuus" before starting (3.2) `b730447b`. Flight logs are kept two years and given to Traficom "pyynnöstä" for statistics (7.2) `b730447b`. ⚠ Not public.
3. **Operator approval and training.**
   - Each state operator writes a "toimintakäsikirja" and sends it to Traficom before use; Traficom may order corrections (3.3, 3.4) `b730447b`.
   - Pilot skills list in 4.2 includes "miehittämättömän ilma-aluksen lentoradan ja automaation hallinta" `b730447b`.
   - Police course: 8 h self-study, "30 h (Poliisiammattikorkeakoulu)", 16 h in police units, a practical and a theory test; 589 pilots with valid competence and 642 trained (2022) `0a435c78`.
   - Police fleet classes I1 ("Esim. DJI Mavic / Mavic Mini"), I2 ("Esim. DJI Matrice"), I3 "ei käytössä" `0a435c78`.
   - Rescue: national basic operation models for rescue drone flying came from a Palosuojelurahasto project in 2019 `950a8e3d`; Pelastusopisto UAS courses (2022 to 2023 project) `dad735b6`.
4. **BVLOS and docks.**
   - OPS M1-35 5.5: normal use must be VLOS or E-VLOS `b730447b`.
   - 6.1 allows BVLOS when (a) near an obstacle or at most 15 m above it, or (b) "sitä varten erikseen varatulla alueella" with an operations description, instructions and a safety assessment, or (c) without airspace reservation "erittäin painavista syistä" with a Traficom "poikkeuslupa" `b730447b`. The exemption application needs a toimintakuvaus, turvallisuusarviointi and toimintaohjeistus (9.2) `b730447b`.
   - The pilot definition already covers automatic flight: the pilot follows the route "kun miehittämätön ilma-alus lentää automaattisesti" and can intervene "milloin tahansa" (2) `b730447b`.
   - MTOM max 40 kg; below 150 m (5.1, 5.2) `b730447b`.
   - **No rule found that names a dock**, telakka, telakointiasema, drone-in-a-box or laatikko ⚠ (checked OPS M1-35 fi and sv, its memo, the 2014 Act, the OPS M1-29 memo 2025).
   - Practice: the police dock trials run under police state aviation and must establish "mitä vaatimuksia on juridisesti, teknisesti ja taktisesti" `f1c6677f`.
   - Civil docks (not state aviation) need the EU specific category: "erityisen kategorian toimintalupa" (minister, 9 Jun 2026) `d6f588e2`.
5. **Airspace.**
   - State drones are limited only in UAS zones that a Traficom decision "erikseen" extends to state aviation (OPS M1-35 5.4) `b730447b`.
   - Zones: regulation OPS M1-29; changes take effect on the April AIRAC date; the 2025 round was consulted 24.1. to 28.2.2025 (memo 14.3.2025) `b892a6d3`. Requesters include "Keski-Uudenmaan Pelastuslaitos" for its stations "Hyvinkää, Järvenpää, Kerava" and Vaala prison `b892a6d3`. A dock at such a station would sit inside a restricting zone ⚠ (whether state aviation is covered depends on each zone decision).
   - Police: airspace reservation when needed, and always considered for BVLOS near obstacles `0a435c78`.
   - ⚠ droneinfo.fi (now redirects to traficom.fi), Fintraffic and the airspace app were not saved.
6. **Camera and privacy.** ⚠ Not reached. No tietosuojavaltuutettu drone guidance and no police-law camera section saved. No local camera permission like Belgium's found ⚠. The 2020 police act change 540/2020 (2 luku 11 a §) is about stopping other drones (counter-drone), not police filming `818476f9`.
7. **Dock site permits.** Nothing found on roof or building permits ⚠. The police boxes sit on the roofs of Kouvola main police station and Polamk in Tampere `d84afe1f`, `7f49585a`.
8. **Civil operators.** Specific category from Traficom; "lupien jonot ovat erittäin pitkiä" (minister of transport, 9 Jun 2026) `d6f588e2`. Port of Hanko's dock is run with RumbleTools `17e0b1a0`.
9. **Public records.** Laws and Traficom regulations on finlex.fi `b730447b`, `19a9d252`; UAS zones in OPS M1-29 annexes `b892a6d3`; tenders on TED `cf3b7fdb`; parliament answers through the Eduskunta API `d6f588e2`. ⚠ State operator notifications (3.2), manuals and BVLOS exemptions (9) are not published as a list.
10. **Time to permit.** Civil specific-category queues are "erittäin pitkiä"; Traficom's budget cut "noin 20 %"; radio licences "alle kuukaudessa" `d6f588e2`. No dock permit duration found ⚠. For a state body, moving to a dock means a new manual section and either flights near obstacles, a reserved area, or a Traficom exemption (6.1) `b730447b`.
11. **Chinese drones: no ban found for police, rescue or border guard; Defence dropped DJI.**
    - Puolustusvoimat: "Pääesikunnasta vahvistetaan Helsingin Sanomille, ettei Puolustusvoimissa ole enää käytössä DJI:n lennokkeja"; they now use "ranskalaisen Parrot-yhtiön drooneja" (Kaleva citing HS, Oct 2023) `d9e14a27`. ⚠ The reason and the HS original (paywalled) are not on a saved official page.
    - Police used DJI: "Suomen poliisilla on täsmälleen samaa mallia" (Matrice 210) and "yli 200 droonia" (Yle, Jan 2020) `66ddf92b`; police slides of 2023 still give "DJI Matrice" and "DJI Mavic / Mavic Mini" as class examples `0a435c78`.
    - The police, Customs and border guard frameworks went to Skydata, which sells DJI, Skydio and Autel `cf3b7fdb`, `110d8508`, `f74939a5`. ⚠ Neither notice names the brand delivered.
    - Industry strategy (PIA ry, 31 Jan 2025): authorities should buy "yhteinen droonikalusto" and build domestic maintenance for "huoltovarmuuden" `1c2a5929`. A recommendation.
    - Procurement hook: § 81 point 12 and § 71 of the reformed hankintalaki (block E) `a929b7ac`.
    - **No Eduskunta question, government guidance, Supo or Kyberturvallisuuskeskus statement on DJI found** ⚠ (Eduskunta open data has no full-text search).
    - **Policy line:** no law or civil-authority decision against DJI on any saved page. A DJI lead is real for police, rescue and border guard; not for Defence.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 5 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "Bot check" means the robots.txt call itself got a Cloudflare "Just a moment..." page (HTTP `403`); this is the shared government web platform (poliisi.fi, raja.fi, polamk.fi, 112.fi, valtioneuvosto.fi, vm.fi, intermin.fi, pelastustoimi.fi, maavoimat.fi, puolustusvoimat.fi, tulli.fi, tietosuoja.fi). We never solve it; pages there were saved through Firecrawl or Wayback copies.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | stat.fi classifications; data.stat.fi API | Tilastokeskus | Municipalities, counties, Åland | Free | stat.fi blocks `/hae?`, `/tiku/` and a few paths; data.stat.fi no robots file (`404`) | Classification API (JSON), no key | `179c3a4d`, `49cca161` (no drone) | Universe import | None |
| 1 | Accounts | pelastustoimi.fi list; pelastuslaitokset.fi; 112.fi | SM; the counties' network; Hätäkeskuslaitos | 21 rescue services, network, emergency centres | Free | pelastustoimi.fi and 112.fi bot check; pelastuslaitokset.fi no robots file (`404`) | None | `b57966b5` (Wayback), `46210b6c`, `21241997` | Proof pages | None |
| 1 | Accounts | poliisi.fi, raja.fi, rikosseuraamus.fi, Wayback copy of tulli.fi, metsa.fi, finnhems.fi, maavoimat.fi, satamaliitto.fi, finavia.fi | Agencies | Structure, units | Free | poliisi.fi, raja.fi, maavoimat.fi, tulli.fi bot check; rikosseuraamus WordPress default; metsa blocks search and admin; finnhems and finavia allow all but admin and core paths; satamaliitto WordPress default | None | `11a8abee`, `829e3672`, `5ec79151`, `ac07768b`, `c5c12cd7` | Proof pages | None |
| 1 | Accounts | Laws: Finlex open data and statute PDFs | Oikeusministeriö (Finlex) | Laws in force, original and consolidated | Free | www.finlex.fi blocks only `/_next/image`; finlex.fi redirects there; opendata.finlex.fi no robots file (`404`) | Open data API (Akoma Ntoso XML), statute PDFs | `1f578564`, `8d967ea8`, `26c80dac` | Proof pages | None |
| 1 | Accounts | regeringen.ax (Åland) | Ålands landskapsregering | Protocols, decisions | Free | Drupal default (allows core files, blocks admin paths) | PDF | `cd136d35`, `8a532771` | Out of scope | None |
| 2 | Decision | County hallintosääntö and delegation PDFs (hyvaep.fi, pshva.oncloudos.com, kantahameenhva.oncloudos.com, pohde.fi, vakehyva.fi, kymenhva.fi, itauusimaa.cloudnc.fi) | Wellbeing counties | Rules of procedure, delegation, minutes | Free | hyvaep, kymenhva WordPress default (hyvaep also blocks `/en/*`); pohde allows all; vakehyva Drupal default; itauusimaa.cloudnc.fi blocks RSS and script paths; the two oncloudos hosts have no robots file (`404`) | PDF; oncloudos and CloudNC meeting systems | `3ad7266a`, `5b984ba0`, `fd279f8f`, `87e034be`, `90000f01`, `7dedfff6` | Saved search per county ⚠ | None |
| 2 | Decision | sttinfo.fi county releases | STT Info | Board and committee releases | Free | Blocks `/data/attachments/`, `crawl-delay: 1` | RSS ⚠ (not checked) | `ccfd3c0d`, `9c95a680` | Newsroom feed ⚠ | None |
| 3 | Tender, award | TED, ted.europa.eu | EU Publications Office | Above-threshold notices | Free | Allows `*` except dashboards, login, `/documents/` and similar | Open search API (`ted-save.mts`) | `cf3b7fdb`, `7dfb20ba`, `cfbc58ab`, `110d8508`, `2d0a1f08`, `a91218d3`, `3bebe928`, `13a792c4`, `1a0e0c06`, `5b9136d1`, `83dbafbc`, `2865862f`, `7557fb5f` | A TED connector for FI ⚠ not set up | None |
| 3 | Tender | HILMA, hankintailmoitukset.fi | Hansel (for VM) ⚠ | National and EU notices from all buyers | Free | No robots file (`404`, JSON) | Open API with a subscription key | `7c077406` (an attachment) | A HILMA connector ⚠ | **HILMA API key** |
| 3 | Tender | tenders.tendium.com | Tendium | Copies of HILMA notices | Free | WordPress default | None | `b2fa2b91` | Lead only | None |
| 3 | Frameworks, complaints | hansel.fi; kkv.fi; markkinaoikeus.fi | Hansel; KKV; Market Court | Frameworks; supervision; rulings | Free | hansel blocks `/Shibboleth.sso/`; kkv and markkinaoikeus WordPress default | None read | none | Saved search ⚠ | None |
| 3 | Thresholds | data.consilium.europa.eu | Council of the EU | Commission threshold acts | Free | No robots file (`404`) | PDF | `c9e99944`, `145d268b` | Proof pages | None |
| 4 | Budget | budjetti.vm.fi, vm.fi, valtioneuvosto.fi | VM; Valtioneuvosto | State budget, releases | Free | Bot check on all three (budjetti.vm.fi redirects to vm.fi) | Wayback copies | `5825ed68`, `c19fb65a` (Wayback) | Wayback fallback | ⚠ State budget pages |
| 5 | Grants | palosuojelurahasto.fi; businessfinland.fi | Palosuojelurahasto; Business Finland | Grant rules and decisions; innovation funding | Free | palosuojelurahasto allows all; businessfinland.fi redirects to www, `Allow: /` except CMS paths | PDF decision lists | `0b9c00da`, `72185d05`, `83cffd77`, `be1f75ed` | Saved search | None |
| 5 | Grants | interreg-baltic.eu | Interreg BSR | Project pages | Free | Bot check | None | `1545831c` | Saved search | None |
| 6 | Permission | traficom.fi regulations and memos; finlex.fi authority regulations; droneinfo.fi | Traficom | OPS M1-35, OPS M1-29 zones, memos | Free | traficom.fi allows all; droneinfo.fi redirects to traficom.fi | PDF | `b730447b`, `3ed5ecd1`, `b892a6d3`, `0a435c78` | Saved search | ⚠ List of state operator notifications |
| 6 | Permission | easa.europa.eu | EASA | Drone use cases | Free | Drupal default | None | `bf14280c` | Lead only | None |
| 7 | Privacy, oversight | tietosuoja.fi | Tietosuojavaltuutettu | Guidance, decisions | Free | Bot check | None | none | Manual | None |
| 8 | Parliament | eduskunta.fi; api.eduskunta.fi; avoindata.eduskunta.fi | Eduskunta | Questions, answers, minutes | Free | www.eduskunta.fi allows all; api.eduskunta.fi blocks `/api/` and `/documents/` (our answer PDF came from `/documents/`); avoindata answers an app page, no robots file | Open data API (by document number only) | `d6f588e2` | A parliament connector ⚠ | None |
| 9 | Training | polamk.fi; pelastusopisto.fi | Polamk; Pelastusopisto | Projects, courses | Free | polamk.fi bot check; pelastusopisto allows all | PDF | `9f474b13`, `7f49585a`, `24aec02d`, `dad735b6` | Saved search; newsroom feed ⚠ | None |
| 10 | Events | sppl.fi; app.helppocrm.fi programme PDF; pelastustoimi.fi | SPPL; SM | Programmes, speakers | Free | sppl WordPress default; pelastustoimi.fi bot check | PDF | `088ae4b2`, `a01a2d16`, `e5290d1f` | Event pages | None |
| 10 | Associations | spek.fi; meripelastus.fi; vapepa.fi | SPEK; Meripelastusseura; Vapepa | Members, structure | Free | spek and meripelastus allow all; vapepa WordPress default | None | `d043deaa`, `e8459fc6`, `3e63391c` | Proof pages | None |
| 11 | News | yle.fi, is.fi, aamulehti.fi, ts.fi, kaleva.fi, lansi-uusimaa.fi, kouvolansanomat.fi, abounderrattelser.fi, lentoposti.fi, pelastustieto.fi; Google News | Media | Articles | Free (is.fi, hs.fi, Kouvolan Sanomat, Åbo Underrättelser partly paywalled or login) | **yle.fi forbids ClaudeBot, Claude-Web and anthropic-ai** (other agents get only technical paths blocked); **is.fi, aamulehti.fi and hs.fi forbid anthropic-ai, ClaudeBot, Claude-Web, Claude-User and Claude-SearchBot** (`Disallow: /`); **ts.fi forbids the same five**; kaleva forbids anthropic-ai; lansi-uusimaa and kouvolansanomat forbid anthropic-ai, ClaudeBot and Claude-Web; abounderrattelser WordPress default; lentoposti `crawl-delay: 10`; pelastustieto blocks one plugin path | Google News RSS | `d84afe1f`, `f1c6677f`, `4130cc93`, `b4c06f98`, `d9e14a27`, `aff4a141`, `24700409`, `e5916755`, `950a8e3d` | Saved search; newsroom feeds ⚠ | Paywalled HS story (manual) |
| 12 | Dealers | skydata.fi; visionist.fi | Skydata Oy; Visionist (DJI PR) | Dock service, rentals, references; DJI launches | Free | skydata `Allow: /`, blocks `*?lightbox=`; visionist allows all | None | `72521d49`, `7a0b1f98`, `f74939a5`, `b3e6121c`, `1b40dbd9` | Saved search; newsroom feed ⚠ | Ask Skydata through our partner channel |
| 13 | Competitors | portofhanko.fi; RumbleTools (TED, Yle) | Port of Hanko; RumbleTools | Dock deployments | Free | portofhanko WordPress default | None | `17e0b1a0`, `5b9136d1`, `672f0981` | Saved search | None |
| 13 | Strategy | patriagroup.com (Suomen Droonistrategia) | PIA ry via Patria | National drone strategy | Free | patriagroup.com redirects to www, Drupal default | PDF | `1c2a5929` | Lead only | None |
| 14 | Job ads | **not searched** ⚠ (candidates: poliisi.fi jobs, Työmarkkinatori, county career pages) | | | Free | ⚠ | ⚠ | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of bot-checked pages | Free | robots.txt returned `404` | Wayback API (rate-limited, `429`, on 5 Nov 2026) | `b57966b5`, `ac07768b`, `c19fb65a`, `8d503c6e`, `5825ed68` | Fallback in the collectors | None |

Other hosts checked: european-union.europa.eu and elinvoimakeskus.fi allow all (elinvoimakeskus forbids ClaudeBot, anthropic-ai and Claude-Web); samediggi.fi WordPress default; doria.fi forbids ClaudeBot, anthropic-ai and Claude-Web and served a Cloudflare check to pages; edilex.fi answered a Cloudflare "Attention Required!" page; verkkouutiset.fi, logistiikkalaitos.fi, intermin.fi bot check.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Finnish and Swedish (both official). Sámi: none seen ⚠.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`). Note: the app maps FI to Finnish only; the Swedish list is the Sweden one.
- **Finnish list today:** drone: drooni, droonit, miehittämätön; dock: drooniasema, telakka, ensivaste; agency: poliisi, pelastuslaitos.
  - Seen on saved FI pages: drooni, droonit `615d7082`, `9f474b13`; miehittämätön `b730447b`; poliisi `d84afe1f`; pelastuslaitos `615d7082`.
  - drooniasema: the base form is **not seen**; only the inflected "drooniaseman", once, in a reader letter `b4c06f98`.
  - telakka: seen, but mostly as **shipyard** ("Meyerin telakka" `b892a6d3`; "telakka- ja pelastuspalveluja" in the rescue law `a544f04e`). In the dock sense only in compounds and one RumbleTools story: telakkaratkaisu `7c077406`, "telakassa" `672f0981`. Search it only next to drooni.
  - ensivaste: seen, but it means EMS first response ("tuottaa ensivaste" and ambulance services) `efa1a35e`, not DFR. Suggest dropping it from the dock list.
- **Swedish list today (SE):** drönare, drönaren, UAV; drönarstation, docka, "första insats"; polisen, polis, räddningstjänsten, räddningstjänst.
  - Seen on saved FI pages: drönare, drönaren, polisen `24aec02d`, `f8398dc4`; räddningstjänsten `f8398dc4`; UAV in Finnish pages `7f49585a`.
  - Not seen: drönarstation, docka, första insats ⚠. Finland-Swedish uses räddningsverk ("Egentliga Finlands räddningsverk") `24700409`, "Mariehamns räddningsverk" `cd136d35`, and dockningsstation `24aec02d`.
- **Not seen on any saved FI page:** droonitelakka, droonikoti, droneasema, drooniasema (base form), laskeutumisasema (alone), drooniryhmä, drooniohjaaja ⚠.
- **New, seen on pages (suggest adding):** telakointiasema, droonilaatikot, Drone in a box, DIB, ensipartiona, drönarna `24700409`, dockningsstation, räddningsverk, polisinrättning, lägescentralen, Poliisiammattikorkeakoulu, Skybox, DJI Dock (below).

1. **Drone (fi):** drooni, droonin, droonit, drooneja, droonikalusto `615d7082`; drooneja, droonijärjestelmä `bdc7dfc6`; droonikokeilu, droonilaatikot `f1c6677f`; lennokki `075d3435`; lennokkeja `d9e14a27`; miehittämätön ilma-alus `7f49585a`; miehittämättömien ilma-alusten, kauko-ohjaaja `b730447b`; kuvauskopteri `cf3b7fdb`; robottihelikopterit, RPAS-yksikkö `f256625f`; UAS, UAS-strategia `0a435c78`; dronet, drone `72521d49`.
   **Drone (sv):** drönare, drönaren, "obemannat luftfarkostssystem" `24aec02d`; obemannade luftfartyg `1c159726`; statsluftfartyg `6d51bfad`.
2. **Dock (fi):** telakointiasema `9f474b13`; telakointi-asema `7f49585a`; telakka, telakassa `672f0981`; telakkaratkaisu `7c077406`; laskeutumis- ja latausasema `1b40dbd9`; "drone latausalustaan", latausasema `72521d49`; laatikossa (police box) `d84afe1f`; droonilaatikot `f1c6677f`; "Drone in a box", DIB `9f474b13`, `4130cc93`; drone-in-a-box `72521d49`; docking station (English notices) `5b9136d1`, `17e0b1a0`. **Dock (sv):** dockningsstation, "Drone in a box" `24aec02d`.
3. **DFR (fi):** "drooni voi toimia ensipartiona" `9f474b13`; "rikospaikalle voi ehtiä ensimmäisenä poliisipartion sijaan drooni" `d84afe1f`; reader letter headline "Drooni ehtisi hätätilanteessa paikalle ennen paloautoa tai poliisipartiota" `b4c06f98`. **(sv):** "drönaren fungera som en första patrull" `24aec02d`.
4. **DJI as written:** DJI Matrice 210 `66ddf92b`; DJI Matrice, DJI Mavic / Mavic Mini `0a435c78`; DJI Dock, Matrice 30 Dock `1b40dbd9`; DJI Dock 3 `72521d49`; DJI DOCK 2, DJI M350 RTK, DJI MAVIC 3 Enterprise `f74939a5`; "DJI Matrice 4D ja 4TD" `72521d49`.
5. **Competitors and others:** Skydio X 10 `f74939a5`; Parrot `d9e14a27`; RumbleTools, Skynest `17e0b1a0`, `5b9136d1`; Schiebel Camcopter S-100 `e5916755`; Skybox (Skydata's DJI Dock service) `72521d49`; police framework winners Mikkelin Valokuvausliike Oy, Skydata Oy, Lidarite Oy `cfbc58ab`; Dustin Finland Oy `cf3b7fdb`; Teknosafe Oy `a01a2d16`. Counter-drone: Frontline Responses Finland Oy `7557fb5f` (not DFR).
6. **Agencies (fi):** pelastuslaitos, Lapin pelastuslaitos `615d7082`; Helsingin pelastuslaitos `075d3435`; pelastustoimi `950a8e3d`; hyvinvointialue `1f578564`; ensihoito ("Varsinais-Suomen hyvinvointialueen ensihoito") `d9ccd595`; poliisilaitos, tilannekeskus `9f474b13`; Poliisihallitus, Tulli `cf3b7fdb`; Rajavartiolaitos `110d8508`; Poliisiammattikorkeakoulu `9f474b13`; VPK `72185d05`; Sopimuspalokuntien Liitto `3ed5ecd1`; Hätäkeskuslaitos `21241997`. **(sv):** räddningsverk `24700409`, `cd136d35`; Frivilliga räddningstjänsten `f8398dc4`; Gränsbevakningsväsendet `8d503c6e`; polisinrättningarna, lägescentralen `24aec02d`; välfärdsområde (välfärdsområdena) `351f5e0a`.
7. **Procurement:** hankinta `cf3b7fdb`; "UAS I1-järjestelmän hankinta" `110d8508`; puitejärjestely `7dfb20ba`; dynaaminen hankintajärjestelmä `f84fcc5f`; Request for Information `2d0a1f08`; (law, not a drone page) suorahankinta, innovaatiokumppanuus, hankintaoikaisu, kansalliset kynnysarvot `8d967ea8`; markkinakartoitus `a929b7ac`; hintatiedustelu, hankintaohje, tilausoikeus `90000f01`; "ilman arvonlisäveroa" `8d967ea8`. ⚠ kilpailutus, minikilpailutus, hankintapäätös, markkinavuoropuhelu: not on a saved drone page.
8. **Decision and budget:** palvelutasopäätös `26c80dac`; talousarvio `f84615e3`; investointisuunnitelma `f84615e3`; hallintosääntö `5b984ba0`; viranhaltijapäätös `fd279f8f`; toimintasääntö `efa1a35e`; aluevaltuusto, aluehallitus `90b107a9`; toimintamenomääräraha `d6f588e2`. (sv) servicenivå `48a5bf48`.
9. **Permission:** valtion ilmailu, toimintakäsikirja, poikkeuslupa, lentotyölupaa, E-VLOS, BVLOS `b730447b`; (sv) "drift utom synhåll" `1c159726`; "erityisen kategorian toimintalupa", radioluvat `d6f588e2`.
10. **Counter-drone (keep apart, not DFR):** "Miehittämättömän ilma-aluksen kulkuun puuttuminen" (poliisilaki 2:11 a) `818476f9`; "UAS- havainnointijärjestelmä" `7557fb5f`; droonitorjunta, jammerilaki `d6f588e2`; (sv) antidrönarsystem `8d503c6e`.
11. **Events:** Palopäällystöpäivät, Varautumisen foorumi `088ae4b2`; Pelastustoimen ajankohtaispäivät `e5290d1f`. ⚠ Turvallisuusmessut: no drone page found.

## I. Market context
1. **Drone and dock users.**

   | Body | What | Dock? | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Poliisiammattikorkeakoulu (Tampere) with Sisä-Suomen poliisilaitos | "sääsuojattu telakointiasema" on the Polamk roof, flown from the situation centre; Aug 2025 to Dec 2026 | **Yes (maker not named ⚠)** | Official | `9f474b13`, `7f49585a`, `b1fbaede`, `24aec02d` |
   | Kaakkois-Suomen poliisi, Kouvola main station | Drone kept "laatikossa" on the roof, sent by the situation centre; in use from "loppukesästä" 2026 | **Yes (maker not named ⚠)** | Press | `d84afe1f`, `bdc7dfc6`, `f1c6677f` |
   | Police, national | 348 systems in operational use, 642 trained pilots, 4023 operational flights (2022) | No | Police slides | `0a435c78` |
   | Police in the Lohja and Raasepori area | Drone up "jopa 150 kertaa vuodessa" | No | Press | `aff4a141` |
   | Lapin pelastuslaitos | Three new drones, "noin 8 000 euroa kappaleelta"; drones since 2020 | No | Press | `615d7082` |
   | Helsingin pelastuslaitos | First drones 2020, now "kolmella asemalla" | No | Press, EASA | `075d3435`, `bf14280c` |
   | Varsinais-Suomen pelastuslaitos | Drones in use ⚠ (paywall stub); spoke on DIB at Palopäällystöpäivät 2026 | No | Press, programme | `24700409`, `a01a2d16` |
   | Rescue services overall | Drones at "joka toinen" rescue service (2019) | No | Press | `f256625f` |
   | Varsinais-Suomen hyvinvointialue, ensihoito | AED drone exercise (Naantali, 2025) | No | Press | `d9ccd595` |
   | Päijät-Häme volunteer brigades | UAS work for the rescue service, vehicles paid by the fund | No | Fund decisions | `72185d05` |
   | Rajavartiolaitos | UAS I1 from Skydata, Dec 2025; RFI for a new fleet, contract "on 2027" | No | TED | `110d8508`, `2d0a1f08` |
   | Frivilliga räddningstjänsten, Österbotten | One thermal drone from grants | No | Press | `f8398dc4` |
   | Port of Hanko | RumbleTools Skynest, from 12 Dec 2025 | **Yes (RumbleTools, not DJI)** | Own page | `17e0b1a0` |
   | University of Turku with Suomen ympäristökeskus (SYKE), National Land Survey, Aalto, Oulu | "Aerial drone fleet with docking station", awarded to RumbleTools Oy, 2024 | **Yes (RumbleTools, not DJI)** | TED | `5b9136d1`, `83dbafbc` |
   | Jamk (Jyväskylä) | "Drone in a box" tender for a farm project | Yes (research; winner ⚠) | Tender site | `b2fa2b91` |
   | Finavia | RFI "Drone Solutions for Airport Operations", Jul 2026 | ⚠ dock not named | TED | `13a792c4` |
   | Huoltovarmuuskeskus with STUK | UAV and UGV with radiation meters for rescEU | No | TED | `2865862f` |

   **No DJI dock at a Finnish public-safety body is confirmed.** The two police docks are real, but no saved page names the maker ⚠. Polamk says DIB is used in Finland "ainakin aluevartiointiin" and that "kaupungit" are interested in shared DIB systems `9f474b13`.
2. **DJI dealers.**
   - **Skydata Oy (Espoo ⚠):** Skybox, a "drone-in-a-box" service on DJI Dock 3 with FlytBase software `72521d49`; rents DJI DOCK 2 `f74939a5`; won the police and Customs drone framework (with Dustin) `cf3b7fdb`, the police UAS framework 2026 `cfbc58ab` and the border guard UAS I1 `110d8508`. Its reference list names Poliisihallitus, Poliisiammattikorkeakoulu and the Kymenlaakso, Pohjois-Karjala, Pohjanmaa and Pohjois-Savo rescue services `b3e6121c` (a vendor list, no dates; the saved part starts at K ⚠). **Best candidate for the police dock supplier ⚠ (not proven).**
   - Visionist (DJI PR agency) announced DJI Dock in Finland in 2022 `1b40dbd9`.
   - ⚠ Other DJI dealers in Finland not checked.
3. **Competitors and dock networks.**
   - RumbleTools Oy (Imatra): docks at the Port of Hanko `17e0b1a0` and for universities `5b9136d1`, `83dbafbc`; a military drone and "telakassa" with Sisu `672f0981`.
   - Skydio and Autel: rented or sold by Skydata `f74939a5`. Parrot: Defence `d9e14a27`. Schiebel: border guard sea UAS `e5916755`.
   - **Switching windows:** police and Customs framework awarded 21 Nov 2023 `cf3b7fdb`; police UAS framework from mid-2026 for "neljä (4) vuotta" `7dfb20ba`; border guard UAS I1 Dec 2025 `110d8508`; border guard new fleet contract "on 2027" `2d0a1f08`; border guard micro-UAS cancelled Oct 2026 (estimated 450000 EUR) `a91218d3`, `3bebe928`. ⚠ Contract end dates are not on the saved notices; all are paid from the agencies' own budgets ⚠ (not stated).
4. **Bodies, events, media.** Palopäällystöpäivät 2026: talk "Uudet teknologiat kentällä: Drone-in-a-Box (DIB)" with Varsinais-Suomen pelastuslaitos, the Polamk national UAS coordinator and Teknosafe Oy `a01a2d16`, `088ae4b2`; Pelastustoimen ajankohtaispäivät `e5290d1f`; trade media Pelastustieto `950a8e3d`, Lentoposti `e5916755`. Strategy: "Suomen Droonistrategia" (PIA ry, 31 Jan 2025) `1c2a5929`. Business Tampere's study on shared drone services listed "33 telakkaratkaisutarjoajaa" `7c077406`.
5. **Parliament.** KK 218/2026 vp (Marko Kilpi, kok) on slow Traficom permits; answer by minister Lulu Ranne, 9 Jun 2026 `d6f588e2`. ⚠ No question on fleet counts, budgets or DJI found.
6. **Price benchmarks.**
   - DJI Dock with Matrice 30 Dock: "25 999" to "29 999 euron suositushintaan"; "Kaikki hinnat sisältävät 24 prosentin arvonlisäveron" (list price incl. VAT, 2022, purchase) `1b40dbd9`.
   - Skybox (DJI Dock 3 as a service): "alkaen 3 290 € / kk" (rental; VAT not stated ⚠) `7a0b1f98`.
   - Lapland rescue drone: "noin 8 000 euroa kappaleelta" (purchase; VAT not stated ⚠) `615d7082`.
   - Police and Customs drone framework: 3439480.62 EUR awarded (VAT not stated ⚠) `cf3b7fdb`; border guard UAS I1: 2000000 EUR `110d8508`.
   - RumbleTools dock fleets: 150000 EUR and 100000 EUR (TED values; VAT not stated ⚠) `5b9136d1`, `83dbafbc`.
7. **Dealer channel.** State bodies buy above threshold through TED; Skydata holds the police and border guard awards `cf3b7fdb`, `cfbc58ab`, `110d8508`. Hansel's electronics DPS (2026) lists CPV 34711200 `f84fcc5f`. ⚠ HILMA (below-threshold rescue and county buys) was not searched.

## J. Gaps and owner decisions
1. **Confirm the police dock maker.** Polamk and Kouvola say "telakointiasema" and "laatikossa" but name no maker `9f474b13`, `d84afe1f`. Options: ask the Polamk project (it ends Dec 2026 `7f49585a`), or a records request (tietopyyntö) to Poliisihallitus ⚠. Until then no Finnish police dock counts as a Confirmed DJI dock.
2. **Ask Skydata through our partner channel** whether Skybox (DJI Dock 3 on FlytBase) `72521d49` is the Polamk and Kouvola system, and which rescue services have tested it. Skydata already builds on FlytBase, so this is a partner question, not outreach.
3. **Åland: confirm out of scope** for Phase 1 (A5) `8a532771`, `cd136d35`.
4. **HILMA API key.** County and rescue drone buys below the EU threshold are only in HILMA (§ 101) `a929b7ac`; its API needs a subscription key ⚠. Also decide on a TED connector for FI and an Eduskunta connector in Settings › Data sources ⚠ (not set up).
5. **Approve the word list** in H: drop "ensivaste" (EMS sense) and keep "telakka" only next to drooni; replace "drooniasema" with telakointiasema; add droonilaatikot, "Drone in a box", DIB, ensipartiona; and decide whether FI also searches the Swedish words dockningsstation, räddningsverk, polisinrättning, drönare (the app maps FI to Finnish only).
6. **Watch § 81 point 12.** Before calling a DJI lead safe, check whether any Finnish buyer uses the new security exclusion against Chinese suppliers `a929b7ac` ⚠.
7. **Gaps (not reached):** the Poliisihallitus drone order and manual; police signing limits; the ten counties where rescue runs ensihoito; Helsinki's rescue committee chain; palvelutasopäätös texts; 2026 county funding and state budget lines; private ambulance operators; airport names and owners; SYKE; ÅHS; tietosuoja guidance and police camera rules; dock site permits; contract end dates; job ads; other DJI dealers; the HS Defence story; any Eduskunta question on DJI.
8. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not usable (do not cite):
- `10e2d111` finlex.fi Kielilaki 423/2003: Finlex page shell, 586 characters.
- `d2d8d1ae` stat.fi Kunnat 2026: the list loads by script (use the stat.fi API).
- `c20f378c` rikosseuraamus.fi prisons page: 289 characters (the centres page `5ec79151` has the list).
- `ae4d6718` raja.fi hallintoyksiköt: 377 characters.
- `e5290b1c` finlex.fi consolidated Aviation Act: script app, 282 characters.
- `721cbbbb` Tamperelainen: title only. `0afc6bb4` Kouvolan Sanomat: login wall, first lines only.
- `a544f04e` pelastuslaki 379/2011: cited only for the shipyard sense of "telakka".
- `a446a69e` pelastustieto.fi robotics post: no drone lines. `3af01c47` verkkouutiset.fi: about the US, not Finland.
- `9f271e01`, `f4604d16` TED notices: saved, not cited.
- `59dea661` skydata.fi use cases: the "Flytbase Skybox" line from search did not re-check on the saved text.
- Thin but cited: TED `0f61cbae` and `6f0c4879` hold buyer, date and CPV only; `7dfb20ba` and `cfbc58ab` have no value or ceiling; `24700409` is a paywall stub; `088ae4b2` has partly reversed text (use `a01a2d16`); `c5c12cd7` holds only the count of 20 airports.

## Full page ids
Every id cited above, in full (sorted):
```
05ffb2f5-01f1-4089-9768-6913ec3d1261 075d3435-7db1-42a5-a9fe-6a673623974f
088ae4b2-58c3-4bd4-a97c-edec3b199257 0a435c78-80e0-4ca9-8baa-1af3a838f455
0afc6bb4-bf99-46b4-ae50-6f7d34b7204f 0b9c00da-7178-4b14-a7f7-2fbcd5008e8e
0f61cbae-3686-4c1f-9c57-be23d4becdde 10e2d111-59ba-480d-9e34-78f6c427d8b3
110d8508-7ce6-41bb-b6f5-48af6fd63248 1172f1aa-6c23-4255-a074-9f3b83a55d16
11a8abee-c7d0-4aeb-9bcf-4f36e8b8709e 13a792c4-0380-49f7-b5a2-657828a2a413
145d268b-1e3a-4826-b6a1-d7859afe9909 1545831c-4761-4e57-a192-6284b2e6d118
179c3a4d-82d2-44a6-ab1e-a49b58d84b40 17e0b1a0-5f9f-41ca-81a0-801620db439a
1901b367-d93e-4c18-80be-c7fa5e65fa29 19a9d252-542d-475f-9691-b16f6786f0b1
1a0e0c06-d7f9-412a-9ac5-a6dab7b3df45 1b40dbd9-b81a-4717-a9c7-b350a264a406
1c159726-f632-4447-98f8-cebc7beaca5b 1c2a5929-f700-4765-a880-ec5000272a88
1f578564-24c9-4f7c-a9e6-6d1ead9e81eb 21241997-02b9-4632-9511-de8b22fead56
24700409-771a-4332-a8bf-f9d178a5a99a 24aec02d-2cbe-41e4-9728-c1cf1924455b
26c80dac-88fd-4cb8-bfa7-cda09c79aa21 2865862f-41bf-4d48-8584-6573eda76a4b
2d0a1f08-05d9-4e15-86d9-bcdb04c735e3 34e8eada-9144-4928-bd89-8b400fbe35fd
351f5e0a-e483-4534-89b1-d63a631a3744 3586ee1f-1720-443d-9d6f-e7bd335d6473
39637547-4b8d-4955-ac2a-1c03a38f7ab1 3ad7266a-6b8e-4a64-b245-ede5b020385b
3af01c47-7837-491e-bb5c-4cde3f7190a0 3bebe928-8bd8-422d-b1b3-c5ca007e1b81
3e63391c-b5c3-4af4-b94e-8d124a47dede 3ed5ecd1-f473-4bcc-a441-1b1b814c243d
4130cc93-36fe-46dd-8382-596dd9ebf7ec 44eb632f-9d00-44f1-bce6-15129116fa0e
46210b6c-f13c-4a03-abea-09d6c2f49c66 48a5bf48-d84f-4afa-86c8-8404983a081a
49cca161-dcde-461d-887f-a08fd8b7e6d6 4bc1e23e-dc7b-41e7-a2dc-505cae60cdc9
4e34f78e-627f-42ff-91b2-d7f107d602dd 55fb0193-5337-4634-a455-51cdf9a93140
5713ec85-bcb8-4aac-8131-839616493a0b 5825ed68-d779-4fc8-821c-35f623597952
59dea661-e1b3-42e2-bef7-250f20b33820 5b9136d1-adbd-44f9-b248-be511604ed96
5b984ba0-1efb-4410-92c7-ae3211fea551 5d3d0d8e-2640-47e4-8555-11a0c5f51d79
5ec79151-9f8f-44e4-8288-19077ac16f86 615d7082-b896-4e74-ac02-2ccf7ac42635
66ddf92b-8ffb-4dfe-98ed-2e6cf782781a 672f0981-b2c4-4b42-a964-7e302ab5a5a2
6d51bfad-7c97-4e34-8caf-b50a18f48441 6f0c4879-1941-4c66-8fa9-d1363c36356f
72185d05-9c6d-48fd-8213-13f710a66ce2 721cbbbb-b109-4112-b088-456a5783e065
72521d49-87fd-43aa-a4ee-c50ec706f316 74bf79a2-cca8-442c-921f-43b9491cffa3
7557fb5f-eb83-46e1-8505-e507ef270bc8 787dace9-70f3-4931-a2a0-842215362d47
7a0b1f98-38de-4c06-8e38-6bad34271456 7c077406-c361-4343-ab10-2f7d71de0bd2
7dedfff6-62e1-492f-ba54-009342f05233 7dfb20ba-9050-4a5a-bd01-533815aba50d
7f49585a-bcd8-4e2b-b098-c958fa890f17 818476f9-499b-444f-af84-6e0a8198e2d6
829e3672-22c6-401c-b9f9-003b4a5dc5a0 82d3bbf2-f398-4e0b-a0a2-80f09f359c44
83cffd77-7c39-4954-b490-6b8e15176eb0 83dbafbc-b48a-439d-b450-acfde47c806a
87e034be-3de0-43e8-be8a-916394a488ce 88b19945-0be4-469d-b2b0-572f18d505ab
88ff5032-97c5-40a3-84e6-f0d7d05d40e7 8a532771-9bff-4b67-a1cc-fa57847ffe23
8d503c6e-7273-4084-8fcb-03e4b55d5e7e 8d967ea8-832b-4d19-af34-1a0d7e918d53
8fab2cbb-8da7-4a1d-988e-7e682f578334 90000f01-4116-4db3-b5bb-580ae2c4c6ad
90b107a9-7dc9-47f0-9734-0da97a35a2f3 950a8e3d-7453-4fd3-94b2-141deecb969f
97a52e72-9a24-4e07-95d0-ff911b4680bb 9c95a680-1cb6-4bd0-b0ca-d2a6461b892f
9f271e01-ccca-4238-8009-9c2722f7c29f 9f474b13-76ba-4e93-ac6e-9addf011d15e
a01a2d16-5452-460f-8cae-4c7264719a4f a446a69e-55a4-4264-8a3f-ba70060be26d
a544f04e-fe9c-48c3-9553-6a323337086d a91218d3-8fff-403d-80d3-2bdaea346189
a929b7ac-7f22-456e-b488-d1d2e434f998 ac07768b-6705-4a21-9ac2-11eac3568655
ae4d6718-3e0c-47f9-803a-563d2863f978 aff4a141-b9ef-41a6-ab21-f2c708444d26
b062fc78-fa6a-4b6f-8e3c-ee1592d236ec b1fbaede-4b4d-4a36-b255-26273a3f20de
b2fa2b91-92dd-462e-8ac0-e20139c18128 b3e6121c-a0af-4059-8547-1c8ed6b9cf66
b4c06f98-f1d3-4c3b-a3f3-8caaa7270b15 b57966b5-69ff-4ad7-89c1-64f4a2cf2a52
b730447b-3aff-4c27-8894-b93267a52692 b892a6d3-3c85-4eed-8cff-162fc123f815
bdc7dfc6-89ef-4d5c-bdf5-19e14531bcda be1f75ed-d140-42b1-8237-69f0c9c172c6
bf14280c-e99e-4b6d-9fc7-371b8ba84f79 c19fb65a-e985-4bf9-b127-ae17c1ea85ac
c20f378c-4cc0-424c-8f3e-f84c5bbc21db c41b4e09-8f39-4268-960b-241278792fee
c42436ee-648f-4e9a-b940-46ba7e7b47d7 c5c12cd7-c65a-4c03-bf25-66015b33d5b4
c7214e18-c40a-44e1-9412-cf43f89b422c c9e99944-10b6-4999-a8bc-8cba0926d814
ccfd3c0d-6562-4bcf-86f9-9f1815a76418 cd136d35-81a2-4113-9f7f-2cfbc3d3733e
cf3b7fdb-e22d-4b09-a908-8d7571b7d246 cfbc58ab-518d-46b7-893f-70c66a151b84
d043deaa-1e89-4553-96a8-3bc415212f35 d2d8d1ae-7d24-4425-823f-59ef520f239a
d6f588e2-ac9b-4131-87f3-e5296d944a76 d84afe1f-a6a1-4ba3-aae9-41c9437db9f7
d9ccd595-4708-4699-af96-f0b25f3239ff d9e14a27-9ab0-4afb-bcaf-5769e381aa2d
dad735b6-2801-42f5-af9d-30e3a6c5f865 dbf6d8ce-90de-4e6f-b59b-0f4054553e0d
dd15b965-6524-4c92-8a72-ad774e89f4c2 e5290b1c-d095-494a-837e-a68c90059f65
e5290d1f-d3b8-4d4a-b5d4-69ce94cf0540 e5916755-ad46-430f-939d-0f756990fbd4
e69734a0-ee8a-4f52-80d5-ffdb2f3dc70d e8459fc6-1f5f-47e6-af7b-56dcb5f712e5
ec2bb61c-c81f-484f-b1df-f8485266d904 efa1a35e-63a8-4080-8bcb-c156d9952137
f0e0392d-d584-4810-bb95-991157791546 f1c6677f-77b5-45d6-a493-75f1bb82ea25
f256625f-fe9e-4bc9-8fa8-6ddea4c003eb f4604d16-7b90-4af6-a2e1-c17680d7152f
f71bc4d0-d9dc-472a-a0c4-867df7f480cc f74939a5-03fb-40f2-b067-f860b53bf153
f8398dc4-937c-40bf-a153-c62121391200 f84615e3-9fa0-4f18-95fa-069b0b4e7bb5
f84fcc5f-39be-44bb-8ae9-35190f36732e fd279f8f-c0b7-4571-951c-e2069cfb6288
```
