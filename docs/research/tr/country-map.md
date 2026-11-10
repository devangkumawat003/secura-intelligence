# Turkey: country map (Phase 0)

Answers to `../method/phase0-country-groundwork.md`, 6 Nov 2026. Page ids are the first 8 characters of saved pages. To read one: `./scripts/research/sweep.sh show TR <full id> ["<words>"]`; the full ids are listed at the end of this file. ⚠ marks anything not confirmed on a saved page. Quotes are the page's own words; "..." joins two parts of one passage.

Laws were read from the consolidated PDFs on mevzuat.gov.tr (`mevzuat.gov.tr/mevzuatmetin/1.5.<law number>.pdf`, older laws `1.3.<number>`, presidential decrees `19.5.<number>`) and from the Resmî Gazete. Amounts are TRY (TL) as printed; Turkish pages write thousands with a dot (1.021.827 TL) and decimals with a comma. The procurement thresholds below exclude VAT ⚠ (the communiqué does not say; KDV hariç is the usual reading). No AI reading: every page was saved with the reader off.

## Summary
- **The first dock-style police DFR system in Turkey is Konya's GÖKMEN, and its maker is not named on any page.** Konya İl Emniyet Müdürlüğü runs "6 adet GÖKMEN adı verilen dronlar" that leave "6 noktadan otonom olarak operatörlerin müdahalesine gerek kalmadan en yakın olay yerine intikal eden" (news) `c0135751`; in service since "15 Mayıs" 2026 `06d79d60`. The drones lift off "yaklaşık 10 saniye içerisinde otomatik olarak", fly "Yaklaşık 50 dakika" and work "eksi 30 ile artı 50 derece arasındaki" `c0135751`. These figures fit a DJI Dock 3 with a Matrice 4TD, but no page says DJI, dock or istasyon ⚠. This is the lead to verify first.
- **DJI docks are offered to Turkish public bodies, but no public body was found owning one** ⚠. A DJI Enterprise dealer pitches "DJI Dock 3" to "kamu kurumlarına" and lists "Belediyelerde DJI Dock 3 Kullanım Alanları" `efda22ca`; GBSoft sells a municipal service built on "DJI Dock 3" `5679f258`. The cheapest DJI Dock 3 online was 768.408,00 TL on 6 Nov 2026 `5f5f4e6f`. Public bodies fly hand-held DJI drones: İzmir İtfaiyesi put a "DJI Matrice 4T" into service (official page) `2be2de6f`.
- **Domestic preference is written into the law and applies to drones directly.** Under Kamu İhale Kanunu 4734 madde 63, goods on the industry ministry's list get a mandatory "%15 oranında fiyat avantajı" for yerli malı `36bbaac8`, and that list includes "Pilotsuz hava araçları" (CPV 34711200) `2a55b269`. Below the EU-style threshold a buyer may admit only domestic bidders (madde 63 a) `36bbaac8`, and both İzmir Büyükşehir drone tenders of Nov 2026 did: "İhaleye sadece yerli istekliler katılabilecek" `f69e9c72`, `db9d23c0`. A yerli malı certificate needs "Yerli Katkı Oranının en az %51" `79af1474`. A DJI drone sold by a Turkish dealer can still win, but against a 15% handicap whenever a yerli malı offer is in the race.
- **No Turkish rule against Chinese or DJI drones was found** ⚠. No TBMM question on DJI was found ⚠. The 2026 drone instruction (SHT-İHA) instead makes every imported or domestic drone carry SHGM software certification: "Bu sertifikasyona sahip olmayan insansız hava araçları Türk hava sahasında işletilemez" `8f487b9f`. National police, gendarmerie and coast guard buy domestic platforms (AKSUNGUR, ANKA, AKINCI) `ddf4ad89`; the police themselves call these "yerli-milli" `ddf4ad89`.
- **Police, gendarmerie, customs and forest-fire drones are state aircraft, outside the civil rules; AFAD drones are outside too; municipal fire drones are civil.** A state aircraft is one used "askerlik, güvenlik, gümrük ve orman yangınları ile mücadele hizmetlerinde" (2920 madde 3) `8a3633cf`. SHT-İHA excludes "Devlet insansız hava araçları" and AFAD's disaster drones `8f487b9f`. BVLOS needs a "P2 lisansı" `8f487b9f`, and autonomous AI systems fly under a "kontrollü izin" until a separate instruction exists `8f487b9f`. No rule names a dock ⚠.
- **Turkey is an EU candidate outside EU procurement law.** Candidacy was confirmed at Helsinki in 1999 `ed8289ee`; the EU Council said in June 2018 that talks had come "fiiliyatta durma noktasına" `ed8289ee`. Procurement follows 4734, not the EU directives; from 31 Jul 2026 the President may extend domestic advantages to EU bidders on reciprocity (Ek Madde 13) `36bbaac8`.
- **Money bands for 2026 (from 1 Feb 2026):** direct supply (doğrudan temin, 22 d) up to 1.021.827 TL inside a büyükşehir and 340.391 TL elsewhere; EU-style thresholds for goods 18.734.124 TL (central budget bodies) and 31.223.628 TL (other buyers) `8ee51b6a`. A DJI Dock 3 alone (768.408,00 TL) fits under the büyükşehir direct-supply limit `5f5f4e6f`, `8ee51b6a`.
- **Recommendation:** Verify the maker behind Konya's GÖKMEN through Konya İl Emniyet Müdürlüğü and the DJI Enterprise dealers that sell to EGM and the Jandarma (Termal Drone, Bisavunma, ATAY, Dronmarket) `c0135751`, `f5cad5e4`, `3a8e142b`. Then target the municipal fire services (30 büyükşehir itfaiye daire başkanlıkları, İzmir first) and AFAD's 81 provincial teams, which are civil or exempt buyers and already fly DJI `57849a2d`, `2be2de6f`, `d7baddb4`. Treat EGM, Jandarma and Sahil Güvenlik as domestic-first buyers: a DJI lead there needs proof of a DJI purchase on a page ⚠.

