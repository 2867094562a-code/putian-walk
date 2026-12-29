import {standPoint} from './walk-interactions.js';

// Only positions created by the active scene can be chosen. No coordinates
// come from the address bar, persisted notes or other players.
export function arrivalPose(avatar,id,aspect=1){
 if(!avatar)return null;
 const door=avatar.publicDoors?.find(d=>d.id===id&&d.open!==false&&!d.hidden&&id.startsWith('west-'));
 const stop=id==='station'?avatar.transitAccess:avatar.coastStops?.find(p=>p.id===id);
 const p=stop?.position;
 // Frame the sandcastle and its tools together on narrow phones.
 // The shifted approach still goes through the normal floor and wall checks.
 const back=(stop?.portraitBack??0)*Math.min(1,Math.max(0,(.77-aspect)/.315));
 const floor=standPoint(avatar,door?.outside??(p&&[p[0],p[2]-back]));
 if(!floor)return null;
 const look=door?[door.inside[0],avatar.ground(...door.inside)+1.48,door.inside[1]]:stop?.look;
 if(!look?.every(Number.isFinite)||look.length!==3)return null;
 return {floor,look};
}

export function walkPreferences(){
 const options={quickWalk:false,hideCaption:false,quickSeat:false};
 const key='putian.walk-options.v1';
 try{
  const saved=JSON.parse(localStorage.getItem(key));
  for(const k in options)options[k]=saved?.[k]===true;
 }catch{}
 for(const k in options){
  const input=document.getElementById(k);
  input.checked=options[k];
  input.onchange=()=>{
   options[k]=input.checked;
   try{localStorage.setItem(key,JSON.stringify(options));}catch{
    input.closest('fieldset').querySelector('small').textContent='浏览器不允许本机存储，这些设置只在本次游览中生效。';
   }
  };
 }
 return options;
}

// Accumulate signed angle, so walking back undoes the same arc. Camera
// rotation, pausing to read, crossing the angle seam and warps cannot add laps.
export function towerWalk(){
 const turn=2*Math.PI;
 let last=null,angle=0,laps=0;
 function reset(){last=null;angle=0;}
 return {
  reset,
  status:()=>({laps,progress:Math.min(99,Math.floor(Math.abs(angle)*100/turn))}),
  step(x,z,grounded){
   x-=10.4;
   const r=Math.hypot(x,z);
   if(!Number.isFinite(r)||r<5.7||r>12.8){reset();return 0}
   if(!grounded){last=null;return 0}
   if(last&&last.x===x&&last.z===z)return 0;
   if(last&&Math.hypot(x-last.x,z-last.z)>1)reset();
   if(last){
    angle+=Math.atan2(x*last.z-z*last.x,x*last.x+z*last.z);
    last.x=x;last.z=z;
   }else last={x,z};
   if(Math.abs(angle)+1e-8<turn)return 0;
   angle-=Math.sign(angle)*turn;
   return ++laps;
  }
 };
}

// Narration is opt-in. Read public descriptions only, using an installed
// Mandarin voice. Never send a visitor's message to the speech engine.
export function createNarrator(muted,env=globalThis){
 let own=null;
 const stop=()=>{
  if(!own)return;
  const done=own.done;
  own=null;
  try{env.speechSynthesis.cancel()}catch{}
  done?.('');
 };
 const say=(text,done)=>{
  stop();
  if(muted())return '已静音，打开声音后可以朗读。';
  if(env.document?.hidden)return '页面在后台，朗读已暂停。';
  const unavailable='未找到本机普通话语音，请阅读文字。';
  try{
   const synth=env.speechSynthesis;
   const voices=synth?.getVoices?.().filter(v=>v.localService&&/^zh[-_](?:CN|Hans)(?:$|[-_])/i.test(v.lang));
   if(!voices?.length||!env.SpeechSynthesisUtterance)return unavailable;
   const msg=new env.SpeechSynthesisUtterance(text);
   msg.lang='zh-CN';msg.voice=voices[0];
   const complete=error=>{if(own?.msg===msg){own=null;done?.(error)}};
   msg.onend=()=>complete('');msg.onerror=()=>complete('本机语音暂不可用，请阅读文字。');
   own={msg,done};synth.speak(msg);
   return '';
  }catch{own=null;return unavailable}
 };
 env.document?.addEventListener('visibilitychange',()=>{if(env.document.hidden)stop()});
 env.addEventListener?.('pagehide',stop);
 return {stop,say,active:()=>!!own,prepare:()=>{try{env.speechSynthesis?.getVoices()}catch{}}};
}
