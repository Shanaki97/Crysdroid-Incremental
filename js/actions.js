import {ACTION_DEFINITIONS} from '../data/actions.js';
export function createActions(definitions,resources){
 const definitionsById=new Map(definitions.map(d=>[d.id,d]));
 function resolve(id){const d=definitionsById.get(id);if(!d)throw new RangeError('Unknown action: '+id);return d;}
 return {
  get(id){const d=resolve(id),r=resources.get(d.resourceId);return {...d,available:r.visible&&r.capacity!==null&&r.amount<r.capacity,atCapacity:r.capacity!==null&&r.amount>=r.capacity};},
  execute(id){const d=resolve(id),r=resources.get(d.resourceId);if(!r.visible||r.capacity===null||r.amount>=r.capacity)return 0;return resources.add(d.resourceId,d.baseGain);}
 };
}
export const actionsFor = resources => createActions(ACTION_DEFINITIONS,resources);
