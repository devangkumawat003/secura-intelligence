import { describe, expect, it } from "vitest";
import { statedPageDate } from "./page-date";

describe("statedPageDate (S-local-100)", () => {
  const ted = "https://ted.europa.eu/pl/notice/-/detail/600834-2026";
  it.each([
    ["eForms Polish label", ted, "Numer wydania Dz.U. S: 168/2026\n\nData publikacji: 01/09/2026\n\nPrzewidywana data publikacji ogłoszenia o zamówieniu w ramach danego postępowania: 06/10/2026", "2026-09-01", "Data publikacji: 01/09/2026"],
    ["eForms English label", "https://ted.europa.eu/en/notice/87230-2025/html", "Notice publication number: 87230-2025\nPublication date: 10/02/2025\nEstimated date of publication of a contract notice within this procedure: 28/11/2025", "2025-02-10", "Publication date: 10/02/2025"],
    ["eForms Czech label", "https://ted.europa.eu/cs/notice/-/detail/754238-2026", "Datum zveřejnění: 30/10/2026", "2026-10-30", "Datum zveřejnění: 30/10/2026"],
    ["eForms Danish label, later-publication dates ignored", "https://ted.europa.eu/da/notice/467577-2025/pdf", "Dato for senere offentliggørelse: 12/05/2031\nOffentliggørelsesdato: 17/07/2025", "2025-07-17", "Offentliggørelsesdato: 17/07/2025"],
    ["eForms Dutch label", "https://ted.europa.eu/nl/notice/-/detail/443795-2026", "Nummer uitgave PB S: 122/2026\nDatum van bekendmaking: 29/06/2026", "2026-06-29", "Datum van bekendmaking: 29/06/2026"],
    ["eForms Spanish label", "https://ted.europa.eu/es/notice/-/detail/811046-2025", "Fecha de publicación: 08/12/2025", "2025-12-08", "Fecha de publicación: 08/12/2025"],
    ["older notice PDF header", "https://ted.europa.eu/da/notice/535740-2021/pdf", "Danmark-Odense\nOJ S 206/2021 22/10/2021\nUdbudsbekendtgørelse", "2021-10-22", "OJ S 206/2021 22/10/2021"],
    ["bold PDF header", "https://ted.europa.eu/pl/notice/441699-2026/pdf", "x\n**OJ S 121/2026 26/06/2026**", "2026-06-26", "OJ S 121/2026 26/06/2026"],
    ["gov.pl date line", "https://www.gov.pl/web/kwpsp-gdansk/szkolenie-specjalistyczne-dla-grupy-dronowej", "24.02.2026\n\nWczoraj w ośrodku szkoleniowym…", "2026-02-24", "24.02.2026"],
    ["gov.pl date line after the title", "https://www.gov.pl/web/kppsp-zdunska-wola/17082022-r-kontrola", "Kontrola stanu rzek\n\n17.08.2022\n\nText", "2022-08-17", "17.08.2022"],
  ])("%s", (_case, url, text, date, words) => {
    expect(statedPageDate(url, text)).toMatchObject({ date, words });
  });

  it.each([
    ["TED search result page", "https://ted.europa.eu/en/search/result?FT=drone", "Publication date: 10/02/2025"],
    ["TED page with two different publication dates", ted, "Data publikacji: 01/09/2026\nData publikacji: 05/11/2026"],
    ["TED page without a date", ted, "Nabywca: KOMENDA GŁÓWNA"],
    ["TED estimated date only", ted, "Przewidywana data publikacji ogłoszenia: 06/10/2026"],
    ["OJ header with another year", "https://ted.europa.eu/da/notice/1-2021/pdf", "OJ S 206/2021 22/10/2020"],
    ["not a real day", ted, "Data publikacji: 31/02/2026"],
    ["gov.pl news list", "https://www.gov.pl/web/kwpsp-gdansk/aktualnosci", "24.02.2026\nx"],
    ["gov.pl paged address", "https://www.gov.pl/web/kwpsp-bialystok?id=yimp8o2gatv", "11.11.2026\nx"],
    ["gov.pl office home", "https://www.gov.pl/web/kwpsp-gdansk", "24.02.2026\nx"],
    ["gov.pl date deep in the text", "https://www.gov.pl/web/kwpsp-torun/a", "a\nb\nc\nd\ne\n23.03.2024"],
    ["another site", "https://example.com/news/1", "Publication date: 10/02/2025"],
  ])("no date: %s", (_case, url, text) => {
    expect(statedPageDate(url, text)).toBeNull();
  });
});
