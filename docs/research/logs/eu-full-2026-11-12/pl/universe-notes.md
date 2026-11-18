# Poland (PL): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 1,019 accounts imported and approved in 13 batches, 93 parents fixed, `worklist.txt` / `worklist.csv` written (1,021 rows: the 1,019 new ones plus the 2 that were already on the PL worklist). Left for the owner: 4 powiat rows with exact same-name matches (below). Nothing else open.

Feed: `research:pl:pl-full-uni` ("Research PL · Full account list (universe) sources"). Files: `scripts/seed/universe/eu/pl-*.json` and `pl-not-included.json`; CSVs `scripts/seed/universe/universe-pl-*.csv`. Logs in this folder: `upload.log`, `approve1.log`, `undecided.csv`, `decide-*.log`, `set-parents.log`, `all-accounts.csv`.

Already in the app before this run (leads-first, 12): MSWiA, KGP, KSP, KG PSP, KW PSP Gdańsk, KM PSP m.st. Warszawy, KG SG, TOPR, OSP Bodzanowice, Gmina Węgierska Górka, Gmina Lipowa, Gmina Rajcza. None was imported again.

## Per segment

| File | Imported | Source list (saved page) | Left out |
|---|---|---|---|
| pl-police | 18: 16 KWP (incl. KWP z siedzibą w Radomiu), CBŚP, CBZC | info.policja.pl "Jednostki Policji" `3d1de23b` | KMP/KPP/KRP (buying level is the KWP, brief + map §B; not counted), BOA (part of KGP), CLKP, BSWP, police schools |
| pl-fire | 349: 15 KW PSP + 334 KM/KP PSP | KG PSP "Komendy Wojewódzkie PSP" `5f83387c`; 16 KW lists: `83f71e83` `4c6fb9d1` `583cb0ec` `bd86cfca` `4813290a` `7f5ff058` `cf1eb20e` `5db9b248` `59604cc0` `19af7e12` `0ac4ac83` `f9953b03` `03315d49` `18813445` `a47c58f4` `6eec5845` (straz.lublin.pl) | PSP schools; OSP (thousands, the gmina buys their kit); KW Gdańsk and KM Warszawa already in |
| pl-civil-protection | 17: RCB + 16 urzędy wojewódzkie | gov.pl "Katalog jednostek" `41027150`; RCB gov.pl site | — |
| pl-search-rescue | 10: GOPR + 7 Grupy, WOPR, MSPiR (SAR) | gopr.pl `6faa13b1`; wopr.pl; sar.gov.pl `df06c5f0` | regional WOPR units (no list read) |
| pl-ems | 1: LPR | lpr.com.pl | ground EMS (dysponenci ZRM, no national list read) |
| pl-coast-border | 9 SG oddziały (Morski OSG = sea border) | strazgraniczna.pl "Oddziały SG" `718031f5` | SG training centres |
| pl-customs | 32: 16 IAS + 16 UCS | KAS regional sites and gov.pl ias-/ucs- site titles | 400 urzędy skarbowe, delegatury, oddziały celne |
| pl-prisons | 126: CZSW, 11 OISW, 75 ZK, 39 AS | sw.gov.pl "Znajdź jednostkę" (13 pages) `b7fd846a` | 56 oddziały zewnętrzne, 15 ZOZ, 3 training centres, CZSW bureaus |
| pl-military | 12: KG ŻW + 11 oddziały | wojsko-polskie.pl/kgzw "Oddziały" `629eacbc` | — |
| pl-ports-airports | 17: 3 port authorities, 14 operators of the 15 certified public airports (PPL runs Chopin and Radom) | port sites; ULC "Rejestr Lotnisk Cywilnych" 20.04.2026 `5eef9574`; krakowairport.pl, airport.com.pl, lotnisko.lubuskie.pl | 51 small aerodromes; PAŻP (owner decision) |
| pl-environment | 36: DGLP + 17 RDLP; GDOŚ + 16 RDOŚ; Wody Polskie | lasy.gov.pl RDLP list `fa2a32a4`; gov.pl rdos-* titles | ~430 nadleśnictwa (ZUP LP buys for all); RZGW; 23 national parks (no list read) |
| pl-regional | 16 województwa (samorząd) | GUS BDL level 2 | — |
| pl-municipalities | 376 of 380 (4 wait for the owner): 314 powiaty + 66 miasta na prawach powiatu | GUS BDL level 5 `0764334a` (2 abolished units dropped: Powiat warszawski 2002, Wałbrzych do 2002) | ~2,413 other gminy (brief: powiats are the municipal level); straże miejskie (part of their city) |

Totals: 1,023 rows built, 1,019 imported. With the 12 earlier accounts, PL has 1,031 accounts.

