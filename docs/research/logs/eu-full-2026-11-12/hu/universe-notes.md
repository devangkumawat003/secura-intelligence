# Hungary (HU): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 92 accounts imported (every batch row decided), worklist written (95 ids: 92 new + BRFK, Komárom-Esztergom VRFK and Fővárosi KI, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 8 HU accounts from `hu-leads.json`: ORFK, Készenléti Rendőrség, BRFK, Komárom-Esztergom VRFK, BM OKF, Fővárosi KI, Heves VKI, NAV.

## Sources (feed `hu-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| TED notice search API v3, buyer-country HUN, buyer names matching police, disaster management, county and county-rank town governments, national parks, ambulance, prisons, airports, ministries (196 distinct buyer names) | The buyer's name as the body writes it on its own EU notices, the latest notice number, and the buyer ids seen | `e9803b9d-7c4b-41be-bf46-2f7758075471` (extract, pasted text at the API address) |
| Phase 0 pages | police.hu units list `0d6f3ca6`, BM OKF map `6c9134fd`, KSH settlements `fd4c0911`, OMSZ `aa757ca3`, BVOP `f48d0538`, DRON23 `0ab14c9c` | already saved |

Why TED: no Hungarian register page with every body's name could be read (the Public Procurement Authority's list of contracting authorities loads by JavaScript; katasztrofavedelem.hu county sites do not print their own names consistently; police.hu still writes the pre-2023 "Megyei" form). TED holds the names the bodies use on their own notices. Each row's proof is its latest TED notice; the notes give the count, date and notice number. A tax number is given only where the body's notices name it alone (joint notices list every buyer's id together).

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `hu-national.json` | 7 | `66a0c878-9bc9-4aa0-bb5d-d2fecb48329f` | Belügyminisztérium, Honvédelmi Minisztérium, TEK (parent BM), Repülőtéri Rendőr Igazgatóság (parent ORFK), Nemzeti Védelmi Szolgálat (parent BM), Országos Mentőszolgálat, BVOP |
| `hu-police.json` | 18 | `e7255517-b2cb-44ad-b82b-7e99fea58d4d` | 18 Vármegyei Rendőr-főkapitányság (Komárom-Esztergom existed; parent ORFK) |
| `hu-fire.json` | 18 | `75f25203-eae7-4e08-95dc-89e564e905f6` | 18 Vármegyei Katasztrófavédelmi Igazgatóság (Heves existed; parent BM OKF) |
| `hu-regional.json` | 12 | `9e9e3770-dab7-4301-8add-563c5ac5fd85` | 12 of 19 county self-governments (the ones on TED) |
| `hu-municipalities.json` | 26 | `fd2bceea-31cc-48f8-967a-14924bac894f` | Budapest Főváros Önkormányzata + all 25 megyei jogú városok |
| `hu-environment.json` | 8 | `712e27fc-c085-451b-98bc-6c60919db552` | 8 of 10 nemzeti park igazgatóság |
| `hu-ports-airports.json` | 3 | `c6af6902-cd14-4c3d-95c5-5d410addde99` | Budapest Airport Zrt., Debrecen International Airport Kft., Hévíz-Balaton Airport Kft. |
| **Total** | **92** | | |

HU now has 100 accounts, 44 with a parent.

### Cuts and choices
- **Municipalities: Budapest + the 25 megyei jogú városok** (county-rank towns), the level the map names (§B "Accounts to qualify"). 322 other towns and 2,807 villages left out. The 23 Budapest district governments left out (names vary on TED; gap).
- **Names:** as TED writes them. Police and disaster bodies use the current "Vármegyei" form (counties renamed vármegye in 2023); police.hu's "Megyei" form is noted. Zala's county government appears on TED only as "Zala Megyei Önkormányzat" (2024): kept as written. "Szabolcs-Szatmár-Bereg Vármegyei Katasztrófavédelmi igazgatóság" keeps TED's lower-case "igazgatóság". Two airports kept in TED's capitals.
- **Region:** blank for every row. TED gives buyer cities, but joint notices mix them, so no register address could be tied to one body.
- **Not included:** `scripts/seed/universe/eu/hu-not-included.json` (10 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason: BVOP ~ ORFK 0.5; 17 county police HQs ~ Komárom-Esztergom VRFK 0.42–0.57; Pest VRFK ~ BRFK 0.622; 18 county disaster directorates ~ Heves VKI 0.58–0.79; county governments and national parks that matched each other on shared words.
- **Left for the owner:** nothing.

## Parent fixes
- None needed: all parents were linked at import.

## Gaps (to do)
- County governments not on TED: Békés, Fejér, Heves, Komárom-Esztergom, Nógrád, Vas, Veszprém.
- Aggteleki and Balaton-felvidéki Nemzeti Park Igazgatóság (no TED notice).
- The 60 municipal fire brigades (önkormányzati tűzoltó-parancsnokság) and 763 volunteer associations: county lists not saved.
- Budapest districts; military police; state forestry companies; county prison institutes (under BVOP).
