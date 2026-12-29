import {kit,label} from '../kit.js';
import {beachStart,beachSurface,beachStopNodes,coastFloor,gateX,playX,loungeX,loungeZ,ramps,rampY,sandY,seaLevel as sea,shore} from './meizhou-shore.js';
import {sandGarden,sandTracks} from './meizhou-play.js';

const PI=Math.PI,TAU=2*PI;
const cedar=0x986441,honey=0xbd8456,walnut=0x633f2d,rope=0xe7c48f,rail=0x27565a,cream=0xffebbb;
const pine=0x2d6351,grove=0x4b805b,sage=0x769151;
const vermilion=0xcc5034,ochre=0xf9aa50,blue=0x247687;
const plank=[0xb58358,0xb78051,0xc78e60,0xb78258,0xa9714d];

export function buildBeach(T,model,low,seats){
 const root=new T.Group();root.name='湄洲岛 · 莲池澳沙滩';
 model.group.add(root);
 const interactions=[],stops=beachStopNodes();
 const {colliders}=model;
 const k=kit(root,{tints:true,sides:low?7:11,crownDetail:low?0:1}),{b,r,cone,tree}=k;
 let seed=2390301;
 function random(){seed=Math.imul(1664525,seed)+1013904223>>>0;return seed/4294967296}
 function block(x,y,z,w,h,d,props={}){
  const box={min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2],...props};colliders.push(box);return box;
 }
 function beam(a,e,diameter,col){
  const dx=e[0]-a[0],dy=e[1]-a[1],dz=e[2]-a[2];
  r(col,(a[0]+e[0])/2,(a[1]+e[1])/2,(a[2]+e[2])/2,diameter,Math.hypot(dx,dy,dz),diameter,
    Math.atan2(dz,dy),0,-Math.atan2(dx,Math.hypot(dy,dz)));
 }
 const surface=beachSurface(T,root,low);
 const sand=sandGarden(T,root,colliders),tracks=sandTracks(T,root,low);
 interactions.push(sand.action);
 const glow=new T.MeshStandardMaterial({color:0xffe7b1,emissive:0xffb158,emissiveIntensity:.28});
 const lamp=(x,y,z)=>{
  b(walnut,x,y+.39,z,.137,.78,.137);
  b(glow,x,y+.807,z,.132,.177,.132);
  b(rail,x,y+.93,z,.185,.069,.185);
 };
 // Extend the two existing bare edges to meet the wooden approach. This
 // cut is aligned with the opening in the granite rail on the port side.
 b(0x968471,gateX,-.227,45.35,3.728,.57,16.13);
 for(let j=0;j<53;j++){
  const z=37.34+(j+.5)*.30,y=coastFloor(gateX,z);
  b(plank[j%5],gateX,y-.046,z,3.72,.092,.294,-.009);
  for(const s of [-1,1])b(walnut,gateX+s*1.569,y+.002,z,.026,.009,.026);
 }
 for(const s of [-1,1]){
  const x=gateX+s*1.787;
  for(let i=0;i<=9;i++){
   const z=37.53+i*1.735,y=coastFloor(gateX,z);
   b(cedar,x,y+.27,z,.143,1.585,.143);b(rail,x,y+1.07,z,.184,.084,.184);
   if(i%3===0)b(glow,x,y+.863,z,.162,.142,.162);
  }
  for(const y of [.52,1.06])b(y<1?rope:honey,x,y+.123,45.28,.095,.085,15.74,-.009);
 }
 // A sign faces the walk from the temple. The reverse points to the pier.
 for(const side of [-1,1]){
  const x=gateX+side*1.716;
  b(rail,x,1.569,39.23,.161,3.21,.163);b(rope,x,2.57,39.23,.179,.098,.176);
 }
 b(walnut,gateX,2.894,39.23,3.982,.611,.188);
 b(honey,gateX,3.226,39.23,4.21,.089,.447);
 label(root,'莲 池 澳　·　沙 滩',gateX,2.898,39.128,3.739,.468,PI,'#fff4cc','#215450');
 label(root,'祖 庙　·　码 头  →',gateX,2.898,39.332,3.739,.468,0,'#fff4cc','#215450');
 // Raised boardwalk, open where three short ramps reach the dry sand.
 b(walnut,-15.86,.086,54.789,65.634,.113,3.152);
 for(let j=0;j<202;j++){
  const x=-48.666+(j+.5)*.325;
  b(plank[(j*7)%5],x,.176,54.79,.318,.078,3.096);
 }
 for(let i=0;i<34;i++){
  const x=-48.45+i*1.97;
  if(Math.abs(x-gateX)>2.15){
   b(cedar,x,.024,53.29,.15,2.345,.15);b(honey,x,1.225,53.29,.181,.101,.181);
   if(i%3===0)b(glow,x,.991,53.29,.17,.186,.17);
  }
  if(ramps.every(u=>Math.abs(x-u)>1.86)){
   b(cedar,x,-.484,56.308,.158,2.418,.158);
   if(i%3===0)lamp(x,.215,56.308);
  }
 }
 for(const [x,X] of [[-48.58,8.091],[12.762,16.836]])
  for(const y of [.737,1.185])b(y>1?honey:rope,(x+X)/2,y,53.29,X-x,.085,.084);
 for(const [x,X] of [[-48.57,-43.57],[-40.43,-17.57],[-14.43,gateX-1.57],[gateX+1.57,16.784]]){
  b(cedar,(x+X)/2,.493,56.336,X-x,.556,.196);
  b(honey,(x+X)/2,.795,56.336,X-x,.097,.262);
  block((x+X)/2,.16,56.336,X-x,.77,.177);
 }
 for(const u of ramps){
  for(let j=0;j<17;j++){
   const z=56.34+(j+.5)*5.12/17,y=rampY(u,z);
   const slope=-Math.atan2(rampY(u,z+.148)-rampY(u,z-.148),.296);
   b(plank[(j+3)%5],u,y-.047,z,2.98,.102,.302,slope);
   b(walnut,u,y-.156,z,2.844,.174,.311,slope);
  }
  for(const s of [-1,1]){
   const x=u+s*1.505;
   for(let j=0;j<4;j++){
    const z=56.42+j*1.612,y=rampY(u,z);
    b(cedar,x,y-.047,z,.16,1.725,.16);
    b(rail,x,y+.85,z,.18,.087,.18);
    if(j>0)beam([x,rampY(u,z-1.612)+.735,z-1.612],[x,y+.735,z],.068,rope);
   }
   block(x,-1.21,58.82,.133,2.346,5.17);
  }
 }
 // Area signs open the same aerial viewer as the journal.
 const signX=gateX-1.62;
 b(rail,signX,.848,52.82,.103,1.97,.103);
 b(walnut,signX,1.644,52.82,1.50,.75,.157);
 label(root,'湄洲岛全景',signX,1.718,52.907,1.414,.338,0,'#ffedbe','#25534c');
 label(root,'码头　·　祖庙　·　莲池澳',signX,1.444,52.91,1.388,.172,0,'#ffedbe','#25534c');
 label(root,'莲池澳沙滩',signX,1.718,52.733,1.414,.338,PI,'#ffeec4','#25534c');
 label(root,'沿坡下至沙滩',signX,1.444,52.733,1.388,.172,PI,'#ffeec4','#25534c');
 interactions.push({title:'湄洲岛导览牌',label:'看全岛',hint:'沿码头南庭木栈道，到海边路口的绿色导览牌前。',
  position:[signX,1.865,54.34],target:[signX,1.64,52.97],radius:1.92,activate:()=>({island:true})});
 const mapPostX=gateX+2.94;
 b(rail,mapPostX,.996,36.99,.116,1.83,.116);b(walnut,mapPostX,1.705,36.99,2.056,.70,.124);
 label(root,'莲池澳沙滩  →',mapPostX,1.837,36.919,1.932,.296,PI,'#faecca','#184b45');
 label(root,'←  宫下码头',mapPostX,1.548,36.919,1.932,.225,PI,'#faecca','#184b45');
 label(root,'妈祖祖庙  ↑',mapPostX,1.837,37.061,1.932,.296,0,'#faecca','#184b45');
 label(root,'宫下码头  →',mapPostX,1.548,37.061,1.932,.225,0,'#faecca','#184b45');
 block(mapPostX,0,36.99,2.056,2.03,.104);
 landPlanting(T,root,k,low,random,lamp,block,beam);
 // Keep the lane and the far-off sails in separate culling volumes.
 k.bake();
 const wave=shoreDetails(T,root,k,low,random,block,seats,beam);
 k.bake();
 return {interactions,stops,
  update(dt,time,cam,mode){
   const flood=sand.update(dt,time);
   surface.update(time,flood);wave(time);
   if(cam)tracks(dt,cam,mode);
  },
  night(f){glow.emissiveIntensity=.29+1.97*f;surface.night(f)},
  snapshot:sand.phase};
}

