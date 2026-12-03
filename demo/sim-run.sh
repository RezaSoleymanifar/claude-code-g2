#!/bin/bash
# G2 dev stack, run in the foreground by the g2-sim user service (systemd restarts it if any piece exits).
# backend 127.0.0.1:8787, vite 5173, Xvfb :77, simulator (automation 9898), x11vnc 5977, noVNC 6081 (Caddy: tailnet :8091)
export PATH=$HOME/.local/sim/node_modules/.bin:/usr/bin:/bin
cd "$(dirname "$0")"
rm -f /tmp/.X77-lock /tmp/.X11-unix/X77
Xvfb :77 -screen 0 1400x1000x24 -nolisten tcp & sleep 1
(cd backend && PORT=8787 exec bun src/index.ts) &
(cd frontend && exec bunx vite --port 5173 --host 127.0.0.1 --strictPort) &
for i in $(seq 1 30); do curl -s -o /dev/null 127.0.0.1:5173 && break; sleep 1; done
DISPLAY=:77 $HOME/.local/sim/node_modules/@evenrealities/sim-linux-x64/bin/evenhub-simulator "${SIM_URL:-http://127.0.0.1:5173/demo.html}" --automation-port 9898 --no-aid &
sleep 3
x11vnc -display :77 -clip 620x350+695+88 -localhost -rfbport 5977 -nopw -forever -shared -quiet &
websockify --web /usr/share/novnc 127.0.0.1:6081 127.0.0.1:5977 &
wait -n
echo "g2-sim: a piece exited, restarting the stack" >&2
kill 0
