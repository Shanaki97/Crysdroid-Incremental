import {RESOURCE_DEFINITIONS} from '../data/resources.js';
import {createResourceStore} from '../js/resources.js';
function resourceChecks(createResourceStore,defs){
 const s=createResourceStore(defs);let count=0;
 const check=(condition,label)=>{if(!condition)throw Error(label);count++;};
 const throws=fn=>{try{fn();return false;}catch{return true;}};
 check(s.all().map(r=>r.id).join(',')==='mana,wood,stone,tools,crops,coin,ore,ingot,component','all nine definitions');
 check(s.visible().length===1&&s.visible()[0].id==='mana','Mana only');
 check(s.get('mana').capacity===500&&s.get('wood').capacity===null,'source capacity and unknown capacity');
 check(s.all().every(r=>r.amount===0&&r.generation===0&&r.consumption===0),'neutral initialization');
 check(s.add('mana',490)===490&&s.add('mana',20)===10&&s.get('mana').amount===500,'clamp overflow');
 check(s.canAfford({mana:500})&&!s.canAfford({mana:501}),'affordability');
 check(!s.spend({mana:10,wood:1})&&s.get('mana').amount===500,'atomic failed spend');
 check(s.consume('mana',25)&&s.get('mana').amount===475,'consume');
 check(throws(()=>s.add('wood',1))&&s.get('wood').amount===0,'unknown capacity guarded');
 s.setCapacity('wood',20);s.reveal('wood');s.add('wood',12);
 check(s.visible().length===2&&s.get('wood').amount===12,'configure and reveal');
 check(s.spend({mana:5,wood:2})&&s.get('mana').amount===470&&s.get('wood').amount===10,'atomic successful spend');
 s.setCapacity('wood',3);check(s.get('wood').amount===3,'capacity reduction clamps');
 s.setRates('mana',2,1);s.update(10);check(s.get('mana').generation===2&&s.get('mana').consumption===1&&s.get('mana').amount===470,'rates are not automatic');
 check(throws(()=>s.add('mana',-1))&&throws(()=>s.spend({mana:NaN}))&&throws(()=>s.setCapacity('mana',Infinity))&&throws(()=>s.get('missing')),'invalid input guarded');
 const snap=s.get('mana');snap.amount=0;check(s.get('mana').amount===470,'snapshot isolation');
 s.reset();check(s.visible().length===1&&s.get('mana').amount===0&&s.get('wood').capacity===null,'reset');
 return `${count} resource checks passed`;
}
console.log(resourceChecks(createResourceStore,RESOURCE_DEFINITIONS));
