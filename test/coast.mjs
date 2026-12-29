// Offline regression test for the playable coast. This imports the same data
// and the same collision samplers as the browser, including the transit pier.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {findRoom,makeFieldNote,lengthHan} from '../src/field-notes.js';
import {standPoint,targetAvailable,seatDestination,listSeats} from '../src/walk-interactions.js';
import {arrivalPose} from '../src/visit-tools.js';
import {walkOnDeck} from '../src/ferry-experience.js';
import {dishes} from '../src/ferry-cafe.js';
import {createFerry} from '../src/ferry-model.js';
import {ferryAt} from '../src/ferry-sea.js';
import {skerries,moorings} from '../src/ferry-bay.js';
import {placeDepartingIsland,createIsland} from '../src/map/island-model.js';
import {shoreline} from '../src/map/shoreline.js';
import {gateX,ramps,playX,playZ,shore} from '../src/scenes/meizhou-shore.js';
import * as T from 'three';

const bundle=await build({stdin:{contents:[
 "import './src/materials/assets.js';",
 "export {auditCanvas,census} from './test/v31-world.js';",
 ].join('\n'),resolveDir:process.cwd()},bundle:true,format:'esm',platform:'node',write:false,
 loader:{'.webp':'dataurl','.jpg':'dataurl','.png':'dataurl','.svg':'dataurl'}});
