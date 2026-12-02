# HUD navigation: dots, scroll, dig, back

Reza's design, 2026-11-30. Mockups were built in chat.

## Layout (one shared 576x288 display, zero padding)
- Top: title of the current conversation (its first line), centered. Nothing else: no dot bar (removed 2026-11-30).
- One full-width screen, no split (decided 2026-11-30: both eyes see the same single image, and halving the width costs too much). The current level fills the screen, with a thin vertical scroll bar on its left edge (top = oldest, bottom = newest, like the phone app).

## Conversations and archive (decided 2026-11-30, refined 2026-12-01)
- Two folders only: Active and Archived. Same model as his Claude iPhone app.
- R1 ring swipe moves to the next/previous conversation in the current folder; switching changes the title and everything on screen. The temple swipe stays for scrolling.
- Each conversation updates live and opens on its last message. If you had scrolled back up, it resumes from that remembered position instead.
- Archive toggle: one gesture, exact mirror. In Active it archives the current conversation; in Archived it unarchives it (back to Active).
- After the toggle the conversation leaves the folder you are in and you land on the next most recent conversation in that same folder. There is no catalog screen: the catalog is invisible.
- Folder switch: a second gesture flips between Active and Archived.
- Indicator: the title line always shows which folder you are in.
- Archived: searchable, same layout. The left vertical scroll bar stays everywhere: one universal structure.

## Voice input (decided 2026-12-01, revised same day)
One prompt area at the bottom; every voice source appends to it; nothing is sent until he presses a send key. It grows as text arrives and keeps going down like the phone: no fixed-size box.
- Glasses mic (main input): temple long press starts and stops listening (decided 2026-12-01; plain tap stays dig; no wake phrase: always-listening drains the batteries).
- While listening, text appears live, word by word, from speech-to-text on the Nothing Phone. Words that arrive faster than the display refreshes are buffered; each refresh shows everything so far.
- He can keep navigating while talking (scroll, dig, switch conversations with the R1 ring); the dictation keeps accumulating in the prompt.
- Claude's replies render block by block, not word by word (saves glasses battery).
- Ring (fallback, for discreet or loud places, and for pointing at code: navigate to a piece of code, then speak about it). Ring speech shows on the glasses as excerpts, one block per clip, appended to the prompt; it never auto-sends.
- Rings (decided 2026-12-01): one ring per job, easier on the mind. Even R1 navigates (touch tap, scroll, long press; about 4 days per charge). Pebble Index 01 ($75, battery lasts years) is the voice ring: not live; the Pebble app runs in "Webhook only" mode and posts audio plus its on-phone transcript to the box after each clip.
- Rejected: OpenZilo Q ($169) as a single ring for both jobs. It is open and streams live audio, but has no touch surface (navigation by wrist motion through the phone) and lasts about 17 hours with motion sensing on.

## Look and feel (decided 2026-12-01, from the phone demo)
- One universal size everywhere, about 15 lines; conversation and steps alike. He changes it by asking Claude, never through UI.
- His messages: full-width box. Claude's replies: plain text. Every step line and tool call: its own box; the selected one is inverted (solid green, black text) and its icon bounces once.
- No empty lines between messages; a thin gap separates blocks. Even padding inside boxes; one left edge for boxed and plain text.
- Fonts: Atkinson Hyperlegible Next for prose, Atkinson Hyperlegible Mono for code, smooth (16 greys).
- Voice prompt: a box at the bottom; a mic icon shows while he talks.
- A box cut by the page edge stays open on that side, so it reads as continuing.
- Left edge: recency dots (one per chat in the folder, current one larger), centered and growing both ways up to the screen edges; a thin scroll bar right of them.

## Folders (decided 2026-12-01)
- Three: Active, Pinned, Archived; title mark ● ★ ○. Pin and archive are mirror toggles; the chat leaves the folder and you land on the next most recent one there.

## Title line (decided 2026-12-01)
- Conversation title, then its context-window use (e.g. 62%), and its recency rank in its folder (1/n = newest).
- Also shows notifications he opts into (a text message and the like). The Even Hub SDK gives apps no notification feed, so we hand-roll our own notification center: the Nothing Phone's notification listener feeds it, filtered to what he opts into.

## Status line (decided 2026-12-01)
- No box. Shows only the newest stream event, one at a time: thinking summary, a tool's short label, a subagent and its step count, plan progress, the reply being written, then result stats once. Then it collapses into its one-line summary.
- It changes only when a new event arrives; no animation in between.
- Dig shows every step in one chain, each with its input and a short output preview; a subagent digs into its own chain.

## Stream options: always on (decided 2026-12-01)
- Thinking summaries, partial messages (word by word), tool descriptions, subagent parent tagging, to-do events, result stats. Verify exact flag names when building.

