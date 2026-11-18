# Second reader: v1 against the v2 draft (2026-11-18)

Built by `scripts/dev/eval-verifier.mts` (seed 18, 80 pages). Model `gpt-6-luna` for both. Nothing written to the database.

**Read this first.** The labels are Claude's review decisions (delegated review, 1–13 Nov 2026), not the truth. *Flagged* = Wrong or Not supported.
- On suggestions Claude **accepted**, flagged means a probably correct fact the second reader would hold back. **Lower is better.**
- On suggestions Claude **left**, flagged agrees with Claude. Higher is closer to Claude, but "left" is not a rejection.

Scored: 275 suggestions (132 accepted by Claude, 143 left), 0 pages failed.

| Question | Accepted by Claude | Flagged by v1 | Flagged by v2 | Left by Claude | Flagged by v1 | Flagged by v2 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| date | 14 | 0.0% | 21.4% | 9 | 11.1% | 11.1% |
| dock | 6 | 0.0% | 0.0% | 29 | 37.9% | 51.7% |
| money | 14 | 0.0% | 0.0% | 44 | 13.6% | 27.3% |
| people | 24 | 25.0% | 20.8% | 25 | 28.0% | 32.0% |
| stage | 74 | 8.1% | 5.4% | 36 | 27.8% | 44.4% |
| ALL | 132 | 9.1% | 9.1% | 143 | 24.5% | 36.4% |

v2 reasons on suggestions Claude left: irrelevant 23, overstated 7, not_in_text 22.
v2 reasons on suggestions Claude accepted: not_in_text 7, irrelevant 1, overstated 4.
No verdict returned: v1 0, v2 1.
Found by the second reader (missed items, not scored): v1 135, v2 94.
Verdict changed from v1 to v2: 58 of 275.

## Accepted by Claude, flagged by v2 (correct facts v2 would hold back)

- BE · people.proofType = quoted · v1 wrong · **v2 wrong (not_in_text)**: The passage says he expressed confidence; it does not say he was quoted. · words: “Geert Verheyen, Chief of Police zone CARMA, expressed confidence in the concept’s effectiveness and its potential added value.” · https://www.essers.com/news/innovation/belgian-police-zone-carma-comes-up-with-innovative-drone-concept-in-port-of-limburg/
- BE · people.championRole = running · v1 wrong · **v2 wrong (not_in_text)**: The passage does not say Verheyen is running the project; it says he expressed confidence in it. · words: “Over the course of these six months, the police will rigorously test the pilot project, thoroughly assessing both its technical functionality and operational be” · https://www.essers.com/news/innovation/belgian-police-zone-carma-comes-up-with-innovative-drone-concept-in-port-of-limburg/
- BE · people.role = korpschef · v1 ok · **v2 wrong (irrelevant)**: Geert Smet's role is stated, but the 600,000 euros concerns sale of a former gendarmerie barracks, not drones. · words: “Korpschef Geert Smet verwacht dat de verkoop van de voormalige rijkswachtkazerne in Oostmalle, die al een tijd leegstaat, zowat 600.000 euro gaat opbrengen.” · https://www.nieuwsblad.be/regio/antwerpen/kempen/politie-voorkempen-zet-drone-in/61504986.html
- BE · people.championRole = evaluating · v1 wrong · **v2 not_supported (not_in_text)**: The passage says the flights demonstrated the drone's usefulness according to Smet; it does not say he evaluated them. · words: “Proefvluchten die in 2015 plaatsvonden in de schoolomgeving van Zoerseldorp bewezen volgens Geert Smet het nut van zo’n toestel.” · https://www.nieuwsblad.be/regio/antwerpen/kempen/politie-voorkempen-zet-drone-in/61504986.html
- FI · stage.stage = pilot · v1 ok · **v2 wrong (overstated)**: The project’s goal is to test the system; planned testing supports intent, not a running pilot. · words: “Poliisiammattikorkeakoulun Drone In a Box -hankkeen tavoite on testata etäohjattavaa
dronejärjestelmää poliisin operatiivisessa käytössä yhteistyössä Sisä-Suome” · https://app.helppocrm.fi/LoihdinApp/website-api2/v1/ZXBpc3RlbWUyLXAtNjQ=/88513224-2c9e-467c-bc16-4457659f6c9c/resource/2554/141231/palopaallystopaivat-2026.pdf
- BE · stage.stage = deployed · v1 wrong · **v2 wrong (overstated)**: L’acquisition est indiquée, mais les règles de stade classent « vient d'acquérir » comme procurement, pas deployed. · words: “La police de Wavre vient d'acquérir deux drones. Ces outils de travail bien spécifiques vont venir en aide aux équipes sur le terrain et leur apporter un appui ” · https://www.tvcom.be/info/societe/deux-drones-viennent-renforcer-la-zone-de-police-de-wavre/52650
- CZ · people.proofType = quoted · v1 ok · **v2 wrong (not_in_text)**: The field asks for a person’s role, but “quoted” is not a job title or position. · words: “„Dron je vybavený běžnou kamerou i infrakamerou a je schopný detekovat i kouř,“ popisuje Salov.” · https://www.seznamzpravy.cz/clanek/domaci-zivot-v-cesku-drony-prinesly-klicovou-stopu-pozar-v-ceskem-svycarsku-vzplal-podezrele-rychle-305447?noredirect=1
- BE · date.date = 2025-12-17 · v1 ok · **v2 wrong (not_in_text)**: 2025-12-17 is the meeting date, not a stated date when the drone project started or is planned to start. · words: “Zitting: 2025-12-17” · https://lokaalbeslist.vlaanderen.be/agendapunten/fb809158-8880-5e75-b7ed-d47b756078d2
- SE · date.date = 2025-01-28 · v1 ok · **v2 wrong (not_in_text)**: The publication date is stated, but it is not the date of a tender event such as publication of the tender notice. · words: “Published: 2025-01-28” · https://ted.europa.eu/en/notice/-/detail/58085-2025
- SE · date.date = 2025-01-28 · v1 ok · **v2 wrong (not_in_text)**: The publication date is stated, but it is not the date of a tender event such as publication of the tender notice. · words: “Published: 2025-01-28” · https://ted.europa.eu/en/notice/-/detail/58085-2025
- BE · stage.stage = ended · v1 ok · **v2 wrong (overstated)**: The quote says the drone can no longer be used; it does not say the agency’s drone programme ended. · words: “Postoverste Jeroen Bonte betreurt dat de drone van Citymesh niet meer gebruikt kan worden.” · https://kw.be/nieuws/samenleving/te-hoge-kostprijs-superdrone-rukt-niet-meer-uit-bij-incidenten-in-hulpverleningszone-1/
- BE · stage.stage = pilot · v1 wrong · **v2 wrong (overstated)**: The text says they can deploy the drones during the festival, which is prospective; that supports intent, not a running pilot. · words: “Grâce à cet accord, nous pouvons déployer deux drones sur les trois jours du festival” · https://www.dhnet.be/regions/tournai-ath-mouscron/2023/07/07/so-whappy-festival-a-rongy-deux-drones-pour-faciliter-le-travail-de-la-police-XLHAMLB5C5FJVOOQFM65HMGGNA/