const {auditCanvas,census}=await import('data:text/javascript;base64,'+Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
auditCanvas();
const eq=(a,b)=>Math.abs(a-b)<1e-5;
function walkCoast(low){
 const {a}=census('mazu',low);
 a.eye=a.spawn[1]-a.ground(a.spawn[0],a.spawn[2]);
 let count=0;
 function follow(...route){
  for(let j=1;j<route.length;j++){
   const [x,z]=route[j-1],[X,Z]=route[j];
   const n=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/.056));
   let last=a.ground(x,z);
   for(let i=0;i<=n;i++){
    const p=[x+(X-x)*i/n,z+(Z-z)*i/n],foot=standPoint(a,p,.5,last);
    assert.ok(foot,'Blocked on '+JSON.stringify(route)+' at '+p);
    last=foot[1];count++;
   }
  }
 }
 const junction=[gateX,35.16],turn=[gateX,54.38];
 follow([0,24.1],[0,35.16],junction,[45.39,35.16]);
 follow(junction,turn);
 for(const x of ramps)follow(turn,[x,54.38],[x,63.3]);
 const seats=listSeats(a).filter(s=>s.id.startsWith('mazu-shore'));
 assert.equal(seats.length,3);
 for(const s of seats){
  const [x,z]=s.entry;
  assert.ok(seatDestination(a,s),'Inaccessible seat '+s.id);
  const approach=x===1.38?gateX:x< -33?-42:-16;
  follow([approach,63.3],[x-2.8,63.3],[x-2.8,z+1.3],[x,z+1.3],[x,z]);
 }
 follow([gateX,63.3],[playX,playZ-2.56]);
 for(let x=-48;x<19;x+=.275){
  assert.equal(standPoint(a,[x,shore(x)+.1]),null,'Offshore walking at '+x);
  assert.ok(standPoint(a,[x,shore(x)-1.32]),'Cannot follow waterline at '+x);
 }
 const shores=a.coastStops;
 assert.deepEqual(shores.map(q=>q.id),['sand','lounge','promenade','temple']);
 for(const {position:[x,y,z]} of shores){
  assert.ok(standPoint(a,[x,z])&&eq(y,a.ground(x,z)+1.65),'Shore stop '+[x,y,z]);
 }
 for(const [x,z,id] of [[playX,playZ-2.56,'mazu-lianchi'],[45.39,35.16,'mazu-gongxia']]){
  const zone=findRoom(a.roomZones,x,z,a.ground(x,z));
  assert.equal(zone?.id,id);assert.ok(lengthHan(makeFieldNote('mazu',zone).text)>=100);
 }
 const sign=a.interactions.find(q=>q.title==='湄洲岛导览牌');
 assert.ok(targetAvailable(a,sign,sign.position,0)&&sign.activate().island);
 const item=a.interactions.find(q=>q.title==='莲池澳玩沙');
 const c=new T.Vector3(...item.position);
 assert.ok(targetAvailable(a,item,item.position,Math.PI));
 for(const aspect of [320/568,390/844,.4,.6,1,1.6]){
  const {floor:[x,y,z]}=arrivalPose(a,'sand',aspect);
  assert.ok(Math.abs(z-item.position[2])<=item.radius);
  assert.ok(targetAvailable(a,item,[x,y+a.eye,z],Math.PI));
 }
 let time=0;
 function advance(n){for(let i=0;i<n;i++){time+=.05;a.update(.05,time,c,'walk')}}
 for(let i=0;i<2;i++){
  for(const [t,label] of ['铲一堆沙','扣出沙塔','围起城墙','插旗点贝','引浪冲沙'].entries()){
   assert.equal(item.label(),label);
   assert.ok(item.activate().sandFocus);
   advance(10);
   assert.deepEqual(a.beachState(),{stage:Math.min(4,t+1),washing:t===4});
  }
  assert.equal(typeof item.activate(),'string');
  advance(61);
  assert.equal(item.label(),'铲一堆沙');
 }
 console.log(low?'Economy':'Fine',count,'shore samples, three benches and two sand/tide cycles OK');
}
function testDeck(){
 const v=createFerry({from:'mazuPier'},{cabinLights:true});
 const floor=v.deck.y,top=v.upperY;
 const starts=[[0,-10,floor],[0,-13.71,floor],[0,-6.42,top],[2.563,-6.59,top],[2.762,-6.18,top]];
 for(const y of [floor,top])for(let x=-3.12;x<3.4;x+=.242)for(let z=-10;z<5.5;z+=.337){
  const h=v.surface(x,z,y);if(h!==null)starts.push([x,z,h]);
 }
 for(const x of [2.675,3.055,3.41])for(let i=0;i<96;i++){
  const z=-10.079+i/95*3.389,y=floor+i/95*(top-floor);
  starts.push([x,z,v.surface(x,z,y)]);
 }
 for(const [x,z,h] of starts){
  assert.ok(Number.isFinite(h));
  for(const dest of ['cafe','stern','down','exit']){
   const path=dest==='exit'?v.exitPath(x,z,h):v.deckPath(x,z,h,dest),p={x,z,h,pitch:0,yaw:0};
   const end=path.at(-1);
   for(let i=0;i<125&&path.length;i++){
    if(!walkOnDeck(v,p,path,i%2?.043:.154))
     assert.fail('Blocked '+dest+' from '+[x,z,h]+' at '+[p.x,p.z,p.h]+' headed for '+path[0]);
   }
   assert.ok(!path.length&&eq(p.x,end[0])&&eq(p.z,end[1])&&eq(p.h,['down','exit'].includes(dest)?floor:top),'Path '+dest);
  }
 }
 assert.equal(v.seats.length,28);
 const upper=v.seats.filter(q=>q.deckIndex===1);
 assert.equal(upper.length,8);
 const m=v.cafe;
 assert.ok(!m.order(dishes[0].id,v.seats[0]));
 for(const seat of upper)for(const d of dishes){
  assert.ok(m.order(d.id,seat));assert.equal(m.id,d.id);
  for(let j=0;j<3;j++){assert.ok(m.taste());assert.ok(!m.taste());m.update(.6);assert.equal(m.bites,j+1)}
  assert.ok(!m.taste());m.clear();assert.equal(m.id,null);
 }
 console.log(starts.length*4,'deck itineraries,',upper.length*dishes.length,'orders OK');
}
function testAtlas(){
 assert.equal(shoreline.length,10);
 for(const ring of shoreline){
  assert.ok(ring.length>=5&&ring.every(([x,y])=>x>60&&x<1200&&y>90&&y<960));
 }
 const full=createIsland();
 assert.equal(full.monuments.length,5);
 assert.equal(full.monuments.filter(q=>q.arrival).length,3);
 assert.ok(full.points.length>3000);
 const pier=new T.Group(),island=placeDepartingIsland(pier),p=new T.Vector3(),t=new T.Vector3();
 ferryAt(0,p,t);pier.position.copy(p);pier.updateMatrixWorld(true);
 const pts=island.points.map(q=>new T.Vector3(...q).applyMatrix4(island.group.matrixWorld));
 let relief=Infinity,rocks=Infinity,boats=Infinity;
 for(let i=0;i<=1000;i++){
  const angle=ferryAt(i/1000,p,t);assert.ok(Number.isFinite(angle));
  for(const q of pts)relief=Math.min(relief,Math.hypot(q.x-p.x,q.z-p.z));
  for(const [x,z,w,h] of skerries)rocks=Math.min(rocks,Math.hypot(x-p.x,z-p.z)-Math.max(w,h));
  for(const [x,z] of moorings)boats=Math.min(boats,Math.hypot(x-p.x,z-p.z));
 }
 assert.ok(Math.min(rocks,boats,relief)>27,JSON.stringify({rocks,boats,relief}));
 console.log('1001 samples, minimum vessel-centre distances in scene units', {relief,rocks,boats});
}
try{
 testAtlas();testDeck();for(const low of [false,true])walkCoast(low);
}catch(e){
 // Keep data-URI stack traces from flooding CI logs.
 console.error(String(e.stack||e).split('\n').slice(0,10).map(s=>s.slice(0,420)).join('\n'));process.exitCode=1;
}
