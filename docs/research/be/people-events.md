# Belgium: event appearances of people in our accounts (3 Nov 2026)

Updated by the events run of 18 Nov 2026: see [events.md](events.md).

Question (owner): do the people in our Belgian accounts attend drone, DFR or security events?

## What was checked
- 362 current people at 215 Belgian accounts (export: `logs/be-people.json`).
- All 1,712 saved Belgian pages, scanned for their names near event words (`logs/runs/people-at-events.txt`): 7 people.
- Open-web search one person at a time: **187 of 362 searched**. The session's web-search limit stopped the run; 175 remain (lists in `$CLAUDE_JOB_DIR/tmp/ev/people-*.tsv` past the rows each agent reached).
- Event pages saved to research source `events-online` (≈40 pages: programmes, press releases, fair pages).
- Secura's NestGen 2026 registrations.

## Found (each with a saved page or source)
| Person | Account | Event | Role |
| --- | --- | --- | --- |
| Bart Ramaekers | CARMA / PLOT | NIST PSCR UAS Portfolio Workshop, Gaithersburg (US), 7–8 Feb 2024; PLOT 10 years UAS State Operator, Genk, 16 Oct 2026 | speaker (CARMA DJI dock trial) |
| Peter Monnens (not in our people yet) | CARMA | NIST PSCR 2024 | speaker |
| Nicolas Tuts | Civil Protection | DroneVision 2026, Oupeye, 12 May 2026 | moderator |
| Quentin Grégoire | Zone de secours VHP | DroneVision 2025, Liège, 20 May 2025 | speaker (press conference) |
| Dominique Debrauwere | PZ Tournaisis | Cross-border policing conference (Centre for Cross Border Cooperation), May 2024 | speaker |
| Eric Snoeck | Federal Police | World Police Summit; Conférence nationale des chefs de corps, 16 Oct 2025 (unchecked: police.be 403) | speaker |
| Gerry Van Loock | Federal Police | Missing Children Europe annual conference | speaker |
| Jean-Marc Demelenne | PZ Liège | Fastes de la police, Liège, 6 Sep 2024 (ceremony) | speaker |
| Arnaud Capelle | PZ Lesse et Lhomme | own drone launch, Han-sur-Lesse, Apr 2026 (press) | presenter |
| Christiaan De Ridder | PZ Westkust drone team | NestGen 2026 (Secura) | registered |
| Bart Ramaekers | PLOT | NestGen 2026 (Secura) | registered |

## By role
**Exhibitor:** none. Exhibitors are companies selling products; our people work at agencies.

**Speaker (confirmed on the event page)**
- Bart Ramaekers (CARMA): NIST PSCR UAS Portfolio Workshop, Gaithersburg (US), 7–8 Feb 2024. Presented CARMA's police drone programme, including the DJI drone-in-a-box trial in Genk.
- Quentin Grégoire (zone de secours VHP): DroneVision 2025, Liège, 20 May 2025 (governor's drone event).
- Dominique Debrauwere (PZ Tournaisis): special speaker, Cross-border policing conference, May 2024. Topic: border cooperation, not drones.

**Speaker, not confirmed**
- Eric Snoeck (Federal Police): presented at the Conférence nationale des chefs de corps, 16 Oct 2025, according to a search result only (police.be blocked our fetch).
- Eric Snoeck and Gerry Van Loock (Federal Police): their names appear on saved pages about the World Police Summit and the Missing Children Europe conference. Their exact roles there are not checked.

**Moderator**
- Nicolas Tuts (Civil Protection): moderated the "Vision et applications" session at DroneVision 2026, 12 May 2026.

**Presenter, not at a conference**
- Arnaud Capelle (PZ Lesse et Lhomme): presented the zone's first drone at its own press launch, Apr 2026.
- Jean-Marc Demelenne (PZ Liège): speech at the yearly Fastes de la police, Liège, 6 Sep 2024.

**Registered (attendee)**
- Christiaan De Ridder (PZ Westkust drone team) and Bart Ramaekers (PLOT): NestGen 2026 (Secura).

Only 3 people have spoken or moderated at a drone event: Ramaekers, Grégoire and Tuts. That is out of 187 people searched; the other 175 are still to search.

Everyone else searched: no public event appearance found. This is not proof that they never attend: attendee lists are rarely public, and the search engine is weak on exact names.

## Events where Belgian public-safety people meet (2025–2027)
Belgium: EU Drone Summit (Brussels, 9–10 Nov 2026) · Fireforum Congress (Antwerp, 17 Nov 2026) · Brandweercongres (Zedelgem, 9–10 Oct 2026) · PLOT UAS State Operator day (Genk, 16 Oct 2026) · DroneVision (Liège, May, yearly) · ISMLLW study day (Brussels, 19 Mar 2026; Bruges conference 15–18 Sep 2026) · Infopol XPO112 (Kortrijk, even years; next Apr 2028) · BEDEX (Brussels, Mar 2026) · Conférence nationale des chefs de corps (Oct).
Nearby/Europe: GPEC (Leipzig, May 2026) · Interschutz (Hannover, Jun 2026; CTIF assembly) · Security Essen + European Drone Conference (Sep 2026) · Mondial Secours & Protection (France, Sep–Oct 2026) · Xponential Europe + DRONERESPONDERS forum (Düsseldorf, Mar 2026/2027) · Amsterdam Drone Week · EENA (Riga, Apr 2026) · Counter UAS Homeland Security Europe (London, Sep 2026) · Security & Policing (Farnborough, 16–18 Mar 2027) · Emergency Services Show (UK, Sep 2026) · Nordic Security Summit (Malmö, 27–28 Jan 2027) · Milipol Paris (Nov 2027) · IEDO (Paris, Dec).
Worldwide: World Police Summit (Dubai, 16–18 Nov 2026) · DRONERESPONDERS Public Safety Summit (Las Vegas, Sep) · NIST PSCR UAS workshop (US).

## Not saved (flag for the owner)
- ISMLLW programme PDFs (site 503): https://www.ismllw-be.org/wp-content/uploads/2026/03/Programme-19-mars-26-1.pdf
- NestGen pioneers page (404), zagdaily skeyes/police article (403), Counter UAS Europe page (403), Danish drone conference PDF (robots).
- Firecrawl credits are used up (second key); PDFs are now read locally (`scripts/research/pdf-save.mts`).
