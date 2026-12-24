// Facade identity: Zhangzhugang, 2012-03-02 (the separate archive photo).
// Current-reference cross-checks: MNNU field visit 2024-10-20,
// https://mnwh.mnnu.edu.cn/info/1004/3868.htm ; the color facade photograph
// published 2026-05-11, https://www.sohu.com/a/1020865102_121876260 (capture date unknown).
// The new stone details are modeled; none of the newer photographs is a texture.
// Forecourt and inner distances remain compressed for the existing street route.
const x=-.4925,z=50.1,wall=0xa39c8e,stone=0x857e72,umber=0x58372d,red=0x963827,
      ink=0x342925,gold=0xd89f53,slate=0x5c605a,cream=0xe7dac2;
const sides=[-1,1];
export const templePhoto={x:6.89,z:47.77,yaw:-Math.PI+.32};
export const templeDoors=[
 {id:'xinghua-chenghuang-gate',title:'兴化府城隍庙 · 山门',outside:[x+1.062,z-2.94],inside:[x+1.062,z+3.4]},
 {id:'xinghua-chenghuang-hall',title:'兴化府城隍庙 · 正殿',outside:[x,z+6.4],inside:[x,z+9.6]}
];
export function temple(k,low,lamps){
 const {box,block,rod,orb,flat,paving,panel,local,lantern,plaque,quad,finishQuad}=k;
 function wallBox(a,b,w,d,h,c){
  box(a,h/2,b,w,h,d,c);block(a,b,w,d,h);
 }
 function column(a,b,h,r,color){
  box(a,.12,b,r*2.64,.24,r*2.64,stone);
  rod([a,.24,b],[a,.345,b],r*1.29,wall,8,r*1.14);
  rod([a,.345,b],[a,h,b],r,color,low?8:12,r*.92);
  block(a,b,r*2.65,r*2.65,h);
  for(let i=0;i<3;i++)box(a,h-.26+.09*i,b,2*r+.13*i,.09,2*r+.09*i,i===1?gold:umber);
 }
 // Tile courses follow the upturned roof instead of a flat facing.
 function eaves(a,y,b,w,d,h,kick){
  local(a,y,b,0,()=>{
   const n=low?16:32,m=low?3:6;
   function p(i,j,s,dy=0){
    const u=i*2/n-1,t=j/m;
    return [u*w*(.423+.077*t),h*(1-t)*(1-.49*t)+kick*(Math.abs(u)**6)+dy,s*t*d/2];
   }
   for(const s of sides)for(let i=0;i<n;i++){
    for(let j=0;j<m;j++){
     const glazed=i>1&&i<n-2;
     finishQuad(glazed?'redTile':'greyTile',p(i,j,s),p(i+1,j,s),p(i+1,j+1,s),p(i,j+1,s),w/1.26/n,d/2.74/m,w/1.26*i/n,d/2.74*j/m,
        glazed?[0xc2b1a6,0xd2bfb0,0xc8b7ac][(i+j*2)%3]:0xafa99f);
     if(!low||i%2===0)rod(p(i,j,s,.025),p(i,j+1,s,.025),.032,0x8b6851,5,.032,false);
     if(i===0||i===n-1){
      const e=i===0?0:n,A=p(e,j,s),B=p(e,j+1,s);
      quad(A,B,[B[0],-.19,B[2]],[A[0],-.19,A[2]],0x776157);
      rod(A,B,.093,slate,6);
     }
    }
    quad(p(i,m,s),p(i+1,m,s),p(i+1,m,s,-.18),p(i,m,s,-.18),umber);
    rod(p(i,m,s),p(i+1,m,s),.066,slate,6);
    if(s>0)rod(p(i,0,s,.075),p(i+1,0,s,.075),.115,slate,7);
    if(!low)orb(...p(i,m,s,-.042),.05,.052,.078,0xbc9c7f,6,4);
   }
   for(const s of sides){
    const tip=p(s>0?n:0,0,1,.06);
    rod(tip,[tip[0]+s*.22,tip[1]+.5,0],.117,slate,7,.022);
   }
   box(0,-.164,0,w*.87,.118,d*.84,umber);
  });
 }
 function window(a,y,b,r,foliate=false){
  // The outer windows have rectilinear lattice. The larger inner round
  // openings are carved, with a layered pierced silhouette.
  rod([a,y,b],[a,y,b+.045],r*1.139,0x92948e,24);
  rod([a,y,b+.045],[a,y,b+.076],r,0x323735,24);
  if(!foliate){
   for(let i=-4;i<=4;i++){
    const v=i*r*.205,h=Math.sqrt(r*r-v*v);
    box(a,y+v,b+.083,1.96*h,.037,.034,0x848780);
    if(i%2===0)box(a+v,y,b+.105,.039,1.96*h,.034,0x868981);
   }
   return;
  }
  for(let i=0;i<16;i++){
   const t=i*Math.PI/8,px=a+r*.87*Math.cos(t),py=y+r*.87*Math.sin(t);
   const v1=[a+r*.41*Math.cos(t-.62),y+r*.32*Math.sin(t+.54),b+.095],v2=[px,py,b+.108];
   rod([a,y-.75*r,b+.097],v1,.043,0x7f837e,low?4:6,.031);
   rod(v1,v2,.029,0xa0a098,low?4:6,.018);
   if(i%2===0)orb(a+r*.65*Math.cos(t+.17),y+r*.62*Math.sin(t+.25),b+.112,.093,.067,.028,0x777e76,low?5:7,4);
  }
 }
 function frontFence(a,b,w){
  const rail=0x777c77,n=low?11:16;
  box(a,.076,b,w+.06,.105,.102,stone);
  for(let i=0;i<n;i++){
   const x=a+(i/(n-1)-.5)*w;
   rod([x,.127,b],[x,.93+(i%2)*.054,b],i%5===0?.02:.012,rail,5);
  }
  for(const h of [.41,.905])box(a,h,b,w,.036,.04,rail);
  block(a,b,w+.057,.136,.97);
 }
 function vigil(a,b,scale,kind){
  const y=3.199;
  rod([a,y-.12,b],[a,y+.34,b],.012,0x593e28,6);
  orb(a,y-.295,b,.235*scale,.217*scale,.209*scale,kind?0xc75435:0xb82a2f,low?7:12,6);
  for(const dy of [-.178,.172])rod([a,y-.295+dy*scale,b],[a,y-.295+(dy+.017)*scale,b],.126*scale,0x8a6536,8);
  rod([a,y-.295-.205*scale,b],[a,y-.295-.337*scale,b],.022*scale,0xbd3a31,6,.013);
 }
 function courtStone(a,b,s){
  const h=.221*s;
  box(a,.033,b,.368*s,.066,.362*s,0x7f8581);
  rod([a,.060,b],[a,.104,b],.195*s,0x9da19a,12,.172*s);
  orb(a,h+.108,b,h,h,h,0x9fa29d,low?9:13,low?5:7);
  block(a,b,.45*s,.45*s,2*h+.11);
 }
 function incense(a,b){
  const m=0x59706a,lip=0x8e9382,g=0xab9372;
  box(a,.043,b,1.088,.086,.913,0x898d85);
  rod([a,.089,b],[a,.145,b],.463,0x7b8178,16,.434);
  for(let i=0;i<3;i++){
   const t=i*2*Math.PI/3+.43,X=a+.339*Math.sin(t),Z=b+.33*Math.cos(t);
   rod([X,.14,Z],[a+.276*Math.sin(t),.422,b+.255*Math.cos(t)],.076,m,8,.068);
   orb(X,.171,Z,.093,.058,.101,0x50635f,8,4);
  }
  for(const [y,h,r,R,c] of [[.277,.056,.282,.309,lip],[.333,.144,.309,.539,m],[.477,.166,.539,.615,m],[.643,.046,.615,.625,lip]]){
   rod([a,y,b],[a,y+h,b],r,c,low?16:24,R,false);
  }
  rod([a,.655,b],[a,.669,b],.595,0x5c5249,low?16:24);
  // Both handles are kept on the vessel's footprint, clear of side lanes.
  for(const side of sides){
   const x=a+side*.533;
   rod([x,.505,b],[x+side*.077,.725,b],.035,m,8,.023);
   rod([x+side*.077,.725,b],[x+side*.033,.824,b],.023,m,8,.014);
   orb(x+side*.033,.824,b,.058,.049,.032,g,8,5);
  }
  for(let i=0;i<(low?8:16);i++){
   const t=i*2.399963,x=a+(.03+.02*i)*Math.sin(t),z=b+(.06+.011*i)*Math.cos(t);
   rod([x,.658,z],[x+.017,.827+(i%7)*.031,z],.006,0x8d4935,5,.005);
  }
  block(a,b,1.26,1.27,.889);
 }
 function guardian(a,b,s){
  local(a,0,b,-s*.17,()=>{
   box(0,.201,0,.83,.402,.76,stone);
   box(0,.421,0,.91,.113,.84,wall);
   orb(0,.774,-.067,.303,.407,.246,wall,10,6);
   for(const t of sides){
    rod([t*.169,.46,.173],[t*.16,.934,.063],.105,cream,7,.129);
    orb(t*.17,.524,.233,.126,.094,.134,cream);
    orb(t*.227,1.426,.019,.109,.107,.097,stone);
   }
   orb(0,1.229,.051,.314,.298,.292,cream,12,7);
   for(let i=0;i<10;i++){
    const ang=.6283*i;orb(.278*Math.cos(ang),1.226+.264*Math.sin(ang),.019,.097,.096,.117,i%2?wall:stone);
   }
   // Curls, eyebrows, paired fangs and a tied collar read as carved
   // stone from close range as well as from the opposite curb.
   for(let i=0;i<13;i++){
    const a=i*2*Math.PI/13,u=.286*Math.cos(a),v=1.252+.286*Math.sin(a);
    orb(u,v,.204,.089,.09,.098,wall,8,4);
    orb(u,v,.285,.041,.044,.024,cream,7,4);
   }
   for(const t of sides){
    orb(t*.117,1.294,.327,.072,.071,.041,stone,9,5);
    orb(t*.117,1.298,.363,.042,.041,.031,cream,9,5);
    orb(t*.116,1.293,.391,.022,.021,.014,ink);
    rod([t*.043,1.351,.334],[t*.198,1.396,.311],.043,wall,7,.023);
    orb(t*.083,1.18,.342,.099,.054,.059,wall,9,5);
    rod([t*.103,1.149,.366],[t*.093,1.098,.374],.022,cream,7,.008);
   }
   orb(0,1.104,.331,.142,.056,.041,ink);
   orb(0,1.068,.352,.078,.016,.022,stone);
   orb(0,1.224,.375,.075,.047,.044,stone);
   rod([-.228,.887,.19],[.228,.887,.19],.043,0xa62e32,8);
   orb(-.087,.862,.277,.11,.042,.033,0xb8323a,7,4);
   orb(.083,.862,.277,.111,.042,.033,0xb8323a,7,4);
   orb(0,.843,.21,.063,.078,.069,cream);
   orb(-s*.147,.656,.299,.153,.155,.149,wall,10,6);
   block(0,0,.96,1.01,1.6);
  });
 }
 local(x,.061,z,Math.PI,()=>{
  // The newer published view shows an open stone approach, a low curved
  // bollard line and a censer, not parked cars baked into the environment.
  // Its two passable lanes meet the real gate; street geometry stays put.
  for(let j=0;j<5;j++)for(let i=-6;i<=6;i++){
   paving(i*1.069,.016,1.46+j*.648,1.054,.632,[0xb0b2ad,0xaeb1ab,0xa6aaa6,0xa9aaa2][(i+j*3+8)%4]);
  }
  for(const s of sides)for(let i=0;i<7;i++){
   const a=2.03+i*.615;
   courtStone(s*a,3.41-.067*i-.009*i*i,1-.027*i);
  }
  incense(0,2.36);
  box(0,-.063,-6.6,15.08,.116,15.47,0x73675d);
  // Threshold ties into the existing front pavement at z=49.03.
  flat(0,-.001,1.145,15.08,.049,wall);
  for(let j=0;j<20;j++)for(let i=-6;i<=6;i++){
   paving(i*1.16,0,.742-.768*j,1.147,.754,
     (j>10||j>1&&j<=5||Math.abs(i)>=5?[0xa39583,0x9f978c,0x9a8f86,0xa19187]:[0xc0b5a1,0xbab2a7,0xb3ab9e,0xbeb6a7])[(i+j+8)%4]);
  }
  // The threshold stays at the Wenxian sidewalk elevation. Service slots
  // beyond the side walls cannot be accessed from neighboring storefronts.
  for(const s of sides){
   wallBox(s*7.36,-7.02,.36,14.26,3.49,0xceb998);
   box(s*7.36,3.53,-7.02,.51,.14,14.3,slate);
   wallBox(s*4.38,-1.43,5.66,.41,3.42,wall);
   panel('granite',s*4.38,1.735,-1.218,5.645,3.36,3.4,2.12,0xc2b8ae);
   window(s*3.78,1.65,-1.21,.703,true);
   frontFence(s*3.63,-.71,2.616);
   for(const a of [3.19,4.43])vigil(s*a,.018,.74,0);
   vigil(s*1.682,-.854,.80,1);
   wallBox(s*6.49,-.083,1.39,.293,3.359,wall);
   window(s*6.476,2.08,.07,.516);
   box(s*6.476,1.124,.084,.935,.53,.11,stone);
   panel('cloud',s*6.476,1.124,.145,.886,.447,1,1);
   column(s*5.49,0,3.59,.183,stone);
   local(s*4.38,0,-1.649,Math.PI,()=>{
    panel('granite',0,1.694,0,5.64,3.37,3.4,2.12,0xc2b8ae);
    window(s*.60,1.65,.012,.703);
   });
   for(const i of [-1,1])box(s*(3.79+i*1.31),1.655,-1.13,.091,3.31,.104,stone);
   // Low stone relief panels below the inner round screens.
   box(s*3.79,.376,-1.129,2.61,.712,.161,stone);
   panel('cloud',s*3.79,.376,-1.033,2.443,.5,2,1,0xbba88e);
   block(s*3.79,-1.09,2.685,.185,.756);
   k.detailShadow(s*6.278,.004,.684,.972,.631,.45);
   k.detailShadow(s*2.147,.004,.038,.853,.647,.36);
   rod([s*3.706,3.361,-.726],[s*3.706,3.739,-.726],.014,ink);
   rod([s*2.57,3.694,-7.378],[s*2.57,4.025,-7.378],.015,ink);
   for(let j=0;j<6;j++){
    const y=1.36+j*.27;
    box(s*1.692,y,-1.149,.297,.23,.093,umber);
    box(s*1.692,y,-1.096,.121,.109,.021,gold);
   }
   // The broad inner pillars carry stone reliefs rather than red paint.
   const u=s*2.15;
   wallBox(u,.019,.709,.64,3.552,stone);
   panel('granite',u,1.757,.349,.694,3.39,.51,2.02);
   // Incised scales on the sinuous body, two raised horns and brow.
   orb(u+.014,3.099,.384,.142,.135,.104,0xc1b49e,9,5);
   for(const i of sides){
    rod([u+i*.077,3.156,.372],[u+i*.156,3.282,.408],.038,cream,6,.013);
    orb(u+i*.063,3.144,.486,.021,.023,.018,slate);
   }
   for(let j=0;j<25;j++){
    const p=i=>[u+.174*Math.sin(i*.542),.259+i*.119,.366];
    rod(p(j),p(j+1),.073,0xb9b4a5,5,.076,false);
    const [a,b,c]=p(j);
    if(!low)rod([a-.044,b-.014,c+.055],[a+.036,b+.037,c+.06],.013,cream,5,.008);
    if(j%5===2)rod(p(j),[u+(j%2?.301:-.301),b+.19,c],.033,0xb9b4a5,5,.02);
   }
   box(u,.23,.03,.861,.46,.833,wall);
   block(u,.03,.868,.84,.47);
   box(s*1.502,1.619,-1.401,.168,3.251,.59,umber);
   block(s*1.502,-1.401,.179,.6,3.256);
   // Folded gate leaves, outside the unobstructed central passage.
   wallBox(s*1.477,-2.16,.114,1.148,2.989,red);
   for(let i=0;i<4;i++)box(s*1.477,.213+.778*i,-2.16,.147,.067,1.142,umber);
   eaves(s*6.14,3.56,-1.04,2.756,3.52,.924,.532);
   guardian(s*6.278,.684,s);
   for(const v of [-3.97,-6.61,-9.07,-11.62])column(s*5.255,v,3.54,.159,red);
   k.roof(s*6.236,3.62,-5.367,2.609,6.767,.523,false);
   wallBox(s*3.612,-8.14,3.76,.226,3.9,red);
   panel('lattice',s*3.612,1.984,-8.012,3.52,2.662,3.2,2.5);
   column(s*1.682,-7.997,4.032,.166,red);
   lantern(s*2.57,3.31,-7.378,.811);
   // The small facade lights above the grilles are separately modeled.
   for(const v of [-4.59,-6.02])lantern(s*6.15,3.005,v,.634);
  }
  box(0,3.557,-1.43,11.874,.318,.614,umber);
  box(0,3.524,-.084,11.74,.417,.413,umber);
  panel('cloud',0,3.52,.131,11.706,.329,12,1);
  box(0,3.184,-1.38,3.08,.37,.38,umber);
  plaque('兴化府城隍庙',0,3.184,-1.114,2.725,.516,'#ffdc91','#42241d');
  eaves(0,3.884,-1.14,12.85,4.663,1.455,1.012);
  wallBox(0,-14.081,14.69,.35,4.183,red);
  box(0,3.896,-8.14,11.44,.326,.392,umber);
  panel('cloud',0,3.892,-7.932,11.363,.276,10,1);
  eaves(0,4.182,-10.973,14.44,7.698,1.21,.65);
  // The documented main hall has a second eave; preserve playable walls,
  // roof clearances and hall doors while giving it a distinct rear profile.
  box(0,5.03,-10.973,8.08,.71,2.286,0x514035);
  eaves(0,5.463,-10.973,10.06,4.31,1.332,.728);

  // Timber altar and seated official, with hanging lamps and flanking screens.
  wallBox(0,-12.215,6.58,2.916,.635,umber);
  box(0,.66,-12.215,6.662,.083,2.978,gold);
  block(0,-12.215,6.67,2.98,.749);
  for(const s of sides){
   const a=s*2.181;
   box(a,2.225,-13.59,2.35,3.49,.214,umber);
   panel('lattice',a,2.225,-13.475,2.147,3.212,1.93,2.97);
   lantern(a,3.425,-11.758,1.013);
   rod([s*1.005,.674,-12.864],[s*1.005,3.73,-12.864],.109,gold,9);
  }
  box(0,3.747,-12.964,2.576,.179,.596,umber);
  box(0,3.668,-12.963,2.373,.047,.511,gold);
  box(0,2.143,-12.989,1.947,3.147,.195,ink);
  rod([0,.702,-12.289],[0,2.259,-12.474],.853,0x803523,16,.487);
  rod([0,1.623,-12.373],[0,1.737,-12.392],.633,gold,16,.626);
  orb(0,2.681,-12.416,.363,.478,.359,0xc08457,14,9);
  for(const s of sides){
   rod([s*.429,2.131,-12.476],[s*.59,1.755,-11.951],.234,red,9,.314);
   orb(s*.555,1.753,-11.849,.143,.138,.14,0xd3945f);
   orb(s*.115,2.679,-12.073,.043,.014,.032,ink);
   rod([s*.041,2.729,-12.042],[s*.18,2.757,-12.095],.024,ink);
   rod([s*.339,3.236,-12.495],[s*.89,3.305,-12.545],.051,ink,6,.093);
  }
  orb(0,2.612,-12.059,.062,.104,.078,0xd39965);
  for(let i=-2;i<=2;i++)rod([.067*i,2.474,-11.935],[.025*i,1.852,-11.807],.012,0x60402f,5,.007);
  rod([0,2.957,-12.414],[0,3.416,-12.414],.416,ink,12,.32);
  rod([0,2.943,-12.414],[0,3.013,-12.414],.428,gold,12);
  rod([0,2.512,-12.112],[0,1.799,-11.85],.205,ink,8,.045);
  box(0,.923,-11.142,4.027,.615,.55,red);
  box(0,1.254,-11.142,4.128,.074,.631,umber);
  panel('cloud',0,.953,-10.859,3.929,.42,5,1);
  block(0,-11.08,4.15,.741,1.299);
  rod([0,1.294,-11.165],[0,1.541,-11.165],.198,0x644832,12,.298);
  for(const s of sides)for(let i=0;i<3;i++)orb(s*(1.242+.165*i),1.366,-11.184,.093,.096,.102,0xc8652c);
  lamps.create((u,v)=>[x-u,z-v],0,-9.489,3.336,3.982,2,{x,z:z+10.977,w:13.89,d:6.15,cs:-1,sn:0});
 });
 return {id:'xinghua-chenghuang',title:'兴化府城隍庙',bounds:[x-7.154,x+7.154,48.91,64,-.1,.91]};
}
