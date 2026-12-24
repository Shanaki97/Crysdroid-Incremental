const resourceFormatter=new Intl.NumberFormat('en',{maximumFractionDigits:3});
export const formatResource=n=>resourceFormatter.format(n);
const setText=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
export function bindUI(config,resources,actions,research,buildings,production,upgrades){
 const get=id=>document.getElementById(id);
 const pause=get('pause'),reset=get('reset'),list=get('resource-list');
 get('version').textContent='v'+config.version;
 const tabs=[...document.querySelectorAll('[role="tab"]')];
 function select(index,focus=false){
   tabs.forEach((tab,i)=>{
     const active=i===index;
     tab.setAttribute('aria-selected',String(active));
     tab.tabIndex=active?0:-1;
     get(tab.getAttribute('aria-controls')).hidden=!active;
   });
   if(focus)tabs[index].focus();
 }
 tabs.forEach((tab,i)=>{
   tab.addEventListener('click',()=>select(i));
   tab.addEventListener('keydown',event=>{
     let next;
     if(event.key==='ArrowRight')next=(i+1)%tabs.length;
     else if(event.key==='ArrowLeft')next=(i+tabs.length-1)%tabs.length;
     else if(event.key==='Home')next=0;
     else if(event.key==='End')next=tabs.length-1;
     else return;
     event.preventDefault();select(next,true);
   });
 });
 select(0);
 const gather=get('gather-mana'), gatherInfo=get('gather-info');
 function renderAction(){
   const action=actions.get('gather-mana');
   gather.disabled=!action.available;
   const title=action.name+' (+'+formatResource(action.gain)+')';
   if(gather.textContent!==title)gather.textContent=title;
   const message=action.atCapacity?'Mana storage full.':action.available?'+'+formatResource(action.gain)+' Mana per click':'Action unavailable.';
   if(gatherInfo.textContent!==message)gatherInfo.textContent=message;
 }
 gather.addEventListener('click',()=>{actions.execute('gather-mana');renderResources();renderAction();renderResearch();renderBuildings();renderUpgrades();});
 let rows=new Map();
 function createRow(r){
   const make=(tag,cls)=>{const e=document.createElement(tag);e.className=cls;return e;};
   const root=make('div','resource');root.dataset.resource=r.id;
   const name=make('div','resource-name');name.textContent=r.name;
   const amount=make('div','resource-amount');
   const capacity=make('div','resource-capacity');
   const meter=make('progress','resource-meter');meter.setAttribute('aria-label',r.name+' storage used');
   const rates=make('div','resource-rates');
   root.append(name,amount,capacity,meter,rates);
   list.append(root);
   return {root,amount,capacity,meter,rates};
 }
 function renderResources(){
   const visible=resources.visible();
   const ids=new Set(visible.map(r=>r.id));
   for(const [id,row] of rows)if(!ids.has(id)){row.root.remove();rows.delete(id);}
   for(const r of visible){
     if(!rows.has(r.id))rows.set(r.id,createRow(r));
     const row=rows.get(r.id);
     setText(row.amount,formatResource(r.amount));
     setText(row.capacity,r.capacity===null?'Capacity not configured':'/ '+formatResource(r.capacity));
     row.meter.hidden=r.capacity===null||r.capacity===0;
     row.meter.max=r.capacity||1;row.meter.value=r.amount;
     setText(row.rates,'+'+formatResource(r.generation)+'/s · −'+formatResource(r.consumption)+'/s');
   }
 }
 const researchList=get('research-list'),feedback=get('research-feedback');
 const researchRows=new Map();
 const clearFeedback=()=>{feedback.textContent='';get('building-feedback').textContent='';get('upgrade-feedback').textContent='';};
 function createResearchRow(r){
   const root=document.createElement('article');root.className='research-card';
   const title=document.createElement('h3');title.textContent=r.name;
   const cost=document.createElement('p');cost.className='note';cost.textContent='Cost: '+Object.entries(r.cost).map(([id,n])=>formatResource(n)+' '+resources.get(id).name).join(' + ');
   const prerequisites=document.createElement('p');prerequisites.className='note';prerequisites.textContent='Prerequisite: '+(r.prerequisites.map(id=>research.get(id).name).join(', ')||'None');
   const unlocks=document.createElement('p');unlocks.className='note';unlocks.textContent='Unlocks: '+r.unlocks.map(u=>u.name+(u.implemented?'':' (future phase)')).join(', ');
   const status=document.createElement('p');status.className='research-status';
   const button=document.createElement('button');button.type='button';
   button.addEventListener('click',()=>{
     if(research.purchase(r.id))feedback.textContent=r.name+' completed.';
     renderResources();renderAction();renderResearch();renderBuildings();renderUpgrades();
   });
   root.append(title,cost,prerequisites,unlocks,status,button);researchList.append(root);
   return {root,status,button};
 }
 function renderResearch(){
   const allResearch=research.all();
   setText(get('research-progress'),research.completedIds().length+' / '+allResearch.length+' completed');
   setText(get('progress-hint'),!research.isCompleted('summoning')?'Gather Mana to research Summoning (150 Mana).':!research.isCompleted('wisp-research')?'Research Wisps (250 Mana) to unlock your first building.':buildings.get('wisp-hut').quantity===0?'Build a Wisp Hut to begin passive production.':'Improve your Mana economy with buildings and upgrades.');
   for(const r of allResearch){
     if(!researchRows.has(r.id))researchRows.set(r.id,createResearchRow(r));
     const row=researchRows.get(r.id);
     row.root.dataset.status=r.status;
     row.button.disabled=!r.available;
     const label=r.completed?'Completed':r.missing.length?'Locked':'Research';
     const status=r.completed?'Completed':r.missing.length?'Requires '+r.missing.map(id=>research.get(id).name).join(', '):r.affordable?'Ready to research':'Not enough resources';
     if(row.button.textContent!==label)row.button.textContent=label;
     if(row.status.textContent!==status)row.status.textContent=status;
   }
 }
 const buildingList=get('building-list'),buildingFeedback=get('building-feedback'),buildingRows=new Map();
 let buyQuantity=1;
 const bulkControls=get('bulk-controls'),bulkButtons=[...bulkControls.querySelectorAll('button')];
 bulkButtons.forEach(button=>button.addEventListener('click',()=>{buyQuantity=button.dataset.buy==='max'?'max':Number(button.dataset.buy);bulkButtons.forEach(x=>x.setAttribute('aria-pressed',String(x===button)));renderBuildings();}));
 function createBuildingRow(b){
   const root=document.createElement('article');root.className='research-card building-card';
   const title=document.createElement('h3');title.textContent=b.name;
   const quantity=document.createElement('p');quantity.className='building-quantity';
   const effect=document.createElement('p');effect.className='note';
   effect.textContent=Object.entries(b.production).map(([id,n])=>'+'+formatResource(n)+' '+resources.get(id).name+'/s per building').join(', ');
   const capacity=document.createElement('p');capacity.className='note';
   capacity.textContent=Object.entries(b.capacityBonus).map(([id,n])=>'+'+formatResource(n)+' maximum '+resources.get(id).name+' per building').join(', ');
   const total=document.createElement('p');total.className='note';
   const cost=document.createElement('p');cost.className='note';
   const button=document.createElement('button');button.type='button';
   button.addEventListener('click',()=>{
     const q=buildings.quote(b.id,buyQuantity);
     if(buildings.purchase(b.id,buyQuantity)){production.refreshRates();buildingFeedback.textContent=q.count+' × '+b.name+' constructed.';}
     renderResources();renderAction();renderResearch();renderBuildings();renderUpgrades();
   });
   root.append(title,quantity,effect,capacity,total,cost,button);buildingList.append(root);
   return {root,quantity,effect,total,cost,button};
 }
 function renderBuildings(){
   const visible=buildings.all().filter(b=>b.unlocked);
   get('building-preview').hidden=visible.length>0;bulkControls.hidden=visible.length===0;
   const ids=new Set(visible.map(b=>b.id));
   for(const [id,row] of buildingRows)if(!ids.has(id)){row.root.remove();buildingRows.delete(id);}
   for(const b of visible){
     if(!buildingRows.has(b.id))buildingRows.set(b.id,createBuildingRow(b));
     const row=buildingRows.get(b.id);
     setText(row.quantity,'Owned: '+formatResource(b.quantity));
     setText(row.effect,Object.entries(b.production).map(([id,n])=>'+'+formatResource(n)+' '+resources.get(id).name+'/s per building').join(', '));
     setText(row.total,'Total: '+Object.entries(b.production).map(([id,n])=>'+'+formatResource(n*b.quantity)+' '+resources.get(id).name+'/s').join(', '));
     const q=buildings.quote(b.id,buyQuantity);
     setText(row.cost,!q.priceValid?'Cost exceeds supported range':q.count===0?'No affordable buildings':'Total cost ('+q.count+'): '+Object.entries(q.cost).map(([id,n])=>formatResource(n)+' '+resources.get(id).name).join(' + '));
     row.button.disabled=!q.available;
     setText(row.button,'Build '+(buyQuantity==='max'?q.count:buyQuantity)+' × '+b.name);
     row.root.dataset.status=q.available?'available':'unaffordable';
   }
 }
 const upgradeList=get('upgrade-list'),upgradeRows=new Map(),upgradeGroups=new Map();
 function createUpgradeRow(u){
   if(!upgradeGroups.has(u.category)){
     const section=document.createElement('div');section.className='upgrade-group';
     const heading=document.createElement('h3');heading.textContent=u.category+' upgrades';
     const grid=document.createElement('div');grid.className='research-list';
     section.append(heading,grid);upgradeList.append(section);upgradeGroups.set(u.category,grid);
   }
   const root=document.createElement('article');root.className='research-card upgrade-card';
   const title=document.createElement('h3');title.textContent=u.name;
   const cost=document.createElement('p');cost.className='note';cost.textContent='Cost: '+Object.entries(u.cost).map(([id,n])=>formatResource(n)+' '+resources.get(id).name).join(' + ');
   const effect=document.createElement('p');effect.className='note';
   const parts=[];
   for(const [id,n] of Object.entries(u.manualBonus))parts.push('+'+formatResource(n)+' Mana/click');
   for(const [id,rates] of Object.entries(u.buildingBonus))for(const [key,n] of Object.entries(rates))parts.push('+'+formatResource(n)+' '+resources.get(key).name+'/s per '+buildings.get(id).name);
   for(const [id,n] of Object.entries(u.capacityBonus))parts.push('+'+formatResource(n)+' maximum '+resources.get(id).name);
   if(u.buildingCostMultiplier!==undefined)parts.push(formatResource((1-u.buildingCostMultiplier)*100)+'% lower building costs');
   effect.textContent=parts.join(' · ');
   const status=document.createElement('p');status.className='research-status';
   const button=document.createElement('button');button.type='button';
   button.addEventListener('click',()=>{
     if(upgrades.purchase(u.id)){production.refreshRates();get('upgrade-feedback').textContent=u.name+' purchased.';}
     renderResources();renderAction();renderResearch();renderBuildings();renderUpgrades();
   });
   root.append(title,cost,effect,status,button);upgradeGroups.get(u.category).append(root);
   return {root,status,button};
 }
 function renderUpgrades(){
   const allUpgrades=upgrades.all(),available=allUpgrades.filter(u=>u.researchMet||u.requiredResearch==='wisp-research');
   setText(get('upgrade-progress'),upgrades.completedIds().length+' / '+available.length+' Mana Age upgrades purchased');
   for(const u of allUpgrades){
     if(!upgradeRows.has(u.id))upgradeRows.set(u.id,createUpgradeRow(u));
     const row=upgradeRows.get(u.id);
     row.root.dataset.status=u.status;row.button.disabled=!u.available;
     const researchName=u.requiredResearch?(research.all().find(r=>r.id===u.requiredResearch)?.name??(u.requiredResearch.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join(' ')+' (future phase)')):'';
     const message=u.completed?'Purchased':!u.researchMet?'Requires '+researchName:u.missing.length?'Requires '+u.missing.map(id=>upgrades.get(id).name).join(', '):u.capacityBlocked?'Increase storage capacity':u.available?'Ready to purchase':'Not enough resources';
     const label=u.completed?'Purchased':u.status==='locked'?'Locked':'Purchase';
     if(row.status.textContent!==message)row.status.textContent=message;
     if(row.button.textContent!==label)row.button.textContent=label;
   }
 }
 return {pause,reset,clearFeedback,render(state){
   setText(get('status'),state.running?'Running':'Paused');
   setText(get('elapsed'),(state.elapsedMs/1000).toFixed(1)+' s');
   setText(get('ticks'),String(state.ticks));
   setText(pause,state.running?'Pause engine':'Resume engine');
   renderResources();
   renderAction();
   renderResearch();
   renderBuildings();
   renderUpgrades();
 }};
}
