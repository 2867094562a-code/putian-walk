import {interpolate} from './mazuStonePortrait.js';
import {moulding} from './mazuStoneMantle.js';

const pi=Math.PI,tau=pi*2;
const g=(x,r)=>Math.exp(-((x/r)**2));
const clamp=x=>Math.min(1,Math.max(0,x));

// The broad front fold is continuous across the arm and down to the hem.
// Sections run across the drapery. The last four roll over the elbow.
// https://www.china8m.com/34098.html
export function stoneSleeves({patch,section,orb,low,stone,pale,lit}){
 for(const s of [-1,1]){
  const right=s===1;
  const drape=right?[
   [1.58,.958,1.02,1.781,.28],[2.412,1.134,1.079,1.603,.223],[3.354,1.089,1.083,1.48,.274],
   [4.964,.931,.995,1.328,.312],[6.67,.894,.914,1.183,.41],[7.577,.75,.868,1.182,.506],
   [8.549,.594,.754,1.306,.359],[9.35,.527,.736,1.339,.127],[9.705,.248,.497,1.274,.15]
  ]:[
   [1.866,.48,.509,-1.381,.239],[3.37,.631,.854,-1.257,.217],[5.75,.636,.919,-1.247,.322],
   [7.218,.648,1.127,-1.291,.406],[8.172,.589,.924,-1.298,.254],[9.276,.484,.748,-1.397,.078],[9.715,.171,.383,-1.277,.105]
  ];
  section(drape,stone,low?32:54,33,([u,v,d],a)=>{
   const w=.5+.5*Math.cos(10*a+v*.423);
   const f=(.056-.099*w*w)*(.957-.629*clamp((v-7.5)*1.15));
   return [u+f*Math.sin(a),v,d+f*Math.cos(a),.994-.189*w*w];
  });
  // The armband carries a repeating leaf cut. Fit it to the changing
  // radius of the upper arm and recess it just below the shoulder cape.
  section([[8.147,.48,.639,1.333*s,.341],[8.253,.601,.794,1.321*s,.348],
   [8.314,.641,.844,1.319*s,.338],[8.553,.639,.841,1.332*s,.312],
   [8.691,.615,.813,1.336*s,.282],[8.746,.55,.736,1.346*s,.266]],pale,
   low?40:72,low?12:19,([x,y,z],a,t)=>{
    const ornament=(.5+.5*Math.sin(a*12+2*t))*g(t-.533,.115);
    const f=.032*(g(t-.314,.046)+g(t-.783,.043))+.048*ornament;
    return [x+f*Math.sin(a),y-.244*s*Math.sin(a),z+f*Math.cos(a),
     .969-.18*g(t-.368,.053)-.16*g(t-.743,.034)+.082*ornament];
   });
  // The inner sleeve ends below the carved outer layer. A line inset
  // between two ridges keeps the wrist legible even under flat light.
  const arm=right?[[1.24,7.617,.837],[.949,7.69,1.061],[.342,7.623,1.322],[-.177,7.639,1.504]]:
   [[-1.281,7.427,.721],[-1.347,7.338,1.211],[-1.267,7.273,1.411],[-1.075,7.261,1.561]];
  const cuff=(a,t)=>{
   const [x,y,z]=interpolate(arm,t);
   const [u,,v]=interpolate(arm,t-.003),[q,,r]=interpolate(arm,t+.003);
   const angle=Math.atan2(r-v,q-u);
   const band=g(t-.799,.041)+.51*g(t-.949,.023);
   const w=.485-.173*t+.017*Math.sin(5*a*tau)+.039*band;
   const d=w*Math.sin(tau*a);
   return [x-d*Math.sin(angle),y+w*Math.cos(a*tau),z+d*Math.cos(angle),
    .983-.169*g(t-.883,.027)-.077*g(t-.982,.024)+.041*band];
  };
  patch(low?20:32,low?16:28,cuff,pale,true);
  const p=arm[3],q=arm[2];
  patch(low?20:32,7,(a,t)=>{
   const rim=cuff(a,1),fall=.993*t**1.51,lip=.024*Math.sin(t*pi);
   return [...p.map((v,i)=>rim[i]*(1-fall)+(v*.76+q[i]*.24)*fall+(v-q[i])*lip),1-.382*fall];
  },stone,true);
  orb(...arm[0],.495,.473,.509,stone,13,7);
 }
 // y, inner x/z, outer x/z, bulge, rise towards the outer elbow
 const shawl=[
  [1.31,1.381,2.428,3.296,.562,.034,.112],[1.744,1.264,2.101,3.018,.514,.053,.232],
  [2.37,.989,1.784,2.776,.577,.09,.179],[3.331,.781,1.539,2.562,.633,.126,.157],
  [4.872,.479,1.452,2.343,.638,.148,.142],[6.086,.232,1.487,2.11,.66,.172,.119],
  [6.954,.027,1.659,1.959,.767,.194,.095],[7.387,-.064,1.832,1.859,.81,.161,.107],
  [7.633,-.089,1.861,1.775,.863,.153,.108],[7.84,-.073,1.757,1.734,.797,.138,.154],
  [8.001,-.024,1.506,1.682,.592,.121,.191],[7.971,.117,1.261,1.624,.463,.095,.245],
  [7.713,.238,.989,1.451,.316,.064,.138]
 ];
 // Cut the joints into the actual folds. Reserve rows for the lip of
 // each incision, removing the need for intersecting lines over ridges.
 const joints=[.143,.213,.281,.353,.417,.49,.564];
 const rows=[0,.036,.074,.11];
 for(const t of joints)rows.push(t-.005,t,t+.005,t+.032);
 for(let j=1;j<=(low?19:33);j++)rows.push(.596+.404*j/(low?19:33));
 const fold=(u,t)=>{
  const [y,l,d,r,b,bulge,rise]=interpolate(shawl,t);
  const f=u+.024*Math.sin(2.83*t)*Math.sin(pi*u);
  const v=5.9*f-.046+.061*Math.sin(2*pi*f+3*t);
  const crest=(v-Math.floor(v))**1.26;
  const channel=g(Math.sin(pi*v),.243);
  const welt=g(f-.024,.014)+g(f-.906,.012)+g(f-.988,.015);
  const seam=joints.some(v=>Math.abs(t-v)<.001);
  const relief=.077*(.402-crest)-.019*channel+.036*welt-(seam?.006:0);
  const bend=pi*clamp((t-.66)/.354);
  const h=y+rise*u+.043*Math.sin(pi*u)+relief*Math.sin(bend);
  return [l+(r-l)*u+.052*relief*u,h,
   d+(b-d)*u**1.834+bulge*Math.sin(pi*u)+relief*Math.cos(bend)+.208*(1-u)*(1-t)**4,
   1.011-.071*crest-.172*channel+.038*welt-(seam?.239:0)];
 };
 patch(low?46:76,rows.length-1,(u,t)=>fold(u,rows[Math.round(t*(rows.length-1))]),pale);
 // Turn both free edges back into the main robe. The lower light line
 // should continue to read in profile, including from below the elbow.
 for(const side of [0,1]){
  patch(6,low?30:53,(u,t)=>{
   const [x,y,z]=fold(side,t),v=side?u:1-u;
   return [x+.51*v*(side?-1:1),y-.171*v,z-.527*v-.042*Math.sin(pi*2*v),.916-.238*v];
  },stone);
 }
 const stripe=moulding(patch,low,fold,2,8.5);
 for(const a of [.018,.883,.961]){
  stripe(t=>[a,.047+.623*t],.027,.026,lit,47);
 }
 // The other sleeve drops straight down from beneath the lower palm.
 const left=[
  [1.658,-2.121,.962,-1.167,1.558],[2.68,-1.968,.867,-.929,1.414],
  [4.041,-1.852,.776,-.828,1.266],[5.884,-1.85,.818,-.763,1.259],
  [6.837,-1.875,1.089,-.744,1.461],[7.234,-1.864,1.344,-.977,1.68],
  [7.497,-1.774,1.153,-1.071,1.363],[7.642,-1.631,.805,-1.193,.942]
 ];
 const panel=(u,t)=>{
  const [y,l,d,r,b]=interpolate(left,t),a=4*u-.089;
  const inset=g(Math.sin(pi*a),.399);
  const depth=d+(b-d)*u+.181*Math.sin(pi*u)-.074*inset;
  return [l+(r-l)*u,y-.123*u*t,depth,1-.209*inset];
 };
 patch(low?26:42,low?21:35,panel,pale);
 for(const i of [0,1]){
  patch(4,24,(u,t)=>{
   const [x,y,z]=panel(i,t),a=i?u:1-u;
   return [x+(i?-.28:.393)*a,y-.132*a,z-.634*a,.852-.173*a];
  },stone);
 }
}

