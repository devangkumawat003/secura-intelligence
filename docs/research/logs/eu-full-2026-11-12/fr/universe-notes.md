# France (FR): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 1,107 new FR accounts imported and approved (14 batches, all rows decided, 0 undecided). Parents set at import, no fixes needed. `worklist.txt` / `worklist.csv` written (1,110 rows: the 1,107 new accounts plus the 3 leads-first rows that were already in the worklist). Next: the sweep (`BRIEF-sweep.md`).

## Before this run
- 15 FR accounts from `fr-leads.json` (batch `6ecfaad1`, 7 Nov 2026). They were left untouched, and the rows that would duplicate them were skipped: SDIS 30, 2B, 49, 58, 69 (SDMIS), the BSPP (75, 92, 93, 94), the BMPM, the Préfecture de police, Police nationale, Gendarmerie nationale, DGSCGC, Ministère de l'Intérieur, GPM Dunkerque and Évry-Courcouronnes (commune and police municipale).

## Sources (all saved through feed `fr-full-uni`, "Full account list FR: official registers")
- **DILA annuaire de l'administration** (api-lannuaire.service-public.fr, the State's official directory of public bodies): one saved JSON list per segment. Every row's notes quote the directory entry word for word and give its own `lannuaire.service-public.gouv.fr` page. Saved list pages:
  - SDIS `7597d048`
  - préfectures (2 pages)
  - DDPN/DIPN/DTPN/DTSP (2 pages)
  - zones/PAF/SGAMI
  - gendarmerie
  - prisons
  - customs
  - SAMU
  - sea (CROSS, préfectures maritimes, DGAMPA)
  - conseils régionaux
  - conseils départementaux (2 pages)
  - environment
  - police municipale (5 pages)
  - Métropole de Lyon page `a42c4481`

  The page ids are in each row's notes.
- **SIRENE** (recherche-entreprises.api.gouv.fr, nature juridique 7372 = SDIS, 5 saved pages). For ports, airports and SNSM, one saved Annuaire des Entreprises page each. Register numbers (SIREN) are in the notes.
- **INSEE COG 2026** (départements with TNCC article codes, régions, communes, collectivities with départemental powers `v_ctcd_2026.csv`). The app refuses to save CSV files, so the INSEE files are cited by URL in the notes, and the DILA lists are the saved proof pages.
- **geo.api.gouv.fr** (INSEE legal populations), used only for the ≥ 20,000 cut.
- **Region:** taken from the address (DILA commune code or postal code, or the SIRENE head-office region), mapped to the INSEE region. It is left blank for central bodies listed without an address.

## Naming rule (owner please note)
- **Département-level bodies** (SDIS, préfectures, DDPN/DIPN/DTPN/DTSP, SAMU, police municipale): the native name is the body name plus the INSEE COG name with its official article (TNCC). Examples: "Service départemental d'incendie et de secours de l'Ain", "Préfecture du Territoire de Belfort", "Police municipale du Havre". The DILA directory writes these as "Service départemental d'incendie et de secours (SDIS) - Ain"; that form is quoted in every row's notes. SDIS exceptions follow the register: Bas-Rhin, Haut-Rhin, Corse-du-Sud and Martinique are "Service d'incendie et de secours …", and Mayotte uses the register's full name.
- **Every other body** (zones, gendarmerie, PGHM, customs, prisons, CROSS, environment): the DILA name word for word, with a trailing acronym in brackets removed.
- **Same-name communes:** Saint-Denis and Saint-Louis each exist twice (in metropolitan France and in La Réunion), so those four police municipale rows carry the département in brackets.