## Choices and how values were set
- **Exact native names** are the units' own pages: gov.pl site titles for every KM/KP PSP with a gov.pl site (226), KW titles, KAS and RDOŚ titles. Where only a list page gave the name (kujawsko-pomorskie, lubuskie, mazowieckie, zachodniopomorskie, lubelskie PSP), "PSP" was written out as "Państwowej Straży Pożarnej", the form every unit site uses. RDLP: "RDLP" written out as in forest law art. 32. MSPiR: sar.gov.pl says "MSPiR"/"Służba SAR"; the full name is written out (flagged in the row note). ŻW names were in capitals on the page; written in normal case.
- **Names for long tails stay in Polish** (KM/KP PSP, ZK/AS, OISW, RDLP, RDOŚ, ŻW oddziały): no checked English form. Powiaty: "<adjective> County"; the 10 names used in two województwa carry "(Województwo)" in the English name only.
- **Cities with powiat rights:** native name = the city name from GUS BDL ("Powiat m. Kraków" → "Kraków"); Warsaw = "Miasto Stołeczne Warszawa" (BDL "m. st." written out).
- **Register numbers:** REGON and NIP for the 226 KM/KP PSP with a gov.pl site (site footer); TERYT for powiaty, cities and województwa (from the BDL unit id); REGON for RCB, GDOŚ, Wody Polskie, ZMP Gdynia. Not read for the rest (noted per row as "REGON not read").
- **Region:** województwo from TERYT (municipalities, regional) or from the KW/KWP/KAS list the unit sits on (one województwo per KW PSP, KWP, IAS). Blank for prisons, SG, ŻW, SAR, forestry, environment, airports, ports.
- **Types:** urzędy wojewódzkie = `emergency_management` (the voivode is a civil protection organ, map §B); IAS and UCS = `customs`; Morski Oddział SG = `border_guard` (no separate coast guard).

## Look-alikes (decided New, with reason)
All 539 look-alike rows were different bodies with similar names (sibling commands, voivodeship vs voivodeship office, GOPR vs TOPR, neighbouring powiaty). Decided New one by one through the import's own decide action, with the reason "Look-alike only: a different …".

## Exact same-name matches left for the owner (4, batch 89a5631b)
These native names are used by two powiaty in different województwa (same GUS name, different TERYT). Recommendation: New.
- row 108 Powiat tomaszowski (Łódzkie, TERYT 1016) ~ Tomaszowski County (Lubelskie)
- row 181 Powiat brzeski (Opolskie, TERYT 1601) ~ Brzeski County (Małopolskie)
- row 189 Powiat opolski (Opolskie, TERYT 1609) ~ Opolski County (Lubelskie)
- row 256 Powiat bielski (Śląskie, TERYT 2402) ~ Bielski County (Podlaskie)

The other 6 same-name pairs (średzki, świdnicki, krośnieński, grodziski, nowodworski, ostrowski) were added in the same approval step and are both in the app, told apart by region.

## Batch ids
- police 6ea84bbc-ad93-4eeb-acfd-b696ea177a0b
- fire c21aed48-e6a2-4227-872c-fc44fdd6fae3
- civil protection 725016ae-d398-44ac-b60d-6300a2d0cb6e
- search and rescue 8624b33e-eefe-41ae-b9a6-b550497bac8f
- EMS faa0d61f-4f10-4217-96cf-0a4c2c313198
- border 7deaed8e-2d78-4633-a51a-6e527f994fed
- customs 7afa4550-683c-4ae5-9b04-279435418459
- prisons fa081c24-b4ad-4d08-bb3f-6484e5ccb47f
- military police 1e5e1f11-011b-4825-96b1-71d5d1fcb5bd
- ports and airports 328ba34c-65c0-46ab-b67c-f9afd7c65313
- environment and forestry cd8d12c3-4473-4cd2-8682-7ad8356388d7
- regional 455a2701-3aae-4728-846d-0f279de45da6
- municipalities 89a5631b-0354-4f0c-b660-3f43a7e42412

## Parent fixes
Rows decided after their batch's approval did not get their parent. Fixed 93 with `set-parents.mts` (reason "Parent named on the official list page"): ZK/AS → OISW (78), UCS → IAS (7), GOPR groups → GOPR (7), one KP PSP → KW PSP Gorzów. PL now has 481 accounts with a parent.

## Owner decisions
1. The 4 same-name powiaty above (New recommended).
2. PAŻP and the urzędy morskie: no matching agency type; add or not.
3. National parks (23), ground EMS dispatchers, regional WOPR, nadleśnictwa: left out; say if any should be built.
4. Gminy beyond the 66 cities: cut per the brief (about 2,413).
