# HUD navigation: dots, scroll, dig, back

Reza's design, 2026-11-30. Mockups were built in chat.

## Layout (one shared 576x288 display; updated 2026-12-01)
- One full-width screen, no split: both eyes see the same image.
- Everything is drawn by us as image tiles (four 288x144 tiles), not firmware text, so font, size, spacing and margins are ours.
- Top: the title line. Left edge: recency dots, then a thin scroll bar. The rest: the current level.
- Ultra tight: smallest margins and gaps that still keep separation (title strip about 16px; boxes reach 1px from the right edge; 5px between blocks, 3px side and 1px top/bottom padding inside boxes, 2px between a step's intent line and its box). Nothing overlaps.
- One universal text size everywhere (about 15 lines a screen): conversation, steps, tool input and output alike. He changes it by talking to Claude ("bigger", "smaller"), never through a control.
- Pages: a conversation is paged from its newest line backwards, so the last page is always full.
- Live prototype of all of this: the "G2 HUD Simulator" artifact in claude.ai (built 2026-12-01).

## Conversations and folders (decided 2026-11-30, revised 2026-12-01)
- Three folders: Active, Pinned, Archived. Title mark: ● Active, ★ Pinned, ○ Archived. Same model as his Claude phone app.
- R1 ring swipe moves to the next/previous conversation in the current folder; switching changes the title and everything on screen. The temple swipe stays for scrolling.
- Each conversation updates live and opens on its last message; if he had scrolled up or dug in, it resumes exactly there. Nothing ever snaps him back to a parent level.
- Archive and pin are mirror toggles: archive (Active or Pinned to Archived, Archived back to Active); pin (to Pinned, Pinned back to Active). The chat leaves the folder he is in and he lands on the next most recent one there. No catalog screen: the catalog is invisible.
- A third gesture steps through the folders.
- Archived is searchable, same layout.
- Titles: Claude Code's own session title; a hook re-titles every 10 messages, and only when the topic moved.

## Voice input (decided 2026-12-01, revised same day)
One prompt area at the bottom; every voice source appends to it; nothing is sent until he presses a send key. It grows as text arrives and keeps going down like the phone: no fixed-size box.
- Glasses mic (main input): temple long press starts and stops listening (decided 2026-12-01; plain tap stays dig; no wake phrase: always-listening drains the batteries).
- While listening, text appears live, word by word, from speech-to-text on the Nothing Phone. Words that arrive faster than the display refreshes are buffered; each refresh shows everything so far.
- He can keep navigating while talking (scroll, dig, switch conversations with the R1 ring); the dictation keeps accumulating in the prompt.
- Claude's replies render block by block, not word by word (saves glasses battery).
- Ring (fallback, for discreet or loud places, and for pointing at code: navigate to a piece of code, then speak about it). Ring speech shows on the glasses as excerpts, one block per clip, appended to the prompt; it never auto-sends.
- Rings (decided 2026-12-01): one ring per job, easier on the mind. Even R1 navigates (touch tap, scroll, long press; about 4 days per charge). Pebble Index 01 ($75, battery lasts years) is the voice ring: not live; the Pebble app runs in "Webhook only" mode and posts audio plus its on-phone transcript to the box after each clip.
- Rejected: OpenZilo Q ($169) as a single ring for both jobs. It is open and streams live audio, but has no touch surface (navigation by wrist motion through the phone) and lasts about 17 hours with motion sensing on.

## Look and feel (decided 2026-12-01)
- His messages: a full-width box, left-aligned text (not right-aligned like the phone; uses the width).
- Claude's replies: plain paragraphs, no box.
- No empty lines between messages; only blank lines that are inside a message's own text.
- Even padding inside boxes (top equals bottom); one left edge for boxed and plain text.
- A box cut by the page edge stays open on that side, so it reads as continuing.
- Step lines and tool lines in the conversation: no box; dimmer grey than chat, so they never look like the conversation.
- Selected item: a single line inverts (solid green, black text); a boxed step lights its whole box instead. The icon bounces once, then rests.
- Icons: our own small cartoon pixel icons, one per kind of step: command (terminal), read (eye), edit (pencil), create file (page with +), search files (magnifier), web search (globe), fetch (download arrow), thinking (brain), subagent (space invader), plan (checklist), writing the reply (pen), done (check), failed (cross), waiting on you (raised hand), connector tool (plug), browser action (pointer), image (picture). Reference sheet: the "G2 Step Icons" artifact (2026-12-02).
- Each icon has a one-shot cartoon animation (eye blinks, invader marches, globe spins, arrow drops into the tray, hand waves). It plays when its status line updates or when its line is selected, and it is the same at levels 1, 2 and 3. A status line shows the icon of its newest step. Claude Code's ⏺ and ⎿ markers: not used.
- Web search output looks like web results: each result's title, then its address. Fetch shows the page address as its input.
- Fonts: Atkinson Hyperlegible Next for prose; Atkinson Hyperlegible Mono for steps and code, at the same size and as heavy as the chat text (thin code fonts are illegible). Smooth (16 greys, not crisp on/off pixels).
- Voice prompt: a box at the bottom; a pulsing mic icon while he talks; words appear as speech-to-text returns them.
- Recency dots: one per chat in the current folder, current one larger, centered vertically and growing both ways up to the screen edges.
- Animations: allowed, flamboyant where it helps (popping icons), but one-shot and small: every changed frame is a Bluetooth tile send. No continuous full-screen animation; smooth full-screen motion like Even's own firmware UI is not available to apps.

## Title line (decided 2026-12-01)
- Folder mark, conversation title, context-window use (e.g. 62%), and recency rank in the folder (1/n = newest).
- Dug in: breadcrumb (older levels collapse to …), rank and page.
- Notifications he opts into (a text and the like) show here. The Even Hub SDK gives apps no notification feed, so we hand-roll a notification center: the Nothing Phone's notification listener feeds it, filtered to what he chooses.

## Status line and steps (decided 2026-12-01)
- Status line: no box. Shows only the newest stream event, one at a time: thinking summary, a tool's short plain label (Claude's tool description), a subagent and its step count, plan progress, the reply being written, then result stats once (steps, time, tokens). Then it collapses into a one-line summary and the reply lands below. Nothing lingers.
- Finished status line: the newest step's icon, the step count, the last few tools used (oldest to newest), and "failed" only when the newest step failed.
- Scrolling stays page by page (a third-of-a-page step was tried and rejected, 2026-12-02).
- It changes only when a new event arrives. While Claude works, the working step's icon plays, rests about 1 second, plays again, at every level (live status line, the running step's box in level 2, that step in level 3). Rest frames cost nothing (unchanged tiles are not resent). No moving gradient sweep across the line: it would redraw both tiles the line spans every frame.
- Level 2 (dig into a status line): every step in one chain. Scrolling stops only on tool calls, as in level 1; thinking is plain text, no styling, never a stop.
- Each tool call is a box with a very faint shade (about 60% of the dimmest grey level, by lighting 3 of every 5 pixels) and a dim outline; the one under the cursor gets a stronger shade and a bright outline. Text inside is never inverted.
- Each step's intent (Claude's short label) is plain text right above its box, outside it, no styling; the box follows immediately.
- Inside a box: the exact file name first (code edits only; the step's icon sits on that line, never on the diff); then the input after the step's icon (exactly what Claude Code ran, or the diff), wrapped lines starting at the left edge; then the output, exactly what came back, every line starting with a > marker (like a console's output), markers and text aligned in one column, set in italic (an obviously different face from the input). No word labels, rules, bands or bars.
- Code, diffs and output are bright and as heavy as chat text; output uses the chat font. Each clipped to its first 5 lines, then "… +N lines".
- Boxes never overlap; a clear gap separates them.
- Level 3 (tap a step): only that step's input and output, unclipped. Scrolling stays inside it and never moves to another step; back returns to level 2 on the same step. No deeper level.
- Thinking steps: always shown (∴, no box), from the requested thinking summaries.
- Subagents: their own steps listed inside their box.
- Diffs (Edit steps): drawn by us from the old and new text in the stream: removed lines dim and struck, added lines bright and bold, unchanged lines mid. Later: a pair-programming mode that shows diffs inline in the conversation.
- Code: syntax highlighting as brightness (keywords brightest, strings and numbers bright, punctuation dim, comments dimmest).

## Stream options: always on (decided 2026-12-01)
- Requested when the app starts Claude Code (claude -p with stream-json, or the Agent SDK): thinking summaries, partial messages (word by word), tool descriptions, subagent parent tagging, to-do events, result stats. Verify exact flag names when building.
- Auto-compaction at 50% context (decided 2026-12-02): when a conversation's context use reaches 50%, the app compacts it automatically, earlier than Claude Code's own trigger, to keep replies sharp. The compaction shows as a step and the title's % drops.
- Claude Code emits one JSON event per line as things happen, so the status line updates many times per response; reopening a chat replays its saved session file.

## Not built yet: rules, gaps and open decisions (from the 2026-12-01/02 design session)
Nothing from Claude Code's output may be dropped. Two rules make that true:
- Any event the HUD does not recognize still shows as a generic step (connector icon) with its raw text.
- A test replays real saved sessions (stream-json) and checks every event lands on screen somewhere.

Events still to design:
- Permission prompts and questions to him: a "waiting on you" step (raised-hand icon); how he answers from the ring is open.
- Error notices (rate limits, interrupted or cancelled runs) and hook output.
- Compaction: Claude Code compacts the conversation automatically (and on /compact); the stream sends a compact_boundary system message (trigger auto or manual, tokens before). Show it as a step and update the context % in the title.
- Background jobs and their updates.
- Images inside tool results (show as an image tile).
- Subagents: level 3 shows the agent's input and final output; its inner steps' outputs are not shown yet.
- Replies containing tables or code blocks (the demo shows plain text).
- Very long output: hand off to the phone.

Open decisions:
- Voice: this session called the Pebble ring his go-to for Claude Code; the Voice input section says glasses mic first, ring as fallback. Settle which wins.
- Which ring press sends the prompt; which gestures archive, pin and step through folders.
- Battery: measure on the real glasses over a full day of Claude Code use, including the icon replay (plays, rests 1 s) and full-page redraws.

Device criteria (from the MIRA comparison, 2026-12-02): all-day battery at minimum, Android support (his phone is a Nothing Phone), and full pixel control (custom fonts, images anywhere). MIRA failed all three: iPhone only, about 4 hours in a real review, four built-in fonts and 32 KiB of image memory. G2: about 2 days claimed, about 3 days of light use in a review, case holds 7 recharges; our heavier redraw load is unmeasured.

Known limits: claude.ai's own fonts are licensed and can't be used; emoji lose their color on the glasses, hence our own icons; smooth full-screen animation like Even's firmware UI is not available to apps.

Demo note: the "G2 HUD Simulator" artifact uses partly reconstructed data (one chat is a hand-written recap; some edits that ran as scripts are shown as diffs). The real app shows Claude Code's actual events.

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

## The whole logic (updated 2026-12-01)
- Swipe down/up: move through the current level. The cursor stops on each diggable item on the current page; when none are left, it jumps a whole page.
- Dig (tap): on a status line, opens its steps (level 2); on a step, opens that step alone (level 3).
- Back (double tap): pop one level. At the root it does nothing.
- Errors (failed tool calls) are open by default.
- Long lines wrap; never truncate with an ellipsis. No sideways scrolling.

## Constraints and reuse
- The G2 temple only gives swipe up/down, tap, double tap. Conversation switching needs the R1 ring or a mode.
- Firmware font is fixed: 27px lines, so 10 lines at zero padding, about 95 characters wide.

## Rendering (decided 2026-11-30, revised 2026-12-01)
- Everything is image tiles, including the live conversation; native firmware text is no longer used (fixed font, 10 lines).
- Only changed tiles are resent (even-toolkit hashes tiles and skips unchanged ones); a small animation costs one tile, a full redraw four.
- Very long output can still hand off to the phone.

## Images as text: spike result (simulator, 2026-12-01)
- Text drawn into four 288x144 image tiles (16-level grey PNG) renders correctly; four tiles draw in about 60 to 190 ms in the simulator.
- Lines per screen, monospace, 1px line gap: 8px 32x115, 9px 28x115, 10px 26x96, 11px 24x82, 12px 22x82 (native firmware text: 10 lines).
- So font size, line gap and margins are ours to set. Still to check: readability and draw time on the real glasses.
- Demo: demo/imgdemo.html; swipe changes the font size.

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
- Its automation API (:9898) sends up, down, click, double click, long press and returns 576x288 screenshots, so Claude can drive and check the HUD itself. Runs as the box service g2-sim (claude user); code in demo/.

## Concepts (visual record)
- G2 HUD Simulator (claude.ai artifact, the main prototype): https://claude.ai/artifact/QU1LscJY2wXPfHqXNs9UV4
- G2 Step Icons (icon sheet): https://claude.ai/artifact/27f5sUZqp1X2AQdxmLjqRf
- G2 Claude Preview (first mockup, split layout, since dropped): https://claude.ai/artifact/H4ryNuseDDz5noRRxcpxdU
- Screenshots of the simulator on real chats, and the demo's chat data: ~/data/cyborg/g2-concepts on the box (private: they show real chats, so they stay out of this public repo).
- Demo code: demo/ (see demo/README.md).
