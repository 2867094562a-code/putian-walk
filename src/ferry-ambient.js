// Gentle filtered wake and low propulsion, independent of the music and footsteps.
export function makeFerryAmbience(ctx,output){
 const out=ctx.createGain();out.gain.value=0;out.connect(output);
 const water=ctx.createBufferSource(),depth=ctx.createBiquadFilter(),waterLevel=ctx.createGain();
 const sr=ctx.sampleRate,buffer=ctx.createBuffer(1,sr*4,sr),x=buffer.getChannelData(0);
 let state=671123,base=0;
 for(let i=0;i<x.length;i++){
  state=Math.imul(state,1664525)+1013904223|0;
  const n=(state>>>0)/2147483648-1,t=i/sr;
  base+=.047*(n-base);
  const swell=.55+.23*Math.sin(Math.PI*2*t*.75)+.12*Math.sin(Math.PI*2*t*1.75+.76);
  x[i]=base*swell*Math.min(1,i/(.03*sr),(x.length-i-1)/(.03*sr));
 }
 water.buffer=buffer;water.loop=true;depth.type='lowpass';depth.frequency.value=525;
 waterLevel.gain.value=.19;water.connect(depth).connect(waterLevel).connect(out);
 const rotor=ctx.createOscillator(),hull=ctx.createOscillator(),rotorLevel=ctx.createGain(),hullLevel=ctx.createGain();
 rotor.type='triangle';hull.type='sine';rotor.frequency.value=37;hull.frequency.value=74;
 rotorLevel.gain.value=0;hullLevel.gain.value=0;
 rotor.connect(rotorLevel).connect(out);hull.connect(hullLevel).connect(out);
 water.start();rotor.start();hull.start();
 let last=null;
 return {set(active,speed=0,shore=false){
  const s=Math.min(1,Math.max(0,Number(speed)||0)),key=[active,Math.round(s*40),shore].join(':');
  if(last===key)return;
  last=key;
  const t=ctx.currentTime;
  out.gain.setTargetAtTime(active?(shore?.44:1):0,t,.22);
  depth.frequency.setTargetAtTime(460+550*s,t,.18);
  waterLevel.gain.setTargetAtTime((shore?.19:.15)+.14*s,t,.18);
  rotor.frequency.setTargetAtTime(33+20*s,t,.21);
  hull.frequency.setTargetAtTime(66+40*s,t,.21);
  rotorLevel.gain.setTargetAtTime(shore?0:Math.pow(s,.74)*.020,t,.21);
  hullLevel.gain.setTargetAtTime(shore?0:Math.pow(s,.76)*.011,t,.21);
 },dispose(){for(const n of [water,rotor,hull]){n.stop();n.disconnect()}out.disconnect();depth.disconnect();waterLevel.disconnect();hullLevel.disconnect();rotorLevel.disconnect()}};
}
