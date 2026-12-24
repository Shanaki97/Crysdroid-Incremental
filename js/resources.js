import {RESOURCE_DEFINITIONS} from '../data/resources.js';
export function createResourceStore(definitions){
 const validAmount=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0;
 let state;
 const init=()=>new Map(definitions.map(d=>[d.id,{id:d.id,name:d.name,amount:0,capacity:d.baseCapacity,visible:d.initiallyVisible,generation:0,consumption:0}]));
 state=init();
 const get=id=>{if(!state.has(id))throw new RangeError('Unknown resource: '+id);return state.get(id);};
 const requireAmount=n=>{if(!validAmount(n))throw new RangeError('Expected a finite nonnegative number');};
 function entries(costs){
   if(!costs||typeof costs!=='object'||Array.isArray(costs))throw new TypeError('Expected a resource amount map');
   return Object.entries(costs).map(([id,n])=>{requireAmount(n);return [get(id),n];});
 }
 return {
  get(id){return {...get(id)};},
  all(){return [...state.values()].map(r=>({...r}));},
  visible(){return [...state.values()].filter(r=>r.visible).map(r=>({...r}));},
  reveal(id){get(id).visible=true;},
  setCapacity(id,capacity){requireAmount(capacity);const r=get(id);r.capacity=capacity;r.amount=Math.min(r.amount,capacity);},
  add(id,amount){requireAmount(amount);const r=get(id);if(r.capacity===null)throw new Error('Capacity not configured: '+id);const accepted=Math.min(amount,Math.max(0,r.capacity-r.amount));r.amount=Math.min(r.capacity,r.amount+accepted);return accepted;},
  canAfford(costs){return entries(costs).every(([r,n])=>r.amount>=n);},
  spend(costs){const list=entries(costs);if(!list.every(([r,n])=>r.amount>=n))return false;for(const [r,n] of list)r.amount-=n;return true;},
  consume(id,amount){return this.spend({[id]:amount});},
  setRates(id,generation,consumption){requireAmount(generation);requireAmount(consumption);const r=get(id);r.generation=generation;r.consumption=consumption;},
  update(_dt){/* Rates are diagnostic; production systems will execute transactions in a later phase. */},
  reset(){state=init();}
 };
}
export const resources = createResourceStore(RESOURCE_DEFINITIONS);
