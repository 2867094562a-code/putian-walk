import {templeGrove} from './mazuGrove.js';
import {seaPortico,westLanternTowers,upperLookout,courtLights} from './mazuPortico.js';
import {portGates,berth,berthInterferes} from '../mazu-port-geometry.js';
import {mazuCups} from './mazuCups.js';
import {mazuLacquer} from './mazuLacquerV30.js';
import {peninsula,offshoreRidge} from './mazuLandscapeV6.js';
import {buildBeach} from './meizhou-beach.js';
import {coastFloor,coastNotes} from './meizhou-shore.js';
import {historicRoof} from './coastRoofV6.js';
import {westDoors,westFloor} from './mazuWestRooms.js';
import {hill,hillFloor} from './mazuHill.js';
import {study} from './coastStudy.js';
import {lanternNight} from './coastNight.js';
import {assemblyHall} from './coastHalls.js';
import {islandSea} from './water-motion.js';
import {kit} from './coastKit.js';
import {mazuVisitsV9,mazuRoomZones,mazuAlwaysOn} from './mazuVisitsV9.js';
import {coursedTread,mazuLandmarkStations} from './mazuTerracesV11.js';

// A walkable interpretation of Meizhou's island and temple precinct.
// Gate bays and bell/drum references: https://www.mazuorigin.com/zh-cn/institution/meizhou-mazu-temple
// Public cultural reference: https://wlt.fujian.gov.cn/zwgk/ztzl/fjswljjfzdh/xmdj/zdzsxm/pt/202404/t20240413_6428160.htm
export function build(THREE,{low=false}={}) {
  const base=kit(THREE,low,4108),{group,box,paving,panel,flat,tri,quad,local,rod,block,orb,rnd,tree,lantern,plaque,roof,shade,finish}=base;
  group.name='湄洲岛 · 海上宫阙';
  const red=0xad3022,gold=0xe6a447,deep=0x5d2924,marble=0xddd5bb,slate=0x747970;
  const sea=-1.65;
  const tide=islandSea(THREE,group,low,rnd,sea);
  for(let i=0;i<34;i++){
    const theta=i*2.39,x=Math.cos(theta)*(52+rnd()*56),z=Math.sin(theta)*(58+rnd()*50);
    if(z>33&&Math.abs(x)<32)continue;
    if(x>-79&&x<43&&z>-81&&z<40)continue;
    // Offshore island backdrop is moved as a pair whenever its full
    // outline, not merely its distant centre, crosses the harbour pocket.
    const rx=8+rnd()*18,ry=3+rnd()*10,rz=8+rnd()*11,P=11+rnd()*12,Q=12+rnd()*10;
    const X=berthInterferes(x,z,rx,rz)||berthInterferes(x+1,z,P,Q)?berth[1]+3.88+Math.max(rx,P):x;
    // The inhabited shore and ferry passage remain clear of the far ridge.
    if(z+Math.max(rz,Q)>38&&X+Math.max(rx,P)>-86&&X-Math.max(rx,P)<55)continue;
    offshoreRidge(base,X,z,sea,rx,rz,ry,i,low);
  }
  function update(_dt,time=0,camera,mode,feedback){
    cups.update(_dt,camera,mode,feedback);
    beach.update(_dt,time,camera,mode);
    visits.update(_dt,camera,time);tide(time);exhibit.update(_dt,time); animateCourts(Math.min(_dt,.135),time);
    for(const {sail,x,z} of boats) {
      sail.position.y=sea+.072*Math.sin(time*1.35+x);
      sail.position.z=z+1.3*Math.sin(time*.11+x);
      sail.rotation.z=.035*Math.cos(time*1.42+z);
    }
  }
  for(const sign of [1])for(let i=0;i<47;i++){
    const s=.62+rnd()*1.23;
    orb(sign*(22.1+rnd()*1.6),sea-.23,-62+i*1.93,s*1.27,s,s*1.25,i%2?0x81928a:0x989685,6,4);
  }

  // Baked paving pattern, two levels and only one stair opening. Bounds follow
  // the inside of the stone fence; the sea itself is never a walkable surface.
  const stone=[0xc9c1ac,0xbab5a8,0xc1baaa,0xd0c8b7,0xbcb8ae];
  function court(y,z0,z1) {
    box(0,(sea+y)/2-.08,(z0+z1)/2,44,y-sea+.11,z1-z0,0x968975);
    const cols=low?20:27,rows=Math.ceil((z1-z0)/(low?1.54:1.04)),w=44/cols,d=(z1-z0)/rows;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
      paving(-22+(i+.5)*w,y,z0+(j+.5)*d,w-.019,d-.018,stone[Math.floor(rnd()*stone.length)]);
    }
    for(const s of [-1,1]){
      flat(s*2.96,y+.003,(z0+z1)/2,.28,z1-z0,0xa88b67);
      flat(s*2.75,y+.004,(z0+z1)/2,.055,z1-z0,0xf5dfb1);
    }
  }
  const land=peninsula(base,low,sea,THREE);
  // Boat silhouettes are independent rigid groups: gentle rocking and drift
  // are rendered live and have no impact on the walkable contact surfaces.
  const boats=[];
  const anchorage=[[-64,11,.4],[7,102,-.45],[-19,106,.7],[36,-10,1.7],
    [80,17,1.14],[44,-8,.8],[-94,3,.23],[68,-8,-.94]];
  const accepted=[];
  for(const [x,z,r] of anchorage){
    // Test the full hull and its drift, not just mast centre. Keep the
    // working boat display and the ferry berth independent of scenery craft.
    const safe=!berthInterferes(x,z,3.42,4.28)&&
     [-3,-1.5,0,1.5,3].every(u=>[-4,-2,0,2,4].every(v=>{
      const y=land.anchorY(x+u,z+v);return !Number.isFinite(y)||y<=sea+.025;
     }));
    if(!safe||accepted.length===4)continue;
    accepted.push([x,z,r]);
    const boat=kit(THREE,low,15);
    boat.box(0,.15,0,3.8,.4,.82,deep);
    boat.box(0,.381,0,3.85,.069,.94,0xcca267);
    for(const t of [-1,1]){
      boat.tri([1.9,-.04,.4*t],[1.9,.38,.45*t],[2.46,.57,0],deep);
      boat.tri([-1.9,-.04,.4*t],[-1.9,.38,.45*t],[-2.25,.49,0],deep);
      boat.box(.08,.51,.43*t,2.7,.084,.063,red);
    }
    boat.rod([-.3,.2,0],[-.3,4.35,0],.05,deep,5);
    boat.tri([-.39,4.20,0],[-.39,.8,0],[-1.85,.88,-.2],0xffedcd);
    boat.tri([-.20,4.10,0],[-.20,.74,0],[1.84,.77,.24],0xf1c586);
    boat.tri([-.3,4.34,0],[-.3,4,0],[.54,4.14,.11],0xd24d32);
    for(let i=1;i<=5;i++){
      const v=i/6;
      boat.rod([-.2,.74+v*3.36,.017],[1.84-v*2.04,.77+v*3.33,.24*(1-v)+.014],.019,0x9a6636,4,.019,false);
    }
    const sail=boat.finish().group;
    sail.name='海面帆船';sail.position.set(x,sea,z);sail.rotation.y=r;
    boats.push({sail,x,z});group.add(sail);
  }
  if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__)group.userData.maZuTerrainQA.anchorage=accepted;
  court(2.4,-42,0);court(0,6,27);
  // South shore approach is a processional court, with cloisters instead of
  // a boardwalk visible on both sides. The west link stays where players expect.
  for(const s of [-1,1])local(s*17.82,0,17.92,Math.PI*.5,()=>{
    box(0,.134,0,17.47,.263,2.84,0xc0ad96);
    for(let i=-3;i<=3;i++)for(const q of [-1,1]){
      const x=i*2.542,z=q*1.08;
      column(x,.141,z,3.47,.151);block(x,z,.49,.5,3.6,.12);
    }
    for(const q of [-1,1]){
      box(0,3.671,q*1.02,17.459,.31,.277,0x8e3728);
      panel('wood',0,3.695,q*1.17,17.47,.29,8,.4);
    }
    historicRoof(base,low,{y:3.88,w:17.81,d:3.35,h:.67});
  });
  for(let i=0;i<12;i++){
    const y=.2*(i+1),z=5.75-i*.5;
    box(0,(y+sea)/2,z,7.4,y-sea,.5,0xc3bca9);
    coursedTread(base,0,y,z,7.40,.5,i,false);
  }
  function fence(x1,z1,x2,z2,y1,y2=y1,n=7) {
    const point=(t,off)=>[x1+(x2-x1)*t,y1+(y2-y1)*t+off,z1+(z2-z1)*t];
    for(let i=0;i<=n;i++){
      const [x,y,z]=point(i/n,0);
      box(x,y+.44,z,.22,.94,.22,marble);
      box(x,y+.92,z,.29,.12,.29,0xc7bca2);
      orb(x,y+1.05,z,.123,.14,.123,marble,5,3);
    }
    for(const y of [.23,.76])rod(point(0,y),point(1,y),.087,marble,6);
  }
  for(const s of [-1,1]){
    // Recesses flanking stair consist of terraced greenery and tall retaining walls.
    box(s*12.85,.17,3,18.3,3.94,6,0xb09e81);
    box(s*12.85,2.24,3,18.3,.28,6,0x828750);
    for(let j=0;j<14;j++)orb(s*(4.4+rnd()*9.7),2.44,.55+rnd()*4.7,.74,.43,.65,j%2?0x72925a:0x658655,6,3);
    // Raised beds flank the processional stair. A projecting corner course
    // covers the end grain of the two walls, away from the public steps.
    local(s*3.682,1.24,3,-s*Math.PI/2,()=>{
      panel('granite',0,0,0,5.97,2.27,4.07,1.68,0xccc0a5);
      box(0,1.055,.016,5.985,.139,.178,0xd5c7a9);
    });
    for(let j=0;j<28;j++){
      const z=5.58-(j%12)*.447,x=s*(4.15+Math.floor(j/12)*.943+.11*Math.sin(j*5.7));
      const h=.304+.161*Math.cos(j*2.17)**2;
      orb(x,2.469,z,.486,h,.411,j%3?0x496a36:0x6b8936,7,4);
      for(let n=0;n<(low?2:5);n++){
        const a=n*2.399+j*1.94,dx=.29*Math.sin(a),dz=.25*Math.cos(a);
        const X=x+dx,Y=2.48+h*.84,Z=z+dz;
        const petal=[0xd35236,0xfcad2b,0xf7d663,0xc72c27,0xfa953a][(j+n)%5];
        const petalEdge=(p,r,up=0)=>[X+r*Math.cos(p),Y+.57*r*Math.sin(p)+up,Z-.82*r*Math.sin(p)];
        for(let p=0;p<5;p++){
          const b=a+p*1.257;
          quad([X,Y-.02,Z],petalEdge(b-.59,.079),petalEdge(b,.128,.022),petalEdge(b+.59,.079),petal);
        }
        orb(X,Y+.02,Z+.01,.044,.042,.042,0xffd683,5,3);
        if(!low)for(const b of [a,a+2.16])tri([X,Y-.047,Z],petalEdge(b-.37,.227,.004),petalEdge(b+.57,.116,.053),0x709846);
      }
    }
    // Narrow evergreens grow in the existing beds beside the white
    // balustrade. Their crown remains outside the stair and central view.
    for(const [x,z,h] of [[5.13,4.91,2.64],[5.92,2.49,3.23],[7.06,.96,3.84]]){
      const X=s*x,H=h*(1+.036*Math.sin(x*9.3+s)),baseY=2.41;
      rod([X,baseY,z],[X,baseY+H*.9,z],.092,0x544035,6,.042);
      const n=low?5:8;
      for(let j=0;j<n;j++){
        const u=j/n,y=baseY+H*(.24+.731*u);
        const a=j*2.399+x+s*.48,r=(.65-.43*u)*(H/3);
        const dx=r*Math.sin(a),dz=r*Math.cos(a);
        const tone=[0x2a553b,0x396041,0x325e3b,0x456945][j%4];
        orb(X+dx*.19,y,z+dz*.19,r,.42+u*.18,r*.89,tone,low?5:7,4);
        if(!low)for(const t of [-1,1]){
          rod([X,y-.19,z],[X+dx*t*.92,y+.032,z+dz*t*.92],.037,0x5d4835,4,.021,false);
          orb(X+dx*t*.77,y+.071,z+dz*t*.77,r*.42,.36-u*.17,r*.42,t>0?0x4c7340:0x396439,5,4);
        }
      }
    }
    block(s*12.75,3,18.5,6.1);
    fence(s*3.59,6,s*3.59,0,.1,2.4,6);
    if(s<0){
      fence(-21.79,-41.68,-21.79,-6.12,2.4,2.4,10);
      fence(-21.79,6.14,-21.79,21,0,0,7);
      fence(-21.79,26,-21.79,26.7,0,0,1);
    }else{
      fence(s*21.79,-41.68,s*21.79,-.08,2.4,2.4,10);
      fence(s*21.79,6.14,s*21.79,26.7,0,0,10);
    }
    fence(s*3.61,-.12,s*21.79,-.12,2.4,2.4,6);
    for(const [x,y,z,k] of [[11,2.4,3.3,1.29],[13.2,0,17.3,1.38],[19,2.4,-24.95,1.57],[9.6,0,8.9,.93],[17.31,2.4,-33,1.4],[9.3,2.4,-37.4,.93],[18.2,0,22.74,1.2]]){
      if(z>6||z<0) {
        box(x*s,y+.23,z,1.52,.47,1.52,slate);
        box(x*s,y+.51,z,1.72,.13,1.72,marble);
        block(x*s,z,1.74,1.74,6,y);
      }
      tree(x*s+(s>0?.184:-.11),y+.3,z+(s>0?.39:-.23),k,true);
    }
  }
  // The marked south and cloister exits are real openings, not marks on
  // a continuous rail. Collisions now follow the rail's visible segments.
  for(const [x,X] of [[-21.79,portGates[0][0]],[portGates[0][1],portGates[1][0]],[portGates[1][1],21.79]]){
    fence(x,26.7,X,26.7,0,0,Math.round((X-x)/2.5));
    block((x+X)/2,26.7,X-x+.15,.23,1.12,0);
  }

  function column(x,y,z,h,r,finishShaft) {
    box(x,y+.13,z,r*3.1,.26,r*3.1,marble);
    rod([x,y+.25,z],[x,y+.34,z],r*1.6,0xc0ad8e,10,r*1.58);
    rod([x,y+.34,z],[x,y+.46,z],r*1.5,marble,10,r*1.22);
    if(finishShaft)finishShaft(x,y+.34,z,h-.34,r);
    else rod([x,y+.34,z],[x,y+h,z],r,red,10,r*.93);
    for(const off of [.51,h-.38,h-.18])rod([x,y+off-.06,z],[x,y+off+.06,z],r*1.16,gold,9);
    box(x,y+h-.12,z,r*3.9,.26,r*3.9,deep);
    box(x,y+h+.08,z,r*5.2,.19,r*4.5,0xbc4a23);
    for(const s of [-1,1]){
      // Carved stepped dougong blocks with turquoise end seals.
      box(x+r*1.27*s,y+h-.29,z,r*1.56,.125,r*2.62,0x33716a);
      box(x+r*1.65*s,y+h-.173,z,r*.77,.119,r*2.2,gold);
      box(x+r*1.35*s,y+h+.197,z,r*1.34,.126,r*5.31,0x33716a);
      box(x+r*1.09*s,y+h-.42,z,r*1.14,.13,r*1.96,deep);
    }
  }
  // Gate, open all the way through at walking height.
  local(0,0,13.3,0,()=>{
    flat(0,.008,.28,9.5,2.5,0xb5a98e);
    for(const s of [-1,1]){
      column(s*3.14,0,0,4,.32);block(s*3.14,0,1.02,1.02);
      lantern(s*2.2,3.2,.38,1.10);
    }
    box(0,4.04,0,8.48,.5,.68,red);
    box(0,3.78,0,8.52,.09,.74,gold);
    panel('cloud',0,4.054,.375,8.35,.405,9,1);
    plaque('湄洲',0,4,.46,1.87,.74);
    // Five open bays, compacted to fit the illustrative courtyard.
    for(const s of [-1,1]){
      for(let j=0;j<2;j++){
        const px=s*(6.47+j*3.08),py=j?2.77:3.18,cx=s*(j?8.01:4.805);
        column(px,0,0,py,.242);block(px,0,.81,.81);
        box(cx,py,0,3.62,.49,.59,deep);
        panel('cloud',cx,py,.31,3.53,.306,5,1);
        roof(cx,py+.375,0,3.82,2.35,.625,true);
        lantern(cx,py-.61,.09,.75);
      }
      const xx=s*3.14;
      // Original gilt spiral and wave strips, not copied inscriptions.
      for(let k=0;k<24;k++){
        const arc=(j)=>[xx+.332*Math.sin(j*Math.PI/6),.69+j*.107,.332*Math.cos(j*Math.PI/6)];
        rod(arc(k),arc(k+1),.027,gold,4,.027,false);
        if(k%3===0){const [u,v,w]=arc(k);orb(u,v,w,.07,.049,.067,gold,5,3)}
      }
      rod([s*3.14,2.92,0],[s*2.34,3.77,0],.076,deep,6);
      rod([s*3.14,3.3,0],[s*2.67,3.77,0],.068,gold,6);
    }
    roof(0,4.52,0,9.45,3.44,1.44,true);
  });
  // The hall plinth has working stairs at BOTH ends. Its outer retaining edges
  // are explicit, not a second solid collision box across the entrance.
  box(0,2.67,-15,30.4,.54,18,0xb7a58d);
  box(0,2.948,-15,30.4,.104,18,marble);
  for(const s of [-1,1]){
    for(let i=0;i<4;i++){
      const h=.15*(i+1),z=-15+s*(10.575-i*.45);
      box(0,2.4+h/2,z,11.6,h,.452,0xd4c9ac);
      if(s>0)coursedTread(base,0,2.4+h,z,11.6,.452,i,false);
      else local(0,0,2*z,Math.PI,()=>coursedTread(base,0,2.4+h,z,11.6,.452,i,false));
    }
    for(const t of [-1,1]){
      const z=-15+s*8.9;
      fence(t*5.87,z,t*15.1,z,3,3,6);block(t*10.47,z,9.38,.22,1.2,2.97);
      fence(t*5.87,z,t*5.87,z+s*1.87,3,2.4,2);block(t*5.87,z+s*.935,.22,1.92,1.8,2.4);
    }
    fence(s*15.06,-23.9,s*15.06,-6.1,3,3,10);block(s*15.06,-15,.24,18,1.24,2.95);
  }
  // Two carved granite courses remain below the existing solid terrace top.
  // Leave the central staircase and both wings completely clear.
  for(const s of [-1,1])for(const side of [-1,1]){
    const x=side*10.47,z=-15+s*8.98;
    for(const [y,h,shade] of [[2.454,.089,0x848981],[2.566,.138,0xa09f92],[2.705,.114,0xb4b3a4],[2.832,.085,0xcac6b1]]){
      box(x,y,z,9.47,h,.182,shade);
      local(x,y,z+s*.095,s>0?0:Math.PI,()=>panel('granite',0,0,0,9.42,h*.87,5.75,.41,shade));
    }
  }
  const lacquer=mazuLacquer(THREE,group,low);
  const hallColumn=(x,y,z,h,r,external=false)=>column(x,y,z,h,r,
   external?(X,Y,Z,H,R)=>lacquer(X,Y+3,Z-15,H,R):null);
  local(0,3,-15,0,()=>assemblyHall({...base,low,column:hallColumn,THREE}));
  const cushions=[{position:[0,3,-13.42],altar:[0,6.42,-19.21]}];
  for(const {position:[x,y,z]} of cushions){
    rod([x,y+.023,z],[x,y+.138,z],.395,0x65201d,18,.381);
    rod([x,y+.128,z],[x,y+.178,z],.381,0xb77b44,18,.342);
    rod([x,y+.174,z],[x,y+.196,z],.342,0x984e34,18,.301);
  }
  const seats=[];
  function bench(id,title,x,z,y,yaw,wood=0x8c4f37) {
    local(x,y,z,yaw,()=>{
      for(const side of [-1,1]){
        box(side*.735,.19,0,.19,.38,.55,0xadada0);
        box(side*.735,.044,0,.33,.088,.63,0x93988f);
        box(side*.735,.65,.235,.13,.86,.121,wood);
      }
      for(const d of [-.173,0,.173])box(0,.438,d,1.96,.102,.164,wood);
      for(const h of [.729,.895])box(0,h,.238,1.94,.131,.098,wood);
      block(0,0,1.97,.64,1.04);
    });
    const sx=-Math.sin(yaw),sz=-Math.cos(yaw);
    const entry=[x+.823*sx,z+.823*sz];
    seats.push({id,title,position:[x,y+.489,z],yaw,entry,
      exits:[entry,[x+1.04*sx,z+1.04*sz]],radius:1.55});
  }
  // A rear, open timber gallery: walk in from the court or take the coastal path around it.
  local(0,2.4,-33.5,0,()=>{
    box(0,.034,0,22.4,.068,5.75,0x966240);
    for(let j=-5;j<=5;j++)flat(0,.073,j*.511,22.38,.496,j%2?0xa86a48:0xb1794f);
    for(const s of [-1,1])for(let i=-3;i<=3;i++){
      column(i*3.48,.06,2.28*s,3.98,.202);block(i*3.48,2.28*s,.67,.67);
      if(i<3)lantern((i+.5)*3.48,3.32,2.28*s,.99);
    }
    box(0,4.14,0,22.7,.32,5.32,red);
    panel('cloud',0,4.14,2.68,22.63,.24,22,1);
    roof(0,4.51,0,23.93,6.94,1.766,true);
    plaque('海上长廊',1.72,3.51,2.762,2.46,.65);
  });
  // Individual alcoves leave a continuous central passage; each visible
  // public bench supplies a seat, approach and release point.
  for(const [i,x] of [-8.21,-3.15,3.15,8.21].entries())
    bench('mazu-gallery-'+i,'长廊歇座 '+(i+1),x,-34.53,2.473,Math.PI);
  bench('mazu-east-sea','东侧望海座',19.83,-8.51,2.421,-Math.PI/2,0xa56a44);
  bench('mazu-west-sea','西轴山顶望海座',-51.94,-58.67,11.6,Math.PI/2,0x916547);
  // Open boardwalk on two sides, with posts, cross-ties and low stone rails.
  for(const s of [-1,1]){
    for(let i=0;i<76;i++)flat(s*19.06,2.421,-.34-i*.53,3.99,.505,i%3?0xb67951:0xa76445);
    for(const dx of [-1.77,1.77])flat(s*19.06+dx,2.425,-20.3,.085,40.31,deep);
    for(let i=0;i<7;i++){
      if(s<0&&!i)continue;
      const x=s*21.16,z=-3.6-i*5.78;
      box(x,2.87,z,.31,.94,.31,deep);lantern(x,3.82,z,.84);block(x,z,.39,.39,1.91,2.4);
      box(x,4.27,z,.51,.1,.51,slate);
    }
  }
  for(const s of [-1,1])local(s*6.84,2.4,-2.84,0,()=>{
    block(0,0,1.05,1.05);
    box(0,.2,0,1,.4,1,slate);
    rod([0,.4,0],[0,1.26,0],.21,marble,6,.16);
    box(0,1.3,0,.71,.21,.71,slate);box(0,1.68,0,.54,.56,.54,0xffd294);
    for(const dx of [-.26,.26])for(const dz of [-.26,.26])box(dx,1.68,dz,.085,.65,.085,deep);
    box(0,1.99,0,.85,.12,.85,slate);orb(0,2.02,0,.43,.29,.43,slate,6,4);
  });
  // Two small open-sided bell / drum pavilions, facing the processional path.
  for(const s of [-1,1])local(s*15.55,0,9.97,0,()=>{
    block(0,0,3.81,3.66,4);
    box(0,.12,0,3.95,.35,3.76,marble);
    box(0,.36,0,3.53,.19,3.46,slate);
    for(const x of [-1.34,1.34])for(const z of [-1.3,1.3])column(x,.45,z,3.25,.162);
    box(0,3.68,0,3.48,.21,3.48,red);
    panel('cloud',0,3.68,1.755,3.41,.2,6,1);
    roof(0,3.99,0,4.69,4.41,1.27,true);
    upperLookout(base,low);
    if(s<0){
      const bronze=0x9b743b;
      rod([0,2.83,0],[0,3.71,0],.083,deep,7);
      rod([0,1.28,0],[0,2.69,0],.69,bronze,14,.458);
      orb(0,2.66,0,.446,.306,.446,bronze,12,4);
      for(const [y,r] of [[1.31,.779],[1.49,.674],[2.33,.551],[2.515,.516]])rod([0,y,0],[0,y+.078,0],r,gold,14);
    }else{
      for(const x of [-.61,.61])rod([x,.45,0],[x,2.03,0],.121,deep,6);
      rod([0,2.02,-.633],[0,2.02,.633],.81,red,16);
      for(const t of [-1,1])rod([0,2.02,.628*t],[0,2.02,.672*t],.74,0xeed4a6,16);
      for(let i=0;i<16;i++)orb(.687*Math.sin(i*Math.PI/8),2.02+.687*Math.cos(i*Math.PI/8),.679,.038,.038,.035,0x6a4626,4,3);
    }
  });
  // Irregular shoreline, gulls, and stonework under the terraced gardens.
  for(const s of [-1,1]){
    for(let i=0;i<29;i++){
      const x=-21.8+i*1.52,k=.7+rnd()*1.34,z=s>0?27:-63;
      const Z=z+s*rnd();
      if(s>0&&portGates.some(([A,B])=>x+1.42*k>A-.18&&x-1.42*k<B+.18))continue;
      orb(x,sea-.14,Z,1.42*k,k,1.3*k,i%3?0x788783:0x9ca49a,6,4);
    }
    panel('granite',s*12.85,1.132,6.044,18.22,2.245,5.33,1.1);
    for(let i=0;i<31;i++)for(let j=0;j<4;j++){
      const x=s*(4.03+i*.58),y=.32+j*.58;
      if(i%2===0&&j%2===0)box(x,y,6.009,.56,.54,.04,i%4?0xb7a388:0xb8a787);
    }
    box(s*12.85,2.38,6.069,18.27,.14,.21,marble);
    for(let j=0;j<8;j++){
      const x=s*(14+rnd()*17),z=5+rnd()*27,y=4+rnd()*6;
      for(const d of [-1,1]){
        tri([x,y,z],[x+d*.62,y+.17,z-.12],[x+d*.31,y+.15,z+.14],0xfff9df);
        tri([x+d*.53,y+.16,z-.06],[x+d*.78,y+.11,z-.15],[x+d*.46,y+.175,z+.02],0x526265);
      }
    }
  }
  const exhibit=study(base,THREE,low);
  exhibit.update(0,0);
  // Visitor actions, scoped to this build. No change to objects of worship.
  let hoisted=false,lit=true,progress=0;
  const flags=[];
  for(const t of [-1,1]){
    const x=t*2.39,z=15.57;
    block(x,z,1.47,.61);box(x,.36,z,.57,.72,.56,marble);
    rod([x,.72,z],[x,6.74,z],.081,gold,9);orb(x,6.89,z,.158,.246,.158,gold);
    const flag=kit(THREE,low,8187);
    flag.rod([-.891,.037,0],[.891,.037,0],.053,gold,7);
    flag.box(0,-1.259,.024,1.431,2.55,.064,0xbd301d);
    flag.panel('cloud',0,-.353,.061,1.31,.53,2,1);
    flag.panel('cloud',0,-2.208,.061,1.31,.51,2,1);
    flag.rod([0,-1.277,.083],[0,-1.277,.105],.467,gold,22);
    flag.rod([0,-1.277,.111],[0,-1.277,.127],.372,red,22);
    for(const side of [-1,1])flag.box(.657*side,-1.272,.062,.032,2.51,.021,gold);
    for(let i=-4;i<=4;i++)flag.rod([i*.147,-2.527,.036],[i*.147,-2.789,.04],.029,gold,4,.055);
    const bunting=flag.finish().group;
    bunting.position.set(x,3.49,z+.118);bunting.name='礼幡';group.add(bunting);flags.push(bunting);
  }
  // Light glass behind a small bank of lamps, plus a warm pool at each end.
  // Keep the brass-cased lamps visible when the visitor dims the flame.
  const lampPaint=new THREE.MeshStandardMaterial({color:0xb38b58,roughness:.48,metalness:.19,
    emissive:0xffb364,emissiveIntensity:.68});
  const votives=new THREE.InstancedMesh(new THREE.SphereGeometry(.062,6,4),lampPaint,2*14*11);
  const m=new THREE.Matrix4();let lamp=0;
  for(const t of [-1,1])for(let u=0;u<14;u++)for(let v=0;v<11;v++)
    votives.setMatrixAt(lamp++,m.makeTranslation(t*(7.571+u*.344),3.891+v*.399,-21.313));
  votives.visible=true;votives.name='灯阵';group.add(votives);
  const glow=[-1,1].map(t=>{
    const light=new THREE.PointLight(0xffd0a1,5.2,9.4,1.72);light.position.set(t*6.02,6.14,-19.07);
    group.add(light);return light;
  });
  function animateCourts(dt,time){
    progress+=(+hoisted-progress)*(1-Math.exp(-4.3*dt));
    for(const f of flags){
      f.position.y=3.49+progress*3.04;
      f.rotation.y=Math.sin(time*1.46+f.position.x)*.082;
    }
    const settle=1-Math.exp(-6*dt);
    lampPaint.emissiveIntensity+=((lit?.68:.034)-lampPaint.emissiveIntensity)*settle;
    for(const l of glow)l.intensity+=((lit?5.2:0)-l.intensity)*settle;
  }
  const cups=mazuCups(THREE,base,low);
  const interactions=[cups.action,
    {title:'山门礼幡',position:[0,1.65,19.28],radius:5.7,label:()=>hoisted?'降下礼幡':'升起礼幡',
     activate(){hoisted=!hoisted;return hoisted?'山门两侧的礼幡升起了':'礼幡已降下'}},
    {title:'天后殿灯阵',hint:'穿过山门，登上石阶，从中门入殿后往右，面对成排的灯盏。',position:[7.44,4.65,-13.1],radius:3.76,label:()=>lit?'调暗灯阵':'点亮灯阵',
     activate(){lit=!lit;return lit?'灯芯亮起，照见前排灯盏。':'灯芯暗下，殿内灯光仍亮。'}},
    ...exhibit.interactions
  ];
  shade(-22,22,6,27,0);shade(-22,22,-42,0,2.4);shade(-15,15,-24,-6,3);
  const spawn=[0,1.65,24.1],look=[0,5.35,-7.2];
  function ground(x,z){
    if(x<-22)return westFloor(x,z,hillFloor(z));
    if(z>=6)return 0;
    if(Math.abs(x)<11.2&&z>=-36.375&&z<=-30.625)return 2.473;
    if(Math.abs(x)>=17.075&&Math.abs(x)<=21.045&&z>=-40.34&&z<=-.09)return 2.421;
    if(z>0)return Math.min(2.4,.2*(1+Math.floor((6-z)*2)));
    const a=Math.abs(z+15);
    if(Math.abs(x)<=15.2&&a<=9)return 3;
    if(Math.abs(x)<5.81&&a>9&&a<=10.8)return 2.4+.15*(1+Math.floor((10.8-a)/.45));
    return 2.4;
  }
  const hillSpots=hill(base,low,fence,land,THREE);
  templeGrove(base,THREE,land,low);seaPortico(base,low);westLanternTowers(base,low);courtLights(base);
  const visits=mazuVisitsV9(base,THREE,low,ground);
  interactions.push(...visits.interactions);
  const dayLampCount=mazuAlwaysOn(base,THREE,ground,{low});
  const ritualLights=lanternNight(THREE,base,ground);
  const model=finish({coastal:true});
  const beach=buildBeach(THREE,model,low,seats);
  const setNight=v=>{ritualLights(v);beach.night(v)};
  interactions.push(...beach.interactions);
  function walkGround(x,z){
   if(z>26.36)return coastFloor(x,z);
   return x>=-53.65&&x<=21.42&&z>=-62.37?ground(x,z):NaN;
  }
  const close=(a,b)=>Math.abs(a-b)<.00001;
  for(const seat of seats){
    const [x,y,z]=seat.position;
    const body=model.colliders.find(({min,max})=>
      close(min[0]+max[0],x*2)&&close(min[2]+max[2],z*2)&&
      close(min[1],y-.489)&&close(max[1]-min[1],1.04));
    if(body)body.seatId=seat.id;
  }
  const publicDoors=[[-7.44,'天后殿西翼门'],[0,'天后殿中门'],[7.44,'天后殿东翼门']].map(([x,title],i)=>({id:'mazu-main-hall-'+i,title,outside:[x,-7.855],inside:[x,-12.1]}));
  publicDoors.push(...westDoors());
 const locations=[[0,-3.3,'南轴殿前庭'],[-38,-3.12,'西轴高台岔口'],[0,-32,'海上长廊'],[-38,-49.2,'山顶观景台']].map(([x,z,title])=>({title,position:[x,ground(x,z)+1.55,z]}));
 return {...model,setNight,update,interactions,seats,cushions,spawn,look,publicDoors,locations,landmarkStations:mazuLandmarkStations,roomZones:[...mazuRoomZones,...coastNotes],dayLampCount,mazuVisitAudit:visits.snapshot,bounds:[-53.65,21.42,-62.37,89],ground:walkGround,
    photoPockets:{mazu:{x:4.801,z:21.647,yaw:-.523}},
    coastStops:beach.stops,beachState:beach.snapshot,
    sky:0xb5dce3,fog:{color:0xc2dedc,near:47,far:147},
    tour:[
      {position:[-12.6,31.3,37.4],look:[-11.9,5.9,-6]},
      {position:[-41,19,17],look:[-38,4,-6]},
      {position:[-38,19,-13],look:[-38,13,-46]},
      {position:[-35.03,23.36,-39.1],look:[-38,18.73,-55.72]},
      {position:[-16.94,25.96,-37.41],look:[-35.59,17.38,-44.45]},
      {position:[9,25,-4],look:[0,11,-16]},
      {position:[2,12.41,12],look:[0,7,-11]},
      {position:[0,5.2,23.1],look:[0,6.2,-8]},{position:spawn,look}],
    hotspots:[
      {position:[1.45,1.52,14.85],title:'从海上来',text:'湄洲岛是妈祖文化的发祥地。穿过五开间的山门，沿中央石阶可到天后殿；想上山看石像，则从门前左转走西线。'},
      {position:[-1.6,4.05,-3.21],title:'七开间的天后殿',text:'南轴线天后殿建于2002年。看檐下八根朱柱，柱与柱之间就是七个开间。沿正中或两侧的门可入殿。'},
      {position:[-12.14,1.65,9.43],title:'钟与鼓',text:'祖庙设有钟鼓楼。走到台沿分辨钟身和悬挂的摆锤，再到对侧看鼓框和绷紧的鼓面。'},
      {position:[0,4.65,-12.56],title:'天后殿内',text:'妈祖坐像居中，陈靖姑与钱四娘分立两侧。先沿中间走道看供案，再移到翼侧看光明灯和木格窗。'},
      {position:[7.73,4.65,-15.26],title:'殿中看灯',text:'殿内设有光明灯。在殿内右侧点亮灯阵，再往两边走，可以看见一排排灯盏与木格窗。'},
      {position:[19,4.05,-12],title:'临海眺望',text:'面向近岸的船帆，转动栏边木轮，看看帆布收起后哪些部件还在。'},
      {position:[1.65,4.05,-30.73],title:'廊下听潮',text:'沿檐下经过四色斗拱，到靠海一侧可以坐下看潮。廊旁还有一座可分层观察柱、梁和瓦面的屋架模型。'},
      ...hillSpots
    ]};
}
