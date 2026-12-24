// Workbook values; no invented tier-to-tier prerequisites. Wisp Hut category requires Wisp Research as a provisional gate.
export const UPGRADE_DEFINITIONS = Object.freeze([
  {
    "id": "mana-pentagram",
    "name": "Mana Pentagram",
    "category": "Gather Mana",
    "cost": {
      "mana": 100
    },
    "requiredResearch": null,
    "prerequisites": [],
    "manualBonus": {
      "gather-mana": 1
    },
    "buildingBonus": {},
    "capacityBonus": {
      "mana": 500
    },
    "source": "Overall!D4:F4; Creature Calculation!A17:C17"
  },
  {
    "id": "mana-crystal",
    "name": "Mana Crystal",
    "category": "Gather Mana",
    "cost": {
      "mana": 500
    },
    "requiredResearch": null,
    "prerequisites": [],
    "manualBonus": {
      "gather-mana": 2
    },
    "buildingBonus": {},
    "capacityBonus": {
      "mana": 1500
    },
    "source": "Overall!D5:F5; Creature Calculation!A18:C18"
  },
  {
    "id": "mana-orb",
    "name": "Mana Orb",
    "category": "Gather Mana",
    "cost": {
      "mana": 2500
    },
    "requiredResearch": null,
    "prerequisites": [],
    "manualBonus": {
      "gather-mana": 4
    },
    "buildingBonus": {},
    "capacityBonus": {
      "mana": 3000
    },
    "source": "Overall!D6:F6; Creature Calculation!A19:C19"
  },
  {
    "id": "mana-pylon",
    "name": "Mana Pylon",
    "category": "Gather Mana",
    "cost": {
      "mana": 10000
    },
    "requiredResearch": "pylon-research",
    "prerequisites": [],
    "manualBonus": {
      "gather-mana": 8
    },
    "buildingBonus": {},
    "capacityBonus": {
      "mana": 10000
    },
    "source": "Overall!D7:F7; Creature Calculation!A21:C21; Overall!H23:K24"
  },
  {
    "id": "hut-upgrade-1",
    "name": "Hut Upgrade 1",
    "category": "Wisp Hut",
    "cost": {
      "mana": 200
    },
    "requiredResearch": "wisp-research",
    "prerequisites": [],
    "manualBonus": {},
    "buildingBonus": {
      "wisp-hut": {
        "mana": 0.2
      }
    },
    "capacityBonus": {},
    "source": "Overall!D10:F10; Creature Calculation!E12:G12; Wisp Research gate inferred"
  },
  {
    "id": "hut-upgrade-2",
    "name": "Hut Upgrade 2",
    "category": "Wisp Hut",
    "cost": {
      "mana": 750
    },
    "requiredResearch": "wisp-research",
    "prerequisites": [],
    "manualBonus": {},
    "buildingBonus": {
      "wisp-hut": {
        "mana": 0.4
      }
    },
    "capacityBonus": {},
    "source": "Overall!D11:F11; Creature Calculation!E13:G13; Wisp Research gate inferred"
  },
  {
    "id": "hut-upgrade-3",
    "name": "Hut Upgrade 3",
    "category": "Wisp Hut",
    "cost": {
      "mana": 3000
    },
    "requiredResearch": "wisp-research",
    "prerequisites": [],
    "manualBonus": {},
    "buildingBonus": {
      "wisp-hut": {
        "mana": 0.8
      }
    },
    "capacityBonus": {},
    "source": "Overall!D12:F12; Creature Calculation!E14:G14; Wisp Research gate inferred"
  },
{
  "id": "mana-well",
  "name": "Mana Well",
  "category": "Mana Storage",
  "cost": {
    "mana": 5000
  },
  "requiredResearch": null,
  "prerequisites": [],
  "manualBonus": {},
  "buildingBonus": {},
  "capacityBonus": {
    "mana": 5000
  },
  "source": "Overall!D90:F90; Creature Calculation!A20:C20"
},
{
  "id": "totem",
  "name": "Totem",
  "category": "Housing",
  "cost": {
    "wood": 700
  },
  "requiredResearch": "wood-research",
  "prerequisites": [],
  "manualBonus": {},
  "buildingBonus": {},
  "capacityBonus": {},
  "buildingCostMultiplier": 0.9,
  "source": "Overall!D35:F35; Overall!H15:K17; Creature Calculation!B39:B41"
}
].map(d=>Object.freeze({...d,cost:Object.freeze(d.cost),prerequisites:Object.freeze(d.prerequisites),manualBonus:Object.freeze(d.manualBonus),buildingBonus:Object.freeze(Object.fromEntries(Object.entries(d.buildingBonus).map(([id,v])=>[id,Object.freeze(v)]))),capacityBonus:Object.freeze(d.capacityBonus)})));
