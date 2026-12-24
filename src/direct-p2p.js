// Manual SDP/ICE pairing. No fetch, signaling service, account, public room, or TURN.
import {validateNickname} from './name-filter.js';

export const DIRECT_MAX=8, DIRECT_CODE_MAX=29000;
export const DIRECT_STUN='stun:stun.l.google.com:19302';
const PROTOCOL='putian-direct-v6', PREFIX='PT6.', TICKET_MS=10*60*1000;
const ID=/^[0-9a-f]{24}$/u;
const SCENES=new Set([null,'mazu','xinghua','guanghua','jiulihu','mulan','shaolin']);
export const validSeatId=id=>typeof id==='string'&&/^[A-Za-z0-9_-]{1,64}$/u.test(id);

// Optional V7 sideband. Keep V6 position tuples, invitation prefix, channel
// labels and route names intact. Peers that don't recognize the sideband still
// receive the seven-field movement stream.
export function seatPacket(pose,seq){
 if(pose?.seated!==true)return ['s',pose.scene,seq,0,0,0,null];
 const yaw=Number.isFinite(pose.seatYaw)?pose.seatYaw:pose.rotation;
 const h=Number.isFinite(pose.seatHeight)?Math.min(1.05,Math.max(.20,pose.seatHeight)):.48;
 return ['s',pose.scene,seq,1,Math.round(1000*(yaw%(Math.PI*2)))/1000,
  Math.round(h*1000)/1000,validSeatId(pose.seatId)?pose.seatId:null];
}
export function readSeatPacket(raw,t,last){
 if(!Array.isArray(raw)||raw.length!==7||raw[0]!=='s')return null;
 const [,scene,seq,flag,yaw,h,id]=raw;
 if(typeof scene!=='string'||!SCENES.has(scene)||!Number.isSafeInteger(seq)||seq<1||
  !(flag===0||flag===1)||(last&&(seq<=last.seq||t-last.time<24)))return null;
 if(flag===0)return {scene,seq,seated:false,time:t};
 if(!Number.isFinite(yaw)||Math.abs(yaw)>Math.PI*2+.001||!Number.isFinite(h)||h<.20||h>1.05||
  !(id===null||validSeatId(id)))return null;
 return {scene,seq,seated:true,yaw,h,id,time:t};
}
export function currentSeat(pose,seat,t){
 if(!pose||!pose.grounded||!seat?.seated||seat.scene!==pose.scene||
  t-seat.time>870||t-pose.time>550||seat.seq>pose.seq+1||pose.seq-seat.seq>10)return null;
 return seat;
}
const newId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
const fail=(message)=>{throw new Error(message);};
const goodName=n=>{const v=validateNickname(n);return v.ok?v.name:null;};
const validId=v=>typeof v==='string'&&ID.test(v);
const clock=()=>performance.now();
const errCode='连接码不完整、格式无效或版本不同，请重新复制。';

