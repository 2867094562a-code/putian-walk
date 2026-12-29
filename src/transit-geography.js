import {mulanRoad} from './mulan-site.js';
import {kit,label} from './kit.js';
import {makeRoadEnds} from './transit-road-ends.js';
import {beachGate} from './scenes/meizhou-shore.js';
import {portGates,portZ,portEnd,pavingNorth,pavingSouth,portRampStart,portRampEnd,portWalkHeight} from './mazu-port-geometry.js';

import {jiuliRoadExtent,jiuliRoadOffset,jiuliRoadMotion,drawJiuliRoad} from './jiuli-road.js';

const half=Math.PI/2;
const geometry={
 // Keep both buses out of the marked sightline/crossing of the old tower.
 xinghua:{name:'文献路',look:'古谯门',origin:[0,.007,40.332],yaw:half,out:11.7,in:-12.25,surface:'existing',
   curb:.059,entry:[0,48.66],curbRoute:[0,43.24]},
 guanghua:{name:'南山路',look:'广化寺',origin:[0,-.129,40.75],yaw:-half,out:-8.5,in:7.5,surface:'stone',
   entry:[-4.3,26.8],curbRoute:[-1.4,37.47],connector:{range:[-7.2,7.2,28.98,36.12],ground:0},
   street:[-27,27],terrain:[-30,30,33.4,50.9]},
 jiulihu:{name:'峡谷入口路',look:'九鲤湖栈道',origin:[30.2,-.129,0],yaw:0,out:14.2,in:2.45,surface:'mountain',
   entry:[4,11.6],curbRoute:[27.52,11.45],connector:{range:[13.63,27.02,9.98,12.8],ground:0},
   street:jiuliRoadExtent,terrain:[24.66,42,-8.4,29]},
 mulan:mulanRoad,
 shaolin:{name:'九莲山口路',look:'南少林山门',origin:[0,-.129,43.4],yaw:-half,in:5.85,surface:'hill',
   entry:[.35,29.3],curbRoute:[.35,40.67],connector:{range:[-6.2,6.2,31.38,38.69],ground:0},
   street:[-25,25],terrain:[-27,27,35.1,54.2]}
};
const rect=(r,x,z,pad=0)=>x>=r[0]-pad&&x<=r[1]+pad&&z>=r[2]-pad&&z<=r[3]+pad;
const centre=r=>[(r[0]+r[1])*.5,(r[2]+r[3])*.5];
function expand(a,regions){
 const old=a.bounds;const before=a.ground;
 let l=old[0],h=old[1],b=old[2],t=old[3];
 for(const {range:[x,X,z,Z]} of regions){l=Math.min(l,x-.44);h=Math.max(h,X+.44);b=Math.min(b,z-.44);t=Math.max(t,Z+.44);}
 a.bounds=[l,h,b,t];
 a.ground=(x,z)=>{
   for(const rg of regions)if(rect(rg.range,x,z))return typeof rg.ground==='function'?rg.ground(x,z):rg.ground;
   return rect(old,x,z)?before(x,z):NaN;
 };
}
export function poseAt(root,yaw,x,y,z){
 const s=Math.sin(yaw), c=Math.cos(yaw);
 return [root[0]+c*x+s*z,root[1]+y,root[2]-s*x+c*z];
}
export function toLocal(root,yaw,x,z){
 const X=x-root[0],Z=z-root[2],s=Math.sin(yaw),c=Math.cos(yaw);
 return [c*X-s*Z,s*X+c*Z];
}
function axisRect(root,yaw,x,X,z,Z){
 const a=poseAt(root,yaw,x,0,z),b=poseAt(root,yaw,X,0,Z);
 return [Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[2],b[2]),Math.max(a[2],b[2])];
}
function groundBox(box,r,y,colour,depth=.224){
 const [x,z]=centre(r);box(colour,x,y-depth/2,z,r[1]-r[0],depth,r[3]-r[2]);
}
const stone=0xb0aba0, dark=0x344b49, road=0x555e5c, curbPale=0xc3bfb1, yellow=0xddc489, iron=0x515e59;
function collider(a,x,X,z,Z,y,h){
 const b={min:[x,y,z],max:[X,y+h,Z]};(a.colliders??=[]).push(b);
 if(a.sightColliders&&a.sightColliders!==a.colliders)a.sightColliders.push(b);
 return b;
}
export function solidFootpath(a,p,q){
 const n=Math.max(1,Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/.17));
 let last=null;
 for(let i=0;i<=n;i++){
  const t=i/n,x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t,y=a.ground(x,z);
  if(!Number.isFinite(y)||last!==null&&Math.abs(last-y)>.46)return false;
  for(const {min,max} of a.colliders??[]){
   if(y+.075>=max[1]||y+1.73<=min[1])continue;
   const dx=Math.max(0,min[0]-x,x-max[0]),dz=Math.max(0,min[2]-z,z-max[2]);
   if(Math.hypot(dx,dz)<.272)return false;
  }
  last=y;
 }
 return true;
}
function tree(k,x,y,z,s,p=0){
 k.r(0x6b5840,x,y+.88*s,z,.171*s,1.76*s,.171*s);
 const cols=p?[0x576d48,0x688254,0x72825d]:[0x4b674b,0x587651,0x688457];
 for(let i=0;i<5;i++){
  const a=i*2.39+s*.71;
  k.tree(cols[i%3],x+.52*s*Math.sin(a),y+(1.85+.205*i)*s,z+.52*s*Math.cos(a),(1.19+.025*i)*s,(1.46-.062*i)*s,1.18*s,0,a);
 }
}
function roadStreet(T,a,cfg){
 const g=new T.Group();g.name='场外步道 · '+cfg.name;a.group.add(g);
 const street=new T.Group();street.name='连通街道 · '+cfg.name;street.position.fromArray(cfg.origin);street.rotation.y=cfg.yaw;g.add(street);
 const k=kit(street),w=kit(g);
 if(cfg.surface==='existing')return {g,street,k,w};
 const [z,Z]=cfg.street,len=Z-z,mid=(z+Z)*.5;
 const mountain=cfg.surface==='mountain';
 const zones=mountain?[cfg.connector]:[
  {range:axisRect(cfg.origin,cfg.yaw,-5.22,-1.71,z,Z),ground:0},
  {range:axisRect(cfg.origin,cfg.yaw,-1.71,5.74,z,Z),ground:-.129},
  {range:axisRect(cfg.origin,cfg.yaw,5.74,7.15,z,Z),ground:0},
  cfg.connector
 ];
 expand(a,zones);
 const roadEnds=makeRoadEnds(T,street,cfg.surface,cfg.street);
 if(roadEnds){
  const before=a.ground;
  const [lo,hi]=roadEnds.layout;
  const r=axisRect(cfg.origin,cfg.yaw,-5.25,16,lo.start-lo.length,hi.start+hi.length);
  a.bounds=[Math.min(a.bounds[0],r[0]-.35),Math.max(a.bounds[1],r[1]+.35),Math.min(a.bounds[2],r[2]-.35),Math.max(a.bounds[3],r[3]+.35)];
  a.ground=(x,z)=>{
   const [X,Z]=toLocal(cfg.origin,cfg.yaw,x,z);
   return roadEnds.contains(X,Z)?roadEnds.height(X,Z):before(x,z);
  };
 }
 groundBox(w.b,cfg.terrain,-.323,cfg.surface==='river'?0x7c865f:cfg.surface==='mountain'?0x69785a:0x78836b,.91);
 if(mountain){
  drawJiuliRoad(T,street,k);
  const original=a.ground, [x,X,lo,hi]=a.bounds;
  a.bounds=[x,Math.max(X,65),Math.min(lo,z),Math.max(hi,Z)];
  a.ground=(x,z0)=>{
   if(z0>=z&&z0<=Z){
    const u=x-cfg.origin[0]-jiuliRoadOffset(z0);
    if(u>=-5.222&&u< -1.71||u>5.742&&u<=7.151)return 0;
    if(u>=-1.71&&u<=5.742)return -.129;
   }
   return original(x,z0);
  };
 }else{
 // Single uninterrupted carriageway and both elevations are shared by physics and rendering.
 k.b(road,2.026,-.113,mid,7.451,.226,len);
 k.b(stone,-3.46,.058,mid,3.512,.142,len+.005);
 k.b(0xa8a497,6.446,.04,mid,1.411,.178,len);
 k.b(curbPale,-1.724,.068,mid,.199,.128,len);
 k.b(curbPale,5.72,.068,mid,.155,.128,len);
 k.b(iron,-1.578,.002,mid,.143,.012,len);
 for(let t=z+.66;t<Z;t+=1.26){
  k.b(0xa29f93,-3.505,.133,t,3.401,.007,.03);
  k.b(t%4>.8?0xb8b1a3:0xbdb7aa,-1.713,.141,t,.186,.016,1.247);
  k.b(0xa29f93,6.444,.129,t,1.352,.007,.028);
 }
 for(let t=z+1.7;t<Z-1.1;t+=4.8)k.b(yellow,1.989,.012,t,.08,.017,2.11);
 for(const x of [-1.444,5.55])k.b(0xe0dfce,x,.009,mid,.053,.014,len-.4);
 for(let t=z+2.8;t<Z-1.2;t+=11.4){
  k.b(0x343f3c,-1.467,.015,t,.232,.012,.42);
  for(let j=0;j<8;j++)k.b(0x69716b,-1.474,.023,t-.151+j*.044,.179,.013,.014);
 }
 }
 const [bx,X,bz,BZ]=cfg.connector.range,cx=(bx+X)*.5,cz=(bz+BZ)*.5;
 // Flush plaza or boardwalk joins the actual existing ground edge.
 // Mulan owns the visible stone paving in its scene, ending at the curb.
 // The wider connector rectangle here is only used by the walking solver.
 // The Jiuli connector's wood planks already supply its visible top.
 // The Shaolin stone courtyard owns the apron through z=32.4.
 const courtyardEdge=cfg.surface==='hill'?32.4:bz;
 const finishedEnd=cfg.surface==='hill'?cfg.origin[2]-5.216:BZ;
 if(cfg.surface==='hill'){
  groundBox(w.b,[bx,X,bz,courtyardEdge],-.022,0xbab5a4,.31);
  groundBox(w.b,[bx,X,courtyardEdge,finishedEnd],0,0xbab5a4,.31);
 }else if(cfg.surface!=='river'){
  groundBox(w.b,cfg.connector.range,cfg.surface==='mountain'?-.022:0,cfg.surface==='mountain'?0x876d54:0xbab5a4,.31);
 }
 const longX=X-bx>BZ-bz,len2=longX?X-bx:BZ-bz;
 if(cfg.surface==='mountain'){
  for(let i=0,n=Math.ceil(len2/.262);i<n;i++){
   const x=bx+(i+.5)*len2/n;
   w.b(i%11===0?0x85694f:i%3===0?0x9a7e5f:0x9a8169,x,.008,cz,len2/n-.012,.016,BZ-bz-.014);
   if(i%4===0)for(const s of [-1,1])w.r(0x5f5645,x,.025,cz+s*(BZ-bz)/2.25,.033,.012,.033);
  }
  for(const z0 of [bz+.09,BZ-.09]){
   // Stop the side rails before the transverse passenger sidewalk, leaving
   // an actual turning bay for riders emerging from the rear door.
   const railingEnd=X-.58;
   for(let x=bx+.29;x<railingEnd-.22;x+=1.65)w.b(0x705443,x,.56,z0,.133,1.1,.137);
   w.b(0x705443,railingEnd-.04,.56,z0,.133,1.1,.137);
   for(const y of [.367,1.061])w.b(0x795f49,(bx+railingEnd)*.5,y,z0,railingEnd-bx,.085,.121);
   collider(a,bx,railingEnd,z0-.058,z0+.058,0,1.09);
  }
 }else if(cfg.surface!=='river'){
  for(let u=0;u<len2;u+=1.17){
   if(longX)w.b(0xa5a292,bx+u,.003,(courtyardEdge+finishedEnd)/2,.022,.009,finishedEnd-courtyardEdge-.033);
   else w.b(0xa5a292,cx,.003,bz+u,X-bx-.033,.009,.022);
  }
 }
 // Landscaping stays across the roadway or to the sides, never in the approach lane.
 if(mountain){
  for(let i=0,t=z+1;t<Z-1;t+=3.65,i++){
   const d=jiuliRoadOffset(t),x=d+10.15+1.28*Math.sin(i*1.24);
   k.tree(i%3?0x637a59:0x66715a,x,-.18,t,3.0,.99+.73*(i%3),3.17,0,.665*i);
   if(i%2===0)tree(k,x+1.50,-.21,t,1.64);
   if(t< -8||t>30){
    const west=d-11.15-1.25*Math.cos(i*1.04);
    k.tree(0x667d61,west,-.246,t,4.22,1.53+.84*(i%4),3.35,0,.562*i);
    if(i%3===0)tree(k,west-.93,-.22,t,1.31);
   }
  }
  // Segmented rail collision follows the bend rather than a giant rectilinear box.
  for(let u=z;u<Z;u+=.64){
   const n=Math.min(u+.64,Z),r=cfg.origin[0]+7.029;
   const a1=r+jiuliRoadOffset(u),a2=r+jiuliRoadOffset(n);
   collider(a,Math.min(a1,a2)-.057,Math.max(a1,a2)+.057,u,n,0,.77);
  }
  return {g,street,k,w};
 }
 const side=cfg.surface==='river'?1:0;
 for(let i=0,t=z-1.84;t<Z+2.6;t+=4.11,i++){
  const x=9.05+1.19*Math.sin(i*1.2),u=t+.46*Math.cos(i*1.6);
  if(cfg.surface==='mountain'||cfg.surface==='hill'){
   k.tree(i%3?0x627459:0x6a735e,x+.41,-.164,u,2.9,.91+.72*(i%3),3.13,0,.628*i);
   if(i%2===0)tree(k,x+1.522,-.207,u,1.64,0);
  }else tree(k,x,-.219,u,1.25+.15*Math.sin(i),side);
 }
 // The generic road-end silhouette overlaps the open, downhill river shore.
 // Keep the inland tree row and curb; don't plant the six dummy mounds in water.
 for(const f of side?[1]:[-1,1])for(let j=0;j<6;j++){
  const z0=(f<0?z:Z)+f*(1.47+j*1.38),x=roadEnds?12.9+j*.19:4.75+f*j*.30;
  k.tree(f<0?0x708164:0x708171,x,-.35,z0,4.16,1.06+.37*j,2.45,0,.72*j);
 }
 // Guard rails along the outside edge, not between player and vehicle.
 const railX=7.03;
 for(let t=z+.11;t<Z;t+=2.0){k.b(0x62706a,railX,.371,t,.073,.73,.073);k.b(0xd0c8aa,railX,.735,t,.114,.063,.115);}
 k.b(0x6c7b73,railX,.663,mid,.073,.088,len-.06);
 k.b(0x738279,railX,.353,mid,.073,.076,len-.06);
 const fence=axisRect(cfg.origin,cfg.yaw,railX-.058,railX+.058,z,Z);
 collider(a,fence[0],fence[1],fence[2],fence[3],0,.78);
 return {g,street,k,w,roadEnds};
}

