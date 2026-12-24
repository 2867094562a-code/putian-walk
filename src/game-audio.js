// Original sound design, synthesized from samples generated in this file.
// No microphone, external recordings, autoplay music, or network requests.
import {makeFerryAmbience} from './ferry-ambient.js';
import {makeBusMotor} from './bus-motor-audio.js';
const key='putian.audio.mute.v1', tau=Math.PI*2;
const footKey='putian.audio.footsteps.v2';
const materials={
 // Sole impact, toe roll, and surface texture are independently damped.
 stone:{time:.246,heel:97,toe:179,cutoff:1270,texture:.21,gap:.044,damp:34,body:.71,skid:.14},
 brick:{time:.225,heel:113,toe:243,cutoff:1690,texture:.30,gap:.051,damp:41,body:.60,skid:.22},
 wood:{time:.285,heel:76,toe:148,cutoff:1110,texture:.13,gap:.058,damp:27,body:.84,skid:.09},
 earth:{time:.202,heel:62,toe:109,cutoff:1010,texture:.29,gap:.034,damp:39,body:.57,skid:.25},
 deck:{time:.230,heel:105,toe:173,cutoff:1250,texture:.12,gap:.044,damp:42,body:.63,skid:.09}
};
const instruments={woodtap:.14,drum:1.04,pipa:1.22,gong:2.26,waterfall:4.15,brook:3.35,bell:2.18,soundcheck:.89};
const levels={woodtap:.67,drum:.73,pipa:.68,gong:.65,waterfall:.51,brook:.37,bell:.43,soundcheck:.53}, masterLevel=.58;
const makeSeed=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)|0)>>>0)/4294967296*2-1;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const has=(record,k)=>Object.prototype.hasOwnProperty.call(record,k);
function finish(samples,sr,peak){
 // Remove slow offsets, fade to true zero, and retain a consistent headroom.
 let low=0,max=0;
 const tail=Math.floor(.03*sr);
 for(let i=0;i<samples.length;i++){
  low+=.005*(samples[i]-low);
  const x=(samples[i]-low)*Math.min(i/(.00135*sr),1,(samples.length-i-1)/tail);
  samples[i]=x;max=Math.max(max,Math.abs(x));
 }
 const factor=max?peak/max:1;
 for(let i=0;i<samples.length;i++)samples[i]*=factor;
 return samples;
}
function stepSample(m,sr,variant){
 const out=new Float32Array(Math.round(m.time*sr));
 const noise=makeSeed(86467+(m.heel<<10)+variant*7919);
 const tune=1+(variant-1)*.046;
 const alpha=f=>1-Math.exp(-tau*f/sr);
 const warmA=alpha(340),surfaceA=alpha(m.cutoff),finalA=alpha(m.cutoff*.85);
 const gap=m.gap*(1+(variant-1)*.10);
 const force=[.88,1,.94][variant];
 let warm=0,surface=0,sole=0;
 const contact=(t,attack,decay)=>t>0?(1-Math.exp(-((t/attack)**2)))*Math.exp(-t*decay):0;
 for(let i=0;i<out.length;i++){
  const t=i/sr,n=noise(),u=t-gap;
  warm+=warmA*(n-warm);surface+=surfaceA*(n-surface);
  const heel=contact(t,.0068,m.damp),toe=contact(u,.009,m.damp*.87);
  const bass=Math.sin(tau*t*tune*m.heel);
  const shell=Math.sin(tau*t*tune*m.heel*2.13+.22)*.24;
  const toeBody=u>0?Math.sin(tau*u*tune*m.toe+.12):0;
  const grit=1+.21*Math.sin(t*158+.8*variant)+.13*Math.sin(t*285+.5);
  const brush=contact(u,.014,32)*m.skid;
  const input=force*((bass+shell)*m.body*heel+toeBody*m.body*.42*toe
   +warm*(heel*.56+toe*.27)+(surface-warm)*(m.texture*(heel+toe*.66)*grit+brush));
  sole+=finalA*(input-sole);out[i]=sole;
 }
 return finish(out,sr,[.51,.56,.53][variant]);
}
function drumSample(sr){
 const out=new Float32Array(Math.round(instruments.drum*sr)),noise=makeSeed(39286);
 let slow=0;
 for(let i=0;i<out.length;i++){
  const t=i/sr,r=noise();
  slow+=.073*(r-slow);
  const pitch=t+.085*(1-Math.exp(-t*19))/19;
  const strike=(r*.267+slow*.437)*Math.exp(-t*69);
  const low=Math.sin(tau*91*pitch)*.52*Math.exp(-t*8.6);
  const head=(.321*Math.sin(tau*149*pitch)+.137*Math.sin(tau*247*pitch+.1)+.094*Math.sin(tau*397*pitch))*Math.exp(-t*18.6);
  const rim=.126*Math.sin(tau*412*pitch+.3)*Math.exp(-t*27.3);
  const room=t>.024?.12*slow*Math.exp(-(t-.024)*9.4):0;
  out[i]=(strike+low+head+rim+room)*(1-Math.exp(-t*561));
 }
 return finish(out,sr,.9);
}
function pipaSample(sr){
 // Four plucked courses. Fractional-delay strings ring through damped body resonances.
 const out=new Float32Array(Math.round(instruments.pipa*sr));
 const freqs=[164.814,220,293.665,329.628], delays=[0,.081,.167,.286];
 const rand=makeSeed(722381);let bodyA=0,bodyB=0;
 for(let j=0;j<freqs.length;j++){
  const period=sr/freqs[j]-.5,n=Math.floor(period),fraction=period-n;
  const ring=new Float32Array(n+3),damp=.9961-j*.00047;
  let f=0,prev=0;
  for(let i=0;i<ring.length;i++){f+=.37*(rand()-f);ring[i]=f*.87+rand()*.13;}
  const at=Math.round(delays[j]*sr);
  for(let i=at, k=0;i<out.length;i++,k++){
   const w=k%ring.length,a=(w+3)%ring.length,b=(w+2)%ring.length;
   const y=ring[a]*(1-fraction)+ring[b]*fraction;
   ring[w]=.5*(y+prev)*damp;prev=y;
   const t=k/sr;
   const resonance=.081*Math.sin(tau*327.2*t)*Math.exp(-t*20)+.071*Math.sin(tau*583.9*t)*Math.exp(-t*26);
   const pick=.154*rand()*Math.exp(-t*675);
   out[i]+=(y*.77+pick+resonance)*(.99-j*.147)*Math.exp(-t*5.79);
  }
 }
 for(let i=0;i<out.length;i++){
  bodyA+=.123*(out[i]-bodyA);bodyB+=.014*(out[i]-bodyB);
  out[i]=out[i]*.799+(bodyA-bodyB)*.369;
 }
 return finish(out,sr,.9);
}
function gongSample(sr){
 const out=new Float32Array(Math.round(instruments.gong*sr)),rand=makeSeed(699192);
 const partials=[[162,.28,2.52],[255.8,.22,2.24],[323.22,.16,2.55],[419,.103,3.8],[623.64,.09,4.2],[658.98,.067,3.59],[881.31,.063,5.08],[1193.22,.047,6.51],[1637.3,.032,10.2],[2011,.024,13]];
 let r=0;
 for(let i=0;i<out.length;i++){
  const t=i/sr;
  let sum=0;const swelling=1-Math.exp(-t*42);
  for(let j=0;j<partials.length;j++){
   const [f,amp,decay]=partials[j];
   const bend=.0055*(1-Math.exp(-t*7))*(j%3===0?-1:1);
   const beat=j>3?.47+.51*Math.sin(t*(4+j*.81)+.7*j):1;
   sum+=Math.sin(tau*f*(t+bend)+j*.34)*amp*Math.exp(-decay*t)*swelling*beat;
  }
  const raw=rand();r+=.17*(raw-r);
  out[i]=sum+.12*(raw-r)*Math.exp(-t*122)+.14*r*Math.exp(-t*38);
 }
 return finish(out,sr,.82);
}

