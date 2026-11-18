# Portugal: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/pt-roster.json` (359 accounts, 308 of them municipalities; 0 people at the start). One pass on 18 Nov 2026, through the app's own actions as the delegated approver; feed `research:pt:events`, pages saved with AUTO_READ=0. All files are in `docs/research/logs/events-2026-11-18/`.

- Loader data: `pt-events.json`.
- Picks: `pt-picks-1.tsv` to `pt-picks-5.tsv`, with `pt-save-1.txt` to `pt-save-5.txt`.
- Searches: `pt-search-1.txt` to `pt-search-4.txt`.
- Dry run and write: `pt-load.txt` (also `pt-load-dry.txt`, `pt-load-write.txt`).

**Totals loaded:** 11 event editions in 9 new series; **26 new contacts**; 26 appearances (10 speaker, 14 panellist, 2 attendee); 35 account presences (16 delegation, 12 organiser, 3 presenter, 2 exhibitor, 2 sponsor); **25 of our accounts present** at one or more events.

Nothing was skipped in the dry run or the write, and no name would have joined an existing series. After the write the saved series names were read back from the database: every name equals the name in the loader file.

SEGUREX at the FIL in Lisbon is the one event where all the national agencies show up: PSP, GNR, ANEPC, SGMAI and DGRSP organise sessions and demonstrations, the Air Force brings drones, and the 2026 programme names the people. The organiser's programme pages (`segurex.fil.pt/conferencias`, `/oradores`) carry most of the rows. Algarve municipalities run their own civil protection events with drone content (FALEX in Sagres, ALGARSAFE in Portimão). The GNR's drone trainer, Capitão João Canatário (Unidade de Emergência de Proteção e Socorro, the unit that trains the GNR's drone pilots), spoke at SEGUREX 2026: a champion candidate.

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| SEGUREX (Salão Internacional de Proteção, Segurança e Defesa) | Fundação AIP / Lisboa FCE, at the FIL | Yearly, October | Lisboa (FIL, Parque das Nações) | PSP, GNR, ANEPC, DGRSP, Armed Forces, municipalities, industry | 2025 (21 to 23 Oct, 22nd); 2026 (20 to 22 Oct, 23rd) | `2081ac4d`, `1f8ff624`, `fab107de` (2026 programme), `8b10c21b` (speakers), `2ca797e4` (SGMAI 2025), `477390d7`, `67304ab6` (Air Force), `b110de26` (DGRSP), `bcdf4228`, `87f14ad3` (FIL press) |
| FALEX (Resgate em Arribas) | Município de Vila do Bispo, Serviço Municipal de Proteção Civil | Yearly, November (3rd in 2026) | Sagres | Bombeiros, Autoridade Marítima, ANEPC Algarve; drones on the seminar programme | 2026 (7 to 8 Nov) | `b08da9d5`, `9a1ec09a`, `a548c798`, `8217f9fa` |
| ALGARSAFE (Feira Internacional de Proteção Civil e Socorro de Portimão) | Câmara Municipal de Portimão and Bombeiros de Portimão | Every two years, May (next ALGARSAFE'27) | Portimão | Civil protection agents, ANEPC, INEM, LBP | 2025 (22 to 25 May, 4th) | `5d8a16c0`, `b4cf2b34`, `b176ad22`, `d01820bc` |
| Portugal Smart Cities Summit | Fundação AIP, at the FIL | Yearly, May or June (next 4 to 6 May 2027) | Lisboa | Municipalities, CIMs | 2025 (3 to 5 June, 11th); 2026 (12 to 14 May) | `15eff13d`, `e36ed129`, `92233d04`, `ae650375`, `95b8b95a` |
| Congresso Nacional de Emergência Pré-Hospitalar | SRPC IP-RAM (SEMER) with INEM | 2nd edition 2024 | Funchal | EMS, civil protection | 2024 (23 to 24 May) | `e6b56da5` |
| International Congress on Emergency (ICE) | APEMERG | Yearly (2026: 10 April, Figueira da Foz) | Not stated | Emergency nurses and doctors, INEM | 2025 | `2e09778b`, `7ad7fd75` |
| Seminário Proteção e Resiliência | APS (Port of Sines) | Yearly (5th in 2025), May | Sines | Port security | 2025 (23 May) | `f19e86c8` |
| Ação Policial no Mar - Desafios (Dia da Polícia Marítima seminar) | Autoridade Marítima Nacional | Yearly, September (Polícia Marítima anniversary) | Sines (2025) | Polícia Marítima | 2025 | `6f2866eb`, `a0469b2d` |
| Portugal está preparado para gerir um Sismo? | Proteção Civil de Cascais | 2024, one seminar | Cascais | Civil protection, citizens | 2024 (14 Oct) | `a541c125` |

## Our accounts at events

Moderators are loaded as panellist with topic "moderator: ...". Verified means the page is dated within the last 12 months. Page ids are the first 8 characters of the `source_item` id.

### SEGUREX 2026 (7 accounts)

| Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- |
| National Republican Guard | João Carlos Canatário | Comandante de Companhia do Algarve na Unidade de Emergência de Proteção e Socorro (the unit that trains the GNR's drone pilots) | panellist: ASAE session, 21 Oct | `8b10c21b` |
| National Republican Guard | Paulo Gonçalves | Comandante da Unidade Nacional de Trânsito da GNR | speaker: GNR session | `fab107de` |
| National Republican Guard | Andreia Lopes | Major | panellist: round table on domestic violence (SGMAI) | `fab107de` |
| National Republican Guard | (account) | "Organizador: GNR" (session and outdoor demonstrations UEPS, GIC, GIOE) | organiser | `fab107de` |
| Public Security Police | Marco Martins | Subintendente | speaker: road safety session (PSP) | `fab107de` |
| Public Security Police | Inês Lemos | Comissário | panellist: domestic violence round table | `fab107de` |
| Public Security Police | José Fernandes | Diretor do Departamento de Segurança Privada da Direção Nacional da Polícia de Segurança Pública | panellist: ADSP session | `fab107de` |
| Public Security Police | Diogo Simões | Intendente da PSP e Chefe da Divisão de Explosivos do Departamento de Armas e Explosivos da PSP | panellist: ASAE session | `8b10c21b` |
| Public Security Police | (account) | "Organizador: PSP" (session and demonstrations GOC, CIEXSS, EPRI, GOE, CI) | organiser | `fab107de` |
| National Emergency and Civil Protection Authority | José Manuel Moura | Presidente da ANEPC | speaker: Os novos desafios da emergência | `fab107de` |
| National Emergency and Civil Protection Authority | Celso Paiva Sol | Técnico Especialista do Gabinete do Presidente da ANEPC | panellist: moderator of the ANEPC sessions | `fab107de` |
| National Emergency and Civil Protection Authority | Carina Coelho | Técnica Superior do Comando Regional de Emergência e Proteção Civil do Algarve da ANEPC | speaker: Sismos, a preparação | `fab107de` |
| National Emergency and Civil Protection Authority | (account) | "Organizador: Autoridade Nacional de Emergência e Protecção Civil" (ANEPC) | organiser | `fab107de` |
| Municipality of Lisbon | Cláudia Pinto | Geóloga e Coordenadora do programa ReSist, da Câmara Municipal de Lisboa | speaker: Sismos, a preparação | `fab107de` |
| Tax and Customs Authority | Judite Couto | chefe da Divisão de Informações, na Direção de Serviços Antifraude Aduaneira | panellist: ASAE session; also the account as delegation | `8b10c21b`, `fab107de` |
| Secretariat-General of the Ministry of Internal Administration | (account) | "Organizador: SGMAI" | organiser | `fab107de` |
| Directorate-General for Reintegration and Prison Services | (account) | GOC and GISP demonstrations at stand 4G28 | presenter | `fab107de` |

### SEGUREX 2025 (8 accounts)

| Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- |
| Portuguese Air Force | Luís Henriques | Tenente-Coronel, Comandante da Esquadra 991 "Harpias" | speaker: SEGUREX TALKS (ENB), Utilização de UAS em missões de proteção e socorro | `477390d7` |
| Portuguese Air Force | Carlos Batalha | Coronel | speaker: Armed Forces and industry panel | `477390d7` |
| Portuguese Air Force | (account) | showed the UAVISION OGASSA OGS unmanned aerial system and mobile control station | exhibitor | `477390d7` |
| Secretariat-General of the Ministry of Internal Administration | Ricardo Carrilho | Secretário-Geral da Secretaria-Geral do Ministério da Administração Interna (SGMAI) | speaker: SGMAI conference on EU funds | `2ca797e4` |
| Secretariat-General of the Ministry of Internal Administration | Carlos Dantas | Diretor de Serviços de Gestão de Fundos Comunitários (DSGFC/SGMAI) | panellist: moderator | `2ca797e4` |
| Secretariat-General of the Ministry of Internal Administration | (account) | "CONFERÊNCIA DA SGMAI NO SEGUREX 2025" | organiser | `2ca797e4` |
| National Republican Guard | Guilherme Novais | Capitão | panellist: SGMAI tour de table | `2ca797e4` |
| Public Security Police | Sérgio Barata | Intendente | panellist: same | `2ca797e4` |
| National Maritime Authority | João Barata | Tenente, Direção-Geral da Autoridade Marítima | panellist: same | `2ca797e4` |
| Directorate-General for Reintegration and Prison Services | Orlando Carvalho | Diretor-Geral de Reinserção e Serviços Prisionais | attendee: visited the DGRSP stand | `b110de26` |
| Directorate-General for Reintegration and Prison Services | (account) | "o expositor da DGRSP" | exhibitor | `b110de26` |
| Public Security Police, National Republican Guard, National Emergency and Civil Protection Authority | (accounts) | "como a PSP, GNR, Protecção Civil, ANSR" | delegation | `bcdf4228` |
| Municipality of Lisbon | (account) | "bem como a Câmara Municipal de Lisboa" | delegation | `bcdf4228` |

The ENB seminar at SEGUREX 2025, "Utilização de Drones em Missões de Proteção e Socorro" (21 Oct), had speakers from RSBL, GNR, PSP, FEPC, the Air Force and ENB (`2081ac4d`); only the Air Force speaker is named on a saved page. The video is on YouTube (see Manual sources).

### Portugal Smart Cities Summit 2025 and 2026 (12 accounts)

| Edition | Account | Person | Title (page words) | Role | Page |
| --- | --- | --- | --- | --- | --- |
| 2026 | Municipality of Coimbra | Ana Abrunhosa | Presidente Câmara Municipal de Coimbra | panellist (SIC session) | `ae650375` |
| 2026 | Municipality of Oeiras | Isaltino Morais | Presidente Câmara Municipal de Oeiras | panellist (SIC session) | `ae650375` |
| 2026 | Intermunicipal Community of Oeste | Paulo Simões | Secretário Executivo da Comunidade Intermunicipal do Oeste | panellist (SIC session) | `ae650375` |
| 2025 | Municipalities of Fundão, Barreiro, Oeiras, Pombal, Mafra, Seixal, Alenquer, Cascais | (accounts) | opening "Conferência das Autarquias, Empresas e Cidadãos" | delegation (8 rows) | `15eff13d` |
| 2025 | Municipality of Lisbon | (account) | "Lisboa como Cidade Convidada" | presenter | `e36ed129` |
| 2025 | Intermunicipal Community of Leiria Region | (account) | "CIM Região de Leiria", guest region | presenter | `e36ed129` |

### Other editions

| Event | Account | Person | Title (page words) | Role, topic | Page |
| --- | --- | --- | --- | --- | --- |
| FALEX 2026 | Municipality of Vila do Bispo | Paula Freitas | presidente da Câmara Municipal | speaker: opened the seminar (drones on the programme); account as organiser | `b08da9d5` |
| FALEX 2026 | National Maritime Authority | (account) | "entre bombeiros, Autoridade Marítima" (LIVEX) | delegation | `b08da9d5` |
| FALEX 2026 | National Emergency and Civil Protection Authority | (account) | Comando Regional de Emergência e Proteção Civil do Algarve | delegation | `b08da9d5` |
| ALGARSAFE 2025 | Municipality of Portimão | (account) | "coorganização da Câmara Municipal de Portimão" | organiser | `5d8a16c0` |
| ALGARSAFE 2025 | National Emergency and Civil Protection Authority; National Institute of Medical Emergency (INEM) | (accounts) | "contando com o apoio" | sponsor | `5d8a16c0` |
| Congresso Nacional de Emergência Pré-Hospitalar 2024 | Madeira Regional Civil Protection Service; INEM | (accounts) | co-organisers | organiser | `e6b56da5` |
| International Congress on Emergency 2025 | INEM | (account) | "O INEM participou" | delegation | `2e09778b` |
| Seminário Proteção e Resiliência 2025 | Ports of Sines and the Algarve Authority (APS) | (account) | "APS promove a 5.a edição" | organiser | `f19e86c8` |
| Ação Policial no Mar - Desafios 2025 | National Maritime Authority | Nuno Chaves Ferreira | comandante-geral da autoridade marítima (vice-almirante) | attendee; account as organiser | `6f2866eb` |
| Portugal está preparado para gerir um Sismo? 2024 | Municipality of Cascais | Carlos Carreiras | Presidente | speaker: opening; account as organiser | `a541c125` |

### Top events by our accounts present

1. Portugal Smart Cities Summit: 12 accounts over 2025 and 2026 (Oeiras in both).
2. SEGUREX: 9 accounts over 2025 and 2026 (8 in 2025, 7 in 2026): PSP, GNR, ANEPC, SGMAI, DGRSP, the Air Force, the Maritime Authority, Lisbon, the Tax and Customs Authority.
3. FALEX 2026: 3 accounts. ALGARSAFE 2025: 3 accounts.

## Not loaded, with the reason

| What | Why |
| --- | --- |
| Susana Gonçalves, Diretora Municipal da Proteção Civil, Câmara Municipal de Matosinhos, speaker at the Portugal Smart Cities Summit 2026 (resilient communications) | The saved agenda (`ae650375`) names her and the Matosinhos topic but not her title; the title was only in a search snippet. |
| I Jornadas Técnicas de Operação de Drones em Proteção e Socorro (Fundão, by the Bombeiros Voluntários do Fundão; AMN, Marinha, Air Force, ANAC as partners) | The page (`b34cf585`) gives "23 de novembro (sábado)" and no year. |
| 45.º Congresso da Liga dos Bombeiros Portugueses (Alcobaça, 15 to 16 Nov 2025) with PROSEG 2025 | No account of ours named in a role on the saved pages (`074b985f`, `0639d4fc`, `ee189ca9`, `e50c845e`). The Prime Minister opened it. |
| Conferência NEXUS (IPS and APS, 24 to 25 June) | The page (`2b4db913`) does not state the year. |
| SEGUREX 2026 PSP moderator "Intendente Gomes Figueiredo" | Surnames only, no full name. |
| Older SEGUREX panels on the speakers page (ANEPC President Duarte da Costa, Gondomar, Fundão and Lisbon on municipal civil protection) | The page does not say which edition; probably 2023 or 2024. |
| Polícia Judiciária 80th anniversary conferences (2025) | No year in the page bodies; not drone related. |

## Not found

- **Events checked with no account of ours named:** EXPO DRONES (Bombeiros Voluntários de Sacavém, 2025 and 2026; DJI drones on show; `37e40bd3`, `2ad198da`, `4623a033`), DroneTech Portugal 2026 (Viseu, 1 Oct; the site is gone, `0d2b8184`), 3.ª Conferência Nacional sobre Políticas Públicas de Proteção Civil (21 April 2026, `4225d54f`), XII Jornadas Novos Paradigmas da Proteção Civil PROCIV26 (Espinho, 26 May 2026, `f484be41`), PROTEGER 2026 (APSEI, Estoril, 17 to 19 Nov 2026, `a5846471`), 4LifeLAB drone transport sessions (`f5b111df`, `c663d1c6`), ANAC seminars 2025 (`e23eecf2`), ANMP XXVII Congresso (Viana do Castelo, Dec 2025, `268ceb32`, menu text only), Loulé civil protection days (2018, too old), Lisbon and Ansião civil protection days (no text).
- **Searched with no page found:** Securitex, Portugal Drone Week, a Drone Summit in Lisbon, INEM drone congress, AGIF conferences, ICNF drone seminars, Polícia Judiciária drone events, port association congress, ANA airport security seminars, DGRSP drone events, Portuguese delegations at INTERSCHUTZ 2026 (only five companies).
- **Accounts with no event found:** 290 of the 308 municipalities, 22 of the 23 CIMs and both metropolitan areas, AGIF, ICNF, the Madeira forestry institute, the Azores civil protection service (TOURO25 exercise seen, not an event), ANA and SATA airports, all ports except APS, the Lifeboat Institute (ISN), the Environment Agency and the Judicial Police. 334 of 359 accounts have no event row.

## Competitors exhibiting

The SEGUREX exhibitor list is a JavaScript app and could not be read (see Manual sources). No competitor (Skydio, BRINC, Flock Safety, Axon, Parrot) or DJI dealer was named on any saved page. The Air Force showed a UAVISION OGASSA OGS (Portuguese maker) at SEGUREX 2025.

## Manual sources

Added to `docs/research/pt/manual-sources.md`, rows 19 to 25: the SEGUREX exhibitor list (Ungerboeck app), the ENB drone seminar video at SEGUREX 2025, Facebook and Instagram posts (ANEPC at SEGUREX 2025 and ALGARSAFE'25, PSP at SEGUREX 2025, Proteção Civil de Lisboa at SEGUREX 2026 and the Smart Cities Summit, I Jornadas Técnicas de Busca e Salvamento com recurso a UAV by the Bombeiros de Portimão, the GNR Unidade de Intervenção at "Protection of Public Spaces" in Vienna in Nov 2026, the Polícia Marítima day seminar 2025), the Portugal Smart Cities Summit 2026 speaker bios, the DroneTech Portugal 2026 site and the INEM Fafe congress page (no text).

## Searches run

**40 Firecrawl web searches** in 4 batches (`pt-search-1.txt` to `pt-search-4.txt`, country `pt`): 39 in Portuguese, 1 in English. 5 WebSearch queries (Portuguese) and 2 WebFetch page reads. Pages saved: 62 new, 0 already in the app, none failed.
