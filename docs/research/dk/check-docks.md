# Denmark: layer 6 check of dock and vendor quotes

6 Nov 2026. Each quote was looked up by code in the saved page's text (NFKC, collapsed whitespace, straight quotes, joined hyphenation; 'loose' ignores punctuation). The script is `scripts/research/.dk-dockcheck.tmp.mts` (removed after the run; copy in the job tmp dir). Money bands: see `check-money.md` (22/22 found).

Result: found 15, missed 0. The first try missed `d616d3fa`: the quote came from another page's wording, so it was replaced with the page's own words.

| Body | Vendor / kind | Page | Quote | Check |
| --- | --- | --- | --- | --- |
| Hovedstadens Beredskab | DJI (hand-flown, not a dock) | `72539ede` | "Vi anvender modellen DJI Matrice 30T" | found |
| Region Hovedstadens Akutberedskab / Region Nordjylland | competitor (Everdrone), dock-type hangar | `1cc847f6` | "dronehangaren i Aalborg" | found |
| Region Nordjylland AED drone | competitor (Everdrone) | `d616d3fa` | "Efter et års tid er det slut med en forsøgsordning" | found |
| Everdrone AED pilot | competitor (Everdrone) | `3470e223` | "Everdrone" | found |
| Midt-Norge 110-sentral (Norway) at DI Dronekonference 2026 | DJI dock (Norwegian account) | `6da7b420` | "DJI DOCK 3" | found |
| Droner.dk (dealer) | DJI Dock dealer | `aebf2eb8` | "DJI Dock" | found |
| Dronevolt.dk (dealer) | DJI Dock dealer | `b7eb3f96` | "DJI Dock 3" | found |
| private oil and gas site | competitor (Azur Drones Skeyetech), dock | `e77c2287` | "Skeyetech" | found |
| Beredskabsstyrelsen (via DALO) | competitor drone (Upteko), not a dock | `229e56a0` | "Upteko" | found |
| Syd- og Sønderjyllands Politi (via DALO) | competitor drone (Guardian Solution), not a dock | `1900cae6` | "Guardian Solution" | found |
| Rigspolitiet | DJI (hand-flown, 2016-2019) | `09debc0c` | "SZ DJI Technology" | found |
| fire services' state-flight operations manual | rule (no dock) | `09464522` | "BVLOS bør som udgangspunkt undgås" | found |
| state-flight agreement template | rule (no dock) | `c87774dd` | "efter dronebekendtgørelsens § 26, stk. 1, en aftale om" | found |
| DALO + Rigspolitiet UAS DPS | framework (third-country clause) | `b462a90f` | "third-country economic operators" | found |
| PET advice to Rigspolitiet | policy on Chinese drones | `a3a88882` | "tilbageholdenhed med at anvende kinesisk overvågningsudstyr" | found |
