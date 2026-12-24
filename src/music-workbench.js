import {nanpa,plates,rack} from './music-instruments.js';
import styles from './music-workbench.css';

const TAU=Math.PI*2;
const PITCH=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const OPEN=[45,50,52,57],FRETS=13,MAX_VOICES=16,MAX_PENDING=10;
const GLOBAL_MUTE='putian.audio.mute.v1';
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const note=m=>PITCH[m%12]+(Math.floor(m/12)-1);
const hz=m=>440*2**((m-69)/12);
const curves=Array.from({length:13},(_,i)=>(i+1));
const seeds=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)|0)>>>0)/2147483648-1;
const PARTS=[[132,.36,1.45],[205.8,.26,1.53],[289.1,.20,1.77],[355.4,.15,1.69],
 [457.2,.124,2.24],[542.5,.105,2.87],[636.2,.071,3.8],[817,.061,4.4],[1032,.046,5.3],
 [1297,.03,5.1],[1677,.029,6.7],[2106,.022,10.8]];

// Original illustrative synthesis, not a reconstruction or a live heritage recording.
// This also permits offline keyboard/touch use without downloads or permissions.
export function synthesizeWorkbench({kind,midi=45,variant=0,position=.21}={},sampleRate=44100){
 const rate=clamp(Math.round(Number(sampleRate)||44100),8000,96000);
 const time={pluck:2.16,center:1.01,rim:.64,gong:3.85}[kind];
 if(!Number.isFinite(time))return null;
 const pitch=clamp(Number.isFinite(midi)?Math.round(midi):45,45,81);
 const tune=1+(((variant|0)%3+3)%3-1)*.008;
 const rnd=seeds(171389+pitch*379+(variant|0)*60293);
 const out=new Float32Array(Math.round(rate*time));
 let peak=0,lpf=0;
 let partials=[];
 if(kind==='pluck'){
  const f=hz(pitch); // fundamental is exactly defined by the note, including frets.
  partials=curves.map(n=>[f*n*Math.sqrt(1+.000145*(n*n-1)),Math.sin(n*Math.PI*clamp(position,.075,.5))/n**1.43,(1.98+n**1.28*.69)]);
 }else if(kind==='gong')partials=PARTS;
 const weight=kind==='pluck'?.91:kind==='gong'?.84:kind==='center'?.86:.81;
 for(let i=0;i<out.length;i++){
  const t=i/rate,n=rnd();let v=0;
  lpf+=.101*(n-lpf);
  if(kind==='pluck'){
   for(let j=0;j<partials.length;j++){
    const [f,a,d]=partials[j];
    v+=Math.sin(t*TAU*f+.067*j)*a*Math.exp(-t*d);
   }
   v+=.072*Math.sin(t*TAU*268)*Math.exp(-t*36)+.047*Math.sin(t*TAU*535)*Math.exp(-t*43);
   v+=.18*(n-lpf)*Math.exp(-t*535);
  }else if(kind==='gong'){
   const u=t-.0024*(1-Math.exp(-t*8));
   for(let j=0;j<partials.length;j++){
    const [f,a,d]=partials[j];
    const wave=j>2?.69+.31*Math.sin(t*(5.2+j*1.12)+j*.34):1;
    v+=Math.sin(u*TAU*f*tune+j*.37)*a*Math.exp(-t*d)*wave;
   }
   v=v*(1-Math.exp(-t*50))+.104*(n-lpf)*Math.exp(-t*147)+.126*lpf*Math.exp(-t*32);
  }else if(kind==='center'){
   const u=(t+.08*(1-Math.exp(-t*21))/21)*TAU*tune;
   v=(.72*Math.sin(u*94)*Math.exp(-t*9)+.36*Math.sin(u*157)*Math.exp(-t*14)+
    .14*Math.sin(u*231+.12)*Math.exp(-t*19)+.082*Math.sin(u*363)*Math.exp(-t*29))*(1-Math.exp(-t*476));
   v+=(.18*n+.36*lpf)*Math.exp(-t*83);
  }else{
   const u=t*TAU*tune;
   v=(.29*Math.sin(u*178)*Math.exp(-t*13)+.37*Math.sin(u*431)*Math.exp(-t*26)+
    .21*Math.sin(u*728)*Math.exp(-t*39)+.078*Math.sin(u*1148)*Math.exp(-t*44))*(1-Math.exp(-t*680));
   v+=(.35*(n-lpf)+.15*lpf)*Math.exp(-t*112);
  }
  v*=Math.max(0,Math.min(1,t/.0019,(time-t)/.048));out[i]=v;peak=Math.max(peak,Math.abs(v));
 }
 const ratio=peak?weight/peak:1;for(let i=0;i<out.length;i++)out[i]*=ratio;
 return out;
}

