# HUD demo

Prototype of the glasses HUD from docs/hud-navigation.md, run in Even's simulator on the box.

- demo.html + src/demo.ts: one full-width screen, three levels (chat, status line, tool call). Copy both into frontend/ to run.
- imgdemo.html + src/imgdemo.ts: 12px image pages.
- sim-run.sh: runs backend, vite, the simulator under Xvfb and the noVNC live view (box service g2-sim, tailnet :8091).
- tools/convert_claudeai.py, tools/convert.py: claude.ai and Claude Code transcripts to the universal taxonomy. Output contains private chats: keep it in ~/data/cyborg/g2-concepts, never in this repo.
- tools/vnc_check.py: end-to-end check of the live view (pulls one real frame over the WebSocket).
