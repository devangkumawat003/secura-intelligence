# Portugal (PT): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 344 accounts imported (every batch row decided), 1 parent set on an existing account, worklist written (345 ids: 344 new + Município de Lisboa, already listed). Next step for the run: the sweep (`BRIEF-sweep.md`) on `worklist.txt`.

## Before this run
- 15 PT accounts from `scripts/seed/universe/eu/pt-leads.json` (imported 7 Nov 2026, batch `d485f94b`).
- `worklist.*` already listed Município de Lisboa. It is kept.

## Sources (feed `pt-full-uni`, tier primary)
| Page | What | Saved id |
| --- | --- | --- |
| DGAL "Lista de Presidentes e contactos dos Municípios" (xlsx, updated 04/09/2026) | All 308 municípios: distrito, INE code, NIF, address, website. Saved as the register's own columns (pasted text at the xlsx address; no presidents, e-mails or phones) | `b45b8e5f-0e09-4806-9ffc-b1d1c3255642` (the raw xlsx save `09fbe188` came back as binary: do not cite) |
| DGAL "Lista de Entidades Intermunicipais" (PDF, updated 19/02/2025) | 2 áreas metropolitanas + 21 comunidades intermunicipais | `674b1762-7e65-49c9-8d22-32582d990891` |
| Portal BASE entity search (IMPIC), one record per body | Exact legal name, NIF, BASE entity id, saved as the publisher's data-feed text at `base.gov.pt/Base4/pt/detalhe/?type=entidades&id=<id>` | 22 pages, e.g. INEM `d10399ea`, SGMAI `11124943`, AT `046edb2f`, DGRSP `856e8ea6`; listed in each row's notes |
| IMPIC open data "Contratos Públicos - Portal Base - Anúncios" 2025 and 2026 (dados.gov.pt JSON) | The buyer name (`designacaoEntidade`) per NIF, used for the municípios' native names | Not saved (61 MB each), like Spain's INE file |
| ana.pt | "ANA - Aeroportos de Portugal, SA" | `3adac3da` |
| amn.pt ISN mission page | Instituto de Socorros a Náufragos, part of DGAM / AMN | `e3410aef` |

