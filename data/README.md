# Gameplay data
Resource definitions are sourced from Elementalist Idle.xlsx, Overall!A3:A19 (odd rows). Mana's base capacity is 500 from Creature Calculation!B4:B5 ("Max Base"), used in its Mana Max formula B3. The same base appears in the general Max Storage calculation B1, but the workbook does not explicitly establish independent initial caps for each other resource; they remain null until approved.

All resources start at zero with zero rates as a neutral development state, not a finalized starting balance. Only Mana is initially visible per Phase 002. Other content databases will be introduced when their mechanics are approved. No building costs, research costs, or upgrade effects are imported or active in this phase.

## Manual actions (Phase 003)
Overall!B3 names Gather Mana. Overall!D4:F7 and D53:F53 list future upgrades; their effects are not applied. No unupgraded click value is specified, so data/actions.js uses 1 Mana per click as an explicitly provisional test value.

## Research (Phase 004)
Overall!H3:K5: Summoning, 150 Mana, no prerequisite; unlocks Wisp, Treant and Golem Research. Overall!H7:K7: Wisp Research, 250 Mana, requires Summoning, unlocks Wisp Hut. Only Summoning and Wisp Research are implemented. Unlock metadata does not enable building purchases or future research. Immediate completion and visible locked cards are provisional interface decisions; workbook has no research duration.

## Buildings (Phase 005)
Overall!M3:P3 lists Wisp Hut, 25 Mana, +0.2 Mana/s and no upkeep. Overall!H7:K7 unlocks it after Wisp Research. Creature Calculation!E6:G6 specifies +25 max Mana per hut, B3 includes that capacity, E8 and F11 confirm base price and output. B32 and B38 specify base growth 1.1. G8 uses FLOOR(E8*(E10^F8),1) with E10=1.1*0.9, producing decreasing costs; B41 instead uses FLOOR(B37*(B38^B36)*B39,1), applying a discount outside the exponent. Overall!D35:F35 lists Totem's 0.9 cost modifier. Use B41 structure without the unavailable discount: floor(25 × 1.1^owned). Cost is based on current owned quantity; first purchase is 25. Upgrades and discount effects remain deferred.

## Upgrades (Phase 006)
Overall!D4:F7: Mana Pentagram 100/+1 per click, Mana Crystal 500/+2, Mana Orb 2500/+4, Mana Pylon 10000/+8. Creature Calculation!A17:C19 and A21:C21: additive storage +500, +1500, +3000, +10000. Overall!H23:K24 explicitly unlocks Mana Pylon via Pylon Research (not implemented). Overall!D10:F12 and Creature Calculation!E12:G14: Hut Upgrade 1/2/3 cost 200/750/3000, add 0.2/0.4/0.8 Mana/s per hut; no listed storage bonuses. Calculation uses SUM(F11:F16), so hut bonuses stack additively. Manual bonuses are interpreted as additive with provisional base +1. No previous-tier prerequisites are specified, so none are enforced. Wisp Research gate for hut upgrades is a provisional category rule; owning a hut is not required. No research is invented for other manual upgrades.
