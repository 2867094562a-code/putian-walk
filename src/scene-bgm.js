import {rideCue,transitionSeconds} from './music-transitions.js';
import {tracks} from './scene-bgm-media.js';

import {mediaCatalog,exhibitZone} from './heritage-media.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const key='putian.scene-music.v1';
const loopTailByCue=Object.freeze({'v28-mazu':1.01955,'v28-xinghua':1.05855,'v28-guanghua':1.06671,'v28-jiulihu':.99868,'v28-mulan':1.04313,'v28-shaolin':.93519});
export const CROSSFADE_SECONDS=.88;
export function equalPower(progress){
 const angle=clamp(progress,0,1)*Math.PI/2;
 return [Math.cos(angle),Math.sin(angle)];
}
export function sceneTrack(site,pos,catalog=mediaCatalog,selected=null,pinned=null){
 if(!pos||!Number.isFinite(pos.y))return null;
 const area=exhibitZone(site,pos);
 const hall=area==='library'&&catalog.juke.find(x=>x.id===selected);
 if(hall)return {id:hall.id,kind:'library',gain:1};
 const background=catalog.backdrop[pinned]??catalog.backdrop[site];
 return background?{id:background.id,kind:'scene',gain:background.mix*(site==='xinghua'&&area==='opera'?.42:1)}:null;
}
export function createSceneBgm({muted,urls=tracks,catalog=mediaCatalog,doc=document}={}){
 let ctx,master,wanted=null,pending=new Map(),loaded=new Map(),failed=new Set(),gain=0;
 let a=null,b=null,blend=0,direction=1,waiting=0,requestKey=null;
 let lastTick=0,environment=null,engine=0,rampClock=null;
 function scheduleOverlap(now,flip){
  direction=flip;
  const initial=blend,target=flip>0?1:0,dur=Math.max(.023,Math.abs(target-initial)*transitionSeconds(a.kind,b.kind));
  rampClock={now,initial,target,dur};
  const voices=[a,b];
  if(!voices.every(v=>typeof v.node.gain.cancelAndHoldAtTime==='function'&&
      typeof v.node.gain.linearRampToValueAtTime==='function')){
   rampClock.fallback=true;
   return;
  }
  // The same 41 equal-power samples as the original mixer. A single
  // setValueCurveAtTime owns its whole interval and can reject the next
  // target near a sample boundary, especially when a passenger skips a ride.
  // Cancellable segments can be reversed even on the last render quantum.
  try{
   for(const [i,v] of voices.entries()){
    const g=v.node.gain;
    g.cancelAndHoldAtTime(now);
    g.setValueAtTime(equalPower(initial)[i]*v.level,now);
    for(let j=1;j<=40;j++){
     const weight=equalPower(initial+(target-initial)*j/40)[i];
     g.linearRampToValueAtTime(weight*v.level,now+dur*j/40);
    }
   }
  }catch{
   for(const v of voices)v.node.gain.cancelScheduledValues(now);
   rampClock.fallback=true;
  }
 }
 function absoluteBlend(now){
  if(!rampClock)return blend;
  return rampClock.initial+(rampClock.target-rampClock.initial)*clamp((now-rampClock.now)/rampClock.dur,0,1);
 }
 const cueIndex=new Map([...Object.values(catalog.backdrop),...Object.values(catalog.bus??{}),catalog.ferry,...catalog.juke].filter(Boolean).map(c=>[c.id,c]));
 // A fixed landscape track changes the backdrop only. The actual scene
 // still owns exhibit zones, ducking and the ferry / bus transitions.
 const options=Object.entries(catalog.backdrop).filter(([,cue])=>urls[cue.id]).map(([value,cue])=>({value,title:cue.title}));
 const valid=id=>options.some(x=>x.value===id);
 let enabled=true,volume=.55,selected=null,zone=null,currentSite=null,pinned=null;
 try{const prefs=JSON.parse(localStorage.getItem(key));if(valid(prefs?.pinned))pinned=prefs.pinned;if(typeof prefs?.enabled==='boolean')enabled=prefs.enabled;if(Number.isFinite(prefs?.volume))volume=clamp(prefs.volume,0,1)}catch{}
 function save(){try{localStorage.setItem(key,JSON.stringify({enabled,volume,pinned}))}catch{}}
 const quiet=()=>!enabled||!volume||muted?.()||doc.hidden;
 function drop(v){
  if(!v)return;
  try{v.source.stop()}catch{}
  v.source.disconnect();v.node.disconnect();
 }
 function stop(){
  drop(a);drop(b);a=b=null;blend=0;direction=1;waiting=0;requestKey=null;rampClock=null;
  gain=0;if(master){master.gain.cancelScheduledValues(ctx.currentTime);master.gain.value=0}
 }
 function start(track){
  const source=ctx.createBufferSource(),node=ctx.createGain();
  source.buffer=loaded.get(track.id);source.loop=true;
  node.gain.value=0;source.connect(node);node.connect(master);source.start();
  return {source,node,id:track.id,kind:track.kind,level:track.gain,mix:0};
 }
 function unlock(){
  if(quiet()||!Object.values(urls).some(Boolean))return;
  if(!ctx){
   const Context=globalThis.AudioContext||globalThis.webkitAudioContext;
   if(!Context)return;
   try{ctx=new Context(); master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)}catch{}
  }
  if(ctx?.state!=='running')ctx?.resume().catch(()=>{});
 }
 globalThis.addEventListener?.('pageshow',()=>{if(ctx&&!quiet())unlock()});
 function onGesture(e){if(e.isTrusted&&!e.repeat)unlock()}
 // Some mobile WebKit builds grant activation on touchend/click rather
 // than the initial pointer press. All entry events share the same context.
 for(const type of ['pointerdown','pointerup','touchend','click','keydown'])
  doc.addEventListener(type,onGesture,true);
 doc.addEventListener('visibilitychange',()=>{
  if(doc.hidden){wanted=null;stop();ctx?.suspend?.().catch(()=>{})}
  else if(ctx&&!quiet())ctx.resume().catch(()=>{});
 });
 // Fold release tails into heads only after decoding, so the approved MP3s
 // ship unchanged and no second lossy encode or hard PCM splice is needed.
 function prepareLoop(source,id){
  const seconds=loopTailByCue[id];
  if(!seconds)return source;
  const sr=source.sampleRate,n=source.length,ch=source.numberOfChannels;
  const overlap=Math.min(Math.round(seconds*sr),Math.floor(n/5));
  if(overlap<2)return source;
  const result=ctx.createBuffer(ch,n-overlap,sr);
  const weights=Float32Array.from({length:overlap},(_,i)=>.5-.5*Math.cos(Math.PI*i/(overlap-1)));
  for(let c=0;c<ch;c++){
   const x=source.getChannelData(c),y=result.getChannelData(c);
   for(let i=0;i<overlap;i++){const w=weights[i];y[i]=x[n-overlap+i]*(1-w)+x[i]*w;}
   y.set(x.subarray(overlap,n-overlap),overlap);
  }
  return result;
 }
 function request(id){
  if(loaded.has(id)||pending.has(id)||failed.has(id)||!urls[id])return;
  pending.set(id,fetch(urls[id]).then(r=>{
   if(!r.ok)throw new Error('music unavailable');
   return r.arrayBuffer();
  }).then(data=>ctx.decodeAudioData(data)).then(buffer=>loaded.set(id,prepareLoop(buffer,id))).catch(()=>failed.add(id)).finally(()=>pending.delete(id)));
 }
 function update(_visualDelta,state={}){
  environment=state;
  if(!engine&&Object.values(urls).some(Boolean)){
   lastTick=performance.now();
   engine=setInterval(()=>{
    const now=performance.now(),t=(now-lastTick)*.001;lastTick=now;
    if(environment)mix(t,environment);
   },24);
  }
 }
 function mix(dt,{site,pos,blocked=false,busLine=null,ride=null,warmSite=null,mixDuck=1,busMotorSpeed=0}={}){
  zone=exhibitZone(site,pos); currentSite=site;
  if(quiet()){wanted=null;stop();return;}
  // busLine keeps existing integrations compatible; a ferry must never hit that fallback.
  const inTransit=ride??(busLine?{kind:'bus',line:busLine}:null);
  const transportCue=rideCue(inTransit,catalog,busMotorSpeed);
  const choice=transportCue??(!blocked||inTransit?.kind==='street'?sceneTrack(site,pos,catalog,selected,pinned):null);
  wanted=choice?.gain>.018&&urls[choice.id]?choice:null;
  if(ctx?.state!=='running')return;
  if(wanted)request(wanted.id);
  const next=warmSite??inTransit?.nextSite;
  if(next&&next!==site&&!pinned){
   const cue=catalog.backdrop[next];if(cue)request(cue.id);
  }
  const warm=rideCue(inTransit?.warmKind?{kind:inTransit.warmKind,line:inTransit.warmLine}:null,catalog);
  if(warm)request(warm.id);
  const now=ctx.currentTime,t=clamp(dt||0,0,.25),id=wanted?.id??null,ready=id&&loaded.has(id);
  if(requestKey!==id){requestKey=id;waiting=0;}
  if(id&&!ready)waiting+=t;
  if(ready&&!a)a=start(wanted);
  if(ready&&a&&id!==a.id&&!b){b=start(wanted);blend=0;scheduleOverlap(now,1);}
  const current=[a,b].find(v=>v?.id===id);
  if(current&&!b)current.level+=(wanted.gain-current.level)*(1-Math.exp(-t*9));
  if(b){
   blend=absoluteBlend(now);
   if(id===a.id&&direction!==-1)scheduleOverlap(now,-1);
   if(id===b.id&&direction!==1)scheduleOverlap(now,1);
   if(blend>=1&&direction===1){drop(a);a=b;b=null;blend=0;rampClock=null;}
   else if(blend<=0&&direction<0){drop(b);b=null;direction=1;rampClock=null;}
  }
  const live=a&&(id&&(ready||(!failed.has(id)&&waiting<4))||b);
  const target=live?volume*.56*clamp(mixDuck,.25,1):0;
  gain+=(target-gain)*(1-Math.exp(-t*(target?9:13)));
  master.gain.setTargetAtTime(gain,ctx.currentTime,.018);
  if(a){
   const [oldMix,newMix]=b?equalPower(blend):[1,0];
   a.mix=a.level*oldMix;
   if(!b||rampClock?.fallback)a.node.gain.setTargetAtTime(a.mix,now,.018);
   if(b){b.mix=b.level*newMix;if(rampClock?.fallback)b.node.gain.setTargetAtTime(b.mix,now,.018);}

  }
  if(!target&&gain<.001&&a)stop();
 }
 return {update,unlock,options,pin(id){pinned=valid(id)?id:null;save();unlock()},selectTrack(id){if(id!==null&&!catalog.juke.some(x=>x.id===id))return false;selected=id;return true;},setEnabled(value){enabled=!!value;if(!enabled)stop();save()},
  setVolume(value){volume=clamp(value,0,1);if(!volume)stop();save()},
  snapshot(){const active=(b&&blend>=.5?b:a)?.id??null;return {enabled,pinned,activeTrack:cueIndex.get(active)??null,volume,zone,selected,sceneTrack:catalog.backdrop[pinned??currentSite]??null,juke:catalog.juke,clips:catalog.clips,available:Object.values(urls).some(Boolean),running:ctx?.state==='running',active,gain,voiceGains:[a,b].filter(Boolean).map(v=>({id:v.id,gain:v.mix*gain})),wanted:wanted?.id??null};}
 };
}
