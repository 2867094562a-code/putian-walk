import * as T from 'three';

// Index only the upper triangles. Sampling the rendered faces (including at
// the corners of an individual foundation) prevents roofs hovering over hills.
export function surveySurface(points,indices){
 const grid=new Map(),key=(x,z)=>x*256+z;
 for(let i=0;i<indices.length;i+=3){
  const [x,h,z]=points[indices[i]],[a,b,c]=points[indices[i+1]],[u,v,w]=points[indices[i+2]];
  const dx=a-x,dz=c-z,ex=u-x,ez=w-z,det=dx*ez-dz*ex;
  if(Math.abs(det)<1e-8)continue;
  const tri={x,h,z,dx,dz,ex,ez,inv:1/det,dy:b-h,ey:v-h};
  for(let j=Math.floor(Math.min(x,a,u));j<=Math.floor(Math.max(x,a,u));j++)
   for(let k=Math.floor(Math.min(z,c,w));k<=Math.floor(Math.max(z,c,w));k++){
    const id=key(j,k);if(!grid.has(id))grid.set(id,[]);
    grid.get(id).push(tri);
   }
 }
 return (x,z)=>{
  const bin=grid.get(key(Math.floor(x),Math.floor(z)));
  if(bin)for(const t of bin){
   const u=((x-t.x)*t.ez-(z-t.z)*t.ex)*t.inv;
   const v=((z-t.z)*t.dx-(x-t.x)*t.dz)*t.inv;
   if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return t.h+t.dy*u+t.ey*v;
  }
  return NaN;
 };
}

// Illustrated lanes between settlement areas; these are not street data.
const lanes=[
 [[20.86,-36],[18.9,-34.5],[18.3,-32],[16.05,-30.13],[12.7,-29],[9.12,-27.91],[7.16,-25.07],[4.7,-22.3],[1.47,-17.1],[-.46,-12.8],[-1.25,-8.21],[.54,-5.15],[2.33,-2.93],[3.12,.7],[2.17,3.21],[-.43,6.79],[-1.1,9.8],[-2.49,14.11],[-4.32,17.64],[-7.3,20.27],[-8.25,23.05],[-7.29,26.4],[-5.63,29.2],[-4.35,32.67],[-4.81,36.91],[-5.8,39.9]],
 [[8.19,-26.8],[4.93,-28.2],[1.55,-27.94],[-1,-26.28],[-1.85,-22.02],[-5.99,-18],[-8.54,-15],[-8.1,-11.5],[-6.61,-9.24],[-1.25,-8.21]],
 [[7.95,-18.89],[5.17,-19.5],[1.47,-17.1],[-1.22,-16.38],[-4.58,-14.21],[-8.54,-15]],
 [[5.17,-19.5],[5.99,-15.17],[4.62,-11.8],[4.81,-8.97],[6.61,-4.73],[7.41,-2.8],[6.43,-.26],[3.12,.7]],
 [[-8.25,23.05],[-10.44,24.7],[-11.92,27.46],[-9.3,28.7],[-5.63,29.2]],
 [[-7.29,26.4],[-4.41,23.17],[-2.6,22.75],[.79,23.53],[3.48,22.27]]
];
export function islandLanes(group,height){
 const pos=[],color=[],tint=new T.Color(),used=new Set();
 const id=(x,z)=>Math.round(x*3)*512+Math.round(z*3);
 lanes.forEach((controls,i)=>{
  const spline=new T.CatmullRomCurve3(controls.map(([x,z])=>new T.Vector3(x,0,z)));
  const steps=Math.ceil(spline.getLength()/.153);
  let last;
  tint.setHex(i?0xe7c998:0xffdfa6);
  for(let k=0;k<=steps;k++){
    const t=k/steps,{x,z}=spline.getPoint(t),d=spline.getTangent(t);
    const half=i?.072:.12;
    const row=[-1,1].map(s=>{
      const a=x+s*d.z*half,b=z-s*d.x*half,y=height(a,b);
      return [a,y+.029,b];
    });
    if(!row.every(p=>p[1]>.073)){last=null;continue}
    used.add(id(x,z));
    if(last)for(const p of [last[0],last[1],row[0],last[1],row[1],row[0]]){
      pos.push(...p);color.push(tint.r,tint.g,tint.b);
    }
    last=row;
  }
 });
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(color,3));
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const mesh=new T.Mesh(geometry,mat);mesh.name='穿过村落的街巷示意';group.add(mesh);
 return (x,z)=>used.has(id(x,z));
}

