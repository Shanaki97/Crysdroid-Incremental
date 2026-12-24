import {RESOURCE_DEFINITIONS} from '../data/resources.js';
import {RESEARCH_DEFINITIONS} from '../data/research.js';
import {UPGRADE_DEFINITIONS} from '../data/upgrades.js';
import {BUILDING_DEFINITIONS} from '../data/buildings.js';
import {unitBuildingCost} from './modifiers.js';
export const SAVE_SCHEMA_VERSION=1;
export const SAVE_KEY='crysdroid-incremental.save';
export const MAX_SAVE_BYTES=1024*1024;
const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function requireValid(ok,message){if(!ok)throw new Error(message);}
function exactKeys(obj,keys,label){
 requireValid(record(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.prototype.hasOwnProperty.call(obj,k)), 'Invalid '+label+' fields');
}
function checkedIds(ids,defs,label){
 requireValid(Array.isArray(ids)&&ids.length<=defs.length,'Invalid '+label+' list');
 const allowed=new Set(defs.map(d=>d.id)), result=new Set(ids);
 requireValid(result.size===ids.length&&ids.every(id=>typeof id==='string'&&allowed.has(id)),'Unknown or duplicate '+label);
 return result;
}
// Validate and derive state from current definitions before touching the live game.
export function validateSave(raw){
 requireValid(record(raw),'Invalid save object');
 requireValid(raw.game==='crysdroid-incremental','Not a Crysdroid Incremental save');
 requireValid(raw.schemaVersion===SAVE_SCHEMA_VERSION,'Unsupported save schema version');
 exactKeys(raw,['game','schemaVersion','gameVersion','savedAt','resources','research','upgrades','buildings'],'save');
 requireValid(typeof raw.gameVersion==='string'&&/^\d+\.\d+\.\d+$/.test(raw.gameVersion),'Invalid game version');
 requireValid(Number.isSafeInteger(raw.savedAt)&&raw.savedAt>=0&&raw.savedAt<=8640000000000000,'Invalid save timestamp');
 const research=checkedIds(raw.research,RESEARCH_DEFINITIONS,'research');
 const upgrades=checkedIds(raw.upgrades,UPGRADE_DEFINITIONS,'upgrade');
 for(const d of RESEARCH_DEFINITIONS)if(research.has(d.id))requireValid(d.prerequisites.every(id=>research.has(id)),'Missing research prerequisite: '+d.name);
 for(const d of UPGRADE_DEFINITIONS)if(upgrades.has(d.id))requireValid((!d.requiredResearch||research.has(d.requiredResearch))&&d.prerequisites.every(id=>upgrades.has(id)),'Missing upgrade prerequisite: '+d.name);
 exactKeys(raw.buildings,BUILDING_DEFINITIONS.map(d=>d.id),'building');
 exactKeys(raw.resources,RESOURCE_DEFINITIONS.map(d=>d.id),'resource');
 const capacities=Object.fromEntries(RESOURCE_DEFINITIONS.map(d=>[d.id,d.baseCapacity]));
 const addCapacity=(bonuses,count)=>{
   for(const [id,n] of Object.entries(bonuses)){
     const delta=n*count,next=capacities[id]+delta;
     requireValid(capacities[id]!==null&&Number.isSafeInteger(delta)&&delta>=0&&Number.isSafeInteger(next),'Invalid derived capacity');
     capacities[id]=next;
   }
 };
 const factors=UPGRADE_DEFINITIONS.filter(d=>upgrades.has(d.id)&&d.buildingCostMultiplier!==undefined).map(d=>d.buildingCostMultiplier);
 for(const d of BUILDING_DEFINITIONS){
   const count=raw.buildings[d.id];
   // Technical import bound avoids enormous exponent computations on malformed files.
   requireValid(Number.isSafeInteger(count)&&count>=0&&count<=10000,'Invalid building quantity: '+d.name);
   if(count){
     requireValid(research.has(d.requiredResearch)&&RESEARCH_DEFINITIONS.some(r=>research.has(r.id)&&r.unlocks.some(u=>u.type==='building'&&u.id===d.id)),'Building not unlocked: '+d.name);
     requireValid(unitBuildingCost(d,count-1,factors)!==null,'Building quantity exceeds supported range');
     addCapacity(d.capacityBonus,count);
   }
 }
 for(const d of UPGRADE_DEFINITIONS)if(upgrades.has(d.id))addCapacity(d.capacityBonus,1);
 for(const d of RESOURCE_DEFINITIONS){
   const n=raw.resources[d.id],cap=capacities[d.id];
   requireValid(typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=(cap??0)&&(d.initiallyVisible||n===0),'Invalid resource balance: '+d.name);
 }
 return {save:{game:raw.game,schemaVersion:raw.schemaVersion,gameVersion:raw.gameVersion,savedAt:raw.savedAt,resources:{...raw.resources},research:[...research],upgrades:[...upgrades],buildings:{...raw.buildings}},capacities};
}
export function parseSave(text){
 requireValid(typeof text==='string'&&text.length<=MAX_SAVE_BYTES,'Save file is too large or invalid');
 let raw;try{raw=JSON.parse(text);}catch{throw new Error('Invalid JSON save');}
 return validateSave(raw);
}
export function createSaveCodec({resources,research,upgrades,buildings,production,version}){
 return {
  capture(savedAt){
   return validateSave({game:'crysdroid-incremental',schemaVersion:SAVE_SCHEMA_VERSION,gameVersion:version,savedAt,
     resources:Object.fromEntries(resources.all().map(r=>[r.id,r.amount])),
     research:research.completedIds(),upgrades:upgrades.completedIds(),
     buildings:Object.fromEntries(buildings.all().map(b=>[b.id,b.quantity]))}).save;
  },
  restore(validated){
   // Revalidate at boundary; no arbitrary capacities or rates are trusted.
   const {save,capacities}=validateSave(validated.save);
   resources.reset();
   research.restoreCompleted(save.research);
   upgrades.restoreCompleted(save.upgrades);
   buildings.restoreQuantities(save.buildings);
   for(const d of RESOURCE_DEFINITIONS){
     if(capacities[d.id]!==null){resources.setCapacity(d.id,capacities[d.id]);resources.add(d.id,save.resources[d.id]);}
   }
   production.refreshRates();
   return save;
  }
 };
}
// Storage is supplied lazily so SecurityError accessing localStorage is handled too.
export function createSaveManager(codec,{getStorage,now=()=>Date.now()}){
 let lastSavedAt=null,blocked=false,message='No local save yet.',error=false;
 const status=()=>({lastSavedAt,blocked,message,error});
 const fail=(prefix,e)=>{message=prefix+': '+(e?.message??String(e));error=true;return false;};
 const ok=(msg)=>{message=msg;error=false;return true;};
 return {
  status,
  load(){
   try{
     const text=getStorage().getItem(SAVE_KEY);
     if(text===null)return ok('New game — no local save yet.');
     const validated=parseSave(text);
     codec.restore(validated);lastSavedAt=validated.save.savedAt;blocked=false;
     return ok('Local save loaded.');
   }catch(e){blocked=true;return fail('Local save could not be loaded; existing data protected',e);}
  },
  save(){
   if(blocked)return fail('Local save protected',new Error('Import a valid backup or confirm hard reset to replace it.'));
   try{
     const data=codec.capture(now());
     getStorage().setItem(SAVE_KEY,JSON.stringify(data));lastSavedAt=data.savedAt;
     return ok('Saved locally.');
   }catch(e){return fail('Local save failed',e);}
  },
  exportText(){return JSON.stringify(codec.capture(now()),null,2);},
  importText(text){
   let validated;
   try{validated=parseSave(text);}catch(e){return fail('Import rejected',e);}
   try{
     // Write the validated replacement before applying it. A failed write leaves live progress intact.
     const data={...validated.save,savedAt:now()};
     const replacement=validateSave(data);
     getStorage().setItem(SAVE_KEY,JSON.stringify(replacement.save));
     codec.restore(replacement);lastSavedAt=data.savedAt;blocked=false;
     return ok('Backup imported and saved locally.');
   }catch(e){return fail('Import failed',e);}
  },
  clear(){
   try{getStorage().removeItem(SAVE_KEY);lastSavedAt=null;blocked=false;return ok('Local save deleted. New game.');}
   catch(e){return fail('Could not delete local save',e);}
  }
 };
}
