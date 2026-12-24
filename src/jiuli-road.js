// Design axis shared by the visible road, player footing and the bus.
export const jiuliRoadExtent=[-82,108];
const clip=v=>Math.max(0,Math.min(1,v));
const smooth=v=>{v=clip(v);return v*v*(3-2*v);};
export const jiuliRoadOffset=z=>17*smooth((-z-5.4)/36)+25*smooth((z-20.8)/47)-5*smooth((z-82)/27);
export const jiuliRoadYaw=z=>Math.atan2(jiuliRoadOffset(z+.01)-jiuliRoadOffset(z-.01),.02);
const near=30.2;
export const jiuliRoadX=z=>near+jiuliRoadOffset(z);
// Match the visible travel bands and pavilion/stair surfacing. Keep this
// pure so the scene and route-audio regression share identical boundaries.
export function jiuliFootSurface(x,z){
 const roadX=jiuliRoadX(z);
 if(z>=jiuliRoadExtent[0]&&z<=jiuliRoadExtent[1]&&
   x>=roadX-5.28&&x<=roadX+7.15){
  if(z>=9.98&&z<=12.8&&x<27.02)return 'wood';
  return 'stone';
 }
 if(z<8||z>=22||(z>=13.2&&z<=19.36&&x>-6.57&&x<.57))return 'stone';
 return 'wood';
}
// Geology/foliage may frame, but never protrude into the visible road.
export function jiuliRoadRock(x,z,radius,side='east'){
 let low=Infinity,high=-Infinity;
 for(let q=z-radius;q<=z+radius+1;q+=1){
  low=Math.min(low,jiuliRoadX(q));high=Math.max(high,jiuliRoadX(q));
 }
 return side==='west'?Math.min(x,low-7.2-radius):Math.max(x,high+8.9+radius);
}
export function jiuliRoadMotion(root,out){
 const distance=out?19.65:19.1,seconds=out?4.6:4.2;
 return {distance,seconds,pose(d){
  const z=root[2]+d,yaw=jiuliRoadYaw(z);
  return [[root[0]+jiuliRoadOffset(z),root[1],z],yaw];
 }};
}
function ribbon(T,root,name,x,X,y,z,Z,color){
 const pos=[],indices=[],normal=[];
 const n=Math.ceil((Z-z)/.62);
 for(let i=0;i<=n;i++){
  const u=z+(Z-z)*i/n,d=jiuliRoadOffset(u);
  pos.push(x+d,y,u,X+d,y,u);normal.push(0,1,0,0,1,0);
  if(i<n){const k=i*2;indices.push(k,k+2,k+1,k+1,k+2,k+3);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(normal,3));g.setIndex(indices);
 const m=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.93}));
 m.receiveShadow=true;m.name=name;root.add(m);
}
export function drawJiuliRoad(T,g,k){
 const [z,Z]=jiuliRoadExtent;
 const strips=(label,x,X,y,color)=>ribbon(T,g,label,x,X,y,z,Z,color);
 strips('峡谷入口路 · 连续双向车道',-1.72,5.744,.002,0x555e5c);
 strips('峡谷入口路 · 等车石道',-5.22,-1.71,.129,0xb0aba0);
 strips('峡谷入口路 · 护栏外肩',5.74,7.15,.129,0xa8a497);
 strips('峡谷入口路 · 内缘',-1.823,-1.626,.137,0xc3bfb1);
 strips('峡谷入口路 · 外缘',5.642,5.798,.131,0xc3bfb1);
 strips('峡谷入口路 · 内白线',-1.47,-1.416,.013,0xe0dfce);
 strips('峡谷入口路 · 外白线',5.523,5.576,.013,0xe0dfce);
 // Hillside and shoulder: keep actual timber access gap at the station.
 for(const [l,r] of [[z,9.9],[12.8,Z]])
  ribbon(T,g,'峡谷入口路 · 内路基',-8.9,-5.21,-.032,l,r,0x778568);
 strips('峡谷入口路 · 外路基',7.14,10.3,-.032,0x778568);
 strips('峡谷入口路 · 路基',-8.9,10.3,-.495,0x738362);
 for(let u=z+.24;u<Z;u+=2.35){
  const d=jiuliRoadOffset(u),yaw=jiuliRoadYaw(u);
  k.b(0x65716c,7.029+d,.371,u,.083,.73,.083,0,yaw);
  k.b(0xc4c3ae,7.029+d,.739,u,.113,.059,.113,0,yaw);
  if(u+2.35<Z){
   const D=jiuliRoadOffset(u+2.35),mid=7.029+(d+D)/2;
   for(const y of [.365,.655])k.b(0x758279,mid,y,u+1.175,.085,.072,Math.hypot(D-d,2.35)+.014,0,Math.atan2(D-d,2.35));
  }
 }
 for(let u=z+2.75;u<Z-1;u+=4.8){
  const yaw=jiuliRoadYaw(u);
  k.b(0xddc489,1.986+jiuliRoadOffset(u),.013,u,.081,.009,2.11/Math.cos(yaw),0,yaw);
 }
 for(let u=z+.66;u<Z;u+=1.26){
  const d=jiuliRoadOffset(u),yaw=-Math.atan((jiuliRoadOffset(u+.1)-jiuliRoadOffset(u-.1))/.2);
  k.b(0xaaa396,-3.505+d,.133,u,3.40,.007,.028,0,yaw);
 }
}
