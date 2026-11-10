# Portugal: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show PT <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage. Every page was saved with the AI reader off.

Amounts are EUR. Contract records from the Portal BASE (base.gov.pt, the public contracts portal run by IMPIC) were read through the portal's own detail endpoint and saved as pasted text at the human address `https://www.base.gov.pt/Base4/pt/detalhe/?type=contratos&id=<id>`; BASE prints prices with a dot for thousands and a comma for decimals (46.665,90 €) and does not say whether they include IVA (VAT). The two contracts read in full say "acrescido de IVA" (VAT on top) `ea3e2a15`, `12a8f0de`, so BASE prices are read as excluding VAT ⚠ (not stated on each record). The Diário da República (diariodarepublica.pt) answers a plain fetch and Firecrawl with HTTP `403`, so laws were saved from official copies: ANAC's PDF of the drone decree, IMPIC's consolidated public procurement code, CNPD and parliament PDFs.

## Summary
- **A DJI Dock 2 is in use at the GNR (Guarda Nacional Republicana), but only a vendor video says so.** In a DJI Academy webinar uploaded on 27 Jun 2024, a GNR lieutenant says: "we are employing as you saw uh DJ do to for security patrols around the perimeter of our unit both day and night" (automatic transcript; "DJ do to" is how the transcript spells "DJI Dock 2") `fdde3a09`. DJI's event page names him: "Lieutenant Luís Cantante", "platoon commander of the Public Order Intervention Group (GIOP), recently taking on responsibility for the UAS and C-UAS area" `92b96b50`. The HPDrones engineer on the same call says "we are U making some we have making some um tests and the applications with the DJI Doc in G GNR" `fdde3a09`. No GNR, MAI or BASE page names a dock ⚠ (BASE searched for `DJI Dock`, `Dock 2`, `Dock 3`, `drone-in-a-box`). HPDrones also posted a DJI Dock 3 demonstration with the GNR Unidade de Intervenção on Instagram (4 Jul 2025) ⚠ (login wall, not saved).
- **The only DJI Docks on BASE are at research bodies, not public-safety ones.** UNINOVA bought a "DJI Dock 3 (Overseas Edition)" for 9.693,66 € from Hanner & Hanniel (18 Jun 2026) `f06bce1c`, with a "DJI Matrice 4TD Worry-Free Flagship Combo" `36b3f42f`; the Instituto Politécnico de Leiria bought a "Drone Dji Dock 3 e Dji Zenmuse H30T" for 27.619,67 € from Ghostysky, "no âmbito do projeto UID/PRR/04524/2025" `2714f00e`. Both used the science exemption ("Decreto-Lei n.o 60/2018") `f06bce1c`, `2714f00e`.
- **Possible dock buys in the Algarve, maker not named.** Município de Vila do Bispo bought a "sistema de vigilância aérea autónoma para deteção de incêndios" (autonomous aerial surveillance for fire detection) from Hanner & Hanniel for 46.665,90 € by consulta prévia (contract of 7 Aug 2026) `ad4baf4b`; the contract says "€46.665,90" "acrescido de IVA" and names no aircraft or dock `ea3e2a15`. In the same weeks the same dealer sold fire-detection drones to Portimão (26.533,00 €) `c3da6a0a`, Albufeira (24.783,00 €) `e6638626` and Lagos (27.572,00 €) `a9846df7`. Whether any of these is a DJI Dock is not on a saved page ⚠ (owner to ask).
- **Dock-only aircraft are bought by civil protection, hand-flown so far.** Aveiro's tender is for "um drone/aeronave DJI Matrice 4TD" with "um controlo remoto DJI RC Plus 2 Enterprise", "pelo preço base de €7.965,46, acrescido de IVA" (copy on el-vinculo.com) `12a8f0de`; the BASE record shows the award to Hanner & Hanniel for 7.957,95 € by ajuste direto (2 Sep 2026) `95e8ad6f`. The Região Metropolitana de Coimbra trained Soure staff and the Bombeiros Voluntários de Soure on "o drone DJI Matrice 4TD" bought "através do ITI da Proteção Civil" `92affa5d`. Neither page has dock words: read as hand-flown (owner to decide; the app treats a Matrice 4TD as dock-only).
- **DJI is the default brand and one dealer dominates.** GNR's forest camera request lists "DJI Mavic 3 Thermal; ii) DJI M30T; iii) Autel EvoMax 4 T" among nine models (CNPD opinion PARECER/2025/40) `3b6acab3`. Hanner & Hanniel, Unipessoal Lda (NIF 509198520, trading as HPDRONES `ff5e8411`) won GNR, ANEPC, navy, air force, Madeira civil protection and many municipal drone contracts (block I). No law or guidance against DJI or Chinese drones was found ⚠.
- **Money bands are low and clear.** For supplies, ajuste direto "quando o valor do contrato for inferior a € 20 000" and consulta prévia, "com convite a pelo menos três entidades, quando o valor do contrato seja inferior a € 75 000" (CCP art. 20) `1cf89de4`. A dock set priced like Vila do Bispo's system (46.665,90 €) goes by consulta prévia, as the Algarve buys did `ad4baf4b`, `c3da6a0a`. Câmaras municipais may authorise spending "Sem limite" (DL 197/99 art. 18) `fdee0b68`; Aveiro delegates "até ao montante de 149 639,37€" to its councillors `3cbc7daa`.
- **Police drones are state aircraft, but cameras need a minister's authorisation.** The drone register decree excludes "as aeronaves de Estado", which it defines as drones "usadas nos serviços militares, aduaneiros e policiais" `15163a6e`. Lei n.º 95/2021 asks for the "autorização do membro do Governo que tutela a força ou serviço de segurança requerente, precedida de parecer da CNPD" `3b6acab3`, and GNR's 2025 authorisation ran "até 3 de novembro de 2025" `3b6acab3`. A dock flying routine patrols would need such an authorisation, renewed ⚠ (our reading).
- **Recommendation:** Portugal has no Confirmed DJI dock at a public-safety body yet, but it has the closest lead seen in the study so far: a GNR unit flying a DJI Dock 2 on its own perimeter, with a named lieutenant in charge of UAS `fdde3a09`, `92b96b50`. Ask GNR (or HPDrones) for an official page or contract, ask Vila do Bispo what its "vigilância aérea autónoma" system is `ad4baf4b`, and treat Hanner & Hanniel (HPDRONES), the dealer in nearly every public drone award, as the channel to work with.

## A. Country basics

### A1. Languages
- "A língua oficial é o Português." (Constitution, art. 11 (3)) `6ecfc813`. Mirandese has legal recognition ⚠ (not saved). All research words are Portuguese.