// Centre apron, inverted folds and the ties below the ruyi. Use the exact
// section of the dress as a support, from hem row 1 to waist row 8.
export function stoneApron({hem,patch,orb,low,pale,stone,lit}){
 const apron=(u,t)=>{
  const k=clamp(t),width=.34+.561*(1-k)**1.743;
  const a=width*u-.192*(1-k);
  const [x,y,z]=hem(a,(1+7*k)/16);
  const edge=Math.abs(u);
  const fold=.122*g(u-.073-.073*Math.sin(5*k),.183)-.038*g(u+.124,.14);
  const roll=.046*g(edge-.943,.038)-.034*g(edge-.853,.027);
  const foot=g(k,.078);
  return [x*(1-.024*foot),y+.029*g(u-.06,.274)+foot*(.046*Math.sin(9*u)-.043),
   z+.106+fold+roll-.044*edge**4-.141*foot,
   1-.194*g(edge-.853,.044)-.139*g(u+.124,.106)-.163*g(k-1,.052)];
 };
 patch(low?32:66,low?29:47,(u,t)=>apron(u*2-1,t),pale);
 // Turn the foot into the rock ledge below the visible lip.
 patch(low?32:66,6,(u,t)=>{
  const [x,y,z]=apron(2*u-1,0);
  return [x*(1-.128*t),y-.37*t+.041*Math.sin(x*5.6)*t,z-.138*t*t-.029*t,.975-.096*t];
 },stone);
 const ridge=moulding(patch,low,apron,1.13,6.36);
 for(const s of [-1,1]){
  patch(5,24,(u,t)=>{
   const [x,y,z]=apron(s,t),v=s>0?u:1-u;
   return [x-s*.207*v,y-.016*v,z-.362*v,.79];
  },stone);
  // Each pair converges on the raised centre seam. The broader interval
  // at the foot fans out with the changing radius of the stone.
  for(let i=0;i<6;i++){
   const top=.221+i*.083,width=.761-.029*i;
   const path=(t,d)=>[s*(.086+width*t),top-t*(.219-.011*i)+.032*Math.sin(pi*t)+d,
    .73+.27*Math.sin(pi*t)];
   ridge(t=>path(t,0),.021,.013,stone,24);
   ridge(t=>path(t,.008),.025,.017,pale,24);
  }
  ridge(t=>[s*(.91-.027*t),.016+.971*t],.031,.027,lit,43);
  ridge(t=>[s*(.113+.062*(1-t))+.064*Math.sin(5*t),.035+.926*t],.031,.033,pale,47);
 }
 // A narrow central tab with a flared end. It floats over the chevrons
 // only at its rolled lower corner, then returns into the central ridge.
 const tab=(u,t)=>{
  const a=u*(.154+.141*(1-t)**4)+.077*Math.sin(4*t)-.123*(1-t)**7;
  const [x,y,z]=apron(a,.095+.809*t+.029*u*(1-t)**5);
  const b=Math.abs(u);
  return [x,y,z+.101-.124*b**5+.021*g(b-.776,.13)-.08*g(t,.069),1-.146*b-.12*g(b-.586,.081)];
 };
 patch(low?14:22,35,(u,t)=>tab(2*u-1,t),pale);
 patch(low?14:22,5,(u,t)=>{
  const [x,y,z]=tab(2*u-1,0);
  return [x,y-.131*t,z-.197*t,.949-.134*t];
 },stone);
 const cord=moulding(patch,low,tab,.167,5.47);
 for(let j=0;j<6;j++){
  cord(t=>[t*1.573-.786,.649+j*.041+.018*Math.cos((t-.5)*pi)],.018,.019,stone,15);
 }
 const belt=(u,t)=>{
  const [x,y,z]=hem(u*.791,(8.027+.435*t)/16);
  return [x,y-.061*Math.cos(pi*u),z+.234-.296*u**4+.039*Math.sin(t*pi),
   .969-.178*g(t-.206,.097)-.158*g(t-.807,.087)];
 };
 patch(low?32:53,11,(u,t)=>belt(2*u-1,t),stone);
 const loop=moulding(patch,low,belt,.998,.304);
 const ties=moulding(patch,low,apron,.54,5);
 for(const s of [-1,1]){
  for(let j=0;j<2;j++){
   const shift=.126*j;
   loop([[0,.41,.83],[s*.207,.652+shift],[s*.421,.724+shift],[s*.539,.47],
    [s*.383,.161+shift],[s*.143,.33],[0,.441,.83]],.057,.053+j*.023,lit,28);
   const a=s*(.263+j*.18);
   const path=[[0,.999,.82],[a*.62,.947],[a,.865],[a*1.122,.783],[a,.716]];
   ties(path,.041,.046,pale,26);
   const [x,y,z]=apron(a,.716);
   orb(x,y,z+.053,.064,.097,.065,lit,9,6);
   ties([[a,.716,.657],[a,.689],[a*.991,.632,1.94]],.054,.039,stone,11);
  }
 }
 const [x,y,z]=belt(0,.422);
 orb(x,y,z+.079,.168,.156,.105,pale,14,7);
 for(let i=-1;i<=1;i++)orb(x+.068*i,y,z+.148,.024,.133,.031,lit,8,6);
}