// Finish the quay at the water, including the gap between the lane and
// temple forecourt. The blocks extend below the low edge of the sand mesh.
function quay(k){
 const {b,tree}=k;
 b(0x787971,23.42,-1.129,40.47,7.96,2.078,6.82);
 b(0x978b77,24.06,-1.155,47.32,5.31,2.03,6.65);
 b(0xaaa48e,23.45,-.065,38.715,7.94,.069,2.696);
 const stone=[0x978d7c,0x939181,0xb2a48e,0x928d81,0x9a988a];
 const frontage=[[27.32,37.37,45.696],[26.69,45.696,50.837]];
 for(const [x,from,to] of frontage){
  for(let row=0;row<5;row++){
   let z=from;
   for(let j=0;z<to-.004;j++){
    const d=Math.min(to-z,(row%2&&j===0?.68:1.374)+.093*Math.sin(j*19+row));
    b(stone[(j+row*3)%5],x,-.329-row*.405,z+d/2,.41,.399,d-.006);
    z+=d;
   }
  }
  b(0xd0c3a7,x,-.036,(from+to)/2,.525,.18,to-from);
 }
 // End barrier and edge posts on the closed service lane.
 for(let j=0;j<6;j++){
  const z=38.21+1.38*j;
  b(rail,26.951,.421,z,.108,.866,.108);
  b(cream,26.951,.816,z,.144,.088,.142);
 }
 for(const y of [.4,.72])b(rail,26.951,y,41.693,.084,.071,7.014);
 for(const z of [40.63,42.85,45.061]){
  b(0x525563,25.992,.328,z,.184,.728,.188);
  b(0xe7b85c,25.992,.543,z,.186,.158,.192);
 }
 for(let j=0;j<19;j++){
  const z=38.218+j*.953;
  const x=27.973+.356*Math.cos(3*j)+.141*Math.max(0,z-49);
  const scale=.793+.27*Math.cos(.764*j)+.16*Math.sin(j*2.34);
  const rock=[0x747064,0xa89c82,0x787a71,0x929082,0x8b776d];
  b(rock[(j+2)%5],x,sea-.13,z,scale*1.746,scale*1.029,scale*2.073,.26*Math.cos(j),j*.8,.224);
  tree(rock[(j+3)%5],x-.23,sea-.193,z,scale*2.227,scale*1.594,scale*2.708,.19,j*.41,.14);
  if((z>45.75&&z<49.94)||z<40)tree(j%2?sage:grove,25.71,.115,z,1.27,.833+.13*(j%3),1.56,.14,j);
 }
}