const lampShade=0xeadcc2;
function shelter(T,a,layer,root,yaw,x,z,mood,marker){
 // Open-sided panel, support and sash face away from passenger approach.
 const K=layer.k;
 const A=K.r;
 const p=poseAt(root,yaw,x,.129,z);
 for(const t of [-.91,.91]){
   A(dark,x,.129+1.235,z+t,.103,2.47,.103);
   K.b(0x898477,x,.151,z+t,.26,.042,.25);
 }
 K.b(mood==='existing'?0x83705e:0x536860,x+.179,2.648,z,1.25,.135,2.296);
 K.b(0xcbbf9e,x+.171,2.559,z,1.226,.062,2.23);
 K.b(0x9bc0a6,x-.044,1.47,z,.036,.921,1.659);
 if(marker){
   label(layer.street,marker,x+.717,1.858,z,1.437,.359,half,'#fff1d0','#284b43');
   label(layer.street,marker,x-.071,1.841,z,1.411,.338,-half,'#fff1d0','#294b43');
 }
 const guard=axisRect(root,yaw,x-.086,x+.082,z-1.029,z+1.025);
 collider(a,guard[0],guard[1],guard[2],guard[3],p[1],2.26);
}
function flag(T,a,layer,root,yaw,cfg,z,line,where){
 const K=layer.k,x=-3.8,base=cfg.surface==='existing'?(a.ground(...((()=>{const p=poseAt(root,yaw,x,0,z);return [p[0],p[2]]})()))-root[1]):.129;
 K.r(dark,x,base+1.20,z,.091,2.4,.091);K.b(0x90968a,x,base+.048,z,.268,.096,.31);
 K.b(dark,x,base+1.937,z,.112,.569,.817);K.b(0xf1e8d1,x,base+1.473,z,.094,.258,.748);
 label(layer.street,line+' 路',x-.063,base+1.937,z,.755,.496,-half,'#fff1d0','#294e43');
 label(layer.street,line+' 路',x+.063,base+1.937,z,.755,.496,half,'#fff1d0','#294e43');
 label(layer.street,where,x-.05,base+1.473,z,.691,.204,-half,'#23443a','#eee5d3');
 label(layer.street,where,x+.05,base+1.473,z,.691,.204,half,'#23443a','#eee5d3');
 const r=axisRect(root,yaw,x-.146,x+.146,z-.17,z+.17);
 collider(a,r[0],r[1],r[2],r[3],base+root[1],2.39);
}
export function buildApproach(T,a,id,outgoing,incoming){
 if(id==='mazu')return buildMazuApproach(T,a);
 const cfg=geometry[id];if(!cfg)return null;
 const layer=roadStreet(T,a,cfg);
 const end=(z,out)=>{const root=poseAt(cfg.origin,cfg.yaw,0,0,z);
   return {root,yaw:cfg.yaw,...(id==='jiulihu'?{motion:jiuliRoadMotion(root,out)}:null)};};

 const data={g:layer.g,name:cfg.name,roadEnds:layer.roadEnds?.layout,roadRange:id==='jiulihu'?null:cfg.street,entry:cfg.entry,crossing:cfg.curbRoute,approach:[...(cfg.detour??[]),cfg.curbRoute],
   outgoing:outgoing?end(cfg.out,true):null,incoming:incoming?end(cfg.in,false):null};
 if(outgoing){
   // Shelter and sign report the stop, but the interaction is anchored at the actual bus door.
   flag(T,a,layer,cfg.origin,cfg.yaw,cfg,cfg.out-1.0,outgoing.line,cfg.name);
   if(cfg.surface!=='existing')shelter(T,a,layer,cfg.origin,cfg.yaw,-4.83,cfg.out+.25,cfg.surface,cfg.name);
 }
 if(incoming)flag(T,a,layer,cfg.origin,cfg.yaw,cfg,cfg.in+1.67,incoming.line,'景区入口');
 if(cfg.surface!=='existing'){
   const p=poseAt(cfg.origin,cfg.yaw,-4.05,0,(cfg.out??cfg.in)-6.2);
   layer.w.r(iron,p[0],1.74,p[2],.082,3.48,.082);
   layer.w.b(lampShade,p[0],3.49,p[2],.461,.169,.249);
 }
 layer.k.bake();layer.w.bake();
 return data;
}
function buildMazuApproach(T,a){
 const g=new T.Group();g.name='步行到湄洲码头 · 南庭海堤';a.group.add(g);
 const k=kit(g),sea=-1.65,y=-.30,z=portZ,finishX=portEnd;
 const deckNorth=z-2.2125,deckSouth=z+2.2125,main=[-4.40,portRampStart,pavingNorth,pavingSouth];
 const landing=portGates.map(([l,h])=>[l+.17,h-.17,26.34,pavingNorth+.045]);
 const grade=(_x,z)=>.072*Math.min(1,Math.max(0,(z-26.86)/(pavingNorth-26.87)));
 const ranges=[
   {range:main,ground:.072},
   ...landing.map(range=>({range,ground:grade})),
   {range:[portRampStart-.003,finishX,deckNorth,deckSouth],ground:portWalkHeight},
 ];
 expand(a,ranges);
 const coarseStone=[0xb5afa1,0xc1baaa,0xbcb7a9,0xb0a99a,0xbdb6a7,0xada99c,0xc6bfb0];
 // One continuous granite promenade. The terrain is cut from underneath the
 // whole visible width, not just the test ray or the collision centreline.
 groundBox(k.b,main,.044,0x918a7e,.52);
 // Continue the stone substructure down to the water on both sides of the
 // ramp. Stop the rail at the first timber post, leaving the deck open.
 const shoreX=portRampStart-.109;
 k.b(0x887f73,portRampStart-4.75,-1.056,z-2,9.48,2.114,8.395);
 for(let i=0;i<6;i++){
  const z0=pavingNorth+i*1.37;
  for(let j=0;j<4;j++)k.b(coarseStone[(2*j+i)%6],portRampStart-.096,-.245-.489*j,z0+.682,.21,.479,1.362);
 }
 for(let j=0;j<4;j++){
  const Z=pavingNorth+.092+j*1.255;
  k.b(0x8d897a,shoreX,.528,Z,.171,.856,.175);
  k.b(0xc3b89f,shoreX,.957,Z,.212,.091,.214);
 }
 const len=deckNorth-pavingNorth;
 for(const H of [.124,.383,.838])k.b(0xafa98e,shoreX,H,pavingNorth+len*.5,.121,.111,len);
 collider(a,shoreX-.101,shoreX+.101,pavingNorth,deckNorth,.071,.986);
 function paving(range,sample,extend=false){
  const [l,h,b,t]=range,L=h-l,D=t-b,n=Math.ceil(L/1.14),m=Math.ceil(D/.91),w=L/n,d=D/m;
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const x=l+(i+.5)*w,z=b+(j+.5)*d,Y=sample(x,z);
   const slope=extend?-(sample(x,z+.009)-sample(x,z-.009))/.018:0;
   k.b(coarseStone[(i*3+j*5+(i*j)%4)%coarseStone.length],x,Y-.031,z,w-.012,.066,d-.012,slope);
  }
 }
 paving(main,()=>.072);
 // The old south-court lip ends at 27.0; let the new surface take over a
 // few mm above the lip, avoiding any visible double layer at the junction.
 for(const RG of landing){
   const x=(RG[0]+RG[1])*.5,w=RG[1]-RG[0],n=RG[2],t=RG[3];
   groundBox(k.b,[RG[0],RG[1],26.86,t],-.027,0x98907d,.44);
   paving([RG[0],RG[1],26.865,t-.045],(x,z)=>grade(x,z)+.015,true);
   for(const s of [-1,1])k.b(0xc8bcaa,x+s*(w/2-.062),.063,(26.96+t)/2,.117,.156,t-26.94);
 }
 // A solid seawall carries the landward walk, with protective guard rail
 // only on the water edge, never across the two doorways or the dock.
 for(let i=0,n=30;i<n;i++){
   const w=(main[1]-main[0])/n,x=main[0]+(i+.5)*w;
   k.b(i%3===0?0x7b817a:0x8a8990,x,-.52,pavingSouth-.041,w-.013,1.03,.244);
 }
 const edge=pavingSouth-.117,bx=main[0],ex=portRampStart-.082;
 for(const [l,h] of [[bx,beachGate[0]],[beachGate[1],ex]]){
  k.b(0xc5bdaa,(l+h)*.5,.109,edge,h-l,.161,.222);
  for(let x=l+.1;x<h-.16;x+=1.78){
   k.b(0x9f9c8b,x,.523,edge,.176,.846,.181);
   k.b(0xbfb7a1,x,.958,edge,.207,.089,.224);
 }
  for(const y of [.383,.838])k.b(0xaaa798,(l+h)*.5,y,edge,h-l,.088,.086);
  collider(a,l,h,edge-.085,edge+.085,.072,.93);
 }
 // Each longitudinal plank has the same smooth height as the avatar's
 // walk. Two rails continue over the slope, leaving the gangway open.
 for(const [from,to] of [[portRampStart,portRampEnd],[portRampEnd,finishX]]) {
  const n=Math.ceil((to-from)/.44),w=(to-from)/n;
  const slope=-Math.atan2(portWalkHeight(from)-portWalkHeight(to),to-from),sw=Math.cos(slope);
  for(let i=0;i<n;i++){
    const x=from+(i+.5)*w,Y=portWalkHeight(x);
    k.b(i%7===0?0xa08c71:i%3===0?0x9c8b75:0x887964,x,Y-.078*sw,z,w/sw-.006,.155,deckSouth-deckNorth,0,0,slope);
    for(const t of [-1,1])if(i%3===0)k.r(0x6a6a60,x,Y+.008,z+t*2.06,.031,.01,.031);
  }
  for(const side of [-1,1]){
    const sideZ=z+side*2.176,X=(from+to)/2,Y=portWalkHeight(X);
    for(const h of [.41,.943])k.b(0x939486,X,Y+h,sideZ,(to-from)/sw,.087,.089,0,0,slope);
    collider(a,from,to,sideZ-.058,sideZ+.058,Math.min(portWalkHeight(from),portWalkHeight(to)),1.10+Math.abs(portWalkHeight(from)-portWalkHeight(to)));
  }
 }
 for(const u of [-1,1]){
  const Z=z+u*2.176;
  for(let x=portRampStart+.095;x<finishX-.28;x+=1.51){
    const Y=portWalkHeight(x);k.b(0x7a7364,x,(Y+sea-.99)/2,Z-.086*u,.191,Y-sea+.99,.27);
    k.b(0x878978,x,Y+.486,Z,.130,1.02,.131);k.b(0xc1b99e,x,Y+1.002,Z,.17,.054,.17);
  }
 }
 for(const s of [-1,1]){
  const Z=z+s*1.56;
  k.r(0x777a78,45.37,y+.218,Z,.241,.436,.241);
  k.r(0xd7b971,45.37,y+.448,Z,.32,.083,.32);
 }
 function guide(x,z,text,northAngle,w=1.68,back=text){
   const Y=Number.isFinite(a.ground(x,z))?a.ground(x,z):.04;
   k.r(0x495954,x,Y+1.20,z,.075,2.4,.075);
   k.b(0x827c6b,x,Y+.065,z,.202,.126,.202);
   const sx=Math.sin(northAngle),sz=Math.cos(northAngle);
   k.b(0x4e5f58,x,Y+1.918,z,w+.08,.496,.072,0,northAngle);
   label(g,text,x+.043*sx,Y+1.918,z+.043*sz,w,.427,northAngle,'#fff1d0','#294e48');
   label(g,back,x-.043*sx,Y+1.918,z-.043*sz,w,.427,northAngle+Math.PI,'#fff1d0','#294e48');
   collider(a,x-.102,x+.102,z-.102,z+.102,Y,2.36);
 }
 // One sign at the junction and one at the berth. Preserve clean views
 // from both actual gates and from the bridge entrance toward the ferry.
 guide(5.32,37.1,'← 全岛导览',Math.PI,1.81,'← 祖庙');
 guide(42.22,36.91,'忠湄轮渡',-half,1.42,'祖庙方向');
 k.bake();
 return {g,name:'湄洲岛码头',entry:[0,24.1],crossing:[0,32.72],
   approach:[[0,28.3],[0,32.72],[14.67,32.72],[24.72,33.14],[28.90,35.16],[34.64,35.16]],
   sideApproach:[[11.4,23.4],[14.67,25.96],[14.67,28.65],[14.67,32.72]],
   incoming:null,outgoing:{kind:'ferry',root:[59.99,sea,z],yaw:half}};
}
