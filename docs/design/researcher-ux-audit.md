# Researcher UI/UX audit (1 Nov 2026)

Scope: the Researcher side panel (⌘J on every page) and the full page `/researcher`. Method: the UI UX Pro Max rules (priority order: accessibility, touch, layout and responsive, typography and colour, forms and feedback, navigation) and its `ux` guidance on AI interaction, streaming, live regions, input labels, focus and touch targets; code review of `src/modules/researcher/ui/*`; screenshots at 1440, 768 and 390 px before and after; the render smoke's overflow pass (now also with the panel open and a stored conversation).

## Verdict

| Question | Before | After |
| --- | --- | --- |
| Responsive | Partly: magic heights, phone composer below the fold, panel footer cut off, small touch targets | Yes: phone gets a conversation picker and the chat keeps the composer on screen; overflow pass clean at 1440 and 390 with the panel open |
| Clear design | Partly: one card per tool call (8 lookups = 8 cards), raw tool text, repeated promises | Yes: one steps strip per stretch of work, search results as links, one statement of what needs approval |
| Every fact clear | No: names in answers were plain bold, no time, context invisible | Yes: names link to the account, page or Inbox; answer time; "Looking at: …" names the account or page |
| Every component clear | Partly: approval buttons disabled with no reason; several lime primaries | Yes: "Finishing the answer…" beside waiting buttons; one primary (newest waiting card); Decline is tertiary |
| Ease of use | Partly: scroll pulled the reader down, one-line input, no copy/retry, no feedback on background runs | Yes: scroll follows only at the bottom ("Latest" otherwise), multi-line composer, Copy, Regenerate, Try again, a live run card |
| Layout and spacing | Mostly: long lines on the full page, uneven gaps, tall panel header | Yes: 760 px reading column, spacing.6 between messages, one compact panel header |
| Accessibility | No: nothing announced, placeholder-only input, ⌘J hidden, focus not managed, information in 12 px | Yes (to verify with VoiceOver): status region announces Thinking / Working / Waiting for your approval / Answer ready; labelled composer; ⌘J in the tooltip and empty state; focus to the composer on open and after a decision; information at 14 px+ |

## Findings and what was done

| # | Severity | Finding | Done |
| --- | --- | --- | --- |
| A1 | High | Streamed answers and status silent to screen readers | `role="log"` on the conversation; one polite `role="status"` region (Thinking, Working, Waiting for your approval: …, Answer ready …) |
| A2 | High | Composer had only a placeholder | Blade `TextArea` with the visible label "Ask the Researcher" |
| A3 | Medium | ⌘J only in an aria-label | Tooltip on the Researcher button and a line in the empty state |
| A4 | Medium | Focus not managed | Focus in the composer when the panel or page opens and after Approve / Decline |
| A5 | Medium | Real information in 12 px muted text | Tool lines, approval results and meta at 14 px; muted colour only for secondary meta |
| A6 | Low | Decorative icons announced | Status icons hidden from assistive tech; spinner says "Working" |
| R1 | High | Phone: conversation list above the chat | Below the l breakpoint a "Conversation" picker; the list shows only on wide screens |
| R2 | High | Chat height magic numbers | One documented height per breakpoint (`100dvh` minus header, padding and the heading row); composer always visible |
| R3 | Medium | Panel: footer cut off, header + subtitle + toolbar ~110 px | Subtitle and repeated footer removed; one row of actions |
| R4 | Medium | Lines > 100 characters on the full page | 760 px reading column for messages and composer |
| R5 | Medium | xsmall buttons | small / medium sizes, 8 px+ gaps |
| C1 | High | One card per tool call | `StepsStrip`: one line ("Checked the Inbox · looked up accounts (9)"), current step while working, failures and saved pages always visible, Show steps for the detail |
| C2 | High | Approval buttons disabled without a reason | "Finishing the answer…" beside them until the stream ends |
| C3 | Medium | Several lime primaries | Approve is primary only on the newest waiting card |
| C4 | Medium | Tool detail was a text dump | Search results as title links with host and snippet |
| C5 | Medium | Names in answers not linked | Inbox rows carry `href`; the prompt asks to link every account, page or name |
| C6 | Medium | "Open the Inbox" repeated on every card | Links once per steps strip |
| C7 | Low | No author or time on answers | "Researcher · 18:44" header (time sent by the server with the answer) |
| C8 | Low | Selected conversation only bold | Highlighted row, "Open ·" in its meta; titles left-aligned (Blade Link centred wrapped text) and in the viewer's time zone |
| U1 | High | Auto-scroll fought the reader | Follows only while at the bottom; "Latest" button otherwise |
| U2 | Medium | One-line input | Multi-line; Enter sends, Shift+Enter new line |
| U3 | Medium | No feedback on background runs | `RunCard` after an approved discovery or playbook: status, steps, pages saved, suggestions, links; polls every 5 s |
| U4 | Medium | No copy / retry | Copy on every answer, Regenerate on the last, Try again on an error |
| U5 | Low | Context invisible | "Looking at: Politiet (NO)" above the composer (panel only) |
| U6 | Low | Suggestions looked like links | Secondary buttons in a wrapping row |

