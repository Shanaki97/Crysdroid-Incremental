import {mkdirSync,rmSync,cpSync,readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const version=JSON.parse(readFileSync('package.json','utf8')).version;
const hash=createHash('sha256');
function digest(path){for(const entry of readdirSync(path,{withFileTypes:true}).sort((a,b)=>a.name.localeCompare(b.name))){const file=join(path,entry.name);if(entry.isDirectory())digest(file);else{hash.update(file);hash.update(readFileSync(file));}}}
for(const dir of ['js','data','assets'])digest(dir);
for(const file of ['index.html','style.css'])hash.update(readFileSync(file));
const release=version+'-'+hash.digest('hex').slice(0,12);
const root='_site',target=join(root,'releases',release);
rmSync(root,{recursive:true,force:true});mkdirSync(target,{recursive:true});
for(const path of ['js','data','assets'])cpSync(path,join(target,path),{recursive:true});
cpSync('style.css',join(target,'style.css'));
const html=readFileSync('index.html','utf8').replace(/(href|src)="\.\/(style\.css|js\/game\.js)(?:\?[^"]*)?"/g,(_,attr,file)=>attr+'="./releases/'+release+'/'+file+'"');
writeFileSync(join(root,'index.html'),html);
writeFileSync(join(root,'.nojekyll'),'');
writeFileSync(join(root,'release.json'),JSON.stringify({version,release,commit:process.env.GITHUB_SHA??null},null,2));
console.log('Built '+release+' into '+root);
