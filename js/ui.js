export function bindUI(config){
 const get=id=>document.getElementById(id);
 const pause=get('pause'), reset=get('reset');
 get('version').textContent='v'+config.version;
 return {pause,reset,render(state){
 get('status').textContent=state.running?'Running':'Paused';
 get('elapsed').textContent=(state.elapsedMs/1000).toFixed(1)+' s';
 get('ticks').textContent=String(state.ticks);
 pause.textContent=state.running?'Pause engine':'Resume engine';
 }};
}
