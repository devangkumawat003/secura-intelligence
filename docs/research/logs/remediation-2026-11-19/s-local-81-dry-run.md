# S-local-81 dry run (2026-11-19): team notes Primary, nothing Weak by default

Nothing was written. Command: `npx tsx --env-file=.env.local scripts/dev/s-local-81-dry-run.mts`.

## Items whose tier changes

```json
{
  "total": 564,
  "by_change": {
    "weak→strong (floor)": 562,
    "weak→primary (team_note)": 2
  },
  "by_kind": {
    "web": {
      "weak→strong (floor)": 548
    },
    "team_note": {
      "weak→primary (team_note)": 2
    },
    "pasted_text": {
      "weak→strong (floor)": 14
    }
  },
  "with_proof": 165
}
```

| Host | Kind | Change | Items | With proof |
| --- | --- | --- | --- | --- |
| (pasted_text) | pasted_text | weak→strong | 14 | 1 |
| test-run-ec8f1802ec.secura.invalid | web | weak→strong | 11 | 0 |
| suasnews.com | web | weak→strong | 10 | 7 |
| timesofmalta.com | web | weak→strong | 7 | 0 |
| bbc.co.uk | web | weak→strong | 7 | 6 |
| policeprofessional.com | web | weak→strong | 7 | 7 |
| emergencyservicestimes.com | web | weak→strong | 6 | 3 |
| onedrone.com | web | weak→strong | 6 | 0 |
| dronewatch.nl | web | weak→strong | 6 | 3 |
| droner.dk | web | weak→strong | 6 | 0 |
| infosecurity24.pl | web | weak→strong | 5 | 4 |
| swisscom.ch | web | weak→strong | 4 | 0 |
| youtube.com | web | weak→strong | 4 | 2 |
| jobnet.dk | web | weak→strong | 4 | 0 |
| djitelink.cz | web | weak→strong | 4 | 1 |
| everdrone.com | web | weak→strong | 3 | 2 |
| droon.ee | web | weak→strong | 3 | 0 |
| diariandorra.ad | web | weak→strong | 3 | 0 |
| quadricottero.com | web | weak→strong | 3 | 0 |
| lovinmalta.com | web | weak→strong | 3 | 0 |
| nl.dronebotics.nl | web | weak→strong | 3 | 0 |
| suspilne.media | web | weak→strong | 3 | 0 |
| greenflyway.se | web | weak→strong | 3 | 2 |
| lavozdeibiza.com | web | weak→strong | 3 | 2 |
| hmcoastguard.uk | web | weak→strong | 3 | 2 |
| bisavunma.com | web | weak→strong | 2 | 0 |
| srf.ch | web | weak→strong | 2 | 1 |
| shqiptarja.com | web | weak→strong | 2 | 0 |
| jobleads.com | web | weak→strong | 2 | 0 |
| dronefly.is | web | weak→strong | 2 | 0 |
| dlapilota.pl | web | weak→strong | 2 | 1 |
| hotnews.ro | web | weak→strong | 2 | 1 |
| bta.bg | web | weak→strong | 2 | 0 |
| delo.si | web | weak→strong | 2 | 1 |
| bntnews.bg | web | weak→strong | 2 | 1 |
| aa.com.tr | web | weak→strong | 2 | 0 |
| lobservateurdemonaco.com | web | weak→strong | 2 | 2 |
| seasus.com | web | weak→strong | 2 | 0 |
| klix.ba | web | weak→strong | 2 | 2 |
| dnevnik.hr | web | weak→strong | 2 | 0 |
| politiforum.no | web | weak→strong | 2 | 2 |
| mediafax.ro | web | weak→strong | 2 | 1 |
| transportforetagen.se | web | weak→strong | 2 | 1 |
| infodron.es | web | weak→strong | 2 | 1 |
| segabg.com | web | weak→strong | 2 | 0 |
| unmannedairspace.info | web | weak→strong | 2 | 1 |
| promaksa.lt | web | weak→strong | 2 | 0 |
| ataymuhendislik.com | web | weak→strong | 2 | 0 |
| beredskabsinfo.dk | web | weak→strong | 2 | 1 |
| airmedandrescue.com | web | weak→strong | 2 | 1 |
| dha.com.tr | web | weak→strong | 2 | 2 |
| (team_note) | team_note | weak→primary | 2 | 2 |
| mydronespace.hu | web | weak→strong | 2 | 0 |
| euronews.rs | web | weak→strong | 2 | 1 |
| candidate.hr-manager.net | web | weak→strong | 2 | 0 |
| kossev.info | web | weak→strong | 2 | 1 |
| elperiodic.ad | web | weak→strong | 2 | 2 |
| prnewswire.com | web | weak→strong | 2 | 2 |
| uavonic.com | web | weak→strong | 2 | 0 |
| hln.be | web | weak→strong | 2 | 1 |

## Label changes

```json
{
  "touched": 253,
  "label_changes": {
    "likely→verified": 24,
    "single_weak_source→likely": 169,
    "single_weak_source→verified": 12
  },
  "by_type": {
    "grant": {
      "single_weak_source→likely": 2
    },
    "stage": {
      "likely→verified": 17,
      "single_weak_source→likely": 118,
      "single_weak_source→verified": 10
    },
    "tender": {
      "single_weak_source→likely": 3
    },
    "initiative": {
      "single_weak_source→likely": 1
    },
    "person_role": {
      "likely→verified": 3,
      "single_weak_source→likely": 38,
      "single_weak_source→verified": 1
    },
    "dock_deployment": {
      "likely→verified": 4,
      "single_weak_source→likely": 7,
      "single_weak_source→verified": 1
    }
  },
  "shown": 204,
  "held_by_override": 1,
  "dji_dock_verified_gained": 3,
  "dji_dock_verified_lost": 0
}
```

## DJI dock facts that gain Verified (rule 9.12)

| Account | Country | Tier | From → to | Dock counts? | Missing before | Missing after | Outcome | Fact |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Lipowa Municipality | PL | — | likely → verified | yes | confirmed_dji_dock, approachable_champion, tier | approachable_champion, tier | still missing approachable_champion, tier | `f293e8ad-869c-4cde-b2e0-5ba7201b3325` |
| Metropolitan Police Service | GB | 2 | likely → verified | yes | confirmed_dji_dock, approachable_champion | approachable_champion | would become one step away (missing approachable_champion) | `3e549dbb-e804-46e9-8a4e-46c36f92cd73` |
| Sant Josep de sa Talaia Town Council | ES | 1 | likely → verified | yes | confirmed_dji_dock, approachable_champion | approachable_champion | would become one step away (missing approachable_champion) | `6199e00b-febc-491c-a58b-8db615950d5a` |

