// Planar placement checks for physical exhibition signs. Candidate pockets
// are scene-authored, never selected on an arbitrary hill or through a door.
export const PLAQUE_WIDTH=1.28;
export const PLAQUE_DEPTH=.18;
export const BODY_RADIUS=.27;

const n=v=>Number.isFinite(v);
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const finitePoint=p=>Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&Number.isFinite(p[1]);
const pointDist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);

function localPoint(a,u,v) {
 const s=Math.sin(a.yaw),c=Math.cos(a.yaw);
 return [a.x+c*u+s*v,a.z-s*u+c*v];
}
function rectFor(a) {
 const corners=[[-PLAQUE_WIDTH/2,-PLAQUE_DEPTH/2],[PLAQUE_WIDTH/2,-PLAQUE_DEPTH/2],
    [-PLAQUE_WIDTH/2,PLAQUE_DEPTH/2],[PLAQUE_WIDTH/2,PLAQUE_DEPTH/2]].map(([u,v])=>localPoint(a,u,v));
 return {corners,minX:Math.min(...corners.map(p=>p[0])),maxX:Math.max(...corners.map(p=>p[0])),
    minZ:Math.min(...corners.map(p=>p[1])),maxZ:Math.max(...corners.map(p=>p[1]))};
}
function distanceToPlaque(a,[x,z]){
 const dx=x-a.x,dz=z-a.z,s=Math.sin(a.yaw),c=Math.cos(a.yaw);
 return Math.hypot(Math.max(0,Math.abs(c*dx-s*dz)-PLAQUE_WIDTH/2),
                   Math.max(0,Math.abs(s*dx+c*dz)-PLAQUE_DEPTH/2));
}
function along(a,b,increment,read) {
 const count=Math.max(1,Math.ceil(pointDist(a,b)/increment));
 for(let k=0;k<=count;k++){
  const t=k/count;
  if(read([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]))return true;
 }
 return false;
}
function floor(avatar,p){return avatar.ground?.(...p)??0;}
function inBounds(avatar,[x,z],r=0) {
 const b=avatar.bounds;
 return !Array.isArray(b)||(x-r>=b[0]&&x+r<=b[1]&&z-r>=b[2]&&z+r<=b[3]);
}
function fitFoot(avatar,[x,z],r=BODY_RADIUS,y=floor(avatar,[x,z]),extra=[]){
 if(!n(y)||!inBounds(avatar,[x,z],r))return false;
 for(const {min,max} of [...(avatar.colliders??[]),...extra]){
  if(y+.07>=max[1]||y+1.75<=min[1])continue;
  const dx=x-clamp(x,min[0],max[0]),dz=z-clamp(z,min[2],max[2]);
  if(dx*dx+dz*dz<r*r)return false;
 }
 return true;
}
function intersects(a,b,clearance=0){
 return a.min[0]<b.max[0]+clearance&&a.max[0]>b.min[0]-clearance
  &&a.min[1]<b.max[1]+clearance&&a.max[1]>b.min[1]-clearance
  &&a.min[2]<b.max[2]+clearance&&a.max[2]>b.min[2]-clearance;
}
function checkCandidate(avatar,a,accepted,routes) {
 const platform=floor(avatar,[a.x,a.z]),rect=rectFor(a);
 if(!n(platform)||rect.corners.some(p=>!inBounds(avatar,p,.075)))return {reason:'outside'};
 if(rect.corners.some(p=>{const y=floor(avatar,p);return !n(y)||Math.abs(platform-y)>.115;}))return {reason:'uneven'};
 const box={min:[rect.minX,platform,rect.minZ],max:[rect.maxX,platform+1.66,rect.maxZ]};
 if((avatar.colliders??[]).some(b=>intersects(box,b,.085)))return {reason:'solid'};
 if(accepted.some(b=>intersects(box,b,.20)))return {reason:'another-plaque'};
 for(const line of routes){
  const [from,to,half=.60]=line;
  if(!finitePoint(from)||!finitePoint(to)||!n(half)||half<0)continue;
  if(along(from,to,.115,p=>Math.abs(floor(avatar,p)-platform)<1.12&&distanceToPlaque(a,p)<half+.06))return {reason:'protected-route'};
 }
 const feet=localPoint(a,0,.98),fy=floor(avatar,feet);
 if(!n(fy)||Math.abs(fy-platform)>.24||!fitFoot(avatar,feet,.35,fy,[box]))return {reason:'reading-position'};
 const options=[[0,.71],[.70,.47],[-.70,.47]].map(([u,v])=>localPoint(a,u,.98+v));
 // The reading pad must offer a physical exit independent of the prompt.
 const exit=options.find(end=>!along(feet,end,.12,p=>{
   const y=floor(avatar,p);
   return !n(y)||Math.abs(y-fy)>.29||!fitFoot(avatar,p,BODY_RADIUS,y,[box]);
 }));
 if(!exit)return {reason:'no-walking-exit'};
 for(const item of avatar.interactions??[]){
  const p=item.position;if(!Array.isArray(p)||p.length<3||!n(p[1]))continue;
  if(Math.abs(p[1]-(platform+1.55))>1.3)continue;
  if(distanceToPlaque(a,[p[0],p[2]])<.36||pointDist(feet,[p[0],p[2]])<.46)
   return {reason:'other-interaction'};
 }
 for(const chair of avatar.seats??[]){
  const p=chair.position;
  if(!Array.isArray(p)||p.length!==3||Math.abs(p[1]-platform)>1.4)continue;
  if(distanceToPlaque(a,[p[0],p[2]])<.57||finitePoint(chair.entry)&&pointDist(chair.entry,feet)<.69)
   return {reason:'seat-clearance'};
 }
 return {anchor:[a.x,platform,a.z],foot:[feet[0],fy,feet[1]],exit,box};
}

export function planPlaques(avatar,defs,routes=[]) {
 const placements=[],audit=[],accepted=[];
 for(const raw of defs){
  const options=[raw,...(raw.alternates??[]).map(d=>({...raw,...d}))];
  const rejected=[];
  for(const [index,opt] of options.entries()){
   const {x,z,yaw=0}=opt;
   if(![x,z,yaw].every(n)){rejected.push({index,reason:'invalid'});continue;}
   const test=checkCandidate(avatar,{x,z,yaw},accepted,routes);
   if(test.reason){rejected.push({index,reason:test.reason});continue;}
   const result={...opt,yaw,...test,alternative:index};
   accepted.push(test.box);placements.push(result);
   audit.push({key:raw.key,placed:true,anchor:test.anchor,reading:test.foot,exit:test.exit,alternative:index,rejected});
   break;
  }
  if(rejected.length===options.length)audit.push({key:raw.key,placed:false,rejected});
 }
 return {placements,audit};
}

export function frontVisibility({anchor,yaw}) {
 const [x,y,z]=anchor,nx=Math.sin(yaw),nz=Math.cos(yaw);
 return p=>Array.isArray(p)&&p.length===3&&Math.abs(p[1]-(y+1.48))<1.6
   &&(p[0]-x)*nx+(p[2]-z)*nz>.14;
}