## A. Country basics

### A1. Languages
- "Türkiye Devleti, ülkesi ve milletiyle bölünmez bir bütündür. Dili Türkçedir." (Anayasa madde 3) `2719f253`.
- For search: Turkish everywhere ⚠ (our judgement; no Kurdish or Arabic agency page was looked for).

### A2. Levels of government
- Central administration: "Türkiye, merkezi idare kuruluşu bakımından ... illere; iller de diğer kademeli bölümlere ayırılır" (Anayasa madde 126) `2719f253`. Each il has a governor (vali) and state field units such as the il emniyet müdürlüğü (3201) `dc98f7f6`.
- Local government: "Mahalli idareler; il, belediye veya köy halkının mahalli müşterek ihtiyaçlarını karşılamak üzere" elected public bodies (madde 127) `2719f253`; their accounts are audited by the Sayıştay `2719f253`.
- Municipalities: "30 Büyükşehir ve 519 Büyükşehir İlçe Belediyesi, 5393 sayılı Belediye Kanununa tabi 51 İl Belediyesi, 403 İlçe Belediyesi ve 403 Belde Belediyesi olmak üzere toplam 1.406 Belediye" (TİBDER, the fire chiefs' association, July 2026) `57849a2d`. Official count not saved ⚠.
- Büyükşehir belediyeleri run fire services for the whole province: "itfaiye ve acil yardım hizmetlerini yürütmek" (5216 madde 7) `62e15fbf`. Other municipalities run "zabıta, itfaiye, acil yardım, kurtarma ve ambulans" (5393 madde 14) `098a1df2`. In the 51 non-metropolitan provinces the il özel idaresi is the provincial local body (5302) `e62e108c`.
- Municipalities may work together: a belediye may run "ortak hizmet projeleri" with other local and public bodies by council decision (5393 madde 75) `098a1df2`.

### A3. Reforms in the last 5 years
- **Drone instruction rewritten:** the new SHT-İHA covers import, sale, registration, software certification and flights of civil drones `8f487b9f`; it was published on 30 July 2026 ⚠ (seen in the iha.shgm.gov.tr announcement in search results; the saved announcement page holds no date `153e3dc7`).
- **Drone law in 2920:** an added paragraph of "4/7/2024-7519/16 md." gives SHGM the rules for civil drone import, sale, registration and flights (madde 144) `8a3633cf`.
- **Procurement:** law 7590 of 24 Jul 2026 added Ek Madde 13 (reciprocity for EU bidders), in force 31/7/2026 per the change table `36bbaac8`. Thresholds rise each 1 February by the producer price index: 2026 rise "(%27,67)" `8ee51b6a`.
- **Domestic goods rules replaced:** the Yerli Malı Tebliği (SGM-2024/10) (Resmî Gazete of 25 Jan 2025) `79af1474`.
- **Police aviation:** EGM received an AKSUNGUR drone, a T-129 ATAK and a T-70 on 13 Apr 2026 (news) `ddf4ad89`.

### A4. EU, EEA or neither
- Candidate, not member: "Helsinki Zirvesi'nde Türkiye'nin adaylığı resmen onaylanmış" `ed8289ee`. Talks opened on 3 Oct 2005 `dfab76c7`; "16 fasıl müzakerelere açılmış, bir tanesi geçici olarak kapatılmıştır" `ed8289ee`. The Council's conclusions of 26 Jun 2018 say "katılım müzakerelerimizin fiiliyatta durma noktasına geldiği, yeni fasılların açılmasının veya kapatılmasının düşünülmediği" `ed8289ee`.
- Customs union with the EU since "1 Ocak 1996" `ed8289ee`.
- Which rules apply: national law only. Procurement follows Kamu İhale Kanunu 4734 and its own thresholds `36bbaac8`; EU directives and TED publication do not apply ⚠ (no TR notice looked for on TED). Drone flights follow 2920 and SHGM's SHT-İHA, not EU 2019/947 `8a3633cf`, `8f487b9f`. Data protection follows 6698 (KVKK) `7f7d5e56`.

## B. The accounts, per segment
| Segment | Bodies | Count | Legal buyer? | Proof |
| --- | --- | --- | --- | --- |
| Police | Emniyet Genel Müdürlüğü (EGM) and its Havacılık Daire Başkanlığı; "İllerde il emniyet müdürlükleri, ilçelerde ilçe emniyet müdürlükleri" (3201) | 81 il ⚠ (count not on a saved page) | EGM buys centrally; il emniyet müdürlükleri buy with local backing (Konya's GÖKMEN set up "Konya Valisi İbrahim Akın ve Konya Emniyet Müdürü Necmettin Koç’un desteğiyle") | `dc98f7f6`, `ddf4ad89`, `06d79d60` |
| Gendarmerie (rural police, also military police role) | Jandarma Genel Komutanlığı: area is "Polis görev sahası dışı ... il ve ilçe belediye hudutları haricinde kalan" places (2803 madde 10) | ⚠ (jandarma.gov.tr unreachable) | Yes, central ⚠ | `e6be04dd`, `ddf4ad89` |
| Civil protection, SAR | AFAD (Afet ve Acil Durum Yönetimi Başkanlığı, under İçişleri, CBK 4 madde 30) and "il afet ve acil durum müdürlükleri" | 81 provinces (teams "81 ilde") | AFAD central ⚠ | `338731c5`, `8f487b9f`, `d7baddb4` |
| Fire and rescue | Municipal itfaiye: in 30 büyükşehir an "İtfaiye Daire Başkanlığı"; "1.403 Belediye’de toplam 1.167 itfaiye istasyonu (234 belediyede itfaiye yok.)" | 30 büyükşehir services plus il, ilçe and belde services | Yes, each belediye (İzmir Büyükşehir buys drones itself) | `57849a2d`, `62e15fbf`, `f69e9c72` |
| Coast guard | Sahil Güvenlik Komutanlığı (2692), under İçişleri; flies its own drones (TCSG-571 in a 2025 SAR case) | One | Yes ⚠ | `8fb9d32c`, `2e0b121a` |
| Border and migration | Göç İdaresi Başkanlığı Sınır Yönetimi Genel Müdürlüğü, bought drones through DMO (Dec 2024, news) | One | Through DMO | `3eb365ad` |
| Customs | Ticaret Bakanlığı (Gümrük Muhafaza) ⚠; customs aircraft are state aircraft (2920 madde 3) | ⚠ | ⚠ | `8a3633cf` |
| Ambulance (112) | 112 Acil Çağrı and ambulance services ⚠ (not reached) | ⚠ | ⚠ | ⚠ |
| Prisons | Ceza infaz kurumları under Adalet Bakanlığı (named in 4734 madde 3 e) | ⚠ | ⚠ | `36bbaac8` |
| Forestry | Orman Genel Müdürlüğü ⚠; forest-fire aircraft are state aircraft (2920 madde 3); a 2019 domestic forest drone station project | ⚠ | ⚠ | `8a3633cf`, `d19eb66a` |
| Airports, ports | DHMİ (tender list seen in search results only) ⚠; ports ⚠ | ⚠ | ⚠ | ⚠ |
| Municipalities (non-fire) | Büyükşehir departments buy drones for farming and environment (İzmir) | 1.406 belediye | Yes | `57849a2d`, `f69e9c72`, `db9d23c0` |

Notes:
- The official list of provinces, municipalities and police units was not saved ⚠; the İçişleri family of sites (egm.gov.tr, afad.gov.tr, icisleri.gov.tr) returned only their cookie text to the app (block J).
- Volunteer SAR bodies (AKUT and others) were not looked at ⚠.

## C. The buying hierarchy: how a drone gets asked for, approved and bought

### Municipalities (fire, farming, environment)
1. **Need and case:** a department (daire başkanlığı or şube müdürlüğü) asks; İzmir's two drone tenders name the department as the buyer, for example "İZMİR BÜYÜKŞEHİR BELEDİYE BAŞKANLIĞI TARIMSAL HİZMETLER DAİRESİ BAŞKANLIĞI SULAMA VE TARIMSAL ÜST YAPILAR ŞUBE MÜDÜRLÜĞÜ" `f69e9c72`.
2. **Budget:** the mayor's draft goes to the encümen "eylül ayının birinci gününden önce", the encümen sends it to the council "kasım ayının birinci gününden önce", and the council adopts it "yılbaşından önce" (5393 madde 62) `098a1df2`. The council adopts "Stratejik plân ile yatırım ve çalışma programlarını" and the budget (madde 18) `098a1df2`.
3. **Who signs:** "harcama biriminin en üst yöneticisi harcama yetkilisidir" (5393 madde 63) `098a1df2`; the ihale yetkilisi is the person or board with "ihale ve harcama yapma yetki ve sorumluluğuna" or a delegate (4734 madde 4) `36bbaac8`.
4. **Procedure:** both İzmir drone buys used "açık ihale usulü" (madde 19), with e-bids on EKAP `f69e9c72`, `db9d23c0`.
5. **Audit:** the Sayıştay audits local accounts (Anayasa madde 160) `2719f253`.
6. **Signing limits (C9):** municipal internal rules were not sampled ⚠. The national floor for doğrudan temin is in block E.

### State services (EGM, Jandarma, Sahil Güvenlik, AFAD)
1. **Money:** central budget; the President sends the budget bill to TBMM "malî yılbaşından en az yetmiş beş gün önce" (5018 madde 18) `444fb3b8`.
2. **Defence and security exemption:** purchases the President or ministry decides are linked to "Savunma, güvenlik veya istihbarat alanları" fall outside 4734 (madde 3 b) `36bbaac8`. Security bodies' award notices are published only as KİK decides (madde 47) `36bbaac8`.
3. **Domestic platforms through SSB:** the Savunma Sanayii Başkanı names "Emniyet Genel Müdürlüğü ve Jandarmamız için AKSUNGUR, ANKA projeleri" (news) `ddf4ad89`.
4. **AFAD plan:** the 2024 to 2028 strategic plan foresees AFAD's own İHA count at "2025 yılında 9, 2026'da 18, 2027'de 27 ve 2028'de 35" (news) `41eb1482`.
5. **Local backing for police projects:** Konya's GÖKMEN was set up with the support of the governor and the provincial police chief `06d79d60`; who paid is not on a page ⚠.
6. **Champion titles:** "İl Emniyet Müdür Yardımcısı Engin Keskin" presented GÖKMEN `c0135751`; "İtfaiye Yangın ve Acil Müdahale Şube Müdürü Haldun Engin" presented İzmir's drone `2be2de6f`; AFAD's president (Vali Ali Hamza Pehlivan) speaks at AFAD's drone SAR contests `d7baddb4`.

### Central purchasing (DMO)
- DMO buys for other bodies: "Dmo Elazığ Bölge Müdürlüğünce T.C. Bingöl İl Özel İdaresi Destek Hizmetleri Müdürlüğü İhtiyacı Olan 1 Adet Drone (İnsansız Hava Aracı) Satın Alınacaktır" (2018) `e3f345b4`; for Göç İdaresi it bought "muhtelif cins ve miktar dronu, açık teklif usulü ile iç piyasadan" (Dec 2024, news) `3eb365ad`.

## D. How the money flows
1. **State bodies:** central budget (5018) `444fb3b8`. AFAD's drone and radio projects: "maliyet tahmini 442 milyon lira" (news) `41eb1482`.
2. **Municipalities:** own revenues and shares of general budget tax revenue ⚠; İller Bankası handles such transfers (5393 madde 11 shows one) `098a1df2`.
3. **Budget calendar:** municipal drafts by 1 September, council by 1 November, adoption before 1 January `098a1df2`; central budget bill to TBMM at least 75 days before the year `444fb3b8`. These are the buying moments.
4. **Grants:** TÜBİTAK 1707 funded Ordu Büyükşehir's "Engebeli Arazilerde Otonom İlaçlama Yapabilen Sürdürülebilir Robotik Drone İstasyonu" with "2.2 milyon lira" (2022, farming, not public safety) `26124437`. EU IPA money for drones, kalkınma ajansları: not found ⚠.
5. **Provider-funded models:** none found ⚠.

## E. Buying routes and money bands
1. **Law:** Kamu İhale Kanunu 4734 (4/1/2002), consolidated PDF `36bbaac8`; contracts under 4735 ⚠ (not saved). Rules for the higher-threshold procedures follow "Bu Kanunun 13 ve 63 üncü maddelerinin uygulanmasında" the thresholds of madde 8 `36bbaac8`.
2. **Small purchases (doğrudan temin, madde 22 d):** "Büyükşehir belediyesi sınırları dahilinde bulunan idarelerin ... diğer idarelerin" needs up to a limit, without notice or guarantee `36bbaac8`. From 1/2/2026: 800.366 TL raised to 1.021.827 TL, and 266.618 TL raised to 340.391 TL `8ee51b6a`.
3. **Thresholds from 1/2/2026 (madde 8, goods and services):**
   - general and special budget bodies: 14.673.866 TL raised to 18.734.124 TL `8ee51b6a`;
   - other buyers: 24.456.512 TL raised to 31.223.628 TL `8ee51b6a`;
   - works: 538.046.863 TL raised to 686.924.429 TL `8ee51b6a`.
   The communiqué (Kamu İhale Tebliği 2026/1, Resmî Gazete 33145 of 22 Jan 2026) updates by "(%27,67)" `8ee51b6a`, `36bbaac8`. VAT: not stated ⚠.
4. **Domestic preference (madde 63):**
   - "Yaklaşık maliyeti eşik değerin altında kalan ihalelerde sadece yerli isteklilerin katılabileceğine ilişkin düzenleme yapılabilir" `36bbaac8`;
   - goods: "Mal alımı ihalelerinde yerli malı teklif eden istekliler lehine, %15 oranına kadar fiyat avantajı sağlanabilir", and for listed goods "%15 oranında fiyat avantajı sağlanması mecburidir" `36bbaac8`;
   - the list (KİK, from the industry ministry, first published 31 Dec 2014) `fc294346` includes "Pilotsuz hava araçları" and "Kapalı devre televizyon kameraları" `2a55b269`;
   - a yerli istekli is a Turkish citizen or a company set up under Turkish law `36bbaac8`, so a Turkish DJI dealer is a yerli istekli; a DJI drone is not yerli malı unless made in Turkey with at least 51% local content `79af1474`.
   - Example: İzmir's drone tenders: "İhaleye sadece yerli istekliler katılabilecek olup yerli malı teklif eden yerli istekliye ihalenin tamamında % 15 (yüzde on beş) oranında fiyat avantajı uygulanacaktır" `f69e9c72`.
5. **Utilities and defence:** madde 3 b (defence, security, intelligence) exempts listed purchases `36bbaac8`; utilities rules ⚠.
6. **Frameworks and central buying:** "Çerçeve anlaşma" is defined in madde 4 `36bbaac8`. DMO's "Genel Katalog" lets bodies order listed products "ihaleye girmek yerine taleplerin doğrudan sipariş edilmesi" `ae52ecb1`; purchases of goods in DMO's catalogue from DMO are outside the tender rules (madde 3 e) `36bbaac8`. A drone or dock in DMO's catalogue: not checked ⚠.
7. **Rental and drone-as-a-service:** not found ⚠.
8. **Innovation and R&D:** pazarlık usulü is allowed when the work "araştırma ve geliştirme sürecine ihtiyaç gösteren ve seri üretime konu olmayan nitelikte" (madde 21 d) `36bbaac8`.
9. **Gifts:** not looked at ⚠.
10. **Single supplier and add-ons:** doğrudan temin is allowed when only one person can supply, or for goods needed for "uyumun ve standardizasyonun sağlanması" with the first supplier, contracts up to three years (madde 22 a, c) `36bbaac8`. Adding docks to an existing network fits 22 c ⚠ (our reading).
11. **Changes in the last 24 months:** the 2026 thresholds `8ee51b6a`; Ek Madde 13 (reciprocity for EU bidders, 2026) `36bbaac8`; the Yerli Malı Tebliği SGM-2024/10 `79af1474`.
12. **Complaints:** şikayet to the buyer, then itirazen şikayet to KİK (madde 54, 56) `36bbaac8`; KİK rulings register not saved ⚠.

## F. Permissions to fly drones and docks
1. **State aircraft:** "“Devlet Hava Aracı” terimi: Devletin askerlik, güvenlik, gümrük ve orman yangınları ile mücadele hizmetlerinde kullandığı hava araçları" (2920 madde 3 c) `8a3633cf`; state aircraft are outside 2920 unless a rule says otherwise (madde 2) `8a3633cf`. SHT-İHA defines a "Devlet insansız hava aracı" as drones used in "askerî, güvenlik, gümrük ve kolluk hizmetlerinde" and excludes them `8f487b9f`. It also excludes drones flown by AFAD and the il afet ve acil durum müdürlükleri "afet müdahalesi, arama-kurtarma ve hasar tespiti amacıyla" `8f487b9f`. Municipal fire drones are not named in either exclusion, so they are civil ⚠ (our reading).
2. **Registration:** sellers must record buyers and register drones over "beşyüz gram (dahil)" in SHGM's system the same day; the records are shared with the police (2920 madde 144) `8a3633cf`. The transport minister told TBMM in late 2023 that the drone count had reached "70 bin 589" `14120d93`. The register is not public ⚠.
3. **Pilots:** licences P0, P1, P2; "görüş hattı dışı (BVLOS) operasyonlar ile kalabalık üstü uçuş ... P2 lisansı kapsamında icra edilir" `8f487b9f`.
4. **BVLOS and docks:** SHGM may set up "İHA koridoru" for long-range, BVLOS and autonomous flights (madde 14) `8f487b9f`. Autonomous AI systems: rules come in a separate instruction; until then flights need a "kontrollü izin", "P2 lisansı, coğrafi sınırlama (geofence) ve tescil şartıyla" `8f487b9f`. No rule names a dock or istasyon ⚠.
5. **Airspace:** zones are green, orange and red; a "Kırmızı bölge" is closed and opened only with the owning body's consent `8f487b9f`. Flight permits, NOTAM and bans are handled by SHGM's Hava Seyrüsefer Daire Başkanlığı `153e3dc7`.
6. **Software certification:** every drone except simple ones, "İthal veya yerli üretim", needs SHGM software certification, including control-station and multi-drone command software `8f487b9f`. This may cover dock software such as DJI FlightHub 2 or FlytBase ⚠ (our reading; not tested).
7. **Import:** each imported drone needs an SHGM "İthal Teknik Uygunluk Yazısı" at customs (dealer blog) `c9b9842e`.
8. **Privacy:** KVKK does not apply to processing by bodies with legal duties for "millî savunmayı, millî güvenliği, kamu güvenliğini, kamu düzenini" in preventive and protective work (6698 madde 28 ç) `7f7d5e56`. A municipal camera or drone rule: not found ⚠.
9. **Public records:** tender notices on ilan.gov.tr and EKAP `f69e9c72`; municipal and police news. Permits and the drone register are not public ⚠.
10. **Time for a dock permit:** not found ⚠.
11. **Chinese drones:**
    - No law, circular or decision against DJI or Chinese drones was found ⚠.
    - The domestic preference (madde 63, the mandatory list with "Pilotsuz hava araçları") is the working rule `36bbaac8`, `2a55b269`.
    - A 2011 prime-ministerial circular (2011/13) on using domestic products in public buying exists; the saved copy holds no text `2755e775` ⚠.
    - A dealer says DJI imports go on: "DJI ve benzeri markaların endüstriyel drone’ları Türkiye’ye ithal edilebilir" `c9b9842e`.
    - TBMM: written questions on drones found are on farming and on police drones spotting drinkers; none on DJI `1c2c77c6`, `ab844bef`.

## G. The source map: where each step leaves a trace
robots.txt was fetched with plain curl on 6 Nov 2026 and is recorded only; it does not stop us (owner, 5 Nov 2026). "HTTP `000`" means no answer from here.

| # | Step | Source | Publisher | Holds | Access | robots.txt | API or download | Drone example | In the app | Owner needed |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Accounts | TİBDER fire model report | TİBDER (association) | Municipal and fire station counts | Free | not fetched ⚠ | PDF | `57849a2d` | Universe import (needs an official list) ⚠ | None |
| 1 | Accounts | egm.gov.tr, afad.gov.tr, icisleri.gov.tr | İçişleri | Units, news | Free | `Disallow: /kullanicilar`, `/ortak_icerik`, `/kurumlar` | None | none usable (cookie text only) | Manual | None |
| 1 | Accounts | jandarma.gov.tr | Jandarma | Fleet, units | Free | `000` | None | none | Manual | None |
| 2 | Decisions | Municipal news (itfaiye.izmir.bel.tr, ordu.bel.tr) | Municipalities | Equipment, projects | Free | itfaiye.izmir.bel.tr: no robots file (`404`) | None | `2be2de6f`, `26124437` | Newsroom feed ⚠ | None |
| 3 | Tenders | ilan.gov.tr, category "Uçak & İHA" | Basın İlan Kurumu | National tender notices | Free | `Disallow: /*tebligat` only | None (pages render with scripts; the app's fetch read them) | `f69e9c72`, `db9d23c0` | Saved search or tender connector ⚠ | None |
| 3 | Tenders | ekap.kik.gov.tr | KİK | Notices, documents, results | Free (documents need e-signature login ⚠) | empty `Disallow:` | ⚠ not checked | none saved | Manual ⚠ | Login ⚠ |
| 3 | Central buying | dmo.gov.tr | DMO | Tenders for other bodies, catalogue | Free | disallows `/Manage/`, `/Files/IhaleDosyalari/` and others | None | `e3f345b4` | Saved search ⚠ | None |
| 3 | Law | mevzuat.gov.tr | Cumhurbaşkanlığı | Consolidated laws, decrees | Free | only a Googlebot group with Noindex lines | PDF per law | `36bbaac8`, `8a3633cf` | Proof pages | None |
| 3 | Thresholds | resmigazete.gov.tr | Cumhurbaşkanlığı | Official gazette | Free | only a Googlebot group | HTML, PDF | `8ee51b6a`, `79af1474` | Proof pages | None |
| 3 | Domestic list | kik.gov.tr, dosyalar.kik.gov.tr | KİK | Mandatory 15% list | Free | kik.gov.tr: answered `406` | PDF | `2a55b269`, `fc294346` | Proof pages | None |
| 6 | Flight rules | web.shgm.gov.tr, iha.shgm.gov.tr | SHGM | SHT-İHA, register portal | Free (register needs e-Devlet ⚠) | `000` | PDF | `8f487b9f`, `153e3dc7` | Proof pages | None |
| 7 | Privacy | kvkk.gov.tr | KVKK | Decisions | Free | answered `302` | ⚠ | none | Manual | None |
| 8 | Parliament | tbmm.gov.tr, cdn.tbmm.gov.tr | TBMM | Written questions and answers | Free | empty file | PDF answers | `2e0b121a`, `ab844bef` | Saved search ⚠ | None |
| 9 | EU status | ab.gov.tr | AB Başkanlığı | Accession history | Free | `Allow: /` | None | `ed8289ee` | Proof pages | None |
| 10 | Events | ifm.com.tr (ISAF) | İstanbul Fuar Merkezi | Fair dates, exhibitors | Free | not fetched ⚠ | None | `bc7328a1` | Manual | None |
| 11 | News | aa.com.tr, dha.com.tr, local news | Publishers | Drone news | Free | aa.com.tr: `Allow: /`, disallows `/api/`; dha.com.tr: no robots file (`404`) | RSS ⚠ | `c0135751`, `41eb1482` | Newsroom feeds | None |
| 12 | DJI dealers | bisavunma.com, ataymuhendislik.com, termaldrone.com, blog.dronmarket.com | Dealers | Products, public-sector claims | Free | bisavunma: `Allow: /`; atay: empty `Disallow:` | None | `3a8e142b`, `c9b9842e`, `f5cad5e4`, `efda22ca` | Manual | None |
| 13 | Competitors | Titra (KORGAN-M), GBSoft, Vechür | Vendors | Dock products | Free | not fetched ⚠ | None | `b0631e49`, `5679f258`, `a89921e2` | Manual | None |
| 14 | Job ads | not searched ⚠ | | | | | | | | |
| 15 | Wayback | web.archive.org | Internet Archive | Copies | Free | not fetched ⚠ | | none used | Fallback | None |

## H. Words: the native search words, per language
**For owner approval, not yet in `keywords.ts`.** Turkish pages only.

**Compared with the app's list today** (`src/modules/collectors/rules/keywords.ts`): there is no `tr` list, and `COUNTRY_LANGUAGE` has no `TR`, so Turkey is searched with the English words only. Proposed: add `tr` and `TR: "tr"`. The app's `DOCK_ONLY_AIRCRAFT` list was not seen on any saved Turkish public-body page; Turkish dealer pages write "Matrice 4D/4TD" `3a8e142b`.

1. **Drone:** dron, dronlar `c0135751`; drone `d19eb66a`; "insansız hava aracı", İHA, "insansız hava araçları" `8f487b9f`; "Pilotsuz hava araçları" `2a55b269`; "Devlet insansız hava aracı" `8f487b9f`; "ENDÜSTRİYEL DRONE" `f69e9c72`; "otonom drone sistemi" `3a89e2c0`.
2. **Dock:** "drone istasyonu" `d19eb66a`, `efda22ca`; "dron istasyonu" `b0631e49`; "Otonom Drone İstasyonu" `0422e278`; "otonom uçuş istasyonu" `3a8e142b`; "Otonom İstasyon" `5679f258`; "Robotik Drone İstasyonu" `26124437`; "dock kapağı" `a89921e2`; "yuvasında saklanıp şarj olma" `b0631e49`. Drone barınağı ⚠ (an AFAD page title in search results, not on a saved page).
3. **DFR:** "otonom polis dronları" `06d79d60`; "en yakın olay yerine intikal" `c0135751`; "olay anında ilk müdahale görüntüsü" `3a8e142b`.
4. **DJI and models as written:** "DJI Dock 3" `efda22ca`; "Matrice 4T" (as "DJI Matrice 4T") `2be2de6f`; "Matrice 4D/4TD", "FlightHub 2" `3a8e142b`; "DJI Matrice 400" `0f17a79b`.
5. **Competitors and domestic makers:** "KORGAN‐M" (Titra Teknoloji) `b0631e49`; "Mavi Güvenlik, Asis ve Aser Teknoloji" `d19eb66a`; "MET İleri Teknoloji" `26124437`; GBSoft "City Vision" `5679f258`; Vechür `a89921e2`. Skydio, Flock, BRINC, Axon: not seen ⚠.
6. **Agency words:** "İl Emniyet Müdürlüğü" `c0135751`; "Emniyet Genel Müdürlüğü", "Jandarma Genel Komutanlığı", "Sahil Güvenlik Komutanlığı" `ddf4ad89`; "İtfaiye Dairesi Başkanlığı" `2be2de6f`; "il afet ve acil durum müdürlükleri" `8f487b9f`; AFAD `41eb1482`; "Büyükşehir Belediyesi" `2be2de6f`; "İl Özel İdaresi" `e3f345b4`; "Göç İdaresi Başkanlığı" `3eb365ad`.
7. **Procurement words:** "açık ihale usulü", "İhale Kayıt Numarası" `f69e9c72`; "Doğrudan temin", "Pazarlık usulü", "Çerçeve anlaşma", "itirazen şikayet", "yerli malı", "fiyat avantajı", "yerli istekli" `36bbaac8`; "Yerli Malı Belgesi" `79af1474`; "Genel Katalog" `ae52ecb1`; "alınacaktır" (notice titles) `db9d23c0`.
8. **Decision and budget words:** "bütçe tasarısı", "encümen", "belediye meclisi", "harcama yetkilisi" `098a1df2`; "Stratejik Planı" `41eb1482`.
9. **Permission words:** "Görüş hattı dışı operasyon (BVLOS)", "P2 lisansı", "İHA koridoru", "Kırmızı bölge", "coğrafi sınırlama (geofence)", "yazılım sertifikasyonu" (as "yazılım sertifikasyonuna") `8f487b9f`; "İHA Kayıt Sistemi" `153e3dc7`; "İthal Teknik Uygunluk Yazısı" `c9b9842e`.
10. **Counter-drone words** (to keep apart): "Drone Savar", "Anti-Drone", "İHASAVAR" `8ff6ef33`.
11. **Event words:** fuar, "ISAF International Fuarı" `bc7328a1`; tatbikat, yarışma ("Arazide Kayıp Arama Tatbikatı ve Ekipler Arası Yarışmalar") `d7baddb4`.

## I. Market context
1. **Known drone and dock users (dock facts only with dock words or a dock-only aircraft on the page):**
   - **Dock-style DFR, no maker named:** Konya İl Emniyet Müdürlüğü, GÖKMEN, six drones placed at "6 ayrı noktaya" covering "Konya merkez 3 ilçemizin tamamını" `1f903e9d`, `c0135751`, `06d79d60`, `3a89e2c0`. Pages name no dock, station or maker ⚠.
   - **Plain DJI drones:** İzmir İtfaiyesi, DJI Matrice 4T (official page; DHA copy) `2be2de6f`, `e6cdd04f`.
   - **AFAD fleet:** "166 arama-kurtarma dronu, 20 kablolu aydınlatma dronu, farklı görev ve kabiliyetlere sahip 3 İHA ve 2 yük dronu", 191 in all, "600 yetkin ve ehliyetli personel" (news) `d7baddb4`. Makes not stated ⚠. A dealer offers AFAD a DJI Matrice 400 lighting set `0f17a79b`.
   - **EGM and Jandarma:** domestic AKSUNGUR, ANKA, AKINCI (news) `ddf4ad89`. Small drones and their makes ⚠.
   - **Coast guard:** a "Sahil Güvenlik İnsansız Hava Aracı (TCSG-571)" in a 2025 SAR case (TBMM answer) `2e0b121a`.
   - **Forest fire stations (2019 project, outcome unknown):** "Projenin ilk aşamasında 120 drone istasyonu kurulacak" (Aser Teknoloji, with the forestry minister present) `d19eb66a`, `c82246e3`. Whether any were built ⚠.
   - **Municipal farming:** Ordu Büyükşehir's robotic drone station project (TÜBİTAK) `26124437`; İzmir Büyükşehir buying "ENDÜSTRİYEL DRONE ALIMI (6 İŞ KALEMİ)" `f69e9c72` and "İNSANSIZ HAVA ARACI VE EKİPMANLARI ALIMI - 4 İŞ KALEMİ" `db9d23c0` (bids 11 and 13 Nov 2026).
2. **DJI dealers selling to public bodies:**
   - Distribution: "Enterprise Modeller için Pem Enerji San Tic A.Ş." (a retailer's page) `a66fe1fc`.
   - Termal Drone Savunma San. A.Ş.: "Türkiye'nin en büyük DJI Enterprise yetkili satıcısı" serving "Emniyet Genel Müdürlüğü, Jandarma Genel Komutanlığı" (own claim) `f5cad5e4`.
   - Bisavunma: sells "Dock 3" and offers "alarm anında otomatik kalkış" set-ups `3a8e142b`; runs a DJI Enterprise survey with an "Otonom Drone İstasyonu" option `0422e278`.
   - ATAY Mühendislik: DJI dealer; import guidance `c9b9842e`; AFAD lighting offer `0f17a79b`.
   - Dronmarket: DJI Dock 3 guide for public bodies and towns ("Belediyelerde DJI Dock 3 Kullanım Alanları") `efda22ca`.
   - GBSoft: City Vision on "DJI Dock 3" for municipalities `5679f258`.
   Which of them holds a public dock contract: not on a page ⚠.
3. **Competitors and domestic dock makers:**
   - Titra Teknoloji: "KORGAN‐M dron istasyonu" with "operatör müdahalesi olmadan görev başlatma", in an export package (military) `b0631e49`.
   - Vechür Havacılık: dock-based autonomous services for "Belediye & Kamu" `a89921e2`; dock maker not named ⚠.
   - Aser Teknoloji, Asis, Mavi Güvenlik: 2019 forest drone stations `d19eb66a`.
   - Skydio, Flock, BRINC, Axon, Nokia: not seen ⚠.
4. **Training, associations, events, media:** ISAF International, 7 to 10 Oct 2026, Istanbul (security and fire fair) `bc7328a1`; AFAD's yearly drone SAR contest in Samsun `d7baddb4`; TİBDER (fire chiefs' association) `57849a2d`. IDEF, Teknofest, SAHA Expo ⚠ (not looked at).
5. **Parliament:** no question on DJI or docks found ⚠ `1c2c77c6`, `ab844bef`.
6. **Price benchmarks:**
   - DJI Dock 3: 768.408,00 TL (cheapest of three online sellers, 6 Nov 2026; others 797.652,83 TL and 832.268,00 TL), retail, VAT ⚠ `5f5f4e6f`;
   - DJI Matrice 30T and DJI Matrice 4E: 371.265,84 TL each (same site) `5f5f4e6f`.
   No public award price for a drone or dock found ⚠ (EKAP results not read).
7. **The dealer channel:** the dealers above claim police and gendarmerie customers `f5cad5e4`; awards are not on a page ⚠.

## J. Gaps and owner decisions
1. **Konya GÖKMEN.** Which maker and dealer? Is each of the "6 ayrı noktaya" a dock? Who paid (governor, municipality, EGM)? Ask Konya İl Emniyet Müdürlüğü or the dealers; look for an EKAP or DMO record `1f903e9d`, `06d79d60`.
2. **AFAD and Elazığ AFAD.** A LinkedIn post (not collected) says Elazığ AFAD has a "DJI Matrice 4TD"; a dock-only aircraft would imply a dock ⚠. Paste an official AFAD page by hand. AFAD's "Yerli ve Milli Afet Teknolojileri" page lists a "DRONE BARINAĞI" (search result only; the saved copy holds cookie text) ⚠.
3. **Domestic preference.** Approve the reading in block E: DJI is allowed, but listed goods carry a mandatory 15% advantage for yerli malı `2a55b269`; below the threshold buyers may close tenders to domestic bidders `36bbaac8`.
4. **Approve the word list** in block H and add `tr` to `keywords.ts` and `TR: "tr"` to `COUNTRY_LANGUAGE` (owner decision) ⚠.
5. **Add sources:** an ilan.gov.tr "Uçak & İHA" tender connector or saved search; EKAP results (needs a check of access); TBMM written questions as a saved search ⚠.
6. **Gaps (not reached):** official lists of provinces, police and gendarmerie units, AFAD provincial units, 112, prisons, ports and airports; EGM and Jandarma small-drone makes; municipal signing rules; KİK rulings; EU IPA money; dock site permits; IDEF, Teknofest, SAHA Expo; job ads ⚠.
7. Sources that could not be fetched: see `manual-sources.md`.

## Saved but not cited
Saved during Phase 0 but not cited above (do not cite without reading):
- `438a088c`: **mismatch**: saved from `mevzuat.gov.tr/mevzuatmetin/1.5.3201.pdf`, but the file is a different law (on Turkish citizens abroad); the police law 3201 is `1.3.3201`, saved as `dc98f7f6`.
- `909c1218` (egm.gov.tr/havacilik), `b9cd4d52` (EGM aviation story), `bd2f7391` (AFAD domestic technologies), `3450e4a1` (İçişleri, AFAD contest): cookie text only.
- `315df6e1` (Sistem Harita DJI Enterprise): 725 characters, no product text.
- `2755e775` (TBB page on circular 2011/13): navigation only; named in F11 as having no text.
- `0a8a7696`, `3c18abbc` (Konya GÖKMEN, AA and Haber 7 copies): same story as the cited pages.
- Mismatches: one (`438a088c`, above). Every other PDF's first lines were checked against its address.

## Full page ids
Every id saved in Phase 0, in full (sorted):
```
0422e278-e65a-455a-bc68-1d1d7ccfe1a4 06d79d60-92c7-4b32-8579-c1c40a04a50b
098a1df2-2ab7-4df9-a61c-f00b7f446323 0a8a7696-579b-4c7d-aae5-8c829dea6c10
0f17a79b-d35e-4523-8f22-d4f978ca37a1 14120d93-bad8-40e1-8e97-6e5fe19acab9
153e3dc7-ca52-4c08-a14d-250ca798fe68 1c2c77c6-761d-43b5-b2ef-261b813fdbf8
1f903e9d-bc19-4b69-94fa-4758f1485fdd 26124437-12bc-452d-9339-29aa34058795
2719f253-bea0-436b-b46c-3c004cc85c5e 2755e775-6fbd-4407-bf44-c42ce5cea717
2a55b269-ca88-4bac-90d1-c670325dab89 2be2de6f-cf3d-4a39-b1ba-cef32619cc6d
2e0b121a-f763-4660-ad61-9bb0c9f67d80 315df6e1-995c-4d41-834f-dda29091ba21
338731c5-9d7e-465c-8787-44afd7a97927 3450e4a1-2f92-4e4b-a124-fbef426c9118
36bbaac8-2a6c-4d58-9cf2-8979525d288b 3a89e2c0-bfa7-437f-957a-236f278c6c8b
3a8e142b-a7c2-4043-b6fe-1f5bb309d048 3c18abbc-a35d-4273-b09a-85d313741e8c
3eb365ad-0e43-4dd9-ae7f-327f3ae92020 41eb1482-a969-4024-b3d7-6bcf25f39014
438a088c-24ff-43d5-aef7-907a3caace3c 444fb3b8-d4f3-4da6-a5a2-b2627c1806a4
5679f258-b371-43a7-bf07-df307912d084 57849a2d-a0c8-489f-a810-868cea61f88c
5f5f4e6f-f1c1-42a2-842e-da2911976253 62e15fbf-074e-494b-844b-ef38277608b2
79af1474-7c49-4fda-8995-ee51f6ce60c4 7f7d5e56-1d1e-4400-a48a-dd11821a4f14
8a3633cf-db10-454c-a5b9-0b5bad67691b 8ee51b6a-3365-4f80-bcd2-8fdd5168cb91
8f487b9f-a309-4267-91be-fecd6530e958 8fb9d32c-32e4-4095-8665-57b11d896ec7
8ff6ef33-a6de-4858-b357-2478d106f2ce 909c1218-3afe-4641-b29b-9dc2a3eefe50
a66fe1fc-a09a-4be0-9315-f1e3bcf13e41 a89921e2-49ab-4911-9305-c2de38a75c13
ab844bef-030c-4015-8ed7-3abc13eb13a4 ae52ecb1-9b0e-4e1d-aa4d-eb00cb89c2ec
b0631e49-af42-47fd-a275-87c8fb4e5e88 b9cd4d52-b86b-4b3d-a11a-ba6610564923
bc7328a1-1769-4aaf-b2bd-8c8b31f76fc2 bd2f7391-6990-4ab5-b232-1a6cbf36a3bd
c0135751-6bf1-4b83-aec4-209ea65d5eee c82246e3-2564-44e4-b414-faa1f1372e19
c9b9842e-9d16-49f3-94e1-83530e7187d1 d19eb66a-709a-4335-b705-d95b13ccc2a7
d7baddb4-8207-46b5-aba5-3bc60b56c699 db9d23c0-2c6b-48c6-9620-9b67072344cb
dc98f7f6-5b80-4e22-9bb4-a1bfba9a8f5d ddf4ad89-dd51-4f72-8709-0cc2b009ee85
dfab76c7-b19d-4db4-8cf5-1478c477a6a8 e3f345b4-c7da-41b9-a4ab-56d6a175d713
e62e108c-4a06-4c96-9960-fadb500a4672 e6be04dd-1539-4ce9-bc23-b5cce126bd42
e6cdd04f-df83-4eb0-8125-2b12bbb8b923 ed8289ee-d831-4ee8-81b9-69d32963f424
efda22ca-70ab-4c33-8fb6-f0d1ccd5cc54 f5cad5e4-8920-4177-acd3-2611e9d7e921
f69e9c72-2884-4edd-80c1-577583374f74 fc294346-ccdd-4076-ae43-0ec5fa9ac677
```
