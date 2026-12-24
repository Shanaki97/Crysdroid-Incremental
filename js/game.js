import {CONFIG} from './config.js';
import {createEngine} from './engine.js';
import {bindUI} from './ui.js';
import {resources} from './resources.js';
import {createProductionSystem} from './production.js';
import {buildingsFor} from './buildings.js';
import {upgradesFor} from './upgrades.js';
import {actionsFor} from './actions.js';
import {researchFor} from './research.js';
import {createSaveCodec,createSaveManager,MAX_SAVE_BYTES,SAVE_KEY} from './save.js';
const research=researchFor(resources);
const upgrades=upgradesFor(resources,research);
const actions=actionsFor(resources,upgrades);
const buildings=buildingsFor(resources,research,upgrades);
const production=createProductionSystem(resources,buildings);
const codec=createSaveCodec({resources,research,upgrades,buildings,production,version:CONFIG.version});
const saves=createSaveManager(codec,{getStorage:()=>window.localStorage,offlinePolicy:{maxSeconds:CONFIG.offlineMaxSeconds,efficiency:CONFIG.offlineEfficiency}});
saves.load();
const ui=bindUI(CONFIG,resources,actions,research,buildings,production,upgrades);
const engine=createEngine(CONFIG,ui.render,[resources,research,upgrades,buildings,production]);
let externalConflict=false;
ui.pause.addEventListener('click',()=>{if(engine.running)engine.pause();else if(!externalConflict)engine.start();});
const get=id=>document.getElementById(id);
const number=n=>new Intl.NumberFormat('en',{maximumFractionDigits:3}).format(n);
function duration(seconds){
 const s=Math.floor(seconds),h=Math.floor(s/3600),m=Math.floor(s%3600/60);
 return [h?h+'h':'',m?m+'m':'',s%60||(!h&&!m)?s%60+'s':''].filter(Boolean).join(' ');
}
function showOfflineSummary(){
 const summary=saves.status().offlineSummary,panel=get('offline-summary'),list=get('offline-rewards');
 panel.hidden=!summary||(!summary.clockRollback&&summary.elapsedSeconds<1);
 list.replaceChildren();
 if(panel.hidden)return;
 get('offline-duration').textContent=summary.clockRollback?'Clock moved backwards. No offline reward; the previous timestamp is protected.':'Away: '+duration(summary.elapsedSeconds)+' · Credited: '+duration(summary.creditedSeconds)+' · '+number(summary.efficiency*100)+'% efficiency'+(summary.capped?' (duration cap reached)':'');
 for(const r of summary.rewards){
   const line=document.createElement('p');line.className='offline-earned';
   line.textContent='+'+number(r.earned)+' '+resources.get(r.id).name+(r.discarded>0.000000001?' · '+number(r.discarded)+' lost to storage limit':'');list.append(line);
 }
 if(!summary.rewards.length){const line=document.createElement('p');line.className='note';line.textContent='No passive resources produced.';list.append(line);}
}
get('dismiss-offline').addEventListener('click',()=>{get('offline-summary').hidden=true;});
function showSaveStatus(){
 const s=saves.status();get('save-status').textContent=s.message;get('save-status').dataset.error=String(s.error);
 get('last-saved').textContent=s.lastSavedAt===null?'Not saved yet':'Last saved: '+new Date(s.lastSavedAt).toLocaleString();
}
function saveNow(){const result=saves.save();if(!result&&saves.status().blocked&&saves.status().message.includes('another tab')){externalConflict=true;engine.pause();ui.pause.disabled=true;}showSaveStatus();return result;}
get('save-now').addEventListener('click',saveNow);
get('export-save').addEventListener('click',()=>{
 try{
   const text=saves.exportText(),url=URL.createObjectURL(new Blob([text],{type:'application/json'}));
   const link=document.createElement('a');link.href=url;link.download='crysdroid-save-'+new Date().toISOString().replace(/[:.]/g,'-')+'.json';document.body.append(link);link.click();link.remove();
   setTimeout(()=>URL.revokeObjectURL(url),1000);
 }catch(e){get('save-status').textContent='Export failed: '+e.message;get('save-status').dataset.error='true';}
});
const fileInput=get('save-file');
get('import-save').addEventListener('click',()=>fileInput.click());
fileInput.addEventListener('change',async()=>{
 const file=fileInput.files?.[0];fileInput.value='';if(!file)return;
 try{
   if(file.size>MAX_SAVE_BYTES)throw new Error('Backup exceeds 1 MB');
   const text=await file.text();
   if(!window.confirm('Replace all current progress and the local save with this backup?'))return;
   if(saves.importText(text)){externalConflict=false;ui.pause.disabled=false;checkpointed=false;ui.clearFeedback();engine.refresh();showOfflineSummary();}
   showSaveStatus();
 }catch(e){get('save-status').textContent='Import failed: '+e.message;get('save-status').dataset.error='true';}
});
ui.reset.addEventListener('click',()=>{
 if(!window.confirm('Permanently delete local progress and start a new game? Export a backup first if needed.'))return;
 if(saves.clear()){externalConflict=false;ui.pause.disabled=false;checkpointed=false;engine.reset();ui.clearFeedback();showOfflineSummary();}
 showSaveStatus();
});
// One suspension checkpoint per hidden/pagehide cycle. Returning from BFCache
// uses the same path; do not save over the checkpoint while suspended.
let suspended=false,checkpointed=false,wasRunning=false;
function suspend(){
 if(suspended)return;
 suspended=true;wasRunning=engine.running;engine.pause();
 checkpointed=saveNow();
}
function resume(){
 if(!suspended||document.hidden)return;
 suspended=false;
 if(checkpointed){saves.resumeOffline();showSaveStatus();showOfflineSummary();}
 checkpointed=false;engine.refresh();
 if(wasRunning&&!externalConflict&&!saves.status().blocked)engine.start();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else resume();});
window.addEventListener('pagehide',suspend);
window.addEventListener('pageshow',resume);
window.addEventListener('storage',event=>{
 if((event.key===SAVE_KEY||event.key===null)&&!saves.checkExternalChange()){
   externalConflict=true;checkpointed=false;engine.pause();ui.pause.disabled=true;showSaveStatus();
 }
});
setInterval(()=>{if(!document.hidden&&!suspended)saveNow();},CONFIG.autoSaveMs);
showSaveStatus();showOfflineSummary();
if(!document.hidden)engine.start();else {engine.pause();suspend();wasRunning=true;}
