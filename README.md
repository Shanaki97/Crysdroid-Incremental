# Crysdroid-Incremental
A browser-based incremental game in development.

## v0.0.2 — Phase 002
Resource system and game interface. Nine resource definitions sourced from Elementalist Idle.xlsx; Mana is the only initially visible resource. See [data documentation](data/README.md) for exact workbook references and unresolved capacities. Zero starting amounts and rates are development defaults, not approved balance.

## Run
Use GitHub Pages (Settings > Pages > Deploy from a branch > main > / (root)), or serve the repository locally using `python -m http.server 8000` and open http://localhost:8000. ES modules require HTTP rather than opening index.html directly.

## Architecture
- index.html / style.css: responsive resource sidebar and Buildings, Research, Upgrades tabs.
- data/resources.js: immutable resource definitions.
- js/game.js: bootstrap and lifecycle.
- js/engine.js: fixed-step simulation and diagnostics.
- js/config.js: version and timing settings.
- js/resources.js: resource state, visibility, capacity, additions, atomic spending, rate reporting.
- js/ui.js: DOM rendering and accessible tab navigation.
- js/production.js, js/upgrades.js: reserved system hooks; js/save.js: reserved persistence schema.
- assets/: reserved custom asset directories.

Resource rates are metadata only: no automatic generation or consumption is active. Resources with unknown capacity cannot receive additions until configured. The sidebar stays present during tab navigation; it is not a save system. Engine pauses when page is hidden; resume manually. Development reset restores initial resource state and diagnostics. No actions, building purchases, research, upgrades, lore changes or saves.

## Test
With Node.js installed, run `npm test` (no dependencies to install). Browser smoke test: verify Mana 0 / 500, no other visible resources, all three tabs work without changing the sidebar, keyboard arrows navigate tabs, no purchase or gather actions, diagnostic ticks run and pause/reset, and mobile layout fits.
