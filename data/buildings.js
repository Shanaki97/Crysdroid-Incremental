// Phase 005: only Wisp Hut. No upkeep or upgrade modifiers are active.
export const BUILDING_DEFINITIONS = Object.freeze([
  {
    "id": "wisp-hut",
    "name": "Wisp Hut",
    "requiredResearch": "wisp-research",
    "baseCost": {
      "mana": 25
    },
    "costGrowth": 1.1,
    "production": {
      "mana": 0.2
    },
    "capacityBonus": {
      "mana": 25
    },
    "source": "Overall!M3:P3; Overall!H7:K7; Creature Calculation!E6:G6, E8, F11, B32, B36:B41"
  }
].map(d=>Object.freeze({...d,baseCost:Object.freeze(d.baseCost),production:Object.freeze(d.production),capacityBonus:Object.freeze(d.capacityBonus)})));