// Short listening-cup demo: two independent noise bands and damped splash
// envelopes. It is not a real recording and never requests a microphone.
function waterfallSample(sr){
 const out=new Float32Array(Math.round(instruments.waterfall*sr)),rnd=makeSeed(2841093);
 let bass=0,body=0,air=0;
 for(let i=0;i<out.length;i++){
  const t=i/sr,n=rnd();
  bass+=.008*(n-bass);body+=.119*(n-body);air+=.38*(n-air);
  const fall=.77+.09*Math.sin(t*5.2)+.07*Math.sin(t*12.7+.61*Math.sin(t*4.4));
  const white=.061*Math.sin(t*24.5)+.57*Math.abs(Math.sin(t*14.1+.372*Math.sin(t*5.7)))**13;
  const splash=(air-body)*(.14+.21*white);
  const envelope=Math.min(1,t/.36,(instruments.waterfall-t)/.48);
  out[i]=(bass*.74+body*.44+splash)*Math.max(0,envelope)*fall;
 }
 return finish(out,sr,.77);
}

function bellSample(sr){
 const out=new Float32Array(Math.round(instruments.bell*sr)),rnd=makeSeed(493271);
 const modes=[[196,.55,2.25],[314.6,.21,3.9],[494.1,.139,4.76],[709.2,.074,6.8],[1002.5,.053,9.4]];
 for(let i=0;i<out.length;i++){
  const t=i/sr;let ring=0;
  for(const [f,a,d] of modes)ring+=a*Math.sin(f*tau*t)*Math.exp(-d*t)*(.91+.09*Math.cos(1.1*t*f*.015));
  out[i]=(ring+.08*rnd()*Math.exp(-t*119))*(1-Math.exp(-t*450));
 }
 return finish(out,sr,.75);
}

