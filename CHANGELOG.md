# Changelog
## 0.1.0 — Phase 010
- Mana Age playable alpha: economy simulation, bottleneck audit and compatibility checks.
- Fixed stale-tab resume and offline live-state rollback; preserve zero-time balances.
- Reduced render frequency to simulation ticks, improved progress guidance and readability.
- Added isolated development sandbox, simulation CLI, versioned Pages build and test-gated deployment workflow.
- No balancing changes, new resources, research or gameplay content.

## 0.0.9 — Phase 009
- Added timestamp-based passive offline generation (100%, configurable 8-hour cap), storage limits and welcome-back summary.
- Checkpoint balances and timestamps before awarding rewards; protect future timestamps and reject stale local writes when detected.
- Added hidden-tab/pagehide and return handling without duplicate claims, and preserved schema 1; imports do not grant historical offline gain.
- Added offline regression tests. No cloud saving.

## 0.0.8 — Phase 008
- Added schema-versioned local saves, startup restore, 15-second autosave, lifecycle saves and manual save.
- Added JSON backup export/import, validation, last-saved indicator and confirmed hard reset.
- Recompute derived effects on restore; reject malformed, unsupported or prerequisite-inconsistent saves without overwriting protected data.
- Added persistence tests. No offline gain or cloud save.

## 0.0.7 — Phase 007
- Added Mana Well and future locked Totem; deferred Mana Chamber pending Wood/Stone cost interpretation.
- Centralized capacity changes and exact rational exponential pricing, with discounts outside the exponent.
- Added ×1, ×10, ×25 and Max bulk purchases, full-cost previews and atomic transactions.
- Added bulk/storage tests; no saves or offline production.

## 0.0.6 — Phase 006
- Added seven one-time upgrades, prerequisite checks, atomic purchases and completion tracking.
- Added four manual Mana bonuses with storage effects, three additive Wisp Hut production bonuses and live UI updates.
- Mana Pylon requires future Pylon Research; Hut upgrades require Wisp Research provisionally; no invented sequential gates.
- Added regression tests and reset integration. No advanced upgrades or persistence.

## 0.0.5 — Phase 005
- Added Wisp Hut definition, research-gated purchases, quantity tracking, next-price scaling and capacity grants.
- Implemented +0.2 Mana/s and +25 max Mana per Wisp Hut; passive production via fixed-step engine.
- Verified workbook cost formula conflict; use floor(base × 1.1^owned) without discounts; future discounts applied outside exponent.
- Added building and production tests and reset integration; no other buildings, upgrades, saves or offline production.

## 0.0.4 — Phase 004
- Added modular research definitions, prerequisite and affordability checks, atomic purchases and completion tracking.
- Added Summoning (150 Mana) and Wisp Research (250 Mana), source references, future unlock metadata and functional Research tab.
- Wisp Hut discovery preview only; no building purchases, production, or saves.
- Added research regression tests and reset integration.

## 0.0.3 — Phase 003
- Added manual action definitions and Gather Mana button across tabs.
- Provisional base gain of 1 Mana per click (unupgraded value unspecified in workbook).
- Added capped transactions, full-storage feedback, and manual action tests.
- No upgrades, research, purchases, passive production or saves.

## 0.0.2 — Phase 002
- Added nine resource definitions from Elementalist Idle.xlsx with source references; Mana base capacity 500; other individual starting limits unresolved.
- Added resource state, visibility, capacity, capped addition, atomic spending and rate reporting.
- Added persistent resource sidebar (Mana only initially), responsive Buildings, Research and Upgrades tabs, and resource tests.
- No gameplay actions, production, research, upgrades, saves or new balancing values finalized.

## 0.0.1 — Phase 001
- Added responsive interface shell, modular ES modules, fixed-step engine and diagnostics.
- Added centralized technical configuration and reserved gameplay/persistence modules.
- Added asset directories, deterministic engine smoke test, and local/GitHub Pages setup instructions.
- No gameplay mechanics, lore, save system or offline progression finalized.
