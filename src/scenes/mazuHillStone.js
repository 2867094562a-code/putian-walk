import {distantGrid,stoneDistance} from './mazuStoneDistance.js';
import {stoneWaves} from './mazuStoneWaves.js';
import {stoneSleeves,stoneApron} from './mazuStoneRobe.js';
import {stoneMantle} from './mazuStoneMantle.js';
import {stoneCrown} from './mazuStoneCrown.js';
import {locate,stoneFittings} from './mazuStoneFrame.js';
import {sculptHands} from './mazuStoneHands.js';
import {carvePortrait,granite,interpolate,closePortrait} from './mazuStonePortrait.js';

// Original surfaces and ornaments drawn from the frontal and overhead sweeps:
// https://www.vjshi.com/watch/29410609.html 00:30–00:55
// https://www.vjshi.com/watch/4843161.html 02:43 and the visitor account at
// https://www.ptu.edu.cn/mazuwh/info/1038/2543.htm . Local +Z faces the steps.
export function hillStone(k,low,{T,x,y,z}){
 const {rod}=stoneFittings(k);
 const tau=Math.PI*2,stone=0xd8d4c8,pale=0xe2ded2,lit=0xede9dc,shadow=0xb8b6ac;
 k.block(0,0,6.98,6.83,18);
 // Continuous sections share normals around each loop. Interpolate outlines
 // before adding carved recesses so a change in fold depth cannot break a seam.
 const verts=[],colors=[],index=[],distant=[],pigment=new T.Color();
 const bell=(x,c,r)=>Math.exp(-((x-c)**2)/(r*r));
 const clamp=a=>Math.max(0,Math.min(1,a));
 function patch(n,m,sample,c,wrap=false,closed=false){
   const start=verts.length/3,w=wrap?n:n+1;
   for(let j=0;j<=m;j++)for(let i=0;i<w;i++){
     const [u,v,d,gain=1]=sample(i/n,j/m);
     verts.push(...locate(u,v,d));
     const vein=.967+.023*Math.sin(v*5.93+u*3.51+d*1.14)+.012*Math.sin(u*33.7+v*17.47);
     pigment.setHex(c).multiplyScalar(vein*gain);colors.push(pigment.r,pigment.g,pigment.b);
     if(j<m&&i<n){
       const a=start+j*w+i,b=start+j*w+(i+1)%w;
       index.push(a,b,b+w,a,b+w,a+w);
     }
   }
   if(closed)closePortrait(index,start,n,m);
   distantGrid(distant,start,n,m,wrap,closed);
 }
 // y, half width, half depth, horizontal drift, depth drift
 function section(rows,c,n,m,carve){
   const at=(a,t)=>{
     const [h,rx,rz,u,v]=interpolate(rows,t);
     const p=[u+rx*Math.sin(a),h,v+rz*Math.cos(a),1];
     return carve?carve(p,a,t):p;
   };
   patch(n,m,(u,t)=>at(u*tau,t),c,true);
   return at;
 }
 function trail(nodes,r,tint,segments=10,end=r){
   const at=t=>interpolate(nodes,t);
   for(let i=0;i<segments;i++)rod(at(i/segments),at((i+1)/segments),r+(end-r)*i/segments,tint,low?4:6,r+(end-r)*(i+1)/segments,false);
 }
 // Keep each stone bead in the same indexed, smooth-shaded mesh as its
 // backing, with a short dark return into the socket at the back.
 function orb(x,y,z,w,h,d,c,a=9,b=6){
  const n=low?Math.min(9,Math.max(7,a)):Math.max(8,a);
  const m=low?Math.min(6,Math.max(5,b)):Math.max(6,b);
  patch(n,m,(u,t)=>{
    const lat=(t-.5)*(Math.PI-.086),r=Math.cos(lat),v=Math.sin(lat),f=Math.cos(tau*u)*r;
    return [x+w*r*Math.sin(tau*u),y+h*v,z+d*f,.855+.147*f+.067*v];
  },c,true,true);
 }
 const n=low?48:84;
 stoneWaves({patch,low,stone,pale,shadow});
 const dress=[
  [1.077,3.02,2.69,.32,.03],[1.308,2.965,2.584,.417,.04],[1.591,2.866,2.352,.482,.023],
  [1.951,2.521,2.034,.469,.017],[2.52,2.106,1.695,.353,.026],[3.38,1.791,1.433,.236,.021],
  [4.66,1.545,1.281,.145,.027],[5.78,1.362,1.157,.065,.01],[6.53,1.293,1.082,0,0],
  [6.82,1.391,1.143,0,0],[7.58,1.412,1.169,0,0],[8.62,1.591,1.192,0,0],
  [9.271,1.847,1.111,0,-.032],[9.598,1.684,1.034,0,-.048],[9.948,1.034,.828,0,-.043],
  [10.178,.625,.592,0,.053],[10.747,.532,.502,0,.089]
 ];
 const hem=section(dress,stone,n,low?24:48,([u,v,d],a)=>{
   const w=clamp((7-v)/5),t=9*a-.273*v;
   const pleat=(.031+.052*w)*(Math.sin(2*t)+.32*Math.sin(3*t))*clamp((10-v)/.6);
   const mask=1-.63*Math.max(0,Math.cos(a))**8;
   const sweep=Math.max(0,Math.sin(a))**3;
   const flounce=bell(v,1.697,.35)*.095;
   return [u+(pleat+flounce)*Math.sin(a),v+.12*sweep*w,d+(pleat*mask+flounce)*Math.cos(a),
     .978+pleat*.34-.09*bell(v,6.66,.16)-.08*bell(v,1.295,.053)-.233*bell(v,10.31,.27)];
 });
 stoneApron({hem,patch,orb,low,pale,stone,lit});
 stoneMantle({patch,section,orb,low,stone,pale,lit});
 stoneSleeves({patch,section,orb,low,stone,pale,lit});
 sculptHands({T,patch,interpolate,low,stone,pale,lit});
 // A single pleated headcloth fans out into the mantle and rests on the
 // shoulders. The narrow trims follow the full curve of the fabric.
 const veil=[
  [9.305,1.296,.838,1.637,.487],[9.599,1.103,.909,1.606,.314],[9.959,.863,.769,1.453,-.096],
  [10.405,.651,.525,1.047,-.294],[10.822,.662,.515,.924,-.425],[11.28,.696,.508,.895,-.502],
  [11.77,.652,.48,.911,-.413],[12.052,.751,.512,.962,-.421]
 ];
 section([[8.87,1.552,.796,0,-.294],[9.56,1.614,.905,0,-.33],[10.26,1.031,.784,0,-.242],
  [11.26,.868,.79,0,-.168],[11.94,.865,.822,0,-.16],[12.693,.705,.671,0,-.109]],stone,n,24,
  ([a,b,c],u)=>[a+.015*Math.sin(u*19),b,c+.013*Math.cos(u*19)]);
 for(const s of [-1,1]){
  const at=(u,t)=>{
   const [y,inside,front,outside,back]=interpolate(veil,t);
   const sin=Math.sin(u*Math.PI/2),cos=Math.cos(u*Math.PI/2);
   const billow=.026*Math.sin(u*31.4-.9*t)+.014*Math.cos(u*55.9+.3*t);
   const facing=(sin-.21)*1.3;
   return [s*(inside+(outside-inside)*sin+billow*facing),y-.041*cos*(1-t),back+(front-back)*cos+billow,1+.32*billow];
  };
  patch(low?22:42,32,(u,t)=>at(s<0?1-u:u,t),pale);
  patch(6,23,(u,t)=>{
   const [x,y,z]=at(0,t),q=s<0?u:1-u;
   // Return well into the collar, even from the far shoulder.
   const inset=.125+.312*bell(y,10.014,.489);
   return [x-s*inset*q,y-.077*q,z-(.227+inset*.36)*q,.886-.08*q];
  },stone);
  for(const u of [.013,.119]){
   const curve=Array.from({length:15},(_,j)=>at(u,j/14).slice(0,3));
   trail(curve,u>.03?.014:.029,lit,25,u>.03?.016:.025);
  }
  // Pendant and two strings of fine beads behind the temple.
  const drop=[[s*.755,11.583,.494],[s*.834,11.419,.414],[s*.882,11.24,.342],[s*.918,11.131,.219],[s*.926,11.064,.093],[s*.936,10.917,-.063]];
  trail(drop,.037,stone,17,.028);
  orb(s*.856,11.28,.332,.15,.138,.127,stone,low?11:19,low?7:12);
  blossom(s*.929,11.288,.386,.595,s*.846);
  // A short double strand, draped over the temple and pinned to the veil.
  for(let i=0;i<8;i++){
   const a=i*tau/8;
   orb(s*(.917+.051*Math.cos(a)),11.28+.112*Math.sin(a),.388-.105*Math.cos(a),.036,.039,.036,lit,low?5:7,4);
  }
  const festoon=[[.791,11.58,.493],[.872,11.507,.385],[.908,11.39,.242],[.933,11.373,.076],[.916,11.424,-.076],[.919,11.601,-.154]];
  trail(festoon.map(([x,y,z])=>[s*x,y,z]),.029,shadow,16);
  for(let j=0;j<=14;j++){
   const [x,y,z]=interpolate(festoon,j/14);
   orb(s*(x+.007),y,z,.034,.036,.037,pale,low?5:7,4);
  }
  for(let i=0;i<2;i++)for(let j=0;j<=13;j++){
   const [x,y,z]=interpolate(drop,j/13);
   orb(x+.011*s*i,y-.054*i,z-.028*i,.036,.039,.037,j%2?lit:pale,low?5:8,low?4:6);
  }
 }
 carvePortrait(patch,low,pale);
 // A carved lotus boss, radial sections from the centre bead to the
 // recessed petal tips. Its backing is set into the band or side pin.
 function blossom(x,y,z,scale,angle=0){
  const rows=[[.007,.138],[.043,.13],[.059,.103],[.062,.074],
   [.072,.074],[.092,.093],[.098,.084],[.106,.069],[.134,.091],
   [.16,.082],[.186,.061],[.198,.031],[.188,-.016],[.141,-.064],[.012,-.084]];
  const c=Math.cos(angle),s=Math.sin(angle);
  const n=scale>.75?(low?48:72):(low?32:48),m=low?14:21;
  patch(n,m,(u,t)=>{
    const a=-tau*u,[rad,h]=interpolate(rows,t),petal=.5+.5*Math.cos(8*a);
    const leaf=bell(t,.708,.177);
    const r=scale*(rad+.042*leaf*(petal-.53));
    const w=r*Math.cos(a),d=scale*(h+.042*leaf*(petal-.32));
    return [x+w*c+d*s,y+r*Math.sin(a),z+d*c-w*s,
     1-.23*bell(t,.219,.057)-.163*bell(t,.49,.075)+.093*leaf*(petal-.68)];
  },pale,true,true);
 }
 stoneCrown({patch,section,orb,blossom,low,stone,pale,lit,shadow});
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 // Compute normals only on the continuous, full-detail surface.
 const faces=new Uint32Array(index.length+distant.length);
 faces.set(index);faces.set(distant,index.length);
 geo.setIndex(new T.BufferAttribute(faces.subarray(0,index.length),1));
 geo.computeVertexNormals();geo.computeBoundingSphere();
 geo.setIndex(new T.BufferAttribute(faces,1));
 const mesh=new T.Mesh(geo,granite(T,geo,low));
 stoneDistance(T,mesh,index.length,distant.length);
 mesh.position.set(x,y,z);mesh.name='山顶石像 · 石袍';k.group.add(mesh);
}
