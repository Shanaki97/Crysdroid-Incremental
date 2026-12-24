export function createEngine(config,onRender,systems=[],scheduler={request:callback=>requestAnimationFrame(callback),cancel:id=>cancelAnimationFrame(id)}) {
  let running=false, frame=null, last=null, accumulator=0;
  const state={elapsedMs:0,ticks:0};
  const render=()=>onRender({...state,running});
  function step(now){
    frame=null;
    if(!running)return;
    if(last!==null)accumulator+=Math.min(Math.max(now-last,0),config.maxFrameMs);
    last=now;
    let changed=false;
    while(accumulator>=config.tickMs){
      changed=true;
      for(const system of systems)system.update(config.tickMs/1000);
      state.elapsedMs+=config.tickMs; state.ticks++; accumulator-=config.tickMs;
    }
    if(changed)render();
    if(running && frame===null)frame=scheduler.request(step);
  }
  return {
    refresh:render,
    start(){if(running)return;running=true;last=null;render();if(running&&frame===null)frame=scheduler.request(step);},
    pause(){running=false;if(frame!==null)scheduler.cancel(frame);frame=null;last=null;render();},
    reset(){state.elapsedMs=0;state.ticks=0;accumulator=0;last=null;for(const system of systems)system.reset?.();render();},
    get running(){return running;}
  };
}