function goodDescription(sdp) {
 if(typeof sdp!=='string'||sdp.length>19000||sdp.includes('\0'))return false;
 const lines=sdp.split(/\r\n|\r|\n/), media=lines.filter(l=>l.startsWith('m='));
 if(lines[0]!=='v=0'||media.length!==1||!/^m=application \d+ (?:UDP\/|TCP\/)?DTLS\/SCTP (?:webrtc-datachannel|\d+)$/.test(media[0]))return false;
 const c=lines.filter(l=>l.startsWith('a=candidate:'));
 return c.length>0&&c.length<=64&&c.every(l=>l.length<1024&&/\styp\s(?:host|srflx|prflx)(?: |$)/i.test(l));
}
function codeOf(d){
 const bytes=new TextEncoder().encode(JSON.stringify(d));
 return PREFIX+btoa(String.fromCharCode(...bytes)).replace(/=+$/u,'').replace(/\+/g,'-').replace(/\//g,'_');
}
export function parseDirectCode(raw,kind,now=Date.now()){
 if(typeof raw!=='string'||raw.length>DIRECT_CODE_MAX)fail(errCode);
 const compact=raw.replace(/[ \t\r\n]/gu,'');
 if(!compact.startsWith(PREFIX)||!/^[A-Za-z0-9_-]+$/u.test(compact.slice(PREFIX.length)))fail(errCode);
 let d;
 try{
  const bytes=Uint8Array.from(atob(compact.slice(PREFIX.length).replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  d=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
 }catch{fail(errCode);}
 if(!d||typeof d!=='object'||Object.keys(d).sort().join(',')!=='end,host,kind,name,room,sdp,seat'||
  d.kind!==kind||!validId(d.room)||!validId(d.host)||!validId(d.seat)||d.seat===d.host||
  !Number.isSafeInteger(d.end)||!goodName(d.name)||!goodDescription(d.sdp))fail(errCode);
 // Deliberately allow a small clock skew, but not old sessions or distant future codes.
 if(d.end<now-60_000||d.end>now+TICKET_MS+60_000)fail('连接码已过期，或两台设备的时间差超过一分钟。请重新邀请。');
 return {...d,name:goodName(d.name)};
}
function gathered(pc){
 if(pc.iceGatheringState==='complete')return Promise.resolve();
 return new Promise(resolve=>{
  const done=()=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',check);resolve();};
  const check=()=>{if(pc.iceGatheringState==='complete'||pc.signalingState==='closed')done();};
  const timer=setTimeout(done,6800);
  pc.addEventListener('icegatheringstatechange',check);
 });
}
function link(id,name,stun){
 return {id,name,scene:null,pc:new RTCPeerConnection({iceServers:stun?[{urls:DIRECT_STUN}]:[]}),
  ch:null,last:clock(),lastProfile:-Infinity,opened:false,closing:false,marked:0};
}
const shut=p=>{if(!p||p.closing)return;p.closing=true;try{p.ch?.close();}catch{}try{p.pc.close();}catch{}};
function transmit(p,data){
 if(p?.ch?.readyState!=='open'||p.ch.bufferedAmount>16384)return;
 try{p.ch.send(JSON.stringify(data));}catch{}
}
function sample(raw,t,last){
 if(!Array.isArray(raw)||raw.length!==7)return null;
 const [scene,seq,x,y,z,yaw,g]=raw;
 if(typeof scene!=='string'||!SCENES.has(scene)||!Number.isSafeInteger(seq)||seq<1||
  ![x,y,z,yaw].every(Number.isFinite)||Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>1000||
  Math.abs(yaw)>10||!(g===0||g===1)||(last&&(seq<=last.seq||t-last.time<24)))return null;
 return {scene,seq,x,y,z,yaw,grounded:g===1,time:t};
}

export function createDirectSession({onUpdate=()=>{},onProblem=()=>{}}={}) {
 let role=null,self=null,room=null,host=null,draft=null,remote=null,period=0,lastRoster=0;
 const links=new Map(),profiles=new Map(),poses=new Map(),seats=new Map();
 const forget=id=>{poses.delete(id);seats.delete(id);};
 const show=()=>onUpdate();
 const has=(p)=>role==='host'?links.get(p.id)===p||draft?.peer===p:remote===p;
 function summary(){
  const players=self?[self,...profiles.values()]:[];
  return {role,host,pending:draft?.phase||null,output:draft?.out||'',expires:draft?.end??0,
   own:self?.id||null,players:players.map(({id,name,scene})=>({id,name,scene})),
   connected:role==='host'?[...links.values()].filter(p=>p.opened).length:remote?.opened?Math.max(1,profiles.size):0};
 }
 function peers(){
  return [...profiles.values()].map(member=>({member,sample:poses.get(member.id),seat:seats.get(member.id),
   open:role==='host'?links.get(member.id)?.opened===true:remote?.opened===true}));
 }
 function clear(){
  const done=!!role;
  for(const p of links.values())shut(p);
  shut(draft?.peer);shut(remote);
  links.clear();profiles.clear();poses.clear();seats.clear();
  if(period)clearInterval(period);period=0;lastRoster=0;
  self=room=host=draft=remote=role=null;
  if(done)show();
 }
 function sendRoster(force=false){
  if(!self||role!=='host')return;
  const t=clock();
  if(!force&&t-lastRoster<360)return;
  lastRoster=t;
  const rows=[self,...profiles.values()].map(({id,name,scene})=>[id,name,scene]);
  for(const p of links.values())if(p.opened)transmit(p,['r',rows]);
 }
 function teardown(p,message){
  if(!has(p)||p.closing)return;
  if(role==='guest'){
   clear();onProblem(message);return;
  }
  shut(p);links.delete(p.id);profiles.delete(p.id);forget(p.id);
  if(draft?.peer===p)draft=null;
  sendRoster(true);show();
  if(message)onProblem(message);
 }
 function activity(p){
  if(!has(p)||p.closing||p.opened)return;
  p.opened=true;p.last=clock();
  if(role==='host'){
   links.set(p.id,p);
   profiles.set(p.id,{id:p.id,name:p.name,scene:null});
   draft=null;sendRoster(true);
  }else{
   draft=null;
   profiles.set(host,{id:host,name:p.name,scene:null});
   transmit(p,['h',self.name,self.scene]);
  }
  show();
 }
 function roster(rows){
  if(!Array.isArray(rows)||rows.length<2||rows.length>DIRECT_MAX)return;
  const next=new Map();let me=false;
  for(const row of rows){
   if(!Array.isArray(row)||row.length!==3||!validId(row[0])||!SCENES.has(row[2]))return;
   const name=goodName(row[1]);if(!name||next.has(row[0]))return;
   next.set(row[0],{id:row[0],name,scene:row[2]});
   if(self.id===row[0])me=true;
  }
  if(!me||!next.has(host))return;
  next.delete(self.id);
  let diff=profiles.size!==next.size;
  for(const [id,row] of next){const old=profiles.get(id);if(old?.name!==row.name||old?.scene!==row.scene){diff=true;if(old?.scene!==row.scene)forget(id);}}
  for(const id of profiles.keys())if(!next.has(id))forget(id);
  profiles.clear();for(const [k,v] of next)profiles.set(k,v);
  if(diff)show();
 }
 function packet(p,input){
  if(!has(p)||!p.opened||typeof input!=='string'||input.length>1500)return;
  let msg;try{msg=JSON.parse(input);}catch{return;}
  if(!Array.isArray(msg))return;
  const t=clock();
  if(msg.length===1&&msg[0]==='x'){teardown(p,role==='guest'?'房主结束了直连。':'旅伴已离开直连。');return;}
  if(role==='host'){
   if(msg[0]==='h'&&msg.length===3){
    if(!SCENES.has(msg[2])||t-p.lastProfile<160)return;
    const name=goodName(msg[1]);if(!name)return;
    p.last=t;p.lastProfile=t;
    const prev=profiles.get(p.id);
    if(prev?.name!==name||prev?.scene!==msg[2]){
     if(prev?.scene!==msg[2])forget(p.id);
     profiles.set(p.id,{id:p.id,name,scene:msg[2]});sendRoster(true);show();
    }
   }else if(msg[0]==='p'&&msg.length===2){
    const profile=profiles.get(p.id), s=sample(msg[1],t,poses.get(p.id));
    if(!s||profile?.scene!==s.scene)return;
    p.last=t;poses.set(p.id,s);
    for(const q of links.values())if(p!==q&&profiles.get(q.id)?.scene===s.scene)transmit(q,['f',p.id,msg[1]]);
   }else if(msg[0]==='s'&&msg.length===2){
    const profile=profiles.get(p.id), s=readSeatPacket(msg[1],t,seats.get(p.id));
    if(!s||profile?.scene!==s.scene)return;
    const pose=poses.get(p.id);
    if(pose&&s.scene===pose.scene&&s.seq>pose.seq+24)return;
    p.last=t;seats.set(p.id,s);
    for(const q of links.values())if(p!==q&&profiles.get(q.id)?.scene===s.scene)transmit(q,['sf',p.id,msg[1]]);
   }
  }else if(msg[0]==='r'&&msg.length===2){
   roster(msg[1]);p.last=t;
  }else if(msg[0]==='f'&&msg.length===3&&validId(msg[1])&&msg[1]!==self.id){
   const row=profiles.get(msg[1]), s=sample(msg[2],t,poses.get(msg[1]));
   if(!s||s.scene!==row?.scene||s.scene!==self.scene)return;
   p.last=t;poses.set(msg[1],s);
  }else if(msg[0]==='sf'&&msg.length===3&&validId(msg[1])&&msg[1]!==self.id){
   const row=profiles.get(msg[1]), s=readSeatPacket(msg[2],t,seats.get(msg[1]));
   if(!s||s.scene!==row?.scene||s.scene!==self.scene)return;
   const pose=poses.get(msg[1]);
   if(pose&&s.scene===pose.scene&&s.seq>pose.seq+24)return;
   p.last=t;seats.set(msg[1],s);
  }
 }
 function setChannel(p,ch){
  if(p.closing||p.ch||ch.label!==PROTOCOL){ch.close();return;}
  p.ch=ch;
  ch.onopen=()=>activity(p);
  ch.onmessage=e=>packet(p,e.data);
  ch.onclose=()=>teardown(p,role==='guest'?'与房主的直连已结束。':'与旅伴的直连已结束。');
  if(ch.readyState==='open')activity(p);
 }
 function watch(p){
  p.pc.onconnectionstatechange=()=>{
   if(p.pc.connectionState==='failed')teardown(p,'直连建立不了。检查两端是否允许 UDP；可改用同一 Wi-Fi 或单人游览。');
  };
 }
 function tick(){
  if(!self)return;
  const t=clock();
  if(draft&&Date.now()>draft.end+60_000)teardown(draft.peer,'本次连接码已过期，请重新创建。');
  if(draft?.phase==='connecting'&&t-draft.peer.marked>26000)teardown(draft.peer,'直连超时。不保证所有校园网、CGNAT 或移动网络可直接连接。');
  if(role==='guest'&&remote?.opened){
   transmit(remote,['h',self.name,self.scene]);
   if(t-remote.last>20000)teardown(remote,'房主长时间未响应。请让双方保持页面在前台后重新连接。');
  }else if(role==='host'){
   for(const p of links.values())if(p.opened&&t-p.last>20000)teardown(p,'有旅伴长时间未响应，已移出。');
   sendRoster(false);
  }
 }
 function startPeriod(){if(!period)period=setInterval(tick,800);}
 function nameOf(v){const n=goodName(v);if(!n)fail('昵称未通过检查。');return n;}
 function profile(name,scene){
  if(!self)return;
  const n=goodName(name),sc=SCENES.has(scene)?scene:null;
  if(!n||n===self.name&&sc===self.scene)return;
  self={...self,name:n,scene:sc};
  if(role==='host')sendRoster(true);
  else if(remote?.opened)transmit(remote,['h',n,sc]);
  show();
 }
 async function invite(name,scene,stun=false){
  const n=nameOf(name);
  if(role==='guest'||draft||links.size>=DIRECT_MAX-1)fail('现在不能生成新邀请；请先处理当前邀请，或等待空位。');
  if(!role){role='host';room=newId();host=newId();self={id:host,name:n,scene:SCENES.has(scene)?scene:null};startPeriod();}
  const id=newId(),p=link(id,'旅伴',stun===true);
  const d={peer:p,phase:'gathering',end:Date.now()+TICKET_MS,out:''};
  draft=d;watch(p);show();
  try{
   setChannel(p,p.pc.createDataChannel(PROTOCOL,{ordered:false,maxRetransmits:0}));
   await p.pc.setLocalDescription(await p.pc.createOffer());await gathered(p.pc);
   if(draft!==d)return;
   const sdp=p.pc.localDescription?.sdp;
   if(!goodDescription(sdp))fail('浏览器没有找到可用的直连候选。可换用 Edge、Chrome 或 Safari，或先试同网模式。');
   d.out=codeOf({kind:'offer',room,host,seat:id,end:d.end,name:n,sdp});d.phase='share';show();
  }catch(e){
   if(draft!==d)return;
   teardown(p);throw e;
  }
 }
 async function respond(raw,name,scene,stun=false){
  const n=nameOf(name);
  if(role)fail('请先退出当前直连。');
  const a=parseDirectCode(raw,'offer'),p=link(a.host,a.name,stun===true);
  role='guest';room=a.room;host=a.host;self={id:a.seat,name:n,scene:SCENES.has(scene)?scene:null};
  const d={peer:p,phase:'gathering',end:a.end,out:''};
  remote=p;draft=d;startPeriod();watch(p);show();
  p.pc.ondatachannel=({channel})=>setChannel(p,channel);
  try{
   await p.pc.setRemoteDescription({type:'offer',sdp:a.sdp});
   await p.pc.setLocalDescription(await p.pc.createAnswer());await gathered(p.pc);
   if(draft!==d)return;
   const sdp=p.pc.localDescription?.sdp;
   if(!goodDescription(sdp))fail('浏览器没有找到可用的直连候选，无法生成应答码。');
   d.out=codeOf({kind:'answer',room,host,seat:a.seat,end:a.end,name:n,sdp});d.phase='share';show();
  }catch(e){if(draft!==d)return;clear();throw e;}
 }
 async function accept(raw){
  if(role!=='host'||draft?.phase!=='share')fail('请先生成邀请，等待朋友返回它的应答码。');
  const d=draft,a=parseDirectCode(raw,'answer'),p=d.peer;
  if(a.room!==room||a.host!==host||a.seat!==p.id||a.end!==d.end)fail('这份应答不对应本次邀请。请使用刚生成的应答码。');
  p.name=a.name;p.marked=clock();d.phase='connecting';show();
  try{await p.pc.setRemoteDescription({type:'answer',sdp:a.sdp});}
  catch(e){if(has(p)){teardown(p);throw e;}}
 }
 function sendPose(raw,seat){
  if(!self||self.scene!==raw?.[0])return;
  if(role==='host'){
   for(const p of links.values())if(profiles.get(p.id)?.scene===self.scene){
    transmit(p,['f',self.id,raw]);if(seat)transmit(p,['sf',self.id,seat]);
   }
  }else if(remote?.opened&&[...profiles.values()].some(p=>p.scene===self.scene)){
   transmit(remote,['p',raw]);if(seat)transmit(remote,['s',seat]);
  }
 }
 function cancelInvite(){
  if(role==='host'&&draft)teardown(draft.peer);else if(role==='guest'&&draft)clear();
 }
 function leave(){
  if(role==='guest')transmit(remote,['x']);else for(const p of links.values())transmit(p,['x']);
  const ending=[...links.values(),remote].filter(Boolean);
  // Allow a final control message to flush without keeping any UI state or a server.
  for(const p of ending){if(!p.opened)continue;links.delete(p.id);if(p===remote)remote=null;}
  clear();
  for(const p of ending)setTimeout(()=>shut(p),120);
 }
 return {summary,peers,profile,invite,respond,accept,cancelInvite,sendPose,leave};
}