Register numbers: every BASE row has its NIF and BASE id in the notes; every município has its NIF and INE code.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `pt-regional.json` | 24 | `3c626efd-06b5-4426-a225-3ced7d4c4216` | Região Autónoma dos Açores, Região Autónoma da Madeira, Área Metropolitana de Lisboa and do Porto, 20 CIM (Região de Coimbra existed) |
| `pt-national.json` | 3 | `eaa0947c-ba85-43b9-859f-0a64b34e45dc` | Secretaria-Geral do MAI (the MAI's central buyer), AGIF, Força Aérea Portuguesa |
| `pt-ems.json` | 1 | `e70fb799-6301-481b-8ab9-8745847c13c5` | INEM |
| `pt-customs.json` | 1 | `12556559-177d-4a22-bc98-b5e8a45b2fec` | Autoridade Tributária e Aduaneira |
| `pt-prisons.json` | 1 | `5d521b7e-a5ea-487e-a248-d7438879303a` | DGRSP |
| `pt-search-rescue.json` | 1 | `0bc52123-5fe7-4689-8a9b-43879f50538c` | Instituto de Socorros a Náufragos (parent AMN) |
| `pt-ports-airports.json` | 9 | `38915190-c314-49b0-9e4a-c61ebe26ac95` | APDL, APL, APSS, APS, APA (Aveiro), Portos dos Açores, APRAM; ANA, SATA Gestão de Aeródromos |
| `pt-environment.json` | 3 | `3f0ff0d7-ca8c-4ebe-a2b9-2df3040f031a` | ICNF, Agência Portuguesa do Ambiente, IFCN Madeira (parent RA Madeira) |
| `pt-civil-protection.json` | 1 | `c0e00d8a-c83a-4da3-9c6c-2b43e9d596e1` | Serviço Regional de Protecção Civil e de Bombeiros dos Açores (parent RA Açores) |
| `pt-municipalities.json` | 300 | `e2fa3b4d-505f-4f4b-8ab1-a50b6c97562f` | Every município in the DGAL register (308) minus the 8 already imported |
| **Total** | **344** | | |

PT now has 359 accounts, 4 with a parent.

### Cuts and choices
- **Municipalities: all 308, no population cut.** Every município must run a Serviço Municipal de Proteção Civil (map §B), and the município is the buyer for municipal civil protection, municipal fire brigades (Sapadores / Municipais) and municipal police (map §C). 308 is small enough to take whole. Freguesias (3,258) left out: no civil-protection or fire mandate.
- **Native names of municípios:** the DGAL register writes only the place in capitals ("ABRANTES"). The legal-person name with its article ("Município do Funchal") comes from IMPIC's open data, matched by NIF. 14 names came from IMPIC with a missing accent ("Municipio") or in capitals: accent and capitalisation fixed, words unchanged. 12 municípios appear in IMPIC only as "Câmara Municipal d… X": the native name uses "Município" with the same article. All said in each row's notes. The two Calhetas and two Lagoas keep the DGAL/IMPIC disambiguation ("Município de Calheta - São Jorge", "Município de Lagoa (Açores)").
- **Region:** the distrito or região autónoma column of the DGAL register for municípios; blank for the rest (BASE has no address).
- **Websites:** the register's "Sitio" column for municípios; ana.pt for ANA.
- **Fire associations left out** (412 AHB, 434 corpos de bombeiros): no official name list reached (see not-included). **Owner decision.**
- **GNR units, ANEPC commands, municipal police:** inside existing accounts; not split.
- **Military:** only the Força Aérea (it flies fire-support UAS for ANEPC). Marinha (buys for AMN), Exército, EMGFA, MDN left out.
- **Not included:** `scripts/seed/universe/eu/pt-not-included.json` (13 entries, each with its reason).

## Look-alikes and exact matches
- No exact same-name match with an existing account.
- Every look-alike was decided **New** through the import's decide action with a written reason. They were all distinct register rows that share "Municipality of", "Intermunicipal Community of" or "Regional Civil Protection":
  - regional: 18 CIM review rows and 2 matched rows (Aveiro Region ~ Coimbra Region 0.66, Leiria Region ~ Coimbra Region 0.66)
  - civil protection: Azores SRPCBA ~ Madeira SRPC 0.589
  - environment: IFCN Madeira ~ ICNF 0.724
  - municipalities: 230-odd review rows and 63 matched rows ≥ 0.6, e.g. Lagoa ~ Lagos 0.833, Vagos ~ Lagos 0.76, Porto ~ Portimão 0.741, Sousel ~ Soure 0.731
- **Left for the owner:**
  - "Comunidade Intermunicipal da Península de Setúbal" is on BASE (NIF 519234740, page `e4bc7c13`) but not on DGAL's list. Not added.
  - "Região Metropolitana de Coimbra" (name on Soure's page) vs the existing CIM Região de Coimbra (from leads.md): unchanged.

## Parent fixes (set-parents.mts, as p3-test-approver)
| Account | Parent | Source |
| --- | --- | --- |
| Serviço Regional de Proteção Civil, IP-RAM | Região Autónoma da Madeira | IP-RAM, DLR 34/2008/M (Phase 0 page 897abd4e) |

Parents set at import: ISN → Autoridade Marítima Nacional; IFCN → Região Autónoma da Madeira; SRPCBA → Região Autónoma dos Açores. GNR, PSP and ANEPC have no parent: the MAI itself has no separate entity on BASE (its Secretaria-Geral is a service, not their parent).

## Gaps (to do)
- **Fire associations:** ask ANEPC for the RNBP list (names + NIF) and import the 412 AHB as fire accounts.
- **BASE blocked us** after about 40 entity searches in a row ("HTTP 999 No Hacking"). Use the IMPIC open-data files instead for any further name lookups.
- No Azores or Madeira EMS body looked up; no Polícia Marítima / DGAM split; APFF status not checked.
- The 2 IMPIC open-data JSON files were not saved (61 MB each).
