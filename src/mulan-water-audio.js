// Independent scenery sound, with no shared cue, playback clock, or assets.
// One reusable loop supplies broadband water grains to three soft filters.
const sat=x=>Math.max(0,Math.min(1,x));
const gainAt=(param,value,when)=>param.setTargetAtTime(value,when,.23);

export function mulanWaterMix(x,y,z,head,tail,roof=false) {
 const t=x<0?-.65:tail, db=Math.hypot(Math.max(0,z-4.85,-72.2-z),Math.max(0,y-t-1.1));
 const quiet=1-sat(db/21), mouth=1-sat(Math.hypot(x-3.7,db)/31), low=1-sat(Math.hypot(x-10.5,db)/35);
 const swell=Math.sqrt(sat((head-.24)/2.02)), cover=sat((tail+2.52)/1.26);
 const shell=roof?.28:1;
 return [shell*.105*quiet,shell*.155*mouth*(.33+.67*swell)*(1.-.72*cover),shell*.124*low*(.49+.51*cover)];
}

export function initMulanWaterAudio(){
 let audio,source,output,bands=[],enabled=false,resuming=false,levels=[0,0,0],last=-Infinity;
 const events=['pointerdown','keydown','touchend'];
 const A=globalThis.AudioContext??globalThis.webkitAudioContext;
 const forget=()=>events.forEach(n=>window.removeEventListener(n,unlock,true));
 function start(){
  audio=new A();
  const n=audio.sampleRate*5, buffer=audio.createBuffer(1,n,audio.sampleRate), wave=buffer.getChannelData(0);
  let seed=309198,l=0;
  for(let i=0;i<n;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0;
   const white=(seed/2147483648)-1;
   l+=.19*(white-l);
   // Raised-cosine taper hides the splice; two coprime wavelengths avoid a tap.
   wave[i]=(.28*white+.51*l)*Math.sin(Math.PI*Math.min(1,i/240,(n-1-i)/240)*.5)**2;
  }
  source=audio.createBufferSource();source.buffer=buffer;source.loop=true;
  output=audio.createGain();output.gain.value=0;output.connect(audio.destination);
  bands=[[2185,.42],[1430,.55],[337,.42]].map(([hz,q])=>{
   const filter=audio.createBiquadFilter(),level=audio.createGain();
   filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
   level.gain.value=0;source.connect(filter);filter.connect(level);level.connect(output);return level.gain;
  });
  source.start();
 }
 function unlock(){
  if(!enabled||!A||resuming||(audio?.state==='running'))return;
  try{if(!audio)start();const a=audio;resuming=true;Promise.resolve(a.resume()).then(()=>{
    if(a!==audio)return;
    resuming=false;if(a.state==='running')forget();
  },()=>{if(a===audio)resuming=false;});}catch{resuming=false;}
 }
 function awaitUnlock(){
  for(const n of events)window.addEventListener(n,unlock,{capture:true,passive:true});
 }
 function dispose(){
  if(!enabled&&!audio)return;
  enabled=false;resuming=false;forget();last=-Infinity;
  const a=audio,node=source,master=output;
  audio=source=output=null;bands=[];levels=[0,0,0];
  if(a&&node&&master){
   if(a.state==='running'){
    const t=a.currentTime;
    master.gain.cancelScheduledValues(t);master.gain.setTargetAtTime(0,t,.032);
    node.onended=()=>a.close().catch(()=>{});
    node.stop(t+.13);
   }else a.close().catch(()=>{});
  }
 }
 return {
  update(state){
   if(!state){dispose();return;}
   if(!enabled){enabled=true;if(A)awaitUnlock();}
   if(!audio||audio.state!=='running'||audio.currentTime-last<.075)return;
   const {x,y,z,head,tail,muted,roof}=state;
   last=audio.currentTime;levels=mulanWaterMix(x,y,z,head,tail,roof);
   for(let i=0;i<3;i++)gainAt(bands[i],levels[i],last);
   gainAt(output.gain,muted||document.hidden||!document.hasFocus()?0:.78,last);
  },
  state(){return {active:enabled,context:audio?.state??'waiting',levels:levels.map(a=>Number(a.toFixed(4)))}},
  dispose
 };
}
