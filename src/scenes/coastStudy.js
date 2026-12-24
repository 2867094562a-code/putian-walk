import {kit} from './coastKit.js';
// Two visitor-operated teaching props. The moving parts never displace a statue
// or make a visitor touch a piece of historic fabric.
const red=0xb43b29,wood=0x663724,gold=0xd79842,jade=0x256764,ivory=0xffdf98;
export function study(k,T,low){
 const {box,rod,block,local,panel,plaque}=k;
 let open=false,unfurled=true,exploded=0,sheet=1;
 const ship=kit(T,low,1573),cloth=kit(T,low,4592);
 // A broadside hull visible between the balusters. The sail battens are attached
 // to the cloth; a fixed mast, yard and rigging remain when the sail is furled.
 for(let i=0;i<20;i++){
   const h=i=>Math.pow(Math.abs(i/10-1),2);
   const p=(j,d,s)=>[(j-10)*.411*(.85+.15*d),d*.789+h(j)*(.328+.373*d),s*(.55+.28*d)*(1-h(j))];
   for(const s of [-1,1]){
     ship.quad(p(i,0,s),p(i+1,0,s),p(i+1,1,s),p(i,1,s),i%2?0x753724:0x813e24);
     ship.rod(p(i,1,s),p(i+1,1,s),.068,gold,5,.068,false);
   }
   ship.quad(p(i,1,-1),p(i,1,1),p(i+1,1,1),p(i+1,1,-1),wood);
 }
 ship.rod([-.73,.76,0],[-.73,6.99,0],.118,wood,9,.067);
 ship.rod([-.73,6.78,0],[3.3,1.19,0],.018,wood,5);
 ship.rod([-.73,6.78,0],[-3.72,1.253,0],.018,wood,5);
 ship.tri([-.73,6.91,0],[-.73,6.39,0],[.624,6.749,.15],red);
 for(const side of [-1,1]){
   const f=(t,u)=>[-.73+side*(.14+u*(side>0?3.77:2.55)*(1-.83*t)),.018+t*(side>0?4.97:4.29)+.175*u,.093+.54*Math.sin(u*Math.PI)*(1.1-.46*t)];
   for(let j=0;j<7;j++){
     for(let i=0;i<8;i++){
       const a=f(j/7,i/8),b=f(j/7,(i+1)/8);
       cloth.quad(a,b,f((j+1)/7,(i+1)/8),f((j+1)/7,i/8),side>0?(j%2?0xc65837:0xb94628):j%2?0xffebbd:0xffda92);
       cloth.rod(a,b,.023,wood,4,.023,false);
     }
   }
 }
 const sail=cloth.finish().group;
 sail.position.y=1.27;sail.name='张帆 · 活动帆布';
 const vessel=ship.finish().group;vessel.add(sail);
 vessel.rotation.y=-Math.PI/2;vessel.name='木栈道 · 海船模型';k.group.add(vessel);
 const winch=kit(T,low,5434);
 for(let i=0;i<12;i++){
   const pt=(j,r)=>[r*Math.cos(j*Math.PI/6),r*Math.sin(j*Math.PI/6),0];
   winch.rod(pt(i,.336),pt(i+1,.336),.047,i%3?wood:gold,8);
   if(i%2===0)winch.rod([0,0,0],pt(i,.453),.026,wood,7,.037);
 }
 winch.rod([0,0,-.153],[0,0,.088],.102,gold,10);
 winch.rod([0,.331,0],[0,.331,.174],.046,gold,7);
 const wheel=winch.finish().group;
 wheel.position.set(20.573,3.717,-11.89);wheel.rotation.order='YXZ';wheel.rotation.y=-Math.PI/2;
 k.group.add(wheel);
 box(20.802,3.044,-11.89,.241,1.23,.21,wood);
 box(20.802,2.489,-11.89,.46,.153,.842,wood);
 block(20.696,-11.89,.689,.896,1.81,2.4);
 // Sectional study model in the rear gallery. Display plinth and layers remain
 // inside the same collision footprint whether assembled or exploded.
 const x=1.649,z=-33.54;
 local(x,2.477,z,0,()=>{
   box(0,.387,0,1.874,.766,1.208,wood);
   box(0,.825,0,2.079,.113,1.343,gold);
   panel('cloud',0,.474,.614,1.751,.412,3,1);
   plaque('屋架分解',0,.462,.706,.865,.268);
   box(0,.935,0,1.757,.108,.97,0xdac6a0);block(0,0,2.061,1.371,3.45);
 });
 const stack=[];
 for(let layer=0;layer<=2;layer++){
   const a=kit(T,low,layer+321);
   if(layer===0){
     for(const s of [-1,1])for(let i=-1.5;i<2;i++){
       const u=i*.484;
       a.rod([u,0,s*.341],[u,.476,s*.341],.042,red,8);
       a.rod([u,0,s*.341],[u,.066,s*.341],.064,0xb7af97,8);
       a.box(u,.417,s*.341,.147,.044,.094,gold);
     }
   }else if(layer===1){
     for(const s of [-1,1]){
       a.box(0,.51,s*.34,1.711,.072,.089,jade);
       for(let i=-1.5;i<2;i++){
         const u=i*.484;
         a.box(u,.571,s*.34,.223,.048,.079,red);
         a.box(u,.626,s*.34,.087,.067,.267,wood);
         a.box(u,.67,s*.34,.284,.056,.091,gold);
         a.box(u,.724,0,.077,.068,1.074,jade);
       }
     }
   }else{
     for(const s of [-1,1])for(let i=0;i<29;i++){
       const f=(u,v)=>[u*.983,.758+.362*(1-v)+.087*u**4,s*v*.607];
       const u=i/14.5-1,v=(i+1)/14.5-1;
       a.quad(f(u,0),f(u,1),f(v,1),f(v,0),0x526962);
       a.rod(f(u,0),f(u,1),.012,0x93a08b,4);
       a.rod(f(u,1),f(v,1),.022,gold,4);
       if(s===1)a.rod(f(u,0),f(v,0),.034,red,5);
     }
   }
   const g=a.finish().group;
   g.name=['缩尺屋架 · 立柱','缩尺屋架 · 梁架','缩尺屋架 · 瓦顶'][layer];
   g.position.set(x,3.469,z);k.group.add(g);stack.push(g);
 }
 return {
   interactions:[
    {title:'栈道帆船',position:[19.02,4.05,-11.89],radius:3.74,hint:'出殿后，沿面对大殿右手边的临海木栈道，找到木轮，转身面向海面。',label:()=>unfurled?'转轮收帆':'转轮升帆',activate(){unfurled=!unfurled;return unfurled?'帆面张开，帆骨随之升起':'帆布已收拢，桅杆和索具仍在原处'}},
    {title:'廊下屋架',position:[1.65,4.05,-30.17],radius:3.4,hint:'从殿外绕到后方长廊，正对「海上长廊」下方的屋架模型。',label:()=>open?'合拢屋架':'拆看屋架',activate(){open=!open;return open?'下看柱子，中看梁架，上看瓦顶':'柱、梁、瓦顶重新合拢'}}
   ],
   update(dt,time){
     const f=1-Math.exp(-3.3*dt);
     exploded+=(Number(open)-exploded)*f;
     sheet+=(Number(unfurled)-sheet)*f;
     wheel.rotation.z=sheet*5.027;
     vessel.position.set(29.42,-1.653+.08*Math.sin(time*.96),-7.65+.481*Math.sin(time*.35));
     vessel.rotation.z=.028*Math.sin(time*.93);
     sail.scale.y=.043+sheet*.957;
     for(let i=0;i<3;i++)stack[i].position.y=3.469+i*.504*exploded;
   }
 };
}
