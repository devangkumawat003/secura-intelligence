# waivers — spec

Source: CLAUDE.md owner decision 13 (Tenders and Waivers pages), plan `~/.claude/plans/replicated-drifting-seahorse.md` › P9d, `docs/build-phases.md` › P9d, S-local-22, PRD 11.2.

- `/waivers` lists every saved Certificate of Waiver of a public-safety operator, newest first, with an insight strip: Issued in the last 30 days · Expiration date: next 90 days (renewal window) · Technologies mentioned: DJI Dock · Competitor dock named · Unmatched operators · Warm introduction or nearby customer.
- Waived regulations are shown in plain words (14 CFR Part 107 section titles) with the section number.
- Facts (S-local-22 `waiver` claim): only when a person clicks **Add as fact** on a matched operator, with the certificate's own words as proof.
- Coverage note on the page: FAA Part 107 waivers only; COAs are not published.
- Data source: Settings › Data sources › FAA Part 107 waivers (connector `faa_part107`), off until its terms of use are reviewed (NFR-6).
