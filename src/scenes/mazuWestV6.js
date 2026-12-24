import {historicRoof} from './coastRoofV6.js';
// Two photographed, distinguishable West-route gates. Their real direction
// and spacing are not represented by these authored placements.
// https://www.mazuorigin.com/zh-cn/institution/meizhou-mazu-temple #13 #14
export function westGates(k,low){
 const {local,block,box,rod,quad,panel,plaque,finishQuad,lantern,orb,rnd}=k;
 const ash=0xa7a294,stone=0xbebbaa,white=0xe0d5bf,dark=0x5f6359,wood=0x6a3731,red=0x9b402c;
 const centers=[-6.084,-3.412,0,3.412,6.084],radii=[.726,.856,1.568,.856,.726];
 const arch=(x,r,h,t,z)=>[x+r*Math.cos(t),h+r*Math.sin(t),z];
 local(-38,2.4,1.49,0,()=>{
  const front=1.51,top=4.22,n=low?14:22;
  // Irregular curves join the continuous base at each of its five arches.
  for(let i=0;i<5;i++){
   const x=centers[i],r=radii[i],h=i===2?1.32:1.04;
   const lo=i?(centers[i-1]+x)*.5:-7.68,hi=i<4?(centers[i+1]+x)*.5:7.68;
   const L=x-r,R=x+r;
   for(const [a,b] of [[lo,L],[R,hi]]){
     box((a+b)/2,top/2,0,b-a,top,front*2,ash);
     block((a+b)/2,0,b-a,front*2,top);
     for(const s of [-1,1])local((a+b)/2,0,s*(front+.012),s<0?Math.PI:0,()=>{
       panel('granite',0,top*.5,0,b-a,top,(b-a)*.768,2.4,0xb9b8a7);
       panel('granite',0,.236,.014,b-a,.471,(b-a)*.76,.363,0x939283);
     });
   }
   for(let j=0;j<n;j++){
    const a=j*Math.PI/n,b=(j+1)*Math.PI/n;
    for(const s of [-1,1]){
     const z=s*front,A=arch(x,r,h,a,z),B=arch(x,r,h,b,z),C=arch(x,r+.131,h,b,z+s*.037),D=arch(x,r+.131,h,a,z+s*.037);
     quad(A,B,C,D,[stone,white,ash][(j+1)%3]);
     finishQuad('granite',D,C,[C[0],top,z],[D[0],top,z],.19,.83,0,0,0xc1bdac);
    }
    quad(arch(x,r,h,a,-front),arch(x,r,h,a,front),arch(x,r,h,b,front),arch(x,r,h,b,-front),j%2?stone:ash);
   }
   if(i!==2){
    panel('wood',x,h*.736,.05,r*1.987,h*1.43,1.87,1.68,0x9a8b7b);
    box(x,h*.636,0,r*1.937,1.77,.172,0x665c4b);
    for(let j=-2;j<=2;j++)box(x+j*r*.325,.985,.163,.083,1.965,.083,0x8b7d61);
    block(x,0,r*1.98,.31,2.057);
   }
  }
  // Official view #14: higher ashlar base, solid horizontal drip edge,
  // then closely set dark window bays with light lintel stones.
  box(0,4.2,0,15.641,.198,3.34,0xb7b9b1);
  box(0,4.025,0,15.42,.155,3.365,0x939b95);
  box(0,5.576,0,15.06,2.56,2.73,0x49332b);
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      const x=-6.66+i*1.665;
      box(x,4.367,s*1.44,.882,.26,.357,0xc0c0b5);
      box(x,4.507,s*1.47,.947,.079,.372,0xd3cfc1);
    }
    for(const x of [-7.32,7.32]){
      box(x,5.54,s*1.39,.431,2.309,.212,0x352e27);
      box(x,6.51,s*1.45,.547,.229,.338,0x65554a);
    }
  }
  for(const s of [-1,1])local(0,0,1.372*s,s<0?Math.PI:0,()=>{
   panel('wood',0,5.444,0,14.95,2.527,8,2,0x82736a);
   for(let j=-2;j<=2;j++){
    const x=j*2.85;
    panel('lattice',x,5.523,.033,2.296,1.51,1.42,1.38);
    box(x,4.869,.092,2.28,.101,.1,stone);
    lantern(x,5.781,.56,.675);
   }
   plaque('祖庙山门',0,4.555,.21,2.214,.408,'#d7c6a9','#593e36');
  });
  historicRoof(k,low,{x:0,y:6.999,z:.037,w:16.69,d:5.52,h:1.732,gray:true,rich:true,stoneRidge:true,tileRelief:true});
 });
 local(-38,5.6,-14.91,0,()=>{
   const r=0x965042,gray=0xbab4a0,blue=0x396879;
   for(const s of [-1,1]){
    for(const u of [2.695,5.64]){
     const x=s*u;
     box(x,.231,.059,.962,.462,.94,0x97907c);
     rod([x,.32,0],[x,4.163,0],.262,gray,11,.237);
     box(x,4.237,0,.863,.37,.891,r);
     block(x,0,1,1.115,4.45);
     if(u<3){
       panel('wood',x,2.204,.305,.263,2.683,.69,1.54);
       lantern(s*1.65,3.369,.607,.879);
     }
    }
    for(let j=0;j<5;j++){
     const x=s*(2.99+j*.535);
     rod([x,.589,.1],[x,3.834,.1],.017,0x796647,4);
     for(let q=0;q<7;q++)orb(x,.718+q*.478,.152,.089,.111,.091,0xb84d32,5,4);
    }
   }
   // Rather than three uniform, full-width sheets, the photographed
   // central high crown is bracketed by the lower roofs over the two wings.
   // Preserve the existing pier and open headroom; these details are above it.
   box(0,4.201,0,11.58,.565,.873,0xc0b9a7);
   box(0,4.506,0,11.49,.112,.924,0xb09d96);
   box(0,5.725,0,5.83,2.428,.724,0x537a78);
   for(const s of [-1,1]){
    for(const [x,y,w,d,h] of [[4.39,4.72,5.05,2.94,.76],[3.56,5.785,3.59,2.573,.774]]){
     box(s*x,y-.315,0,w*.83,.438,.758,0x514747);
     panel('cloud',s*x,y-.275,.387,w*.806,.353,2,1,0xbec2ae);
     historicRoof(k,low,{x:s*x,y,z:0,w,d,h,gray:true,stoneRidge:true});
    }
    // Source colors are used for waves, not transcribed inscriptions.
    for(let row=0;row<3;row++)for(let col=-5;col<=5;col++){
     const x=col*.494+(row%2?.24:0),y=4.97+row*.462;
     const c=[0xc9cdac,0x99ac9e,0x92b2ad,0xe9dcba][(row*5+col+6)%4];
     const pt=(t,r)=>[x+r*Math.cos(t),y+r*Math.sin(t),s*.386];
     const n=low?5:7;
     for(let q=0;q<n;q++){
      const u=q*Math.PI/n,v=(q+1)*Math.PI/n;
      for(const [r,tone] of [[.235,c],[.177,0xd1cabc]])
       rod(pt(u,r),pt(v,r),.023,tone,4,.023,false);
     }
    }
   }
   box(0,7.01,0,6.22,.427,.72,0x493126);
   historicRoof(k,low,{x:0,y:7.242,z:0,w:7.45,d:2.72,h:1.034,gray:true,rich:true,stoneRidge:true,tileRelief:true});
   plaque('圣旨门',0,4.202,.46,1.572,.473,'#7f332d','#e1d4b8');
   plaque('圣旨',0,6.424,.456,.718,.983,'#e4d798','#724132');
 });
}
