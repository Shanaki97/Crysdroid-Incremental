export const formatResource = n => new Intl.NumberFormat('en',{maximumFractionDigits:3}).format(n);
export function bindUI(config,resources,actions){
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
   const title=action.name+' (+'+formatResource(action.baseGain)+')';
   if(gather.textContent!==title)gather.textContent=title;
   const message=action.atCapacity?'Mana storage full.':action.available?'+'+formatResource(action.baseGain)+' Mana per click':'Action unavailable.';
   if(gatherInfo.textContent!==message)gatherInfo.textContent=message;
 }
 gather.addEventListener('click',()=>{actions.execute('gather-mana');renderResources();renderAction();});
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
     row.amount.textContent=formatResource(r.amount);
     row.capacity.textContent=r.capacity===null?'Capacity not configured':'/ '+formatResource(r.capacity);
     row.meter.hidden=r.capacity===null||r.capacity===0;
     row.meter.max=r.capacity||1;row.meter.value=r.amount;
     row.rates.textContent='+'+formatResource(r.generation)+'/s · −'+formatResource(r.consumption)+'/s';
   }
 }
 return {pause,reset,render(state){
   get('status').textContent=state.running?'Running':'Paused';
   get('elapsed').textContent=(state.elapsedMs/1000).toFixed(1)+' s';
   get('ticks').textContent=String(state.ticks);
   pause.textContent=state.running?'Pause engine':'Resume engine';
   renderResources();
   renderAction();
 }};
}
