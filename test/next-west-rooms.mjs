// Node regression test for the four walk-in exhibits and the retained route.
// Run with "node test/next-west-rooms.mjs" from the project root.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {findRoom,makeFieldNote} from '../src/field-notes.js';
import {lineVisible,standPoint,targetAvailable} from '../src/walk-interactions.js';

const bundle=await build({stdin:{contents:[
  "import './src/materials/assets.js';",
  "export {auditCanvas,census,T} from './test/v31-world.js';",
  "export {attachSiteRelief} from './src/materials/site-relief.js';",
 ].join('\n'),resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',write:false,
 loader:{'.webp':'dataurl','.jpg':'dataurl','.png':'dataurl','.svg':'dataurl'}});
const {T,auditCanvas,census,attachSiteRelief}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].text).toString('base64'));
auditCanvas();
const close=(a,b)=>Math.abs(a-b)<1e-4;
function run(low){
 const {a}=census('mazu',low);
 attachSiteRelief(T,a.group,'mazu',low);
 const doors=a.publicDoors.filter(d=>d.id.startsWith('west-'));
 assert.deepEqual(doors.map(x=>x.id),['west-天后宫','west-太子殿','west-朝天阁','west-升天楼']);
 assert.equal(a.publicDoors.filter(d=>d.id.startsWith('mazu-main-hall-')).length,3);
 assert.deepEqual(a.spawn,[0,1.65,24.1]);
 const eye=([x,z])=>[x,a.ground(x,z)+1.65,z];
 const room=([x,z])=>findRoom(a.roomZones,x,z,a.ground(x,z));
 const can=([x,z])=>{
   const foot=a.ground(x,z);
   if(!standPoint(a,[x,z]))return false;
   return !a.colliders.some(({min,max})=>{
     if(foot+.07>=max[1]||foot+1.75<=min[1])return false;
     return Math.hypot(x-T.MathUtils.clamp(x,min[0],max[0]),z-T.MathUtils.clamp(z,min[2],max[2]))<.26;
   });
 };
 function trace(from,to,label){
   const length=Math.hypot(to[0]-from[0],to[1]-from[1]),steps=Math.ceil(length/.045);
   let y=a.ground(...from);
   for(let i=0;i<=steps;i++){
     const p=from.map((s,j)=>T.MathUtils.lerp(s,to[j],i/steps)),v=a.ground(...p);
     assert(can(p),label+' blocked at '+p);
     assert(Math.abs(y-v)<.52,label+' step '+Math.abs(y-v));y=v;
   }
 }
 const opaque=[],counts={};
 let atlas;
 a.group.traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent||!o.geometry)return;
   if(o.name==='西轴数字展厅 · 四门额与四展签')atlas=o;
   if(o.material.userData?.reliefKind)counts[o.material.userData.reliefKind]=true;
   opaque.push(o);
 });
 assert(atlas);
 assert.equal(atlas.material.map.image.words.length,12);
 assert.equal(atlas.geometry.attributes.position.count,48);
 if(!low)for(const name of ['wood','stone','granite','tile','brick'])assert(counts[name],name);
 else assert.deepEqual(counts,{});
 function cast(from,direction,distance){
   const r=new T.Raycaster(new T.Vector3(...from),new T.Vector3(...direction).normalize(),.001,distance);
   return r.intersectObjects(opaque,false)[0];
 }
 const info=[];
 for(const {id,outside,inside} of a.publicDoors){
   trace(outside,inside,id+' in');trace(inside,outside,id+' out');
   if(!id.startsWith('west-'))continue;
   const [u,v]=inside,[x,z]=outside,dx=u-x,dz=v-z,L=Math.hypot(dx,dz);
   assert(!room(outside),id+' outside has a room note');
   const zone=room(inside);
   assert.equal(zone?.id,id);
   assert(makeFieldNote('mazu',zone).text.includes('数字展厅'));
   assert(lineVisible(a,eye(outside),eye(inside),{worldFloor:true}),id);
   for(const sign of [-1,1]){
     const offset=([X,Z])=>[X-sign*dz/L*.215,Z+sign*dx/L*.215];
     trace(offset(outside),offset(inside),id+' shoulder');
   }
   for(const height of [.22,1.33,1.65,2.33]){
     const wall=cast([x,a.ground(x,z)+height,z],[dx,0,dz],L-.015);
     assert(!wall,id+' an opaque mesh closes the opening at '+height+' / '+wall?.object.name);
   }
   const slab=cast(eye(inside),[0,-1,0],1.75),ceiling=cast(eye(inside),[0,1,0],3.5);
   assert(slab&&Math.abs(slab.distance-1.65)<.012,id+' ground mismatch '+slab?.distance);
   assert(ceiling&&ceiling.distance>.8,id+' missing deck');
   const back=cast(eye(inside),[dx,0,dz],3.1);
   assert(back,id+' no rear wall');
   assert(!can([u+dx/L*(dz ? .835 : 1.54),v+dz/L*(dz ? .835 : 1.54)]),id+' missing table collision');
   // The first-floor walls should form a closed perimeter on both sides
   // and at the rear, with a single passage toward the entrance.
   for(let i=-8;i<=8;i++){
     const angle=Math.PI*i/16,cs=Math.cos(angle),sn=Math.sin(angle);
     const D=[(cs*dx-sn*dz)/L,(cs*dz+sn*dx)/L];
     let stopped=false;
     for(let j=1;j<=56;j++)if(!can([u+D[0]*j*.092,v+D[1]*j*.092])){stopped=true;break;}
     assert(stopped,id+' wall leak '+angle);
   }
   info.push({id,from:standPoint(a,outside),to:standPoint(a,inside),ceiling:+ceiling.distance.toFixed(3)});
 }
 for(const [p,q] of [[[-38,13.5],[-38,-49.2]],[[-38,-20],[-44,-20]],[[-38,-20],[-32,-20]],
  [[-38,-34.61],[-44.13,-34.61]],[[-38,-34.61],[-32.11,-34.61]],[[-32.11,-34.61],[-32.11,-35.42]]])trace(p,q,'main route');
 const ids=['west-sleeping','west-prince','tower-oct','tower-hex'];
 for(const id of ids){
   const item=a.interactions.find(i=>i.id==='mazu-visit-'+id);
   assert(item&&can(item.approach),id+' unreachable');
   const [x,,z]=item.position,[u,,v]=item.target;
   assert(targetAvailable(a,item,item.position,Math.atan2(x-u,z-v)),id+' sight line blocked');
   assert(!can([u,v]),id+' missing fixture collision');
   const before=a.mazuVisitAudit()[id];
   item.activate();
   for(let i=0;i<18;i++)a.update(.09,i*.09,new T.Vector3(...item.position),'walk');
   const after=a.mazuVisitAudit()[id];
   assert(after.active&&after.count===before.count+1);
   assert.notDeepEqual(before.value,after.value,id+' motion');
 }
 console.log('PASS',low?'economy':'fine',a.colliders.length,'colliders',Object.keys(counts).join(','));
 console.log(JSON.stringify(info));
}
for(const low of [false,true])run(low);