function landPlanting(T,root,k,low,rand,lamp,block,beam){
 quay(k);
 const {b,tree}=k;
 // The lane behind the dunes. Stoop and porch share each house transform in mazuLandscapeV6.
 b(0x9b9877,-20.19,-1.146,47.6,93.7,2.059,6.261);
 b(0x767572,-14.8,-1.112,42.84,84.32,2.187,5.55);
 for(let j=0;j<22;j++){
  const x=-57.1+3.82*j;
  if(Math.abs(x-gateX)<3.49)continue;
  b(0xbdada0,x,-.26,40.121,3.811,.397,1.44);
 }
 function pineTree(x,y,z,s){
  const u=x+(.45-rand())*s,v=z+(.41-rand())*s;
  beam([x,y-.19,z],[u,y+2.65*s,v],.196*s,walnut);
  for(let i=0;i<5;i++){
   const a=i*TAU/4,dx=i===4?0:Math.cos(a)*s*.924,dz=i===4?0:Math.sin(a)*s*.85;
   const h=y+s*(2.137+.29*i+.24*rand());
   beam([u,y+1.65*s,v],[u+dx,h,v+dz],.088*s,walnut);
   tree([pine,grove,sage,pine,grove][i],u+dx,h,v+dz,s*(1.68+.52*rand()),s*(1.11+.48*rand()),s*(1.42+.35*rand()),0,a);
  }
 }
 // Planted islands across the former grass/paving intersection. All
 // stems start below the planter surface and away from the pier footway.
 for(let j=0;j<4;j++){
  const x=-44.73+j*11.23,z=33.367;
  b(0x918b7e,x,.107,z,9.664,.343,4.46);
  b(0xc0bda6,x,.312,z,9.82,.094,4.604);
  b(0x716548,x,.358,z,9.372,.077,4.14);
  for(let i=0;i<9;i++){
   for(const side of [-1,1])tree([sage,grove,pine][(i+j)%3],x-3.954+i,.487,z+side*1.474,1.641,.667+.22*Math.cos(i),1.23,0,.13*i);
  }
  for(const dx of [-2.99,.67,3.218]){
   const X=x+dx,Z=z+.397*Math.cos(dx+j),s=1+.39*Math.cos(dx*2+j);
   beam([X,.295,Z],[X+.19,2.57*s,Z],.191*s,walnut);
   for(let i=0;i<4;i++)tree([pine,grove,0x376c49,0x4d7040][(i+j)%4],
    X+.19+.74*Math.cos(i*4.71),s*(2.51+i*.189),Z+.572*Math.sin(i*4.71),s*2.41,s*1.49,s*2.065,0,dx+i*.442);
  }
 }
 for(let j=0;j<16;j++){
  const x=16.83+(j%5)*1.61,z=47.12+Math.floor(j/5)*1.417;
  const y=z>beachStart?sandY(x,z):-.116;
  tree([sage,grove,pine][j%3],x,y+.065,z,2.26,.94+.41*Math.sin(j*2.4),1.97,.142,j*.23);
 }
 for(const [x,z,s] of [[-49,51.68,1.5],[-42.6,49.8,1.42],[-34,51.4,1.03],[-33,50.5,1.51],[-26,51.7,1.28],[-13.96,51.45,1.22],[-5.7,51.27,1.49],[3.84,49.9,1.46],[6.25,49.2,1.69],[14.03,51.42,1.43],[16.31,51.43,1.263],[19.55,51,1.81]]){
  pineTree(x,-.153,z,s);
 }
 for(let i=0;i<(low?31:49);i++){
  const x=i%2?19+rand()*6:-53-rand()*13,z=43.26+rand()*15.79;
  const y=z>beachStart?sandY(x,z):-.196;
  if(z>53&&x< -53||x>19&&z>48)pineTree(x,y,z,1+rand()*1.41);
 }
 for(let i=0;i<151;i++){
  const x=-52+rand()*72,z=51.53+rand()*.979;
  if(Math.abs(x-gateX)<2.42)continue;
  tree(i%3===0?pine:i%3===1?grove:sage,x,.126,z,1.12+.62*rand(),.72+rand()*.56,.95+.99*rand());
 }
 // Tufted dune grasses bend toward the sea. Leave clear paths off the ramps.
 for(let j=0;j<(low?83:162);j++){
  const x=-52+rand()*73,z=56.55+rand()**2*4.19;
  if(ramps.some(u=>Math.abs(u-x)<2.22))continue;
  for(let i=0;i<6;i++){
   const a=rand()*TAU,u=x+Math.sin(a)*.182,v=z+Math.cos(a)*.19,h=.158+rand()*.44;
   k.cone([0x8b9345,0x729247,0x4c824d][i%3],u,sandY(u,v)+h*.361,v,.081,h,.052,.24+rand()*.34,0,.54*Math.sin(a));
  }
 }
 for(let i=0;i<10;i++){
  const x=-44.7+i*6.61;
  if(Math.abs(x-gateX)>2.46)lamp(x,.05,51.89);
 }
}

