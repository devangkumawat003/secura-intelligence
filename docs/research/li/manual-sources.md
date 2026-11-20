# Liechtenstein: sources the tools could not fetch (for the owner)

Phase 0 · 6 Nov 2026. To add one, open the page and copy the text (or download the file). Then use **Add source › Pasted text** (or **Upload file**) in the app, with the address as "where it came from". The reader then proposes from it like any page. Page ids in [brackets] are wrong copies already saved; do not cite them.

robots.txt does not block us (owner, 5 Nov 2026), so nothing below failed because of robots.txt alone. gesetze.li, landtag.li, landespolizei.li and TED saved with plain fetch or the free PDF and TED tools. llv.li (the Landesverwaltung) answers plain fetches with HTTP `403`, even for its robots.txt; we never try to get round it. No Firecrawl was used for Liechtenstein.

## Decisions for you
| # | Source | Question |
| --- | --- | --- |
| 1 | **Liechtenstein as a whole** | Keep it to about five accounts on Google News watch, with no Phase 1 wave unless a signal appears? |
| 2 | **German word list** (country map, block H) | Approve it, and add `LI: "de"` to the country languages plus "Multikopter"? Today Liechtenstein is searched with the English words only. |
| 3 | **llv.li behind a `403`** | Paste the office pages by hand, or let Firecrawl fetch them (about 1 credit a page)? |

## Could not be fetched
| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 1 | llv.li: procurement office page, fire brigade list ("Fire departments"), eAmtsblatt, the Feuerwehrgesetz consultation PDF | HTTP `403` to plain fetch; WebFetch also refused | The official fire brigade list; tender notices below the EEA thresholds; any drone purchase |
| 2 | roteskreuz.li: Liechtensteinisches Rotes Kreuz annual report 2025 | Link returns `404` | Who runs the Rettungsdienst; any drone use |
| 3 | regierung.li press releases | Not tried | Government decisions on police, fire or civil-protection drones |
| 4 | vaduz.li: drone flight in Vaduz on 13 Aug 2025 (OST university for the Gemeinde) | Seen, not saved | Whether a Gemeinde has drone plans |
| 5 | Gemeinde council papers (11 Gemeinden) | Not searched | Fire-service drone purchases |
| 6 | Landtag answer on air rescue (landtag.li, id 14839, without `&v=2`) | Saved copy holds another PDF's text [`cc3c7617`]; the correct copy is `226db75b` | None; use `226db75b` |
| 7 | Utilities procurement law (ÖAWSG) and its thresholds | Not saved | Thresholds for any utility buyer |
| 8 | Local press (Liechtensteiner Vaterland, Volksblatt) | Not searched | Drone news; set up a Google News saved search |

## Events research (18 Nov 2026)

| # | Source | Why it failed | What to look for |
| --- | --- | --- | --- |
| 9 | Landespolizei, Feuerwehr Vaduz and Rotes Kreuz Facebook and Instagram posts on the Sicherheitstag Liechtenstein 2026 and on LIHGA 2026 | Social media | Named officers on the stands and in the demonstrations |
| 10 | Liechtensteiner Vaterland articles on the Cybersecurity-Konferenz 2025 and the VSKC Jahrestagung 2025 | Paywall (abo) | Further names; whether any Landespolizei person spoke at the Cybersecurity-Konferenz |
