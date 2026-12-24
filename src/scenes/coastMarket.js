import {luteBody,craftBevelBox} from './coastInstrumentDetail.js';
import {kit} from './coastKit.js';

// Three original teaching displays for the street: a sectionable fruit, a
// movable garment and an instrument whose soundboard lifts out for inspection.
const umber=0x613326,rose=0xb72e32,jade=0x1b615d,gold=0xf2bc59,ivory=0xffefc6,pi=Math.PI;
const tau=pi*2;

// Narrow leaf blades, ridge, petiole and a low arch away from the stem.
function blade(k,x,y,z,s,d=1){
 const at=(u,v)=>[x+d*u*s,y+s*(.16*Math.sin(pi*u)-.24*u-.08*Math.abs(v)),z+s*(.23*u+Math.sin(pi*u)*v*.239)];
 for(const i of [-1,1])for(let n=0;n<5;n++){
   const a=n/5,b=(n+1)/5;
   k.quad(at(a,0),at(a,i),at(b,i),at(b,0),i===1?0x537a34:0x375f29);
   if(i===1)k.rod(at(a,0),at(b,0),.012*s,0xacc065,4,.008*s,false);
 }
}
export function cluster(k,x,y,z,r,low=false){
 const {orb,rod}=k;
 const m=[x,y+1.79*r,z-.377*r];
 for(const d of [-1,1]){
   const u=x+d*r*1.77;
   rod(m,[u,y+.95*r,z],r*.12,0x6a4625,5,r*.059);
   blade(k,u,y+.95*r,z,1.94*r,d);
   blade(k,u,y+.95*r,z,.99*r,-d);
 }
 for(let i=0;i<5;i++){
   const a=i*2.39,b=Math.sqrt(i)*1.13*r,p=x+Math.sin(a)*b,q=z+Math.cos(a)*b,h=y-i*.126*r;
   const c=[0xc6322b,0xb9312e,0xd6462b,0xb73123,0xcb4f31][i];
   orb(p,h,q,r,1.037*r,.97*r,c,low?7:10,low?4:6);
   rod([p,h+.86*r,q],m,.063*r,0x6a5025,4,.087*r,false);
   const count=low?12:29;
   for(let j=0;j<count;j++){
     const v=j/count*1.66-.72,u=Math.sqrt(1-v*v),a=j*2.399;
     const point=t=>[p+Math.sin(a)*t*u*r,h+1.04*r*v*t,q+Math.cos(a)*u*t*r*.97];
     rod(point(.82),point(1.043),.185*r,j%3?0xee6940:0xb22324,4,.042*r,false);
   }
 }
}
// Irregular cell peaks and the visibly pink inside of the two hinged halves.
// Local origin is the blossom end: rotating the peel does not split the flesh.
function peelShell(T,low,side){
 const a=kit(T,low,1221),rows=low?13:21,cols=low?12:20;
 const p=(u,v,r=1)=>{
   const th=(u-.5)*pi,t=(v-.5)*pi;
   return [side*.423*Math.cos(th)*Math.cos(t)*r,.463+.467*Math.sin(t)*r,.418*Math.sin(th)*Math.cos(t)*r];
 };
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const u=i/cols,v=j/rows,U=(i+1)/cols,V=(j+1)/rows;
   const q=p(u,v),b=p(U,v),c=p(U,V),d=p(u,V),center=p(u+(.32+.36*a.rnd())/cols,v+(.36+.33*a.rnd())/rows,1.02+.037*a.rnd());
   const tone=[0xd23d2e,0xb82426,0xcd3128,0xe85232,0xc5291d][Math.floor(a.rnd()*5)];
   a.tri(q,b,center,tone);a.tri(b,c,center,0xbf2720);a.tri(c,d,center,0xf47346);a.tri(d,q,center,tone);
   a.quad(p(u,v,.935),p(u,V,.935),p(U,V,.935),p(U,v,.935),0xffceb3);
   if(i===0||i===cols-1){
     const x=i===0?0:1;
     a.quad(p(x,v),p(x,V),p(x,V,.935),p(x,v,.935),0xffb08b);
   }
 }
 if(side===-1){
   a.rod([0,.884,0],[-.124,1.153,-.055],.028,0x674228,8,.014);
   a.rod([-.078,1.047,-.034],[.093,1.17,.03],.015,0x7d5838,7,.01);
   blade(a,-.088,1.067,-.03,.512,-1);blade(a,.082,1.17,.03,.419);
 }
 return a.finish().group;
}

