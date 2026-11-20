# Turkey: events and our accounts (18 Nov 2026)

Method: `docs/research/method/events-research.md`. Roster: `docs/research/logs/events-2026-11-18/tr-roster.json` (334 accounts, 0 current people at the start: 82 AFAD il müdürlükleri, 82 il emniyet müdürlükleri, 81 valilikler, 81 municipalities, plus AFAD, EGM, Jandarma, Sahil Güvenlik, Orman Genel Müdürlüğü, Göç İdaresi, DHMİ, the prison directorate and the Ankara and İzmir fire departments). One pass on 18 Nov 2026 through the app's own actions as the delegated approver; feed `research:tr:events`, pages saved with AUTO_READ=0. All files are in `docs/research/logs/events-2026-11-18/`: loader data `tr-events.json`; picks `tr-picks-1..5.tsv` with `tr-save-1..5.txt`; searches `tr-search-1..5.txt`; dry run and write in `tr-load.txt` (also `tr-load-dry.txt`, `tr-load-write.txt`).

**Totals loaded:** 8 event editions in 6 series; 50 people (all new contacts, created from the event pages); 61 appearances (11 speaker, 31 panellist, 12 attendee, 7 organiser); 24 account presences (20 delegation, 4 organiser); **32 of our accounts present** at one or more events (50 people at 20 accounts, plus 12 accounts present only as delegation or organiser).

Nothing was skipped in the dry run or the write, and no event would have joined an existing series. After the write the saved series names were read back from the database: all 8 editions sit under series whose names equal the loader file's event names.

Turkish fire departments belong to the municipality (Büyükşehir Belediyesi İtfaiye Dairesi Başkanlığı). Except for Ankara and İzmir, which have their own fire department accounts, fire chiefs are filed under the municipality account. The organiser programmes (ISAF, NADMEX) print every speaker with agency and title, so most rows come from them. The İçişleri sites (icisleri.gov.tr, afad.gov.tr, jandarma.gov.tr, sg.gov.tr, egm.gov.tr and the valilik sites) answer with their cookie notice only, so the Jandarma, police and coast guard stands at IDEF and SAHA could not be loaded (see Manual sources).

## Events

