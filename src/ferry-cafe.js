import * as T from 'three';
import {kit,label} from './kit.js';

// The dining room is a game space on the existing public upper deck.
// Everything is in vessel coordinates, including food and pendant lights.
export const dishes=[
 {id:'noodles',title:'莆田卤面',note:'面条裹着海鲜汤汁，撒一点葱花。',after:'面香里有海的鲜味。'},
 {id:'cake',title:'莆田红团',note:'红团印花朝上，揭开垫底的绿叶。',after:'一团软糯，取个团圆的好意头。'},
 {id:'lychee',title:'冰镇荔枝',note:'剥开红壳，露出一颗晶莹的果肉。',after:'清甜多汁，给海上旅程收个尾。'}
];
const dark=0x124441,green=0x296861,wood=0xa96740,oak=0xd39a61,walnut=0x633824;
const linen=0xf6e4b6,cream=0xfff3d3,gold=0xd99e4e,blue=0x184c63,cinnabar=0xb5422f;
const PI=Math.PI;
export function installCafe(vessel,h,seats,live){
 const hall=new T.Group();hall.name='二楼 · 海景餐厅';hall.position.y=h;vessel.add(hall);
 const {b,r,cone,tree,bake,seatTag}=kit(hall,{tints:true});
 const lamp=new T.MeshStandardMaterial({color:0xffe0a2,emissive:0xffb150,emissiveIntensity:.84});
 // Oak planking, two brass borders and a carpet keep the aisle unobstructed.
 for(let j=-14;j<=14;j++){
  b([oak,0xcd8c59,0xbc7849,0xc68455][(j+16)%4],j*.193,.007,-1.51,.19,.012,8.98);
 }
 b(dark,0,.017,-1.52,1.88,.012,9.05);
 for(const side of [-1,1]){
  for(const x of [.83,.878])b(gold,side*x,.025,-1.52,.014,.004,9);
  b(wood,side*2.823,.34,-1.52,.04,.659,9.05);
  b(walnut,side*2.773,.646,-1.52,.15,.057,9.06);
  b(gold,side*2.685,.638,-1.52,.024,.022,9.06);
  b(dark,side*2.815,1.844,-1.52,.062,.328,9.05);
  for(let j=0;j<7;j++){
   const z=-6.04+j*1.437;
   b(wood,side*2.821,1.183,z,.104,1.04,.13);
   b(gold,side*2.757,1.181,z,.029,1.03,.025);
  }
  // Slim valance over the windows. All eight seated sightlines stay clear.
  for(let j=0;j<6;j++)b(gold,side*2.765,1.72,-5.359+j*1.437,.082,.032,1.37);
  b(dark,side*1.923,1.015,-5.974,1.963,2.021,.021);
 }
 for(let j=0;j<5;j++){
  const z=-5.44+j*2.04;
  b(wood,0,1.987,z,5.64,.079,.088);
  for(const s of [-1,1])b(gold,s*1.19,1.943,z,.062,.026,.129);
 }
 for(const seat of seats){
  if(seat.deckIndex!==1)continue;
  const s=Math.sign(seat.x),x=s*1.97,z=seat.z+.771;
  seatTag(seats.indexOf(seat));
  // Headrest piping and a brass sail on the reverse. The inlay shares
  // the same pick ID as its underlying chair.
  const back=seat.z-.43;
  b(wood,seat.x,1.286,back+.126,.832,.057,.164,.07);
  b(gold,seat.x,1.227,back+.039,.764,.015,.012,.07);
  b(dark,seat.x,.949,back+.013,.704,.452,.035,.07);
  b(gold,seat.x,.941,back-.021,.01,.205,.015,.07);
  for(let i=0;i<6;i++)b(0xe6ba76,seat.x+i*.011,1.021-.026*i,back-.026-.002*i,.016+i*.021,.019,.012,.07);
  b(oak,seat.x,.827,back-.035,.26,.017,.014);
  b(gold,seat.x,.789,back-.038,.169,.008,.014);
  seatTag(undefined);
  r(blue,x,.049,z,.438,.072,.438);r(gold,x,.109,z,.16,.10,.16);
  r(walnut,x,.41,z,.099,.611,.099);
  b(walnut,x,.722,z,1.297,.083,.612);b(oak,x,.77,z,1.301,.042,.627);
  b(gold,x-s*.65,.735,z,.014,.027,.599);
  // Each seat has its own woven runner, a blue-rimmed plate and a tea cup.
  b(green,seat.x,.795,z,.579,.009,.55);
  for(const side of [-1,1])b(gold,seat.x+side*.246,.801,z,.009,.003,.53);
  r(cream,seat.x,.806,z,.42,.013,.42);r(blue,seat.x,.814,z,.385,.004,.385);r(cream,seat.x,.817,z,.367,.004,.367);
  r(blue,x+s*.329,.801,z-.094,.131,.018,.131);
  r(cream,x+s*.329,.856,z-.094,.092,.102,.092);
  r(blue,x+s*.329,.896,z-.094,.095,.009,.095);
  r(0x994a26,x+s*.329,.908,z-.094,.076,.005,.076);
  b(walnut,x+s*.118,.816,z,.048,.028,.136);
  for(const j of [0,.024])b(0x6f2f1b,x+s*(.104+j),.836,z,.011,.012,.305);
  // Small flowers on the sill, away from the food.
  const vx=s*2.477;
  r(dark,vx,.872,z+.165,.112,.168,.112);
  for(const j of [-1,0,1]){
   const u=vx+j*.042,y=1.05-.039*Math.abs(j);
   r(green,u,y-.06,z+.165,.008,.14,.008);
   tree(j?gold:cinnabar,u,y,z+.165,.075,.073,.08);
  }
  r(walnut,x,1.881,z,.021,.225,.021);
  cone(0xc58a42,x,1.724,z,.31,.185,.31);
  r(lamp,x,1.631,z,.288,.042,.288);
 }
 // A crafted end wall with portholes and the outline of two sailing junks.
 b(dark,0,1.005,2.947,5.63,2,.031);
 for(let j=-18;j<=18;j++){
  if(Math.abs(j)<=7)continue;
  b(j%2===0?wood:oak,j*.148,1.005,2.902,.119,1.985,.059);
 }
 for(const x of [-1.885,1.885]){
  for(const [col,d,z] of [[walnut,.886,2.844],[gold,.807,2.819],[green,.734,2.789],[blue,.696,2.77]])r(col,x,1.296,z,d,.032,d,PI/2);
  r(0xffc573,x+.121,1.425,2.74,.197,.023,.197,PI/2);
  b(gold,x,1.295,2.731,.014,.34,.021);
  for(let i=0;i<7;i++)b(linen,x-.014*i,1.427-i*.039,2.72,.029+i*.029,.034,.02);
  b(wood,x,1.139,2.728,.334,.049,.031);
  for(let j=0;j<2;j++)b(0x6dadab,x,1.081-.04*j,2.727,.393-j*.14,.012,.023);
 }
 for(const y of [1.06,1.65])b(gold,0,y,2.855,2.04,.032,.031);
 label(hall,'湄 洲 海 味',0,1.369,2.858,1.986,.447,PI,'#ffdf9e','#124441','serif');
 label(hall,'忠 湄 轮 渡   ·   海 景 餐 厅',0,.83,2.858,1.93,.202,PI,'#fbdb9a','#124441');
 // Unroofed stern viewing edge, with a toe rail and a continuous handrail.
 for(let j=-15;j<=12;j++)b(j%2?wood:oak,j*.2,.022,-7.389,.193,.039,2.43);
 for(const side of [-1,1]){
  b(walnut,side*1.638,1.018,-8.708,1.628,.071,.097);
  b(walnut,side*1.679,.105,-8.708,1.637,.155,.094);
 }
 b(walnut,0,1.018,-8.708,1.676,.071,.097);
 b(walnut,0,.105,-8.708,1.814,.155,.094);
 b(gold,0,.811,-8.685,4.96,.024,.033);
 b(walnut,-3.095,.978,-7.394,.092,.065,2.632);
 for(const z of [-8.66,-7.427,-6.151])b(dark,-3.096,.49,z,.046,.97,.045);
 bake();
 if(!live)return null;
 return serving(hall);
}