// Use a continuous asymmetric, pear-shaped face, deep rounded back and folded
// pegbox rather than the previous pair of overlapping ellipsoids.
export function lute(k,x,y,z,s,part='both'){
 const {local,rod,tri,orb,box}=k;
 local(x,y,z,0,()=>{
   const p=(u,v,w)=>[s*u,s*v,s*w];
   const bar=(a,b,r,c,q=r,n=6)=>rod(p(...a),p(...b),s*r,c,n,s*q,false);
   const ring=[[0,-.372],[.094,-.364],[.218,-.297],[.269,-.211],[.282,-.097],[.268,.012],[.221,.133],[.146,.254],[.084,.368],[.068,.446],[.055,.938]];
   const outline=[...ring,...ring.slice(1).reverse().map(([x,y])=>[-x,y])];
   luteBody(k,s,outline,part);
   for(let i=0;i<outline.length;i++){
     const [a,b]=outline[i],[c,d]=outline[(i+1)%outline.length];
     if(part!=='back')bar([a,b,.061],[c,d,.061],.0046,0x764d2d,.0046,5);
   }
   if(part!=='back'){
     for(let i=0;i<11;i++){
       const t=i/10,h=.016+.855*t*t*.64+.294*t;
       const half=.155-.096*Math.min(1,t*1.7);
       bar([-half,h,.078],[half,h,.078],.009,i<7?0xae7033:ivory,.009,5);
     }
     craftBevelBox(k,0,-.191*s,.081*s,.236*s,.052*s,.032*s,.006*s,'timber',0x805034);
     for(const side of [-1,1]){
       for(let i=0;i<8;i++){
         const f=t=>[side*(.178+.035*Math.cos(t*.47)),-.131+.061*Math.sin(t*.47),.071];
         bar(f(i),f(i+1),.006,umber,.006,4);
       }
       orb(...p(side*.184,-.129,.071),.011*s,.014*s,.011*s,umber,6,3);
     }
     for(let i=0;i<4;i++){
       const q=i-1.5;
       if(part!=='front')bar([.031*q,-.181,.108],[.017*q,.922,.101],.0037,ivory,.0037,4);
       bar([.017*q,.922,.101],[.017*q,.972,.031],.004,ivory,.004,4);
     }
   }
   if(part!=='front'){
     bar([0,.886,0],[0,.969,-.039],.064,umber,.056,8);
     bar([0,.969,-.039],[0,1.036,-.311],.052,0x813922,.069,8);
     for(let i=0;i<4;i++){
       const b=i%2?1:-1,z=-.065-i*.061,y=.971+i*.015;
       bar([0,y,z],[b*.13,y,z],.012,0x674328,.022,6);
       orb(...p(b*.125,y,z),s*.022,s*.024,s*.031,ivory,6,4);
     }
     orb(...p(0,1.046,-.307),.059*s,.054*s,.068*s,gold,8,4);
   }
 });
}
// Relief blossom, gold seams and angled textile folds on a hanging costume,
// not an actor or a reproduction of one particular performance.
function flower(k,x,y,z,r){
 for(let i=0;i<6;i++){
   const t=tau*i/6;
   k.rod([x,y,z],[x+r*Math.cos(t),y+r*Math.sin(t),z],r*.074,i%2?gold:ivory,5,r*.244);
 }
 k.orb(x,y,z+.004,r*.29,r*.29,.011,rose,6,4);
}
function robe(k){
 const {quad,rod,box,orb}=k;
 const edge=(u,h)=>[u*(.337-.127*h),h*1.42,.144+.018*Math.sin(u*19)+.043*Math.cos(u*1.56)];
 for(let i=0;i<26;i++){
   const a=i/13-1,b=(i+1)/13-1;
   for(const [x,y,t] of [[0,.056,jade],[.056,.077,gold],[.077,.441,i%2?rose:0xb0212b],[.441,.454,ivory],[.454,.521,jade],[.521,.54,gold],[.54,1,i%2?0xbc2437:0xcc383a]]){
     quad(edge(a,x),edge(b,x),edge(b,y),edge(a,y),t);
   }
 }
 box(0,.66,0,.353,1.32,.233,rose);
 for(const d of [-1,1]){
   rod([d*.16,1.402,.183],[0,1.192,.214],.033,ivory);
   rod([d*.194,1.414,.187],[0,1.158,.213],.024,jade);
   for(let i=0;i<3;i++)flower(k,d*(.148+i*.029),.277+i*.106,.211,.047);
   for(let i=0;i<4;i++)
     rod([d*(.049+i*.038),.121,.213],[d*(.042+i*.028),.234,.216],.008,gold,4);
 }
 rod([0,.984,.205],[0,.984,.234],.149,gold,20);
 rod([0,.984,.235],[0,.984,.244],.135,jade,20);
 flower(k,0,.984,.25,.102);
 for(let i=-3;i<=3;i++)orb(i*.057,.699,.214,.015,.022,.009,gold,5,3);
 box(0,1.435,0,.501,.056,.112,umber);
 rod([0,1.436,0],[0,1.692,0],.024,gold);
}
function sleeve(T,low,d){
 const a=kit(T,low,556);
 const p=(x,h)=>[d*x,(-.116-.16*x)+h*(.143+.234*x),.115+.018*Math.sin(x*45)];
 for(let i=0;i<15;i++){
   const u=i*.045,v=u+.045;
   a.quad(p(u,-1),p(v,-1),p(v,1),p(u,1),i%2?rose:0xc83642);
   for(const j of [-1,1])a.rod(p(u,j),p(v,j),.012,gold,4,.012,false);
 }
 a.quad(p(.548,-1),p(.648,-1),p(.648,1),p(.548,1),jade);
 for(const x of [.552,.639])a.rod(p(x,-1),p(x,1),.012,gold,5);
 for(let i=-1;i<=1;i++)flower(a,d*.489,-.193+i*.129,.148,.053);
 for(let i=0;i<7;i++){
   const x=.66+.268*i/7,b=x+.039;
   a.quad(p(x,-.95),p(b,-.95),p(b,.95),p(x,.95),i%2?ivory:0xf7dfb4);
 }
 return a.finish().group;
}