## Per segment (file → rows imported → batch)
| File | Rows | Batch | Source list | Left out (see `fr-<seg>-not-included.json`) |
|---|---|---|---|---|
| `fr-police.json` | 116 | `c0c19b8e` | 99 DDPN/DIPN/DTPN (101 in DILA, minus NC and PF) + 4 DTSP (parent Préfecture de police) + 6 DZPN + 6 SGAMI, SGAP Paris and 2 SATPN (ministry_of_interior) | DTPN NC/PF; 719 commissariats; DNPJ, DNRT and schools |
| `fr-border.json` | 9 | `cb990486` | DNPAF (parent Police nationale) + 8 zonal border police (parent DNPAF) | none |
| `fr-gendarmerie.json` | 22 | `3b8d30a6` | 13 régions de gendarmerie, 5 overseas groupements, GIGN, air forces command, Gendarmerie maritime, air transport gendarmerie (all parent Gendarmerie nationale) | 92 metropolitan groupements (cut: regional level, per brief); 3,069 brigades; schools and support |
| `fr-fire.json` | 92 | `6c96bb1c` | 97 SDIS/SIS in DILA + SIRENE (7372), minus the 5 already imported | EPISC Corse (created 18 Jul 2025, no staff band: likely a merger being set up, check by hand); Saint-Martin, Wallis-et-Futuna, Polynésie (other ISO codes) |
| `fr-civil-protection.json` | 101 | `9f458bdb` | 100 préfectures (parent Ministère de l'Intérieur) + SGZDS Paris | Préfecture de Paris (no "Préfecture - Paris" entry in DILA); NC, PF, WF, BL, MF, PM; UIISC 1/5/7 and EMIZ (no DILA entry) |
| `fr-customs.json` | 13 | `9f3c577a` | DGDDI (SIREN 120023015) + 12 directions interrégionales | 40 directions régionales (under the DI) |
| `fr-coast-border.json` | 9 | `66f5d146` | DNGCD + 3 customs coast guard services, COFGC, DGAMPA, 3 préfectures maritimes | Secrétariat général de la mer |
| `fr-search-rescue.json` | 29 | `1febff4d` | 21 PGHM (parent Gendarmerie nationale), 7 CROSS (parent DGAMPA), SNSM (SIREN 775665029) | FNPC (not found in SIRENE by name); CRS montagne |
| `fr-ports-airports.json` | 24 | `817f5305` | 9 grands ports maritimes + Port autonome de Strasbourg; 14 airport operators (ADP, Nice, Lyon, Marseille, Toulouse, Bordeaux, Nantes AGO, Lille, Montpellier, Strasbourg, Réunion, Martinique, Bâle-Mulhouse, Cayenne) | Decentralised ports (regions/CCI); Guadeloupe airport operator (not found); Beauvais and smaller airports |
| `fr-ems.json` | 99 | `193f9b28` | 99 SAMU in DILA (the running hospital is the buyer, not an account) | the hospitals |
| `fr-prisons.json` | 11 | `97c76f17` | DGAP + 10 DISP (parent DGAP) | about 187 prisons (counter-drone only); SPIP |
| `fr-environment.json` | 14 | `42c34e2d` | OFB, ONF (forestry), Conservatoire du littoral, 11 national parks | ONF and OFB regional sites |
| `fr-regional.json` | 114 | `bcfa9dd1` | 14 conseils régionaux + Collectivité de Corse, CT Guyane, CT Martinique (DILA); 97 collectivities with départemental powers (INSEE: 93 conseils départementaux, Ville de Paris, Métropole de Lyon, Collectivité européenne d'Alsace, Département-Région de Mayotte) | NC, PF |
| `fr-municipalities.json` | 454 | `43fa14f1` | Police municipale of every commune with ≥ 20,000 inhabitants that has a "Police municipale - <commune>" entry in DILA (455, minus Évry already in) | 29 communes ≥ 20,000 with no such entry (Caen, Brest, Créteil, Issy-les-Moulineaux, Fréjus and others, listed); about 3,100 smaller communes; intercommunal police; the communes themselves |
| **Total** | **1,107** | | | |

Batch ids in full:
- c0c19b8e-9a70-4aae-9a6d-fafe435009b3 (police)
- cb990486-c14c-486b-9aa2-f386f2f7a2a2 (border)
- 3b8d30a6-9a9f-4ad1-8208-f79a93fe78c6 (gendarmerie)
- 6c96bb1c-ad81-4bf2-8456-49b8bd51fc53 (fire)
- 9f458bdb-b1b5-4f48-ba9e-df545759773e (civil protection)
- 9f3c577a-e866-4304-8dd1-4b369dbbd354 (customs)
- 66f5d146-4f3c-44d9-b7f2-1b2675ae85cc (coast/border)
- 1febff4d-5882-4192-b03c-9a1293f2080f (SAR)
- 817f5305-9d9e-4bec-b593-e170ab43fb4c (ports/airports)
- 193f9b28-4718-4586-ba6c-aaf0a93e3fa3 (EMS)
- 97c76f17-0d26-40e8-b80d-9bf529272c29 (prisons)
- 42c34e2d-6371-4a82-a50a-0161e5e62717 (environment)
- bcfa9dd1-22d4-4af6-9b95-bece3dc49061 (regional)
- 43fa14f1-8f49-4543-9778-b9da0d733fe9 (municipal police)

## Look-alikes and exact matches
- **Exact same-name matches: none.** No row matched an existing account exactly (no exact, domain or alias match kinds).
- **Look-alikes:** 83 rows scored "similar" and 338 scored "review" on upload, all against the English-name pattern. Examples: "Ain Fire and Rescue Service ~ Gard Fire and Rescue Service", "Prefecture of Aude ~ Paris Police Prefecture", "Nice Municipal Police ~ Évry-Courcouronnes Municipal Police". As rows were added, later rows re-matched against the new ones (for example, one DIPN against another). Every one is a different body in another département, area, segment or level, with its own DILA or SIRENE entry. All were added as New, one at a time through the import action, with the reason "Not the same body as {match}: a different agency (other département, area, segment or level, own entry in the DILA directory or SIRENE); the names only share a generic pattern. Checked 12 Nov 2026."
- **Script change:** `scripts/research/import-universe.mts decide-review` gets an opt-in `ALSO_MATCHED=1`, so that rows the import marked "matched" (similar, never exact) can be decided the same way. Default behaviour is unchanged.

## Parents
Set at import from the `parent` column: police (Police nationale, Préfecture de police, Ministère de l'Intérieur), border (DNPAF), gendarmerie and PGHM (Gendarmerie nationale), préfectures (Ministère de l'Intérieur), customs (DGDDI), customs coast guard (DNGCD), CROSS (DGAMPA), DISP (DGAP). Check after import: every row with a parent got one. **No `set-parents.mts` fixes were needed.** Accounts left without a parent, on purpose:
- SDIS (independent public bodies)
- SAMU (hospital not an account)
- police municipale (commune not an account)
- regional, ports, airports, environment, DGDDI, DGAP, DGAMPA, COFGC and préfectures maritimes

## Owner decisions
1. **Municipal police without commune accounts.** 454 police municipale rows were added, but not their communes (Évry is the only commune account). Should the communes (the legal buyers) be added as parents?
2. **Gendarmerie level.** The 13 régions de gendarmerie are in. The 92 metropolitan groupements départementaux are left out. Add them?
3. **EPISC Corse** (SIREN 989828405, created Jul 2025). It looks like a merger of SIS 2A and 2B. Add it, or merge the two SIS later?
4. **Préfecture de Paris** is not in the DILA prefecture list. Add it by hand?
5. **The 29 communes of ≥ 20,000** without a DILA police municipale entry (some have an intercommunal police). Check by hand?
6. **Naming:** natural French form for département-level bodies (see the naming rule above). Keep it, or use the DILA directory form?
