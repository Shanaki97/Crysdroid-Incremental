// Costs, prerequisites and unlock metadata transcribed from Elementalist Idle.xlsx.
export const RESEARCH_DEFINITIONS = Object.freeze([
  {
    "id": "summoning",
    "name": "Summoning",
    "cost": {
      "mana": 150
    },
    "prerequisites": [],
    "unlocks": [
      {
        "type": "research",
        "id": "wisp-research",
        "name": "Wisp Research",
        "implemented": true
      },
      {
        "type": "research",
        "id": "treant-research",
        "name": "Treant Research",
        "implemented": false
      },
      {
        "type": "research",
        "id": "golem-research",
        "name": "Golem Research",
        "implemented": false
      }
    ],
    "source": "Overall!H3:K5"
  },
  {
    "id": "wisp-research",
    "name": "Wisp Research",
    "cost": {
      "mana": 250
    },
    "prerequisites": [
      "summoning"
    ],
    "unlocks": [
      {
        "type": "building",
        "id": "wisp-hut",
        "name": "Wisp Hut",
        "implemented": false
      }
    ],
    "source": "Overall!H7:K7"
  }
].map(d=>Object.freeze({...d,cost:Object.freeze(d.cost),prerequisites:Object.freeze(d.prerequisites),unlocks:Object.freeze(d.unlocks.map(Object.freeze))})));