export function displays(k,T,low){
 const {box,block,local,rod,orb,plaque}=k;
 const west=(z,fn)=>local(-14.869,0,z,pi/2,fn);
 function plinth(span,h){
   box(0,h*.5,0,span,h,.856,umber);
   box(0,h,0,span+.11,.057,.954,gold);
   k.panel('wood',0,h*.494,.432,span-.071,h*.841,1.3,1.1);
   block(0,0,span+.126,1.011,2.52);
 }
 function pivot(x,y,z,angle){
   const anchor=new T.Group();anchor.position.set(x,y,z);anchor.rotation.y=angle;k.group.add(anchor);return anchor;
 }
 west(10.5,()=>{
   box(0,.38,0,1.28,.76,.78,umber);block(0,0,1.31,.82,1.24);
   box(0,.78,0,1.31,.063,.82,gold);
   plaque('连枝荔枝',0,.517,.419,.89,.23);
   for(const dx of [-.31,.31]){
    rod([dx,.808,0],[dx,.94,0],.204,0xc08748,16,.28);
    for(let j=1;j<4;j++)rod([dx,.81+j*.041,0],[dx,.824+j*.041,0],.201+.027*j,0xe2ad73,16);
    for(let i=0;i<12;i++){
     const a=i*2.39,r=.18*Math.sqrt(i/11),x=dx+r*Math.cos(a),z=r*Math.sin(a),h=1.039-.0085*i;
     rod([dx,1.125,.026],[x,h,z],.007,0x69462e,5);
     orb(x,h,z,.058,.067,.057,i%3?0xb23729:0xca5739,8,5)
    }
    orb(dx+.068,1.127,.031,.102,.015,.044,0x52723e,7,4)
   }
 });
 const wardrobe=pivot(-14.869,1.927,3.5,pi/2);
 west(3.5,()=>{
   plinth(2.49,.426);
   plaque('莆仙戏 · 衣架',0,.264,.478,1.211,.222);
   for(const d of [-1,1]){
     box(d*1.164,1.546,-.18,.073,2.188,.094,umber);
     orb(d*1.164,2.676,-.18,.068,.094,.069,gold,7,5);
   }
   box(0,2.593,-.18,2.71,.082,.135,umber);
   rod([0,2.564,-.18],[0,2.564,.033],.027,umber,6);
   local(0,.885,0,0,()=>robe(k));
 });
 const neckX=-7.28,neckZ=-23.3;
 const interior=pivot(neckX,1.372,neckZ,0);
 local(neckX,0,neckZ,0,()=>{
   plinth(2.253,.805);
   plaque('南琶 · 琴身与弦',0,.529,.456,.974,.297);
   for(const d of [-1,1])rod([d*.204,.804,-.167],[d*.201,1.264,-.172],.027,umber,6);
   box(0,.944,-.094,.484,.107,.253,umber);
 });
 const arms=[],parts=[];
 for(const d of [-1,1]){
   const panel=sleeve(T,low,d);panel.name='莆仙戏 · 展袖';panel.position.set(d*.192,.226,.041);
   wardrobe.add(panel);arms.push(panel);
   const a=kit(T,low,391);
   lute(a,0,0,0,1.138,d<0?'back':'front');
   const part=a.finish().group;part.name=d<0?'南琶 · 背壳':'南琶 · 面板与弦';parts.push(part);interior.add(part);
 }
 let unfold=false,split=false,v=0,m=0;
 let pluck=-1,tail=8;
 const strings=Array.from({length:4},(_,i)=>{
   const q=i-1.5,z=kit(T,low,311+i);
   z.rod([.031*q*1.138,-.181*1.138,.108*1.138],[.017*q*1.138,.922*1.138,.101*1.138],.0044,ivory,5);
   const g=z.finish().group;parts[1].add(g);return g
 });
 const interactions=[
  {title:'一颗荔枝',workbench:['lane','peel'],position:[-13.385,1.65,10.5],target:[-14.39,1.14,10.5],radius:1.88,hint:'走到矮台前，从竹篮里挑一颗。',label:()=>'剥开荔枝'},
  {title:'莆仙戏衣架',position:[-12.979,1.65,3.5],radius:2.18,hint:'进莆仙戏衣铺，面向衣架。',label:()=>'拖动展袖',workbench:['lane','costume'],
   model:{eye:[-12.325,1.78,3.5],at:[-14.869,1.65,3.5],fov:62,portraitFov:94,
    pose(a){this.value=a*100;unfold=v=a;update(0)}}},
  {title:'南琶结构',position:[-7.28,1.65,-21.528],radius:2.32,hint:'面向十音八乐门楼，进左边的南琶结构室。',label:()=>'转琴试弦',workbench:['lane','lute'],
   model:{eye:[-7.28,1.755,-21.51],at:[-7.28,1.69,-23.3],fov:64,portraitFov:86,
    pose(a,l,t,x,g){this.value=a*180/Math.PI;interior.rotation.y=a;split=m=g;update(0)},
    pluck(i){pluck=i;tail=0},tick(dt){tail+=dt;
     const power=Math.sin(tail*92)*Math.exp(-tail*5.9);strings.forEach((s,j)=>{s.position.x=j===pluck?.017*power:0});
     parts[1].position.z=power*.006
    },end(){tail=9;this.tick(0)}}}
 ];
 function update(dt){
   const f=1-Math.exp(-4.3*dt);
   v+=(Number(unfold)-v)*f;m+=(Number(split)-m)*f;
   for(let i=0;i<2;i++){
     const d=i===0?-1:1;
     arms[i].rotation.z=d*(v*.987-.798);
     parts[i].position.x=d*m*.49;
     parts[i].rotation.y=d<0?m*1.061:-m*.174;
   }
 }
 update(0);
 return {update,interactions};
}
