// Local, no network. Exercise the actual production scene builders and
// the independent state used by the journal, route captions and mixer.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {standPoint} from '../src/walk-interactions.js';
import {towerWalk,arrivalPose,createNarrator} from '../src/visit-tools.js';
import {mountRideNotes} from '../src/ride-notes.js';
import {stampBook,normalizeStamp} from '../src/travel-card.js';
import {linkedJourneys} from '../src/journey-routes.js';

const store=new Map();
globalThis.localStorage={
 getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)
};
const note={at:98765,note:'<script>山海·印记</script>'};
const stamps=stampBook();
assert(stamps.save('mazu',note));
assert.deepEqual(stampBook().get('mazu'),note);
assert.equal(stamps.get('mulan'),null);
assert(!stamps.save('constructor',note));
assert(stamps.save('mazu',null));
assert.equal(stamps.get('mazu'),null);
assert.equal(normalizeStamp({at:1,note:42}),null);
assert.equal(normalizeStamp({at:-1,note:'x'}),null);
assert.equal(normalizeStamp({at:1,note:'雨'.repeat(40)}).note.length,32);
const volatile=stampBook(()=>{throw Error('storage disabled')});
assert(!volatile.save('mazu',note));assert.deepEqual(volatile.get('mazu'),note);
assert(!volatile.save('mazu',null));assert.equal(volatile.get('mazu'),null);
assert(stamps.save('mazu',note));
const blocked=stampBook(()=>({getItem:localStorage.getItem,removeItem(){throw Error('blocked')}}));
assert(!blocked.save('mazu',null));assert.deepEqual(blocked.get('mazu'),note);
stamps.save('mazu',null);
console.log('PASS isolated stamp data, malformed records and unavailable storage');

const muted={value:false},spoken=[],events={};
const voice={localService:true,lang:'zh-CN'};
const env={
 document:{hidden:false,addEventListener:(k,f)=>events[k]=f},
 SpeechSynthesisUtterance:class {constructor(text){this.text=text}},
 speechSynthesis:{getVoices:()=>[{localService:false,lang:'zh-CN'},voice],speak:msg=>spoken.push(msg),cancel:()=>{}}
};
const reader=createNarrator(()=>muted.value,env);
assert.equal(reader.say('先看石阶'), '');assert.equal(spoken[0].voice,voice);
env.document.hidden=true;events.visibilitychange();assert(!reader.active());env.document.hidden=false;
muted.value=true;assert.match(reader.say('静音'),/静音/);assert.equal(spoken.length,1);muted.value=false;
const caption={},radio={setAttribute(){}};
const leg=linkedJourneys[0].steps[0];
const ride=mountRideNotes({radio,caption,narrator:reader,stopName:id=>id==='wenjia'?'文甲码头':'湄洲岛码头'});
ride.change('cabin',leg);ride.change('travel',leg);
assert.match(caption.textContent,/下一站，文甲码头/);
assert.equal(spoken.length,1,'speech requires opt-in');
radio.onclick();assert(caption.hidden);radio.onclick();
assert.equal(spoken.length,2);assert.match(radio.textContent,/普通话/);
ride.progress(.42);ride.progress(.58);assert.equal(spoken.length,3);
ride.change('arrived',leg);assert.match(spoken.at(-1).text,/文甲码头到了/);
ride.close();assert(!reader.active()&&caption.hidden);
env.speechSynthesis.getVoices=()=>[{localService:false,lang:'zh-CN'}];
assert.match(reader.say('说明'),/未找到/);
ride.change('travel',leg);assert(!caption.hidden);assert.match(radio.textContent,/字幕/);
radio.onclick();assert(caption.hidden);ride.close();
console.log('PASS explicit local voice, muted and missing voice, departure, midpoint, arrival, teardown');