function voiceEngine(state){
 const Audio=window.AudioContext||window.webkitAudioContext;
 let ctx=null,master=null,bus=null,session=0,timer=0,resuming=false;
 const cache=new Map(),voices=new Set(),pending=[];
 const counts={pluck:0,center:0,rim:0,gong:0,choke:0};
 const cap=()=>counts.pluck+counts.center+counts.rim+counts.gong;
 function natural(s){
  voices.delete(s);try{s.src.disconnect();s.gain.disconnect();s.pan?.disconnect()}catch{}
 }
 function stop(s,tail=.065){
  try{const t=ctx.currentTime;s.gain.gain.cancelScheduledValues(t);s.gain.gain.setTargetAtTime(0,t,tail*.22);s.src.stop(t+tail)}catch{}
  s.stopping=true;
 }
 function quiet(){
  session++;pending.length=0;resuming=false;clearTimeout(timer);timer=0;
  for(const s of voices)if(!s.stopping)stop(s,.034);
  if(ctx?.state==='running'){
   const id=session;
   timer=setTimeout(()=>{if(id===session&&ctx?.state==='running')ctx.suspend().catch(()=>{})},55);
  }
 }
 function acquire(){
  if(!Audio)return false;
  try{
   if(!ctx||ctx.state==='closed'){
    ctx=new Audio({latencyHint:'interactive'});
    master=ctx.createGain();master.gain.value=.63;
    bus=ctx.createDynamicsCompressor();bus.threshold.value=-16;bus.knee.value=16;bus.ratio.value=5;
    bus.attack.value=.004;bus.release.value=.15;master.connect(bus);bus.connect(ctx.destination);
   }
   return true;
  }catch{return false}
 }
 function trigger(e){
  if(!ctx||ctx.state!=='running')return false;
  const live=[...voices].filter(v=>!v.stopping);
  if(live.length>=MAX_VOICES)stop(live[0],.022);
  // In addition to musical voice stealing, bound the small release tails.
  if(voices.size>=MAX_VOICES+6){const [old]=voices;try{old.src.stop()}catch{}natural(old)}
  const turn=e.kind==='gong'&&e.midi?1:e.kind==='pluck'?0:(counts[e.kind]+1)%3;
  const pos=e.position??.21;
  const key=pos+':'+e.kind+':'+(e.kind==='gong'?'':e.midi??'')+':'+turn;
  let buffer=cache.get(key);
  if(!buffer){
   const data=synthesizeWorkbench({kind:e.kind,midi:e.midi,variant:turn,position:pos},ctx.sampleRate);
   if(!data)return false;
   buffer=ctx.createBuffer(1,data.length,ctx.sampleRate);buffer.getChannelData(0).set(data);
   if(cache.size>=20)cache.delete(cache.keys().next().value);cache.set(key,buffer);
  }else{cache.delete(key);cache.set(key,buffer)}
  const src=ctx.createBufferSource(), gain=ctx.createGain();src.buffer=buffer;
  const pan=e.kind==='pluck'&&ctx.createStereoPanner?ctx.createStereoPanner():null;
  if(pan){pan.pan.value=(e.row-1.5)*.135;gain.connect(pan);pan.connect(master)}else gain.connect(master);
  gain.gain.value=(e.kind==='pluck'?.37:e.kind==='gong'?.67:.63)*e.strength;
  if(e.kind==='gong'&&e.midi)src.playbackRate.value=hz(e.midi)/132;
  if(e.kind==='pluck')for(const old of live)if(old.row===e.row)stop(old,.052);
  const slot={row:e.row,kind:e.kind,src,gain,pan,stopping:false};
  src.connect(gain);voices.add(slot);src.onended=()=>natural(slot);
  src.start();counts[e.kind]++;return true;
 }
 function resumePending(){
  if(!pending.length||document.hidden||resuming)return;
  clearTimeout(timer);timer=0;
  if(!acquire()){pending.length=0;state('unavailable');return}
  if(ctx.state==='running'){
   for(const e of pending.splice(0))trigger(e);
   state('ready');return;
  }
  resuming=true;const id=session;let handled=false;
  state('opening');
  const timeout=setTimeout(()=>done(false),650);
  function done(ready){
   if(handled)return;handled=true;clearTimeout(timeout);
   if(id!==session){if(ctx?.state==='running'&&!resuming&&!voices.size)ctx.suspend().catch(()=>{});return}
   resuming=false;
   const batch=pending.splice(0);state(ready?'ready':'blocked');
   if(ready)for(const e of batch)trigger(e);
  }
  try{Promise.resolve(ctx.resume()).then(()=>done(ctx.state==='running'),()=>done(false))}catch{done(false)}
 }
 function play(e,waitForTouchEnd=false){
  if(document.hidden)return;
  if(ctx?.state==='running'){
   clearTimeout(timer);timer=0;if(trigger(e))state('ready');return;
  }
  if(pending.length>=MAX_PENDING)pending.shift();pending.push(e);
  // Some mobile browsers grant initial Web Audio activation at touch end.
  // Subsequent sweeps remain continuous; only the first unlock may be queued.
  if(!waitForTouchEnd)resumePending();
 }
 function choke(){
  for(const s of voices)if(s.kind==='gong'&&!s.stopping)stop(s,.092);
  for(let i=pending.length-1;i>=0;i--)if(pending[i].kind==='gong')pending.splice(i,1);
  counts.choke++;
 }
 return {play,resumePending,choke,quiet,snapshot:()=>({context:ctx?.state??'not-created',events:cap(),cache:cache.size,
  live:[...voices].filter(s=>!s.stopping).length,active:voices.size,...counts})};
}

