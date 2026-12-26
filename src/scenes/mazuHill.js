import {westForecourtV15} from './mazuWestForecourtV15.js';
import {westGates} from './mazuWestV6.js';
import {historicRoof} from './coastRoofV6.js';
import {hillStone} from './mazuHillStone.js';
import {coursedTread,retainingFace} from './mazuTerracesV11.js';
// Reference: the official precinct guide, sections 02, 05, 06, 07, 09 and 10.
// https://www.mazuorigin.com/zh-cn/institution/meizhou-mazu-temple
// This is an abridged visitor route, not a plan of the historic precinct.
// The two entrances to the west route share the south courts' actual surfaces.
const C=-38, red=0x9b3024, bronze=0xcc8d39,leaf=0x29615c,gold=0xf0c270,ivory=0xe1d7bc,wood=0x6a3125;
const flights=[[12,6,0],[-6,-14,2.4],[-26,-34,5.6],[-40,-47,8.8]];
export function hillFloor(z){
 for(const [a,b,y] of flights){
   if(z>=a)return y;
   if(z>b)return y+.2*Math.ceil(2*(a-z));
 }
 return 11.6;
}

export function hill(k,low,fence,land,T){
 const {orb,tree,local,tri,quad,box,rod,panel,plaque,paving,flat,rnd,finishQuad,block,lantern,shade}=k;
 const tau=2*Math.PI;
 const rock=[0x747c6d,0x899181,0x858d7a,0x66765d,0x657861];
 function post(x,y,z,h,r=.19,c=red){
   box(x,y+.117,z,r*2.83,.232,r*2.83,ivory);
   rod([x,y+.232,z],[x,y+h,z],r,c,low?6:9,r*.89,false);
   box(x,y+h-.194,z,r*2.61,.111,r*2.61,bronze);
   box(x,y+h-.044,z,r*3.86,.193,r*3.02,leaf);
   box(x,y+h+.102,z,r*4.68,.145,r*4.03,wood);
 }
 // Low-cost curved tiles for the secondary pavilions. One static batch,
 // with ridge detail on the foreground silhouette rather than every tile.
 function eave(x,y,z,w,d,h,gray=false){
   local(x,y,z,0,()=>{
     const r=low?8:12;
     for(const s of [-1,1]){
       const p=(u,v)=>[u*w*.5*(.79+.21*v),h*((1-v)*(1-.42*v)+(.16+.13*(1-v))*u**4),s*d*.5*v];
       for(let j=0;j<r;j++){
         const a=j*2/r-1,b=(j+1)*2/r-1;
         for(let m=0;m<3;m++){
           const u=m/3,v=(m+1)/3;
           finishQuad(gray?'greyTile':'redTile',p(a,u),p(b,u),p(b,v),p(a,v),w/2/r,d/10,j*w/2/r,m*d/10);
           if(!j||j===r-1){
             const l=j?1:-1,A=p(l,u),B=p(l,v);
             rod(A,B,.105,red,5,.093,false);
             quad(A,B,[B[0],-.05,B[2]],[A[0],-.05,A[2]],0xa94732);
           }
         }
         const A=p(a,1),B=p(b,1);
         quad(A,B,[B[0],-.09,B[2]],[A[0],-.09,A[2]],red);
         rod(A,B,.062,gray?0xc1b39b:gold,5,.062,false);
         if(s===1)rod(p(a,0),p(b,0),.121,bronze,6,.121,false);
       }
       const u=p(s,0),v=[u[0]+s*.77,u[1]+.58,0];
       rod(u,v,.142,bronze,6,.048);
       rod([u[0]+s*.37,u[1]+.27,0],[v[0]+s*.24,v[1]-.26,0],.089,red,5,.03);
       panel('cloud',0,-.17,s*d*.457,w*.909,.247,w/1.26,1);
     }
     box(0,-.189,0,w*.925,.31,d*.91,wood);
   });
 }
 function marker(x,y,z,rot,name){
   local(x,y,z,rot,()=>{
     for(const s of [-1,1])box(s*.881,.677,0,.098,1.35,.098,wood);
     box(0,1.527,0,2.339,.11,.257,leaf);
     plaque(name,0,1.163,0,2.199,.57);
     block(0,0,2.3,.27,1.59);
   });
 }
 function seaWall(x,z,w,d,y){
   box(x,(y-2.22)/2,z,w,y+2.18,d,0x99937d);
   const cx=Math.ceil(w/1.61),cz=Math.ceil(d/1.31);
   for(let i=0;i<cx;i++)for(let j=0;j<cz;j++){
      const u=x+w*((i+.5)/cx-.5),v=z+d*((j+.5)/cz-.5);
      paving(u,y,v,w/cx-.019,d/cz-.023,[0xdbcdb0,0xcac0a6,0xd5c8ae,0xc6b7a3][Math.floor(rnd()*4)]);
   }
 }
 // South forecourt entrance and second pass. Now that the former outside
 // rail falls inside the bounds, give the intact sections explicit collision.
 for(const [a,b] of [[6.14,21],[26,26.8],[-62.68,-6.12],[-.61,-.03]]){
   block(-21.86,(a+b)*.5,.57,b-a,25,-1);
 }
 // The rail above the new rear court and its retaining wall.
 fence(21.79,-62.68,21.79,-41.68,2.4,2.4,8);
 fence(-21.79,-62.68,21.79,-62.68,2.4,2.4,15);
 seaWall(0,-52.5,44,21,2.4);
 // Eastern elevation of the western terraces, facing the lower court.
 // Build each course from its actual world-space limits. Local +X points
 // north on this face, so offsetting panels in local -X put them over air.
 for(const [south,bottom,top] of [[-6.02,2.4,5.6],[-26.02,5.6,8.8],[-40.02,8.8,11.6]]){
   const north=-62.98,mid=(south+north)/2,d=south-north,h=top-bottom;
   box(-22.13,(bottom+top)/2-.04,mid,.232,h+.026,d,0x998c77);
   local(-22,0,mid,Math.PI/2,()=>{
     panel('granite',0,(bottom+top)/2-.033,.014,d,h-.055,d*.38,h*.61,0xc1b9a9);
     box(0,top-.157,.006,d+.021,.089,.103,0x8d8677);
     box(0,top-.069,.024,d+.041,.099,.153,0xd0c7b5);
     for(let j=2.4;j<d-.4;j+=4.1){
       box(j-d/2,(bottom+top)/2-.061,.025,.114,h-.197,.041,0xa59e90);
     }
   });
 }
 // Four flights lead to level landings. Outside each stair width a pair of
 // stone planters blocks shortcuts. Each half-metre tread is a real surface.
 for(const [a,b,y] of [[27,12,0],[6,-6,2.4],[-14,-26,5.6],[-34,-40,8.8],[-47,-63,11.6]]){
   seaWall(C,(a+b)/2,32,a-b,y);
   for(const side of [-1,1]){
     const x=C+side*15.637,mid=(a+b)*.5;
     box(x,y-.32,mid,.472,.174,a-b-.039,0x898e82);
     box(x,y-.118,mid,.516,.138,a-b-.028,0xcdc9b9);
   }
   for(const s of [-1,1]){
     // The paired decorative inlay begins after the unmarked west apron.
     const edge=a===27?21.30:a;
     flat(C+s*2.33,y+.004,(edge+b)/2,.18,edge-b,0xa18060);
     flat(C+s*2.535,y+.004,(edge+b)/2,.049,edge-b,0xe7dcbf);
   }
   fence(-53.78,a-.04,-53.78,b+.04,y,y,Math.ceil((a-b)/3.2));
   if(a<0)fence(-22.23,a-.06,-22.23,b+.06,y,y,Math.ceil((a-b)/3.2));
 }
 fence(-53.78,26.7,-21.79,26.7,0,0,11);
 fence(-53.78,-62.68,-22.23,-62.68,11.6,11.6,12);
 // Join the two courts at identical elevations. The stone seams cap
 // their butt joint; keep the two passage mouths completely unobstructed.
 for(const [a,b,y] of [[21.1,25.9,0],[-5.94,-.66,2.4]]) {
   flat(-22,y+.006,(a+b)*.5,.51,b-a,0xc0ad95);
   for(let i=0;i<Math.floor((b-a)/.68);i++)
     flat(-22,y+.009,a+.34+i*.68,.48,.014,0x897a67);
 }
 // Shoulder granite beyond the rail caps the exposed edge where the
 // authored paving meets the clipped coast. Top is never a second floor.
 for(const [a,b,y] of [[27,12,0],[6,-6,2.4],[-14,-26,5.6],[-34,-40,8.8],[-47,-63,11.6]]) {
   box(-54.18,(y-2.18)*.5,(a+b)*.5,.40,y+2.139,a-b,0x929689);
   flat(-54.18,y-.013,(a+b)*.5,.416,a-b,0xb7b19c);
 }
 for(const [a,b,y] of flights){
   const h=(a-b)*.4,n=(a-b)*2,w=a===12?16:9.11,half=w*.5;
   for(let j=0;j<n;j++){
     const v=y+.2*(j+1),z=a-.5*j-.25;
     box(C,(v-2)/2,z,w,v+2,.5,0xb7b5aa);
     coursedTread(k,C,v,z,w,.5,j);
   }
   for(const side of [-1,1]){
     const z=(a+b)*.5,setback=1.12,pad=16-half-setback;
     const x=C+side*(half+setback+pad*.5),edge=C+side*(half+.13);
     // A vertical, textured masonry face separates stone and foliage.
     // The planting lip is further back and below the retaining coping.
     const bottom=y-.613,top=y+h+.131;
     box(x,(top-2.18)*.5,z,pad,top+2.18,a-b+.008,0xa5a18e);
     retainingFace(k,C,side,half,setback,a,b,bottom,top,low);
     box(x,top+.035,z,pad+.168,.122,a-b-.08,0xbdb6a4);
     box(x,top+.085,z,pad-.34,.075,a-b-.39,0x6e8554);
     const inner=half-.403,blockWidth=16-inner+.04;
     block(C+side*(inner+blockWidth*.5),z,blockWidth,a-b,24,-1.4);
     // Rail feet and a low stringer use the exact same tread height as walk.
     const stem=C+side*(half-.302),posts=Math.ceil(n/3.3),ends=[];
     for(let j=0;j<n;j++){
       const z=a-.5*j-.25,v=y+.2*(j+1);
       box(edge,(v-2-.04)*.5,z,.268,v+2-.04,.5,0xa9a798);
       flat(edge,v-.016,z,.274,.5,0xd4cbb4);
     }
     for(let j=0;j<=posts;j++){
       const z=a-.17-j*(a-b-.34)/posts,v=hillFloor(z);
       box(stem,v+.085,z,.405,.168,.406,0xb5b0a1);
       box(stem,v+.505,z,.214,.844,.22,ivory);
       box(stem,v+.944,z,.29,.097,.30,0xc7bca2);
       orb(stem,v+1.044,z,.113,.108,.113,ivory,6,4);
       ends.push([stem,v,z]);
     }
     // 01-043: carved stone newels, a filled low panel and a heavy
     // inclined coping instead of two exposed timber-like round rails.
     for(let j=1;j<ends.length;j++){
       const u=ends[j-1],v=ends[j],w=.089;
       const at=(t,h,d=0)=>[u[0]+d,u[1]+(v[1]-u[1])*t+h,u[2]+(v[2]-u[2])*t];
       const face=side<0?w:-w,B=.225,H=.629;
       const stone=0xb9b4a3,soft=0xc6c0ae,lining=0x9d9a8b,bead=0xdad1bd;
       for(const d of [-w,w])quad(at(.058,B,d),at(.942,B,d),at(.942,H,d),at(.058,H,d),stone);
       quad(at(.058,H,-w),at(.942,H,-w),at(.942,H,w),at(.058,H,w),soft);
       quad(at(.058,B,-w),at(.942,B,-w),at(.942,B,w),at(.058,B,w),lining);
       if(!low||j%2===0){
        const d=face*1.14;
        for(const y0 of [.267,.574])
          rod(at(.121,y0,d),at(.879,y0,d),.026,bead,4,.026,false);
        for(const t of [.121,.879])
          rod(at(t,.267,d),at(t,.574,d),.021,bead,4,.021,false);
        for(const t of [.32,.5,.68]){
          const A=at(t-.061,.419,d),B=at(t,.493,d),C=at(t+.061,.419,d),D=at(t,.345,d);
          quad(A,B,C,D,lining);orb(...at(t,.419,d*1.098),.032,.04,.055,soft,5,3);
        }
       }
       // rectangular coping overlaps the stone post, not the stair tread
       const W=.109,Y=.772;
       quad(at(0,Y,-W),at(1,Y,-W),at(1,Y,W),at(0,Y,W),bead);
       for(const d of [-W,W])quad(at(0,Y-.13,d),at(1,Y-.13,d),at(1,Y,d),at(0,Y,d),stone);
     }
     fence(C+side*15.78,b+.198,C+side*(half+.03),b+.198,y+h+.13,y+h+.13,4);
     for(let j=0;j<7;j++){
       const px=x+(rnd()-.5)*(pad-1.88),pz=b+.69+(a-b-1.38)*rnd();
       orb(px,top+.16,pz,.61,.43,.69,rock[j%5],7,4);
     }
     for(let j=0;j<2;j++) {
       const t=side*(j?1.18:-.118),xx=x+t;
       tree(xx,top+.055,b+(a-b)*(.29+j*.43),.91+rnd()*.14,true);
     }
     // 01-020 / official #14: greenery frames the portal and continues up
     // through successive landings. These infill shrubs sit on the back of
     // the existing parapet, never extending into the stair or handrail.
     for(let j=0;j<(low?4:8);j++){
       const t=(j+.75)/(low?4.7:8.7),gZ=b+.40+(a-b-.8)*t;
       const gX=C+side*(half+setback+1.28+.57*(j%3));
       const gY=top+.13+(j%3)*.10;
       orb(gX,gY,gZ,.57+.10*(j%3),.33+.076*(j%4),.84,0x49674a+(j%2?0x040704:0),7,4);
       orb(gX+side*.36,gY+.25,gZ+.19,.44,.33,.62,0x496c50,6,4);
     }
   }
 }
 // Stone terraces taper into green cliff bands; no foreground sea or boat
 // can intrude onto the new western walk.
 for(let i=0;i<42;i++){
   const z=24.9-i*2.098,h=hillFloor(z)+2.16;
   for(let j=0;j<2;j++){
     const r=2.24+rnd()*2.2;
     orb(-54.63-r-j*3.3,-2.14,z,r,h*(j?.57:.9),r*1.3,rock[i%5],7,4);
   }
   if(i%3===0)land.makeTree(-57.83,z,1.32,'west-edge');
 }
 // The old fixed row of identical boulders propped up the hollow upper
 // sheet like teeth. Use a few worn rocks partially buried in real ground.
 for(const [i,[x,z,w,h,d]] of [
   [-49.8,-68.3,1.44,.88,1.41],[-38.7,-69.84,1.99,1.08,1.58],
   [-37.15,-68.72,1.13,.72,1.07],[-25.93,-68.46,2.03,1.16,1.73],
   [-10.54,-70.43,1.55,.69,1.37],[1.68,-67.43,1.28,.65,1.12],
   [9.56,-70.28,1.52,.83,1.43],[10.78,-69.98,.84,.42,.89]
 ].entries()){
   const y=land.anchorY(x,z);
   if(Number.isFinite(y))orb(x,y-h*.428,z,w,h,d,rock[(i*3)%rock.length],7,4);
 }
 // Western gateway. It has six stone pillars, five bays and two eaves.
 local(C,0,18,0,()=>{
   for(const x of [-9,-5.7,-2.48,2.48,5.7,9]){
     const h=Math.abs(x)>8?3.51:Math.abs(x)>4?4.39:5.76;
     box(x,h*.503,0,.588,h+.118,.622,0xadaea2);
     panel('granite',x,h*.504,.329,.563,h*.985,.55,2.25,0xd4d3c3);
     box(x,h+.061,0,.921,.228,.91,0xb6b8ad);block(x,0,.911,.911);
     box(x,.654,0,.746,.723,.735,0xb6b8ae);
     for(let j=0;j<4;j++)rod([x,1.21+j*.68,0],[x,1.254+j*.68,0],.335,0xd8cfb4,9);
   }
   for(const s of [-1,1]){
     for(let i=0;i<2;i++){
       const x=s*(4.09+i*3.28),y=i?3.49:4.06;
       box(x,y,0,3.28,.823,.63,0xb9b9aa);
       panel('granite',x,y-.15,.331,3.27,.151,2.65,.23,0xb9b6aa);
       panel('cloud',x,y+.075,.345,3.021,.39,3,1,0x89b0ca);
       historicRoof(k,low,{x,y:y+.529,z:0,w:3.88,d:2.45,h:.581,gray:true,stoneRidge:true});
     }
     // Two stele-bearing bixi, modelled as carved pedestals.
     const x=s*5.79,z=2.345;
     block(x,z,1.67,2.093,3.14);
     box(x,.168,z,1.61,.334,2.07,0x9c998b);
     orb(x,.61,z,.72,.47,.924,0xb4b5a9,10,5);
     orb(x,.697,z+.921,.286,.254,.336,0xbfc4b7,8,4);
     for(const t of [-1,1]){
       orb(x+t*.158,.771,z+1.18,.041,.039,.037,0x5c655d);
       for(const q of [-1,1])orb(x+t*.553,.435,z+q*.53,.216,.19,.3,0x959b91);
     }
     box(x,1.853,z,.89,1.988,.262,0x969789);
     box(x,1.878,z+.137,.76,1.734,.052,0xc7c4b8);
     for(let i=0;i<6;i++)box(x,1.27+.233*i,z+.173,.51,.041,.025,0x979886);
     orb(x,2.882,z,.476,.268,.221,0xabada5,9,4);
   }
   box(0,5.018,0,5.517,1.36,.651,0xb4b5a7);
   panel('granite',0,5.015,.336,5.49,1.33,4,.78,0xc0c1b4);
   plaque('湄洲妈祖祖庙',0,5.171,.358,3.112,.627,'#e0ca9a','#596965');
   for(const u of [-2.204,2.204])panel('cloud',u,5.182,.372,.783,.676,1,1,0x7d9bb4);
   historicRoof(k,low,{y:5.814,w:6.893,d:3.49,h:1.128,gray:true,stoneRidge:true,rich:true});
   // The 00:31 red festival element is temporary, not part of the stone arch.
   // Keep the arch's neutral structure and avoid treating the footage as a festival build.
 });
 // Staggered roof segments follow the actual 12 tread climb. The two
 // galleries are passable; their 28 visible pillars stand in for the long
 // historic corridors rather than asserting a measured pillar count.
 for(const s of [-1,1]){
   const x=C+s*5.596;
   for(let i=0;i<6;i++){
     const z=14.75-2.5*i,y=hillFloor(z);
     for(const t of [-1,1]){
       post(x+t*1.307,y,z,3.48,.16);
       block(x+t*1.307,z,.466,.466,3.73,y);
     }
     const far=z-2.5,u=i===5?y:hillFloor(far),v=Math.max(y,u);
     const mid=(z+far)/2;
     box(x,v+3.606,mid,2.981,.26,2.581,red);
     panel('cloud',x,v+3.512,z+.061,3.01,.31,3,1);
     if(u>y)for(const d of [-1,1])box(x+d*1.307,(u+y)/2+3.49,z,.219,u-y+.169,.218,red);
     eave(x,v+3.927,mid,3.84,2.698,.643,true);
     if(i%2===0)lantern(x,v+3.06,mid,.825);
   }
   for(const t of [-1,1]){
     post(x+t*1.307,2.4,-.25,3.48,.16);
     block(x+t*1.307,-.25,.48,.48,3.65,2.4);
   }
 }
 marker(-8.14,0,20.16,.19,'← 西轴登山');
 marker(-29.97,0,20.21,.16,'大牌坊 ↑');
 marker(-33.52,2.4,-3.96,0,'山顶 ↑  南庭 →');
 marker(-18.3,2.4,-5.61,1.113,'← 西轴登山');
 // Each secondary exterior is a deep, walk-under porch in front of timber
 // leaves. We do not invent interiors, icons, donors or other altar names.
 function front(x,y,z,rot,name,width,bays,h,gray,upper=false){
   local(x,y,z,rot,()=>{
     const d=width*.605,w=width/bays;
     box(0,h*.5,-d*.145,width,h,d*.71,red);
     block(0,-d*.145,width+.046,d*.71+.064,h+.45);
     local(0,0,-d*.5-.029,Math.PI,()=>{
       panel('brick',0,h*.5,0,width,h,width/2.5,h/2);
       panel('granite',0,.379,.014,width,.736,width/2.5,.42);
     });
     for(const s of [-1,1])local(s*(width*.5+.023),0,-d*.145,s*Math.PI/2,()=>{
       panel('brick',0,h*.5,0,d*.71,h,d*.303,h/2);
       panel('granite',0,.398,.018,d*.71,.787,d*.33,.43);
       panel('lattice',0,h*.55,.02,d*.32,h*.36,2,2);
     });
     for(let i=0;i<bays;i++){
       const u=(i+.5-bays/2)*w;
       local(u,0,d*.21+.029,0,()=>{
         panel('wood',0,h*.5,0,w-.033,h,w/1.57,2.38);
         panel('lattice',0,h*.793,.027,w*.873,h*.218,2.36,1.91);
         panel('cloud',0,h*.629,.04,w*.91,h*.075,3,1);
         for(const s of [-1,1]){
           panel('lattice',w*.229*s,h*.413,.044,w*.396,h*.319,1.33,1.6);
           panel('cloud',w*.229*s,h*.143,.043,w*.397,h*.157,1,1);
           box(w*.433*s,h*.31,.07,.07,h*.572,.081,bronze);
           orb(w*.086*s,h*.244,.119,.086,.093,.083,gold,7,5);
         }
         box(0,h*.31,.07,.084,h*.572,.081,bronze);
       });
       if(i!==Math.floor(bays/2))lantern(u,h-1.11,d*.431,1.06);
     }
     for(let i=0;i<=bays;i++){
       const u=(i-bays/2)*w;
       post(u,0,d*.434,h-.44,.208);block(u,d*.434,.61,.61);
       if(upper)for(let j=0;j<20;j++){
         const p=t=>[u+Math.sin(.52*t)*.238,.501+.143*t,d*.434+Math.cos(.52*t)*.238];
         rod(p(j),p(j+1),.038,gold,4,.038,false);
       }
     }
     box(0,h-.3,d*.421,width+.91,.612,.612,red);
     panel('cloud',0,h-.358,d*.421+.314,width+.86,.405,width*.94,1);
     plaque(name,0,h-.984,d*.426+.322,2.43,.852);
     historicRoof(k,low,{y:h+.269,w:width+2.01,d:d+1.452,h:upper?1.236:2.31,gray,stoneRidge:true,rich:!upper});
     if(upper){
       box(0,h+1.51,0,width*.683,1.536,d*.563,red);
       panel('lattice',0,h+1.759,d*.282,width*.681,.776,width*.52,1);
       historicRoof(k,low,{y:h+2.56,w:width*.865,d:d*.76,h:1.48,gray,stoneRidge:true,rich:true});
     }
   });
 }
 westGates(k,low);
 front(-47.9,5.6,-20,Math.PI/2,'天后宫',9.39,3,4.528,true);
 front(-28.36,5.6,-20,-Math.PI/2,'太子殿',8.62,3,4.287,true,true);
 front(0,2.4,-53.71,0,'灵慈殿',14.38,5,5.776,false,true);
 front(14.98,2.4,-52.73,0,'顺济殿',9.96,3,4.799,false);
 for(const [x,z,r] of [[-18,-44.3,1.56],[-12.6,-53.7,1.64],[-16.41,-58.72,1.36],[19.9,-43.1,1.38]]){
   box(x,2.628,z,1.71,.443,1.71,0xa39e88);
   tree(x,2.805,z,r,true);block(x,z,1.78,1.78,8,2.4);
 }
 // The two pavilions share a roof-making method, not the same facade.
 // Official 06/07 captions identify the hexagonal Sheng Tian Lou and
 // octagonal Chao Tian Ge; 01-043 is used for the stair/porch construction
 // only. Real interiors are not reconstructed or implied to be accessible.
 function tower(x,z,n,name,r){
   const ascent=n===6,pale=ascent?0xd4c9ba:0xa8a99d,postRed=ascent?0xa44944:0x813a34;
   const a=t=>tau*(t-.5)/n;
   const q=(i,r,y)=>[Math.sin(a(i))*r,y,Math.cos(a(i))*r];
   local(x,8.8,z,0,()=>{
     const core=r*.705,portico=r*.955,front=core*Math.cos(Math.PI/n);
     const cut=ascent?0xcbc2af:0xb2b9aa,stoneCap=ascent?0xe3d5bd:0xced3c6;
     // A shallow portico uses the unchanged terrace level. The opaque
     // inner screen and tangible outer columns are the only obstacles.
     for(let i=0;i<n;i++){
       const p=q(i,core,0),b=q(i+1,core,0);
       for(let j=0;j<6;j++){
         const t=(j+.5)/6,px=p[0]+(b[0]-p[0])*t,pz=p[2]+(b[2]-p[2])*t;
         block(px,pz,Math.abs(b[0]-p[0])/6+.158,Math.abs(b[2]-p[2])/6+.158,12);
       }
       const [px,,pz]=q(i,portico,.036);
       rod([px,.056,pz],[px,2.947,pz],.126,cut,low?10:16,.109);
       rod([px,.035,pz],[px,.171,pz],.206,0xb6b0a2,8,.159);
       box(px,2.93,pz,.411,.229,.428,ascent?0xc1baad:0x858d83);
       box(px,3.088,pz,.51,.133,.523,postRed);
       block(px,pz,.294,.294,3.21);
     }
     rod([0,.001,0],[0,.054,0],r+.108,0xa9a79c,n*2,r+.015);
     for(let i=0;i<n;i++){
       const u=q(i,r+.028,.083),v=q(i+1,r+.028,.083);
       rod(u,v,.023,stoneCap,5,.023,false);
     }
     box(0,.026,front+.18,1.426,.05,.365,0xb0a897);
     for(const u of [-.65,.65])lantern(u,2.42,front+.42,.56);
     // A pavilion title belongs on the outer porch lintel. Behind that row of
     // columns the beam silhouette used to hide these names from the terrace.
     const lintel=portico*Math.cos(Math.PI/n);
     // The readable face is the side assigned to the shared stair landing;
     // viewers should not have to walk under a tower's nearest pillar.
     local(0,0,0,ascent?-Math.PI/3:Math.PI/4,()=>{
       box(0,2.719,lintel,2*portico*Math.sin(Math.PI/n)+.236,.178,.174,postRed);
       plaque(name,0,2.665,lintel+.111,ascent?1.80:1.65,.413,'#ecd19a','#46352c');
     });
     for(let j=0;j<3;j++){
       const y=.054+j*3.23,h=j?2.45:2.72,r1=j===0?core:r*(.866-j*.104),
         r2=r*(.987-j*.086)+(ascent?.904:.828),rooftop=y+h+.48;
       for(let i=0;i<n;i++){
         const s=q(i,r1,y),t=q(i+1,r1,y),angle=(i*tau)/n,w=2*r1*Math.sin(Math.PI/n);
         quad(s,t,q(i+1,r1,y+h),q(i,r1,y+h),postRed);
         local(0,y,0,angle,()=>{
           const d=r1*Math.cos(Math.PI/n),lattice=ascent?0xd8d7ca:0xb8a993;
           panel('wood',0,h*.5,d+.011,w*.957,h*.922,1.26,1.68,0x956259);
           if(!j&&!i){
             box(0,h*.432,d+.02,w*.583,h*.763,.077,0x382a26);
             for(const f of [-1,1]){
               const p=f*w*.335;
               box(p,h*.434,d+.11,w*.198,h*.772,.13,postRed);
               panel('lattice',p,h*.553,d+.19,w*.167,h*.443,.73,1.37,lattice);
               box(p,h*.197,d+.19,w*.142,h*.177,.041,0x5e3432);
               box(f*w*.238,h*.441,d+.158,.075,h*.857,.078,0x7d483d);
             }
           }else{
             for(const f of [-1,1]){
               const p=f*w*.217;
               box(p,h*.54,d+.04,w*.437,h*.689,.09,postRed);
               panel('lattice',p,h*.586,d+.094,w*.37,h*.495,1.08,1.52,lattice);
             }
           }
           box(0,h*.849,d+.105,w*.967,.116,.111,0x623632);
           panel('cloud',0,h*.889,d+.17,w*.915,.213,2.13,1,ascent?0xb5b7c8:0xaac2b5);
         });
         const p=q(i,r1,rooftop),v=q(i+1,r1,rooftop);
         rod(q(i,r1,y+.14),p,.115,postRed,7,.098,false);
         rod(p,v,.124,0x854d40,6,.124,false);
         if(j===1){
           // Distinct balcony infill: pale openwork on the hexagon, dark
           // green sculpted spindles on the octagon. It is not a player route.
           const d=r1+(ascent?.542:.485),Y=y+.037;
           const P=q(i,d,Y),Q=q(i+1,d,Y);
           const mix=(t,off)=>[P[0]+t*(Q[0]-P[0]),Y+off,P[2]+t*(Q[2]-P[2])];
           for(const l of [.074,.568])rod(mix(0,l),mix(1,l),.059,postRed,5,.059,false);
           rod(mix(0,0),mix(0,.622),.081,postRed,5);
           for(let k=1;k<=(low?6:9);k++){
             const t=k/(low?7:10);
             rod(mix(t,.107),mix(t,.538),ascent?.023:.038,ascent?0xe1dfd0:0x486454,5,.028,false);
             if(ascent&&!low)rod(mix(t-.043,.259),mix(t+.043,.435),.017,0xddd8c9,4,.017,false);
           }
         }
         const at=(u,v)=>{
           const r3=r2*(1-(j===2?.989:.461)*v),p=q(i,r3,rooftop),b=q(i+1,r3,rooftop);
           return [p[0]+u*(b[0]-p[0]),rooftop+Math.pow(v,ascent?1.54:1.38)*(j===2?2.36:.856)+
             (ascent?.463:.371)*(2*u-1)**2*(1-v),p[2]+u*(b[2]-p[2])];
         };
         for(let m=0;m<4;m++){
           const u=m/4,v=(m+1)/4,A=at(u,0),B=at(v,0);
           for(let f=0;f<3;f++)finishQuad('greyTile',at(u,f/3),at(v,f/3),at(v,(f+1)/3),at(u,(f+1)/3),
              .383,.452,m*.383,f*.452,ascent?0xdbcec1:0xd9cabb);
           rod(A,B,.071,pale,5,.071,false);
           const D=[A[0],A[1]-.132,A[2]],E=[B[0],B[1]-.132,B[2]];
           quad(A,B,E,D,postRed);tri(D,E,[0,rooftop-.25,0],wood);
         }
         for(let f=0;f<3;f++)rod(at(0,f/3),at(0,(f+1)/3),.084,0x8e999c,5,.078,false);
         const tip=at(0,0),mid=q(i,r2+.178,tip[1]+.253),high=q(i,r2+.282,tip[1]+.608);
         rod(tip,mid,.096,pale,6,.077,false);rod(mid,high,.076,pale,6,.021);
         if(!low&&i%2===0){
           orb(...mid,.096,.134,.083,0x7aa5aa,6,4);
           if(j<2){
             const r=q(i,r2-.291,rooftop-.198);
             rod(r,[r[0],r[1]-.279,r[2]],.025,0x635042,5);
             orb(r[0],r[1]-.36,r[2],.062,.081,.063,0xa47c45,5,3);
           }
         }
       }
     }
     const tipY=.054+2*3.23+2.45+.48+2.36;
     rod([0,tipY-.087,0],[0,tipY+.983,0],.112,0xb48c51,8,.028);
     orb(0,tipY+.153,0,.259,.241,.259,0xd3a85c,10,6);
     orb(0,tipY+.473,0,.164,.174,.164,0xcba25c,10,6);
   });
 }
 tower(-46.38,-36.86,8,'朝天阁',2.97);
 tower(-29.62,-36.86,6,'升天楼',2.784);
 local(C,11.6,-55.8,0,()=>hillStone(k,low,{T,x:C,y:11.6,z:-55.8}));
 for(const s of [-1,1]){
   const x=C+s*11.361;
   for(let j=0;j<4;j++){
     const z=-50.24-j*2.821;
     orb(x,11.524,z,1.124,.71,1.23,rock[(j+3)%5]);
     if(j===0||j===3)tree(x,11.61,z,1.02,true);
   }
   block(x,-54.4,2.183,10.94,7.36,11.575);
 }
 westForecourtV15(k,low);
 // A practical, mostly level wayfinding route. Coordinates are sightlines
 // from the public walking path rather than coordinates inside the models.
 for(const [a,b,y] of [[27,12,0],[6,-6,2.4],[-14,-26,5.6],[-34,-40,8.8],[-47,-63,11.6]])shade(-54,-22,b,a,y);
 shade(-22,22,-63,-42,2.4);
 return [
   {position:[-10.14,1.65,23.69],title:'左转去西轴',text:'沿着左侧路牌穿过栏边开口，再向右看大牌坊。西线沿山势上行，南线以天后殿为中心。本页压缩了两条路线的方向、间距和建筑数量。'},
   {position:[C,1.65,21.79],title:'西轴 · 大牌坊',text:'数一数两侧的石柱：六柱之间是五个开间。往前走，正中的石阶和左右两条廊道都能上山。'},
   {position:[C,2.85,9.12],title:'百柱廊庑',text:'过牌坊，两侧廊庑依山而上。走到檐下看瓦顶如何随坡递升。过一道檐口便高一层，回身能沿柱列看见来时的石阶。'},
   {position:[-38,4.05,4.242],title:'西轴 · 山门',text:'官方资料介绍，西轴山门有五个拱门。程序参照灰石门洞、上层木楼和起翘的瓦檐重画；从中间门洞步行通过。'},
   {position:[-38,7.25,-13.7],title:'圣旨门',text:'圣旨门以三开、三重檐为识别特征，中央悬有竖匾。穿过门洞，到前方台地可分辨天后宫和太子殿的檐线。'},
   {position:[-38,4.05,-3.12],title:'两条路的岔口',text:'沿石阶继续往上走，经过天后宫、太子殿外廊和两座楼阁，直达山顶。沿右边的横向通道，可以回到南轴线天后殿前。'},
   {position:[-41.99,7.25,-20],title:'天后宫 · 寝殿',text:'循石阶上来往左看，天后宫也叫寝殿，主殿面宽三间。它和另一条游线里七开间的南轴线天后殿不是同一座殿。此处展示外檐。'},
   {position:[-33.72,7.25,-20],title:'太子殿',text:'与单檐的寝殿对比，这座正殿的檐口分成上下两层。从这里回望，可以比较两种檐面。'},
   {position:[-41.42,10.45,-35.28],title:'朝天阁 · 八角',text:'朝天阁有三层、八个角。沿着塔脚走一圈，留意相邻两面交接处的屋脊。'},
   {position:[-34.4,10.45,-35.28],title:'升天楼 · 六角',text:'这边的楼阁也是三层，平面是六角形，最上层屋面收向尖顶。再登一段石阶，可到山顶看海。'},
   {position:[C,13.25,-48.12],title:'山顶 · 妈祖石像',text:'山顶的妈祖石雕高14.35米，戴冕旒、披霞帔、持玉如意。走到基座侧面，可回望两条游线。'},
   {position:[0,4.05,-44.55],title:'南轴 · 灵慈殿',text:'灵慈殿位于南轴线天后殿后方，是这组新殿的一部分。沿着殿前的廊柱走，侧看屋檐如何接入回廊。'},
   {position:[14.91,4.05,-45.28],title:'南轴 · 顺济殿',text:'顺济殿是南轴线另一座殿堂。祖庙介绍中提到，殿名与宋代赐额传说有关。沿外廊走到窗格前，可以近看小窗背面的木框。'}
 ];
}
