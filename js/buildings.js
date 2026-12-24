import {BUILDING_DEFINITIONS} from '../data/buildings.js';
import {quoteCapacity,applyCapacity,unitBuildingCost,addCosts} from './modifiers.js';
export function createBuildingStore(definitions,resources,research,upgrades=null){
 const byId=new Map(definitions.map(d=>[d.id,d]));
 const quantities=new Map(definitions.map(d=>[d.id,0]));
 const resolve=id=>{const d=byId.get(id);if(!d)throw new RangeError('Unknown building: '+id);return d;};
 function effectiveProduction(d){return Object.fromEntries(Object.entries(d.production).map(([key,rate])=>[key,Math.round((rate+(upgrades?.buildingBonus(d.id,key)??0))*1e9)/1e9]));}
 function unlocked(d){return research.isCompleted(d.requiredResearch)&&research.isUnlocked('building',d.id);}
 function quote(id,requested=1){
   if(requested!=='max'&&(!Number.isSafeInteger(requested)||requested<1))throw new RangeError('Invalid purchase quantity');
   const d=resolve(id),owned=quantities.get(id),isUnlocked=unlocked(d),factors=upgrades?.buildingCostFactors()??[];
   const max=requested==='max';
   let count=0,cost={},priceValid=true;
   while(max||count<requested){
     if(max&&!isUnlocked)break;
     const next=addCosts(cost,unitBuildingCost(d,owned+count,factors));
     if(next===null){if(!max)priceValid=false;break;}
     if(max&&(!resources.canAfford(next)||quoteCapacity(resources,d.capacityBonus,count+1)===null))break;
     cost=next;count++;
   }
   const capacity=quoteCapacity(resources,d.capacityBonus,count);
   const complete=max?count>0:count===requested;
   return {count,cost,priceValid,available:isUnlocked&&complete&&priceValid&&capacity!==null&&resources.canAfford(cost),affordable:complete&&priceValid&&resources.canAfford(cost),capacity};
 }
 function get(id){
  const d=resolve(id),quantity=quantities.get(id),q=quote(id);
  return {...d,baseCost:{...d.baseCost},production:effectiveProduction(d),capacityBonus:{...d.capacityBonus},quantity,cost:q.cost,priceValid:q.priceValid,unlocked:unlocked(d),affordable:q.affordable,available:q.available};
 }
 return {
  get,all(){return definitions.map(d=>get(d.id));},quote,
  purchase(id,requested=1){
   const q=quote(id,requested);
   if(!q.available||!resources.spend(q.cost))return false;
   quantities.set(id,quantities.get(id)+q.count);
   applyCapacity(resources,q.capacity);
   return true;
  },
  rates(){
   const total={};
   for(const d of definitions)for(const [key,rate] of Object.entries(effectiveProduction(d)))total[key]=(total[key]??0)+rate*quantities.get(d.id);
   return total;
  },
  restoreQuantities(counts){const next=definitions.map(d=>{const count=counts[d.id];if(!Number.isSafeInteger(count)||count<0)throw new RangeError('Invalid building count');return [d.id,count];});for(const [id,count] of next)quantities.set(id,count);},
  update(_dt){},
  reset(){for(const d of definitions)quantities.set(d.id,0);}
 };
}
export const buildingsFor = (resources,research,upgrades=null) => createBuildingStore(BUILDING_DEFINITIONS,resources,research,upgrades);
