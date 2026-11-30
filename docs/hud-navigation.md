# HUD navigation: dots, scroll, dig, back

Reza's design, 2026-11-30. Mockups were built in chat.

## Layout (one shared 576x288 display, zero padding)
- Top: title of the current conversation (its first line), centered. Nothing else: no dot bar (removed 2026-11-30).
- Left pane: the transcript, with a thin vertical scroll bar on its left edge (top = oldest, bottom = newest, like the phone app).
- Right pane: the focused tool call, opened one level.

## Conversations and archive (decided 2026-11-30)
- R1 ring swipe moves to the next/previous conversation; switching changes the title and everything on screen. The temple swipe stays for scrolling.
- Each conversation updates live and opens on its last message. If you had scrolled back up, it resumes from that remembered position instead.
- One archive toggle: in the normal view it archives the current conversation (it leaves the rotation); in the archive view it unarchives it (it returns to the rotation).
- Archive view: archived conversations, searchable, same layout.
- The left vertical scroll bar stays, everywhere: one universal structure.

## Universal message taxonomy (decided 2026-11-30)
Every Claude client (Messages API, Agent SDK, Claude Code stream-json, claude.ai, this fork) reduces to one shape, so the HUD is built on it and any client plugs in through an adapter:
- Conversation = ordered turns. Turn = user message, then a run of two block kinds alternating:
  - Text block: prose. Renders inline on the left.
  - Step group: one self-updating line on the left covering everything between two text blocks (thinking and tool calls alike). Digging opens a flat chain of events on the right, updating live, like the phone app. A thinking event shows an excerpt. A tool call event digs deeper (its input, its output, and a subagent's own chain).
- Failed steps are open by default.

## Gestures
- Inputs: temple L and R and the R1 ring each report tap, double tap, swipe up/down, tagged by source; head motion (IMU) is available too.
- No true holds: events are discrete. A combo is two events from different sources within a short window (e.g. ring tap plus temple swipe).
- Head motion: counts only when armed by a ring tap (about a 2 second window, length tunable); tilts outside the window are ignored, so walking and turning cause no false triggers.
- Our app timestamps every event, so custom gestures (sequences, timed combos, per-source meanings) are ours to define in one gesture table. Each timing window delays the plain gesture it shares a prefix with, so keep the table small.

## The whole logic
- Swipe down/up: move through the current level. The cursor stops on each tool call (anything diggable) in the current 10-line page; when none are left, it jumps a whole page (10 lines).
- Focusing a tool call auto-previews it one level deep in the right pane. No tap needed.
- Dig (tap): enter the focused item. The right pane shows that level in 10-line pages; the same swipe rule applies at every depth. Depth is unlimited because only one level renders.
- Back (double tap): pop one level. At the root it does nothing.
- Breadcrumb at the top of the right pane: `› … › parent › current  page/total`; older levels collapse to `…`.
- Errors (failed tool calls) are open by default.
- Long lines wrap; never truncate with an ellipsis. No sideways scrolling.

## Constraints and reuse
- The G2 temple only gives swipe up/down, tap, double tap. Conversation switching needs the R1 ring or a mode.
- Firmware font is fixed: 27px lines, so 10 lines at zero padding, about 95 characters wide.

## Rendering: text and images mixed (decided 2026-11-30)
- Live stream (text and tool calls): native text, 10 lines, instant updates; depth 1 only, each tool call as a one-line summary.
- Everything deeper is image pages, with no depth limit. Dug-into pages (diffs, files, long output): our own 12px font rendered as image tiles (four 288x144 tiles fill the screen), 24 lines by about 96 characters. Each page costs roughly a second to draw, fine for paging, not for streaming.
- Very long output can still hand off to the phone.
- Reuse from this fork: scrollBar(), the split layout, the one-line collapse of finished tool calls.
