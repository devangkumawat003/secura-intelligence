import { describe, expect, it } from "vitest";
import { certificateFacts, parseFaaWaiverList } from "./faa";

// Cells as the FAA page writes them (2 Nov 2026), trimmed.
const row = (issued: string, expires: string, company: string, person: string, pdf: string, regs: string) => `
<tr>
  <td headers="view-field-issue-date-table-column" class="views-field"><strong><time datetime="${issued}T12:00:00Z" class="datetime">${issued}</time></strong></td>
  <td headers="view-field-expiration-date-table-column" class="views-field"><time datetime="${expires}T12:00:00Z" class="datetime">${expires}</time></td>
  <td headers="view-field-company-name-table-column" class="views-field">${company}          </td>
  <td headers="view-field-responsible-person-table-column" class="views-field"><a href="${pdf}" target="_blank">${person}</a> (pdf)</td>
  <td headers="view-field-waivered-regulation-table-column" class="views-field">${regs}          </td>
</tr>`;

const page = `<html><table class="table cols-5"><thead><tr><th id="view-field-issue-date-table-column">Date of Issuance</th></tr></thead><tbody>
${row("2026-11-30", "2030-08-31", "Desert Sands Unified School District", "Tiffany Norton", "/sites/faa.gov/files/107W-2026-02535-Tiffany-Norton-CoW.pdf", "107.29, 107.35")}
${row("2026-11-20", "2028-11-30", "Maricopa County Sheriff&#039;s Office", "Jane Doe", "/sites/faa.gov/files/107W-2026-02442-Jane-Doe-CoW.pdf", "107.31, 107.33(b)")}
<tr><td headers="view-field-issue-date-table-column">no date</td><td headers="view-field-company-name-table-column">Broken Row</td></tr>
</tbody></table>
<a href="?page=1" title="Go to next page">Next</a><a href="?page=89" title="Go to last page">Last</a></html>`;

describe("FAA Part 107 waivers list (P9d)", () => {
  it("reads every row by the FAA's column ids, counts what it cannot read, and the last page", () => {
    const r = parseFaaWaiverList(page);
    expect(r.unreadable).toBe(1);
    expect(r.lastPage).toBe(89);
    expect(r.rows).toEqual([
      {
        issuedOn: "2026-11-30",
        expiresOn: "2030-08-31",
        operator: "Desert Sands Unified School District",
        responsiblePerson: "Tiffany Norton",
        regulations: "107.29, 107.35",
        pdfUrl: "https://www.faa.gov/sites/faa.gov/files/107W-2026-02535-Tiffany-Norton-CoW.pdf",
        waiverNumber: "107W-2026-02535",
      },
      {
        issuedOn: "2026-11-20",
        expiresOn: "2028-11-30",
        operator: "Maricopa County Sheriff's Office",
        responsiblePerson: "Jane Doe",
        regulations: "107.31, 107.33(b)",
        pdfUrl: "https://www.faa.gov/sites/faa.gov/files/107W-2026-02442-Jane-Doe-CoW.pdf",
        waiverNumber: "107W-2026-02442",
      },
    ]);
  });

  it("no table → nothing, no guess", () => {
    expect(parseFaaWaiverList("<html>maintenance</html>")).toEqual({ rows: [], unreadable: 0, lastPage: null });
  });

  it("the certificate's own words for its number and effective dates", () => {
    const text = "CERTIFICATE OF WAIVER\nWaiver Number: 107W-2026-02535\n... This Certificate of Waiver is effective from November 30, 2026, to August 31, 2030, and is subject to cancellation";
    expect(certificateFacts(text)).toEqual({
      waiverNumber: "107W-2026-02535",
      numberWords: "Waiver Number: 107W-2026-02535",
      effectiveWords: "This Certificate of Waiver is effective from November 30, 2026, to August 31, 2030",
    });
  });
});
