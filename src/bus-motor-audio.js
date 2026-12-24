// Electric traction motor: a soft fundamental and inverter whine follow road speed.
// Driven by the ride clock, not a recording or a free-running loop.
export function makeBusMotor(ctx,output){
 const fundamental=ctx.createOscillator(),whine=ctx.createOscillator(),
       low=ctx.createGain(),high=ctx.createGain(),envelope=ctx.createGain();
 fundamental.type='sine';whine.type='triangle';
 fundamental.frequency.value=43;whine.frequency.value=147;
 low.gain.value=.31;high.gain.value=.095;envelope.gain.value=0;
 fundamental.connect(low).connect(envelope);whine.connect(high).connect(envelope);
 envelope.connect(output);fundamental.start();whine.start();
 let lastSpeed=-1;
 function set(speed){
  const s=Number.isFinite(speed)?Math.min(1,Math.max(0,speed)):0;
  if(Math.abs(s-lastSpeed)<.006 && (s!==0||lastSpeed===0))return;
  lastSpeed=s;
  const now=ctx.currentTime, pitch=Math.pow(s,.75);
  for(const [parameter,value,rate] of [
   [fundamental.frequency,43+151*pitch,.071],[whine.frequency,147+554*pitch,.073],
   [high.gain,.12-.033*s,.08],[envelope.gain,s > 0 ? .19*Math.pow(s,.57) : 0,s>0?.095:.06]
  ]){parameter.cancelScheduledValues(now);parameter.setTargetAtTime(value,now,rate);}
 }
 return {set,speed:()=>Math.max(0,lastSpeed),dispose(){
  fundamental.stop();whine.stop();envelope.disconnect();fundamental.disconnect();whine.disconnect();low.disconnect();high.disconnect();
 }};
}
