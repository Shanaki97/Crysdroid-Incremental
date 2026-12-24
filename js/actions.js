import {ACTION_DEFINITIONS} from '../data/actions.js';
export function createActions(definitions,resources,upgrades=null){
 const definitionsById=new Map(definitions.map(d=>[d.id,d]));
 function resolve(id){const d=definitionsById.get(id);if(!d)throw new RangeError('Unknown action: '+id);return d;}
 return {
  get(id){const d=resolve(id),r=resources.get(d.resourceId);return {...d,gain:d.baseGain+(upgrades?.manualBonus(id)??0),available:r.visible&&r.capacity!==null&&r.amount<r.capacity,atCapacity:r.capacity!==null&&r.amount>=r.capacity};},
  execute(id){const d=resolve(id),r=resources.get(d.resourceId);if(!r.visible||r.capacity===null||r.amount>=r.capacity)return 0;return resources.add(d.resourceId,d.baseGain+(upgrades?.manualBonus(id)??0));}
 };
}
export const actionsFor = (resources,upgrades=null) => createActions(ACTION_DEFINITIONS,resources,upgrades);