## Every change on an account with a DJI dock fact or on the lead board (55)

| Account | Country | Fact | Label | Board | Fact id |
| --- | --- | --- | --- | --- | --- |
| Brandweerzone Oost-Limburg | BE | person_role · Richard Coumans | single_weak_source → likely | researching | `3709f724-0990-4c74-85b9-2dfe8298f326` |
| British Transport Police | GB | person_role · Lucy D'Orsi | likely → verified | researching | `7b4fec1d-9e9f-4845-ac77-172a5354e70b` |
| British Transport Police | GB | person_role · Lucy D'Orsi | single_weak_source → likely | researching | `93c4c7f8-e0e7-4463-89a4-a9a31d8d9197` |
| British Transport Police | GB | person_role · Simon Bachelor | single_weak_source → likely | researching | `35d3384f-b36a-4638-b444-4b361753ca9c` |
| British Transport Police | GB | person_role · Lucy D'Orsi | single_weak_source → likely | researching | `8f280d1b-7e57-4dc5-af1c-ae2e1fa43d8b` |
| British Transport Police | GB | stage (deployed) | single_weak_source → likely | researching | `3409c700-ef87-415e-8bc8-f646e5c01d66` |
| British Transport Police | GB | stage (deployed) | single_weak_source → likely | researching | `75b202c3-763f-4843-89a7-424329504936` |
| British Transport Police | GB | stage (pilot) | single_weak_source → likely | researching | `088f8f1c-f627-4b1e-a7ea-41c6989d742f` |
| Croatian Mountain Rescue Service | HR | person_role · Filip Biočić | single_weak_source → likely | researching | `e0c261f4-b1ed-40f0-9762-fa2618053b5a` |
| Dublin Fire Brigade | IE | dock_deployment · Unknown | single_weak_source → likely |  | `5429c973-11e4-46ac-a311-0de7548e35b1` |
| Dublin Fire Brigade | IE | dock_deployment · DJI | single_weak_source → likely |  | `968ffa45-d35b-49f1-8be1-ef47e64b07c6` |
| Dublin Fire Brigade | IE | stage (pilot) | likely → verified |  | `f47fbfa7-8b0c-4f8d-b141-e57cd2b628fb` |
| Fire and Rescue Corps | SK | dock_deployment · DJI | single_weak_source → likely |  | `00935a64-7d6b-4fe9-b775-4932a1d951c7` |
| Lipowa Municipality | PL | dock_deployment · DJI | likely → verified |  | `f293e8ad-869c-4cde-b2e0-5ba7201b3325` |
| Lipowa Municipality | PL | stage (procurement) | single_weak_source → likely |  | `a4db543b-2e00-4afa-bdb5-942896c3b92e` |
| Metropolitan Police Service | GB | dock_deployment · DJI | likely → verified |  | `3e549dbb-e804-46e9-8a4e-46c36f92cd73` |
| Metropolitan Police Service | GB | dock_deployment · Unknown | likely → verified |  | `0c61f6cb-da29-4554-b154-70a50767df0f` |
| Metropolitan Police Service | GB | person_role · Mark Rowley | likely → verified |  | `080db00f-6f9c-41fd-b841-ae9bd676a0f0` |
| Metropolitan Police Service | GB | person_role · Laurence Taylor | single_weak_source → verified |  | `717a2b6d-30d6-45d9-9e7a-9c4094cea21e` |
| Metropolitan Police Service | GB | stage (pilot) | likely → verified |  | `75e205da-4b30-46ea-9014-7cd1ba7d94dd` |
| Metropolitan Police Service | GB | stage (deployed) | single_weak_source → likely |  | `4080bae9-109c-4e2a-a1f5-7373a6257894` |
| Metropolitan Police Service | GB | stage (intent) | single_weak_source → likely |  | `7d6f8958-1e4b-4276-984a-2270ee70130c` |
| Municipality of Breda | NL | dock_deployment · DJI | single_weak_source → likely |  | `0e265088-2061-404d-96dc-c6dc2ff3f09e` |
| Municipality of Breda | NL | stage (pilot) | single_weak_source → likely |  | `bb70dc7e-1a1e-4e18-a4dd-6ca9f1ae6a0f` |
| National Republican Guard | PT | dock_deployment · DJI | single_weak_source → likely |  | `f68e0000-3ccf-4755-a942-54fa3db29cf2` |
| National Republican Guard | PT | stage (deployed) | single_weak_source → likely |  | `64e878fb-87f8-4019-bb13-29d70497a7cc` |
| Norfolk Constabulary | GB | stage (pilot) | single_weak_source → likely |  | `de694db6-e7e4-4375-a21d-d32f2a390476` |
| Norfolk Constabulary | GB | stage (pilot) | single_weak_source → likely |  | `7a1e9efa-200f-497c-92bc-9bb79293e46d` |
| Norfolk Constabulary | GB | stage (pilot) | single_weak_source → likely |  | `57f69677-7fac-41ef-9718-f7df40126d58` |
| Norwegian Police Service | NO | person_role · Jørgen Lunde Ronge | single_weak_source → likely | researching | `4eb3a7a0-6746-49f3-809e-99ad5779526b` |
| Norwegian Police Service | NO | person_role · Jørgen Lunde Ronge | single_weak_source → likely | researching | `7b266018-66c7-4b1b-bc74-9d9aa2ea2c40` |
| Norwegian Police Service | NO | stage (deployed) | single_weak_source → likely | researching | `e258aca1-3232-4da2-b959-1ec911197b6e` |
| Norwegian Police Service | NO | stage (procurement) | likely → verified | researching | `2c0ab902-fa59-44e8-91cc-de49d80358e3` |
| Norwegian Police Service | NO | stage (deployed) | single_weak_source → likely | researching | `53514fc7-68e9-4b4c-886a-305ccb816d1d` |
| Norwegian Police Service | NO | stage (procurement) | single_weak_source → verified | researching | `e613e013-8db3-4274-8fce-280410748b28` |
| Norwegian Police Service | NO | stage (intent) | likely → verified | researching | `9fb6c9bf-7555-41f9-af6b-515526e0b87f` |
| Police zone Westkust (5461) | BE | dock_deployment · DJI | single_weak_source → verified (held: set by hand verified) |  | `b49b20dd-fbe9-4bef-89af-e9c541ff1024` |
| Port Authority of Barcelona | ES | person_role · Bernat Baró | single_weak_source → likely | handed_to_sales | `d39dc73e-8331-493f-920a-31e31e927cc9` |
| Port Authority of Barcelona | ES | person_role · Sergi Ruiz | single_weak_source → likely | handed_to_sales | `ebed86c8-2537-4dbf-84e8-7fa9d5c75113` |
| Port Authority of Barcelona | ES | stage (deployed) | single_weak_source → likely | handed_to_sales | `88380aa7-9191-4a2f-ba6d-7af9224598a2` |
| Port Authority of Barcelona | ES | stage (deployed) | likely → verified | handed_to_sales | `1ab1d4b0-cade-45ea-9939-8bea7529de95` |
| Port Authority of Barcelona | ES | stage (pilot) | single_weak_source → likely | handed_to_sales | `df3827b7-4d70-4fad-a076-fd7d607640ee` |
| Province of Noord-Holland | NL | dock_deployment · DJI | single_weak_source → likely |  | `916b0c94-9a29-4455-ae55-420efad951fc` |
| Sant Antoni de Portmany Town Council | ES | dock_deployment · DJI | single_weak_source → likely |  | `36be4e41-5fd1-4491-a2c7-58529ebed36c` |
| Sant Josep de sa Talaia Town Council | ES | dock_deployment · DJI | likely → verified |  | `6199e00b-febc-491c-a58b-8db615950d5a` |
| Sant Josep de sa Talaia Town Council | ES | grant | single_weak_source → likely |  | `1dad250f-ef4f-4e30-bc93-f1449c83b8ec` |
| Sant Josep de sa Talaia Town Council | ES | stage (deployed) | single_weak_source → likely |  | `7d2029a1-4047-49ad-b29d-463959ec59ca` |
| Sant Josep de sa Talaia Town Council | ES | stage (intent) | single_weak_source → verified |  | `629f3678-6c4a-4619-b2d3-049faaa69bec` |
| Sant Josep de sa Talaia Town Council | ES | stage (deployed) | single_weak_source → likely |  | `e024b3bc-4785-42b7-910b-a398b6de0554` |
| Swedish Police Authority | SE | person_role · Rickard Henningsson | single_weak_source → likely |  | `ebc5d653-0f81-483d-a36c-08da77696979` |
| Swedish Police Authority | SE | stage (intent) | single_weak_source → likely |  | `ca7e47c2-5ec6-4048-bc38-08ad72f1501a` |
| Swedish Police Authority | SE | stage (deployed) | single_weak_source → likely |  | `23b9315b-d718-4e33-b1cc-359325f0a4e3` |
| Swedish Police Authority | SE | stage (procurement) | single_weak_source → likely |  | `eb6c32b1-8d22-48db-aed4-993efccdff97` |
| Swedish Police Authority | SE | stage (deployed) | single_weak_source → likely |  | `d0396f61-1e13-48fb-9301-d50060bb7c47` |
| Swedish Police Authority | SE | stage (deployed) | single_weak_source → likely |  | `54ba39a1-6009-45a2-a7c7-9b03e6fadf2c` |

