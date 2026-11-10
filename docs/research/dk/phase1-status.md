# Denmark: Phase 1 status

6 Nov 2026. This builds on the Phase 0 map, `country-map.md`, which another session wrote; I did not edit it. Rules: `CLAUDE.md`, `../method/country-playbook.md`, `../method/review-rules.md`. Page ids are the first 8 characters of saved pages; ⚠ = not confirmed on a saved page.

The work was paused for laptop RAM, then resumed. After the resume, one script ran at a time and no helper agents were used.

## Layers
| # | Layer | Status | Output |
| --- | --- | --- | --- |
| 1 | Accounts | done: 180 rows imported through the app on 6 Nov, 224 DK accounts in all; parents checked and fixed | `scripts/seed/universe/eu/dk-*.json` (+ `-not-included.json`) |
| 2 | Buying process | done | `buying-process.md`, `buying-tracks.md`, `thresholds.json` |
| 3 | Official records | done; most fire services' risk-based plans and minutes not read | `records-findings.md` |
| 4 | Market and media | done | `market-findings.md` |
| 5 | Google News per account | partly done: 126 non-municipal accounts run; the 98 municipalities not run | feed `dk-gnews-b` |
| 6 | Check | done: money bands 22/22 found; dock and vendor quotes 15/15 found | `check-money.md`, `check-docks.md` |
| 7 | Read and review | done: 174 never-read pages cut to 51; 23 facts accepted | `evidence.md` |

## Counts (from the database, 6 Nov 2026)

**Accounts per segment** (224 in all):

| Segment | Accounts | Detail |
| --- | --- | --- |
| Police | 14 | Rigspolitiet, 12 districts, NSK |
| Fire | 29 | |
| Civil protection | 9 | Beredskabsstyrelsen, the ministry, Styrelsen for Samfundssikkerhed, 6 BRS centres |
| Search and rescue | 4 | Kystredningstjenesten, JRCC Danmark, Marinehjemmeværnet, DSRS |
| EMS and regions | 11 | 6 regions incl. Region Østdanmark from 2027, 5 prehospital units |
| Defence and military police | 5 | Forsvarsministeriet, Forsvaret, FMI, Hjemmeværnet, Militærpolitiet |
| Coast guard | 1 | Søværnet |
| Customs | 1 | Toldstyrelsen |
| Prisons | 20 | Danmarks Fængsler, 2 districts, 16 prisons, Ellebæk |
| Ports | 19 | |
| Airports | 11 | |
| Environment and forestry | 2 | Naturstyrelsen, Miljøstyrelsen |
| Municipalities | 98 | |

- **Register numbers:**
  - Most rows: the CVR or P-nummer from datacvr.virk.dk.
  - FMI, Militærpolitiet, Søværnet, JRCC, Marinehjemmeværnet and Toldstyrelsen: no own register entry; the proof is their official page, and each note explains why.
- **Regions:** filled only from the register municipality, or where the register's postal town is a municipality name; otherwise left blank.
- **Look-alikes:**
  - 47 were added as New, each with a written reason: sister municipalities, BRS centres, prison districts, regional units, port vs. airport.
  - No exact same-name matches came up.
- **Parents set by hand:**
  - Roskilde Lufthavn → Københavns Lufthavne A/S
  - Beredskabsstyrelsen → Ministeriet for Samfundssikkerhed og Beredskab

**Feeds, pages, suggestions, facts:**
- **Feeds:** 20 from Phase 0, plus `dk-a-accounts`, `dk-a-proof`, `dk-b-law`, `dk-b-rules`, `dk-b-frame`, 6 `dk-c-*` feeds, 7 `dk-d-*` feeds, `dk-gnews-a` and `dk-gnews-b`. That is 39 research feeds.
- **Pages saved:** 298. Of these, 51 were never read by the AI; they are law, KFST, government and proof pages.
- **Suggestions waiting:** 93, on 103 pages.
- **Accepted facts:** 18 claims (15 stage, 2 tender, 1 grant) on 13 accounts. Details in `evidence.md`.

**Money bands:** 22 in `thresholds.json`, all found by code on their saved law pages.
- EU threshold for supplies and services: 1.044.400 kr. for state buyers, 1.611.360 kr. for regions and municipalities.
- Utilities and defence/security: 3.222.720 kr.
- National floor: 500.000 kr. (udbudsloven §§ 11 and 193).
- Sampled internal limits:
  - Albertslund asks for offers from 100.000 kr.
  - Beredskab Fyn's chief must take anything over 2.000.000 kr. to the commission.
  - Hovedstadens Beredskab's director can sign up to 5 mio. kr. (2022 paper ⚠).

## Top accounts and docks

