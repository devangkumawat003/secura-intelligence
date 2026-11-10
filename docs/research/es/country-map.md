# Spain: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show ES <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Amounts are EUR. Spanish pages write thousands with a dot and decimals with a comma (314.600,00 €) `a0edc640`; TED records print plain digits (314600 EUR) `0998febe`. The procurement limits are "valor estimado", which the law defines "sin incluir el Impuesto sobre el Valor Añadido" (art. 101 LCSP) `46126121`. Laws are saved one article at a time from BOE's documented open data API (`datosabiertos/api/legislacion-consolidada/.../texto/bloque/...`, latest version in force; each page states "Versión vigente desde"). Spanish is the language of every law and state page; Catalan, Basque and Galician pages were read for block H only.

## Summary
- **Port de Barcelona flies a DJI Dock 3 on its own official page: the strongest official DJI dock at a Spanish public body.** Page of 02 October 2025: "El nuevo dispositivo, un DJI Dock 3, se conoce técnicamente como un sistema dron-in-the-box"; Protección Portuaria flies it "desde el mismo Centro de Control de la Policía Portuaria" over the port's 5G; it came "como parte de una colaboración con la empresa INSTOP ... con el objetivo de llevar a cabo pruebas operativas" `0668d297`, `d0091281`. The dealer says "INSTOP ha suministrado el DJI Dock 3 al Puerto de Barcelona" `ac60e056`. Whether the port bought it or has it on loan for the tests is not on any page ⚠.
- **Sant Josep de sa Talaia (Ibiza) runs six autonomous dock bases for its Policía Local, paid with Next Generation EU money.** The town's own page: the project brings "estaciones automáticas de aterrizaje y recarga", "Presupuesto total 314.600,00 €", "Financiación de la Unión Europea 284.567,00 €" `a0edc640`; TED notice 147332-2026, deadline 2026-03-30 `0998febe`. The official pages name no maker. La Voz de Ibiza, quoting the town: "El modelo elegido por el Ayuntamiento es el DJI Dock 3"; three bidders reached the technical stage, Precisión Aérea Innovación y Nuevas Tecnologías, the UTE Invicsa Airtech y Dronics, and Wolf Avionic `0dea15d0`, `dc20ed6d`. The winner is not on a saved page ⚠ (no award notice on TED; PLACSP not read).
- **Sant Antoni de Portmany (Ibiza) plans a DJI Dock 2** with Balearic tourist-tax (ITS) money: its project includes "un dron autónomo DJI Dock 2" (Hosteltur, 24 Nov 2025) `829e861f`. No official page found ⚠.
- **A public body flying its own drones needs no AESA permit; a contractor does.** In the specific category, flights by the public body itself "no requerirán la autorización operacional prevista en el artículo 5 del Reglamento de Ejecución" (RD 517/2024, art. 17, apartado 2) `943713bd`; AESA: "Corresponde, por tanto, al organismo responsable de dicha actividad autorizar la ejecución de las actividades" `69ed0f84`. Flights "realizadas en nombre de un organismo público ... requerirán una autorización operacional emitida por AESA" `3c122638`.
- **Chinese drones: a Defence line, not a law.** On 15 Jul 2026 Air Force units wrote that "no está permitido el uso de sistemas de la marca DJI (independientemente del modelo peso o tipo de misión)" `2e8e5028`; a day later the Air Force Staff "ha rectificado la prohibición del uso de drones DJI", keeping it over air bases and security zones (news only, as told by DJI's distributor MCR) `e144bf29`. The Guardia Civil keeps buying DJI: "El modelo elegido es, en principio, de la empresa china DJI (DJI Matrice 30 Thermal)" `43635473`, and a tethered kit for the Matrice 350 in May 2026 `01a3cbd5`.
- **Contrato menor below 15,000 EUR for supplies and services, 40,000 EUR for works (art. 118 LCSP, in force since 6 Feb 2020)** `f5025152`; then the simplified procedure (super-simplified under 60,000 EUR) `27b5b163`; EU rules from 140,000 EUR for state buyers and 216,000 EUR for others `58c8cc3d`, `0fb249ec`.
- **Who signs in a town is set by law.** The Alcalde signs when the value is at most "10 por ciento de los recursos ordinarios del presupuesto" and at most six million EUR; above that the Pleno; in large cities the Junta de Gobierno Local (DA 2ª LCSP) `01ec05bd`. Sampled 2023 decrees delegate contratos menores to councillors (Algete) and everything else to the Junta de Gobierno Local (Manises) `38e13a5b`, `482c1a4e`.
- **Recommendation:** Spain is the first country in this study with two public-safety DJI docks named on pages: Port de Barcelona (official) `0668d297` and Sant Josep (news quoting the town; the dock words are on the town's own page) `0dea15d0`, `a0edc640`. Treat Port de Barcelona as the first lead for a person to confirm (the port's police are the users; ask INSTOP whether the dock was sold or lent), and Sant Josep as the second once the award (PLACSP file 5865/2025) names the supplier `a0edc640`. Next, watch Sant Antoni's DJI Dock 2 `829e861f` and Santa Eulària des Riu's autonomous drone trial with Wolf Avionic `704b2e1c`; the Ibiza towns buy one after another with tourism money.

## A. Country basics

### A1. Languages
- "El castellano es la lengua española oficial del Estado"; "Las demás lenguas españolas serán también oficiales en las respectivas Comunidades Autónomas de acuerdo con sus Estatutos" (art. 3 CE) `e7e709e0`.
- Cataluña: "El catalán es la lengua oficial de Cataluña. También lo es el castellano" (Estatut, art. 6) `e716a822`. País Vasco: "El euskera, lengua propia del Pueblo Vasco, tendrá, como el castellano, carácter de lengua oficial en Euskadi" (art. 6) `5dcefa6a`. Illes Balears: "La lengua catalana, propia de las Illes Balears, tendrá, junto con la castellana, el carácter de idioma oficial" (art. 4) `4969b041`. Galicia, Navarra and Valencia statute articles not saved ⚠.
- Bodies publish in those languages: Port de Barcelona in Catalan `d362c652`, the Xunta in Galician `00cc715b`, the Ertzaintza in Basque `e19d1421`, and Sant Josep wrote parts of its tender in Catalan (seen in the TED XML, not on the saved text ⚠).

### A2. Levels of government
| Level | Spanish word | Count | Own budget and buyer? | Proof |
| --- | --- | --- | --- | --- |
| State | Estado, Administración General del Estado | 1 | Yes | `dcc8d675` |
| Autonomous communities | Comunidades Autónomas; Ciudades Autónomas Ceuta and Melilla | 17 + 2 | Yes | `dcc8d675`, `b9af1fcd`, `681e8f54` |
| Provinces | Provincias (Diputación provincial) | 50 ⚠ (provinces named on the INE list, count ours) | Yes, the Diputación | `089ae9c1`, `1206fffd` |
| Islands | Isla (Cabildo, Consell insular) | ⚠ | Yes: "La Isla en los archipiélagos balear y canario" is a local entity | `caef5afb` |
| Municipalities | Municipios (Ayuntamiento) | "TOTAL 8.132" (INE, 1 Jan 2026) | Yes | `681e8f54`, `e63a4d93` |
| Other local entities | Comarcas, Áreas Metropolitanas, Mancomunidades de Municipios | ⚠ | Mancomunidades "tienen personalidad y capacidad jurídicas" | `caef5afb`, `9b508da4` |

- "El Estado se organiza territorialmente en municipios, en provincias y en las Comunidades Autónomas" (art. 137 CE) `dcc8d675`.
- Municipalities per community (INE): Andalucía 785, Aragón 731, Castilla y León 2.248, Cataluña 947, Comunitat Valenciana 542, Madrid 179, País Vasco 252, Galicia 313, Canarias 88 `681e8f54`.
- Large cities ("municipios de gran población") run on a separate regime (art. 121 LBRL) `5c1ec0ca`, `01ec05bd`; that regime changes who signs (block C).

### A3. Reforms in the last 5 years
- Civil protection: a new "Secretaría General de Protección Civil y Emergencias", with the Dirección General de Protección Civil y Emergencias under it (RD 207/2024 art. 1, 8 bis and 8 ter, version in force since 27 Apr 2026) `c532823e`, `78eac760`, `b2f521a5`.
- Interior structure: RD 207/2024 of 27 Feb 2024 `c532823e`; the Guardia Civil article in force since 27 Apr 2026 `c71d8084`.
- Forest firefighters: "Ley 5/2024, de 8 de noviembre, básica de bomberos forestales" `a81f9ca4`.
- País Vasco fire law: "Ley 12/2023, de 23 de noviembre, de los servicios de prevención y extinción de incendios y salvamento" `2efa41ec`.
- Drone rules: RD 517/2024 replaced RD 1036/2017 (block F) `943713bd`.
- Procurement: new EU thresholds in force since 1 Jan 2026 (LCSP art. 20 to 22) `d307b869`, `58c8cc3d`, `0fb249ec`; the order that set them (Orden HAC/1517/2025) is named on those pages ⚠ (not read on its own).
- Local competences: art. 25 LBRL has a version in force since 23 Oct 2026 `8dca68e5` (what changed not read ⚠).

### A4. EU, EEA or neither, and which EU rules apply
- EU member. The LCSP transposes "las Directivas del Parlamento Europeo y del Consejo 2014/23/UE y 2014/24/UE" `f5025152`. TED notices cite Directive 2014/24/EU as legal basis (seen in the Sant Josep XML, not on the saved text ⚠).
- Utilities: Real Decreto-ley 3/2020 `e3d347fb`. Defence and security contracts (Ley 24/2011): not saved ⚠ (the page saved under that name holds another law; see Saved but not cited).
- Civil drones: EU 2019/947 plus RD 517/2024; police, fire and rescue flights are "actividades o servicios no EASA" under national law (block F) `943713bd`.

## B. The accounts, per segment

| Segment | Bodies | Count | Separate buyer? | Proof |
| --- | --- | --- | --- | --- |
| Police: types | "Fuerzas y Cuerpos de Seguridad del Estado", police of the Comunidades Autónomas, police of the Corporaciones Locales | | | `4b5f739a` |
| Policía Nacional | "Instituto Armado de naturaleza civil, dependiente del Ministro del Interior" | 1 | Yes: the División Económica y Técnica handles "la adquisición de los productos y equipamientos" | `8c6e06c8`, `d3f6de58` |
| Guardia Civil | "Instituto Armado de naturaleza militar"; Zonas, Comandancias, Compañías y Puestos; insures "(500 DRONES)" across its units | 1 | Yes: Jefatura de Asuntos Económicos | `8c6e06c8`, `c71d8084`, `f48cb309` |
| Secretaría de Estado de Seguridad | Subdirección General de Planificación y Gestión de Infraestructuras y Medios para la Seguridad | 1 | Yes, buys for the Guardia Civil | `82785c5f`, `6b99999a` |
| Regional police | Mossos d'Esquadra `6a6c0bef`; Ertzaintza `67c4b83f`; Policía Canaria `7f510e6c`; Policía Foral de Navarra ⚠ | | Catalan and Basque security departments buy for their forces ⚠ | `33acc746` |
| Policía Local | "Los municipios podrán crear cuerpos de policía propios" (art. 51 LO 2/1986); in Cataluña every town over 10,000 has one | "unos 66 250 agentes de Policía local" (INAP journal, 2024) | The Ayuntamiento | `4e75e29c`, `c3d63338`, `e011a8d6` |
| Fire and rescue | Municipal competence; compulsory "prevención y extinción de incendios" in municipalities over 20,000 (art. 26.1.c LBRL); the Diputación serves smaller ones (art. 36.1.c) | ⚠ no national list | Ayuntamiento, Diputación, consorcio, or the community (table below) | `8acaf540`, `1206fffd` |
| Civil protection | Interior: Secretaría General de Protección Civil y Emergencias (2026); intervention services listed in art. 17 Ley 17/2015 | | Interior; each community | `78eac760`, `181bac8d` |
| 112 centres | "La prestación del servicio de atención de llamadas de urgencia 112 se llevará a cabo por las Comunidades Autónomas" (RD 903/1997, art. 5) | one per community ⚠ (count not on a page) | Each community | `b3d86bb7` |
| Ambulance, EMS (061) | Coordination "a través de los teléfonos 112, 061 u otros, por los centros coordinadores de urgencias y emergencias sanitarias" (RD 1030/2006, annex) | ⚠ per community | Regional health services ⚠ | `8e0eea83`, `0e2a575c` |
| UME | Unidad Militar de Emergencias (art. 37 Ley 17/2015; Orden DEF/160/2019) | 1 | Yes: its own economic section tenders | `1be35cf5`, `65e35ea5`, `25f939ae`, `87e9bf68` |
| Maritime SAR | SASEMAR, for "salvamento de la vida humana en la mar" | 1 | Yes | `59c4fa84` |
| Customs | Servicio de Vigilancia Aduanera, attached to Hacienda (RD 319/1982, art. 1) | 1 | Hacienda ⚠ | `5a1bb4ec` |
| Prisons | Secretaría General de Instituciones Penitenciarias (Interior) `c907225a`; Cataluña runs its own (Estatut art. 168) `c856752f` | | Buyer ⚠ | |
| Ports | Each Autoridad Portuaria is a public body "con personalidad jurídica y patrimonio propios"; ports of general interest in Annex I TRLPEMM (e.g. "Tarragona y Barcelona en Cataluña") | count ⚠ | Yes | `6b2fbf04`, `5270cfcf` |
| Airports | AENA ⚠ not reached | | | |
| Forestry | Forest firefighters of "todas las administraciones" (Ley 5/2024) `a81f9ca4`; "Agentes Medioambientales" in art. 17 Ley 17/2015 `181bac8d` | | Regional forest agencies ⚠ | |
| Municipalities | 8,132 | | Yes | `681e8f54` |

### Fire and rescue: who provides the service, per comunidad
Counts of fire services per community: not found on any saved page ⚠ (no national register reached; the Interior statistics are behind a bot check).

| Comunidad | Who provides it | Proof |
| --- | --- | --- |
| Andalucía | Towns of more than twenty thousand inhabitants, "directamente por el Ayuntamiento o a través de una entidad local de carácter supramunicipal en la que podrá participar la Diputación Provincial"; in smaller towns "Las Diputaciones Provinciales garantizarán" the service (Ley 2/2002, art. 26) | `871fd311` |
| Aragón | Towns of more than twenty thousand inhabitants "deberán prestar, por sí, asociados o a través de las distintas formas de gestión" the service, or ask for a waiver ("dispensa") (Ley 1/2013, art. 4) | `d82cc27c` |
| Cantabria | "El Gobierno de Cantabria establecerá la coordinación de los servicios de extinción de incendios y garantizará la prestación del servicio en la totalidad del territorio" (Ley 3/2019, art. 45) | `47db9039` |
| Cataluña | In towns under twenty thousand inhabitants without a service, "éste será establecido por la Generalidad" (Bombers de la Generalitat) (Ley 5/1994, art. 46); larger towns must provide it but may ask for a "dispensa", and then the Generalitat takes it over (art. 47) | `886b2647`, `3bb50407` |
| Comunidad de Madrid | "La Comunidad de Madrid prestará el servicio de prevención y extinción de incendios y salvamentos en el ámbito de la misma", especially in towns not obliged (DLeg 1/2006, art. 3) | `2fdd57c2` |
| Comunitat Valenciana | The legal form "será la que decida la administración de la que dependa cada servicio" (Ley 7/2011, art. 6); provincial consorcios ⚠ | `51e09ce6` |
| Galicia | Provincial consorcios with the Xunta, e.g. Pontevedra's, chaired by the Diputación's president with the Xunta's emergencies director as vice-president | `52dda158` |
| Illes Balears | "Corresponde a los municipios de más de veinte mil habitantes la creación, la organización y el mantenimiento de servicios de prevención y extinción de incendios" (Ley 3/2006, art. 45); island councils ⚠ | `8b6bf52d` |
| La Rioja | Towns of more than twenty thousand inhabitants may ask the Gobierno de La Rioja for a "dispensa"; the region provides the service subsidiarily "a través del Consorcio de Extinción de Incendios y Salvamento" (Ley 1/2011, DA 1ª) | `2b1a05c5` |
| Navarra | Towns over 20,000 may ask the Gobierno de Navarra for a "dispensa"; the Comunidad Foral covers the rest; Pamplona may keep its own (LF 8/2005, DA 4ª) | `87bdb73a` |
| País Vasco | The diputaciones forales "Crear y mantener servicios de prevención y extinción de incendios y salvamento" for towns not obliged (Ley 12/2023, art. 7) | `2efa41ec` |
| Región de Murcia | "Consorcio Servicio de Extinción de Incendios y Salvamento" of the region (sector-public inventory) | `a6c782c5` |
| Asturias, Canarias, Castilla y León, Castilla-La Mancha, Extremadura, Ceuta, Melilla | Not reached ⚠ | |

- **Official lists:** INE "Relación de municipios y sus códigos por provincias" (from the Registro de Entidades Locales, xlsx download, updated each 1 January) `e63a4d93`. No downloadable official list of police, fire or emergency call centres was reached ⚠. Idescat publishes local police staff per comarca for Cataluña (the table did not come through as text) `c3d63338`.
- **Shared bodies:** fire consorcios (Murcia `a6c782c5`, Pontevedra `52dda158`, La Rioja `2b1a05c5`); mancomunidades `9b508da4`.
- **Bodies outside the state:** Cruz Roja and volunteer civil-protection groups ⚠ not reached.

## C. The buying hierarchy: how a drone gets asked for, approved and bought

### State police (Policía Nacional, Guardia Civil)
1. **Need and case:** ⚠ (no internal document reached).
2. **Buyer:** Policía Nacional's División Económica y Técnica `d3f6de58`; the Guardia Civil's Jefatura de Asuntos Económicos `c71d8084`, `544415a1`; the Secretaría de Estado de Seguridad's SGPGIMS for investment `82785c5f`, `6b99999a`.
3. **Who signs, by amount (Orden INT/985/2005, delegations of the minister):**
   - Subsecretario del Interior: contracting powers "Cuando su cuantía no exceda de 1.800.000 euros" (version in force since 18 Feb 2016) `d65da5af`.
   - Director General de la Policía: chapters 1, 2 and 6 "siempre que su cuantía no exceda de 450.000 euros" (version in force since 15 Sep 2006; it still cites the old contracts law) `0cea7366`.
   - Director General de la Guardia Civil: "cuando su cuantía no exceda de 2.000.000 euros" (version in force since 4 Oct 2024) `398e83f1`.
   - "Los órganos de contratación podrán delegar o desconcentrar sus competencias" (art. 61 LCSP) `a4c15a7c`. Lower delegations inside each force ⚠.
4. **Control:** the "fiscalización del compromiso del gasto por la Intervención" is named in the simplified procedure `27b5b163`.
5. **Real drone examples:** Policía Nacional 1.1 kg thermal drones, 175383.07 EUR to ACRE `4d42970e`; Guardia Civil fleet renewal of "un mínimo de SESENTA Y SEIS (66) RPAS" `544415a1`, awarded for 349547.3 EUR `858a87aa`; SGPGIMS long-endurance system for the Strait, Quantum-Systems, 210000 EUR `6b99999a`.

### Towns (Policía Local, municipal fire)
1. **Who signs (DA 2ª LCSP)** `01ec05bd`:

   | Body | Signs contracts when | Proof |
   | --- | --- | --- |
   | Alcalde / Presidente | value at most "10 por ciento de los recursos ordinarios del presupuesto" and at most six million EUR, multi-year up to four years | `01ec05bd` |
   | Pleno | above that | `01ec05bd` |
   | Junta de Gobierno Local | in "municipios de gran población", "cualquiera que sea el importe del contrato o la duración del mismo" | `01ec05bd` |

2. The Alcalde can "disponer gastos dentro de los límites de su competencia" and delegate most powers (art. 21 LBRL) `a7eaeba7`; Pleno powers (art. 22) `9dbe9e67`; Junta de Gobierno Local in large cities (art. 127) `da944722`.
3. **Signing limit sample (C9):**
   - Algete (decree SE/55/2023): councillors get the "facultad de adjudicar contratos menores de servicios y suministros hasta un máximo de 14.499€ de valor estimado" `38e13a5b`.
   - Manises (resolution 3076, 30 Jun 2023): the Alcalde delegates to the Junta de Gobierno Local all contracts "con excepción de los contratos calificados por la normativa contractual como contratos menores" `482c1a4e`.
   - **Range:** in both towns a councillor or the Alcalde signs contratos menores (under 15,000 EUR) and the Junta de Gobierno Local signs the rest within the Alcalde's legal cap `38e13a5b`, `482c1a4e`, `01ec05bd`, `f5025152`. Two decrees only; more needed ⚠.
4. **Real examples of the signing body on TED:** "Junta de Gobierno del Ayuntamiento de Sagunto" (drone rescue service) `93cd259d`; "Alcaldía del Ayuntamiento de Sant Josep de sa Talaia" (dock bases) `0998febe`.
5. **Native names:** Alcalde (mayor), Pleno (council), Junta de Gobierno Local (executive board), órgano de contratación (contracting body), perfil de contratante (buyer profile) `01ec05bd`, `db1dafd3`; decreto de alcaldía (mayor's decree) `38e13a5b`; expediente (case file) `a0edc640`.

### Fire consorcios and Diputaciones
- Diputación duties include "prevención y extinción de incendios en los de menos de 20.000 habitantes" and "la contratación centralizada en los municipios con población inferior a 20.000 habitantes" (art. 36 LBRL) `1206fffd`. Consorcio signing rules ⚠ (statutes not read).

### Regional police
- Mossos d'Esquadra: 24 new drones on top of "dos helicòpters i 15 drons", an investment of "400.000 euros, dins el Pla Estratègic de la Policia Aèria de Catalunya 2030" (2024) `cf1294db`. Who signed ⚠.
- Ertzaintza: ten drones in 2026, "están sustituyendo ya muchas de las tareas que antes se realizaban con helicópteros" (the Security councillor, as reported) `365820ee`.

### Shared bodies and cost key
- Consorcios join the region, the Diputación and towns (Pontevedra) `52dda158`; the cost key ⚠.

### National drone plans (C10)
- Guardia Civil fleet renewal (66 RPAS) `544415a1` and insurance for "500 DRONES" `f48cb309`, `ce31aefb`; Policía Nacional thermal drones `60d6f00d`; Mossos "Pla Estratègic de la Policia Aèria de Catalunya 2030" `cf1294db`. No national dock or DFR plan found ⚠.

### Champions and where they speak (C11)
- Titles seen: Guardia Civil "Servicio Aéreo" UAS/CUAS group `544415a1`; Port de Barcelona "director de Seguridad Corporativa" `d0091281`; Mossos "comissari en cap" (on the 2024 drone plan) `cf1294db`; ASEMERPAS president (police drone association) `03f10718`. Events: block I4.

## D. How the money flows
1. **State budget:** the bill goes to the Cortes "antes del día 1 de octubre del año anterior" (art. 37 LGP) `479c485f`; if not passed, the previous budget is "automáticamente prorrogados" (art. 38) `3efe407b`. Whether 2024 to 2026 run on an extended budget is not on a saved page ⚠.
2. **Local budget:** the Presidente sends it to the Pleno "antes del día 15 de octubre" (art. 168 TRLRHL) `bdf8ad86`; final approval "antes del día 31 de diciembre del año anterior" (art. 169) `9b2c8993`. Buying moments: October to December, then the new year.
3. **Fire money:** towns may charge fees for "Servicios de prevención y extinción de incendios" (art. 20, apartado 4.k TRLRHL) `6601ed2f`; special contributions fall on property owners and on "las compañías de seguros que desarrollen su actividad en el ramo" (art. 30) `97863977`, shared by premiums (art. 32) `18240f82`. Valencia: municipal budgets, "Contribuciones especiales y tasas", grants (Ley 7/2011, art. 61) `8ec3c17f`.
4. **Diputación grants:** the yearly "plan provincial de cooperación a las obras y servicios de competencia municipal" (art. 36, apartado 2 LBRL) `1206fffd`.
5. **EU funds:**
   - **Next Generation EU (recovery fund) pays for docks:** Sant Josep's project sits under "PRTR Component: 14" and the "Plans de Sostenibilitat Turística en Destinació" `a0edc640`.
   - **ISF (Fondo de Seguridad Interior), 2021 to 2027:** "un único programa nacional que cuenta con una asignación total de ayuda UE de 80,89 M€" `011b5138`; managed by Interior, its project list includes "Sistema Antidrones SIGLO CD" (counter-drone, not DFR) `26cc666d`. No ISF drone or dock project for police flights found `26cc666d`.
   - FEDER appears on a university drone tender (TED 193405-2026, not saved) ⚠.
6. **Regional tourist tax (ITS, Illes Balears):** pays Sant Antoni's planned DJI Dock 2 and Palma's three police drones `829e861f`.
7. **Ports:** Autoridades Portuarias have their own legal personality and assets `6b2fbf04`.
8. **Provider-funded or service models:** drone services bought as services (Sagunto `4be84248`, Cantabria `62b6c663`). No vendor-funded dock network found ⚠.
9. **Borrowing:** the Alcalde may arrange credit within 10% of ordinary resources if in the budget (art. 21.1.f LBRL) `a7eaeba7`.

## E. Buying routes and money bands
1. **Law:** Ley 9/2017, de 8 de noviembre, de Contratos del Sector Público (LCSP), BOE-A-2017-12902 `f5025152`.
2. **Small purchases (contrato menor):** below 40,000 EUR works and below 15,000 EUR supplies and services; the file needs a report "justificando de manera motivada la necesidad del contrato y que no se está alterando su objeto" to dodge the limits (art. 118, version in force since 6 Feb 2020) `f5025152`. Other public entities award directly below the same amounts (art. 318) `d354eecf`. Three quotes: not in art. 118 ⚠.
3. **Bands above it (values without VAT):**

   | Band (supplies and services) | Procedure | Proof |
   | --- | --- | --- |
   | under 15,000 | contrato menor | `f5025152` |
   | under 60,000 | super-simplified open procedure | `27b5b163` |
   | under 140,000 (state) / 216,000 (others) | procedimiento abierto simplificado, on the perfil de contratante | `27b5b163`, `58c8cc3d`, `0fb249ec` |
   | 140,000 state / 216,000 others and above | "regulación armonizada" (EU rules, TED) | `58c8cc3d`, `0fb249ec` |
   | works 5,404,000 and above | EU works threshold | `d307b869` |

   One dock set is a contrato menor only if it costs under 15,000 EUR; Sant Josep's six bases went to TED `0998febe`, `f5025152`. The 314,600 EUR is exactly 260,000 EUR plus 21% IVA (our arithmetic) ⚠.
4. **Utilities and defence:** utilities rules (RDL 3/2020, version in force 1 Jan 2026) `e3d347fb`; defence and security thresholds ⚠ (Ley 24/2011 not saved).
5. **Frameworks and central purchasing:**
   - Acuerdos marco (art. 219, 221) `9228f148`, `95874ab7`; the state's central purchasing by the "Junta de Contratación Centralizada" (art. 229) `5b213945`; regions and towns may create their own (art. 228) `1e1962d9`.
   - **AM 08/2021 "Suministro De Elementos Y Sistemas De Seguridad":** a 2026 call-off (lot 1, an alarm receiving centre for ADIF, 424389.08 EUR to Seguridad Integral Secoex) `d789b283`. Whether any lot covers drones or docks is not on a saved page ⚠; its end date ⚠.
   - The UME robots framework (ground and underwater lots) `87e9bf68`. No drone framework for police or fire found ⚠.
6. **Shared buying:** Diputación central purchasing for towns under 20,000 `1206fffd`; mancomunidades `9b508da4`.
7. **Rental and drone-as-a-service:** bought as service contracts: Sagunto's "servicios de vigilancia y apoyo al salvamento marítimo mediante drones de rescate" `93cd259d`; Cantabria's "servicio de vehículos aéreos no tripulados/drones para su utilización en la gestión de emergencias", awarded to AEROMEDIA UAV for 376272 EUR `62b6c663`; the Canary Islands emergencies directorate tendered "servicios de vigilancia y salvamento marítimo mediante drones de rescate", estimated 269158.88 EUR `98601e8e`. The contractor then needs an AESA authorisation (block F) `3c122638`.
8. **Innovation:** "asociación para la innovación" (art. 177) `9f3f3f2f`; R&D services excluded (art. 8) `3626492d`.
9. **Donations:** the minister accepts donated movable goods when the donor names their use (art. 21 Ley 33/2003) `13c4f40b`; Interior delegates that to the Director General de la Policía for its area `0cea7366`.
10. **Urgency, single supplier:** negotiated procedure without publicity (art. 168) `b318a1c5`; emergency (art. 120) `fb6b30c8`.
11. **Changes in the last 24 months:** EU thresholds from 1 Jan 2026 `58c8cc3d`, `d307b869`, `d354eecf`; contrato menor limits unchanged since 2020 `f5025152`. No pending bill reached ⚠.
12. **Complaints:** "recurso especial en materia de contratación" (art. 44) `a2ec1d53`; the "Tribunal Administrativo Central de Recursos Contractuales" (art. 45) `b4aa46a4`; regional tribunals and the resolutions database ⚠.
13. **Where tenders are published:** the Plataforma de Contratación del Sector Público (art. 347) `82ef9a3d`; above EU thresholds also TED `0998febe`.

## F. Permissions to fly drones and docks
1. **State aircraft.** Not found that Spanish police or fire drones are state aircraft outside the civil drone rules ⚠.
   - Real Decreto 517/2024, de 4 de junio, BOE 5 Jun 2024 (BOE-A-2024-11377), replaces Real Decreto 1036/2017 `943713bd`.
   - Police, customs, search and rescue, firefighting, border and coastguard flights are "actividades o servicios no EASA": drones that "lleven a cabo actividades o servicios civiles de aduanas, policía, búsqueda y salvamento, lucha contra incendios, control fronterizo, vigilancia costera o similares" (art. 1.1.b) `943713bd`.
   - Military drones are outside the decree (art. 3.2.c) ⚠ (read in the BOE XML, not found on the saved PDF text).
   - Bodies "dispondrán de un año desde la entrada en vigor de este real decreto" to adapt `943713bd`.
2. **Registration.**
   - AESA operator register; police forces and others are exempt: "Se exceptúa de la obligación de inscripción en el Registro de operadores UAS" (art. 13.2) `943713bd`. Fire services and civil protection are not on that list, so they register ⚠ (our reading).
   - A drone register at Interior, "Registro de aeronaves no tripuladas del Ministerio del Interior" (art. 53) `943713bd`. Not public ⚠.
3. **Operator approval and pilot training.** AESA pages "Actividades NO EASA directas" (flown by the body) `69ed0f84` and "Actividades NO EASA indirectas" (flown for it) `3c122638`; national standard scenarios STS-ES-01NE and STS-ES-02NE ("Operaciones BVLOS con observadores del espacio aéreo") with a "Manual de Operaciones" `3c122638`. Training rules: AESA page not saved ⚠.
4. **BVLOS and docks.**
   - **A body flying its own dock authorises itself.** Specific-category flights "no requerirán la autorización operacional prevista en el artículo 5 del Reglamento de Ejecución" (art. 17, apartado 2) `943713bd`. AESA: "Las operaciones en categoría específica que no puedan llevarse a cabo conforme a un escenario estándar no requerirán una autorización operacional emitida por AESA" and "Corresponde, por tanto, al organismo responsable de dicha actividad autorizar la ejecución de las actividades" `69ed0f84`.
   - **A contractor needs AESA.** Flights "realizadas en nombre de un organismo público ... requerirán una autorización operacional emitida por AESA"; under a standard scenario the contractor files a "declaración operacional" `3c122638`.
   - **No Spanish rule names docks.** None of `estación de acoplamiento`, `base de carga`, `dron en caja`, `drone in a box` or `dock` is in RD 517/2024 `943713bd`. Its third additional provision on take-off and landing infrastructure ⚠ (read in the BOE XML only).
   - Guardia Civil, Policía Nacional and regional police may fly without remote ID against organised crime and terrorism (art. 15) `943713bd`.
5. **Airspace.** "En la aplicación de ENAIRE drones se pueden consultar las áreas en las que existen prohibiciones o restricciones al vuelo de drones" `a02cf953`. drones.enaire.es is a JavaScript app (not saved ⚠).
   - Cataluña: a professional flight over built-up areas under art. 40 RD 517/2024 must be notified to the Mossos at least "5 dies naturals d'antelació" and the form needs "l'autorització d'AESA" `a3fc0045`. The Ertzaintza runs the same notice in Euskadi `e19d1421`.
6. **Camera and privacy rules.**
   - Ley Orgánica 4/1997 (police video cameras in public places): the use of mobile cameras "corresponderá al máximo responsable provincial de las Fuerzas y Cuerpos de Seguridad" (art. 5) `c98f92bf`. That this covers drone cameras is our reading (the law does not name drones) ⚠.
   - AEPD guide "Drones y Protección de Datos": "la instalación de videocámaras en lugares ... públicos con fines de seguridad, tanto fijas ... como móviles, es competencia exclusiva de las ... Fuerzas y Cuerpos de Seguridad" (two-column PDF) `c420f2df`; the guide predates the 2024 decree.
   - Ararteko (Basque ombudsman): "la legislación vigente no define el concepto y los posibles usos de drones" (as reported, 2024) `e6b98094`.
7. **Local permits for the dock site.** Regional and local building rules ⚠. Port de Barcelona put its dock "en una ubicación que abarca todo el recinto portuario" `d0091281`; no permit named.
8. **Civil operators.** Ports, contractors and private security fly under the EU rules with AESA `3c122638`. Port de Barcelona's dock is flown by its Protección Portuaria department `d0091281`.
9. **Public records.** The AESA operator register, LO 4/1997 camera authorisations and self-authorisations by a body are not public ⚠. What is public: tenders (TED, PLACSP) `0998febe` and the body's own news `0668d297`.
10. **Time to permit.** Not found ⚠. Sant Josep's tender closed on 2026-03-30 `0998febe` and the system was launched on 10 Jul 2026 `50923643`.
11. **Chinese drones (DJI).**
    - **No law, BOE text or Interior statement against DJI found** ⚠. No Congreso or Senado question on DJI found (both sites answer `403`) ⚠.
    - **Defence:** on 15 Jul 2026 Air Force units wrote: "De acuerdo con directrices emitidas por instancias superiores del Ejército del Aire y del Espacio ... no está permitido el uso de sistemas de la marca DJI (independientemente del modelo peso o tipo de misión)" (Escudo Digital, 5 Aug 2026) `2e8e5028`. The next day the Air Force Staff "ha rectificado la prohibición del uso de drones DJI" over its airspace, keeping it over air bases, aerodromes and security zones; an industry source warned they may "blindar la prohibición en el BOE" `e144bf29`. News only ⚠.
    - **Interior keeps buying DJI:** nine "DJI Matrice 30 Thermal" for 67.794,15 € "impuestos incluidos" (Nov 2025) `43635473`; a tethered system for the Matrice 350 family (May 2026) `01a3cbd5`.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "HTTP `403`" means the robots.txt call itself was refused; `000` means no answer.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | ine.es (municipality codes, REL) | INE | Every municipality, yearly | Free | Blocks `/cgi-bin/`, `/buscar/` and test paths | xlsx download | `681e8f54`, `e63a4d93` (no drone) | Universe import | None |
| 1 | Accounts | idescat.cat | Idescat (Cataluña) | Local police staff per comarca | Free | Blocks search and form paths | Table (not text) | `c3d63338` | Universe check | None |
| 1 | Accounts | transparencia.carm.es; depo.gal | Murcia; Diputación de Pontevedra | Fire consorcios | Free | carm: `crawl-delay: 15`; depo.gal robots `403` | None | `a6c782c5`, `52dda158` | Universe import | None |
| 1 | Law | boe.es open data API | BOE | Consolidated laws, article by article | Free | Blocks translation parameters and named personal-data documents, not the API | Documented XML API | `943713bd`, `f5025152`, `d65da5af` | Proof pages | None |
| 2 | Decisions | Town decree PDFs (aytoalgete.es, manises.es) | Ayuntamientos | Mayor's decrees, delegations | Free | Joomla and Drupal defaults | PDF | `38e13a5b`, `482c1a4e` (no drone) | Saved search per town ⚠ | None |
| 3 | Tenders | TED (ted.europa.eu), buyer country ESP | EU Publications Office | EU notices | Free | Blocks dashboard, login, `/web/`, `/documents/` and similar | Search API | `0998febe`, `544415a1`, `858a87aa`, `62b6c663` | Tender connector | None |
| 3 | Tenders | contrataciondelestado.es (PLACSP) | Hacienda | Every public tender incl. below EU thresholds (not contratos menores) | Free | `Disallow: /` for all (read with node; plain curl fails on the certificate chain) | ATOM open-data feeds and monthly zip files | Sant Josep file 5865/2025 ⚠ (the detail page needs a session) | Tender connector (ATOM) | None |
| 3 | Tenders | hacienda.gob.es open data page | Hacienda | Links to the PLACSP feeds | Free | Blocks named PDFs and `/RRHH/` | Links | none | Lead only | None |
| 4 | Budget | santjosep.org EU-funds pages | Ajuntament de Sant Josep | Project, budget, EU share | Free | Empty `*` group | None | `a0edc640` | Proof pages | None |
| 5 | Grants | fondoseuropeos.gob.es; cetse.ses.mir.es | Hacienda; Interior (CETSE) | ISF programme and projects | Free | fondoseuropeos robots `404`; cetse robots `301` | None | `011b5138`, `26cc666d` | Saved search | None |
| 5 | Grants | interior.gob.es (fondoseuropeosparaseguridad) | Interior | ISF calls, statistics | Free | `*` allowed; **ClaudeBot, anthropic-ai and Claude-Web: `Disallow: /`**; pages answer a bot check | None | none saved | Manual | Paste by hand |
| 6 | Flight rules | seguridadaerea.gob.es | AESA | Non-EASA flight rules, geozones | Free | Drupal default | None | `69ed0f84`, `3c122638`, `a02cf953` | Proof pages | None |
| 6 | Flight notices | tramits.gencat.cat; mossos.gencat.cat; ertzaintza.euskadi.eus | Generalitat; Gobierno Vasco | Flight notices to regional police | Free | gencat robots `302`; ertzaintza robots `403` | Form | `a3fc0045`, `c9eeedab`, `e19d1421` | Proof pages | None |
| 7 | Privacy | aepd.es | AEPD | Drone and camera guidance | Free | Drupal default | PDF | `c420f2df` | Proof pages | None |
| 8 | Parliament | congreso.es; senado.es | Cortes | Questions and answers | Free | Both robots `403`; search is JavaScript | Open data ⚠ | none saved | Manual ⚠ | ⚠ |
| 8 | Parliament | Basque Parliament (via news) | | | | | | `365820ee` | ⚠ | ⚠ |
| 9 | Training | revistasonline.inap.es | INAP | Public-administration journal | Free | Blocks `/cache/` | PDF | `e011a8d6` | Lead only | None |
| 10 | Events | asemerpas.org; web.ua.es; infodron.es | ASEMERPAS; Universidad de Alicante; Infodron | Study days, congresses, UNVEX | Free | asemerpas allows all; **web.ua.es forbids ClaudeBot and anthropic-ai**; infodron blocks search and print | None | `03f10718`, `c3bb2f22`, `72abae3c` | Event pages | None |
| 11 | Official news | portdebarcelona.cat; santaeulariadesriu.com; xunta.gal | Port; Ajuntament; Xunta | Body's own news | Free | Port: Drupal default; Santa Eulària: Joomla default; Xunta blocks PDF paths | None | `0668d297`, `d362c652`, `704b2e1c`, `00cc715b` | Newsroom feed ⚠ | None |
| 11 | Local and trade media | lavozdeibiza.com; periodicodeibiza.es; ondacero.es; hosteltur.com; escudodigital.com; elmundo.es; cadenaser.com; eldiario.es; elsaltodiario.com; libertaddigital.com; metadata.cat; gironafm.cat | Private | Drone and dock stories | Free | lavozdeibiza WordPress default; **periodicodeibiza forbids anthropic-ai and ClaudeBot**; **escudodigital forbids anthropic-ai and ClaudeBot**; **elmundo forbids ClaudeBot, Claude-User, Claude-SearchBot, anthropic-ai and claude-web**; **cadenaser forbids ClaudeBot, Claude-User, Claude-SearchBot and Claude-Extension**; libertaddigital blocks `/noticias/` and year paths; elsaltodiario `crawl-delay: 1`; metadata robots `404` | RSS ⚠ | `0dea15d0`, `dc20ed6d`, `0b71aaa0`, `ce92f554`, `829e861f`, `2e8e5028`, `01a3cbd5`, `a7279ac5`, `365820ee`, `cf1294db`, `46459308` | Saved search; Google News | None |
| 12 | Dealers | instop.es | INSTOP | Case studies (DJI Dock 3 at the port) | Free | Blocks intranet and portal paths | None | `ac60e056` | Lead only | None |
| 13 | Competitors | cadenaser.com (Telefónica) | Press | Drone-as-a-service | Free | As row 11 | None | `a7279ac5` | Saved search | None |
| 14 | Job ads | **not searched** ⚠ | | | | | | none | ⚠ | ⚠ |
| 15 | Wayback | web.archive.org | Internet Archive | Copies of blocked pages | Free | robots `404` | Wayback API | none used | Fallback in the collectors | None |

Other hosts: diariodeibiza.es answers `406` and theobjective.com and seguritecnia.es answered `403` to page fetches in drafting; theobjective's robots.txt sets `crawl-delay: 5`, seguritecnia's blocks PDFs; govern.cat answers `403` to pages and robots.txt; drones.enaire.es robots `404`.

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Each word was seen on the page given.

**Compared with the app's lists today** (`src/modules/collectors/rules/keywords.ts`): Spain maps to the Spanish list (`ES: "es"`): drone words `dron`, `drones`, `UAV`, `no tripulado`; dock words `estación de drones`, `dock`, `primer interviniente`, `primera respuesta`; agency words `policía`, `guardia civil`, `bomberos`, `emergencias`, `ayuntamiento`. On Spanish pages `dock` and `drones` are common; the singular `estación de drones` was not seen (only the plural, once) and `primer interviniente` and `primera respuesta` were not seen ⚠. There is no Catalan, Basque or Galician list, though bodies publish in those languages. Suggested additions (each seen on a page below): `estaciones automáticas`, `dron autónomo`, `drones autónomos`, `patrullas aéreas`, `bases autónomas`, `aeronaves no tripuladas`, `RPAS`, `Policía Local`, `Policía Portuaria`, and a Catalan list with `drons`, `niu de drons`.

### Spanish (es)
1. **Drone:** dron, drones `829e861f`, `cc736975`; "aeronaves no tripuladas" `943713bd`, `858a87aa`; UAS `943713bd`; RPAS `544415a1`, `43635473`; "sistemas policiales de vigilancia no tripulados" `4d42970e`; "dron cautivo" `01a3cbd5`.
2. **Dock:** "DJI Dock 2" `829e861f`; "DJI Dock 3" `0668d297`, `ac60e056`, `0dea15d0`, `03f10718`; "nido" `d0091281`; "dron-in-the-box", "estación física que cobija y carga el dron" `d0091281`; "estaciones automáticas de aterrizaje y recarga" `a0edc640`; "conocidas como dock" `0dea15d0`; "estaciones de drones" `0b71aaa0`; "bases autónomas de drones" `50923643`; "dron autónomo" `829e861f`, `704b2e1c`; "drones autónomos" `d44748c4`, `50923643`; "patrullas aéreas" `a0edc640`, `dc20ed6d`; "volver a base sin necesidad de intervención humana" `704b2e1c`; "drone in a box" `77ed9e20`. Not seen on any saved page: `estación de acoplamiento`, `base de carga`, `dron en caja` ⚠.
3. **DFR:** "primer recurso operativo en apoyo de los agentes de la Policía Local" `50923643`; "el piloto está deslocalizado" `dc20ed6d`; "estaciones de drones pilotadas de forma deslocalizada" `0b71aaa0`; "el primer ojo que observa una incidencia" `ce92f554`; "drones que se adelantan a la emergencia" `77ed9e20`. No fixed Spanish phrase for DFR ⚠.
4. **DJI and models:** "DJI Matrice 30 Thermal" `43635473`; "Matrice 350" `01a3cbd5`; "DJI Matrice 350 RTK", "DJI Mavic 3 Enterprise Thermal" `cc736975`; "Dron DJI Matrice 4TD" (dock aircraft) `03f10718`.
5. **Competitors, dealers and bidders:** Telefónica ("Drone as a Service", "Flight as a Service") `a7279ac5`; Quantum-Systems `6b99999a`; Wolf Avionic `704b2e1c`, `0dea15d0`; Precisión Aérea Innovación y Nuevas Tecnologías, Invicsa Airtech, Dronics `0dea15d0`; AEROMEDIA UAV `62b6c663`, `1a1747cd`; INSTOP `ac60e056`; ACRE `4d42970e`; STOCKRC FPV `858a87aa`.
6. **Agency words:** Policía Local `829e861f`; "Cuerpo Nacional de Policía" `4d42970e`; Policía Nacional `72abae3c`; Guardia Civil, Comandancias `544415a1`; "equipos PEGASO" `03f10718`; Ertzaintza `365820ee`; "Policía Portuaria", "Protección Portuaria" `d0091281`; Protección Civil `2e8e5028`; "salvamento marítimo" `93cd259d`; "gestión de emergencias" `906ba1df`; consorcio `a6c782c5`, `52dda158`; Diputación `871fd311`.
7. **Procurement words:** "adquisición" `544415a1`; "suministro" `0998febe`, `43635473`; "contrato menor" `f5025152`; "contratos menores" `38e13a5b`; "procedimiento abierto" `906ba1df`; "pliego de prescripciones técnicas", "lote" `544415a1`; "acuerdo marco" `9228f148`; "Contrato Basado Del Acuerdo Marco" `d789b283`; "ha licitado un contrato" `dc20ed6d`; "fase de evaluación técnica del concurso" `0dea15d0`.
8. **Decision and budget words:** "decreto de alcaldía" `38e13a5b`; "Junta de Gobierno Local" `482c1a4e`; "Núm. de expediente", "Presupuesto total" `a0edc640`; "fondos Next Generation EU" `50923643`; "sesión de control al Gobierno" `365820ee`.
9. **Permission words:** "actividades o servicios no EASA" `943713bd`; "autorización operacional", "declaración operacional", "Manual de Operaciones" `3c122638`; SORA `69ed0f84`; "Zonas Geográficas de UAS" `a02cf953`; "videocámaras" `c98f92bf`.
10. **Counter-drone words (not DFR):** "Sistema Antidrones" `26cc666d`; "defensa C-UAS" `72abae3c`.
11. **Event words:** "Jornada" `03f10718`; "Congreso" `c3bb2f22`; "edición" `72abae3c`.

### Catalan (ca)
- **Drone:** drons `cf1294db`, `46459308`, `c9eeedab`; "aeronaus pilotades per control remot (RPA)" `a3fc0045`; "unitat aèria", "equip de drons" `46459308`.
- **Dock:** "niu de drons", "drone-in-the-box", "estació física que aixopluga i carrega el dron" `d362c652`.
- **Agency:** "Policia Portuària", "Protecció Portuària" `d362c652`; "Mossos d'Esquadra" `cf1294db`, `46459308`; "Policia de la Generalitat" `a3fc0045`.

### Basque (eu)
- "Dronak"; "Urruneko kontrolaren bidez gidatutako aireontzien (RPA)" (remotely piloted aircraft) `e19d1421`. Basque dock words: not seen ⚠.

### Galician (gl)
- "drons"; "de forma desatendida" (unattended); "Axencia Galega de Emerxencias" `00cc715b`. Galician dock words: not seen ⚠.

## I. Market context
1. **Drone and dock users.**

   | Body | What | Dock? | Confidence | Page |
   | --- | --- | --- | --- | --- |
   | Port de Barcelona, Policía Portuaria | DJI Dock 3 over the port's 5G, from the port police control centre, with INSTOP, for "pruebas operativas" (02 Oct 2025) | **Yes, DJI Dock 3** | Strong: the port's own page in two languages; bought or lent ⚠ | `0668d297`, `d362c652`, `ac60e056` |
   | Sant Josep de sa Talaia, Policía Local | Six autonomous bases with "estaciones automáticas de aterrizaje y recarga", 314.600,00 € with 284.567,00 € EU money; launched Jul 2026; six hand-flown aircraft already in use | **Yes; DJI Dock 3 per the press, maker not on official pages** | Strong for docks (town page), weak for DJI (press quoting the town) | `a0edc640`, `0998febe`, `0dea15d0`, `dc20ed6d`, `50923643` |
   | Sant Antoni de Portmany | "un dron autónomo DJI Dock 2" in its ITS project | Planned | Weak (trade press) | `829e861f` |
   | Santa Eulària des Riu, Policía Local | Trial of an autonomous drone with Wolf Avionic that can "volver a base sin necesidad de intervención humana" | Likely; no dock word, maker not named ⚠ | Own page (undated on the saved text ⚠) | `704b2e1c` |
   | Almendralejo (study day) | Flight showing "la recientemente estrenada plataforma DJI Dock 3 y el Dron DJI Matrice 4TD"; whose dock is not stated ⚠ | Demo | Association page | `03f10718` |
   | Getafe | Plans "una patrulla de drones autónomos" | No dock word ⚠ | Press | `d44748c4` |
   | Mossos d'Esquadra | 24 new drones (2024), aim to send drones on a call so patrols arrive better informed | No dock; DFR intent | Press | `cf1294db`, `46459308` |
   | Ertzaintza | Ten drones (2026); 13 in 2021 as reported | No | Press | `365820ee`, `e6b98094` |
   | Guardia Civil | 66 RPAS renewal; nine DJI M30T; tethered DJI kit; insurance for "500 DRONES" | No | Strong (TED) | `544415a1`, `858a87aa`, `43635473`, `01a3cbd5`, `f48cb309` |
   | Policía Nacional | 1.1 kg thermal drones | No | Strong (TED) | `60d6f00d`, `4d42970e` |
   | Cantabria (emergencies) | Drone service, AEROMEDIA UAV | No | Strong (TED) | `906ba1df`, `62b6c663` |
   | Sagunto | Lifeguard drone service | No | Strong (TED) | `93cd259d`, `4be84248` |
   | Alcoi | Four DJI drones for emergencies and medical transport | No | Own page | `cc736975` |
   | Cabildo de Gran Canaria | "Alertagran 7: sistema Integral de Drones de Emergencias", lot 1 "Adquisición de sistemas UAS multiirrotor" | No dock word ⚠ | Strong (TED) | `912c7dfb` |

2. **DJI dealers and integrators selling to public bodies.**
   - INSTOP: DJI Dock 3 at Port de Barcelona `ac60e056`.
   - ACRE Soluciones Topográficas: Policía Nacional drones `4d42970e` and part of the Guardia Civil award `858a87aa`.
   - Stockrc FPV Aeromodelismo: nine DJI Matrice 30T for the Guardia Civil `43635473`; part of the 66 RPAS award `858a87aa`.
   - MCR: "Master Distribuitor de DJI en España y Portugal" `e144bf29`.
   - Wolf Avionic: Santa Eulària's trial partner and a Sant Josep bidder `704b2e1c`, `0dea15d0` (whether it sells DJI ⚠).
3. **Competitors and dock networks.**
   - Telefónica Empresas: drones flown remotely from its CNSO, sold as "Flight as a Service" or "Drone as a Service" `a7279ac5`. Drone maker not stated ⚠. Partner or competitor ⚠.
   - Quantum-Systems won a Guardia Civil system for 210000 EUR `6b99999a`. Not a dock.
   - No Skydio, Flock, BRINC, Axon, Nokia or Citymesh customer found in Spain ⚠. No contract end dates found ⚠.
4. **Training bodies, associations, events, media, strategy.**
   - ASEMERPAS (police drone association) `03f10718`.
   - UNVEX 2026, 16 and 17 Sep 2026, former San Javier airport (Murcia), backed by Policía Nacional, Guardia Civil, UME and AESA `72abae3c`.
   - CoProSeg 2026, Universidad de Alicante with San Vicente del Raspeig police `c3bb2f22`.
   - Xunta course for local police drone pilots (Aug 2026, seen in search only ⚠). Trade media: Infodron `43635473`, Escudo Digital `2e8e5028`. National drone strategy ⚠.
5. **Parliament.** Basque Parliament, Sep 2026: ten Ertzaintza drones `365820ee`. No Congreso or Senado question saved ⚠.
6. **Price benchmarks** (TED values as stated; TED does not say whether VAT is in ⚠).
   - Sant Josep, six dock bases with software and training: 314.600,00 € total, 284.567,00 € EU share `a0edc640`. **The only Spanish dock price on a saved page.**
   - Policía Nacional, 1.1 kg thermal drones: estimated 240000 EUR `60d6f00d`, awarded 175383.07 EUR `4d42970e`. Purchase.
   - Guardia Civil, at least 66 RPAS: estimated 488599.64 EUR `544415a1`, awarded 349547.3 EUR `858a87aa`. Purchase.
   - Guardia Civil, nine DJI Matrice 30 Thermal: 67.794,15 € "impuestos incluidos" `43635473`. Purchase.
   - Guardia Civil, drone liability insurance for 500 drones: estimated 168000 EUR `f48cb309`, awarded 74750 EUR `ce31aefb`.
   - Mossos, 24 drones and a fixed-wing: 400.000 euros `cf1294db`.
   - Alcoi, four DJI drones: 27.722,53 € base budget `cc736975`.
   - Sagunto, lifeguard drone service: 55200 EUR awarded `4be84248`. Service.
   - Cantabria, emergency drone service: 650000 EUR estimated `906ba1df`, 376272 EUR awarded `62b6c663`. Service.
7. **Dealer channel:** ACRE and Stockrc win state police awards `4d42970e`, `858a87aa`; AEROMEDIA UAV wins regional emergency services (Cantabria; and the Galician emergencies agency's logistics service, 409020 EUR, whose saved text does not mention drones ⚠) `62b6c663`, `1a1747cd`.

## J. Gaps and owner decisions
1. **Port de Barcelona, bought or lent?** The port's page says the DJI Dock 3 came through "una colaboración con la empresa INSTOP" for "pruebas operativas" `0668d297`; INSTOP says it "suministrado" the dock `ac60e056`. Ask INSTOP or the port's Seguridad Corporativa, or check the port's contract profile on PLACSP, before calling the lead Confirmed.
2. **Sant Josep award (file 5865/2025).** The PLACSP detail page needs a browser session and the open-data ATOM feed holds 180 entries per page, newest first. Read the 2026 monthly PLACSP zip files with the tender connector to get the winner and the dock make, or ask the town ⚠.
3. **PLACSP as a tender connector.** robots.txt says `Disallow: /` (recorded only); curl fails on its certificate chain, Node's fetch works. Add PLACSP ATOM as a connector for ES?
4. **interior.gob.es blocked.** robots.txt forbids ClaudeBot and anthropic-ai, and pages answer a bot check. Paste the Interior statistics (police and fire counts, ISF calls) by hand?
5. **Congreso and Senado.** Both answer `403`. Paste questions on drones and DJI by hand.
6. **Approve the word lists** in H, and decide whether to add Catalan (`ca`), Basque (`eu`) and Galician (`gl`) lists for Spanish regions.
7. **Gaps (not reached):** fire service counts per community and the five communities not read; one-per-community 112 count; 061 bodies per community; Policía Foral law; Galicia, Navarra and Valencia statute language articles; Ley 24/2011 thresholds; AM 08/2021 drone lots and end date; Sant Antoni official page; more town delegation decrees; Mossos fleet buyer; AENA, Cruz Roja, prisons buyer; job ads; competitor contract end dates.
8. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not usable or not needed (do not cite):
- `544ab1a5` **mismatch:** saved as Ley 24/2011, art. 5 (defence contracts) but the page holds Ley 22/2011, de residuos, art. 5 (BOE-A-2011-13046). Not cited.
- `e455499d` (TED 88091-2022), `9f617002` (TED 685946-2023), `78bcf7ce` (TED 709455-2023): title only, no drone detail.
- `1a1306ba` (TED 430753-2025, the Galician logistics tender): context only; its award `1a1747cd` is cited.
- Readable, context only (laws and lists read for the answers above, not quoted): `26c4ce75` (LCSP DA 3ª), `3b66dfef` (RD 207/2024 art. 9), `43588d27` (LCSP art. 227), `6d5aefd9` (INE municipality changes 2025 to 2026), `8299f38a` (LCSP art. 335), `91811a80` (LCSP art. 23), `a3fa9177` (LCSP art. 31), `a8a347ea` (LBRL art. 124), `a8dd4681` (Estatut de Catalunya art. 164), `bdf1f3dd` (LCSP art. 19), `bdf53d78` (Policía Canaria law art. 2), `c1878bc2` and `cfbb2382` (CE art. 149 and 148), `e56b4c48` (LCSP art. 131).
- `c572ca06` (Xunta release in Spanish, 2020): an old trial of drones that return on their own; the Galician copy `00cc715b` is cited for words.
- Thin or partial but cited: `c3bb2f22` (the dock demo sentence is missing); `681e8f54` (427 characters of counts); `e19d1421` (the Basque words are in the title only); `c3d63338` (the table did not come through); `d0091281` (no date on the saved text; the pasted copy `0668d297` has it).
- Every page's title was checked against its address: one mix-up found (`544ab1a5`).

## Full page ids
Every id above, in full (sorted), with its address:
```
00cc715b-4f9f-40ce-947f-9568b46ff6a6 https://www.xunta.gal/gl/hemeroteca/-/nova/111392/axega-ensaya-con-drones-tecnologia-autonoma-planificacion-respuesta-ante-situaciones
011b5138-120b-401e-9640-d66a5d60f6e4 https://fondoseuropeos.gob.es/es-es/fondosprogramas/paginas/fsi.aspx
01a3cbd5-4fc6-413d-b591-b1be6f941ef8 https://www.elmundo.es/economia/empresas/2026/05/05/69f8c6bde9cf4a72788b4587.html
01ec05bd-51d2-4981-ae1e-adbe3076619f https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/da-2
03f10718-3fd8-4753-89b3-982f64a8528b https://www.asemerpas.org/post/%C3%A9xito-rotundo-en-las-primeras-jornadas-en-extremadura-sobre-el-uso-de-drones-en-la-actividad-policia
0668d297-71f1-4b30-87f0-1587af2b5370 secura://pasted_text/0fc89bd62b4a35a70d845c631d0b9382676b1060c6afea14d14259d92d067e8f
089ae9c1-c593-4b15-8f24-f57a91acc2ba https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1978-31229/texto/bloque/a141
0998febe-4ca6-4ba5-9a31-6f2d976c9e7c https://ted.europa.eu/en/notice/-/detail/147332-2026
0b71aaa0-510e-4de2-80ec-9c1f9f848278 https://www.periodicodeibiza.es/pitiusas/ibiza/2026/10/12/2727087/ecosistema-drones-como-hay-sant-josep-existe-todo-europa.html
0cea7366-be4c-467f-94c0-50c56f0834b7 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2005-6098/texto/bloque/cuarto
0dea15d0-91b3-406f-84df-19c7f82f2d24 https://lavozdeibiza.com/actualidad/los-nuevos-drones-de-ibiza-en-accion-pillan-a-conductores-haciendo-giros-indebidos-en-sant-jordi/
0e2a575c-609f-4251-85f0-18b3afb201f5 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2006-16212/texto/bloque/A2-4
0fb249ec-0819-4b1b-bd9d-0defcaf9e362 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a2-4
1206fffd-f435-4be2-8344-e34f93a73f37 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1985-5392/texto/bloque/a36
13c4f40b-7e2a-454c-a86e-e46f79c8a78b https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-20254/texto/bloque/a21
181bac8d-f1c4-411a-a132-be2d9f1c27f6 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-7730/texto/bloque/a17
18240f82-9871-4f14-8fc9-6d9faef7a26f https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2004-4214/texto/bloque/a32
1a1306ba-a178-43c1-a1ad-5eb74ad91f08 https://ted.europa.eu/en/notice/-/detail/430753-2025
1a1747cd-bbfb-4c8b-b69d-f26345391a36 https://ted.europa.eu/en/notice/-/detail/712143-2025
1be35cf5-7817-4b2e-a590-71be0806ca9c https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2015-7730/texto/bloque/a37
1e1962d9-7082-4847-ab0e-066cad88f15f https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a2-40
25f939ae-eda4-4b66-90f6-672f018bdcc0 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2019-2441/texto/bloque/ar-2
26c4ce75-62f5-4318-9b9c-b685aed3f4b4 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/da-3
26cc666d-895b-4d65-87f7-75f76805b5c3 https://cetse.ses.mir.es/publico/cetse/fondosEuropeos/fondoISF/marcoFinanciero-2021-2027/proyectosEuISF
27b5b163-a3a2-4847-8612-472458f53c64 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a1-71
2b1a05c5-d70f-4d30-aa7c-b5191a01878d https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2011-3637/texto/bloque/da
2e8e5028-f878-4c40-af6d-f956a137c872 https://www.escudodigital.com/interior/defensa-pone-en-el-punto-de-mira-a-los-drones-con-tecnologia-china.html
2efa41ec-be11-476f-978d-debe1c93164d https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2023-26637/texto/bloque/a7
2fdd57c2-0fbc-441e-a30e-f725b56700cd https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOCM-m-2006-90012/texto/bloque/a3
33acc746-03fb-4b71-856f-73cb46b9fe43 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1986-6859/texto/bloque/atreintaysiete
3626492d-47ca-4a2f-b946-56d88d6996af https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a8
365820ee-d628-47ff-be81-1280492d21d4 https://www.eldiario.es/euskadi/ertzaintza-diez-drones-flota-detectar-droga-seguimientos-rescates_1_13538692.html
38e13a5b-3639-48b5-b249-816812c20ef0 https://www.aytoalgete.es/index.php?option=com_k2&view=item&task=download&id=81_9871a0b9d9f8994f1f4492d6ad36d9d8&Itemid=455
398e83f1-d301-4c4a-b2d3-80a9a68fb432 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2005-6098/texto/bloque/quinto
3b66dfef-b87d-498d-b2dc-cab92da1d15e https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2024-3793/texto/bloque/a9
3bb50407-4b99-4d0b-b076-0c12199f8719 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1994-12665/texto/bloque/a47
3c122638-ba30-4d44-9ae1-62b8d52ec637 https://www.seguridadaerea.gob.es/es/ambitos/drones/actividades-o-servicios-no-easa-con-uas/actividades-no-easa-indirectas
3efe407b-cc6d-4857-8773-96af33764a8c https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-21614/texto/bloque/a38
43588d27-113e-4e4c-b5d8-9f261a8a0660 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a2-39
43635473-08c4-43ec-82a8-8564185204da https://www.infodron.es/texto-diario/mostrar/5664676/guardia-civil-incorpora-nuevos-drones-aereos-chinos-altas-prestaciones-patrulla-observacion-seguridad
46126121-b493-4ea8-96de-4a94f52011e2 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a1-13
46459308-b8e9-4a33-8b56-554626ea4700 https://www.gironafm.cat/news/la-unitat-aeria-dels-mossos-de-girona-fa-un-centenar-dactuacions-cada-any-la-majoria-entrades-i-escorcolls-amb-drons/
479c485f-3383-4786-8501-70359fffb10c https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2003-21614/texto/bloque/a37
47db9039-6aeb-4694-b3ec-419f394a6951 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2019-6771/texto/bloque/ar-45
482c1a4e-5f5b-4d1c-b470-e9383f4f4d55 https://www.manises.es/sites/www.manises.es/files/files/ayto/corporacion/2023/resolucion_n_3076_de_30062023_junta_de_gobierno_-_segra_717259.pdf
4969b041-2380-444c-bb24-575c1a81e575 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2007-4233/texto/bloque/a4
4b5f739a-9aab-442d-9685-12c70d8c7bc9 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1986-6859/texto/bloque/asegundo
4be84248-9d97-4ef2-9d25-c2efd3809373 https://ted.europa.eu/en/notice/-/detail/476210-2026
4d42970e-dfe4-4434-bcaa-2f530f07b1a0 https://ted.europa.eu/en/notice/-/detail/800594-2025
4e75e29c-12dc-40a6-ad65-6106fafddf54 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1986-6859/texto/bloque/acincuentayuno
50923643-0f91-45cf-a80e-e88bb1243b07 https://lavozdeibiza.com/actualidad/sant-josep-estrena-el-primer-ecosistema-europeo-de-patrullas-aereas-inteligentes-con-drones-autonomos/
51e09ce6-6127-479a-89e9-16c2236622dc https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2011-7331/texto/bloque/a6
5270cfcf-b4e3-4d3a-a3b5-3ced2ca817dd https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2011-16467/texto/bloque/ani
52dda158-09fb-44b2-92c4-135f79ca0471 https://www.depo.gal/es/consorcio-provincial-de-pontevedra-para-a-prestacion-do-servizo-contra-incendios-e-salvamento
544415a1-7ba9-419a-bb32-b98c92853efe https://ted.europa.eu/en/notice/-/detail/703921-2025
544ab1a5-7eea-4c17-9cfc-cec5d0bec2f7 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2011-13046/texto/bloque/a5
58c8cc3d-9524-48d1-a333-c0a52aedf1b7 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a2-3
59c4fa84-cd8d-4724-aec4-f823e6b5a274 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2011-16467/texto/bloque/a268
5a1bb4ec-c080-4737-8f34-8d89a6d7efbb https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1982-4571/texto/bloque/ap
5b213945-a9c0-44fb-ab27-38cbf9b0cc17 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a2-41
5c1ec0ca-11fe-42fb-b20f-1adb4db4e46a https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1985-5392/texto/bloque/a121
5dcefa6a-3781-47b0-9914-c0819544f7db https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1979-30177/texto/bloque/a6
60d6f00d-4e31-4dd0-bc77-675ea7c576bf https://ted.europa.eu/en/notice/-/detail/242962-2025
62b6c663-65b0-4d34-88f6-c90714254e49 https://ted.europa.eu/en/notice/-/detail/425340-2025
65e35ea5-f457-4420-865e-c6923892eab6 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2019-2441/texto/bloque/ar
6601ed2f-2963-4c54-b1b8-a07bcc86ceeb https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2004-4214/texto/bloque/a20
67c4b83f-6a49-4b85-b0d1-2d0fb2a354a2 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2020-9740/texto/bloque/a2
681e8f54-73bf-4b44-a429-454aab6a8d58 https://www.ine.es/daco/daco42/codmun/cod_num_muni_provincia_ccaa.htm
69ed0f84-2657-4b20-96ac-8eb2f29e377c https://www.seguridadaerea.gob.es/es/ambitos/drones/actividades-o-servicios-no-easa-con-uas/actividades-no-easa-directas
6a6c0bef-9d06-4d17-852b-515f59c7586e https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1994-18777/texto/bloque/a1
6b2fbf04-1e4b-4866-b688-99af821450cb https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2011-16467/texto/bloque/a24
6b99999a-4287-4bb0-aa07-14a5cf88cd1d https://ted.europa.eu/en/notice/-/detail/664477-2026
6d5aefd9-f009-4856-afe5-54b804e45918 https://www.ine.es/daco/daco42/codmun/codmun26/26codmunmod.htm
704b2e1c-5399-44f0-88ce-77539f73be4c https://santaeulariadesriu.com/es/actualidad/noticias/9619-la-policia-local-de-santa-eulalia-inicia-un-proyecto-pionero-de-patrulla-aerea-con-drones-autonomos
72abae3c-9cbc-4fb0-945e-6838026b2e61 https://www.infodron.es/texto-diario/mostrar/5933351/unvex-2026-suma-apoyo-policia-nacional-guardia-civil-alcanza-90-espacio-expositivo-reservado
77ed9e20-b55c-48eb-8edd-334b858b4f7f https://www.libertaddigital.com/ciencia-tecnologia/tecnologia/2026-09-22/disturbios-incendios-o-desaparecidos-los-drones-que-se-adelantan-a-la-emergencia-1b-7463273/
78bcf7ce-0dc5-453f-b859-54bd016798e3 https://ted.europa.eu/en/notice/-/detail/709455-2023
78eac760-18ea-42af-a03c-12ea2dc2ca86 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2024-3793/texto/bloque/a8-2
7f510e6c-a2ab-4567-aff0-1da9e904c170 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2008-12494/texto/bloque/ar
82785c5f-c7a5-4283-bff3-6a49cec1de00 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2024-3793/texto/bloque/a2
8299f38a-c2bd-4bef-acbc-58f3d422e169 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a3-47
829e861f-34cc-46dd-bcb0-b504907b28f6 https://www.hosteltur.com/172905_balears-destina-por-primera-vez-fondos-del-its-a-la-lucha-contra-la-oferta-turistica-ilegal.html
82ef9a3d-bd80-4db8-927e-1d77eaebdb92 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a3-59
858a87aa-c329-48c3-a2e3-caaa9d762ae6 https://ted.europa.eu/en/notice/-/detail/661511-2026
871fd311-7373-4ba7-9a1d-03c374353006 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2002-24156/texto/bloque/a2-8
87bdb73a-0650-48c7-b3b2-9d051ad6ce3e https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2005-13891/texto/bloque/da-4
87e9bf68-ea05-4133-8d26-3537684aff99 https://ted.europa.eu/en/notice/-/detail/367716-2024
886b2647-3644-4482-af0b-e0d365f2dff4 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1994-12665/texto/bloque/a46
8acaf540-606b-4fb9-93b9-bad9b5b0cf85 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1985-5392/texto/bloque/a26
8b6bf52d-be1c-4fc1-ac2b-b80cac54d93a https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2006-8353/texto/bloque/a4-7
8c6e06c8-4bba-4144-8d4a-22a8119d8ebc https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1986-6859/texto/bloque/anoveno
8dca68e5-6b9a-4769-9fa6-4e1487fbd691 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1985-5392/texto/bloque/a25
8e0eea83-c7b2-4272-9c2e-b51e9a8866ce https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2006-16212/texto/bloque/A1-4
8ec3c17f-f5ac-4244-87fa-0bb0c117f446 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2011-7331/texto/bloque/a6-3
906ba1df-c0a7-42b5-a99e-08326c43c331 https://ted.europa.eu/en/notice/-/detail/712307-2024
912c7dfb-2b08-4818-b82e-2167d466f141 https://ted.europa.eu/en/notice/-/detail/756653-2026
91811a80-28d1-44e4-b1ef-92c48746a560 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a2-5
9228f148-2722-47ff-ac3a-5a04ef061c10 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a2-31
93cd259d-75db-440b-b23c-069ef79658ed https://ted.europa.eu/en/notice/-/detail/230404-2026
943713bd-796c-4243-9b7b-fc9599a0d3a7 https://www.boe.es/boe/dias/2024/06/05/pdfs/BOE-A-2024-11377.pdf
95874ab7-b9df-41c6-99b2-f15e197c3960 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a2-33
97863977-d029-4b0a-9dc5-b4be61613920 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2004-4214/texto/bloque/a30
98601e8e-ed26-476b-968b-cd7efc44cb9f https://ted.europa.eu/en/notice/-/detail/649839-2024
9b2c8993-69f1-43b2-9489-eb95251d518c https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2004-4214/texto/bloque/a169
9b508da4-6f73-4f63-970f-fa9a0a4adc0f https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1985-5392/texto/bloque/a44
9dbe9e67-607b-416e-aef8-f26b4fc0d3a7 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1985-5392/texto/bloque/a22
9f3f3f2f-ad3b-4a4b-9204-f905362562db https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a1-89
9f617002-58fd-46ba-9664-2564b2ba3773 https://ted.europa.eu/en/notice/-/detail/685946-2023
a02cf953-937b-497e-90df-f385d7dead6c https://www.seguridadaerea.gob.es/es/ambitos/drones/zonas-geograficas-de-uas
a0edc640-93b0-4f69-82d7-91d0f8d49c48 https://www.santjosep.org/es/tu-ayuntamiento/proyectos-financiados-con-fondos-europeos/implantacion-de-ecosistema-de-vigilancia-aerea-con-drones/
a2ec1d53-284c-415d-a4d4-7f63e29691ff https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a4-6
a3fa9177-2e88-4e0a-9dfa-50e52ed481b9 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a3-3
a3fc0045-01ef-47ec-9aca-a8fa9ae866cd https://tramits.gencat.cat/ca/tramits/tramits-temes/21644_-_Comunicacio-a-la-Policia-de-la-Generalitat-Mossos-dEsquadra-de-lus-professional-de-drons
a4c15a7c-e4b1-4c63-afc8-5f88c2bfd253 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a6-3
a6c782c5-cbc6-4425-907f-19c14a0f1207 https://transparencia.carm.es/-/consorcio-servicio-de-extincion-de-incendios-y-salvamento-c-a-region-de-murcia
a7279ac5-938d-44c8-ad5c-36bb6f03ac54 https://cadenaser.com/nacional/2026/04/10/drones-pilotados-en-remoto-para-vigilancia-aerea-asi-es-el-nuevo-servicio-de-telefonica-cadena-ser/
a7eaeba7-27f6-405f-8fef-7e1ede77f202 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1985-5392/texto/bloque/a21
a81f9ca4-514f-48d8-a495-8da89f3cecd0 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2024-23272/texto/bloque/a1
a8a347ea-8b56-4c78-a0bb-d19c80dd2cbd https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1985-5392/texto/bloque/a124
a8dd4681-3c5f-41ab-b5f8-e12b79271e1f https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2006-13087/texto/bloque/a164
ac60e056-a382-49fe-b5ba-c2f25270e2d7 https://www.instop.es/casos-exito/instop-suministra-el-dji-dock-3-al-puerto-de-barcelona-para-reforzar-la-vigilancia-aerea-y-apoyar-la-respuesta-ante-emergencias/
b2f521a5-1ca7-4150-8874-7d149943a970 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2024-3793/texto/bloque/a8-3
b318a1c5-2dd7-42f2-9df0-29586cd0bf7a https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a1-80
b3d86bb7-4391-4801-9a9d-6d48e6051372 https://www.boe.es/buscar/doc.php?id=BOE-A-1997-14058
b4aa46a4-1515-4732-a345-33ad8d219586 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a4-7
b9af1fcd-99f4-4c76-86ab-9aaea3a5706d https://www.ine.es/daco/daco42/codmun/cod_ccaa.htm
bdf1f3dd-aae4-4efd-97a3-7cab72f309dc https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a1-11
bdf53d78-e40a-41d4-bf3c-edc2d4cafa92 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2008-12494/texto/bloque/ar-2
bdf8ad86-034f-4399-bc00-a8c4a41c91bf https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2004-4214/texto/bloque/a168
c1878bc2-c702-4aa2-a2f5-104e67ba734d https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1978-31229/texto/bloque/a149
c3bb2f22-45a7-4933-90f3-d1a98b03dd6c https://web.ua.es/es/actualidad-universitaria/2026/mayo2026/18-24/la-universidad-de-alicante-acoge-el-i-congreso-de-profesionales-de-seguridad-coproseg-2026.html
c3d63338-337e-407d-8460-0fb6c6289fe7 https://www.idescat.cat/indicadors/?id=aec&n=15878&lang=es
c420f2df-6296-43b5-9e06-31a4973bba9b https://www.aepd.es/guias/guia-drones.pdf
c532823e-3141-43e7-879e-8fe22e2e21b4 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2024-3793/texto/bloque/a1
c572ca06-9e09-4436-ad2d-2a5263b5bc98 https://www.xunta.gal/es/hemeroteca/-/nova/111392/axega-ensaya-con-drones-tecnologia-autonoma-planificacion-respuesta-ante-situaciones
c71d8084-5222-4583-9cd8-7a4f01afec69 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2024-3793/texto/bloque/a4
c856752f-0e04-408a-a426-2a6ca9862471 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2006-13087/texto/bloque/a168
c907225a-e5cf-4dd6-b3ff-d9004adda97c https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2024-3793/texto/bloque/a7
c98f92bf-aaa3-4db2-85f1-26f569452c4c https://www.boe.es/buscar/act.php?id=BOE-A-1997-17574
c9eeedab-89da-48cb-ab1b-031685213315 https://mossos.gencat.cat/ca/temes/drons
caef5afb-7505-4fa3-bd14-da1f67b335ff https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1985-5392/texto/bloque/a3
cc736975-23de-4741-93cf-003e8e6a454b https://www.alcoi.org/es/portal/noticias2025/noticia_0517.html
ce31aefb-8c2c-41ab-8c10-c87847485db6 https://ted.europa.eu/en/notice/-/detail/728873-2025
ce92f554-8203-4e39-ae64-936ae9c0bcb8 https://www.ondacero.es/emisoras/baleares/ibiza/noticias/jose-granados-sant-josep-drones-nos-permitiran-ser-primer-ojo-que-observa-incidencia_202607106a50d5a5c48a78681b7fa81a.html
cf1294db-997b-41f6-a952-b5b3d3c092e1 https://www.metadata.cat/noticia/4214/mossos-amplien-unitat-aeria-24-nous-drons-combatre-narcotrafic-terrorisme
cfbb2382-9d42-42c5-b470-ffd35051ccb9 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1978-31229/texto/bloque/a148
d0091281-198b-4d36-8604-ce5f949630c5 https://www.portdebarcelona.cat/en/node/1606908
d307b869-befd-4fd0-89d0-4aaf53aa86bb https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a2-2
d354eecf-26dc-445c-b31a-538c3a1417b0 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a3-30
d362c652-cca7-43ca-ba8d-024b4fc8a7d8 https://www.portdebarcelona.cat/ca/comunicacio/noticies/el-port-de-barcelona-incorpora-un-niu-de-drons-reforcar-la-seguretat
d3f6de58-3519-45ca-85e9-8d34ce46e3f8 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2024-3793/texto/bloque/a3
d44748c4-7c49-4683-8b3f-ae52f697bc0d https://alcabodelacalle.es/municipios/getafe-potenciara-su-red-de-videovigilancia-con-una-patrulla-de-drones-autonomos/
d65da5af-ce68-4a00-a43f-166a9ac6c445 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2005-6098/texto/bloque/tercero
d789b283-b37c-46f1-92c9-9183572eb6da https://ted.europa.eu/en/notice/-/detail/376778-2026
d82cc27c-8663-478f-87ff-3289312b85ca https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2013-3810/texto/bloque/a4
da944722-225d-4b1f-a85d-afa68ad6e92a https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1985-5392/texto/bloque/a127
db1dafd3-7c99-4db5-be6e-e7b8efebf724 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a6-5
dc20ed6d-391e-46c6-9bf7-9c92acda5fe3 https://lavozdeibiza.com/actualidad/como-funciona-el-sistema-para-blindar-el-cielo-del-municipio-mas-grande-de-ibiza-drones-a-100-km-h-pilotos-deslocalizados-y-vuelos-autonomos/
dcc8d675-c5ff-403d-868d-5fc4daa5b155 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1978-31229/texto/bloque/a137
e011a8d6-173b-47b7-9522-2338da548192 https://revistasonline.inap.es/index.php/DA/article/download/11288/12837/23290
e144bf29-17cb-4024-a325-9d78813b83f6 https://www.escudodigital.com/interior/el-ejercito-del-aire-revierte-la-prohibicion-de-usar-drones-chinos-dji-en-espacios-aereos-bajo-su-coordinacion.html
e19d1421-644c-4a05-9fb3-ada18ce7684e https://www.ertzaintza.euskadi.eus/lfr/eu/web/ertzaintza/tramitaciones/-/asset_publisher/ITeHqHBUnYCI/content/comunicaci%C3%B3n-operaciones-de-aeronaves-pilotadas-por-control-remoto-rpa-drones
e3d347fb-339a-4f08-a7cd-0b74ff2b3133 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2020-1651/texto/bloque/a1
e455499d-9527-4c4d-98a4-7a01dac7b119 https://ted.europa.eu/en/notice/-/detail/88091-2022
e56b4c48-20aa-4c62-a328-dae27c038c24 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a1-43
e63a4d93-56d6-4553-930b-2a001f1e5616 https://www.ine.es/dyngs/INEbase/es/operacion.htm?c=Estadistica_C&cid=1254736177031&menu=ultiDatos&idp=1254734710990
e6b98094-ec9a-41bc-b36b-1853b7550db9 https://www.elsaltodiario.com/policia/armamento-videovigilancia-ertzaintza-2037-camaras-fijas-1435-bodycams-13-drones
e716a822-9564-4f6b-9900-5a08eda82bc2 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2006-13087/texto/bloque/a6
e7e709e0-3e06-46cb-8ec6-ec0713e65e2d https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-1978-31229/texto/bloque/a3
f48cb309-3716-4836-80ef-efb3622246e1 https://ted.europa.eu/en/notice/-/detail/396820-2025
f5025152-b85e-4c0f-a7bf-2a3a7d2cdc57 https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a1-30
fb6b30c8-7393-4fd1-ae03-e8fe0e0c164f https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/BOE-A-2017-12902/texto/bloque/a1-32
```