## Contact role facts that gain Verified (4; a Champion / Decision maker status needs a Verified proof fact)

| Account | Country | Fact | Label | Board | Fact id |
| --- | --- | --- | --- | --- | --- |
| Bern Cantonal Police | CH | person_role · Gian Petschen | likely → verified |  | `d535c187-da9d-4a29-8a4a-94ff844b4267` |
| British Transport Police | GB | person_role · Lucy D'Orsi | likely → verified | researching | `7b4fec1d-9e9f-4845-ac77-172a5354e70b` |
| Metropolitan Police Service | GB | person_role · Mark Rowley | likely → verified |  | `080db00f-6f9c-41fd-b841-ae9bd676a0f0` |
| Metropolitan Police Service | GB | person_role · Laurence Taylor | single_weak_source → verified |  | `717a2b6d-30d6-45d9-9e7a-9c4094cea21e` |

## All 205 label changes

| Account | Country | Fact | Label | Board | Fact id |
| --- | --- | --- | --- | --- | --- |
| Aargau Cantonal Police | CH | stage (deployed) | single_weak_source → likely |  | `890531d6-fb35-4e2b-a857-2f2d4d86bbe8` |
| Aarhus Municipality | DK | stage (procurement) | single_weak_source → likely |  | `e4e73061-af8d-4754-88eb-52100916ae6b` |
| An Garda Síochána | IE | stage (intent) | likely → verified |  | `f748a6e2-8075-4771-b341-dcbdf36357cf` |
| Andorra Fire Service | AD | person_role · Òscar Santos | single_weak_source → likely |  | `90c27814-f62d-44d1-a59a-2859da228cf1` |
| Andorra Fire Service | AD | stage (deployed) | likely → verified |  | `229f4577-2904-498b-a4e1-9c00ed70a865` |
| Andorra Fire Service | AD | stage (pilot) | single_weak_source → likely |  | `25e72519-1af1-400a-baa0-b7c15c6165d6` |
| Austrian Mountain Rescue | AT | person_role · Martin Gurdet | single_weak_source → likely |  | `0537220a-6eec-4507-b19b-363b00c6c9ed` |
| Austrian Mountain Rescue | AT | stage (deployed) | single_weak_source → likely |  | `6df3ef6e-81bc-45cb-b89f-7a179c646405` |
| Belgian Defence | BE | person_role · Zeger Borremans | single_weak_source → likely |  | `9c8304a3-2642-41c4-9e7a-06cb8633d545` |
| Belgian Defence | BE | person_role · Jochen Van Vijnckt | single_weak_source → likely |  | `7565e19f-ddbb-4810-89a1-52e3715ca7a6` |
| Belgian Defence | BE | person_role · Simon Van Hassel | single_weak_source → likely |  | `28856694-afdb-4be1-8987-0a7dd39011c0` |
| Belgian Defence | BE | person_role · Ruaux Jean-Marc | single_weak_source → likely |  | `ec1588ac-b5e1-4728-84c8-fff3eb7758a3` |
| Belgian Defence | BE | person_role · Anthony Heyneman | single_weak_source → likely |  | `214f1c6f-999d-4f9f-be32-436ba3ef5125` |
| Belgian Defence | BE | person_role · Jonathan Alf | single_weak_source → likely |  | `70c0e4cb-3211-42d9-b36f-aded11147f64` |
| Belgian Federal Police | BE | person_role · Vincent Bertholome | single_weak_source → likely |  | `5ff77685-7b8e-47ec-8f80-c1da30193505` |
| Belgian Federal Police | BE | stage (intent) | single_weak_source → likely |  | `a551e575-c395-402a-b9e1-a1489621f2c7` |
| Bern Cantonal Police | CH | person_role · Gian Petschen | likely → verified |  | `d535c187-da9d-4a29-8a4a-94ff844b4267` |
| Bern Cantonal Police | CH | stage (expanded) | single_weak_source → likely |  | `f076c4fa-d081-4ef8-b64a-19a0f62d2c19` |
| Border Guard Headquarters | PL | stage (intent) | single_weak_source → likely |  | `a1fe6a9f-d6ca-4732-9b3b-ef060886b3cd` |
| Border Guard Headquarters | PL | stage (procurement) | single_weak_source → likely |  | `7516ed52-ca48-4726-848d-485e81c19025` |
| Brandweerzone Oost-Limburg | BE | person_role · Richard Coumans | single_weak_source → likely | researching | `3709f724-0990-4c74-85b9-2dfe8298f326` |
| Brandweerzone Vlaams-Brabant West | BE | person_role · Wouter Jeanfils | single_weak_source → likely |  | `f36eafa3-3378-41c2-8ec7-526a50650708` |
| Brandweerzone Vlaams-Brabant West | BE | stage (deployed) | single_weak_source → likely |  | `a906081c-cf35-421d-8508-57affa87101e` |
| British Transport Police | GB | person_role · Lucy D'Orsi | likely → verified | researching | `7b4fec1d-9e9f-4845-ac77-172a5354e70b` |
| British Transport Police | GB | person_role · Lucy D'Orsi | single_weak_source → likely | researching | `93c4c7f8-e0e7-4463-89a4-a9a31d8d9197` |
| British Transport Police | GB | person_role · Simon Bachelor | single_weak_source → likely | researching | `35d3384f-b36a-4638-b444-4b361753ca9c` |
| British Transport Police | GB | person_role · Lucy D'Orsi | single_weak_source → likely | researching | `8f280d1b-7e57-4dc5-af1c-ae2e1fa43d8b` |
| British Transport Police | GB | stage (deployed) | single_weak_source → likely | researching | `3409c700-ef87-415e-8bc8-f646e5c01d66` |
| British Transport Police | GB | stage (deployed) | single_weak_source → likely | researching | `75b202c3-763f-4843-89a7-424329504936` |
| British Transport Police | GB | stage (pilot) | single_weak_source → likely | researching | `088f8f1c-f627-4b1e-a7ea-41c6989d742f` |
| Capital Region Emergency Medical Services | DK | person_role · Fredrik Folke | single_weak_source → likely |  | `fc331d1b-509a-44aa-aad7-b648a2c8c502` |
| Capital Region Emergency Medical Services | DK | person_role · Louise Kollander Jakobsen | single_weak_source → likely |  | `d339f1be-9af8-4777-bcac-c480f45b0490` |
| Cheshire Constabulary | GB | initiative | single_weak_source → likely |  | `22baa216-179c-4254-8bda-9e11b65d7529` |
| Clare County Council | IE | stage (procurement) | single_weak_source → likely |  | `2614f286-178a-43b3-9f4d-c44f7d41a9d3` |
| Cleveland Police | GB | stage (deployed) | single_weak_source → likely |  | `a7ff7346-fb25-4911-8fcc-1f976d24b21c` |
| Cleveland Police | GB | stage (deployed) | single_weak_source → likely |  | `e546a5a9-531a-4d05-b51a-c5b44c2a124a` |
| Cleveland Police | GB | stage (pilot) | single_weak_source → verified |  | `b07a2ac3-3eb4-4b42-8225-8b273b6f368d` |
| Croatian Firefighting Association | HR | stage (deployed) | single_weak_source → likely |  | `17b7f560-5abd-4cef-9ae8-5907583673ef` |
| Croatian Mountain Rescue Service | HR | person_role · Filip Biočić | single_weak_source → likely | researching | `e0c261f4-b1ed-40f0-9762-fa2618053b5a` |
| Customs Agency | BG | stage (deployed) | single_weak_source → likely |  | `21f74bbb-b09c-4cfc-9fc8-a2e53d48e300` |
| Defence Forces | IE | stage (procurement) | single_weak_source → likely |  | `a93c3f73-077b-46ea-8cbd-943dd895909b` |
| Devon & Cornwall Police | GB | stage (deployed) | single_weak_source → likely |  | `a224a5cb-b84d-46b4-bb8a-3c1c0a6eb373` |
| Directorate for Protection and Rescue | ME | stage (deployed) | likely → verified |  | `34d25a2c-587c-452b-9386-e2187582249d` |
| Directorate for Protection and Rescue | ME | stage (deployed) | single_weak_source → likely |  | `8f2e6a90-b39d-46ec-8cc5-4878cb798069` |
| Disaster and Emergency Management Presidency | TR | stage (deployed) | single_weak_source → likely |  | `2d551269-b06f-48c6-a33b-10b397de02b5` |
| Dublin City Council | IE | grant | single_weak_source → likely |  | `43e88b86-762a-4ef9-9aa5-61a484869e27` |
| Dublin City Council | IE | stage (pilot) | single_weak_source → likely |  | `3fdd2da1-ac4d-49de-9e51-9754cc993574` |
| Dublin City Council | IE | stage (deployed) | single_weak_source → likely |  | `5f33a8de-6c57-42f0-bd87-bdd2100fe67c` |
| Dublin City Council | IE | stage (intent) | single_weak_source → likely |  | `4576e903-2dc1-46c0-b106-ca3b14183b4e` |
| Dublin Fire Brigade | IE | dock_deployment · Unknown | single_weak_source → likely |  | `5429c973-11e4-46ac-a311-0de7548e35b1` |
| Dublin Fire Brigade | IE | dock_deployment · DJI | single_weak_source → likely |  | `968ffa45-d35b-49f1-8be1-ef47e64b07c6` |
| Dublin Fire Brigade | IE | stage (pilot) | likely → verified |  | `f47fbfa7-8b0c-4f8d-b141-e57cd2b628fb` |
| Ertzaintza (Basque police) | ES | stage (deployed) | single_weak_source → likely |  | `927145e9-ed2c-4b9f-86dc-28f8a0cca984` |
| Essen Fire Department (Berufsfeuerwehr) | DE | stage (deployed) | likely → verified |  | `409c2301-fdcf-4188-9b49-221e4fa03667` |
| Federal Agency for Technical Relief (THW) | DE | stage (deployed) | likely → verified |  | `17acee78-e33d-4f97-a6f3-589835071504` |
| Federal Civil Protection Administration | BA | stage (procurement) | single_weak_source → likely |  | `2c2364da-6aab-475a-8b59-e566a159137c` |
| Federal Civil Protection Administration | BA | stage (deployed) | single_weak_source → likely |  | `a2684a14-c25f-4cc6-95a5-63ddfe055468` |
| Federal Ministry of the Interior | AT | stage (pilot) | single_weak_source → likely |  | `2ca80a30-ccd9-4a91-90c2-9b32bd2a8723` |
| Federal Ministry of the Interior | AT | stage (deployed) | single_weak_source → likely |  | `b1ae0103-8bed-4073-a110-d5adf9e6064c` |
| Fire and Rescue Corps | SK | dock_deployment · DJI | single_weak_source → likely |  | `00935a64-7d6b-4fe9-b775-4932a1d951c7` |
| Fribourg Cantonal Police | CH | stage (deployed) | single_weak_source → likely |  | `156f8d37-8d88-43ee-8458-423aa95d7f84` |
| General Administration of Customs and Excise (AAD&A) | BE | stage (procurement) | single_weak_source → likely |  | `33f53234-0b31-462f-9bc3-6a89b2e220e5` |
| General Directorate Border Police | BG | stage (intent) | single_weak_source → likely |  | `e893c379-675c-4661-8982-c4a098faa2e1` |
| General Directorate Fire Safety and Civil Protection | BG | stage (intent) | single_weak_source → likely |  | `b9f51d10-3829-4765-8bb9-c4d737f13f5a` |
| General Inspectorate of Romanian Police | RO | stage (procurement) | single_weak_source → likely |  | `b3e65629-b7d4-4393-9606-08484472e4e8` |
| General Inspectorate of Romanian Police | RO | tender | single_weak_source → likely |  | `2de377ab-7679-4158-902a-9f85fb81cd74` |
| General Inspectorate of Romanian Police | RO | tender | single_weak_source → likely |  | `119d6f56-4ecd-4158-a98b-bb4944698ce8` |
| General Inspectorate of the Border Police | RO | stage (deployed) | single_weak_source → likely |  | `ecbb8a93-da58-4619-9e5c-c0dd6806bb27` |
| General Police Inspectorate | MD | stage (deployed) | single_weak_source → likely |  | `e1b35925-08e6-4743-87c7-58679a73b46d` |
| German Life Saving Association (DLRG) | DE | stage (deployed) | single_weak_source → likely |  | `e40336b8-61e0-4536-8511-39c03340daa6` |
| Getafe City Council | ES | stage (intent) | single_weak_source → likely |  | `1920c00f-fd9a-43b9-9e4e-e0b7abc5a0ee` |
| Graubünden Cantonal Police | CH | stage (deployed) | likely → verified |  | `f3c7001a-502b-439c-9f4c-25a4d56150d6` |
| Greater Manchester Police | GB | stage (deployed) | single_weak_source → likely |  | `811fb5d1-3420-41ff-bd06-e675f330d587` |
| Hampshire Constabulary | GB | person_role · Chris Stagg | single_weak_source → likely |  | `6cd3c7c2-be55-4544-a397-1cfcadaccd37` |
| Hampshire Constabulary | GB | person_role · Adrian Hall | single_weak_source → likely |  | `a5c6c382-7078-4762-bdce-de5f60e05bb7` |
| Hampshire Constabulary | GB | stage (pilot) | single_weak_source → verified |  | `761ee2f3-a436-4761-a80a-c8225ec9efa7` |
| Hampshire Constabulary | GB | stage (deployed) | single_weak_source → likely |  | `fa3c43e3-c95b-4892-a913-b38e7741bbe2` |
| Hampshire Constabulary | GB | stage (pilot) | single_weak_source → likely |  | `a51acd5d-7bbf-44ff-bb0d-f90978bb7e76` |
| Hellenic Fire Service | GR | stage (deployed) | single_weak_source → likely |  | `9939f06c-5d70-427d-8b28-0dd36c33265f` |
| İzmir Fire Department | TR | stage (deployed) | single_weak_source → likely |  | `d1b20b7f-e98c-4451-b8bc-3f465c0fffae` |
| Kent Police | GB | stage (deployed) | single_weak_source → likely |  | `98af1a18-3970-4003-acf6-0dc66a76c1b7` |
| Kent Police | GB | stage (deployed) | single_weak_source → likely |  | `414f5092-69ba-4a36-a663-90d516faa06c` |
| Kladno City Police | CZ | stage (deployed) | single_weak_source → likely |  | `fcf9f22f-6c04-4788-afab-ab8b2d7a4c3b` |
| Konya Provincial Police Directorate | TR | stage (deployed) | single_weak_source → likely |  | `fe062238-980b-4a99-9333-5c4dca8afd04` |
| Konya Provincial Police Directorate | TR | stage (procurement) | single_weak_source → likely |  | `0da2377f-1e17-49bc-9ec6-b4b5f0985be2` |
| Konya Provincial Police Directorate | TR | stage (deployed) | single_weak_source → verified |  | `29f83fb7-06f8-427b-b1d4-cfee1ce5d33f` |
| Kosovo Police | XK | stage (deployed) | single_weak_source → likely |  | `afa9511d-b31b-42cb-a1f2-68a89328f153` |
| Lipowa Municipality | PL | dock_deployment · DJI | likely → verified |  | `f293e8ad-869c-4cde-b2e0-5ba7201b3325` |
| Lipowa Municipality | PL | stage (procurement) | single_weak_source → likely |  | `a4db543b-2e00-4afa-bdb5-942896c3b92e` |
| Maritime and Coastguard Agency | GB | person_role · Richard Hackwell | single_weak_source → likely |  | `84efd30d-1a2c-4733-9168-a494b8efee03` |
| Maritime and Coastguard Agency | GB | stage (pilot) | single_weak_source → likely |  | `fb3f772a-caa5-4e5c-9326-9baf0f0f7cce` |
| Maritime and Coastguard Agency | GB | stage (intent) | likely → verified |  | `eb87fbca-e6d8-4556-ac9f-2478a5feb68f` |
| Metropolitan Police Service | GB | dock_deployment · DJI | likely → verified |  | `3e549dbb-e804-46e9-8a4e-46c36f92cd73` |
| Metropolitan Police Service | GB | dock_deployment · Unknown | likely → verified |  | `0c61f6cb-da29-4554-b154-70a50767df0f` |
| Metropolitan Police Service | GB | person_role · Mark Rowley | likely → verified |  | `080db00f-6f9c-41fd-b841-ae9bd676a0f0` |
| Metropolitan Police Service | GB | person_role · Laurence Taylor | single_weak_source → verified |  | `717a2b6d-30d6-45d9-9e7a-9c4094cea21e` |
| Metropolitan Police Service | GB | stage (pilot) | likely → verified |  | `75e205da-4b30-46ea-9014-7cd1ba7d94dd` |
| Metropolitan Police Service | GB | stage (deployed) | single_weak_source → likely |  | `4080bae9-109c-4e2a-a1f5-7373a6257894` |
| Metropolitan Police Service | GB | stage (intent) | single_weak_source → likely |  | `7d6f8958-1e4b-4276-984a-2270ee70130c` |
| Michelhausen Volunteer Fire Brigade | AT | stage (procurement) | single_weak_source → likely |  | `27fbb16b-e015-46e3-b77c-e4626216d618` |
| Ministry of Climate Crisis and Civil Protection | GR | stage (deployed) | single_weak_source → likely |  | `4d086b15-5c26-433b-a054-bfecb2d3cfca` |
| Ministry of Defence | NL | stage (procurement) | single_weak_source → likely |  | `859a041f-a110-427d-a2fd-fc67bd8325c3` |
| Ministry of Interior of Montenegro | ME | stage (deployed) | single_weak_source → likely |  | `99bf8134-4b43-4dac-8104-f586844c0230` |
| Ministry of Interior of Republika Srpska | BA | stage (intent) | single_weak_source → likely |  | `d840123f-8439-4507-9949-d43fa020181a` |
| Ministry of Interior of Serbia | RS | stage (deployed) | single_weak_source → likely |  | `458890be-d2ff-4fb8-a37b-93a7d7c090d7` |
| Ministry of Interior of Serbia | RS | stage (deployed) | single_weak_source → verified |  | `4d429097-8a3f-439e-bf19-4e28d6f7db5b` |
| Ministry of Interior of Zenica-Doboj Canton | BA | stage (deployed) | single_weak_source → likely |  | `53d87f8e-92ff-4d06-a15c-e20a88b08520` |
| Ministry of the Interior | SI | stage (procurement) | single_weak_source → likely |  | `5d5f046a-2839-48b3-88fd-60c8fd6bc398` |
| Monaco Public Security Department | MC | stage (deployed) | single_weak_source → likely |  | `5e1ee3a9-67b9-4a4e-bfe1-5d8b5014b2cb` |
| Monaco Public Security Department | MC | stage (deployed) | single_weak_source → likely |  | `e19d9f1f-6522-41ed-83be-357db8d01a5e` |
| Mossos d'Esquadra (Catalan police) | ES | person_role · Francesc Cassar | single_weak_source → likely |  | `76ab02e7-db6d-4785-b9ff-98182ef1acdd` |
| Mossos d'Esquadra (Catalan police) | ES | stage (deployed) | single_weak_source → likely |  | `af25481b-32d8-4241-8fca-db5cac74c760` |
| Mossos d'Esquadra (Catalan police) | ES | stage (expanded) | single_weak_source → likely |  | `ae1bd49a-dcdb-4151-b92c-83910be665e0` |
| Mossos d'Esquadra (Catalan police) | ES | stage (deployed) | single_weak_source → likely |  | `d6b49396-e247-462a-b639-f9c4ae115176` |
| München District | DE | stage (deployed) | single_weak_source → likely |  | `823bf559-065e-44c3-ab72-69005c4568ff` |
| München Fire Department (Berufsfeuerwehr) | DE | person_role · Christian Schnepf | single_weak_source → likely |  | `6ea2283d-e758-4a84-af25-e79831eb8362` |
| Municipality of Breda | NL | dock_deployment · DJI | single_weak_source → likely |  | `0e265088-2061-404d-96dc-c6dc2ff3f09e` |
| Municipality of Breda | NL | stage (pilot) | single_weak_source → likely |  | `bb70dc7e-1a1e-4e18-a4dd-6ca9f1ae6a0f` |
| National Police Air Service | GB | stage (pilot) | single_weak_source → likely |  | `9db01ee0-612a-4775-8ce6-ae3a5f3b4c55` |
| National Police Air Service | GB | stage (pilot) | likely → verified |  | `dd694c91-3ec5-4c08-909d-a131d755cacc` |
| National Police Air Service | GB | stage (pilot) | single_weak_source → likely |  | `0acebad6-90cf-47e0-b094-69242fe44b87` |
| National Police Chiefs' Council | GB | person_role · Taryn Evans | single_weak_source → likely |  | `e0f95895-09cc-410d-acb5-a1b1ca788b34` |
| National Police Chiefs' Council | GB | person_role · Taryn Evans | single_weak_source → likely |  | `9cdd534f-28e4-47ce-a3e2-a1455e57a401` |
| National Police Chiefs' Council | GB | stage (pilot) | single_weak_source → likely |  | `a351c463-4277-46f1-8ff9-6d2cc32810d8` |
| National Police Chiefs' Council | GB | stage (intent) | single_weak_source → likely |  | `6031b5cd-573e-4ac7-acc0-6e20fe2eff2d` |
| National Police Chiefs' Council | GB | tender | single_weak_source → likely |  | `78c8ed03-0737-4024-af53-5ba361ae9fa1` |
| National Police of Ukraine | UA | stage (pilot) | single_weak_source → likely |  | `9ff29624-ddf6-4827-b911-b2ad489e6bd9` |
| National Republican Guard | PT | dock_deployment · DJI | single_weak_source → likely |  | `f68e0000-3ccf-4755-a942-54fa3db29cf2` |
| National Republican Guard | PT | stage (deployed) | single_weak_source → likely |  | `64e878fb-87f8-4019-bb13-29d70497a7cc` |
| Netherlands Institute for Public Safety (NIPV) | NL | stage (pilot) | single_weak_source → likely |  | `98533fea-1a74-477c-99af-8dda1064951e` |
| Netherlands Police | NL | person_role · Remco Aagtjes | single_weak_source → likely |  | `d2d24b94-bc81-47db-a2ef-c4fb17e6e48c` |
| Netherlands Police | NL | stage (deployed) | single_weak_source → likely |  | `99a0d015-59a0-43cd-8ffd-4031061e1f5a` |
| Norfolk Constabulary | GB | stage (pilot) | single_weak_source → likely |  | `de694db6-e7e4-4375-a21d-d32f2a390476` |
| Norfolk Constabulary | GB | stage (pilot) | single_weak_source → likely |  | `7a1e9efa-200f-497c-92bc-9bb79293e46d` |
| Norfolk Constabulary | GB | stage (pilot) | single_weak_source → likely |  | `57f69677-7fac-41ef-9718-f7df40126d58` |
| North Yorkshire Police | GB | stage (deployed) | single_weak_source → likely |  | `4ea56067-2f56-42f2-a281-224d375fccba` |
| North Yorkshire Police | GB | stage (intent) | single_weak_source → likely |  | `eb671940-c173-4d01-9247-82c6d73305e3` |
| Norwegian Armed Forces | NO | stage (procurement) | likely → verified |  | `8a258a5d-37a7-4229-b327-33f8b0e10a6f` |
| Norwegian Police Service | NO | person_role · Jørgen Lunde Ronge | single_weak_source → likely | researching | `4eb3a7a0-6746-49f3-809e-99ad5779526b` |
| Norwegian Police Service | NO | person_role · Jørgen Lunde Ronge | single_weak_source → likely | researching | `7b266018-66c7-4b1b-bc74-9d9aa2ea2c40` |
| Norwegian Police Service | NO | stage (deployed) | single_weak_source → likely | researching | `e258aca1-3232-4da2-b959-1ec911197b6e` |
| Norwegian Police Service | NO | stage (procurement) | likely → verified | researching | `2c0ab902-fa59-44e8-91cc-de49d80358e3` |
| Norwegian Police Service | NO | stage (deployed) | single_weak_source → likely | researching | `53514fc7-68e9-4b4c-886a-305ccb816d1d` |
| Norwegian Police Service | NO | stage (procurement) | single_weak_source → verified | researching | `e613e013-8db3-4274-8fce-280410748b28` |
| Norwegian Police Service | NO | stage (intent) | likely → verified | researching | `9fb6c9bf-7555-41f9-af6b-515526e0b87f` |
| Norwegian Police Shared Services (PFT) | NO | stage (procurement) | single_weak_source → likely |  | `419bad23-e844-4c56-aa8b-e815cb52c710` |
| Øst Police District | NO | stage (pilot) | single_weak_source → likely |  | `f1b89302-2ef8-4fcc-a403-2c3710ba458d` |
| Police General Headquarters | PL | stage (deployed) | single_weak_source → likely |  | `768ae470-927d-4d48-b7ad-fc863109281a` |
| Police General Headquarters | PL | stage (deployed) | single_weak_source → likely |  | `10754e7d-22b8-419e-959c-f1abc9e7f0ac` |
| Police General Headquarters | PL | stage (procurement) | single_weak_source → likely |  | `8279944f-804d-45a8-81b7-1ec368161168` |
| Police General Headquarters | PL | stage (procurement) | single_weak_source → likely |  | `ed036054-51a1-44c5-8ef9-cc2e9282d71d` |
| Police Region Syd | SE | person_role · Johan Dahlén | single_weak_source → likely |  | `429b1b21-ab62-423d-ac94-210fb5ac1c99` |
| Police Scotland | GB | stage (pilot) | single_weak_source → likely |  | `edc3e4b0-e809-488c-8e16-6e22a92f425d` |
| Police Scotland | GB | stage (deployed) | single_weak_source → verified |  | `d7796785-6cb4-4214-9552-4b024e745b77` |
| Police zone Bredene/De Haan (5450) | BE | person_role · Didier Duwyn | single_weak_source → likely |  | `2d614c90-faa5-4bd3-bcc1-e40aae2adaad` |
| Police zone Brussel HOOFDSTAD Elsene (5339) | BE | person_role · Peter Vanisterbeek | single_weak_source → likely |  | `199b0a92-e6f7-4d89-983a-dd348530d9af` |
| Police zone Deinze-Zulte-Lievegem (5911) | BE | person_role · Renaat Vandeskelde | single_weak_source → likely |  | `56a93342-8656-46fa-ba6c-3957c793e65a` |
| Police zone Westkust (5461) | BE | dock_deployment · DJI | single_weak_source → verified (held: set by hand verified) |  | `b49b20dd-fbe9-4bef-89af-e9c541ff1024` |
| Port Authority of Barcelona | ES | person_role · Bernat Baró | single_weak_source → likely | handed_to_sales | `d39dc73e-8331-493f-920a-31e31e927cc9` |
| Port Authority of Barcelona | ES | person_role · Sergi Ruiz | single_weak_source → likely | handed_to_sales | `ebed86c8-2537-4dbf-84e8-7fa9d5c75113` |
| Port Authority of Barcelona | ES | stage (deployed) | single_weak_source → likely | handed_to_sales | `88380aa7-9191-4a2f-ba6d-7af9224598a2` |
| Port Authority of Barcelona | ES | stage (deployed) | likely → verified | handed_to_sales | `1ab1d4b0-cade-45ea-9939-8bea7529de95` |
| Port Authority of Barcelona | ES | stage (pilot) | single_weak_source → likely | handed_to_sales | `df3827b7-4d70-4fad-a076-fd7d607640ee` |
| Prehospital Services North Denmark Region | DK | person_role · Martin Rostgaard-Knudsen | single_weak_source → likely |  | `c7fc7c93-0cf0-42c4-98df-ecabeb64c7b4` |
| Prehospital Services North Denmark Region | DK | stage (ended) | single_weak_source → likely |  | `eb30f058-5819-4292-90d9-5f456e51d5a6` |
| Province of Noord-Holland | NL | dock_deployment · DJI | single_weak_source → likely |  | `916b0c94-9a29-4455-ae55-420efad951fc` |
| Riga City Municipality | LV | stage (pilot) | single_weak_source → likely |  | `02fac440-cbcf-4cdf-97e8-d364a1f6605b` |
| Sant Antoni de Portmany Town Council | ES | dock_deployment · DJI | single_weak_source → likely |  | `36be4e41-5fd1-4491-a2c7-58529ebed36c` |
| Sant Josep de sa Talaia Town Council | ES | dock_deployment · DJI | likely → verified |  | `6199e00b-febc-491c-a58b-8db615950d5a` |
| Sant Josep de sa Talaia Town Council | ES | grant | single_weak_source → likely |  | `1dad250f-ef4f-4e30-bc93-f1449c83b8ec` |
| Sant Josep de sa Talaia Town Council | ES | stage (deployed) | single_weak_source → likely |  | `7d2029a1-4047-49ad-b29d-463959ec59ca` |
| Sant Josep de sa Talaia Town Council | ES | stage (intent) | single_weak_source → verified |  | `629f3678-6c4a-4619-b2d3-049faaa69bec` |
| Sant Josep de sa Talaia Town Council | ES | stage (deployed) | single_weak_source → likely |  | `e024b3bc-4785-42b7-910b-a398b6de0554` |
| Sector for Emergency Management | RS | stage (deployed) | single_weak_source → verified |  | `ad6dd472-6b2b-43b6-8cc4-69235016f0db` |
| Slovenian Police | SI | stage (deployed) | single_weak_source → likely |  | `604c977a-4fd5-4894-8b03-a1922d0215dc` |
| St. Gallen Cantonal Police | CH | stage (deployed) | likely → verified |  | `f259adf6-19a5-4b5f-aa6d-5ccb1dd3cd6f` |
| State Border Guard Service of Ukraine | UA | stage (deployed) | single_weak_source → likely |  | `c8fc0072-a874-47fb-9e4c-87e3faaa6cdb` |
| State Fire Service Headquarters | PL | stage (deployed) | single_weak_source → likely |  | `6869406d-ad55-431a-b11b-51658abd7a34` |
| State Police | AL | stage (deployed) | single_weak_source → likely |  | `5265c8b8-9e87-4f02-aa97-6558bae7fce5` |
| Storgöteborg Rescue Service | SE | stage (intent) | single_weak_source → likely |  | `eb1e5f5e-2a84-4587-9807-72b428ea8495` |
| Suceava Local Police | RO | stage (intent) | single_weak_source → likely |  | `abc1d638-2e36-4fae-902d-3a220ced491b` |
| Swedish Police Authority | SE | person_role · Rickard Henningsson | single_weak_source → likely |  | `ebc5d653-0f81-483d-a36c-08da77696979` |
| Swedish Police Authority | SE | stage (intent) | single_weak_source → likely |  | `ca7e47c2-5ec6-4048-bc38-08ad72f1501a` |
| Swedish Police Authority | SE | stage (deployed) | single_weak_source → likely |  | `23b9315b-d718-4e33-b1cc-359325f0a4e3` |
| Swedish Police Authority | SE | stage (procurement) | single_weak_source → likely |  | `eb6c32b1-8d22-48db-aed4-993efccdff97` |
| Swedish Police Authority | SE | stage (deployed) | single_weak_source → likely |  | `d0396f61-1e13-48fb-9301-d50060bb7c47` |
| Swedish Police Authority | SE | stage (deployed) | single_weak_source → likely |  | `54ba39a1-6009-45a2-a7c7-9b03e6fadf2c` |
| Swedish Sea Rescue Society | SE | stage (intent) | likely → verified |  | `2f168ffa-c309-4ea3-b8e3-2db041cb928a` |
| Thames Valley Police | GB | person_role · Adrian Hall | single_weak_source → likely |  | `ecc16e61-877d-4b36-90b3-a4fcbcbe57a2` |
| Thames Valley Police | GB | person_role · Chris Stagg | single_weak_source → likely |  | `ce61e33f-f49f-4308-9233-c4ef50ed6276` |
| Thames Valley Police | GB | stage (pilot) | single_weak_source → verified |  | `2d2a6e2a-52cc-4257-9ab8-3e06bb032f6c` |
| Thames Valley Police | GB | stage (pilot) | single_weak_source → likely |  | `d92953b8-89f7-41b1-bb25-aa2338dac1ca` |
| Västra Götaland Region | SE | stage (intent) | single_weak_source → likely |  | `499ab21d-1e90-4726-bc34-a381c0a0c4d3` |
| Vienna Professional Fire Brigade | AT | stage (pilot) | single_weak_source → likely |  | `0fc0a181-96d4-464f-8f02-7a600f824792` |
| Vienna Red Cross | AT | stage (intent) | single_weak_source → likely |  | `96086c04-393d-4226-abd6-e09fb99bb0c6` |
| Vienna Regional Police Directorate | AT | stage (deployed) | single_weak_source → likely |  | `a1d77a4e-d605-406f-9c64-3b696fd986c2` |
| Vienna Regional Police Directorate | AT | stage (pilot) | single_weak_source → likely |  | `673dd5f9-afdd-4160-afa0-776077d5e3fc` |
| Vienna Regional Police Directorate | AT | stage (deployed) | single_weak_source → likely |  | `29d3f86b-cc2f-4468-b1b0-9103ec8bd266` |
| Vienna Regional Police Directorate | AT | stage (pilot) | single_weak_source → likely |  | `c9f08a3d-6335-49fa-8f9a-aa8351b9d5f6` |
| West Midlands Police | GB | person_role · Matt Welsted | single_weak_source → likely |  | `316c3f11-c601-4521-8a15-c7056970cbe1` |
| West Midlands Police | GB | stage (intent) | single_weak_source → likely |  | `15118fb8-afd6-458a-94a5-4b16e7ec4cd3` |
| West Midlands Police | GB | stage (intent) | single_weak_source → verified |  | `32697ec3-479a-4325-92d4-c9e0ec9230ea` |
| West Midlands Police | GB | stage (expanded) | likely → verified |  | `0710ea4c-6f53-4496-ae72-c94b542aa1b9` |
| Wiesbaden Fire Department (Berufsfeuerwehr) | DE | stage (deployed) | single_weak_source → likely |  | `f389be27-b629-4985-9714-88e9807a79a9` |
| Zurich Cantonal Police | CH | stage (deployed) | single_weak_source → likely |  | `c9cf74d7-263b-4d08-bdd5-e94a935be5cd` |