function shoreDetails(T,root,k,low,random,block,seats,beam){
 const {b,r,cone,tree}=k;
 const cloth=[],tints=[],c=new T.Color();
 const triangle=(a,d,e,color)=>{
  cloth.push(...a,...d,...e);c.setHex(color);
  for(let i=0;i<3;i++)tints.push(c.r,c.g,c.b);
 };
 const shade=[];
 function parasol(x,z,col,s=1){
  const y=sandY(x,z);
  const top=y+2.95*s;
  r(walnut,x,y+1.434*s,z,.079,3.24*s,.079);r(honey,x,top+.07,z,.148,.153,.148);
  block(x,y-.059,z,.126,2.93*s,.126);
  for(let i=0;i<12;i++){
   const a=i*PI/6,b=(i+1)*PI/6;
   const point=(angle,rise,h)=>[x+Math.cos(angle)*rise*s,top-h*s,z+Math.sin(angle)*rise*s];
   const u=point(a,1.96,.621),v=point(b,1.96,.621),m=point((a+b)/2,1.968,.682),o=[x,top,z];
   const p=point(a,.935,.164),q=point(b,.935,.164),tone=i%2?0xfff4d3:col;
   triangle(o,q,p,tone);triangle(p,q,m,tone);triangle(p,m,u,tone);triangle(q,v,m,tone);
   triangle(u,m,point((a+b)/2,1.976,.82),tone);triangle(m,v,point((a+b)/2,1.976,.82),tone);
   beam(point(a,0,.079),u,.026,cream);beam(point(a,0,.614),p,.018,cedar);
  }
  shade.push([x+.11,z-.29,1.97*s,1.84*s,.102]);
 }
 function chair(id,x,z,title){
  const y=sandY(x,z);
  for(const side of [-1,1]){
   const u=x+.661*side;
   for(let j=0;j<2;j++)beam([u,y-.031,z+(j-.5)*.636],[u,y+.487,z-(j-.5)*.348],.085,walnut);
   b(cedar,u,y+.782,z-.233,.104,.841,.093,-.12);
   b(honey,u,y+.702,z,.111,.076,.616);
  }
  for(let i=0;i<5;i++)b(i%2?honey:cedar,x,y+.461,z-.278+i*.135,1.455,.078,.127);
  for(let i=0;i<4;i++)b(i%2?honey:cedar,x,y+.707+i*.147,z-.282-i*.018,1.424,.121,.057,-.119);
  b(0xecc488,x,y+.992,z-.23,1.177,.259,.087,-.12);
  const entry=[x,z+.94];
  seats.push({id,title,position:[x,y+.499,z],entry,yaw:PI,exits:[entry,[x,z+1.22]],radius:1.54,label:'坐下看海'});
  block(x,y-.04,z,1.523,1.24,.746,{seatId:id});shade.push([x+.04,z-.093,.884,.535,.188]);
 }
 for(const [x,z,col] of [[loungeX,loungeZ,vermilion],[-27.5,67,blue],[-39.3,71,ochre]]){
  parasol(x+1.33,z-.44,col);chair(x===loungeX?'mazu-shore':'mazu-shore-'+Math.round(-x),x,z,'海边木椅 · 看海');
  const p=x+1.04,h=sandY(p,z+.518);
  r(cedar,p,h+.187,z+.518,.102,.445,.102);r(honey,p,h+.434,z+.518,.552,.073,.552);
  r(0xebe9cf,p,h+.583,z+.518,.144,.222,.144);r(0x925f36,p,h+.696,z+.518,.123,.007,.123);
  block(p,h,z+.518,.454,.752,.454);
 }
 // Curved sails, sewn panels and a pair of gunwales on the fishing boats.
 // The boat and its cloth use the same scaled, rotated frame at the waterline.
 for(const [x,z,s,yaw,paint] of [[-45,107,1.08,.57,0xcc6a38],[-27,134,1.31,-.25,0xba5c38],[1,126,.86,.81,0x367889],[49,151,1.25,.37,0xb66b44],[-79,151,1.04,.61,0xced9b6]]){
  const co=Math.cos(yaw),si=Math.sin(yaw);
  const P=(a,y,b=0)=>[x+s*(co*a+si*b),sea+y*s,z+s*(co*b-si*a)];
  const skin=(a,b,d,e,color)=>{triangle(a,b,d,color);triangle(a,d,e,color)};
  for(const side of [-1,1]){
   const point=(u,h)=>P(u,h+.18*(u/2.42)**4,side*(.57+.19*h)*(1-Math.abs(u/2.47)**3));
   for(let j=0;j<6;j++){
    const u=(j-3)*.818,v=u+.818;
    skin(point(u,-.24),point(v,-.24),point(v,.34),point(u,.34),0x604436);
    skin(point(u,.34),point(v,.34),point(v,.46),point(u,.46),0xf4d498);
    skin(point(u,.46),point(v,.46),point(v,.61),point(u,.61),paint);
    skin(point(u,.55),point(v,.55),P(v,.55),P(u,.55),0x91603d);
   }
   const sail=(u,f)=>P(side*(.073+u*(1-f*.98)*(side>0?1.612:2.057)),1.02+f*(side>0?3.45:4.67)+.18*u,.32*Math.sin(u*PI)*(1-f)+.146*u);
   for(let i=0;i<4;i++)for(let j=0;j<6;j++){
    const u=i/4,v=(i+1)/4,f=j/6,g=(j+1)/6;
    skin(sail(u,f),sail(u,g),sail(v,g),sail(v,f),side>0?paint:(j%2?0xf1d691:0xffe4a6));
    if(j%2===0)beam(sail(u,f),sail(v,f),.027*s,walnut);
   }
   beam(P(0,5.91),P(side*2.376,.67),.019,rope);
  }
  beam(P(0,.3),P(0,6.03),.072*s,walnut);
  triangle(P(0,6),P(.8,5.81,.04),P(0,5.66),vermilion);
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(cloth,3));geom.setAttribute('color',new T.Float32BufferAttribute(tints,3));geom.computeVertexNormals();
 root.add(new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide})));
 shade.push([playX-1.39,shore(playX)-10.06,.313,.249,.217],[playX,shore(playX)-9.98,1.228,1.013,.136],[playX+1.267,shore(playX)-10.35,.274,.124,.241]);
 softContact(T,root,shade);
 // Clusters of tide-worn granite, higher near the ends of the cove.
 granite(T,root,k,random,low);
 for(let i=0;i<(low?86:167);i++){
  const x=-51+random()*70,d=.56+random()*6.9,z=shore(x)-d,y=sandY(x,z);
  const size=.038+.133*random();
  tree([0xd19365,0xffe8c3,0x986c51,0xead4ad][i%4],x,y+.012,z,size,.048,size*.71,.12,random()*3);
  if(i%5===0)for(let j=0;j<5;j++)tree(0xeb7040,x+.065*Math.sin(j*1.257),y+.016,z+.065*Math.cos(j*1.257),.061,.034,.15,0,j*1.257);
 }
 // A red and white navigation light on a rock, outside the wading area.
 const lx=28,lz=95;
 r(0x8e8272,lx,1.544,lz,5.27,3.1,5.27);
 for(let i=0;i<6;i++)r(i%2?0xe9e6d7:0xb9422f,lx,3.72+i*1.144,lz,3.044-i*.174,1.168,3.044-i*.174);
 r(rail,lx,10.047,lz,3.192,.341,3.192);r(0xffecad,lx,10.934,lz,1.76,1.433,1.76);
 cone(vermilion,lx,12.08,lz,2.87,1.09,2.87);
 for(let i=0;i<8;i++)r(rail,lx+Math.cos(i*PI/4)*.903,10.92,lz+Math.sin(i*PI/4)*.903,.072,1.612,.072);
 for(let i=0;i<4;i++)r(cream,lx,10.29+.14*i,lz,2.75,.021,2.75);
 return flyingKite(T,root,low);
}

