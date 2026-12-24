# Crysdroid-Incremental
A browser-based incremental game in development.

## v0.0.1 — Phase 001
Technical foundation only. Gameplay and lore are not finalized.

## Run
Use GitHub Pages (Settings > Pages > Deploy from a branch > main > / (root)), or serve the repository locally using `python -m http.server 8000` and open http://localhost:8000. ES modules require HTTP rather than opening index.html directly.

## Architecture
- index.html / style.css: responsive interface.
- js/game.js: bootstrap and lifecycle.
- js/engine.js: fixed-step simulation and diagnostics.
- js/config.js: version and timing settings.
- js/ui.js: DOM rendering and controls.
- js/resources.js, production.js, upgrades.js: empty system hooks.
- js/save.js: reserved persistence schema.
- assets/: reserved custom asset directories.
- tests/engine.test.js: deterministic engine smoke test.

The engine pauses when the page is hidden; resume manually. Session time represents simulated time, not wall-clock time. Timing and interface are provisional. No offline progression or saves yet.

## Test
With Node.js installed, run `npm test` (no dependencies to install). For browser testing, open the served page, verify version and running status, observe ticks increase, pause and confirm ticks stop, resume, reset diagnostics, and check mobile layout and browser console.