### A2. Levels of government
| Level | Portuguese word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | Estado: ministries, GNR, PSP, ANEPC, INEM, Forças Armadas | 1 | Yes | `ab010bd3`, `fea12823` |
| Autonomous regions | Regiões Autónomas dos Açores e da Madeira | 2 | Yes; "Serviço Regional de Proteção Civil, IP-RAM" buys drones under "DLR no 34/2008/M" | `897abd4e` |
| Intermunicipal | Comunidades Intermunicipais (CIM) and Áreas Metropolitanas | count ⚠ | Yes: "Comunidade Intermunicipal da Região de Coimbra" bought a drone module | `1b310335` |
| Municipalities | Municípios (Câmara Municipal): "Atualmente existem 308 municípios, dos quais 278 municípios no Continente, 19 na Região Autónoma dos Açores e 11 na Região" Autónoma da Madeira | 308 | Yes | `59fa54a0` |
| Parishes | Freguesias: "Atualmente existem 3.258 freguesias, das quais 3.049 freguesias no Continente, 155 na Região Autónoma dos Açores e 54 na Região Autónoma da Madeira" | 3.258 | Yes, small | `79352807` |

- The mainland's administrative regions ("regiões administrativas") are in the Constitution but "ainda não tenham sido instituídas em concreto" `59fa54a0`.

### A3. Reforms in the last 5 years (since Nov 2021)
- **Parishes split again (2025):** Lei n.º 25-A/2025 of 13 March restored parishes merged in 2013 ("extinção e reposição de freguesias") `ec8b767e` ⚠ (the saved CNE page holds only its title line); the count is now 3.258 `79352807`.
- **Camera law:** Lei n.º 95/2021 "foi regulamentada pelo Decreto-Lei n.º 2/2023, de 2 de janeiro" `57b9355a`; a bill to change it ("Proposta de Lei n.º 45/XVI/1.ª", from the Azores assembly) is pending `57b9355a` ⚠ (status not checked).
- **Procurement:** Lei n.º 30/2021 (special measures) applies on top of the CCP: "Regime: Código dos Contratos Públicos (DL111-B/2017) e Lei n.o 30/2021, de 21.05" `ab010bd3`.
- **Air Force drone squadron:** "A Esquadra 991 foi fundada no dia 17 de novembro de 2021" as the first Air Force unit for "Sistemas Aéreos Não Tripulados (SANT)" `5ea75156`.
- **Coimbra region renamed:** the Região de Coimbra CIM buys as "Comunidade Intermunicipal da Região de Coimbra" `1b310335` and calls itself "Região Metropolitana de Coimbra" on Soure's page `92affa5d` ⚠ (the legal change is not saved).
- ⚠ Not on saved pages: the end of SEF (2023) and the move of border duties to PSP, GNR and AIMA; the ANEPC regional and sub-regional commands. The sub-regional command (CSREPC) is visible in the Região de Coimbra fire plan `68a01b0f`.

### A4. EU, EEA or neither, and which EU rules apply
- **EU member.** The CCP sets EU thresholds from "Diretiva 2014/24/UE" and "Diretiva 2014/25/UE" (art. 474) `1cf89de4`. Civil drones follow the "Regulamento de Execução (UE) 2019/947" (ANAC) `e6464300`. EU money on drone buys: the Internal Security Fund ("FUNDO DE SEGURANÇA INTERNA (FSI)") `ab010bd3` and the recovery plan ("no âmbito do PRR") `fea12823`.

## B. The accounts, per segment

