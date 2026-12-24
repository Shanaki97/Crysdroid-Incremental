import {RESOURCE_DEFINITIONS} from '../data/resources.js';
import {RESEARCH_DEFINITIONS} from '../data/research.js';
import {UPGRADE_DEFINITIONS} from '../data/upgrades.js';
import {BUILDING_DEFINITIONS} from '../data/buildings.js';
import {ACTION_DEFINITIONS} from '../data/actions.js';
import {createResourceStore} from '../js/resources.js';
import {createResearchStore} from '../js/research.js';
import {createUpgradeStore} from '../js/upgrades.js';
import {createBuildingStore} from '../js/buildings.js';
import {createActions} from '../js/actions.js';
import {createProductionSystem} from '../js/production.js';
import {unitBuildingCost} from '../js/modifiers.js';
export function simulateManaAge(clicksPerSecond){
 const s=createResourceStore(RESOURCE_DEFINITIONS),r=createResearchStore(RESEARCH_DEFINITIONS,s),u=createUpgradeStore(UPGRADE_DEFINITIONS,s,r),a=createActions(ACTION_DEFINITIONS,s,u),b=createBuildingStore(BUILDING_DEFINITIONS,s,r,u),p=createProductionSystem(s,b);
 let seconds=0,clicks=0;const milestones=[];
 const wait=cost=>{if(cost>s.get('mana').capacity)throw Error('Capacity gate '+cost);while(s.get('mana').amount<cost){const clicking=clicksPerSecond>0||b.get('wisp-hut').quantity===0;const dt=clicking?1/(clicksPerSecond||2):1;p.update(dt);seconds+=dt;if(clicking){a.execute('gather-mana');clicks++;}if(seconds>1e7)throw Error('Simulation limit');}};
 const mark=id=>milestones.push({id,seconds,clicks,huts:b.get('wisp-hut').quantity,capacity:s.get('mana').capacity,rate:s.get('mana').generation});
 const up=id=>{wait(u.get(id).cost.mana);if(!u.purchase(id))throw Error(id);p.refreshRates();mark(id);};
 const res=id=>{wait(r.get(id).cost.mana);if(!r.purchase(id))throw Error(id);mark(id);};
 const hut=()=>{wait(b.get('wisp-hut').cost.mana);if(!b.purchase('wisp-hut'))throw Error('hut');p.refreshRates();};
 up('mana-pentagram');res('summoning');res('wisp-research');hut();mark('first-hut');for(let i=1;i<5;i++)hut();mark('five-huts');up('hut-upgrade-1');up('mana-crystal');for(let i=5;i<10;i++)hut();mark('ten-huts');up('hut-upgrade-2');up('mana-orb');up('hut-upgrade-3');up('mana-well');return milestones;
}
export function storageCeilings(){
 const d=BUILDING_DEFINITIONS[0];return [500,1000,2500,5500,10500].map(base=>{let n=0;while(unitBuildingCost(d,n).mana<=base+25*n)n++;return {base,huts:n,next:unitBuildingCost(d,n).mana,capacity:base+25*n};});
}
