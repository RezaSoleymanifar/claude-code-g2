# claude-code-g2 to-do

- [ ] Rewrite the glasses HUD for dots, scroll, dig and back (spec in docs/hud-navigation.md); reuse the fork's scroll bar, split layout and sliding session window; replace its sidebar.
- [ ] Move the backend from the Mac to the box; keep its claude CLI driver, sessions, resume, live streaming and auth; phone reaches it over Tailscale.
- [ ] Replace OpenAI Whisper with speech-to-text on the Nothing Phone, fed by the glasses mic or the Pebble Index ring.
- [ ] Check image-tile text on the real glasses: smallest readable font size and time per page (simulator spike works, see docs/hud-navigation.md).
- [ ] Measure the native line count at zero padding and set the page size to it.
- [ ] Glasses harness: rebuild the backend on the Claude Agent SDK (knobs: ~/vault/notes/claude-agent-sdk-knobs.md).
  - Keep: the whole frontend (glass screens, splitView, audio, store, api), backend index.ts (HTTP + SSE push to the phone), events.ts (adapt to SDK messages), auth.ts, config.ts.
  - Replace: backend/src/sessions/claudeProc.ts (spawns claude -p and parses stream-json by hand) and sessions/store.ts + most of manager.ts (own JSON session store) with SDK sessions (list, resume, fork, rename).
  - Auto-compact each conversation at 50% context (spec: docs/hud-navigation.md, Stream options).
  - Add from the SDK: word-by-word streaming (include_partial_messages), approvals through can_use_tool shown on the existing confirming screen, a glasses-only system prompt, the box gateway as MCP tools, fixed 10-line text blocks paged by the app, session titles carrying the device name so search finds them.