| Series | Organiser | Cadence, usual month | City | Audience | Editions loaded | Pages |
| --- | --- | --- | --- | --- | --- | --- |
| ISAF International (security, fire, smart buildings and OHS fair, with the Yangın Konferansı) | Marmara Fuarcılık | Yearly, October | İstanbul (İstanbul Fuar Merkezi) | Fire chiefs of the metropolitan municipalities, AFAD, forestry, private security, EGM private security board | 2026 (7 to 10 Oct); 2025 (8 to 11 Oct) seen, programme no longer online | `6bbc6649`, `902213e6`, `681d60c1`, `9c098055`, `5254d89a`; 2025: `3e13685e`, `8ce96acc`, `16e6c37d` |
| NADMEX Afet Yönetimi Fuarı ve Zirvesi | TG Expo and Sektörel Fuarcılık with Yıldız Teknik Üniversitesi; supported by AFAD, İstanbul Valiliği, İBB and İstanbul İtfaiyesi | Yearly, October (2024) or December (2025, 2026) | İstanbul (İstanbul Fuar Merkezi, Hall 9) | AFAD, fire services, municipalities, NGOs | 2024 (2 to 4 Oct), 2025 (4 to 6 Dec); 2026 announced for 2 to 4 Dec | `b5bbabc9`, `7999e71d`, `a8ca9053`, `ffe6eda2`, `ce75b1b1`, `d7b93ef2`, `362048fb`, `e1101aba` |
| Uluslararası Katılımlı Yangın Sempozyumu ve Sergisi | İzmir Büyükşehir Belediyesi İtfaiye Dairesi Başkanlığı with the TMMOB chambers | Yearly, September or October | İzmir (MMO Tepekule) | Fire services, engineers; 2,347 participants in 2026 | 2024 (3 to 4 Oct, 5th), 2026 (17 to 18 Sept, 6th) | `5e539135`, `3ef8d038`, `4104f39b`, `c1deab2f`, `3ab6c494`, `9113e686`; 2021 edition `0e4ef59b` |
| İHA Destekli Arama-Kurtarma Yarışması (AFAD drone search and rescue contest) | AFAD | Yearly (second edition in 2026 per AFAD's own posts) | Samsun (19 Mayıs ilçesi) | 246 AFAD search and rescue staff from 81 provinces, about 400 participants | 2026 (August) | `761375b3`, `ff4003d6`, `eb3c1b15` |
| Ulusal Afet Yönetimi ve Güvenlik Sempozyumu | Polis Akademisi (Adli Bilimler Enstitüsü) | One-off | Ankara | Police academy, EGM department heads | 2025 (9 Oct) | `2b731a0d`, `934de8b7` |
| Türkiye İtfaiye Eğitim Akademisi Kuruluş ve Gelecek Vizyonu Çalıştayı | Kocaeli Büyükşehir Belediyesi (host), with TİBDER | One-off | Kocaeli (Darıca) | Fire chiefs of the metropolitan municipalities, AFAD | 2026 (July) | `e5cd0e91`, `48752f5e` |

Events found and saved but with no account of ours named on a saved page: IDEF 2025 (22 to 27 July, İstanbul; the Jandarma, Emniyet and Sahil Güvenlik stand news is on icisleri.gov.tr and Instagram only), SAHA EXPO 2024 and SAHA 2026 (Jandarma stand, cookie-only pages `1ef6fb0c`, `a89bad42`), İGEF 2025 and 2026 (Ankara, ATO Congresium; visitor profile names EGM, Jandarma, Sahil Güvenlik and AFAD in general terms only, `289d7833`, `411e3c9c`), 1. Uluslararası Acil Yardım ve Afet Yönetimi Kongresi 2026 (`4c71dac5`), 3. Uluslararası Afet Yönetimi Kongresi 2022 (outside the window, `6ee69e94`), Polis Akademisi 8. Uluslararası Güvenlik Sempozyumu (police academy staff only, `5511da4c`), TBB afet birimleri çalıştayı 2025 (`52e0b438`), INTPOLSEC congresses (`2590d696`, `0c02e3e7`), Interschutz 2026 Turkish exhibitors (companies only, `245432b4`, `f5ed20d3`, `cfe6249e`), Milipol 2025 (Turkish companies only, `dcc7e77a`).

## Our accounts at events

| Account | Person | Title (page's words) | Event edition | Role | Page |
| --- | --- | --- | --- | --- | --- |
| Gaziantep Metropolitan Municipality | Cafer Yılmaz | Gaziantep İtfaiye Daire Başkanlığı, İtfaiye Dairesi Başkanı | ISAF International 2026 | panellist (moderator) | `6bbc6649` |
| Gaziantep Metropolitan Municipality | (account) | | ISAF International 2026 | delegation (fire chief confirmed) | `9c098055` |
| Balıkesir Metropolitan Municipality | Nazım Ergelen | Balıkesir İtfaiye Daire Başkanlığı, İtfaiye Dairesi Başkanı | ISAF International 2026; NADMEX 2025 | panellist (ISAF); panellist, moderator (NADMEX) | `6bbc6649`, `a8ca9053` |
| Balıkesir Metropolitan Municipality | (account) | | ISAF 2026; NADMEX 2025 (about 100 fire staff) | delegation | `9c098055`, `d7b93ef2` |
| Ankara Metropolitan Municipality Fire Department | Gökhan Karakaya | Ankara İtfaiye Daire Başkanlığı, Eğitim Şube Müdürü | ISAF International 2026 | panellist | `6bbc6649` |
| General Directorate of Forestry | İkram Çelik | İstanbul Orman Bölge Müdürlüğü, Orman Yangınlarıyla Mücadele Şube Müdürü | ISAF 2026; NADMEX 2024; NADMEX 2025 | panellist (moderator at ISAF 2026 and NADMEX 2024) | `681d60c1`, `6bbc6649`, `b5bbabc9`, `a8ca9053` |
| İstanbul Metropolitan Municipality | Muhammet Büyükyıldız | İstanbul Büyükşehir Belediyesi, İSG Müdürlüğü, Acil Durum Şefi | ISAF International 2026 | panellist | `6bbc6649` |
| İstanbul Metropolitan Municipality | Özkan Kaan Karadağ | İstanbul Büyükşehir Belediyesi, İSG Şube Müdürü | ISAF International 2026 | panellist (moderator) | `6bbc6649` |
| İstanbul Metropolitan Municipality | Fatih Bilgin | İstanbul İtfaiyesi, Kurumsal İletişim ve Gelişim Amiri | NADMEX 2024; NADMEX 2025 | panellist (moderator) | `b5bbabc9`, `a8ca9053` |
| İstanbul Metropolitan Municipality | Selçuk Tütüncü | İBB Afet İşleri Daire Başkanı | NADMEX 2024 | panellist | `b5bbabc9` |
| İstanbul Metropolitan Municipality | Ali Kurt | İBB Şehircilik Grubu Başkanı | NADMEX 2024 | panellist | `b5bbabc9` |
| Denizli Metropolitan Municipality | Murat Başlı | Denizli İtfaiye Daire Başkanlığı, İtfaiye Dairesi Başkanı | ISAF International 2026 | panellist | `6bbc6649` |
| Denizli Metropolitan Municipality | Ramazan Aktepe | Denizli İtfaiyesi, İtfaiye Eri | NADMEX 2025 | panellist | `a8ca9053` |
| Denizli Metropolitan Municipality | (account) | | ISAF International 2026 | delegation | `9c098055` |
| General Directorate of Security (Turkish National Police) | Sinan Pektaş | Emniyet Genel Müdürlüğü, Özel Güvenlik Denetleme Başkanlığı | ISAF International 2026 | speaker | `6bbc6649` |
| General Directorate of Security (Turkish National Police) | Ünsal Hayal | Özel Harekat Başkanı 1. Sınıf Emniyet Müdürü | Ulusal Afet Yönetimi ve Güvenlik Sempozyumu 2025 | attendee | `2b731a0d` |
| General Directorate of Security (Turkish National Police) | İsmail Hakkı Günay | Tanık Koruma Dairesi Başkanı 1. Sınıf Emniyet Müdürü | Ulusal Afet Yönetimi ve Güvenlik Sempozyumu 2025 | attendee | `2b731a0d` |
| Disaster and Emergency Management Presidency | Ali Hamza Pehlivan | AFAD Başkanı | İHA Destekli Arama-Kurtarma Yarışması 2026 | speaker (award ceremony) | `761375b3` |
| Disaster and Emergency Management Presidency | Abdulkadir Tezcan | AFAD Afet Risklerini Azaltma ve Önlem Dairesi Başkanı | NADMEX 2024; NADMEX 2025 | panellist (moderator) | `b5bbabc9`, `a8ca9053` |
| Disaster and Emergency Management Presidency | Gökhan Yılmaz | AFAD Marmara Afet Risklerini Azaltma Dairesi Başkanı | NADMEX 2024; NADMEX 2025 | panellist (moderator in 2025) | `b5bbabc9`, `a8ca9053` |
| Disaster and Emergency Management Presidency | Recep Şalcı | AFAD Eğitim ve Farkındalık Daire Başkanı | NADMEX 2025; İtfaiye Eğitim Akademisi Çalıştayı 2026 | panellist (moderator); attendee | `a8ca9053`, `e5cd0e91` |
| Disaster and Emergency Management Presidency | Suat Şaşmaz | AFAD Barınma ve Yapım İşleri Şube Müdürü | NADMEX 2025 | panellist | `a8ca9053` |
| Disaster and Emergency Management Presidency | Ahmet Nehar Poçan | AFAD Barınma ve Yapım İşleri Genel Müdürü | NADMEX 2024 | speaker (opening and panel) | `b5bbabc9` |
| Disaster and Emergency Management Presidency | Orhan Tatar | AFAD Deprem ve Risk Azaltma Genel Müdürü | NADMEX 2024 | speaker (opening and panel) | `b5bbabc9` |
| Disaster and Emergency Management Presidency | Hüseyin Ceven | AFAD Gönüllülük ve Sivil Toplumla İlişkiler Daire Başkanı | NADMEX 2024 | panellist | `b5bbabc9` |
| Disaster and Emergency Management Presidency | Elif Bağ | AFAD Yer Seçimi Daire Başkanı | NADMEX 2024 | panellist | `b5bbabc9` |
| Disaster and Emergency Management Presidency | (account) | | İHA Destekli Arama-Kurtarma Yarışması 2026 | organiser | `761375b3` |
| İstanbul Provincial Disaster and Emergency Directorate | Haluk Özener | İstanbul AFAD İl Müdürü | NADMEX 2025 | speaker (keynote) | `a8ca9053` |
| İstanbul Provincial Disaster and Emergency Directorate | Özgür Özaltun | AFAD İstanbul, İl Haberleşme Sorumlusu | NADMEX 2025 | panellist | `a8ca9053` |
| Eskişehir Provincial Disaster and Emergency Directorate | Başak Bircan Taşdemir | AFAD Eskişehir İl Müdürlüğü Mimarı | NADMEX 2024 | panellist | `b5bbabc9` |
| Samsun Provincial Disaster and Emergency Directorate | Ahmet Matur | Samsun AFAD İl Müdürü | İHA Destekli Arama-Kurtarma Yarışması 2026 | attendee (presented the awards) | `761375b3` |
| Samsun, Kırıkkale and Çankırı Provincial Disaster and Emergency Directorates | (accounts) | | İHA Destekli Arama-Kurtarma Yarışması 2026 | delegation (first, second and third place teams) | `761375b3` |
| Kocaeli Provincial Disaster and Emergency Directorate | Mehmet Emin Koçan | Kocaeli AFAD İl Müdürü | İtfaiye Eğitim Akademisi Çalıştayı 2026 | attendee | `e5cd0e91` |
| İstanbul Governorship | Mehmet Sülün | İstanbul Vali Yardımcısı | NADMEX 2024 | speaker (opening) | `b5bbabc9` |
| İstanbul Governorship | Yalçın Kaya | İstanbul Valiliği, İstanbul Proje Koordinasyon Birimi (İPKB) Direktörü | NADMEX 2024; NADMEX 2025 | panellist | `b5bbabc9`, `a8ca9053` |
| İstanbul Governorship | Okan Leblebiciler | İstanbul Vali Yardımcısı | NADMEX 2025 | attendee (opening ceremony) | `ce75b1b1` |
| Samsun Governorship | Orhan Tavlı | Samsun Valisi | İHA Destekli Arama-Kurtarma Yarışması 2026 | speaker | `761375b3` |
| Samsun Metropolitan Municipality | Halit Doğan | Büyükşehir Belediye Başkanı | İHA Destekli Arama-Kurtarma Yarışması 2026 | attendee (presented the awards) | `761375b3` |
| Samsun Metropolitan Municipality | (account) | | ISAF International 2026 | delegation | `9c098055` |
| Konya Metropolitan Municipality | Cevdet İşbitirici | Konya Büyükşehir Belediyesi İtfaiye Daire Başkanı | NADMEX 2024 | panellist | `b5bbabc9` |
| Konya Metropolitan Municipality | (account) | | ISAF International 2026 | delegation | `9c098055` |
| Trabzon Metropolitan Municipality | Mehmet Olcay Bal | Trabzon Büyükşehir Belediyesi İtfaiye Daire Başkanı (2024); TİBDER Genel Başkanı (2026) | NADMEX 2024; ISAF 2026; İtfaiye Eğitim Akademisi Çalıştayı 2026 | panellist; panellist; attendee | `b5bbabc9`, `6bbc6649`, `e5cd0e91` |
| Trabzon Metropolitan Municipality | (account) | | ISAF International 2026 | delegation | `9c098055` |
| İzmir Fire Department | Ahmet Karaman | İzmir Büyükşehir Belediyesi İtfaiye Dairesi Başkanı | Yangın Sempozyumu 2026 | panellist (moderator, closing session) and organiser | `4104f39b`, `3ab6c494` |
| İzmir Fire Department | Ömer Selçuk, Ahmet Artık, Cengiz Çağlar, Cihan Varoğlu, Mustafa Yatım, Pelin Ekinci | İBB İtfaiye Dairesi Başkanlığı | Yangın Sempozyumu 2026 | organiser (Sempozyum Yürütme Kurulu) | `c1deab2f` |
| İzmir Fire Department | Yaşar Korkmaz | İzmir Büyükşehir Belediyesi İtfaiye Dairesi Başkan Vekili | Yangın Sempozyumu 2024 | attendee (opening) | `5e539135` |
| İzmir Fire Department | Serkan Korkmaz | İzmir Büyükşehir Belediyesi İtfaiye Dairesi Başkanlığı Eğitim Şube Müdürü | Yangın Sempozyumu 2024 | speaker | `5e539135` |
| İzmir Fire Department | (account) | | Yangın Sempozyumu 2024 and 2026 | organiser | `5e539135`, `4104f39b` |
| İzmir Metropolitan Municipality | Cemil Tugay | İzmir Büyükşehir Belediye Başkanı | Yangın Sempozyumu 2026 | speaker (opening) | `4104f39b` |
| İzmir Metropolitan Municipality | Altan İnanç | İzmir Büyükşehir Belediyesi Meclis Başkan Vekili | Yangın Sempozyumu 2024 | speaker (opening) | `5e539135` |
| İzmir Metropolitan Municipality | Şükran Nurlu | İzmir Büyükşehir Belediyesi Genel Sekreter Yardımcısı | Yangın Sempozyumu 2024 | attendee | `5e539135` |
| Kocaeli Metropolitan Municipality | Hayri Baraçlı | Kocaeli Büyükşehir Belediyesi Genel Sekreteri | İtfaiye Eğitim Akademisi Çalıştayı 2026 | speaker (opening) | `e5cd0e91` |
| Kocaeli Metropolitan Municipality | Ebubekir Ardıç | Genel Sekreter Yardımcısı | İtfaiye Eğitim Akademisi Çalıştayı 2026 | attendee | `e5cd0e91` |
| Kocaeli Metropolitan Municipality | Ömer İslamoğlu | Kocaeli Büyükşehir Belediyesi İtfaiye Dairesi Başkanı | İtfaiye Eğitim Akademisi Çalıştayı 2026 | attendee | `e5cd0e91` |
| Kocaeli Metropolitan Municipality | (account) | | İtfaiye Eğitim Akademisi Çalıştayı 2026 | organiser (host) | `e5cd0e91` |
| Adana, Bursa, Eskişehir, Kayseri, Manisa, Ordu, Sakarya, Tekirdağ Metropolitan Municipalities; Bolu and Sinop Municipalities | (accounts) | | ISAF International 2026 | delegation (fire chief on the organiser's confirmed list of 14 July 2026) | `9c098055` |

Top events by our accounts present: ISAF International 2026 (20 accounts: 16 municipalities with confirmed fire chiefs, plus Ankara Fire Department, İBB, Orman Genel Müdürlüğü and EGM as speakers), NADMEX 2024 (7), NADMEX 2025 (7), İHA Destekli Arama-Kurtarma Yarışması 2026 (6), İtfaiye Eğitim Akademisi Çalıştayı 2026 (4).

Notes:
- The ISAF delegation rows rest on the organiser's list "Gelmesi Kesinleşen İtfaiye Başkanları (14 Temmuz 2026 tarihi itibarı ile)", which names cities, not people. It is a confirmed-attendance list published before the fair, not a recap.
- ISAF 2026 lists a moderator "Fatih Bilgin - International Surface Protection, CEO". NADMEX lists "Fatih Bilgin, İstanbul İtfaiyesi, Kurumsal İletişim ve Gelişim Amiri". The two pages do not show they are the same person, so only the NADMEX appearances are loaded, under İBB.
- Mehmet Olcay Bal was Trabzon fire chief on the 2024 NADMEX page and is TİBDER Genel Başkanı on the 2026 pages. The Trabzon job is loaded unverified (2024 page); check whether he still works for Trabzon.
- NADMEX 2025 lists AFAD, İstanbul Valiliği, İBB and İstanbul İtfaiyesi among supporting institutions (`ffe6eda2`). Not loaded as presences.

## Not found

- **Accounts searched, no event found:** the 82 il emniyet müdürlükleri (İstanbul İl Emniyet Müdürü Selami Yıldız at IDEF 2025 is on Instagram only), 76 of the 82 AFAD il müdürlükleri, 79 of the 81 valilikler, 62 of the 81 municipalities, Jandarma Genel Komutanlığı, Sahil Güvenlik Komutanlığı (both have stands at IDEF and SAHA, but the pages that say so are cookie-only), Göç İdaresi Başkanlığı, DHMİ, Ceza ve Tevkifevleri Genel Müdürlüğü.
- **Events checked with no account of ours named:** IDEF 2025, SAHA EXPO 2024, SAHA 2026, İGEF 2025 and 2026, Teknofest drone contests (students and companies), Polis Akademisi international security symposia, INTPOLSEC congresses, TBB afet çalıştayı 2025, 1. Uluslararası Acil Yardım ve Afet Yönetimi Kongresi 2026, Drone Show Türkiye (only light-show companies; no conference by that name), Marmara Belediyeler Birliği afet events (training pages only).
- **Events abroad:** no Turkish person or agency appears in `docs/research/eu/events.md` or the other countries' events files. Interschutz 2026 and Milipol 2025 pages list Turkish companies only. Milestone's partner file names its Middle East, Turkey and Africa director at Intersec, not a Turkish event; no Milestone Türkiye event was found.

## Competitors exhibiting

- ISAF 2026 sessions by Hikvision and Hikmicro, Uniview, Ajax and others are security vendors, not dock makers. Ser Elektronik ran a "Drone Teknolojileri Simülasyonu" on 10 Oct 2026 (`6bbc6649`). Note only.
- Domestic drone makers (Baykar, STM, Boğaziçi Savunma's İLTER counter-drone) show at IDEF and Teknofest; no Skydio, BRINC, Flock or DJI dealer stand was found on a saved page.

## Manual sources

Added to `docs/research/tr/manual-sources.md` (rows 16 to 24): the icisleri.gov.tr, jandarma.gov.tr, sg.gov.tr and afad.gov.tr event pages (cookie notice only or certificate error), kirsehir.gov.tr, the JSGA unmanned vessels panel, Instagram, Facebook and X posts on IDEF, SAHA, ISAF and NADMEX 2026, the LinkedIn post with the ISAF 2025 speaker list, and the INTPOLSEC PDF programmes.

## Searches run

Firecrawl `web-search.mts`: 54 queries in 5 batches (`tr-search-1..5.txt`), 46 in Turkish and 8 in English. WebSearch: none. Pages saved: 61 new, 1 already known, 2 failed (both afad.gov.tr, certificate error).
