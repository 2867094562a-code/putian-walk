// Fixed interpretation limits keep both playable banks and the old crest dry
// and preserve at least .24 virtual metres of head in every combination.
// Controls show offsets from the original in-game scene, not measured elevations.
export const MULAN_LEVELS=Object.freeze({
 upper:Object.freeze({base:-.66, min:-36,max:40}),
 lower:Object.freeze({base:-2.16,min:-36,max:90})
});
const step=(x,low,high)=>Number.isFinite(x)?Math.max(low,Math.min(high,Math.round(x))):null;
// The spillway meets the lower pool at a different stair as the tide rises.
// Use the same contact line for the surface plume, rings and drifting foam.
export function mulanImpact(offset){
 const rise=(a,b)=>{const f=Math.min(1,Math.max(0,(offset-a)/(b-a)));return f*f*(3-2*f)};
 return 13.52-3.23*rise(.35,.61)-2.74*rise(.72,.84);
}
export function mulanStage(T,upperMesh,lowerMesh,wakes,spill,turbulence){
 const current=new T.Vector2(),target=new T.Vector2(),visual=new T.Vector2();
 let marks=false,flowTime,sourceTime=-1;
 function paint(){
  upperMesh.setOffset(current.x);
  lowerMesh.setOffset(current.y);
  const dx=mulanImpact(current.y)-mulanImpact(0);
  wakes.position.set(dx,current.y,0);
  if(turbulence)turbulence.position.set(dx,current.y,0);
  visual.copy(current);
 }
 const api={
  limits:MULAN_LEVELS,
  visual,
  set(key,cm,instant=false){
   const info=MULAN_LEVELS[key];if(!Object.prototype.hasOwnProperty.call(MULAN_LEVELS,key)||!info)return false;
   const val=step(Number(cm),info.min,info.max);if(val===null)return false;
   target[key==='upper'?'x':'y']=val*.01;
   if(instant){current.copy(target);paint();}
   return true;
  },
  preset(upper,lower,instant=false){api.set('upper',upper);api.set('lower',lower);if(instant){current.copy(target);paint();}},
  reset(instant=false){api.preset(0,0,instant);marks=false;},
  showLines(on){marks=Boolean(on);},
  snapshot(){
   const upper=MULAN_LEVELS.upper.base+current.x,lower=MULAN_LEVELS.lower.base+current.y;
   return {upperOffset:Math.round(target.x*100),lowerOffset:Math.round(target.y*100),upperSurface:upperMesh.y(),lowerSurface:lowerMesh.y(),
    settled:current.distanceTo(target)<.002,showLines:marks,head:upper-lower};
  },
  tick(dt,t){
   const delta=Number.isFinite(dt)?Math.max(0,Math.min(.1,dt)):0;
   current.x=T.MathUtils.damp(current.x,target.x,4.7,delta);
   current.y=T.MathUtils.damp(current.y,target.y,4.7,delta);
   if(current.distanceToSquared(target)<1e-8)current.copy(target);
   if(current.distanceToSquared(visual)>1e-10)paint();
   const head=1.5+current.x-current.y;
   if(!Number.isFinite(flowTime)||t<sourceTime-.25)flowTime=Number.isFinite(t)?t:0;
   else flowTime+=delta*(.49+.51*Math.sqrt(Math.max(.24,head)/1.5));
   sourceTime=t;
   spill(flowTime);
  }
 };
 return api;
}
