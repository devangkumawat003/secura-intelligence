# Turkey: leads-first pass (7 Nov 2026)

Fast pass on the Phase 0 map (`country-map.md`). Public-safety bodies only (police, jandarma, AFAD, coast guard, fire); no combat drones. Page ids are the first 8 characters (`./scripts/research/sweep.sh show tr <full id>`). Feeds `tr-leads`, `tr-leads-web`. Import batch `21f0f483` (10 rows; Ordu added as New with a reason, the import saw it ~ İzmir Metropolitan Municipality, 0.686). Seed file `scripts/seed/universe/eu/tr-leads.json`.

9 facts accepted by the delegated approver; people rows and uncertain rows wait.

## Ranked accounts

| # | Account (native name) | Dock or drone evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Konya İl Emniyet Müdürlüğü (parent Emniyet Genel Müdürlüğü) | GÖKMEN: "6 adet GÖKMEN adı verilen dronlar" that fly "otonom olarak operatörlerin müdahalesine gerek kalmadan" (DHA `c0135751`); "15 Mayıs 2026 tarihinde aktif olarak hizmet vermeye başladı" and "14 Nisan 2026 tarihinde ihalesi tamamlanarak" (Habertürk `1f903e9d`); Türkgün `06d79d60`, Pusula `3a89e2c0`. No page says dock, istasyon or a maker | **Deployed** accepted from three news origins (Strong): should read Confirmed. Procurement (14 Apr 2026) accepted. No dock claim (no dock word) | Find the maker: ask Konya İl Emniyet or the DJI Enterprise dealers (Termal Drone, Bisavunma, ATAY, Dronmarket). A web search for GÖKMEN with "DJI Dock 3" found only dealer product pages. Champion: Engin Keskin, "İl Emniyet Müdür Yardımcısı" (people row, owner) |
| 2 | İzmir İtfaiyesi Dairesi Başkanlığı (parent İzmir Büyükşehir Belediyesi) | Own page: "insansız hava aracını (DJI Matrice 4T) hizmete" `924e1e83`; DHA copy `e6cdd04f` | Deployed accepted (own page). Matrice 4T row left (plain drone) | Fire services are civil buyers; pitch a dock. People row: Haldun Engin, Şube Müdürü (owner) |
| 3 | İzmir Büyükşehir Belediyesi | "ENDÜSTRİYEL DRONE ALIMI", bids 11.11.2026, and "İNSANSIZ HAVA ARACI VE EKİPMANLARI ALIMI", bids 13.11.2026 (ilan.gov.tr `f69e9c72`, `db9d23c0`); domestic bidders only | Two procurement facts accepted (Primary) | Farming and environment departments, not public safety; watch the award |
| 4 | Afet ve Acil Durum Yönetimi Başkanlığı (AFAD) | "166 arama-kurtarma dronu, 20 kablolu aydınlatma dronu ... 3 İHA ve 2 yük dronu", 191 in all (aeronews24 `d7baddb4`) | Deployed accepted (Strong). Counts left (offered as dock counts) | Makes not on a page; AFAD drones are outside SHT-İHA |
| 5 | Sahil Güvenlik Komutanlığı | "1 Sahil Güvenlik İnsansız Hava Aracı (TCSG-571)" in a SAR case (TBMM answer `2e0b121a`) | Deployed accepted (Primary) | Domestic-first buyer |
| 6 | Emniyet Genel Müdürlüğü | AKSUNGUR UAV delivered to the Havacılık Daire Başkanlığı (Defensehere `ddf4ad89`) | Nothing accepted (delivery of a domestic military-class UAV; not procurement words) | Domestic-first; DJI only via the provinces |
| 7 | Jandarma Genel Komutanlığı | Proof page only (2803) | None | jandarma.gov.tr unreachable in Phase 0 |
| 8 | Ankara Büyükşehir Belediyesi İtfaiye Dairesi Başkanlığı (capital) | Own page: "50 İtfaiye İstasyonunda, 309 araç ve 1391 personel" `d5cb7630`; no drone word | None | Search Ankara İtfaiyesi drone news |
| 9 | Ordu Büyükşehir Belediyesi | Robotic drone station project with a TÜBİTAK 1707 grant (own page `26124437`) | Nothing accepted (farming; intent) | Not public safety; keep as a dock-maker signal |
| 10 | Orman Genel Müdürlüğü | Proof page only (CBK 4) | None | 2019 forest drone station project (`d19eb66a`) not filed: the page does not say OGM bought it |

## Gaps
- The GÖKMEN maker (DJI Dock 3 + Matrice 4TD would fit the figures, but no page says so).
- Google News with "istasyon", "DJI Dock" and "otonom dron istasyonu" found nothing new.
- EKAP results and awards not read.

## Owner decisions
- People rows: Engin Keskin (Konya), Necmettin Koç (Konya Emniyet Müdürü), Haldun Engin (İzmir İtfaiyesi).
