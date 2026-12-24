import {ACTION_DEFINITIONS} from '../data/actions.js';
import {RESOURCE_DEFINITIONS} from '../data/resources.js';
import {createResourceStore} from '../js/resources.js';
import {createActions} from '../js/actions.js';
function actionChecks(createActions,createResourceStore,defs,actionDefs){
 const s=createResourceStore(defs),a=createActions(actionDefs,s);
 let n=0;const check=(x,msg)=>{if(!x)throw Error(msg);n++;};
 check(a.get('gather-mana').available&&a.get('gather-mana').baseGain===1,'initial action');
 check(a.execute('gather-mana')===1&&s.get('mana').amount===1,'single click');
 for(let i=0;i<9;i++)a.execute('gather-mana');
 check(s.get('mana').amount===10,'repeated clicks');
 check(s.visible().length===1&&s.all().filter(r=>r.id!=='mana').every(r=>r.amount===0),'other resources unchanged');
 s.add('mana',489.5);
 check(a.execute('gather-mana')===0.5&&s.get('mana').amount===500,'partial gain at cap');
 check(a.get('gather-mana').atCapacity&&!a.get('gather-mana').available&&a.execute('gather-mana')===0,'capacity guard');
 s.consume('mana',2);check(a.get('gather-mana').available&&a.execute('gather-mana')===1,'reenabled after spend');
 s.update(10);check(s.get('mana').amount===499,'no passive gain');
 s.reset();check(s.get('mana').amount===0&&a.get('gather-mana').available,'reset');
 const hidden=createActions([{id:'test',resourceId:'wood',baseGain:1}],s);
 check(!hidden.get('test').available&&hidden.execute('test')===0,'unconfigured guard');
 s.setCapacity('wood',5);check(hidden.execute('test')===0,'hidden guard');
 s.reveal('wood');check(hidden.execute('test')===1,'generic action');
 let bad=false;try{a.execute('unknown')}catch{bad=true}check(bad,'unknown action');
 return n+' manual action checks passed';
}
console.log(actionChecks(createActions,createResourceStore,RESOURCE_DEFINITIONS,ACTION_DEFINITIONS));
