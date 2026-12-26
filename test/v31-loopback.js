(()=>{
 const Native=window.RTCPeerConnection, sessions=[],events={checked:0,blocked:0};
 class LocalConnection extends Native{
  constructor(config){
   if(config?.iceServers?.length){events.blocked++;throw Error('Outside ICE rejected')}
   super(config);sessions.push(this)
  }
  get localDescription(){
   const d=super.localDescription;
   if(!d)return d;
   // Advertise one IPv4 UDP socket per participant. Rewriting an IPv6
   // socket as IPv4 can cause Chrome to select a peer-reflexive fallback.
   let included=false;
   const sdp=d.sdp.split(/\r?\n/).map(line=>{
    if(line.startsWith('c=IN '))return 'c=IN IP4 127.0.0.1';
    if(!line.startsWith('a=candidate:'))return line;
    const row=line.split(' ');
    if(included||row[2].toLowerCase()!=='udp'||row[4].includes(':')||row[7]!=='host')return null;
    included=true;row[4]='127.0.0.1';return row.join(' ');
   }).filter(x=>x!==null).join('\r\n');
   return {type:d.type,sdp}
  }
  setRemoteDescription(desc,...args){
   const candidates=desc.sdp.split(/\r?\n/).filter(s=>s.startsWith('a=candidate:'));
   if(!candidates.length||candidates.some(c=>c.split(' ')[4]!=='127.0.0.1')||desc.sdp.includes('m=audio ')||desc.sdp.includes('m=video ')){
    events.blocked++;throw Error('Non-loopback remote description');
   }
   events.checked+=candidates.length;
   return super.setRemoteDescription(desc,...args)
  }
  addIceCandidate(c,...args){
   if(c?.candidate&&c.candidate.split(' ')[4]!=='127.0.0.1'){events.blocked++;throw Error('Non-loopback ICE')}
   return super.addIceCandidate(c,...args)
  }
 }
 window.RTCPeerConnection=LocalConnection;
 window.__localStats=async()=>{
  const pcs=[];
  for(const pc of sessions){
   const o={state:pc.connectionState,ice:pc.iceConnectionState,externalServers:pc.getConfiguration().iceServers?.length||0,audioVideo:pc.getTransceivers().length};
   if(pc.connectionState!=='closed'){
    const vals=Array.from((await pc.getStats()).values());
    o.channels=vals.filter(v=>v.type==='data-channel').map(v=>({state:v.state,sent:v.messagesSent,received:v.messagesReceived}));
    const pair=vals.find(v=>v.type==='candidate-pair'&&v.state==='succeeded'&&v.nominated);
    if(pair){
     const remote=vals.find(v=>v.id===pair.remoteCandidateId);
     o.selected={protocol:remote?.protocol,loopback:remote?.address==='127.0.0.1',type:remote?.candidateType,redacted:!remote?.address}
    }
   }
   pcs.push(o)
  }
  return {pcs,events}
 };
})();