function softContact(T,root,patches){
 const pos=[],opacity=[],idx=[];
 for(const [x,z,w,d,strength] of patches){
  const n=14,first=pos.length/3;
  for(let j=0;j<4;j++)for(let i=0;i<n;i++){
   const a=i/n*TAU,s=[.014,.55,.86,1][j],u=x+w*s*Math.cos(a),v=z+d*s*Math.sin(a);
   pos.push(u,sandY(u,v)+.016,v);opacity.push([1,1,.87,0][j]*strength);
   if(j<3){const i0=first+j*n+i,i1=first+j*n+(i+1)%n;idx.push(i0,i1,i1+n,i0,i1+n,i0+n)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('shade',new T.Float32BufferAttribute(opacity,1));g.setIndex(idx);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`
  attribute float shade;varying float a;
  void main(){a=shade;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float a;
  void main(){gl_FragColor=vec4(.071,.031,.012,a);
  #include <colorspace_fragment>
  }`});
 const mesh=new T.Mesh(g,m);mesh.name='沙上伞影';root.add(mesh);
}

function granite(T,root,k,random,low){
 const pos=[],colors=[],idx=[],c=new T.Color();
 function rock(x,y,z,rx,h,rz,tint,spin){
  const n=low?7:10,base=pos.length/3;
  const skew=.37*(random()-.5);
  const radii=[.81,1,.881,.68,.34,.015];
  const heights=[-.31,.18,.517,.809,.954,1.015];
  for(let j=0;j<6;j++)for(let i=0;i<n;i++){
   const a=i*TAU/n+spin+.088*j,R=radii[j]*(.908+.172*random());
   const dx=R*Math.cos(a)+skew*j/5;
   pos.push(x+rx*dx,y+h*(heights[j]+.081*dx+.054*random()),z+rz*R*Math.sin(a));
   c.setHex(tint).multiplyScalar(.681+.062*j+.14*random());colors.push(c.r,c.g,c.b);
   if(j<5){
    const l=base+n*j+i,r=base+n*j+(i+1)%n;
    idx.push(l,l+n,r,r,l+n,r+n);
   }
  }
  for(let j=1;j<n-1;j++)idx.push(base+5*n,base+5*n+j+1,base+5*n+j);
 }
 const gray=[0x9b8980,0xb5a287,0xcebc9e,0x82796d,0xaa937a];
 for(const [x,z,r,h] of [[-62,71,11,7],[-64,83,12,12],[-58,94,9,8],[-57,111,7,4],[29,78,9,6],[31,85,10,7],[29,95,9,6],[42,95,8,3.1],[-25,118,4,2],[14,103,3.2,1.84],[-43,90,2.81,1.64]]){
  const n=low?7:13;
  rock(x,sea-.32,z,r,h,r*.83,gray[3],x*.01);
  for(let i=0;i<n;i++){
   const a=i*2.4,R=r*(.56+random()*.8),u=x+Math.cos(a)*R,v=z+Math.sin(a)*R;
   if(u> -53&&u<21&&v<shore(u)+1.76)continue;
   const t=.12+.39*random();
   rock(u,sea-.22,v,r*t,h*t*1.32,r*t*.873,gray[i%5],a);
  }
 }
 for(const [x,z] of [[-57,63],[-64,77],[27,66],[24,71],[-93,95]]){
  rock(x,sea,z,7.4,8.63,6,0x95876f,0);
  for(let i=0;i<13;i++){
   const a=i*2.4,R=2.3+3.17*random(),s=2.2+random()*3;
   k.tree(i%2?pine:grove,x+.88*Math.sin(a)*R,5.4+random()*1.3,z+Math.cos(a)*R,s,s*.82,s);
  }
 }
 // Vary offshore profiles across the distant horizon.
 for(const [x,z,w,h] of [[107,163,26,7.81],[54,192,17,6.17],[-62,190,21,6.92],[-129,138,27,10.54]]){
  for(let j=0;j<4;j++)rock(x+(j-1)*w*.63,sea-.54,z+random()*4,w*(.73+random()*.35),h*(.54+random()*.61),w*.56,0x708f85,j);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(idx);g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.94,flatShading:true,side:T.DoubleSide}));
 mesh.name='海蚀礁岩与远岬';root.add(mesh);
}