## Still open

- VoiceOver pass by a person (the roles are in place; the wording of announcements may need tuning).
- Message times for the person's own messages (the SDK keeps no time on user messages).
- Long conversations (> 200 messages) are not virtualised.

## Side panel (sidebar) audit

Scope: the panel opened with the top-bar Researcher button or ⌘J, as a container (the chat inside it is covered above). Blade's `Drawer`, read from its source: `isLazy` defaults to true (the body unmounts when closed), a modal focus trap even without an overlay, first focus on Close, 90% width below 768 px and 420 px above, floating over the page.

| Question | Before | After |
| --- | --- | --- |
| Keeps your work | No: closing the panel emptied it; a reload forgot the conversation; New conversation had no way back | Yes: the chat stays mounted; the open conversation comes back after a reload (id in sessionStorage, messages from the server); Recent menu |
| Sits next to the page | No: floated over the right 436 px (on the Inbox it hid the type pickers and Add buttons) | Yes, from 1280 px: a docked column and the page moves over (400 px wide, 440 px from 1440 px) |
| Responsive | Partly: phone drawer with no overlay, a live sliver of page | Phone and tablet: drawer with an overlay (a real modal); short one-line suggestions |
| Keyboard / screen reader | Partly: focus trapped beside a page you were meant to use; first focus on Close | Docked: a labelled region, Tab reaches page and panel, Escape closes (not when it closes a menu inside); drawer: modal, first focus in the message box; focus returns to the Researcher button |
| Clear and compact | Partly: header + actions row before the chat; open conversation unnamed | One header row: Researcher, the conversation's title, a menu (New conversation, Open on the full page, Recent), Close |
| Feedback when closed | No | The top-bar button shows "Working…" or "Needs your approval" |

| # | Severity | Finding | Done |
| --- | --- | --- | --- |
| S1 | Critical | Closing the panel lost the conversation | Chat kept mounted; restored after reload |
| S2 | High | Panel covered the page | Docked column from 1280 px; content gets a right margin (`AssistantPanelProvider` in `src/shared/ui/assistant-panel.tsx`) |
| S3 | High | Focus trapped beside the page | Docked panel is a region, not a dialog |
| S4 | High | No way back to an earlier conversation | Recent menu (last 8) |
| S5 | Medium | Phone drawer without overlay | Overlay on; Blade keeps its 90% width (not configurable) |
| S6 | Medium | First focus on Close | Message box (`initialFocusRef` / autofocus) |
| S7 | Medium | Two rows of chrome, no conversation name | One header row with the title |
| S8 | Medium | Nothing showed work while closed | Badge beside the Researcher button |
| S9 | Medium | Suggestions wrapped into ragged lines | Short panel suggestions |
| S10 | Low | "Looking at" not a link | Dropped: it always names the page you are on, so a link adds nothing |
| S11 | Low | Fixed width | 400 / 440 px by screen width |

Checked in a browser (1440, 1280, 390): close while working shows the badge; reopen keeps the answer; reload restores the conversation; Escape on the menu keeps the panel open; Escape on the drawer returns focus to the button. Render smoke: no overflow with the panel open at 1440 and 390.
