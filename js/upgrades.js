import {UPGRADE_DEFINITIONS} from '../data/upgrades.js';
export function createUpgradeStore(definitions,resources,research){
 const byId=new Map(definitions.map(d=>[d.id,d])), completed=new Set();
 function resolve(id){const d=byId.get(id);if(!d)throw new RangeError('Unknown upgrade: '+id);return d;}
 function researchReady(id){return !id||research.all().some(r=>r.id===id&&r.completed);}
 function get(id){
  const d=resolve(id),done=completed.has(id);
  const missing=d.prerequisites.filter(p=>!completed.has(p));
  const researchMet=researchReady(d.requiredResearch);
  const capacityReady=Object.entries(d.capacityBonus).every(([key,n])=>{const r=resources.get(key);return r.capacity!==null&&Number.isSafeInteger(r.capacity+n);});
  const affordable=resources.canAfford(d.cost);
  const capacityBlocked=Object.entries(d.cost).some(([key,n])=>{const cap=resources.get(key).capacity;return cap===null||cap<n;});
  return {...d,cost:{...d.cost},prerequisites:[...d.prerequisites],manualBonus:{...d.manualBonus},buildingBonus:Object.fromEntries(Object.entries(d.buildingBonus).map(([k,v])=>[k,{...v}])),capacityBonus:{...d.capacityBonus},completed:done,missing,researchMet,affordable,capacityBlocked,available:!done&&researchMet&&!missing.length&&capacityReady&&affordable,status:done?'completed':!researchMet||missing.length?'locked':affordable&&capacityReady?'available':'unaffordable'};
 }
 return {
  get,all(){return definitions.map(d=>get(d.id));},isCompleted(id){resolve(id);return completed.has(id);},completedIds(){return [...completed];},
  purchase(id){const u=get(id);if(!u.available||!resources.spend(u.cost))return false;completed.add(id);for(const [key,n] of Object.entries(u.capacityBonus))resources.setCapacity(key,resources.get(key).capacity+n);return true;},
  manualBonus(actionId){let n=0;for(const id of completed)n+=resolve(id).manualBonus[actionId]??0;return n;},
  buildingBonus(buildingId,resourceId){let n=0;for(const id of completed)n+=resolve(id).buildingBonus[buildingId]?.[resourceId]??0;return n;},
  update(_dt){},
  reset(){completed.clear();}
 };
}
export const upgradesFor = (resources,research) => createUpgradeStore(UPGRADE_DEFINITIONS,resources,research);