**No dock of any vendor is on any saved page for a Danish public body.** That covers TED, udbud.dk (0 hits for every dock word), fire services' pages, regions, police, Google News and media.
- **Competitor dock, a pilot that has ended:** an Everdrone AED drone launched from the "dronehangaren i Aalborg". It was run by Region Hovedstadens Akutberedskab with Region Nordjylland's prehospital unit, and Nordjyllands Beredskab serviced it. It ran from Jun 2022 and ended on 30 Apr 2023 (`1cc847f6`, `d616d3fa`, `3470e223`).
- **Competitor dock at a non-public site:** Azur Drones Skeyetech at a private oil and gas site, 2021 (`e77c2287`).
- **DJI dock, but Norwegian:** Midt-Norge 110-sentral presented its DJI Dock 3 / M4TD DFR work at DI Dronekonference 2026 (`6da7b420`). Not a DK account.
- **DJI Dock dealers in Denmark:** Droner.dk (`aebf2eb8`) and Dronevolt.dk (`b7eb3f96`).
- **DJI flown by hand (the likely way in):**
  - Hovedstadens Beredskab: "Vi anvender modellen DJI Matrice 30T" (`72539ede`).
  - Rigspolitiet: "36 droner fra producenten SZ DJI Technology", 2016 to 2019 (`09debc0c`).
  - Aarhus Kommune: "har købt 15 droner fra DJI" (`aeb61362`).
  - Phase 0: 71 municipalities fly 223 DJI drones (`aeb61362`).
- **Competitor drones (not docks):**
  - Upteko: 10 drones for Beredskabsstyrelsen (`229e56a0`) and Defence training drones (`6b8b4ed2`).
  - Guardian Solution: South Jutland Police, through DALO (`1900cae6`).
  - Airolit (`289343e1`) and Danish Aviation Systems (`22bf82b1`): Defence.
- **Rule that limits docks:** the fire services' shared state-flight operations manual, v1.1, Nov 2026 (`09464522`), says "BVLOS bør som udgangspunkt undgås". BVLOS is allowed only behind buildings or smoke, within VLOS distance. Each fire service signs a 3-year § 26 agreement with Trafikstyrelsen (template `c87774dd`). A remote dock would need more than this frame ⚠ (our reading).

**Top accounts, by public drone evidence:**
1. **Hovedstadens Beredskab:** M30T fleet, drones in daily use, drones insured (`9cec2ad1`), the largest service.
2. **Rigspolitiet:** a DJI fleet history, the national drone plan, the 33 mio. kr. drone framework (2021, later cancelled, `e0384096`) and the UAS DPS with DALO (24 mio. EUR). PET's restraint advice on Chinese drones applies (`a3a88882`).
3. **Region Hovedstadens Akutberedskab and Region Nordjylland:** the only dock-type operation in Denmark (Everdrone, ended).
4. **Østjyllands Brandvæsen** (droneberedskab, `4a2d2032`), **Frederiksborg Brand & Redning** (dronevogn, `666c1afc`), **Brand & Redning Sønderjylland** (drones insured, `b529552b`).
5. **Fyns Politi** (drones since 2017), **Københavns Vestegns Politi** (since 2019), **Syd- og Sønderjyllands Politi** (border drones).
6. **Esbjerg Havn with Esbjerg Airport:** a drone-piloting workstation in the port control room (`da6be5f0`).

## Gaps
- **Google News does not serve Denmark.**
  - The Danish edition (`hl=da&gl=DK`) redirects to the Norwegian one, and the Norwegian edition does not index Danish media.
  - Layer 5 used the US edition with Danish words; it gave 36 pages for 126 accounts, mostly about the Sep 2025 airport drone incidents.
  - The 98 municipalities were not run.
- **Firecrawl ran out of credits** during layer 3 (pof.dk failed). The new key has limited credits.
  - The CVR register sits behind a Cloudflare check and was read only through Firecrawl, about 1 credit per lookup; about 220 lookups were used.
- **Not read yet:**
  - the risk-based plans and commission minutes of most fire services
  - the finanslov § 11.23 drone line
- **People:** none were named as champions. The named speakers in `market-findings.md` are public-page names only, and the people rows are left for the owner.
- **51 pages never read by the AI** (law and proof pages), and 93 suggestions still waiting.
- **Regions left blank** where the register gives only a postal town.

## Owner decisions
1. Søværnet is typed coast_guard (Denmark has no separate coast guard). Confirm or retype.
2. Prisons: arrester, udslusningsfængsler and departure centres are left out (`dk-prisons-not-included.json`). Should they be added?
3. Faroe Islands and Greenland are left out (police districts, Arktisk Kommando, Grønlands Fængsler), as Phase 0 recommends.
4. Who buys for Beredskabsstyrelsen since the 2025 ministry move: FMI/DALO, or the new ministry?
5. Should we add an udbud.dk connector? Its public search answers JSON.
6. Google News for Denmark: accept the US-edition workaround, or add another Danish news source?
7. Firecrawl credits for Denmark: the CVR lookups for the remaining blanks, and any paywalled or script pages.