## Universal message taxonomy (decided 2026-11-30)
Every Claude client (Messages API, Agent SDK, Claude Code stream-json, claude.ai, this fork) reduces to one shape, so the HUD is built on it and any client plugs in through an adapter:
- Conversation = ordered turns. Turn = user message, then a run of two block kinds alternating:
  - Text block: prose. Renders inline on the left.
  - Step group: one self-updating line on the left covering everything between two text blocks (thinking and tool calls alike). Digging opens a flat chain of events on the right, updating live, like the phone app. A thinking event shows an excerpt. A tool call event digs deeper (its input, its output, and a subagent's own chain).
- Failed steps are open by default.

## Gestures
- Inputs: temple L and R and the R1 ring each report tap, double tap, swipe up/down, tagged by source; head motion (IMU) is available too.
- Inputs also include long press and long press release (listed by the simulator, v0.9), so holds exist: e.g. hold the ring, tilt the head. A combo can also be two events from different sources within a short window.
- Head motion: counts only when armed by a ring tap (about a 2 second window, length tunable); tilts outside the window are ignored, so walking and turning cause no false triggers.
- Our app timestamps every event, so custom gestures (sequences, timed combos, per-source meanings) are ours to define in one gesture table. Each timing window delays the plain gesture it shares a prefix with, so keep the table small.

## The whole logic
- Swipe down/up: move through the current level. The cursor stops on each tool call (anything diggable) in the current 10-line page; when none are left, it jumps a whole page (10 lines).
- Dig (tap): enter the focused item. It replaces the screen with that level in 10-line pages; the same swipe rule applies at every depth. Depth is unlimited because only one level renders.
- Back (double tap): pop one level. At the root it does nothing.
- Breadcrumb in the title line when dug in: `› … › parent › current  page/total`; older levels collapse to `…`.
- Errors (failed tool calls) are open by default.
- Long lines wrap; never truncate with an ellipsis. No sideways scrolling.

## Constraints and reuse
- The G2 temple only gives swipe up/down, tap, double tap. Conversation switching needs the R1 ring or a mode.
- Firmware font is fixed: 27px lines, so 10 lines at zero padding, about 95 characters wide.

## Rendering: text and images mixed (decided 2026-11-30)
- Live stream (text and tool calls): native text, 10 lines, instant updates; depth 1 only, each tool call as a one-line summary.
- Everything deeper is image pages, with no depth limit. Dug-into pages (diffs, files, long output): our own 12px font rendered as image tiles (four 288x144 tiles fill the screen), 24 lines by about 96 characters. Each page costs roughly a second to draw, fine for paging, not for streaming.
- Very long output can still hand off to the phone.
- Reuse from this fork: scrollBar(), the one-line collapse of finished tool calls.

## Images as text: spike result (simulator, 2026-12-01)
- Text drawn into four 288x144 image tiles (16-level grey PNG) renders correctly; four tiles draw in about 60 to 190 ms in the simulator.
- Lines per screen, monospace, 1px line gap: 8px 32x115, 9px 28x115, 10px 26x96, 11px 24x82, 12px 22x82 (native firmware text: 10 lines).
- So font size, line gap and margins are ours to set. Still to check: readability and draw time on the real glasses.
- Demo: /home/claude/scratch/g2/frontend/imgdemo.html; swipe changes the font size.

## Thinking (checked 2026-11-30)
- Claude 5 models return thinking blocks empty by default ("omitted"). Asking for display "summarized" returns a readable summary; Claude Code's setting is showThinkingSummaries. So we show the real summary, no clipping. Verify it arrives in the CLI's stream-json on the box.

## Fork study: keep, drop, add (2026-11-30)
Keep (do not reinvent):
- backend/src/sessions/claudeProc.ts: drives the claude CLI in stream-json, rides the Max subscription, resume.
- backend sessions store and manager, SSE event stream (events.ts), bearer-token auth.
- even-toolkit helpers: scroll bar, line and separator builders, highlight movement; the one-line collapse of finished tool calls.
Drop:
- The sidebar session list (splitView.ts and its split layout, the session picker screens): replaced by title plus ring swipe.
- OpenAI Whisper (backend/src/transcribe.ts, audio upload): speech-to-text moves to the Nothing Phone.
- dev.sh's Mac, brew, cloudflared tunnel and QR code: Tailscale replaces them.
- truncate-with-ellipsis helpers: the spec wraps instead.
Add:
- Thinking events (claudeProc.ts ignores them today), step grouping between text blocks, subagent nesting via the parent tool call, archive state, the gesture table.

## Simulator (running on the box)
- Even's simulator v0.9.5 under a virtual display, loading the fork's frontend (vite :5173) and backend (:8787), all bound to localhost.
- Its automation API (:9898) sends up, down, click, double click, long press and returns 576x288 screenshots, so Claude can drive and check the HUD itself. Start script: ~/scratch/g2/sim-up.sh (claude user).