| Segment | Bodies (native name) | Count | Separate buyer? | Proof |
| --- | --- | --- | --- | --- |
| Gendarmerie (military police) | Guarda Nacional Republicana (GNR): UCC (Unidade de Controlo Costeiro), UEPS (Unidade de Emergência de Proteção e Socorro), GIPS, the Unidade de Intervenção with its GIOP, territorial commands such as "Comando Territorial de Coimbra" | 1 force | GNR buys centrally (SRLF) and through units and commands | `4d57ad1e`, `ab010bd3`, `8823fb5c`, `c38d32be`, `92b96b50` |
| Urban police | Polícia de Segurança Pública (PSP), NIF 600006662 | 1 force | Yes: drone contracts in 2013 | `e2ac9dc2`, `ba5f5622` |
| Criminal police | Polícia Judiciária: "Aquisição de material operacional para a UAS" | 1 | Yes | `7af861a3` |
| Municipal police | Polícia municipal (e.g. Aveiro's councillor holds "Segurança e Proteção Civil") | count ⚠ | The município | `3cbc7daa` |
| Civil protection | Autoridade Nacional de Emergência e Proteção Civil (ANEPC) and its Força Especial de Proteção Civil (FEPC); Serviço Municipal de Proteção Civil in each município; regional services in Madeira and the Azores | 1 national + one per município (308) ⚠ | Yes | `fea12823`, `6a596573`, `2135f9fa`, `897abd4e`, `59fa54a0` |
| Fire and rescue | "Corpos de Bombeiros 434"; "AHB 412" (Associações Humanitárias de Bombeiros, private associations that own most brigades) | 434 brigades, 412 associations | The association (buys under the CCP, e.g. Bragança) or the município (e.g. Coimbra for its Bombeiros Sapadores) | `2be51ca5`, `c2cef769`, `ed56ed40`, `624e33fe` |
| Search and rescue | GNR GIPS: RPAS "A FIM DE REFORÇAR A CAPACIDADE DO GIPS NAS OPERAÇÕES DE BUSCA E RESGATE EM MONTANHA" | | GNR | `749f5fb9` |
| EMS | INEM ⚠ (inem.pt answers `403`) | 1 | ⚠ | |
| Maritime and coast | Autoridade Marítima Nacional (AMN), bought by the Marinha: "3026001162-AMN - Fornecimento de Veículo Aéreo Não Tripulado Fundos FSI"; GNR UCC for the coast | 1 + UCC | Marinha buys for AMN | `beaca7bf`, `ccc7d213`, `ab010bd3` |
| Air Force | Estado-Maior da Força Aérea; Esquadra 991 "Harpias" for drones | 1 | Yes | `19674db6`, `5ea75156`, `de8b0106` |
| Army | Estado-Maior do Exército: "Drone DJI Matrice 30T"; counter-drone "SERVIÇO DE JAMMING DE DRONES" | 1 | Yes | `4e39f180`, `c02ccc35` |
| Customs, prisons | Autoridade Tributária e Aduaneira, DGRSP: no drone contract found ⚠ | | | |
| Ports | APS (Sines e Algarve): "Incorporação de DRONES na Atividade Portuária da APS NEXUS" (special-sectors rules) | ⚠ | Yes | `e0ba13d3` |
| Airports | ANA ⚠ not reached | | | |
| Forestry | ICNF: drone services after storm Kristin; Madeira's forestry institute: "VEÍCULOS AÉREOS NÃO TRIPULADOS (VANT)" | | Yes | `32deec66`, `d92dc085` |
| Aviation | ANAC bought the drone operator register platform | 1 | Yes | `39152150` |
| Research bodies (not public safety) | UNINOVA, Instituto Politécnico de Leiria: the only DJI Dock buyers on BASE | | Yes | `f06bce1c`, `2714f00e` |

- **Official lists:** municipalities and parishes: Portal Autárquico (DGAL) `59fa54a0`, `79352807`; fire brigades and associations: ANEPC's "Dados gerais" pages and its national fire register (RNBP, linked from the same pages) `2be51ca5`, `c2cef769`. The per-brigade list (RNBP) was not downloaded ⚠. CIM list ⚠.
- **Shared bodies:** CIM and áreas metropolitanas buy for their members (Região de Coimbra drone module) `1b310335`; Municípia, S.A. runs frameworks for municipalities (block E5) `61bd0a19`, `e7b6778f`.
- **Bodies outside the state:** the 412 humanitarian fire associations `c2cef769`; dealers that train municipal staff (block I).

## C. The buying hierarchy: how a drone gets asked for, approved and bought

### Municipal civil protection (the best-documented chain)
1. **Need:** the Serviço Municipal de Proteção Civil and the local bombeiros; e.g. Santa Maria da Feira, "Aquisição de Drone para o Serviço Municipal de Proteção Civil" `2135f9fa`.
2. **Case and budget:** the câmara municipal decides; for Aveiro, the councillor for "Segurança e Proteção Civil" directs "o serviço municipal de proteção civil" `3cbc7daa`.
3. **Who signs:** the câmara municipal "Sem limite" (DL 197/99 art. 18 (1) (b), as quoted by CCDR Alentejo) `fdee0b68`. Aveiro's mayor delegated to councillors the power to "Autorizar a realização de despesas orçamentadas até ao montante de 149 639,37€" and to approve "a adjudicação de aquisição e locação de bens e serviços até ao limite de 149 639,37€" (Despacho n.º 698/2026) `3cbc7daa`. The decision to buy "cabe ao órgão competente para autorizar a despesa" `fdee0b68`.
4. **Signing limit sample (C9):** Aveiro: 149 639,37€ for councillors `3cbc7daa`. Lamego, Funchal, Mondim de Basto and Santo Tirso use the same 149 639,37 € figure in search snippets; their PDFs are scans or did not load ⚠. **Range:** one saved decision; the figure is the DL 197/99 cap for mayors ⚠ (article not saved).
5. **Control afterwards:** the Tribunal de Contas audits; it found against a parish where the "adequado era a consulta prévia" and not ajuste direto `345540dc`.
6. **Real drone example:** Aveiro: ajuste direto for a Matrice 4TD, "Fundamentação do ajuste direto: ausência de recursos próprios", 7.957,95 € `95e8ad6f`.

### Intermunicipal (CIM) with EU money
- Região de Coimbra: "CPv16/2025 - Aquisição de módulo de drones para apoio às operações de Proteção Civil", consulta prévia, Brains Are Nuts `1b310335`; the drones went to members such as Soure, "financiado pelo Portugal 2030" `92affa5d`.

### GNR
- Central buying office SRLF with numbered tenders ("CONCURSO PÚBLICO N.º 07/SRLF/UCC/2023") `4d57ad1e`; units also tender on TED ("CONCURSO PÚBLICO N.o 02/UEPS/2024", estimated 99160 EUR) `c38d32be`.
- GNR's 2025 plan: "Consolidar a doutrina de emprego dos meios aéreos não tripulados (“Remotely Piloted Aircraft Systems (RPAS)”) no âmbito das diferentes missões da GNR, tendo em vista a melhoria do processo aquisitivo, formativo e de certificação" `803c3119`.
- Camera authorisation from the minister after a CNPD opinion (block F6) `3b6acab3`.

### ANEPC and the fire season (DECIR)
- "O emprego de UAS é solicitado pelo CSREPC ou CREPC ao CNEPC" (the sub-regional or regional command asks the national command) `68a01b0f`; UAS use follows procedures "definidos pela FAP" `68a01b0f`.
- ANEPC tendered drones for the FEPC on TED; "Awarded value: 143719 EUR" to Hanner & Hanniel `6a596573`.

### National drone plans (C10)
- Air Force: Esquadra 991 flies "Apoio adicional no quadro do combate a incêndios rurais, incluindo operações de rescaldo e de vigilância ativa pós-rescaldo" `5ea75156`, with the UAVision OGASSA OGS 42 `cc409027`. Two Tekever AR5 drones "até ao montante máximo de 7 796 747,97 euros", plus IVA, paid by the Lei de Programação Militar (news) `3d3f3c0d`.
- GNR: RPAS doctrine and buying (2025 plan) `803c3119`; UEPS drone tenders under "PROJETO ATEMPO" `162a3a0e`.
- No national dock or DFR plan found ⚠.

### Native names in the chain
- câmara municipal, presidente da câmara, vereador, pelouro, despacho de delegação de competências `3cbc7daa`; decisão de contratar, autorização de despesa `fdee0b68`; CNEPC, CREPC, CSREPC `68a01b0f`; SRLF `4d57ad1e`.

### Champions and where they speak (C11)
- GNR: "Lieutenant Luís Cantante", platoon commander of the GIOP, "responsibility for the UAS and C-UAS area", and "a permanent member of the C-UAS Expert Group at the Migration and Home Affairs - European Commission" `92b96b50` (spoke on DJI's webinar `fdde3a09`). In the same webinar he is "joined by Brun pimento from the goop who has been directly involved in testing" (transcript spelling) `fdde3a09`.
- Municipal: the councillor holding "Segurança e Proteção Civil" (Aveiro) `3cbc7daa`. A usual title for municipal drone leads is not on a saved page ⚠.

## D. How the money flows
1. **Sources.**
   - Fire associations: "Financiamento permanente (€) 34.788.878" across the 412 AHB `c2cef769`.
   - EU: FSI for GNR UCC `ab010bd3` and AMN `beaca7bf`; PRR for ANEPC `fea12823`, `6a596573` and for research docks `2714f00e`; Portugal 2030 through the CIM's ITI (integrated territorial investment) for civil protection `92affa5d`, `1b310335`.
   - Defence: Lei de Programação Militar for the Air Force AR5 (news) `3d3f3c0d`.
   - Municipal budgets: local taxes and state transfers ⚠ (not saved).
2. **Budget calendar:** ⚠ not saved (municipal budgets are voted in the autumn for the next year ⚠).
3. **Budget line:** "Despesa anual ou plurianual" rules in DL 197/99 art. 22 `fdee0b68`; drone purchases are recorded as "Aquisição de bens móveis" `95e8ad6f`. Borrowing for drones ⚠.
4. **Grants:** ITI civil protection money in the Coimbra region `92affa5d`; PRR investment C08 for ANEPC ⚠ (transparency portal not saved). Foundations and lottery money ⚠.
5. **Free or provider-funded models:** Municípia's framework for drone forest surveillance as a service (block E5) `e7b6778f`. Dealer-loaned docks (the GNR Dock 2 tests with HPDrones) `fdde3a09` ⚠ (who owns the dock is not said).
6. **Where published:** BASE for every contract; TED above EU thresholds; DGAL and ANEPC for counts (block G).

## E. Buying routes and money bands
1. **Law:** Código dos Contratos Públicos (CCP), consolidated by IMPIC (version with DL 54/2023) `1cf89de4`; Lei n.º 30/2021 special measures `ab010bd3`; spending authority DL 197/99 arts. 16 to 22 and Lei 75/2013 `fdee0b68`.
2. **Small purchases:** "ajuste direto simplificado" when the price "não seja superior a € 5 000": award "diretamente, sobre uma fatura" (art. 128) `1cf89de4`. Ajuste direto below 20 000 € for supplies and services; 50 000 € for "outros contratos"; works 30 000 € `1cf89de4`, `fdee0b68`. Lei 30/2021 adds a simplified direct award ("Artigo 2.o, alínea c), da Lei n.o 30/2021") `ff5e8411`.
3. **Bands above it:** consulta prévia "com convite a pelo menos três entidades" below 75 000 € `1cf89de4`; concurso público without an EU notice below the EU thresholds, and with a notice above them (art. 20 (1) (a) and (b)) `1cf89de4`. EU thresholds in the IMPIC copy: "€ 140 000" for supplies and services "adjudicados pelo Estado" and "€ 215 000" for other buyers `1cf89de4`; CCDR Alentejo gives "€221 000 para bens e serviços" for local authorities in 2024 to 2025 `fdee0b68`. The 2026 to 2027 figures ⚠.
   - **Repeat-supplier rule:** a body may not invite a firm to a consulta prévia or ajuste direto if it already awarded that firm, "no ano económico em curso e nos dois anos económicos anteriores", contracts whose "preço contratual acumulado seja igual ou superior aos limites" (art. 113 (2)) `1cf89de4`. This caps repeat direct buys from one dealer.
   - **Bands in use on drone buys:** ajuste direto art. 20 (1) (d) `897abd4e`, `525acb60`, `95e8ad6f`; consulta prévia art. 20 (1) (c) `1b310335`, `ad4baf4b`, `c3da6a0a`; concurso público art. 20 (1) (a) `ab010bd3`, `beaca7bf` and (b) `2135f9fa`.
4. **Utilities and defence:** ports use "Setores especiais" procedures `e0ba13d3`; utilities threshold "€ 431 000" for supplies (art. 474 (4)) `1cf89de4`. Defence buys use other grounds, e.g. art. 24 (1) (e) for the Air Force's UAVision maintenance `de8b0106`.
5. **Frameworks and central purchasing bodies.**
   - **Municípia, S.A. (Oeiras), for municipalities:** "Acordo Quadro para Aquisição de Equipamento Operacional para a Proteção Civil II", with a lot "Drone", "Contract concluded: 2025-08-08", nine winners (none a drone dealer by name) `61bd0a19`. And "Acordo Quadro para Aquisição de Serviços de Vigilância Remota da Floresta por Drones- CNCM- AQ/144/2026", "Lote 1- Serviços de Vigilância Remota da Floresta em Portugal Continental", "Lote 2- Serviços de Vigilância Remota da Floresta nas Regiões Autónomas", awarded to DIVS Drones Solutions, Unipessoal Lda (award notice of 7 May 2026) `e7b6778f`. Whether these services use docks, and the ceiling and end date, are not on the saved notice ⚠.
   - **ESPAP** (state central purchasing): drone framework not reached (espap.gov.pt redirect) ⚠. The drone contracts read say "Acordo-quadro: Não aplicável" `ed56ed40`, `95e8ad6f`.
6. **Joint purchases:** CIM buying for members `1b310335`.
7. **Rental and services:** a rental of drone systems by EDM (2020) appears in a BASE search ⚠ (not saved); drone services after storm Kristin (ICNF, 100.000,00 €) `32deec66`; Municípia's forest surveillance services `e7b6778f`.
8. **Innovation:** research bodies buy docks under the science exemption "Decreto-Lei n.o 60/2018" `f06bce1c`, `2714f00e`.
9. **Gifts:** ⚠ not reached.
10. **Urgency and single supplier:** GNR used "CP Urgente" (urgent public tender) for UEPS drones `36623612`; Aveiro's direct award cites "ausência de recursos próprios" `95e8ad6f`.
11. **Changes in the last 24 months:** none to the art. 20 bands found ⚠ (the IMPIC copy is dated with DL 54/2023); EU thresholds change every two years `fdee0b68`.
12. **Complaints and audits:** Tribunal de Contas reports `345540dc`; complaint registers ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft.** Decreto-Lei n.º 58/2018 (registration and insurance): "«Aeronaves de Estado», as aeronaves não tripuladas usadas nos serviços militares, aduaneiros e policiais"; "Excluem -se do âmbito de aplicação do presente decreto -lei as aeronaves de Estado e as aeronaves não tripuladas utilizadas sob a direção e supervisão da Autoridade Nacional de Proteção Civil" `15163a6e`. So GNR, PSP and customs drones, and ANEPC-directed drones, sit outside the civil register. Whether municipal civil protection or bombeiros drones count as "sob a direção e supervisão" of ANEPC is not said ⚠. The rule for flying state drones (who approves, which categories) is not on a saved page ⚠.
2. **Registration:** civil operators register with ANAC: "Cada UAS só pode ser operado se o respetivo operador estiver validamente registado junto da Autoridade Nacional da Aviação Civil (ANAC)" `15163a6e`; ANAC bought the register platform `39152150`. Public register ⚠.
3. **Operator approval:** civil operators outside the open category need "uma autorização operacional da ANAC", with a SORA risk analysis, a PDRA or a declared "cenário de operação padrão ( _STS_)" `e6464300`.
4. **BVLOS and docks:** no Portuguese rule names a dock, a drone-in-a-box or a hangar ⚠. A civil dock flying beyond sight would need the specific category route above `e6464300` ⚠ (our reading).
5. **Airspace and images:** any drone that takes pictures needs an authorisation from the Autoridade Aeronáutica Nacional (AAN) under "Decreto-Lei n.o 42071, de 30 de Dezembro de 1958"; "Entidades públicas ou privadas" also apply; for drones the authorisation "tem uma amplitude máxima de trinta dias" `6d65fd90`. Requests go through the "aplicação e-AAN" `6d65fd90`. Whether state forces need it ⚠. A dock filming every day would need this authorisation renewed at least monthly ⚠ (our reading).
6. **Camera and privacy rules.** Lei n.º 95/2021 covers "forças e serviços de segurança" and ANEPC `3b6acab3`; mobile cameras need the minister's authorisation after a CNPD opinion `3b6acab3`. GNR asked for cameras on RPAS for forest protection, with images taken "até 3 de novembro de 2025" `3b6acab3`. The authorising Despacho n.º 9693/2025 is on the Diário da República only ⚠ (`403`). In 2020 the PSP was authorised "20 câmaras portáteis de videovigilância, 18 das quais instaladas em veículos aéreos não tripulados" for the state of emergency (RTP) `3aa44b70`.
7. **Local permits for the dock site:** ⚠ not reached.
8. **Civil operators:** ANAC rules (EU 2019/947) `e6464300`; AAN image authorisation `6d65fd90`.
9. **Public records:** CNPD opinions are published (PDF) `3b6acab3`; ministers' despachos in the Diário da República ⚠; AAN authorisations are not public ⚠.
10. **Time to permit a dock:** AAN asks for requests "com dez (10) dias de antecedência" `6d65fd90`; camera authorisations are time-limited `3b6acab3`. Practice ⚠.
11. **Chinese drones:** no law, guidance or decision against DJI or Chinese drones found ⚠ (two Firecrawl searches, parliament not reachable). GNR's 2025 camera request lists DJI and Autel models `3b6acab3`; the navy also bought "PARROT ANAFI UKR GOV" `f89cdb28`, which is a choice, not a rule ⚠.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "HTTP `404`" means the host has no robots file; `403` means the robots call itself was refused; `000` means no answer from this machine.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | portalautarquico.dgal.gov.pt | DGAL | Municípios and freguesias, counts and lists | Free | No robots file (`404`) | Lists per entity ⚠ | `59fa54a0`, `79352807` (no drone) | Universe import | None |
| 1 | Accounts | prociv.gov.pt (Bombeiros, Dados gerais; RNBP) | ANEPC | 434 brigades, 412 associations | Free | robots.txt call answers with a firewall rejection page | RNBP ⚠ | `2be51ca5`, `c2cef769` (no drone) | Universe import ⚠ | None |
| 2 | Decisions | Municipal sites (cm-aveiro.pt, cm-soure.pt, cm-viladobispo.pt) | Câmaras | Delegations, news | Free | cm-aveiro: lists single PDF addresses only; cm-soure: WordPress default; cm-viladobispo: allows all but `/private/` | PDF | `3cbc7daa`, `92affa5d` | Saved search per município ⚠ | None |
| 3 | Tenders, awards | base.gov.pt (Portal BASE) | IMPIC | Every public contract since 2008, with PDFs | Free | No robots file (`404`) | Undocumented JSON: POST `/Base4/pt/resultados/` with `type=search_contratos` (query `texto=<words>`) and `type=detail_contratos`; PDFs at `?type=doc_documentos&id=`; rate-limits fast use | `ad4baf4b`, `f06bce1c`, `95e8ad6f` | Tender connector candidate | None |
| 3 | Tenders | ted.europa.eu, buyer country PRT | EU Publications Office | EU notices | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `e7b6778f`, `6a596573`, `c38d32be` | Tender connector | None |
| 3 | Tender copies | el-vinculo.com; quantogastaaminhacamara.pt | Private | Notice texts; spending per supplier | Free | el-vinculo allows its notice paths; quantogasta allows all but admin, login and `/api/` | None | `12a8f0de` | Lead only | None |
| 3 | Law | impic.pt (consolidated CCP PDF) | IMPIC | CCP | Free | Blocks system and application folders | PDF | `1cf89de4` | Proof pages | None |
| 3 | Law | diariodarepublica.pt; files.diariodarepublica.pt | INCM | Laws, despachos | Free | robots.txt refused (`403`); detail pages `403` to plain fetch and Firecrawl (one save came back with 235 characters) | PDFs on files.diariodarepublica.pt answer `200` to a page fetch | none usable | Manual | Paste by hand |
| 3 | Law copy | pgdlisboa.pt | PGDL | Consolidated laws | Free | No answer (`000`) | None | none | Not reached | ⚠ |
| 4 | Budget, plans | gnr.pt (Instrumentos de Gestão); ccdrc.pt (DECIR plans) | GNR; CCDR Centro | Activity plans, fire plans | Free | gnr.pt has no robots file (home page returned); ccdrc.pt `517` | PDF | `803c3119`, `68a01b0f` | Proof pages | None |
| 5 | Grants | transparencia.gov.pt (PRR projects) | State | PRR projects and amounts | Free | Allows all but `/contratacao-publica/` | ⚠ | none saved | Saved search ⚠ | None |
| 6 | Flight rules | anac.pt; aan.pt | ANAC; Autoridade Aeronáutica Nacional | Drone rules, image authorisations | Free | No answer (`000`) from here; pages saved through Firecrawl | PDF | `15163a6e`, `e6464300`, `6d65fd90` | Proof pages | None |
| 7 | Privacy | cnpd.pt | CNPD | Opinions on police cameras | Free | No robots file (`404`) | PDF download | `3b6acab3` | Saved search | None |
| 8 | Parliament | parlamento.pt; app.parlamento.pt | Assembleia da República | Bills, questions | Free | No robots file (`404`); parlamento.pt pages time out from here | PDF | `57b9355a` | Saved search ⚠ | ⚠ |
| 9 | Training | Escola Nacional de Bombeiros ⚠ | | | | | | none | ⚠ | ⚠ |
| 10 | Events | ⚠ not searched | | | | | | none | ⚠ | ⚠ |
| 11 | News | rtp.pt; eco.sapo.pt | RTP; ECO | Drone stories | Free | rtp blocks `/play/pesquisa`; eco blocks search, feeds, amp and page paths | RSS ⚠ | `3aa44b70`, `3d3f3c0d` | Newsroom feed ⚠ | None |
| 12 | Dealers | grupoacre.com.pt; hpdrones.pt | Dealers | DJI Dock 4 page; HPDrones site | Free | grupoacre WordPress default; hpdrones no answer (`000`) | None | `7887e179` | Lead only | None |
| 12 | Vendor | enterprise-insights.dji.com; youtube.com | DJI; Google | DJI webinars | Free | DJI blocks sample and blog paths; YouTube blocks API, comments, results and similar | None | `92b96b50`, `fdde3a09` | Lead only | None |
| 13 | Competitors | Tekever, UAVision on BASE | | Contracts | Free | as row 3 | | `beaca7bf`, `de8b0106` | Via BASE | None |
| 14 | Job ads | not searched ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Social | instagram.com; facebook.com | Meta | Dealer and municipal posts (HPDrones Dock 3 demo, Municípia post) | Login wall | **Both forbid ClaudeBot and all agents (`Disallow: /`)** | None | none | Manual | Paste by hand |
| 15 | Wayback | web.archive.org | Internet Archive | Copies | Free | No robots file (`404`) | Wayback API | none used | Fallback | None |

Other hosts: psp.pt, emfa.pt and amn.pt do not answer from this machine (`000`); emfa.pt pages were saved through Firecrawl `5ea75156`, `cc409027`. inem.pt answers `403`. espap.gov.pt answers a redirect (`302`) to its robots call.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Portuguese only.

**Compared with the app's list today** (`src/modules/collectors/rules/keywords.ts`, `pt`): drone words `drone`, `drones`, `UAV`, `não tripulado`; dock words `estação de drones`, `dock`, `primeira resposta`, `primeiro interveniente`; agency words `polícia`, `PSP`, `GNR`, `bombeiros`, `proteção civil`, `guarda municipal`. On the 95 Portuguese pages saved, `estação de drones`, `primeiro interveniente` and `guarda municipal` appear on none; `primeira resposta` appears once, not about drones `6d65fd90`. Portuguese pages write the feminine and plural forms ("aeronave não tripulada" `ccc7d213`, "AERONAVES NÃO TRIPULADAS" `1f5c365b`), so `não tripulado` alone misses most of them. Suggested: add the words below; drop `guarda municipal` (the Portuguese body is the "polícia municipal" `3cbc7daa`).

1. **Drone:** drone, drones `2135f9fa`; "aeronave não tripulada" `ccc7d213`; "AERONAVES NÃO TRIPULADAS" `1f5c365b`; "Sistema de Aeronave não Tripulada" `2bab076f`; "plataformas aéreas não tripuladas (drones)" `fea12823`; "Sistemas Aéreos Não Tripulados (SANT)" `5ea75156`; "Veículo Aéreo Não Tripulado" `beaca7bf`; "VEÍCULOS AÉREOS NÃO TRIPULADOS (VANT)" `d92dc085`; "meios aéreos não tripulados" `e2ac9dc2`; "UNMANNED AIRCRAFT SYSTEM (UAS)" `4d57ad1e`; RPAS `749f5fb9`; "Aeronaves não pilotadas" (CPV) `95e8ad6f`.
2. **Dock:** "DJI Dock 3" `f06bce1c`; "Dji Dock 3" `2714f00e`; "DJI Dock 4" `7887e179`; "drone-in-a-box" and "docking station" (English, DJI webinar) `fdde3a09`; "vigilância aérea autónoma" `ad4baf4b`.
   - Not docks: "estação de controlo portátil" (a ground station) `4d57ad1e`; "DOCK CHARGING" in a fire contract (a tablet dock, our reading ⚠) `ed56ed40`.
3. **DFR:** no Portuguese phrase for drones as first responders found ⚠.
4. **DJI as written:** "DJI Matrice 4TD" `12a8f0de`, `92affa5d`, `36b3f42f`; "DJI Matrice 30T" `4e39f180`; "MATRICE 4T" `897abd4e`; "DJI M30T" `3b6acab3`; "Dji Zenmuse H30T" `2714f00e`.
5. **Competitors and makers:** TEKEVER `beaca7bf`, `ab010bd3`; UAVision `de8b0106`; Beyond Vision `fb65ab4b`; Autel `82bf722c`; Parrot `f89cdb28`; DIVS `e7b6778f`.
6. **Agencies:** Guarda Nacional Republicana `162a3a0e`; Polícia de Segurança Pública `e2ac9dc2`; polícia municipal `3cbc7daa`; Autoridade Nacional de Emergência e Proteção Civil `6a596573`; Força Especial de Proteção Civil `6a596573`; Serviço Municipal de Proteção Civil `2135f9fa`; Bombeiros Voluntários `92affa5d`; Bombeiros Sapadores `624e33fe`; Associação Humanitária `92affa5d`; Autoridade Marítima Nacional `3d3f3c0d`; AMN `beaca7bf`.
7. **Procurement:** ajuste direto, consulta prévia, concurso público `1cf89de4`; "ajuste direto simplificado" `1cf89de4`; acordo-quadro `95e8ad6f`; "Acordo Quadro" `e7b6778f`; caderno de encargos `ea3e2a15`; "Contratação excluída II" `f06bce1c`; setores especiais `e0ba13d3`.
8. **Decision and budget:** delegação de competências, vereador, pelouro, despesas orçamentadas `3cbc7daa`; decisão de contratar, autorização de despesa `fdee0b68`; plano de atividades `803c3119`.
9. **Permission:** autorização, parecer da CNPD, videovigilância, câmaras portáteis `3b6acab3`; aeronaves de Estado, registo `15163a6e`; autorização operacional, categoria específica `e6464300`; levantamentos aéreos `6d65fd90`.
10. **Counter-drone (keep apart, not DFR):** "JAMMING DE DRONES" `c02ccc35`; "C-UAS" `92b96b50`; contramedidas UAS `e6464300`.
11. **Events:** ⚠ not searched.

## I. Market context
1. **Drone and dock users.**

   | Body | What | Dock? | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | GNR, Unidade de Intervenção (GIOP) | DJI Dock 2 with Matrice 3TD, perimeter patrols of the unit "both day and night"; earlier Dock 1 ("for those who have used the doc one") | **Yes, DJI Dock 2 (vendor video)** | Weak to Strong: a GNR officer on a DJI Academy webinar; no GNR page ⚠ | `fdde3a09`, `92b96b50` |
   | Município de Vila do Bispo | "sistema de vigilância aérea autónoma para deteção de incêndios", 46.665,90 € + IVA, Hanner & Hanniel | **Possible; maker and type not named ⚠** | Strong (contract), dock not shown | `ad4baf4b`, `ea3e2a15` |
   | Portimão, Lagos, Albufeira | Fire-detection drones from Hanner & Hanniel, 2026 | No dock word ⚠ | Strong (BASE) | `c3da6a0a`, `a9846df7`, `e6638626` |
   | Município de Aveiro | DJI Matrice 4TD with RC Plus 2, hand-flown | Dock-only aircraft, no dock bought | Strong (BASE), notice copy weak | `95e8ad6f`, `12a8f0de` |
   | Região Metropolitana de Coimbra, Soure | DJI Matrice 4TD training for staff and bombeiros | Dock-only aircraft, no dock words | Own site | `92affa5d` |
   | UNINOVA; Instituto Politécnico de Leiria | DJI Dock 3 (research) | **Yes, DJI Dock 3; not public safety** | Strong (BASE) | `f06bce1c`, `2714f00e` |
   | GNR UCC | One Tekever UAS, 719.500,00 € | No | Strong | `ab010bd3` |
   | GNR UEPS (ATEMPO) | Quadcopters with thermal cameras, yearly tenders | No | Strong (TED, BASE) | `162a3a0e`, `8823fb5c` |
   | PSP | Tekever "solução completa de meios aéreos não tripulados para uso exclusivo na atividade policial" (2013) | No | Strong (BASE) | `e2ac9dc2` |
   | ANEPC (FEPC) | Drones under the PRR, 143719 EUR | No | Strong (TED) | `6a596573` |
   | Força Aérea | OGASSA (UAVision), AR5 (Tekever) | No | Own site, news | `cc409027`, `3d3f3c0d` |
   | AMN (Marinha) | Tekever UAV, FSI, 1.500.000,00 € | No | Strong | `beaca7bf` |

   Other public drone awards on BASE (hand-flown, no dock words):

   | Buyer | What | Seller and price | Page |
   | --- | --- | --- | --- |
   | GNR UEPS (ATEMPO), 2023 | Several UAS, lots | Comercialfoto 17.008,72 €; Geocompass 53.900,00 €; Hanner & Hanniel 36.030,00 € | `36623612`, `77cdb0cd`, `641f14e8` |
   | GNR UEPS (ATEMPO), 2024 | Several UAS | Comercialfoto 66.851,42 €; Hanner & Hanniel 32.160,00 € | `8823fb5c`, `28b69ad5` |
   | GNR UEPS (ATEMPO), 2025 | Several UAS | Comercialfoto 39.226,86 €; Hanner & Hanniel 22.364,14 € | `345fb489`, `03abfc15` |
   | ANEPC (PRR) | Portable radio extension for drones | Hanner & Hanniel 5.998,00 € | `f546e6ff` |
   | Vila Verde | Two drones for municipal civil protection | HPDRONES 14.659,02 € | `6a08d273` |
   | Cascais | DJI Matrice 30T | Hanner & Hanniel 13.689,82 € | `bd1886e9` |
   | Arganil | DJI Matrice 4T | Hanner & Hanniel 6.443,10 € | `9a74ff65` |
   | AHBV Bragança | Equipment lot incl. "DRONE" | Hanner & Hanniel 9.787,00 €; Transponto 15.850,00 € | `f2151d19`, `ed56ed40` |
   | Marinha (AMN) | Unmanned aircraft | Hanner & Hanniel 16.993,00 € and 20.340,00 € | `ccc7d213`, `ea1ced5b` |
   | Força Aérea | UAS; two UAS; UAS repair | Ghostysky 8.613,37 €; Hanner & Hanniel 19.470,00 €; UAVision 20.415,10 € | `477c877b`, `19674db6`, `eab4d2bf` |

   **No Confirmed DJI dock at a public-safety body.** The GNR Dock 2 rests on a vendor-hosted video `fdde3a09`; the Vila do Bispo system is not named `ad4baf4b`.
2. **DJI dealers and integrators:** Hanner & Hanniel, Unipessoal Lda (HPDRONES, NIF 509198520) `ff5e8411`: GNR UCC 39.777,00 € `4d57ad1e`, ANEPC `fea12823`, Madeira civil protection `897abd4e`, Aveiro `95e8ad6f`, Vila do Bispo `ad4baf4b`, Covilhã 33.176,00 € `1f5c365b`, UNINOVA's Dock 3 `f06bce1c`; its engineer is "a certifi certified DJI doc engineer" (transcript) `fdde3a09`. Ghostysky (Leiria Dock 3) `2714f00e`; Brains Are Nuts `1b310335`, `2135f9fa`; Comercialfoto `82bf722c`; Sodarca `f89cdb28`; Grupo Acre (DJI Dock 4 page) `7887e179`.
3. **Competitors and dock networks:** Tekever (AR3, AR5) wins large state contracts `ab010bd3`, `beaca7bf`; UAVision serves the Air Force `de8b0106`; DIVS Drones Solutions holds Municípia's forest drone service framework `e7b6778f`. No Skydio, Flock, BRINC, Axon or other dock network found ⚠. Contract end dates ⚠.
4. **Bodies, events, media:** ⚠ not reached (Escola Nacional de Bombeiros, trade fairs).
5. **Parliament:** the camera law bill `57b9355a`; fleet counts ⚠ (parliament not reachable).
6. **Price benchmarks** (BASE prices, read as excluding VAT ⚠ unless said):
   - DJI Dock 3 alone: 9.693,66 € `f06bce1c`; Dock 3 with a Zenmuse H30T: 27.619,67 € `2714f00e`.
   - DJI Matrice 4TD set: 7.957,95 € (base price "€7.965,46, acrescido de IVA") `95e8ad6f`, `12a8f0de`; 6.774,34 € `36b3f42f`.
   - Vila do Bispo's autonomous aerial surveillance system: 46.665,90 € + IVA `ea3e2a15`.
   - Municipal fire-detection drones: 24.783,00 € to 27.572,00 € `e6638626`, `a9846df7`.
   - Tekever UAS: 719.500,00 € (GNR) `ab010bd3`; 1.500.000,00 € (AMN) `beaca7bf`.
7. **Dealer channel:** Hanner & Hanniel is the incumbent in most municipal and state drone awards (above). The repeat-supplier rule (CCP art. 113 (2)) limits how often one body can direct-award it `1cf89de4`.

## J. Gaps and owner decisions
1. **GNR Dock 2 (and Dock 3 demo).** Only DJI's webinar `fdde3a09`, `92b96b50` and an HPDrones Instagram post ⚠ show it. Ask GNR (Unidade de Intervenção) or HPDrones for an official page, a contract or a loan agreement, so the lead can reach Confirmed. Contact Lt Luís Cantante through GNR?
2. **Vila do Bispo "vigilância aérea autónoma".** The contract `ea3e2a15` points to a "Caderno de Encargos e respetivo Anexo" that is not on BASE. Ask the município or read the procedure on its tender platform, to see if it is a DJI Dock.
3. **Algarve fire-detection drones** (Portimão, Lagos, Albufeira) `c3da6a0a`, `a9846df7`, `e6638626`: same question; AMAL's role ⚠.
4. **Municípia frameworks.** Read the AQ/144/2026 documents (DIVS forest surveillance) and the "Drone" lot of the civil protection framework `e7b6778f`, `61bd0a19`: do they cover docks, and who may call off? A Facebook post by Municípia (seen in a search result, not saved) calls the Matrice 4TD an automatic drone-in-a-box system ⚠, which suggests a dock offer.
5. **Diário da República blocked** (`403` to fetch and Firecrawl). Paste Lei n.º 95/2021, Decreto-Lei n.º 2/2023, Despacho n.º 9693/2025 and DL 197/99 arts. 17 and 18 by hand, or find their PDF addresses on files.diariodarepublica.pt.
6. **State drone flight rules:** who authorises GNR and PSP drones to fly beyond sight (AAN, Força Aérea, ANAC) is not on a saved page.
7. **Approve the word list** in H (and drop `guarda municipal`).
8. **Gaps (not reached):** CIM count; the RNBP brigade list; ESPAP frameworks; INEM; PSP's current drones; customs and prisons; municipal budget calendar; complaints; events, training and job ads; parliament questions on fleets and on Chinese drones; the 2026 to 2027 EU thresholds.
9. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not usable or not needed (do not cite):
- `a4ba289c` AirHub "live operations" page: the draft cited it for an ENB drone chief and a count of civil protection drone pilots, but the saved text has neither (page mismatch).
- `30c17ea2` Diário da República page for DL 58/2018: 235 characters, no law text (use `15163a6e`).
- `127e256b`, `98307a04` ANEPC data pages saved by sweep: the counters were lost; replaced by the pasted copies `2be51ca5`, `c2cef769`.
- `a4782d4a` ANEPC PRR page: list of reports, no drone text.
- `632f1a1b`, `7fd7c1a8` (TED, Secretaria-Geral do MAI, 2023), `862e6af2`, `33a4ae68`, `56c519d6` (TED, EMGFA, 2022 to 2023): title and CPV only.
- `7c00b9c0` Municípia contract notice for the civil protection framework: same lots as the award notice `61bd0a19`.
- Thin or partial but cited: `ec8b767e` (CNE, title line only, cited with ⚠); `fdde3a09` is an automatic YouTube transcript (spelling errors kept in quotes); `12a8f0de` is a private copy of the Aveiro notice; `3d3f3c0d` is news.
- Every saved page's text was checked against its address: one mismatch (`a4ba289c`, above).

## Full page ids
Every id cited above, in full (sorted):
```
03abfc15-60f6-429c-a540-a5f7e85e5a2e 127e256b-30c5-4505-86dd-a948298f01bd
12a8f0de-0326-4fb6-9cc0-c3a6e7780eb1 15163a6e-c16f-47ba-a4ef-a3a918c65e41
162a3a0e-64f9-4fa7-9cb2-7832a000b7be 19674db6-0bd8-437a-b33f-52843b9b3f77
1b310335-5104-4cc0-91cc-c653dfe069ad 1cf89de4-7109-40fa-ae25-931b5f32a9dc
1f5c365b-e5cf-4d15-9ec7-29376ffca431 2135f9fa-4283-4925-9de6-d639310124fb
2714f00e-92f2-4a4d-983c-770242426d86 28b69ad5-adb7-4f83-a502-abac15c21e7a
2bab076f-8e4e-4778-9294-03035e629c7c 2be51ca5-b4e6-44ff-beeb-ed9c470c5d10
30c17ea2-3112-42d8-83ba-a9b1f5fe11d8 32deec66-c840-4913-9815-8ffa2830c3ba
33a4ae68-0679-4166-980b-633dcb4b4d06 345540dc-221a-447f-bc58-77040369faec
345fb489-83d4-4bff-bbab-2765228ea4b5 36623612-36ef-4264-976e-cf0392c5aadf
36b3f42f-f786-4a70-9c25-bf33a423cf5b 39152150-21f2-481e-9083-79ee154c87f1
3aa44b70-f241-49ac-b973-8ba4b7cbc137 3b6acab3-b005-4721-8280-1c467ba087d2
3cbc7daa-4ab1-4062-b089-1964ee01c634 3d3f3c0d-6821-421f-8094-11bfaedbb754
477c877b-b3f2-49e0-9c04-380c56c593ad 4d57ad1e-cdf3-4a9d-b927-cb9e8988a359
4e39f180-cc40-4bce-ae4a-e0a4647d54c9 525acb60-ca61-4c43-9068-1d8e59f7399b
56c519d6-f16f-400e-a802-f7d6aded2658 57b9355a-cd2c-4274-bbbc-5680892ec2f2
59fa54a0-cdae-4286-82b3-99f9309e7c96 5ea75156-3bc6-4262-9c80-1fe643c5e486
61bd0a19-b5c2-4551-8b56-1b8681b8e09c 624e33fe-091f-4e4c-8f28-7410c58a3425
632f1a1b-4403-47be-be85-985e9b02ff41 641f14e8-93a7-413b-964e-4dfcc57b552b
68a01b0f-5295-40f6-8073-ad95a0ef4d9f 6a08d273-5b11-49ed-941a-86417942548a
6a596573-3076-4d07-8ec2-52f25f0cd40a 6d65fd90-94af-4471-a861-3cf05f3c3c82
6ecfc813-592e-4b68-bfc8-8e9995b6d572 749f5fb9-6781-4f86-949e-464cc25df6d2
77cdb0cd-5d52-4b09-a976-3077efbe91e8 7887e179-b9bf-4586-8d2b-47287239d08c
79352807-5247-4d34-bc1e-3fd9b89e2ea6 7af861a3-40cc-47d2-bb3a-a3e72bb46712
7c00b9c0-90be-48f4-a18f-419aac7b6c14 7fd7c1a8-356a-4bbd-b34b-dee076e777a8
803c3119-119d-4403-b30c-0b16411e79bd 82bf722c-29f8-4d7f-aeff-42af91c24137
862e6af2-327f-4f3d-9c1a-ef558e283146 8823fb5c-7d41-4f79-b8f8-1b00c04d2c3e
897abd4e-978c-4a93-9d2a-85eb53cff669 92affa5d-d60d-42cf-9e71-87a73c01e9af
92b96b50-b9eb-4a34-a1c4-d7c315d492ce 95e8ad6f-c3d8-4bf0-bf6a-1a79614be047
98307a04-257f-423d-8aab-3760796526e9 9a74ff65-f194-4b0b-8ef4-3ebd4f51f8d4
a4782d4a-0316-48c2-ae8d-08ab5b0e02e5 a4ba289c-d07b-4648-8e87-7c96bec296fb
a9846df7-ab8b-43b6-b9dd-d934dbdeb766 ab010bd3-3cec-40f1-94cf-9dbc28a1c561
ad4baf4b-abaf-41e0-b62e-e56563438dcb ba5f5622-936a-4c5b-9dbc-1bb0ad69e2f2
bd1886e9-8afe-49f8-93c8-1e698c36081f beaca7bf-3b28-40c7-88d6-dc3846766192
c02ccc35-0f17-489f-a693-9115360d6bea c2cef769-a37b-42f7-b510-b91773d72207
c38d32be-ee72-4dcb-b883-1095677458f4 c3da6a0a-6d6a-46bf-8271-30e305287e1e
cc409027-7533-4ae9-b471-a6b84ec121d5 ccc7d213-f5c4-4cd3-808f-144ee73d6355
d92dc085-95ac-465e-82a6-194ed14bdbae de8b0106-05b6-4027-ac0f-861cf7a0f9a3
e0ba13d3-6e3b-4aee-8ff8-e39b3a80a161 e2ac9dc2-fb9d-4c57-ac37-dbdb3acc1f46
e6464300-1ae3-457e-b14e-82ad7562eb50 e6638626-1c6a-43dc-b9ba-e3bae4ec1c73
e7b6778f-9300-4e94-b8b4-b5df4e744ea3 ea1ced5b-4e1e-45ad-873d-686a6c4ba52f
ea3e2a15-cdec-4d56-8282-4ac10d2264f6 eab4d2bf-a533-4c0f-af08-f85677e375db
ec8b767e-3a6f-41d8-855b-55f7a74d4180 ed56ed40-b156-454c-ad12-13ace9da1728
f06bce1c-f540-4766-8f2e-ebbb6ccce23d f2151d19-5c9c-4b2c-a179-c3a1620bad4e
f546e6ff-9093-4fe2-a977-ec07b6b0bb47 f89cdb28-f6d7-4a24-8b70-13912d6f0e30
fb65ab4b-a08d-428f-9bc2-41537f9ade81 fdde3a09-c342-4bec-9c06-ecf8c559e595
fdee0b68-6770-44c7-b5fd-b035b9591d59 fea12823-980f-42e4-ae11-b4959c2ea9dd
ff5e8411-665a-407d-bcf5-93b48f56e21d
```
