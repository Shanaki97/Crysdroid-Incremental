import {BUILDING_DEFINITIONS} from '../data/buildings.js';
export function createBuildingStore(definitions,resources,research,upgrades=null){
 const byId=new Map(definitions.map(d=>[d.id,d]));
 const quantities=new Map(definitions.map(d=>[d.id,0]));
 const resolve=id=>{const d=byId.get(id);if(!d)throw new RangeError('Unknown building: '+id);return d;};
 function effectiveProduction(d){return Object.fromEntries(Object.entries(d.production).map(([key,rate])=>[key,Math.round((rate+(upgrades?.buildingBonus(d.id,key)??0))*1e9)/1e9]));}
 function get(id){
  const d=resolve(id),quantity=quantities.get(id);
  const cost=Object.fromEntries(Object.entries(d.baseCost).map(([key,base])=>[key,Math.floor(base*Math.pow(d.costGrowth,quantity))]));
  const priceValid=Object.values(cost).every(Number.isSafeInteger);
  const unlocked=research.isCompleted(d.requiredResearch)&&research.isUnlocked('building',id);
  const capacityReady=Object.entries(d.capacityBonus).every(([key,bonus])=>{const r=resources.get(key);return r.capacity!==null&&Number.isSafeInteger(r.capacity+bonus);});
  const affordable=priceValid&&resources.canAfford(cost);
  return {...d,baseCost:{...d.baseCost},production:effectiveProduction(d),capacityBonus:{...d.capacityBonus},quantity,cost,priceValid,unlocked,affordable,available:unlocked&&affordable&&capacityReady};
 }
 return {
  get,all(){return definitions.map(d=>get(d.id));},
  purchase(id){
   const b=get(id);if(!b.available||!resources.spend(b.cost))return false;
   quantities.set(id,b.quantity+1);
   for(const [key,bonus] of Object.entries(b.capacityBonus))resources.setCapacity(key,resources.get(key).capacity+bonus);
   return true;
  },
  rates(){
   const total={};
   for(const d of definitions)for(const [key,rate] of Object.entries(effectiveProduction(d)))total[key]=(total[key]??0)+rate*quantities.get(d.id);
   return total;
  },
  update(_dt){},
  reset(){for(const d of definitions)quantities.set(d.id,0);}
 };
}
export const buildingsFor = (resources,research,upgrades=null) => createBuildingStore(BUILDING_DEFINITIONS,resources,research,upgrades);