const JS=await build({stdin:{contents:`
 export {T,auditCanvas,census,scenes} from './test/v31-world.js';
 export {scenePhotos} from './src/photo-plaques.js';
 export {createSceneBgm,sceneTrack} from './src/scene-bgm.js';
 `,resolveDir:process.cwd()},bundle:true,write:false,platform:'node',format:'esm',
 loader:{'.webp':'dataurl','.jpg':'dataurl','.png':'dataurl','.svg':'dataurl','.mp3':'empty'}});
const {census,auditCanvas,scenes,scenePhotos,createSceneBgm,sceneTrack}=await import('data:text/javascript;base64,'+Buffer.from(JS.outputFiles[0].text).toString('base64'));
const doc={addEventListener:()=>{},hidden:false};
const catalog={backdrop:{mazu:{id:'island',mix:.44},guanghua:{id:'temple',mix:.75}},juke:[],clips:[]};
const mixer=()=>createSceneBgm({doc,catalog,urls:{island:'A',temple:'B'}});
mixer().pin('guanghua');
assert.equal(mixer().snapshot().pinned,'guanghua');
assert.equal(sceneTrack('mazu',{x:0,y:1,z:0},catalog,null,'guanghua').id,'temple');
mixer().pin('unknown');assert.equal(mixer().snapshot().pinned,null);
console.log('PASS pinned backdrop and fallback');
auditCanvas();
const photoKeys=new Set();
for(const id of Object.keys(scenes)){
 const photos=scenePhotos(id);assert(photos.length>0);
 for(const p of photos){
  assert(p.image.startsWith('data:image/webp')&&p.license&&p.author&&p.source,'missing credit for '+p.title);
  photoKeys.add(p.title);
 }
}
assert.equal(photoKeys.size,9);
const q=(walk,i)=>walk.step(10.4+7.5*Math.sin(i*Math.PI/180),7.5*Math.cos(i*Math.PI/180),true);
const walk=towerWalk();
for(let i=0;i<260;i++)q(walk,i);
for(let i=259;i>=0;i--)q(walk,i);
assert.deepEqual(walk.status(),{laps:0,progress:0});
for(let i=0;i<=360;i++)q(walk,i);
for(let i=360;i>=0;i--)q(walk,i);
assert.equal(walk.status().laps,2);
for(let i=0;i<100;i++)q(walk,i);
q(walk,212);assert.equal(walk.status().progress,0,'teleport');
walk.step(10.4,35,true);assert.equal(walk.status().progress,0);
for(const low of [true,false]){
 for(const id of Object.keys(scenes)){
  const {a}=census(id,low);
  const access=arrivalPose(a,'station');
  assert.equal(!!access,id!=='shaolin',id);
  assert.equal(arrivalPose(a,'untrusted'),null);
  if(access)assert(a.interactions.some(i=>i.kind==='transit'&&i.visibleFrom(a.transitAccess.position)));
  if(id==='mazu')for(const d of a.publicDoors.filter(d=>d.id.startsWith('west-'))){
   const pose=arrivalPose(a,d.id);assert(pose&&pose.floor.every(Number.isFinite)&&pose.look.every(Number.isFinite));
  }
  if(id==='guanghua'){
   const circle=towerWalk();
   for(let i=0;i<=720;i++){
    const theta=i*Math.PI/360,x=10.4+7.5*Math.sin(theta),z=7.5*Math.cos(theta);
    assert(standPoint(a,[x,z]),'blocked tower circuit at '+i);
    circle.step(x,z,true);
   }
   assert.equal(circle.status().laps,1);
  }
  if(id==='xinghua'){
   for(const name of ['整理米粉干','猜荔枝灯谜','翻阅实景图册','一颗荔枝','荔枝分拣秤','书铺翻图谱','筛上摊米粉']){
    const it=a.interactions.find(i=>i.title===name);assert(it,name);
    const [x,,z]=it.position;assert(standPoint(a,[x,z]),name+' blocked');
   }
  }
  a.group.clear();
 }
 console.log('PASS nine credited photographs, boarding poses, shop counters and 720-step circuit',low?'economy':'fine');
}
