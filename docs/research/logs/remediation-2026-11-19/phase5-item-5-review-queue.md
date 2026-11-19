# Phase 5 item 5: one Review queue, counts that match, Next, the second reader's reason (19 Nov 2026)

## Findings checked (before)
- Sidebar badge = `nav_counts.inbox + came_back + accounts_pending_auto`, all countries: 1,422 accounts with suggestions + 4,107 names + 272 unreadable pages = 5,801 (+0 came back, +0 auto), for any Scope country.
- Bell: the same 5,801 as "5,801 AI suggestions to review" (`V7_SIGNAL_WORDS.bell.reviewLine`), or the nightly backlog notification's older number.
- AI suggestions tab: 10,138 (suggestions, not accounts); the table rows were accounts.
- Account review header: "N facts from M AI suggestions" counted M as page groups (account 88bae45f…: 94 suggestions shown as 84).
- Added automatically: no Review queue tab; `/pending-review` in no menu, read at most 1,000 batches, no pager; Keep all had no confirm.
- `getNavCounts` returned zeros on any error, so screens said "Nothing to review".
- Match review: after Link / Create / Dismiss the drawer kept `?match=<key>` and said "No names waiting for a match."
- `research_answer.verifier_reason` (S-local-59) was stored, never shown.

## What each count means now (S-local-80, `review_counts(p_country)`)
| Tab | Unit | Country |
| --- | --- | --- |
| AI suggestions | accounts with open AI suggestions (header also gives the suggestions) | the account's |
| Added automatically | accounts with pending Auto-accept items | the account's |
| Match review | names (spelling + country) to match | the name's |
| Processing errors | unreadable pages | the first source that found the page |
| Came back | blocked items that came back | the block's, else the blocked account's |
| Events | speakers, attendees and exhibitors pending review | the edition's |

Sidebar badge = the sum of those six tabs; its accessible name and tooltip list each part. The bell has one line per tab with its unit. The Dashboard's Pending review card says the same sentence. Added by hand has no count (a list); Data quality keeps its own count (checks with findings, all countries, not in the badge). A failed count shows "Could not count what is pending review. Try again." (banner, "!" badge, bell and Dashboard line), never 0.

## Render check (dev server, signed in as the DB-test approver)
| Scope | Badge | Tabs (suggestions, auto, match, errors, came back, events) | Bell lines |
| --- | --- | --- | --- |
| All | 8,938 | 1,422 · 0 · 4,107 · 272 · 0 · 3,137 | 1,422 accounts with AI suggestions, 4,107 names to match, 272 unreadable pages, 3,137 speakers, attendees and exhibitors pending review |
| Belgium | 528 | 117 · 0 · 301 · 28 · 0 · 82 | 117 / 301 / 28 / 82, same words |
| Norway | 459 | 122 · 0 · 205 · 43 · 0 · 89 | 122 / 205 / 43 / 89, same words |

Lists agree with their counts (Belgium): AI suggestions pager "1–50 of 117", header "117 accounts with 1,602 AI suggestions pending review."; Processing errors "28 unreadable pages in total"; Added automatically "0 of 0". All 8 tabs, `/dashboard` and `/pending-review` (redirect) render 200 with no error markers. `review_counts` takes 250–340 ms per call (one call per request, cached).

Account review: "Second reader: Agrees / Wrong / Not supported", "Found by the second reader" on the rows; an account with nothing pending shows "Every suggestion on this account is reviewed." with "Next account: <name>". Match review with a name no longer waiting opens the next name in the same country; a country with none left says "That was the last name in this country." with "Next country: Belgium". No proposed row has a `verifier_reason` yet (all 19,092 open verdicts predate the v2 second reader), so "— <reason>" is covered by the unit test only.