## Left by Claude, ok by v1, flagged by v2

- DK · stage.stage = procurement · **v2 wrong (irrelevant)**: The tender is for airborne pollution surveillance, not drones or drone-related equipment; procurement stage is off topic. · words: “This tender concerns a contract for Airborne Maritime Pollution Surveillance.”
- DK · money.tender.deadline = 2026-09-22 · **v2 wrong (irrelevant)**: The deadline is stated, but this is a tender for airborne pollution surveillance, not drones or drone-related equipment. · words: “Deadline for tenders: 2026-09-22”
- DK · money.tender.estimatedValue = 500000000 DKK · **v2 wrong (irrelevant)**: The estimated value is stated, but it is for airborne pollution surveillance, not drones or drone-related equipment. · words: “Estimated value: 500000000 DKK”
- DE · stage.stage = pilot · **v2 wrong (overstated)**: „Soll ... probeweise abheben“ describes a planned trial, not a trial already running; the words support intent, not pilot. · words: “Die Drohne soll dann in Buchholz in der Nordheide (Landkreis Harburg) probeweise abheben.”
- LU · stage.stage = deployed · **v2 wrong (irrelevant)**: The 16 active dogs are part of the canine unit, not an uncrewed-aircraft programme; this does not establish a drone stage. · words: “Currently, 16 dogs are active within the Luxembourg canine unit.”
- FR · money.grant.amount = 3,7Md€ · **v2 wrong (not_in_text)**: 3.7 billion euros is the FSI's overall 2014–2020 budget, not an amount granted to this drone programme. · words: “Doté d’un budget de 3,7Md€ pour la période 2014-2020, le FSI vise à renforcer le contrôle aux frontières extérieures de l’espace Schengen”
- BE · stage.stage = procurement · **v2 wrong (not_in_text)**: The words concern approval of an amendment to a counter-drone equipment agreement, not a stage of the agency’s own drone programme. · words: “Raamovereenkomst PZA/2023/462 Drone interceptiemiddelen. Wijziging opdracht - Goedkeuring”
- BE · stage.stage = deployed · **v2 wrong (irrelevant)**: The vehicle is a command vehicle, not drone equipment or the agency’s drone programme. · words: “De politie Limburg Regio Hoofdstad neemt deze week een commandovoertuig in gebruik.”
- NO · stage.stage = intent · **v2 wrong (irrelevant)**: This is an intent to develop SeaCOP training and functionality; the page does not connect SeaCOP to drones operated by Kystverket. · words: “Kystverket har til intensjon å inngå avtale med NORBIT Aptomar AS for å utvikle e-læring tilpasset Kystverkets behov”
- NO · stage.stage = procurement · **v2 wrong (overstated)**: A winner is named for the lot, but that alone does not show a procurement was completed; the notice is an intent to contract. · words: “Winner of these lots: LOT-0000”
- NO · money.tender.title = Utvidelse av funksjonalitet og E-opplæringspakke til Norbit  · **v2 wrong (irrelevant)**: The title is stated, but the notice concerns software functionality and e-learning, not drone-related equipment or a drone programme. · words: “Title: Utvidelse av funksjonalitet og E-opplæringspakke til Norbit Aptomar SeaCOP system.”
- NO · money.tender.reference = 2020-353446 · **v2 wrong (irrelevant)**: The identifier is stated, but the notice is not about drones or drone-related equipment. · words: “Procedure identifier: 2020-353446”
- NO · money.tender.portal = https://permalink.mercell.com/139774532.aspx · **v2 wrong (irrelevant)**: The address is stated, but the notice is not about drones or drone-related equipment. · words: “Internet address: https://permalink.mercell.com/139774532.aspx”
- NO · money.tender.estimatedValue = 2000000 · **v2 wrong (irrelevant)**: The awarded contract value is stated, but this is for software functionality and e-learning, not drone-related equipment or a drone programme. · words: “Value of all contracts awarded in this procedure: 2 000 000 NOK”
- BE · stage.stage = procurement · **v2 wrong (not_in_text)**: This is a C-UAS procurement, not a stage of Belgian Defence’s own drone programme. · words: “The development of a framework agreement with a single (1) participant within the C-UAS (Counter – Unmanned Aerial Systems) domain benefitting the units of the ”
- BE · stage.stage = procurement · **v2 wrong (not_in_text)**: The tender concerns rental of RF drone-detection equipment; that is not a stage of the agency's own drone programme. · words: “Le présent marché porte sur la location du matériel relatif à dix (10) systèmes passifs de détection RF - Drones.”
- BE · people.role = commissaris · **v2 wrong (irrelevant)**: The page identifies De Vos as a commissaris, but links him to a kepie collection, not the agency’s drones. · words: “Het gaat om de indrukwekkende collectie van commissaris Tim De Vos.”
- FI · date.date = 2026-09-10 · **v2 wrong (not_in_text)**: The date is the article's publication date, not a date of a drone-programme event. · words: “Julkaistu 10.09.2026 15:46”
- NO · dock.vendor = DJI Aeroscope · **v2 wrong (not_in_text)**: DJI Aeroscope is identified as the Chinese company that delivered the system, not as the system's vendor name. · words: “et system for å oppdage droner som var levert av det kinesiske selskapet DJI Aeroscope”
- BE · dock.vendor = EMSA · **v2 wrong (not_in_text)**: EMSA makes the drone available, but it is a drone, not a dock; this field asks for a dock vendor. · words: “De drone die zal worden ingezet, type CAMCOPTER S-100, wordt ter beschikking gesteld door het EMSA (European Maritime Safety Agency).”
- BE · dock.model = CAMCOPTER S-100 · **v2 wrong (not_in_text)**: CAMCOPTER S-100 is stated as the drone type, not a dock model. · words: “De drone die zal worden ingezet, type CAMCOPTER S-100, wordt ter beschikking gesteld door het EMSA (European Maritime Safety Agency).”
- BE · dock.vendor = EMSA · **v2 wrong (not_in_text)**: EMSA makes the drone available, but it is a drone, not a dock; this field asks for a dock vendor. · words: “De drone die zal worden ingezet, type CAMCOPTER S-100, wordt ter beschikking gesteld door het EMSA (European Maritime Safety Agency).”
- BE · dock.model = CAMCOPTER S-100 · **v2 wrong (not_in_text)**: CAMCOPTER S-100 is stated as the drone type, not a dock model. · words: “De drone die zal worden ingezet, type CAMCOPTER S-100, wordt ter beschikking gesteld door het EMSA (European Maritime Safety Agency).”
- NL · stage.stage = intent · **v2 wrong (irrelevant)**: The notice concerns an unmanned surface vessel (USV), not drones (uncrewed aircraft). · words: “COMMIT has decided to consult the market first.”
- NL · money.tender.estimatedValue = 1 EUR · **v2 wrong (irrelevant)**: The estimated value is for the USV notice, not for drones or drone-related equipment. · words: “Estimated value: 1 EUR”
- DE · people.proofType = quoted · **v2 not_supported (not_in_text)**: The passage identifies a response to a parliamentary inquiry, but does not state that the evidence type is “quoted.” · words: “heißt es in einer Antwort vom bayerischen Innenminister Joachim Herrmann (CSU) auf eine Landtagsanfrage der Grünen-Abgeordneten Katharina Schulze.”
- PL · dock.vendor = DJI · **v2 not_supported (not_in_text)**: DJI Dock 3 is named, but this passage does not say the Police General Headquarters owns or uses it. · words: “DJI Dock 3 automatyzuje ten typ operacji - dron startuje sam, bez czekania na pilota.”
- PL · dock.model = DJI Dock 3 · **v2 not_supported (not_in_text)**: DJI Dock 3 is named generally; the passage does not state that the Police General Headquarters has or uses it. · words: “DJI Dock 3 automatyzuje ten typ operacji - dron startuje sam, bez czekania na pilota.”