// Small groups of two or three homes share a heading and a palette.
// An integer occupancy map keeps neighbouring clusters apart.
export function villageLots(kit,height,lane,sparse){
 const {b,tree}=kit,used=new Set();
 let state=18793;
 const rng=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 const roofs=[0xa95832,0xb8643f,0xa45531,0xac7153,0x7a7970,0x6c7370,0x8c8171];
 function put(x,z){
  const block=.49+.48*Math.cos(.6*x+.14*z)*Math.sin(.53*z-.32*x);
  if(rng()>(.32+.65*block)*(sparse?.92:1)){
   if(!sparse&&rng()<.21&&!lane(x,z))tree(0x718f47,x,height(x,z)+.083,z,.49,.48,.52);
   return;
  }
  const heading=.48*Math.cos(.2*x+.16*z)+.39*Math.sin(.27*z)+.31;
  const c=Math.cos(heading),s=Math.sin(heading);
  const X=x+.63*(rng()-.5),Z=z+.63*(rng()-.5);
  const ct=sparse?1+Number(rng()<.52):1+Math.floor(3*rng());
  for(let j=0;j<ct;j++){
   const u=X+(j===1?c:j===2?s:0)*.56,v=Z+(j===1?-s:j===2?c:0)*.56;
   const base=height(u,v),id=Math.round(u*2.26)*512+Math.round(v*2.26);
   if(!Number.isFinite(base)||base<.16||lane(u,v)||used.has(id))continue;
   const w=.284+rng()*.19,d=w*(.63+rng()*.27),H=.142+rng()**2*.32;
   const mid=base+H,colour=roofs[Math.floor(rng()*roofs.length)];
   const left=height(u-.48*w*c,v+.48*w*s),right=height(u+.48*w*c,v-.48*w*s);
   if(!Number.isFinite(left+right)||Math.abs(left-right)>.56)continue;
   used.add(id);
   const bottom=Math.min(base,left,right)-.12;
   b(j%2?0xdaad80:0xf5dfbe,u,(bottom+mid)/2,v,w,mid-bottom,d,0,heading);
   b(colour,u,mid+.036,v,w*1.08,.072,d*1.13,0,heading);
   if(!sparse&&w>.384)b(colour,u,mid+.093,v,w*.95,.052,d*.43,0,heading);
  }
 }
 return put;
}

export function slopeHalls(kit,height,temple){
 const {b,cone,tree}=kit,yaw=-.69,c=Math.cos(yaw),s=Math.sin(yaw);
 // Each terrace meets the hillside at the back, and retains the slope
 // along its downhill side. A separate platform supports the summit statue.
 for(let j=-2;j<=2;j++){
  const x=temple.x+j*.58,z=temple.z-j*.71,levels=[height(x,z)];
  for(const u of [-.94,.94])for(const v of [-.46,.46])
    levels.push(height(x+u*c+v*s,z-u*s+v*c));
  const y=Math.max(...levels)+.07,foot=Math.min(...levels)-.22;
  b(0xc09b75,x,(foot+y)/2,z,1.93,y-foot,.965,0,yaw);
  b(0xead7ad,x,y+.046,z,2.01,.11,1,0,yaw);
  b(0x9d3725,x,y+.267,z,1.74,.356,.68,0,yaw);
  for(const t of [-1,1]){
   b(0xb63f27,x+s*.221*t,y+.545,z+c*.221*t,2.18,.146,.637,t*.27,yaw);
   b(0xec9e35,x+c*t*.96,y+.671,z-s*t*.96,.396,.079,.12,0,yaw,.41*t);
  }
  b(0xeeac3d,x,y+.622,z,2.04,.12,.17,0,yaw);
 }
 const y=height(22.37,-32.36);
 b(0xe0d6bb,22.37,y-.087,-32.36,.77,1.41,.77);
 cone(0xffeed2,22.37,y+1.159,-32.36,.64,1.24,.585);
 tree(0xffe4b5,22.37,y+1.842,-32.36,.39,.461,.367);
}
