// Test only gain automation and transitions. The build loads no audio bytes.
import assert from 'node:assert/strict';
import {build} from 'esbuild';
const out=await build({entryPoints:['src/scene-bgm.js'],format:'esm',platform:'node',
  loader:{'.mp3':'empty'},bundle:true,write:false});
const {createSceneBgm,equalPower}=await import('data:text/javascript;base64,'+Buffer.from(out.outputFiles[0].text).toString('base64'));
const none=()=>{};
const catalog={backdrop:{mazu:{id:'land',mix:.55}},ferry:{id:'boat',mix:.55},bus:{'*':{id:'wheels',mix:.6}},juke:[],clips:[]};
const urls={land:'one',boat:'two',wheels:'three'};
globalThis.fetch=async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(0)});
globalThis.localStorage={getItem:()=>null,setItem:none};
const doc={hidden:false,addEventListener:none};
let tick;
globalThis.setInterval=fn=>{tick=fn;return 1;};
for(const profile of ['native','fallback','interrupted']){
 let t=0,ramps=0,failOnce=profile==='interrupted';
 const automation=[];
 const param=()=>{
   const scheduled=[];
   automation.push(scheduled);
   const clear=now=>scheduled.splice(0,scheduled.length,...scheduled.filter(x=>x<now));
   return {
     cancelScheduledValues:clear,
     cancelAndHoldAtTime:profile==='fallback'?undefined:clear,
     setValueAtTime(value,at){assert(Number.isFinite(value)&&at>=t);},
     linearRampToValueAtTime(value,at){
       if(failOnce&&ramps>50){failOnce=false;throw Error('single automation failure');}
       assert(value>=0&&value<=1&&at>t&&at>(scheduled.at(-1)??0));
       scheduled.push(at);ramps++;
     },
     setTargetAtTime(value,at){assert(value>=0&&value<=1&&at===t);},
     setValueCurveAtTime(){assert.fail('a time range should not remain reserved across a reversal');}
   };
 };
 globalThis.AudioContext=class{
  state='running';destination={};
  get currentTime(){return t;}
  createBufferSource(){return {connect:none,disconnect:none,start:none,stop:none};}
  createGain(){return {gain:param(),connect:none,disconnect:none};}
  async decodeAudioData(){return {};}
 };
 const mixer=createSceneBgm({urls,doc,catalog});mixer.unlock();
 const change=async (seconds,kind)=>{
   t=seconds;
   mixer.update(.024,{site:'mazu',pos:{x:0,y:1.65,z:0},ride:kind?{kind,line:'361'}:null});
   tick();await new Promise(r=>setImmediate(r));tick();
   const snap=mixer.snapshot();
   assert(snap.voiceGains.every(g=>Number.isFinite(g.gain)&&g.gain>=0));
   return snap.active;
 };
 assert.equal(await change(10,null),'land');
 assert.equal(await change(13.872,'ferry'),'land');
 assert.equal(await change(16.02133333333333,'ferry'),'boat');
 assert.equal(await change(16.023,'ferry'),'boat');
 await change(16.04,'bus');
 await change(16.98,'ferry');
 assert.equal(await change(19.16,'ferry'),'boat');
 await change(19.18,'bus');
 assert.equal(await change(21.61,'bus'),'wheels');
 await change(22,null);
 assert.equal(await change(24.51,null),'land');
 assert.equal(ramps===0,profile==='fallback');
 mixer.setEnabled(false);assert.equal(mixer.snapshot().active,null);
 console.log(profile,'ok',ramps,'ramp segments');
}
for(let i=0;i<=100;i++){
 const [a,b]=equalPower(i/100);
 assert(Math.abs(a*a+b*b-1)<1e-12);
}
