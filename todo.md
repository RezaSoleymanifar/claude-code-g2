# claude-code-g2 to-do

- [ ] Rewrite the glasses HUD for dots, scroll, dig and back (spec in docs/hud-navigation.md); reuse the fork's scroll bar, split layout and sliding session window; replace its sidebar.
- [ ] Replace OpenAI Whisper with speech-to-text on the Nothing Phone, fed by the glasses mic or the Pebble Index ring.
- [ ] Check image-tile text on the real glasses: smallest readable font size and time per page (simulator spike works, see docs/hud-navigation.md).
- [ ] Measure the native line count at zero padding and set the page size to it.
- [ ] Move the glasses backend onto the shared harness (~/harness, its DESIGN.md and todo.md): keep the frontend; the harness replaces the backend's claude driver and session store.
