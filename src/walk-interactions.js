// Keep authored floor/collider geometry authoritative. Positions in meters,
// Three.js axes: Y up, a seated visitor faces -Z at yaw zero.
const R=.255;
const v=(x,n)=>Array.isArray(x)&&x.length>=n&&x.slice(0,n).every(Number.isFinite);
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function containsBox(from,to,box,pad=0,t0=.002,t1=.995){
 if(!v(box?.min,3)||!v(box?.max,3))return false;
 for(let i=0;i<3;i++){
  const d=to[i]-from[i],a=box.min[i]-pad,b=box.max[i]+pad;
  if(Math.abs(d)<1e-8){if(from[i]<a||from[i]>b)return false;continue}
  const p=(a-from[i])/d,q=(b-from[i])/d;
  t0=Math.max(t0,Math.min(p,q));t1=Math.min(t1,Math.max(p,q));
  if(t0>t1)return false;
 }
 return t0<=t1;
}
function ownChair(avatar,seat,box){
 if(!seat||!box)return false;
 if(box.seatId===seat.id||box.seatIds?.includes?.(seat.id))return true;
 if(box.seatId||box.seatIds||!v(box.min,3)||!v(box.max,3))return false;
 const [x,y,z]=seat.position,[low,high]=[box.min,box.max];
 if(x<low[0]||x>high[0]||z<low[2]||z>high[2]||y<low[1]||y>high[1]+.06||high[1]>y+.69)return false;
 if(low[1]<avatar.ground(x,z)-.23||low[1]>y+.04)return false;
 const ux=-Math.sin(seat.yaw),uz=-Math.cos(seat.yaw);
 const dx=high[0]-low[0],dz=high[2]-low[2];
 const depth=Math.abs(ux)*dx+Math.abs(uz)*dz,width=Math.abs(uz)*dx+Math.abs(ux)*dz;
 const front=ux*((low[0]+high[0])/2-x)+uz*((low[2]+high[2])/2-z)+depth/2;
 // NB: only the box occupied by the seat itself. Door and wall colliders
 // remain fully active, and approach/exit standing positions never ignore it.
 return depth<=1.05&&width<=3.4&&front<=.61;
}
export function lineVisible(avatar,from,to,{worldFloor=false,margin=.04,chair=null,sightSelf=null}={}){
 if(!v(from,3)||!v(to,3))return false;
 const d=Math.hypot(...to.map((x,i)=>x-from[i]));
 if(d<.04)return true;
 const end=1-clamp(margin/d,.002,.22);
 for(const box of (avatar.sightColliders??avatar.colliders??[])){
  if(box!==sightSelf&&box.blockSight!==false&&!ownChair(avatar,chair,box)&&containsBox(from,to,box,0,.005,end))return false;
 }
 if(worldFloor){
  // The collision terrain, not decorative slabs, catches the sight line when
  // a rocky slope or the next floor actually rises above it.
  for(let i=1,n=Math.max(2,Math.ceil(d/.33));i<n;i++){
   const k=i/n;
   const earth=avatar.ground(from[0]+(to[0]-from[0])*k,from[2]+(to[2]-from[2])*k);
   if(Number.isFinite(earth)&&earth>from[1]+(to[1]-from[1])*k-.03)return false;
  }
 }
 return true;
}
export function targetAvailable(avatar,item,from,yaw,{aim=true}={}){
 const point=item?.position;
 if(!v(from,3)||!v(point,3))return false;
 if(item.visibleFrom&&!item.visibleFrom(from))return false;
 if(item.zone!=null&&typeof avatar.zoneAt==='function'&&avatar.zoneAt(from)!==item.zone)return false;
 const explicit=v(item.target,3),to=explicit?item.target:point;
 const dx=to[0]-from[0],dz=to[2]-from[2],d=Math.hypot(dx,dz);
 if(aim&&d>1.02&&(-Math.sin(yaw)*dx-Math.cos(yaw)*dz)/d<.07)return false;
 return lineVisible(avatar,from,to,{worldFloor:explicit,margin:explicit ? .03 : .10,chair:item.seat,sightSelf:item.sightSelf});
}
function inside(avatar,x,z,r=R){
 const [x0,x1,z0,z1]=avatar.bounds;
 return x>=x0+r&&x<=x1-r&&z>=z0+r&&z<=z1-r;
}
export function standPoint(avatar,point,maxDelta=null,base=null){
 if(!v(point,2))return null;
 const [x,z]=point;
 if(!inside(avatar,x,z))return null;
 const y=avatar.ground(x,z),eye=avatar.eye||1.65;
 if(!Number.isFinite(y)||(maxDelta!=null&&Math.abs(y-base)>maxDelta))return null;
 for(const {min,max} of avatar.colliders??[]){
  if(y+.075>=max[1]||y+eye+.08<=min[1])continue;
  const dx=x-clamp(x,min[0],max[0]),dz=z-clamp(z,min[2],max[2]);
  if(dx*dx+dz*dz<R*R)return null;
 }
 return [x,y,z];
}
function walkingPath(avatar,from,to){
 const d=Math.hypot(to[0]-from[0],to[2]-from[2]);
 let last=from[1];const n=Math.max(1,Math.ceil(d/.17));
 for(let i=1;i<=n;i++){
  const t=i/n,p=standPoint(avatar,[from[0]+(to[0]-from[0])*t,from[2]+(to[2]-from[2])*t],.50,last);
  if(!p)return false;last=p[1];
 }
 return true;
}
function chairTarget(avatar,seat,floor){
 if(!v(seat.position,3))return null;
 const [x,sy,z]=seat.position, rise=sy-floor;
 if(rise<.20||rise>1.05||!inside(avatar,x,z,.15))return null;
 const at=[x,sy+.80,z];
 for(const box of avatar.colliders??[]){
  if(ownChair(avatar,seat,box))continue;
  const [a,b]=[box.min,box.max];
  if(sy+.18>=b[1]||at[1]+.05<=a[1])continue;
  const dx=x-clamp(x,a[0],b[0]),dz=z-clamp(z,a[2],b[2]);
  if(dx*dx+dz*dz<.105*.105)return null;
 }
 return at;
}
export function seatDestination(avatar,seat,groundedFrom=null){
 if(!v(seat.position,3)||!v(seat.entry,2)||!Number.isFinite(seat.yaw))return null;
 const [x,sy,z]=seat.position, entry=standPoint(avatar,seat.entry);
 if(!entry||Math.hypot(x-entry[0],z-entry[2])>1.5)return null;
 const sit=chairTarget(avatar,seat,entry[1]);if(!sit)return null;
 const approachEye=[entry[0],entry[1]+avatar.eye,entry[2]];
 if(!lineVisible(avatar,approachEye,sit,{margin:.055,worldFloor:true,chair:seat}))return null;
 if(groundedFrom&&!walkingPath(avatar,groundedFrom,entry))return null;
 const exit=seatExit(avatar,seat,sit,entry[1]);
 return exit?{entry,sit,exit}:null;
}
export function seatExit(avatar,seat,sit,floor){
 const hold=seat.position;
 for(const e of [seat.entry,...(seat.exits??[])]){
  if(!v(e,2)||Math.hypot(e[0]-hold[0],e[1]-hold[2])>1.55)continue;
  const target=standPoint(avatar,e,.52,floor);
  if(!target)continue;
  const low=[target[0],Math.max(sit[1],target[1]+.85),target[2]],high=[target[0],target[1]+avatar.eye,target[2]];
  if(lineVisible(avatar,sit,low,{margin:.045,worldFloor:true,chair:seat})&&lineVisible(avatar,low,high,{margin:.04}))return {foot:target,low,high};
 }
 return null;
}
export function listSeats(avatar){
 const seen=new Set(),out=[];
 for(const raw of avatar.seats??[]){
  if(typeof raw.id!=='string'||!/^[A-Za-z0-9_-]{1,64}$/.test(raw.id)||seen.has(raw.id)||!v(raw.position,3)||!v(raw.entry,2)||!Number.isFinite(raw.yaw))continue;
  seen.add(raw.id);out.push({...raw,entry:raw.entry.slice(0,2),position:raw.position.slice(0,3),title:raw.title||'休息位',radius:Math.min(2.1,Math.max(.7,Number.isFinite(raw.radius)?raw.radius:1.65))});
 }
 return out;
}
