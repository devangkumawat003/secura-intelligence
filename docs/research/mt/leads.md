# Malta: leads-first pass (7 Nov 2026)

Fast pass on the Phase 0 map (`country-map.md`). Page ids are the first 8 characters (`./scripts/research/sweep.sh show mt <full id>`). Feeds `mt-leads`, `mt-leads-web`. Import batch `60d08d19` (2 rows). Seed file `scripts/seed/universe/eu/mt-leads.json`.

The Phase 0 pages had never been read by the AI; the 7 key ones were read now (`30792f67`, `7df42696`, `ecb810af`, `32df9d76`, `63b80177`, `8c5bf335`, `701e6303`). Names linked: "Malta Police Force", "The Malta Police Force" → Malta Police Force.

3 facts accepted. The underwater drone, the Drone SAR Project (an NGO project) and the Blue Lives "UAV" row (second reader "wrong") wait.

## Ranked accounts

| # | Account | Dock or drone evidence | Strength in the app | Next step to a lead |
|---|---|---|---|---|
| 1 | Malta Police Force | "CT3021/2025 - Procurement Of Two Tethered Unmanned Aircraft System (UAS) Including One Surveillance Van for The Malta Police Force", "Estimated Contract Value (EUR): 730,000" (eTenders `7df42696`); "Contract concluded: 2025-11-19", "Awarded to: E.J. BUSUTTIL LIMITED", "603744.20 EUR" (TED `30792f67`). "remarkable investments, including an Unmanned Aerial Vehicle (UAV)" (Blue Lives 2023 `ecb810af`). A police drone flown over a Gozo field (`701e6303`, weak) | Procurement (2, one dated 19 Nov 2025), tender (1) accepted; Primary (TED, eTenders) | Tethered, not a dock. Ask E.J. Busuttil what make it delivered; watch eTenders CPV 35613000 |
| 2 | Civil Protection Department (national fire and rescue, covers Valletta) | "has received a new underwater drone for use in emergency search operations", part of "a €105,000 investment" (`8c5bf335`, 2021) | None accepted (underwater, not a flying drone; second reader "wrong") | No aerial drone on a saved page; ask the department |

## Dock evidence
- **No dock at any Maltese public body.** Ataria (Gozo) offers a DJI Dock 3 service to fish farms (search snippet only, Phase 0); not a public body.
- News searches "Malta police drone", "Civil Protection Department drone Malta", "Malta drone dock" and one web search: nothing new on a public body.

## People seen on pages (owner reviews)
- None named on the pages read.

## Gaps
- Armed Forces of Malta (sea SAR, Heron, counter-drone training) not imported: defence; owner to decide whether the Maritime Squadron counts as coast guard.
- Customs, Correctional Services, Transport Malta not imported in this pass. gov.mt is behind Cloudflare; parliament not read.
