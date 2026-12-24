import {RESOURCE_DEFINITIONS} from '../data/resources.js';
import {createResourceStore} from '../js/resources.js';
import {researchFor} from '../js/research.js';
import {upgradesFor} from '../js/upgrades.js';
import {buildingsFor} from '../js/buildings.js';
import {createProductionSystem} from '../js/production.js';
const resources=createResourceStore(RESOURCE_DEFINITIONS),research=researchFor(resources),upgrades=upgradesFor(resources,research),buildings=buildingsFor(resources,research,upgrades),production=createProductionSystem(resources,buildings);
const fill=()=>resources.add('mana',resources.get('mana').capacity);
function render(){production.refreshRates();document.getElementById('debug-state').textContent=JSON.stringify({mana:resources.get('mana'),research:research.completedIds(),upgrades:upgrades.completedIds(),buildings:buildings.all().map(b=>({id:b.id,quantity:b.quantity,cost:b.cost}))},null,2);}
const actions={fill,unlock:()=>{fill();research.purchase('summoning');fill();research.purchase('wisp-research');},build:()=>buildings.purchase('wisp-hut','max'),upgrade:()=>{for(const u of upgrades.all())if(u.available)upgrades.purchase(u.id);},advance:()=>production.update(60),reset:()=>{resources.reset();research.reset();upgrades.reset();buildings.reset();production.reset();}};
for(const [id,fn] of Object.entries(actions))document.getElementById(id).addEventListener('click',()=>{fn();render();});render();