// A light, granular thread of water with separate small droplet pulses.
function brookSample(sr){
 const out=new Float32Array(Math.round(instruments.brook*sr)),rnd=makeSeed(579631);
 let slow=0,mid=0,pulse=0,phase=0;
 for(let i=0;i<out.length;i++){
  const t=i/sr,n=rnd();
  slow+=.026*(n-slow);mid+=.28*(n-mid);
  if(i%Math.round(sr*.029)===0&&n>.39){pulse=.58+.31*n;phase=0}
  phase+=(764+407*pulse)/sr;pulse*=Math.exp(-1/(.018*sr));
  const flow=.62+.19*Math.sin(t*9.3+.61*Math.sin(t*4.1));
  const envelope=Math.min(1,t/.29,(instruments.brook-t)/.42);
  out[i]=((mid-slow)*flow*.51+(n-mid)*.058+Math.sin(phase*tau)*pulse*.10)*Math.max(0,envelope);
 }
 return finish(out,sr,.60);
}

// A separate exhibit cue; the four-floor audition uses the live footstep bus.
function testSample(sr){
 const src=drumSample(sr),out=new Float32Array(Math.round(instruments.soundcheck*sr));
 out.set(src.subarray(0,out.length));return finish(out,sr,.69);
}
// Deterministic pure PCM used by the browser and the offline regression tests.
export function synthesize(cue,sampleRate=44100,variant=0){
 const sr=clamp(Math.round(sampleRate||44100),8000,96000);
 if(has(materials,cue))return stepSample(materials[cue],sr,Math.abs(variant|0)%3);
 if(cue==='woodtap'){
  const a=new Float32Array(Math.round(sr*instruments.woodtap)),rand=makeSeed(813);
  for(let i=0;i<a.length;i++){const t=i/sr;a[i]=Math.exp(-45*t)*(Math.sin(tau*681*t)+.58*Math.sin(tau*1284*t))+.7*rand()*Math.exp(-270*t)}
  return finish(a,sr,.87);
 }
 if(cue==='drum')return drumSample(sr);
 if(cue==='pipa')return pipaSample(sr);
 if(cue==='gong')return gongSample(sr);
 if(cue==='waterfall')return waterfallSample(sr);
 if(cue==='bell')return bellSample(sr);
 if(cue==='brook')return brookSample(sr);
 if(cue==='soundcheck')return testSample(sr);
 return null;
}

