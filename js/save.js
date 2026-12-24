import {RESOURCE_DEFINITIONS} from '../data/resources.js';
import {RESEARCH_DEFINITIONS} from '../data/research.js';
import {UPGRADE_DEFINITIONS} from '../data/upgrades.js';
import {BUILDING_DEFINITIONS} from '../data/buildings.js';
import {unitBuildingCost} from './modifiers.js';
import {calculateOffline} from './offline.js';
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
  prepareOffline(validated,now,policy){
   // Derive the same additive per-building rates as the active production system,
   // without mutating live state or trusting rates from a save file.
   const verified=validateSave(validated.save),{save}=verified, owned=new Set(save.upgrades), rates={};
   for(const d of BUILDING_DEFINITIONS){
     for(const [id,base] of Object.entries(d.production)){
       let bonus=0;
       for(const u of UPGRADE_DEFINITIONS)if(owned.has(u.id))bonus+=u.buildingBonus[d.id]?.[id]??0;
       const rate=Math.round((base+bonus)*1e9)/1e9;
       rates[id]=(rates[id]??0)+rate*save.buildings[d.id];
     }
   }
   const result=calculateOffline(verified,now,policy,rates);
   return {validated:validateSave({...result.save,gameVersion:version}),summary:result.summary};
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
export function createSaveManager(codec,{getStorage,now=()=>Date.now(),offlinePolicy=null}){
 let lastSavedAt=null,blocked=false,message='No local save yet.',error=false,offlineSummary=null,observed=null;
 const status=()=>({lastSavedAt,blocked,message,error,offlineSummary});
 const fail=(prefix,e)=>{message=prefix+': '+(e?.message??String(e));error=true;return false;};
 const ok=(msg)=>{message=msg;error=false;return true;};
 function verifyCurrent(storage){
   if(storage.getItem(SAVE_KEY)!==observed){blocked=true;throw new Error('Save changed in another tab. Reload or export your current progress.');}
 }
 function write(storage,data,replace=false){
   if(!replace)verifyCurrent(storage);
   const text=JSON.stringify(data);storage.setItem(SAVE_KEY,text);observed=text;lastSavedAt=data.savedAt;
 }
 function checkpointOffline(storage,validated){
   const prepared=codec.prepareOffline(validated,now(),offlinePolicy);
   // Persist the new balances and timestamp together before publishing rewards.
   write(storage,prepared.validated.save);
   codec.restore(prepared.validated);
   offlineSummary=prepared.summary;
 }
 return {
  status,
  load(){
   offlineSummary=null;
   try{
     const storage=getStorage(),text=storage.getItem(SAVE_KEY);observed=text;
     if(text===null)return ok('New game — no local save yet.');
     const validated=parseSave(text);
     codec.restore(validated);lastSavedAt=validated.save.savedAt;blocked=false;
     if(offlinePolicy){
       try{checkpointOffline(storage,validated);}
       catch(e){return fail('Save loaded; offline reward not applied',e);}
     }
     return ok('Local save loaded.');
   }catch(e){blocked=true;return fail('Local save could not be loaded; existing data protected',e);}
  },
  checkExternalChange(){
   try{verifyCurrent(getStorage());return true;}catch(e){return fail('Local save conflict',e);}
  },
  resumeOffline(){
   offlineSummary=null;
   if(!offlinePolicy||blocked||observed===null)return false;
   try{
     const storage=getStorage();verifyCurrent(storage);
     // A hidden-session claim starts from the checkpoint created at suspension.
     const checkpoint=parseSave(observed);
     const live=codec.capture(checkpoint.save.savedAt);
     // Never replace progress changed after suspension (for example an asynchronous import).
     const progress=x=>JSON.stringify([x.resources,[...x.research].sort(),[...x.upgrades].sort(),x.buildings]);
     if(progress(live)!==progress(checkpoint.save))throw new Error('Live progress changed after checkpoint; no offline reward applied');
     checkpointOffline(storage,checkpoint);
     return ok('Offline progress saved.');
   }catch(e){return fail('Offline reward not applied',e);}
  },
  save(){
   if(blocked)return fail('Local save protected',new Error('Reload, import a valid backup or confirm hard reset to replace it.'));
   try{
     const data=codec.capture(Math.max(now(),lastSavedAt??0));
     write(getStorage(),data);
     return ok('Saved locally.');
   }catch(e){return fail('Local save failed',e);}
  },
  exportText(){return JSON.stringify(codec.capture(Math.max(now(),lastSavedAt??0)),null,2);},
  importText(text){
   let validated;
   try{validated=parseSave(text);}catch(e){return fail('Import rejected',e);}
   try{
     // Explicit imports restore exact balances, never historical offline rewards.
     const replacement=validateSave({...validated.save,savedAt:Math.max(now(),validated.save.savedAt)});
     write(getStorage(),replacement.save,true);
     codec.restore(replacement);blocked=false;offlineSummary=null;
     return ok('Backup imported and saved locally.');
   }catch(e){return fail('Import failed',e);}
  },
  clear(){
   try{getStorage().removeItem(SAVE_KEY);observed=null;lastSavedAt=null;blocked=false;offlineSummary=null;return ok('Local save deleted. New game.');}
   catch(e){return fail('Could not delete local save',e);}
  }
 };
}
