# researcher — spec (P10d)

| Need | Behaviour | Where |
| --- | --- | --- |
| Chat on every page | Top-bar Researcher button / ⌘J opens a side panel; the conversation stays while the person navigates; each message carries the current path | `ui/dock.tsx`, `ui/chat.tsx` |
| Full page with history | `/researcher` lists the person's conversations (newest first, tool calls, cost) and continues one (`?c=`) | `ui/panel.tsx`, `server/threads.ts` |
| Knows where you are | Account → name, country, type, tier, facts, stage; saved page → title, address, language | `server/context.ts`, `rules/page-context.ts` |
| Runs on its own | Reads over the data, web and register search, open and save (reader runs), read saved, read with AI, translate | `server/tools.ts` |
| Asks before changing | 11 write tools without execution; an approval card shows exactly what will change; Approve runs the screen's action as the person; Decline tells the model | `rules/write-tools.ts`, `server/approve.ts`, `ui/approval-card.tsx` |
| Long work | Discovery and playbooks start in the background; `get_run` follows them | `server/approve.ts` |
| Limits | 12 steps per turn, 0.5 USD tools per turn, 10 turns a minute, monthly AI budget, switch `chat` | `server/agent.ts` |
| Trace | One `ai_run` per turn (goal = first message, params = thread + route), one `ai_run_step` per tool call | `server/agent.ts` |
| Failures | A tool error becomes a plain failure the model relays; a stream error shows in the chat; a closed tab still finishes and saves | `server/tools.ts`, `server/agent.ts` |

Cases walked through: plan in `~/.claude/plans/go-ahead-and-tellme-smooth-sun.md` § 5 (14 cases).