const fretNames=Array.from({length:FRETS+1},(_,i)=>i===0?'空弦':i);
const stringRows=OPEN.map((m,i)=>`<div class="mw-course" data-row="${i}" style="--i:${i};--gauge:${3-i*.43}px">
 <button class="mw-open-string" data-key-string="${i}" type="button" aria-label="拨第${i+1}弦"><kbd>${i+1}</kbd><span>${note(m)}</span></button>
 <div class="mw-span"><i></i><small></small></div></div>`).join('');
const stringControls=OPEN.map((m,i)=>`<label class="mw-fret"><span>第 ${i+1} 弦</span><select data-select-string="${i}" aria-label="第${i+1}弦品位">${fretNames.map((name,f)=>`<option value="${f}">${f} · ${note(m+f)}</option>`).join('')}</select></label>`).join('');

export function mountMusicWorkbench({onClose,profile,muted,audioEnabled}={}){
 const doc=document;
 const style=doc.createElement('style');style.textContent=styles;doc.head.append(style);
 const dialog=doc.createElement('dialog');
 const handle='mw-title';dialog.className='music-workbench';dialog.id='musicWorkbench';
 dialog.setAttribute('aria-labelledby',handle);
 dialog.innerHTML=`<div class="mw-shell">
  <header class="mw-head"><div><small>走进莆田 / 听音台</small><h2 id="${handle}"></h2></div><button type="button" class="mw-close" aria-label="关闭听音台">关闭 <kbd>Esc</kbd></button></header>
  <div class="mw-actions mw-toggle" hidden><button type="button" data-action="switch">切换铜锣</button></div>
  ${rack}
  <section class="mw-instrument" data-page="strings"  aria-label="四弦拨奏" hidden>
   <p class="mw-lede">左手选品，右手在琴腹拨弦。靠近琴桥更亮，纵向划过可扫弦。</p>
   <div class="mw-fret-axis" aria-hidden="true"><span></span><div>${fretNames.map(n=>`<b>${n}</b>`).join('')}<b class="mw-pluck-label">拨弦区</b></div></div>
   <div class="mw-body">${nanpa}<div class="mw-strings" aria-label="四弦触摸和扫弦区">
    ${stringRows}<canvas aria-hidden="true"></canvas></div>
   </div>
   <div class="mw-frets">${stringControls}</div>
   <div class="mw-actions"><button type="button" data-action="sweep">扫弦 <kbd>S</kbd></button><button type="button" data-action="reset">恢复空弦</button><label class="mw-force">力度<input type="range" min="25" max="100" step="5" value="80" aria-label="拨弦力度"></label><span class="mw-helper">键盘 1–4 拨弦</span></div>
  </section>
  <section class="mw-instrument" data-page="percussion" aria-label="鼓与锣" hidden>
   <p class="mw-lede">鼓心低沉，鼓边更脆。锣响时可按止音，试试听余音的区别。</p>
   <div class="mw-strikes">
    <div class="mw-piece"><button type="button" class="mw-pad mw-drum" data-action="center" aria-label="击鼓，中心与边缘音色不同"><i></i><i></i><i></i></button><span>鼓面 · 鼓心 / 鼓边</span></div>
    <div class="mw-piece"><button type="button" class="mw-pad mw-gong" data-action="gong" aria-label="击锣"><i></i><i></i><i></i></button><span>铜锣 · 击响 / 止音</span></div>
   </div>
   <div class="mw-actions"><button type="button" data-action="center">鼓心 <kbd>C</kbd></button><button type="button" data-action="rim">鼓边 <kbd>R</kbd></button><button type="button" data-action="gong">击锣 <kbd>G</kbd></button><button type="button" data-action="choke">止音 <kbd>X</kbd></button></div>
  </section>
  <footer class="mw-foot"><p><strong class="mw-event">可试音</strong><small>音色：网页合成</small></p><button type="button" data-action="unmute" hidden>开启本台声音</button><span class="mw-status" role="status" aria-live="polite"></span></footer>
 </div>`;
 doc.body.append(dialog);
 const $=q=>dialog.querySelector(q);
 const $$=q=>[...dialog.querySelectorAll(q)];
 const panel=$('.mw-strings'),canvas=panel.querySelector('canvas'),paint=canvas.getContext('2d');
 const outer=$('.mw-shell'),exit=$('.mw-close'),rows=$$('.mw-course');
 const selectors=$$('[data-select-string]'),labels=rows.map(b=>b.querySelector('small'));
 const force=$('.mw-force input'),switcher=$('[data-action=switch]');
 const disks=$$('[data-plate]');let duo=false,position=.21;
 const modes=$$('[data-page]'),drum=$('.mw-drum'),gong=$('.mw-gong');
 const hints={ready:'',opening:'正在开启音效…',blocked:'未能开启声音，再触发一次试音。',unavailable:'此浏览器不支持音效，仍可操作。'};
 const status=$('.mw-status'),unmute=$('[data-action=unmute]'),eventLine=$('.mw-event');
 const sound=voiceEngine(s=>{if(dialog.open)status.textContent=hints[s]??''});
 const frets=OPEN.map(()=>0),vibration=OPEN.map(()=>null),contacts=new Map(),repeat=new Map(),strikeAt={};
 const recent=[],timers=new Set(),tapStart=new Map();let recentTap=null;
 let kind=null,stateMuted=false,raf=0,previous=null,notify=false,reduced=false,uiMuted=false;
 function opt(){try{return typeof profile==='function'?profile():profile}catch{return null}}
 const isGlobalMuted=()=>{
  try{return typeof audioEnabled==='function'?!audioEnabled():typeof muted==='function'?!!muted():localStorage.getItem(GLOBAL_MUTE)==='1'}catch{return false}
 };
 function refreshMute(){
  uiMuted=!stateMuted&&isGlobalMuted();unmute.hidden=!uiMuted||typeof audioEnabled==='function';
  status.textContent=uiMuted?'游览正处于静音。' : '';
 }
 function after(fn,ms){const id=setTimeout(()=>{timers.delete(id);if(dialog.open)fn()},ms);timers.add(id);return id}
 function clearAll(){for(const id of timers)clearTimeout(id);timers.clear();contacts.clear();repeat.clear();tapStart.clear()}
 function activity(text){eventLine.textContent=text}
 function noteUI(i){
  const value=note(OPEN[i]+frets[i]);
  selectors[i].value=String(frets[i]);labels[i].textContent=value;
  rows[i].style.setProperty('--fret',(frets[i]+.5)*(.70/(FRETS+1))*100+'%');
  rows[i].dataset.fretted=String(frets[i]>0);
 }
 function setFret(i,f){
  frets[i]=clamp(Math.round(Number(f)||0),0,FRETS);
  noteUI(i);
 }
 function record(id){recent.push(id);if(recent.length>28)recent.shift()}
 function render(t){
  raf=0;if(!paint||!dialog.open||kind!=='strings'||reduced)return;
  const r=panel.getBoundingClientRect();const l=rows[0].querySelector('.mw-span').getBoundingClientRect();
  const d=['economy','saver'].includes(opt())?1:Math.min(devicePixelRatio||1,2);
  const cw=Math.round(r.width*d),ch=Math.round(r.height*d);
  if(cw<1||ch<1)return;
  if(canvas.width!==cw||canvas.height!==ch){canvas.width=cw;canvas.height=ch;}
  paint.setTransform(d,0,0,d,0,0);paint.clearRect(0,0,r.width,r.height);
  const left=l.x-r.x+3,width=Math.max(1,l.width-8),rowH=r.height/4;
  let pending=false;
  for(let i=0;i<vibration.length;i++){
   const v=vibration[i];if(!v)continue;
   const age=t-v.at;if(age>720){vibration[i]=null;continue}pending=true;
   const amp=v.strength*11*Math.exp(-age/260),y=(i+.5)*rowH;
   paint.beginPath();paint.strokeStyle=`rgba(251,194,118,${.35+.56*Math.exp(-age/375)})`;
   paint.lineWidth=2;
   for(let p=0;p<=46;p++){
    const x=p/46,dy=Math.sin(x*Math.PI)*amp*Math.sin(age*.022+x*TAU*(2+i*.34));
    if(p===0)paint.moveTo(left,y+dy);else paint.lineTo(left+x*width,y+dy);
   }
   paint.stroke();
  }
  if(pending)raf=requestAnimationFrame(render);
 }
 function playString(i,strength=.75,defer=false){
  if(!dialog.open||kind!=='strings'||i<0||i>3)return;
  const now=performance.now();
  if(now-(repeat.get(i)??-Infinity)<24)return;
  repeat.set(i,now);const midi=OPEN[i]+frets[i];
  strength=clamp(strength/.75*Number(force.value)/100,.08,1);vibration[i]={at:now,strength};rows[i].dataset.hit=String(now);
  rows[i].classList.add('mw-hit');
  after(()=>{if(rows[i].dataset.hit===String(now))rows[i].classList.remove('mw-hit')},210);
  if(!raf&&!reduced)raf=requestAnimationFrame(render);
  activity(`第 ${i+1} 弦 · ${note(midi)}`);record('pluck:'+i+':'+midi);
  if(!uiMuted)sound.play({kind:'pluck',midi,row:i,strength,position},defer);
 }
 function sweep(){for(let i=0;i<OPEN.length;i++){if(i===0)playString(i,.86);else after(()=>playString(i,.84-i*.073),i*32)}}
 function strikePlate(i){
  if(kind!=='gong'||!disks[i])return;
  const target=disks[i],midi=plates[i],now=performance.now();
  target.dataset.hitAt=String(now);target.classList.remove('mw-hit');void target.offsetWidth;target.classList.add('mw-hit');
  after(()=>{if(target.dataset.hitAt===String(now))target.classList.remove('mw-hit')},1200);
  activity('云锣 · 第 '+(i+1)+' 面 · '+note(midi));record('plate:'+i+':'+midi);
  if(!uiMuted)sound.play({kind:'gong',midi,strength:.78});
 }
 function percuss(id,strength){
  if(!dialog.open||!(kind==='percussion'||kind==='single'||(kind==='gong'&&id==='choke')))return;
  if(id==='choke'){sound.choke();disks.forEach(el=>el.classList.remove("mw-hit"));delete strikeAt.gong;gong.classList.remove('mw-hit');activity('按住锣面 · 止音');record('choke');return}
  const target=id==='gong'?gong:drum,now=performance.now();
  if(now-(strikeAt[id]??-Infinity)<55)return;
  strikeAt[id]=now;target.dataset.hit=id;target.dataset.hitAt=String(now);
  target.classList.remove('mw-hit');void target.offsetWidth;
  target.classList.add('mw-hit');record(id);
  after(()=>{if(target.dataset.hitAt===String(now))target.classList.remove('mw-hit')},id==='gong'?1200:320);
  activity(id==='gong'?'锣 · 击响':id==='rim'?'鼓边 · 脆音':'鼓心 · 低音');
  if(!uiMuted)sound.play({kind:id,strength});
 }
 function stringPoint(e){
  const rect=panel.getBoundingClientRect(),l=rows[0].querySelector('.mw-span').getBoundingClientRect();
  return {x:(e.clientX-l.left)/Math.max(1,l.width), y:(e.clientY-rect.top)/Math.max(1,rect.height/4),
   pressure:e.pressure||.5,time:e.timeStamp};
 }
 function hitAt(i,p,press,defer=false){
  if(i<0||i>=4||p.x<0||p.x>1)return;
  if(p.x<.70){
   setFret(i,Math.floor(p.x/.70*(FRETS+1)));
   activity('第 '+(i+1)+' 弦 · '+(frets[i]?frets[i]+' 品':'空弦')+' · '+note(OPEN[i]+frets[i]));return;
  }
  position=Math.round(100*clamp((1-p.x)*1.55,.08,.46))/100;
  playString(i,clamp(press,.4,1),defer);
 }
 panel.addEventListener('pointerdown',e=>{
  if(!e.isTrusted||e.button!==0||e.target.closest('button')||contacts.size>=8)return;
  const p=stringPoint(e);if(p.x<0||p.x>1||p.y<0||p.y>=4)return;
  e.preventDefault();
  try{panel.setPointerCapture(e.pointerId)}catch{}
  contacts.set(e.pointerId,{...p,at:Math.floor(p.y),fret:p.x<.70?Math.floor(p.x/.70*(FRETS+1)):-1});
  hitAt(Math.floor(p.y),p,.58+p.pressure*.28,e.pointerType!=='mouse');
 });
 panel.addEventListener('pointermove',e=>{
  let old=contacts.get(e.pointerId);if(!old||!e.isTrusted)return;
  e.preventDefault();
  const points=e.getCoalescedEvents?.()??[];
  for(const next of points.length?points:[e]){
   const p=stringPoint(next),at=Math.floor(p.y),fret=p.x>=0&&p.x<.70?Math.floor(p.x/.70*(FRETS+1)):-1;
   const force=clamp(.53+Math.abs(p.y-old.y)*.105+p.pressure*.19,.48,.96);
   if(at!==old.at){
    const direction=Math.sign(at-old.at);
    // Deliver intermediate strings even if a fast swipe shoots past multiple rows.
    for(let i=direction>0?Math.max(old.at+1,0):Math.min(old.at-1,3);direction&&i>=0&&i<4&&(direction>0?i<=at:i>=at);i+=direction){
     const u=clamp((i+.5-old.y)/(p.y-old.y),0,1);
     hitAt(i,{...p,x:old.x+(p.x-old.x)*u},force,e.pointerType!=='mouse');
    }
   }else if(old.fret>=0&&p.x>=.70&&at>=0&&at<4){
    // Sliding from fingerboard to the right counts as one pluck on this row.
    hitAt(at,p,force,e.pointerType!=='mouse');
   }else if(fret>=0&&fret!==old.fret&&at>=0&&at<4)setFret(at,fret);
   old={...p,at,fret};
  }
  contacts.set(e.pointerId,old);
 });
 panel.addEventListener('pointerup',e=>{
  const existed=contacts.delete(e.pointerId);
  if(existed&&e.isTrusted&&e.pointerType!=='mouse'&&!uiMuted)sound.resumePending();
 });
 // Safari may finalize its transient activation on touchend, after pointerup.
 panel.addEventListener('touchend',e=>{if(e.isTrusted&&!uiMuted)sound.resumePending()},{passive:true});
 for(const name of ['pointercancel','lostpointercapture'])panel.addEventListener(name,e=>contacts.delete(e.pointerId));
 for(const [i,el] of selectors.entries())el.addEventListener('change',()=>{
  setFret(i,+el.value);activity(`第 ${i+1} 弦 · ${note(OPEN[i]+frets[i])}`);
 });
 function buttonAction(e){
  if(!e.isTrusted)return;
  if(e.target===dialog){close();return}
  if(e.target.closest('.mw-close')){close();return}
  const string=e.target.closest('[data-key-string]');
  if(string){playString(+string.dataset.keyString,.82);return}
  const el=e.target.closest('[data-action]');if(!el)return;
  const id=el.dataset.action;
  if(id==='switch'){open(kind==='strings'?'single':'duo');return}
  if(id==='plate'){strikePlate(+el.dataset.plate);return}
  if(id==='choke'){percuss('choke');return}
  if(id==='sweep'){sweep();return}
  if(id==='reset'){OPEN.forEach((_,i)=>setFret(i,0));activity('四弦已调回空弦');return}
  if(id==='unmute'){stateMuted=true;refreshMute();activity('本台声音已启用');return}
  if(kind!=='percussion'&&kind!=='single')return;
  if(el===drum&&(e.detail>0||e.type==='pointerup')){
   const r=drum.getBoundingClientRect(),rad=Math.hypot((e.clientX-r.left-r.width/2)/(r.width/2),(e.clientY-r.top-r.height/2)/(r.height/2));
   percuss(rad>.57?'rim':'center',clamp(.67+rad*.18,.67,.91));return;
  }
  percuss(id,.85);
 }
 dialog.addEventListener('click',buttonAction);
 const touchSelector='button:is(.mw-close,[data-key-string],[data-action])';
 dialog.addEventListener('pointerdown',e=>{
  if(!e.isTrusted||e.pointerType!=='touch'||tapStart.size>=8)return;
  const button=e.target.closest(touchSelector);
  if(button)tapStart.set(e.pointerId,{button,x:e.clientX,y:e.clientY});
 });
 dialog.addEventListener('pointercancel',e=>tapStart.delete(e.pointerId));
 dialog.addEventListener('pointerup',e=>{
  const at=tapStart.get(e.pointerId);tapStart.delete(e.pointerId);
  if(!at||!e.isTrusted||e.pointerType!=='touch'||Math.hypot(e.clientX-at.x,e.clientY-at.y)>12||
   doc.elementFromPoint(e.clientX,e.clientY)?.closest(touchSelector)!==at.button)return;
  // Chromium/WebView can suppress the first synthesized click following
  // multi-touch. Act on a confirmed tap release, not on gesture start.
  recentTap={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};
  e.preventDefault();e.stopPropagation();buttonAction(e);
 });
 doc.addEventListener('click',e=>{
  if(!recentTap||!e.isTrusted||e.detail===0)return;
  const {id,x,y,t}=recentTap;
  if(performance.now()-t>470){recentTap=null;return}
  if((e.pointerType==='touch'||e.pointerId===id||e.sourceCapabilities?.firesTouchEvents)&&Math.hypot(e.clientX-x,e.clientY-y)<=12){
   recentTap=null;e.preventDefault();e.stopImmediatePropagation();
  }
 },true);
 dialog.addEventListener('keydown',e=>{
  if(!e.isTrusted||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.isComposing)return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return}
  if(e.target.closest('textarea')||e.shiftKey)return;
  const k=e.key.toLowerCase();
  if(kind==='strings'&&/^[1-4]$/.test(k)){e.preventDefault();e.stopPropagation();playString(+k-1,.83)}
  else if(kind==='strings'&&k==='s'){e.preventDefault();e.stopPropagation();sweep()}
  else if(kind==='gong'&&/^[0-9]$/.test(k)){e.preventDefault();e.stopPropagation();strikePlate((+k+9)%10)}
  else if(kind==='gong'&&k==='x'){e.preventDefault();e.stopPropagation();percuss('choke')}
  else if((kind==='percussion'||(kind==='single'&&['g','x'].includes(k)))&&['c','r','g','x'].includes(k)){
   e.preventDefault();e.stopPropagation();percuss({c:'center',r:'rim',g:'gong',x:'choke'}[k],.85);
  }
 });
 dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
 function finished(){
  if(!notify)return;notify=false;
  clearAll();sound.quiet();cancelAnimationFrame(raf);raf=0;vibration.fill(null);
  paint?.clearRect(0,0,canvas.width,canvas.height);
  for(const t of [...rows,...disks,drum,gong])t.classList.remove('mw-hit');
  for(const key of Object.keys(strikeAt))delete strikeAt[key];
  if(previous?.isConnected)previous.focus({preventScroll:true});
  previous=null;kind=null;onClose?.();
 }
 dialog.addEventListener('close',()=>{if(!dialog.open)finished()});
 const pause=()=>{
  if(dialog.open){clearAll();sound.quiet();}
 };
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)pause()});
 window.addEventListener('blur',pause);
 function open(next){
  if(!['strings','percussion','gong','duo','single'].includes(next))return false;
  duo=next==='duo'||next==='single';if(next==='duo')next='strings';
  switcher.parentElement.hidden=!duo;
  switcher.textContent=next==='strings'?'切换至铜锣':'切换至南琶';
  if(dialog.open&&kind===next)return true;
  if(dialog.open){clearAll();sound.quiet();cancelAnimationFrame(raf);raf=0;vibration.fill(null);}
  else{previous=doc.activeElement;notify=true;stateMuted=false;}
  const p=opt();reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches||p?.reducedMotion===true;
  dialog.dataset.reduced=String(reduced);dialog.dataset.instrument=next;kind=next;
  $('#'+handle).textContent=({strings:'南琶',single:'铜锣',percussion:'鼓与锣',gong:'云锣'})[next];
  for(const page of modes)page.hidden=page.dataset.page!==(next==='single'?'percussion':next);
  OPEN.forEach((_,i)=>noteUI(i));refreshMute();activity('可试音');
  if(!dialog.open){
   try{dialog.showModal()}catch{notify=false;kind=null;return false}
  }
  outer.scrollTop=0;exit.focus({preventScroll:true});return true;
 }
 function close(){if(!dialog.open)return;dialog.close();finished()}
 return {open,close,isOpen:()=>dialog.open,snapshot:()=>({open:dialog.open,kind,position,force:+force.value/100,frets:[...frets],recent:[...recent],contacts:contacts.size,muted:uiMuted,...sound.snapshot()})};
}
