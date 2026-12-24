import {RESEARCH_DEFINITIONS} from '../data/research.js';
export function createResearchStore(definitions,resources){
 const byId=new Map(definitions.map(d=>[d.id,d]));
 const completed=new Set();
 const resolve=id=>{const d=byId.get(id);if(!d)throw new RangeError('Unknown research: '+id);return d;};
 const get=id=>{
   const d=resolve(id);
   const missing=d.prerequisites.filter(p=>!completed.has(p));
   const done=completed.has(id), affordable=resources.canAfford(d.cost);
   return {...d,cost:{...d.cost},prerequisites:[...d.prerequisites],unlocks:d.unlocks.map(u=>({...u})),missing,completed:done,affordable,available:!done&&missing.length===0&&affordable,status:done?'completed':missing.length?'locked':affordable?'available':'unaffordable'};
 };
 return {
   get,all(){return definitions.map(d=>get(d.id));},
   isCompleted(id){resolve(id);return completed.has(id);},
   completedIds(){return [...completed];},
   isUnlocked(type,id){return definitions.some(d=>completed.has(d.id)&&d.unlocks.some(u=>u.type===type&&u.id===id));},
   purchase(id){const r=get(id);if(!r.available||!resources.spend(r.cost))return false;completed.add(id);return true;},
   restoreCompleted(ids){const next=ids.map(id=>resolve(id).id);completed.clear();for(const id of next)completed.add(id);},
   update(_dt){},
   reset(){completed.clear();}
 };
}
export const researchFor = resources => createResearchStore(RESEARCH_DEFINITIONS,resources);