function savedMute(){
 try{return globalThis.localStorage?.getItem(key)==='1'}catch{return false}
}
export function initAudio({onMute,onState}={}){
 const Audio=globalThis.AudioContext||globalThis.webkitAudioContext;
 const docs=globalThis.document,client=globalThis.window;
 const voices=new Set(),cache=new Map();
 let ferryAmbience=null,footBus=null,footVolume=.48,feetAudition=0;
 try{const raw=globalThis.localStorage?.getItem(footKey);if(raw!==null&&raw!==undefined&&Number.isFinite(+raw))footVolume=clamp(+raw,0,1)}catch{}
 let ctx=null,master=null,busMotor=null,resumeAt=-Infinity,resumeId=0,resumePending=false,disposed=false,silent=savedMute(),focused=true;
 let previous=null,distance=0,idle=0,speed=0,alternate=0,meter=0,lastWalk=false;
 let duckUntil=0;
 let lastCueAt=-Infinity,pending=null,stateTimer=0,state='not-created',lastEffect=null,lastStep=null;
 const count={woodtap:0,stone:0,brick:0,wood:0,earth:0,deck:0,drum:0,pipa:0,gong:0,waterfall:0,brook:0,bell:0,soundcheck:0};
 const inPage=()=>!docs?.hidden&&focused;
 const clock=()=>globalThis.performance?.now?.()??Date.now();
 function clearTravel(){previous=null;distance=0;idle=0;speed=0;lastWalk=false}
 const status=()=>silent?'muted':!Audio||disposed?'unavailable':!inPage()?'paused':ctx?.state==='running'?'running':
   resumePending?'opening':resumeAt>-Infinity?'blocked':'waiting';
 function emit(){
   const next=status();
   if(state!==next){state=next;onState?.(state);}
 }
 function quiet(cancel=true){
  if(ctx&&master){
   const t=ctx.currentTime;
   master.gain.cancelScheduledValues(t);
   master.gain.setTargetAtTime(silent||!inPage()?0:masterLevel,t,.016);
   if(cancel)for(const voice of voices)try{voice.stop(t+.075)}catch{}
  }
  if(cancel){pending=null;busMotor?.set(0);ferryAmbience?.set(false);}
  clearTravel();emit();
 }
 function visibility(){quiet(!inPage())}
 function blur(){focused=false;quiet()}
 function focus(){focused=true;quiet(false)}
 docs?.addEventListener('visibilitychange',visibility);
 client?.addEventListener('blur',blur);
 client?.addEventListener('focus',focus);
 onMute?.(silent);emit();
 function stateChanged(){
  if(ctx?.state==='running'){
   resumePending=false;
   clearTimeout(stateTimer);
   // One immediate gesture's cue may be waiting for iOS/embedded playback.
   // Do not play an old exhibit after a long browser suspension.
   const q=pending;pending=null;
   if(q&&clock()<=q.expires&&inPage()&&!silent)effect(q.cue);
  }
  emit();
 }
 function unlock(){
  if(!Audio||disposed||silent||!inPage()){emit();return false;}
  try{
   if(!ctx||ctx.state==='closed'){
    ctx=new Audio({latencyHint:'interactive'});
    master=ctx.createGain();
    master.gain.value=masterLevel;
    const compressor=ctx.createDynamicsCompressor();
    compressor.threshold.value=-16;compressor.knee.value=17;compressor.ratio.value=3.7;
    compressor.attack.value=.008;compressor.release.value=.13;
    footBus=ctx.createGain();footBus.gain.value=footVolume;footBus.connect(master);
    master.connect(compressor);compressor.connect(ctx.destination);
    ctx.addEventListener?.('statechange',stateChanged);
   }
   if(ctx.state==='running'){stateChanged();return true;}
   const now=clock();
   if(resumePending&&now-resumeAt<850)return true;
   resumePending=true;resumeAt=now;const id=++resumeId;
   clearTimeout(stateTimer);
   stateTimer=setTimeout(()=>{
    if(id!==resumeId||disposed)return;
    resumePending=false;stateChanged();
   },850);
   emit();
   Promise.resolve(ctx.resume()).then(()=>{
    if(id!==resumeId||disposed)return;
    resumePending=false;stateChanged();
   },()=>{
    if(id!==resumeId||disposed)return;
    resumePending=false;pending=null;clearTravel();emit();
   });
   return ctx.state==='running'||resumePending;
  }catch{resumePending=false;resumeAt=clock();emit();return false;}
 }
 function setMuted(value=!silent){
  const next=Boolean(value);
  if(next===silent)return silent;
  silent=next;
  try{globalThis.localStorage?.setItem(key,silent?'1':'0')}catch{}
  quiet(silent);onMute?.(silent);return silent;
 }
 function voice(cue,variant,level,rate,pan){
  if(!ctx||!master||silent||!inPage()||disposed||ctx.state!=='running')return false;
  const id=cue+':'+variant;
  let buf=cache.get(id);
  if(!buf){
   const data=synthesize(cue,ctx.sampleRate,variant);
   if(!data)return false;
   buf=ctx.createBuffer(1,data.length,ctx.sampleRate);
   buf.getChannelData(0).set(data);cache.set(id,buf);
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain();
  const stereo=pan&&typeof ctx.createStereoPanner==='function'?ctx.createStereoPanner():null;
  const target=has(materials,cue)?footBus:master;
  if(stereo){stereo.pan.value=pan;gain.connect(stereo);stereo.connect(target)}else gain.connect(target);
  source.buffer=buf;source.playbackRate.value=rate;gain.gain.value=level;
  source.connect(gain);voices.add(source);
  const old=has(materials,cue)?lastStep:lastEffect;
  if(old&&voices.has(old.source)){
   const t=ctx.currentTime,d=has(materials,cue)?.054:.15;
   old.gain.gain.cancelScheduledValues(t);
   old.gain.gain.setTargetAtTime(0,t,d*.20);
   try{old.source.stop(t+d);}catch{}
  }
  const slot={source,gain};
  if(has(materials,cue))lastStep=slot;else lastEffect=slot;
  source.onended=()=>{
   voices.delete(source);source.disconnect();gain.disconnect();stereo?.disconnect();
   if(lastStep===slot)lastStep=null;if(lastEffect===slot)lastEffect=null;
  };
  source.start();
  count[cue]++;return true;
 }
 function effect(cue){
  if(!ctx||ctx.currentTime-lastCueAt<.07)return false;
  const valid=voice(cue,0,levels[cue],1,0);
  if(valid){
   lastCueAt=ctx.currentTime;
   if(cue!=='soundcheck')duckUntil=ctx.currentTime+(instruments[cue]??1);
  }
  return valid;
 }
 function play(cue){
   if(!has(instruments,cue)||!ctx||silent||disposed||!inPage())return false;
   if(ctx.state==='running')return effect(cue);
   if(!resumePending)return false;
   pending={cue,expires:clock()+1050};
   return true;
 }
 function test(){
   if(silent)setMuted(false);
   if(!unlock())return false;
   return play('soundcheck');
 }
 function update(dt,{pos,grounded,mode,surface,active=true}={}){
  if(!ctx||ctx.state!=='running'||silent||!active||!inPage()||!grounded||mode!=='walk'||!footVolume||!pos||!Number.isFinite(dt)||dt<=0){
   clearTravel();return;
  }
  const x=pos.x??pos[0],z=pos.z??pos[2];
  if(!Number.isFinite(x)||!Number.isFinite(z)){clearTravel();return}
  if(!previous){previous=[x,z];return}
  const travel=Math.hypot(x-previous[0],z-previous[1]);previous=[x,z];
  if(dt>.25||travel>Math.max(.56,dt*8.65)){
   distance=0;idle=0;speed=0;lastWalk=false;return;
  }
  const now=travel/dt;
  if(now<.138){idle+=dt;if(idle>.25){speed=0;distance=0;lastWalk=false;}return}
  const gain=1-Math.exp(-dt*12);
  speed+=gain*(now-speed);idle=0;distance+=travel;meter+=travel;
  const stride=clamp(.65+.136*speed,.67,1.52);
  if(distance<(lastWalk?stride:Math.min(stride*.54,.34)))return;
  const type=has(materials,surface)?surface:'stone';
  const index=alternate%3,pan=alternate%2?.088:-.088;
  const level=clamp(.275+now*.022,.28,.38);
  const rate=clamp(1+.033*(index-1)+.012*(now-3.3),.92,1.085);
  if(voice(type,index,level,rate,pan)){
   distance=Math.max(0,distance-(lastWalk?stride:Math.min(stride*.54,.34)));
   lastWalk=true;alternate++;
  }else distance=0;
 }
 function setFootVolume(value){
  if(!Number.isFinite(value))return footVolume;
  footVolume=clamp(value,0,1);
  if(ctx&&footBus)footBus.gain.setTargetAtTime(footVolume,ctx.currentTime,.025);
  try{globalThis.localStorage?.setItem(footKey,String(footVolume))}catch{}
  if(!footVolume)clearTravel();
  return footVolume;
 }
 function testFeet(){
  if(silent||!footVolume||!unlock())return false;
  const id=++feetAudition;
  [['stone',0],['wood',1],['brick',2],['earth',1]].forEach(([cue,variant],i)=>{
   setTimeout(()=>{if(id===feetAudition&&footVolume)voice(cue,variant,.36,1,0)},140+340*i);
  });
  return true;
 }
 function setBusMotor(value){
  const speed=Number.isFinite(value)?Math.max(0,value):0;
  if(!speed||!ctx||silent||disposed||!inPage()||ctx.state!=='running'){
   busMotor?.set(0);return;
  }
  (busMotor??=makeBusMotor(ctx,master)).set(speed);
 }
 function setFerryAmbience(active,speed,shore){
  if(!active||!ctx||silent||disposed||!inPage()||ctx.state!=='running'){ferryAmbience?.set(false);return;}
  (ferryAmbience??=makeFerryAmbience(ctx,master)).set(true,speed,shore);
 }
 function dispose(){
  docs?.removeEventListener('visibilitychange',visibility);
  client?.removeEventListener('blur',blur);
  client?.removeEventListener('focus',focus);
  ctx?.removeEventListener?.('statechange',stateChanged);
  disposed=true;feetAudition++;clearTimeout(stateTimer);quiet();ferryAmbience?.dispose();busMotor?.dispose();busMotor=null;cache.clear();voices.clear();
  if(ctx)Promise.resolve(ctx.close()).catch(()=>{});
 }
 return {unlock,update,play,test,testFeet,setFootVolume,footVolume:()=>footVolume,status,setMuted,setBusMotor,setFerryAmbience,musicDuck:()=>ctx&&ctx.currentTime<duckUntil?.52:1,motorSpeed:()=>busMotor?.speed()??0,muted:()=>silent,dispose,snapshot:()=>({
  supported:!!Audio,context:ctx?.state??'not-created',status:status(),muted:silent,active:inPage(),voices:voices.size,
  variants:cache.size,footVolume,busMotorSpeed:busMotor?.speed()??0,steps:count.stone+count.brick+count.wood+count.earth,movement:meter,cues:{...count}
 })};
}
