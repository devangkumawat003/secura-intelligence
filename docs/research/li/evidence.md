# Liechtenstein: evidence from the database

6 Nov 2026 · The tables are the output of `scripts/research/evidence-country.mts li`, copied as it printed them. Accepted facts are the delegated test approver's, under `../method/review-rules.md`. Page ids are the first 8 characters.

## What the tables say
- **One accepted fact in Liechtenstein: the Landespolizei flies drones.**
  - The stage is Deployed, and it shows as confirmed. Two accepted page origins carry the same police words: "Die Landespolizei unterhält seit einiger Zeit eine Drohnengruppe im Milizsystem" (polizeiticker.ch reprint of the police release, `fbdd09e0`) and "Die Landespolizei unterhält seit einiger Zeit eine Drohnengruppe, die bei verschiedenen Einsätzen behilflich ist" (Vaterland, `8daeee37`).
  - No date was accepted: the words say "seit einiger Zeit", not when.
  - These are drones, not a dock, and no vendor is stated.
- **No dock in Liechtenstein:** no DJI dock, no competitor dock and none of an unstated vendor. So no account is a lead (owner decision 2).
- **13 suggestions are waiting** for the owner. None was rejected.
  - Landespolizei, 4:
    - the Vorarlberg police helicopter `0b1d65c1` (a helicopter, not a drone: rule 3)
    - three call-outs of the drone group that the second reader marked wrong, `98f23add`, `bd8c5730`, `3942510b` (rule 7)
    - one date row on its own, `72ff445b`
  - Feuerwehr Balzers, 2: a vehicle tender `68f0afe0`. The stage is not about drones (rule 3), and the buyer is the Gemeinde, not the brigade (rule 6).
  - AP3 Luftrettung, 1: the 2018 helicopter start, Intent `226db75b` (rule 3).
  - The tool counts 13 rows; some facts are made of more than one row.

## Tables

| Agency type | Accounts | With an accepted fact | With a drone stage | With a dock fact | Suggestions waiting |
| --- | --- | --- | --- | --- | --- |
| corrections | 1 | 0 | 0 | 0 | 0 |
| emergency_management | 2 | 0 | 0 | 0 | 0 |
| ems | 3 | 0 | 0 | 0 | 2 |
| environment_agency | 1 | 0 | 0 | 0 | 0 |
| fire | 11 | 0 | 0 | 0 | 5 |
| forestry | 1 | 0 | 0 | 0 | 0 |
| ministry_of_interior | 1 | 0 | 0 | 0 | 0 |
| municipality | 11 | 0 | 0 | 0 | 0 |
| police_national | 1 | 1 | 1 | 0 | 6 |
| search_and_rescue | 3 | 0 | 0 | 0 | 0 |
| **Total** | 35 | 1 | 1 | 0 | 13 |

**Dock facts**

| Account | Vendor | Model | Count | Confidence |
| --- | --- | --- | --- | --- |

**Accepted facts by type:** stage 1

**Accounts with accepted facts, most first**

- National Police of Liechtenstein (police_national): 1 facts · stages: deployed · confirmed

## Police drone use on saved pages (not yet facts)
The Landespolizei's own releases name the drone group, saved from its press feed as Primary:
- 8 Jun 2024: CONEXIO exercise in Triesen with the Bergrettung, Rettungshunde and Alpinpolizei `72ff445b`
- 1 Sep 2024: climbing accident, Balzers `a07f588b`
- 15 Aug 2025: paraglider crash, Triesenberg `3942510b`
- 16 Aug 2026: incidents around the Staatsfeiertag `bd8c5730`
- 20 Sep 2026: two call-outs in one evening, including a cross-border manhunt with "die Drohne der Vorarlberger Polizei" `98f23add`
- 11 Oct 2026: attempted burglary, manhunt `f5a6ac86`

A peer channel for Liechtenstein police drones is the Vorarlberg police in Austria, alongside the Swiss KKPKS `466d007e`.
