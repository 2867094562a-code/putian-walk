// The coastal terrain, south-court gates, and ferry approach share one local
// footprint. The old path's ground sampler did not cut the terrain drawn over it.
export const portGates=[[-3.25,3.25],[12.58,16.45]];
export const portZ=35.16;
export const portEnd=46.27;
export const pavingNorth=29.13;
export const pavingSouth=37.36;
export const portRampStart=29.43;
export const portRampEnd=33.88;
export const berth=[43.19,78.7,29.21,42.4];
export function berthInterferes(x,z,rx,rz) {
 return x+rx>berth[0]&&x-rx<berth[1]&&z+rz>berth[2]&&z-rz<berth[3];
}
export function berthSilt(x,y,z,sea){
 const near=ease((x-38.25)/(berth[0]-38.25))*ease((82.12-x)/(82.12-berth[1]))*
   ease((z-26.5)/(berth[2]-26.5));
 return y-near*Math.max(0,y-sea+.255);
}
export function portWalkHeight(x){
 return .072-.372*Math.min(1,Math.max(0,(x-portRampStart)/(portRampEnd-portRampStart)));
}
const X=[-9.1,-5.29,portRampStart,portRampEnd,36.82], Z=[25.48,26.97,37.6,41.02];
const ease=v=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
export function portGrade(x,y,z){
 const blend=ease((x-X[0])/(X[1]-X[0]))*ease((X[4]-x)/(X[4]-X[3]))
   *ease((z-Z[0])/(Z[1]-Z[0]))*ease((Z[3]-z)/(Z[3]-Z[2]));
 const ceiling=portWalkHeight(x)-.173;
 return y-Math.max(0,y-ceiling)*blend;
}
export function portCuts(poly,slice,emit){
 const lx=Math.min(...poly.map(p=>p[0])),hx=Math.max(...poly.map(p=>p[0]));
 const lz=Math.min(...poly.map(p=>p[2])),hz=Math.max(...poly.map(p=>p[2]));
 if(hx<=X[0]||lx>=X[4]||hz<=Z[0]||lz>=Z[3]){emit(poly);return;}
 // Split intersecting triangles at the full-width grade so no big original
 // face can interpolate above the paved surface between existing vertices.
 let parts=[poly];
 for(const [axis,edges] of [[0,X],[2,Z]])for(const n of edges){
   parts=parts.flatMap(p=>{
     if(!p.some(q=>q[axis]<n)||!p.some(q=>q[axis]>n))return [p];
     return [slice(p,axis,n,-1),slice(p,axis,n,1)].filter(q=>q.length>=3);
   });
 }
 for(const p of parts)emit(p.map(([x,y,z])=>[x,portGrade(x,y,z),z]));
}
