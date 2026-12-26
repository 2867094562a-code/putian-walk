import {readFileSync as read,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
const trans=read('src/transit.js','utf8'),orig=existsSync('test/transit-v30-baseline.txt')?read('test/transit-v30-baseline.txt','utf8'):null;
const fn=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const ferry=read('src/ferry-model.js','utf8');
const surface=new Function('T',`
let open=true,y=1.35,upperY=4;
const stairX=3.055,stairBottom=-10.079,stairTop=-6.69,lowerCross=-9.94,upperCross=-6.42;
${fn(ferry,'function surface(','function exitPath(')}
return surface;`)({MathUtils:{clamp:(v,a,b)=>Math.max(a,Math.min(b,v))}});
function run(src,ms,touch,z,group=null){
 const player={x:0,z,yaw:0,h:1.35},keys=new Set(touch?[]:['KeyW']),joy={x:0,y:touch?-1:0},phase='cabin';
 let count=0;
 const render=()=>{};
 const extra=src.includes('function canDisembarkAtOrigin(')?fn(src,'function canDisembarkAtOrigin(','function exiting('):'';
 const walk=new Function('player','keys','joy','phase','boat','vehicle','chair','leg','route','pending','group','exiting','refresh',extra+fn(src,'function move(','function transferPort(')+';return move;')(player,keys,joy,phase,true,{surface},null,0,{optionalConnection:true},null,group,flag=>{assert(flag);count++},render);
 for(let i=0;i<Math.ceil(12/(ms/1000))&&!count;i++)walk(ms/1000);
 return {count,z:player.z};
}
let old=0,now=0;
for(let ms=7;ms<=120;ms++)for(const touch of [false,true]){
 if(orig){assert.equal(run(orig,ms,touch,-13.59).count,0);old++;}
 const fixed=run(trans,ms,touch,-13.59);
 assert.equal(fixed.count,1);assert.equal(fixed.z,-13.60);now++;
 assert.equal(run(trans,ms,touch,-13.59,{phase:'running'}).count,0);
}
console.log(JSON.stringify({previousStillInCabin:orig?old:'no historical fixture',patchedAutoDisembark:now,guardedDepartures:now}));
