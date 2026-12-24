import {createEngine} from '../js/engine.js';
import {CONFIG} from '../js/config.js';
function smoke(createEngine,CONFIG){
  let next=0;const pending=new Map();let view,updates=0,resets=0,dt=0;
  const scheduler={request(fn){pending.set(++next,fn);return next;},cancel(id){pending.delete(id);}};
  const advance=now=>{const current=[...pending.values()];pending.clear();for(const fn of current)fn(now);};
  const assert=(condition,message)=>{if(!condition)throw Error(message);};
  const engine=createEngine(CONFIG,s=>view=s,[{update(seconds){updates++;dt+=seconds;},reset(){resets++;}}],scheduler);
  engine.start();engine.start();assert(pending.size===1 && view.running,'start is idempotent');
  advance(0);advance(100);advance(250);assert(view.ticks===2 && view.elapsedMs===200 && updates===2,'fixed ticks');
  engine.pause();advance(5000);assert(!view.running && view.ticks===2 && pending.size===0,'pause');
  engine.start();advance(6000);advance(6050);assert(view.ticks===3,'resume retains partial tick without catch-up');
  advance(10000);assert(view.ticks===5 && Math.abs(dt-.5)<1e-9,'long frame is capped');
  engine.reset();assert(view.ticks===0 && view.elapsedMs===0 && resets===1 && view.running,'reset');
  advance(11000);advance(11100);assert(view.ticks===1,'engine runs after reset');
  engine.pause();assert(pending.size===0,'scheduler cleanup');
  return '8 engine checks passed';
}
console.log(smoke(createEngine,CONFIG));
