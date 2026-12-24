import {CONFIG} from './config.js';
import {createEngine} from './engine.js';
import {bindUI} from './ui.js';
import {resources} from './resources.js';
import {createProductionSystem} from './production.js';
import {buildingsFor} from './buildings.js';
import {upgradesFor} from './upgrades.js';
import {actionsFor} from './actions.js';
import {researchFor} from './research.js';
import {createSaveCodec,createSaveManager,MAX_SAVE_BYTES} from './save.js';
const research=researchFor(resources);
const upgrades=upgradesFor(resources,research);
const actions=actionsFor(resources,upgrades);
const buildings=buildingsFor(resources,research,upgrades);
const production=createProductionSystem(resources,buildings);
const codec=createSaveCodec({resources,research,upgrades,buildings,production,version:CONFIG.version});
const saves=createSaveManager(codec,{getStorage:()=>window.localStorage});
saves.load();
const ui=bindUI(CONFIG,resources,actions,research,buildings,production,upgrades);
const engine=createEngine(CONFIG,ui.render,[resources,research,upgrades,buildings,production]);
ui.pause.addEventListener('click',()=>engine.running?engine.pause():engine.start());
const get=id=>document.getElementById(id);
function showSaveStatus(){
 const s=saves.status();get('save-status').textContent=s.message;get('save-status').dataset.error=String(s.error);
 get('last-saved').textContent=s.lastSavedAt===null?'Not saved yet':'Last saved: '+new Date(s.lastSavedAt).toLocaleString();
}
function saveNow(){saves.save();showSaveStatus();}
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
   if(saves.importText(text)){ui.clearFeedback();engine.refresh();}
   showSaveStatus();
 }catch(e){get('save-status').textContent='Import failed: '+e.message;get('save-status').dataset.error='true';}
});
ui.reset.addEventListener('click',()=>{
 if(!window.confirm('Permanently delete local progress and start a new game? Export a backup first if needed.'))return;
 if(saves.clear()){engine.reset();ui.clearFeedback();}
 showSaveStatus();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){engine.pause();saveNow();}});
window.addEventListener('pagehide',saveNow);
setInterval(()=>{if(!document.hidden)saveNow();},CONFIG.autoSaveMs);
showSaveStatus();
if(!document.hidden)engine.start();else engine.pause();