function flyingKite(T,root,low){
 const body=new T.Group();root.add(body);body.name='莲池澳 · 海风纸鸢';
 const v=[],c=[],color=new T.Color();
 for(const side of [-1,1]){
  for(const j of [-1,1]){
   v.push(0,0,-.263,1.43*side,.19,0,0,j>0?1.23:-1.83,0);
   color.setHex(side===j?0xe34b25:0xfcd26b);
   for(let i=0;i<3;i++)c.push(...color.toArray());
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();
 body.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})));
 const stringGeo=new T.BufferGeometry(),line=new T.BufferAttribute(new Float32Array(17*3),3);stringGeo.setAttribute('position',line);
 const string=new T.Line(stringGeo,new T.LineBasicMaterial({color:0x504b38,transparent:true,opacity:.66}));
 string.frustumCulled=false;root.add(string);
 const tail=kit(body,{tints:true});
 for(let i=0;i<10;i++)tail.b(i%2?cream:vermilion,.27*i,-1.806-.17*i,0,.33,.11,.033,0,0,-.53);
 tail.bake();
 const flying=new T.Group(),birds=kit(flying,{tints:true});
 for(let i=0;i<(low?5:9);i++){
  const x=11*Math.sin(i*2.6),y=3.3*Math.cos(i*.96),z=7.3*Math.sin(i);
  for(const side of [-1,1]){
   birds.b(0xfff6dc,x+side*.22,y+.078,z,.503,.042,.168,0,-side*.23,side*(.27+.22*Math.cos(i)));
   birds.b(0x6e7876,x+side*.59,y+.12,z+.076,.32,.026,.102,0,-side*.27,side*(-.162+.22*Math.cos(i)));
  }
 }
 birds.bake();root.add(flying);
 return t=>{
  const x=-16+6*Math.sin(t*.439),y=12.7+1.46*Math.cos(t*.708),z=89+2.34*Math.sin(t*.319);
  body.position.set(x,y,z);body.rotation.set(-.29,.27*Math.cos(t*.431),.35*Math.sin(t*.91));
  for(let i=0;i<17;i++){
   const f=i/16;
   line.setXYZ(i,-26.16+(x+26.16)*f,1.32+(y-1.32)*f-1.26*Math.sin(f*PI),66.56+(z-66.56)*f);
  }
  line.needsUpdate=true;
  flying.position.set(-12+32*Math.cos(t*.146),8.72+Math.sin(t*.54),103+10*Math.sin(t*.146));flying.rotation.y=-t*.146;
 };
}
