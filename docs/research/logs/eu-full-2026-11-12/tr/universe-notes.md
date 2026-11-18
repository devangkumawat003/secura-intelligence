# Turkey (TR): full account list, universe notes (12 Nov 2026)

**Where I stopped:** done. 324 accounts imported (every batch row decided), parents linked at import plus one fix, worklist written (326 ids: 324 new + Jandarma Genel Komutanlığı and Orman Genel Müdürlüğü, already listed). Next step for the run: the sweep on `worklist.txt`.

## Before this run
- 10 TR accounts from `tr-leads.json`: EGM, Konya İl Emniyet Müdürlüğü, Jandarma Genel Komutanlığı, AFAD, Sahil Güvenlik Komutanlığı, Orman Genel Müdürlüğü, İzmir Büyükşehir Belediyesi, İzmir İtfaiyesi Dairesi Başkanlığı, Ankara Büyükşehir Belediyesi İtfaiye Dairesi Başkanlığı, Ordu Büyükşehir Belediyesi.

## Buying level (map §B)
Provinces (valilik), the 81 il emniyet müdürlükleri, the 81 AFAD il müdürlükleri, and the 81 büyükşehir / il belediyeleri (whose itfaiye runs fire and rescue). The ~1,300 ilçe and belde municipalities are not listed (task instruction).

## Sources (feed `tr-full-uni`, tier primary)
egm.gov.tr and afad.gov.tr give the app only their cookie text (map §J), so the lists were read with Firecrawl and saved as pasted text at the page address (the publisher's words).

| Page | What | Saved id |
| --- | --- | --- |
| EGM "İl Emniyet Müdürlükleri" | The 81 provinces, card form "Adana Emniyet Müdürlüğü" | `681d08ea-cbb1-4d98-8199-948153c4b12f` |
| AFAD "İl Müdürlükleri" | The 81 provinces, card "Adana İl Afet ve Acil Durum Müdürlüğü" | `6fd1a13a-405b-4a94-95c5-88f784c24cd6` |
| İçişleri "Valilikler ve Kaymakamlıklar" | "81 ilin Valilik ..." and the 81 province names (governors' names left out) | `e2180f17-a988-40f6-9fa1-226190430a80` |
| TBB "Büyükşehir ve İl Belediyeleri" | First municipality under each of the 81 provinces (30 büyükşehir + 51 il belediyesi) with its .bel.tr address | `056a900e-4cd0-4498-84b7-0cb34992fc33` |
| goc.gov.tr, cte.adalet.gov.tr, dhmi.gov.tr | Göç İdaresi Başkanlığı, Ceza ve Tevkifevleri Genel Müdürlüğü, DHMİ | `f0c863d7`, `70eef047`, `0b76d5e7` |

No register numbers on these pages; none given.

## Per segment
| File | Rows | Batch | Contents |
| --- | --- | --- | --- |
| `tr-regional.json` | 81 | `96e911c7-00df-4662-b4da-0054e7ec1106` | 81 "<il> Valiliği" |
| `tr-municipalities.json` | 79 | `6f50d35b-399f-4105-af8d-5b7727adfe21` | 28 büyükşehir (İzmir, Ordu existing) + 51 il belediyeleri |
| `tr-national.json` | 3 | `21e95a63-b37c-4f89-9c2b-b38a42f3cdf8` | Göç İdaresi Başkanlığı, Ceza ve Tevkifevleri Genel Müdürlüğü, DHMİ |
| `tr-police.json` | 80 | `16fd2d76-93d7-425e-80ef-c35e7ebc0f94` | İl emniyet müdürlükleri (Konya existing), parent EGM |
| `tr-civil-protection.json` | 81 | `203eaaa3-c641-4089-9a35-9fd0b523ac13` | AFAD il afet ve acil durum müdürlükleri, parent AFAD |
| **Total** | **324** | | |

TR now has 334 accounts, 164 with a parent.

### Cuts and choices
- **Native names:** "<il> İl Emniyet Müdürlüğü" follows the page heading and the existing Konya account (the page card shortens to "<il> Emniyet Müdürlüğü"); "<il> Valiliği" is the standard form, the page says "81 ilin Valilik".
- **Fire:** the 28 other büyükşehir itfaiye daire başkanlıkları are departments of the imported metropolitan municipalities, not split.
- **Jandarma:** il jandarma komutanlıkları not split (JGK buys centrally ⚠).
- **Region:** the province the body serves ("<il> ili").
- **Not included:** `scripts/seed/universe/eu/tr-not-included.json` (10 entries).

## Look-alikes and exact matches
- No exact same-name match.
- Decided **New** with a written reason (about 230 rows): provincial bodies ~ the same body of another province (e.g. Bursa ~ Burdur Governorship 0.696, Van ~ Ordu Metropolitan Municipality 0.75), il belediyesi ~ the same province's valilik (0.44), Göç İdaresi ~ AFAD 0.415.
- **Left for the owner:** nothing.

## Parent fixes (set-parents.mts)
- Ankara Büyükşehir Belediyesi İtfaiye Dairesi Başkanlığı → Ankara Büyükşehir Belediyesi.

## Gaps (to do)
- Gümrükler Muhafaza (customs): the saved page gives no full unit name.
- 112 / ambulance (il sağlık müdürlükleri), port authorities, il özel idareleri (51), AKUT and other SAR associations.
