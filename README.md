# Crysdroid-Incremental
A browser-based incremental game in development.

## v0.1.0 — Phase 010: Mana Age playable alpha
Consolidates Mana economy and schema 1 compatibility without changing balance. See [alpha audit](docs/ALPHA-AUDIT.md). Run npm test, npm run simulate, or open /dev/index.html on a local HTTP server for an isolated in-memory sandbox. To publish the tested, cache-busted site, select Settings > Pages > Source > GitHub Actions, then Actions > Test and deploy Pages > Run workflow (main). npm run build:pages generates _site and release.json; only game assets are published. No Wood/Stone or advanced systems added.

## v0.0.9 — Phase 009
Offline production is 100% of passive rates for up to 8 hours per continuous absence (configurable in js/config.js), limited by remaining storage. Local saves from 0.0.8 retain schema 1. Startup and return from a hidden tab calculate from the saved timestamp; checkpoint balances and timestamp together before displaying a reward. No manual-click gains, construction, research or purchases while away. Future timestamps earn nothing and the timestamp high-water mark is preserved until the clock catches up. Invalid timestamps remain protected by existing save validation. Imports restore exact balances without offline rewards. An explicit manual pause stops active simulation but not a subsequent hidden/closed absence. Hidden/pagehide events share one checkpoint; returning resumes active simulation only if it was running before hiding. A failed checkpoint grants no offline reward. Local storage comparison rejects stale-tab writes when detected; simultaneous tabs are not a fully transactional multiplayer system. Prefer one tab; local saves and browser clocks are not tamper-proof. No cloud save.

## v0.0.8 — Phase 008
Local browser saves use schema 1 and the key crysdroid-incremental.save. Auto-load on startup; auto-save every 15 seconds while visible and when hiding/leaving the page. Manual save, JSON export/import, timestamp indicator and confirmed hard reset. The save stores all nine balances, completed research and upgrades, building quantities, schema/game version and timestamp. Capacity, production, discounts and click bonuses are recalculated from current definitions; no offline gain. Invalid or unsupported saved data is preserved and automatic/manual saving is blocked until a valid import or confirmed hard reset. Import validates before replacing progress; if local write fails, progress is unchanged. Browser storage is origin/browser-profile specific; use export backups before clearing site data. Reset deletes old progress; subsequent auto-save may create a new empty save. Multiple open tabs are not coordinated (last save wins). No cloud sync.

## v0.0.7 — Phase 007
Mana Well: 5,000 Mana, +5,000 max Mana, no explicit prerequisite. Mana Chamber deferred (ambiguous Wood/Stone cost and unavailable resources). Totem: 700 Wood, 0.9 building cost factor, locked until Wood Research. Shared capacity quotes and exact per-unit rounded exponential cost calculation. ×1/×10/×25 are all-or-nothing; Max buys the largest affordable count using current balances, without future production. No save/offline changes.

## v0.0.6 — Phase 006
Seven one-time upgrades, additive manual and per-hut production bonuses, and four Mana storage bonuses. Mana Pylon requires future Pylon Research and remains locked. Hut upgrades require Wisp Research (provisional category gate); no sequential upgrade prerequisites are specified in the workbook, so none are added. Base click gain remains provisional +1. Reset clears purchases and effects. No saves/offline gain.

## v0.0.5 — Phase 005
Wisp Hut is revealed after Wisp Research. Base cost 25 Mana; next cost floor(25 × 1.1^owned), no active discounts. Each hut grants +0.2 Mana/s and +25 maximum Mana. No upkeep. Production runs on the existing 100 ms fixed-step engine while active; manual pause and hidden tabs stop production; resume manually. Reset restores resources, research, quantities and rates. No saves or offline gain.

## v0.0.4 — Phase 004
Research is an instant, one-time purchase (provisional interaction timing). Summoning costs 150 Mana; Wisp Research costs 250 Mana and requires Summoning. Wisp Hut discovery is tracked, but purchasing and production are not implemented. Treant/Golem research unlocks are recorded as future content. Reset clears research; no persistence yet.

## v0.0.3 — Phase 003
Gather Mana is the first manual action. Provisional base gain: 1 Mana per click in data/actions.js; Overall!B3 names the action but does not specify its unupgraded gain. Mana starts at 0 / 500. The button is disabled at capacity and reenabled after spending or reset. Manual actions are independent of simulation pause. No automatic production or persistence.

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
- data/buildings.js / js/buildings.js: building definitions, costs, purchases and counts.
- js/production.js: active-session automated generation; data/upgrades.js / js/upgrades.js provide upgrade definitions and effects; js/save.js handles versioned local persistence and validated backups; js/offline.js computes capped offline rewards.
- assets/: reserved custom asset directories.

Resource rates report nominal building generation; no upkeep is active. Resources with unknown capacity cannot receive additions until configured. The sidebar stays present during tab navigation. Engine pauses when page is hidden; offline progress is applied on return. Development reset restores initial resource state and diagnostics. No lore changes.

## Test
With Node.js installed, run `npm test` (no dependencies to install). Browser smoke test: verify Mana 0 / 500, no other visible resources, all three tabs work without changing the sidebar, keyboard arrows navigate tabs, Gather Mana works across tabs; complete Summoning and Wisp Research, buy Wisp Huts, confirm increasing costs and capacity, observe production, pause/resume/reset and check mobile layout.
