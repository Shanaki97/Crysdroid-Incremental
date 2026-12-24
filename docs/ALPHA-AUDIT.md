# Mana Age alpha audit (0.1.0)
Scope: repository game data, economy, engine, resource/action/research/building/upgrade modules, modifiers, saves, offline production, UI, tests and deployment. No balancing values altered.
## Simulation
Run npm run simulate. Assumptions: 2 clicks/second for active; idle clicks only until first hut; no time spent navigating; fixed purchase order; continuous passive production while waiting. First hut 156.5s in both; 10 huts 330.5s active / 1000.5s idle; Mana Well 831s / 2188.5s. This is a reproducible scenario, not human playtest or optimal route.
Storage ceilings with base capacity including successive Pentagram/Crystal/Orb/Well: 44/47/53/60/65 huts, respectively. Final 65 fully upgraded huts yield 104 Mana/s, capacity 12125, next price 12259. Pylon/Totem intentionally locked; Chamber deferred. No new content.
## Fixes
- Render on simulation ticks rather than every animation frame, retain immediate action and lifecycle rendering. Reuse number formatter and avoid redundant text updates.
- Protect modified live state against offline restore and prevent stale external-save events from restarting active simulation. Preserve exact balance at zero elapsed time; revalidate capacities before offline calculation.
- Progress hints, research/upgrade progress counts, mobile spacing.
- Versioned content-hash release asset paths, test-gated Pages workflow, release manifest. Settings > Pages > Source: GitHub Actions is required. Run workflow manually if connector pushes do not trigger it. Branch publishing remains possible but does not use the hashed build. Check release.json and Actions status.
- Isolated dev/index.html sandbox (independent resource store; no persistence), CLI simulation. Development sandbox excluded from Pages artifact.
## Limitations
No real browser or live deployment verification in connector-side logic tests. LocalStorage has no atomic cross-tab compare-and-swap; one tab recommended. No cloud save or anti-cheat. User still needs to enable Actions publishing and run workflow. Manual pause policy and schema 1 remain unchanged. Technical render optimizations are not browser performance benchmarks.
