# HUD navigation: dots, scroll, dig, back

Reza's design, 2026-11-30. Mockups were built in chat.

## Layout (one shared 576x288 display, zero padding)
- Top: title of the current conversation (its first line), centered, above a dot bar.
- Dot bar: one dot per conversation, oldest left, newest right; current dot enlarged. Fixed-size trailing window (about 7 dots) that slides with the cursor. Switching conversation changes the title and everything on screen.
- Left pane: the transcript, with a thin vertical scroll bar on its left edge (top = oldest, bottom = newest, like the phone app).
- Right pane: the focused tool call, opened one level.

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
- Firmware font is fixed (no font-size property). Padding goes to 0. Option for later: render a tiny custom font as up to four 288x144 images (tiles the full screen), only for static pages dug into, since image updates are slow and serial.
- Reuse from this fork: scrollBar(), the split layout, the sliding session window (PR #1), the one-line collapse of finished tool calls.
