// One-shot, locally synthesised actions. No music playback or microphone.
// Use the same mute control as the rest of the tour. The short-lived graph
// can be silenced on pause without stopping or restarting free-walk sources.
export function storySound(game){
 let ctx,bus,noise,bed,ambience=null,suspended=false;
 const voices=new Set(),muted=()=>game.muted();
 function wake(){
  if(muted()||suspended||document.hidden)return;
  try{
   if(!ctx){
    const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
    if(!Audio)return;
    ctx=new Audio({latencyHint:'interactive'});bus=ctx.createGain();bus.gain.value=.56;bus.connect(ctx.destination);
    noise=ctx.createBuffer(1,Math.round(ctx.sampleRate*2),ctx.sampleRate);
    const v=noise.getChannelData(0);for(let i=0;i<v.length;i++)v[i]=Math.random()*2-1;
    applyBed();
   }
   if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume()?.catch(()=>{});
  }catch{close()}
 }
 function voice(node,env,delay,length,filter){
  const start=ctx.currentTime+delay;
  node.connect(filter||env);filter?.connect(env);env.connect(bus);
  node.onended=()=>{node.disconnect();filter?.disconnect();env.disconnect();voices.delete(node)};
  node.start(start);node.stop(start+length+.025);voices.add(node);
 }
 function tone(freq,duration,level,delay=0,end=freq,type='sine'){
  const time=ctx.currentTime+delay,g=ctx.createGain(),o=ctx.createOscillator();
  o.type=type;o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(end,time+duration*.48);
  g.gain.setValueAtTime(.0001,time);g.gain.linearRampToValueAtTime(level,time+.008);
  g.gain.exponentialRampToValueAtTime(.0001,time+duration);
  voice(o,g,delay,duration);
 }
 function rustle(freq,duration,level,delay=0){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),g=ctx.createGain(),t=ctx.currentTime+delay;
  src.buffer=noise;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.62;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+Math.min(.08,duration/7));
  g.gain.exponentialRampToValueAtTime(.0001,t+duration);
  voice(src,g,delay,duration,filter);
 }
 function play(id,plate=0,section=0){
  if(!ctx||muted()||suspended||document.hidden||voices.size>38)return;
  switch(id){
   case 'drum':tone(159,.53,.46,0,64);rustle(463,.16,.32);break;
   case 'bell':case 'gong':{
    const gong=id==='gong',base=gong?[284,336,397,461][plate]:433;
    [1,1.019,1.53,2.39,2.96].forEach((m,i)=>tone(base*m,1.84-i*.23,.115/(i+.8),0,base*m*(gong?1.062:1)));
    rustle(1510,.13,.074);
    // Single player-triggered accents. A bowed rasp, a pluck, a puff of air
    // and a pair of wood clicks accumulate as the players join.
    if(section>0){tone(224,.47,.054,.047,231,'triangle');rustle(541,.34,.066,.052)}
    if(section>1){tone(458,.297,.079,.083,437);tone(905,.183,.038,.09,897)}
    if(section>2){rustle(1271,.28,.087,.136);tone(679,.35,.043,.159,694)}
    if(section>3){rustle(2362,.058,.328,.076);rustle(1572,.053,.388,.182)}
    break;
   }
   case 'pot':rustle(490,1.65,.28);for(let i=0;i<9;i++)tone(385+53*(i%3),.075,.046,i*.098,637);break;
   case 'snap':rustle(3276,.114,.297);rustle(1970,.104,.24,.133);break;
   case 'wave':rustle(641,1.37,.27);break;
   case 'brush':rustle(1364,.24,.185);break;
   case 'step':rustle(380,.245,.19);tone(112,.154,.141,0,73);break;
   case 'shoe':for(const t of [0,.17,.45])tone(484,.142,.124,t,275,'triangle');break;
   case 'seal':tone(152,.203,.239,0,86);rustle(1057,.16,.24);break;
   default:tone(715,.143,.121,0,407,'triangle');
  }
 }
 function stop(){
  if(!ctx)return;
  for(const v of voices)try{v.stop()}catch{}
  voices.clear();
  if(bed){bed.stop();bed.disconnect();bed=null}
 }
 function applyBed(){
  if(bed){bed.stop();bed.disconnect();bed=null}
  if(!ctx||!ambience||muted()||suspended)return;
  const [frequency,gain]=ambience;
  bed=ctx.createBufferSource();bed.buffer=noise;bed.loop=true;
  const f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='lowpass';f.frequency.value=frequency;
  g.gain.value=0;g.gain.setTargetAtTime(gain,ctx.currentTime,.21);
  bed.connect(f);f.connect(g);g.connect(bus);
  bed.onended=()=>{f.disconnect();g.disconnect()};bed.start();
 }
 function close(){
  stop();bus?.disconnect();ctx?.close()?.catch(()=>{});
  ctx=bus=noise=ambience=null;suspended=false;
 }
 return {muted,wake,play,close,
  reset(){ambience=null;stop()},
  water(hz,gain){ambience=gain?[hz,gain]:null;applyBed()},
  pause(p){if(p===suspended)return;suspended=p;if(p)stop();else{wake();applyBed()}},
  toggle(){game.setMuted(!muted());if(muted())stop();else{wake();applyBed();play('tap')}}
 };
}