function serving(hall){
 const tray=new T.Group();hall.add(tray);tray.name='船上餐点';tray.visible=false;
 const bowls=dishes.map((dish,index)=>{
  const g=new T.Group();g.name=dish.title;tray.add(g);
  const {r,b,tree,bake}=kit(g,{tints:true});
  if(index===0){
   for(const [rad,y,h,c] of [[.211,.014,.025,blue],[.244,.034,.048,cream],[.315,.063,.045,cream],[.317,.085,.009,blue],[.331,.095,.012,cream],[.297,.102,.003,0xc47439]])r(c,0,y,0,rad,h,rad);
   for(let j=0;j<3;j++)b(blue,0,.07,.155,.06,.004,.005,j*.035,0,.22*j);
  }else if(index===1){
   for(let i=0;i<3;i++)tree(i%2?green:0x547f41,0,.009,0,.35,.018,.173,0,i*1.05);
  }
  bake();
  const portions=[];
  for(let j=0;j<3;j++){
   const part=new T.Group();g.add(part);portions.push(part);
   const {tree,b,r,bake}=kit(part,{tints:true});
   const angle=j*PI*2/3,x=Math.sin(angle)*.079,z=Math.cos(angle)*.079;
   if(index===0){
    for(let i=0;i<19;i++){
     const t=i*.65;
     tree(i%3?0xffdf88:0xffecaa,x+.041*Math.cos(t),.112+.007*Math.cos(i),z+.036*Math.sin(t),.072,.017,.026,0,t,0);
    }
    for(let i=0;i<7;i++)b(0x5b9f54,x+.051*Math.cos(i),.123,z+.056*Math.sin(i),.022,.013,.014,0,i,0);
    for(let i=0;i<3;i++)tree(0xf69762,x+.024*Math.sin(i*1.1),.134,z+.025*Math.cos(i*1.1),.04,.024,.037);
   }else if(index===1){
    r(cinnabar,x,.043,z,.132,.055,.132);tree(0xe3513d,x,.069,z,.128,.039,.129);
    for(let i=0;i<7;i++)tree(0xff8864,x+Math.sin(i*.897)*.039,.081,z+Math.cos(i*.897)*.039,.024,.008,.029,0,i*.897);
    r(gold,x,.089,z,.016,.003,.016);
   }else{
    for(const k of [-1,1]){
     const u=x+k*.049*Math.cos(angle),v=z-k*.049*Math.sin(angle);
     tree(k===1?0xc92c1f:0xee5b33,u,.064,v,.113,.107,.113);
     for(let i=0;i<22;i++){
      const a=i*2.4,t=i/22,rad=.053*Math.sqrt(1-t*t);
      tree(i%2?0xef7842:0xa62f1e,u+Math.cos(a)*rad,.064+.053*t,v+Math.sin(a)*rad,.014,.015,.014);
     }
     tree(0x51773a,u,.122,v,.104,.018,.038,0,angle,.1);
    }
    tree(0xfff1d7,x*.64,.142,z*.64,.086,.084,.085);
   }
   bake();
  }
  return {g,portions};
 });
 let active=null,bites=0,anim=0;
 function clear(){active=null;tray.visible=false;anim=bites=0}
 function order(id,seat){
  const i=dishes.findIndex(d=>d.id===id);
  if(i<0||seat?.deckIndex!==1)return false;
  bowls.forEach(({g})=>g.visible=false);
  active=bowls[i];active.g.visible=tray.visible=true;
  tray.position.set(seat.x,.819,seat.z+.771);
  for(const part of active.portions){part.visible=true;part.position.set(0,0,0);part.scale.setScalar(1)}
  bites=anim=0;return true;
 }
 function taste(){
  if(!active||bites>=3||anim>0)return false;
  anim=.54;bites++;return true;
 }
 function update(dt){
  if(!active||anim<=0)return;
  const p=active.portions[bites-1];
  anim=Math.max(0,anim-dt);
  const f=1-anim/.54;
  p.position.set(0,.146*Math.sin(PI*.74*f),-.147*f);p.scale.setScalar(1-f*f);
  if(!anim)p.visible=false;
 }
 return {clear,order,taste,update,get id(){return active?dishes[bowls.indexOf(active)].id:null},get bites(){return bites},get busy(){return anim>0}};
}
