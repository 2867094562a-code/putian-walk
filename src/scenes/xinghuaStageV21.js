import {kit} from './coastKit.js';
import {gongPlate} from './coastInstrumentDetail.js';
import {lute} from './coastMarket.js';

const gold=0xf1bd60,ink=0x2b2226,ivory=0xffebcd,wood=0x73442e,red=0xc33a2a;
const sides=[-1,1];
// Three original costume miniatures, not a reproduction of a named show.
// Pleats flare independently below the waist; sleeves bend at the elbows.
function figure(k,style,low,T,hinges){
 const {rod,orb,box,quad}=k;
 const coat=[0x317270,0xbb2f37,0x433b69][style],piping=[0x9ddac5,0xffb4a2,0xb1afdc][style];
 const skirt=(h,r,i,n)=>{const a=i*2*Math.PI/n,f=i%2?.953:1.035;return [r*f*Math.sin(a),h,r*.818*f*Math.cos(a)]};
 const n=low?16:30,levels=[[.11,.456],[.16,.448],[.201,.441],[.728,.294],[.85,.26],[.92,.266],[1.231,.345],[1.286,.24]];
 for(let j=1;j<levels.length;j++)for(let i=0;i<n;i++){
  const a=(l,o)=>skirt(...levels[l],i+o,n);
  quad(a(j-1,0),a(j-1,1),a(j,1),a(j,0),j===1||j===5?gold:j===2?piping:coat);
 }
 const face=style===2?0xe7ab80:0xffd8b7;
 rod([0,1.194,0],[0,1.45,0],.145,ivory,10);
 orb(0,1.589,-.021,.259,.297,.236,ink,14,9);
 orb(0,1.531,.056,.224,.254,.223,face,16,10);
 for(const s of sides){
  orb(s*.124,.076,.094,.106,.069,.214,ink);
  rod([s*.203,1.265,.122],[-s*.088,.957,.228],.03,ivory,6);
  rod([s*.177,1.25,.148],[-s*.103,.958,.241],.012,gold,5);
  const limb=kit(T,low,192+s);
  const up=style===0?s>0:style===2?s<0:s>0;
  const hand=[s*(style===1?.617:.57),up?(style===1?1.368:1.531):.922,.324];
  const elbow=[s*.492,up?1.154:.992,.104];
  limb.rod([s*.248,1.164,-.009],elbow,.137,coat,10,.152);
  limb.rod(elbow,hand,.154,coat,10,.169);
  limb.rod(hand,[hand[0],hand[1]-.101,.345],.168,piping,9,.164);
  limb.orb(hand[0],hand[1],.451,.069,.092,.076,face);
  const tail=[hand[0]+s*.048,hand[1]-(up?.603:.4),.36];
  limb.rod([hand[0],hand[1]-.078,.342],tail,.145,ivory,9,.082);

  const sleeve=limb.finish().group;
  const pivot=new T.Group();pivot.position.set(s*.248,1.164,-.009);
  sleeve.position.copy(pivot.position).multiplyScalar(-1);pivot.add(sleeve);
  hinges.push(pivot);
  for(let j=0;j<3;j++){
   const y=j*.153+.321;
   orb(s*(.229-j*.026),y,.236-j*.013,.024,.027,.024,gold);
  }
  rod([s*.043,1.603,.269],[s*.151,1.632,.224],.013,ink,5,.009);
  rod([s*.053,1.551,.276],[s*.142,1.568,.235],.014,ink,6,.009);
  orb(s*.092,1.551,.259,.015,.022,.014,ink);
  orb(s*.122,1.499,.239,.044,.029,.013,0xe79579);
  if(style===1){
   orb(s*.245,1.68,.043,.083,.122,.083,0x337a84);
   for(let j=0;j<4;j++)orb(s*.247,1.592-j*.072,.092,.029,.041,.028,j%2?gold:ivory);
  }
 }
 orb(0,1.442,.267,.045,.015,.015,red);
 for(let j=0;j<4;j++)orb(0,.353+j*.174,.32-j*.034,.035,.039,.019,gold);
 if(style===2){
  rod([0,1.455,.241],[0,1.009,.322],.14,ink,9,.052);
  for(const s of sides)rod([s*.133,1.44,.215],[s*.177,1.193,.301],.046,ink,6,.013);
 }
 rod([0,1.739,0],[0,1.918,0],.254,style===1?gold:ink,14,.199);
 rod([0,1.745,0],[0,1.782,0],.263,gold,16);
 if(style===1){
  for(let i=-3;i<=3;i++){
   const a=i*.423,u=.28*Math.sin(a),v=1.806+.239*Math.cos(a);
   rod([u*.68,1.753,.066],[u,v,.107],.031,gold,6);
   orb(u,v,.11,.066,.073,.058,i%2?red:0x278880,8,5);
   orb(u,v,.158,.028,.028,.018,ivory);
  }
 }else{
  for(const s of sides)rod([s*.141,1.817,0],[s*.499,style===2?1.904:1.777,-.072],.031,ink,6,.057);
  box(0,1.933,-.044,.289,.159,.249,ink);
  orb(0,1.866,.226,.047,.054,.047,gold);
 }
}
export function actor(T,low,style=1){
 const k=kit(T,low,87+style),hinges=[];figure(k,style,low,T,hinges);
 const body=k.finish().group;body.add(...hinges);body.name='莆仙戏 · 戏衣身段';
 const pose=t=>{
  const beat=Math.sin(Math.PI*t),wave=Math.sin(2*Math.PI*t)*beat;
  body.rotation.y=wave*.61;body.position.x=wave*.082;
  hinges[0].rotation.z=-beat*.56-wave*.28;
  hinges[1].rotation.z=beat*.31-wave*.23;
 };
 return {body,pose}
}
export function stageFigures(k,low){
 const {box,local,rod,panel}=k;
 box(0,2.481,-35.216,8.71,3.42,.115,wood);
 panel('lattice',0,2.494,-35.149,8.513,3.213,7,3);
 for(const i of [-1,0,1])local(i*1.884,.775,-(i===0?33.556:33.931),-i*.258,()=>{
  rod([0,0,0],[0,.084,0],.605,ink,18);
  rod([0,.084,0],[0,.104,0],.58,gold,18);
  // Articulated figures are attached separately at this plinth in streetActions.
 });
}
const stops=[
 {name:'南琶',z:-30.12,id:'strings',label:'弹奏南琶'},
 {name:'云锣',z:-34.12,id:'gong',label:'敲响云锣'}
];
export function musicGallery(k,low){
 const {local,rod,box,panel,plaque,block}=k;
 // In each bay (-29.12 / -31.12 / -33.12 / -35.12 are the actual portico
 // posts), listeners have a clear line to the instrument between the posts.
 local(8.691,0,-32.12,-Math.PI/2,()=>{
  box(0,3.172,-.037,2.355,.547,.127,wood);
  plaque('十音八乐',0,3.172,.061,2.201,.475,'#ffecb7','#244a43');
 });
 for(const {name,z} of stops)local(10.642,0,z,-Math.PI/2,()=>{
  box(0,.796,0,1.739,.088,.796,wood);
  box(0,.648,0,1.628,.218,.72,0x532d25);
  panel('cloud',0,.642,.366,1.553,.169,2,1);
  for(const s of sides)for(const t of sides)box(s*.722,.28,t*.297,.094,.56,.101,wood);
  block(0,0,1.75,.819,2.555);
  plaque(name,0,2.788,-.393,1.002,.293);
  if(name==='南琶'){
   box(0,.881,0,.62,.082,.437,ink);
   lute(k,0,1.313,.032,1.058);
   for(const s of sides)box(s*.181,.972,.133,.046,.102,.083,gold);
  }else{
   // Three rows of three, topped by a single central suspended plate.
   for(const s of sides)box(s*.642,1.643,0,.062,1.606,.097,wood);
   for(let j=0;j<=4;j++)box(0,.885+j*.381,0,j===4?.83:1.396,.045,.082,wood);
   for(const s of sides)rod([s*.642,2.028,0],[s*.316,2.405,0],.03,wood,6);
   for(let j=0;j<4;j++)for(const i of (j===3?[0]:[-1,0,1])){
    const a=i*.415,b=1.075+j*.381,r=.154-j*.007;
    for(const t of sides)rod([a+t*r*.46,b+r*.832,0],[a+t*.125,b+.184,0],.006,gold,4);
    gongPlate(k,a,b,0,r,low,true);
   }
  }
 });
 return stops.map(({name,z,id,label})=>({
  title:'右廊 · '+name,position:[9.42,1.65,z],target:[10.12,1.42,z],radius:1.64,
  hint:'面对莆仙戏台，向右走到廊下的'+name+'前。',workbench:['music',id],label,activate:()=>label
 }));
}
