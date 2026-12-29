import {courtyardBlocks} from './xinghuaBlocks.js';
import {countyLane} from './xinghuaStone.js';
import {silkStrings} from './xinghuaSilk.js';
import {laneLight} from './xinghuaLaneLight.js';
import {operaLights} from './xinghuaOperaLight.js';
import {drawFrame} from './xinghuaLintel.js';
import {temple,templeDoors,templePhoto} from './xinghuaTempleV21.js';
import {craftStations} from './xinghuaExperiencesV9.js';
import {shopLights} from './xinghuaLampsV8.js';
import {rearShop} from './xinghuaAnnexeV8.js';
import {studyWalk} from './xinghuaStudyV7.js';
import {rooms,interiors} from './xinghuaInteriorsV7.js';
import {drumTower} from './xinghuaTowerV6.js';
import {cluster} from './coastMarket.js';
import {shopRoom,backCourt,streetActions} from './coastShops.js';
import {kit} from './coastKit.js';
import {outerStreets} from './xinghuaDistance.js';

// A compressed, illustrative walking loop, not a reconstruction of named shops.
// Well / surviving historic materials: https://swt.fujian.gov.cn/xxgk/jgzn/jgcs/bgs/bgs_zwdt/202312/t20231227_6367830.htm
// Public reference: https://wlt.fujian.gov.cn/wldt/btdt/202503/t20250313_6778871.htm
export function build(THREE,{low=false}={}) {
  const k=kit(THREE,low,92861);
  const {group,box,paving,panel,flat,tri,quad,local,rod,block,orb,rnd,tree,lantern,plaque,roof,shade,finish}=k;
  group.name='兴化府 · 街巷拾光';
  const opera=operaLights(THREE,k.group,low);
  const lane=laneLight(THREE,k.group,low);
  const silks=silkStrings(k,THREE,low);
  const fit=rooms(k,THREE,low),lamps=shopLights(k,THREE,low),craft=craftStations(k,THREE,low);
  const rearRooms=[],roomZones=[];
  const brown=0x5c352a,clay=0xab5441,wood=0x8e4a32,shell=0xf3ddbd,stone=0x998e7c,teal=0x3c6561;
  const walls=[0xc87352,0xeccfad,0xc79973,0xde8b68,0xeee0c2,0xdbb38f];
  const tiles=[0x988c82,0x9c9285,0xa89a8f,0x918781,0xafa398];
  const signColors=['#263d3f','#673023','#37524c','#4f2c24'];
  flat(0,-.013,0,210,210,0x8d7e6a);
  const w=low?1.26:1.04,d=low?.83:.59;
  for(let j=0;j<Math.ceil(45/d);j++)for(let i=-Math.ceil(12/w);i<=Math.ceil(12/w);i++){
    const x=(i+.5*(j%2))*w,z=-22+(j+.5)*d;
    paving(x,0,z,w-.016,d-.017,tiles[Math.floor(rnd()*tiles.length)]);
  }
  for(const s of [-1,1]){
    for(const x of [4.52,10.05]) {
      flat(x*s,.002,0,.29,39,stone);flat(x*s,.003,0,.065,39,0x70695e);
      for(let j=0;j<20;j++)flat(x*s,.004,-18.48+1.94*j,.285,.059,0xb6ab93);
    }
    flat(0,.004,s*6.96,9.3,.24,stone);
  }
  // Soft shade is translucent so the pavement and its joints remain visible.
  // It is not a second opaque floor above the main stone rows.
  const shaded=new THREE.MeshBasicMaterial({color:0x735f4b,transparent:true,opacity:.14,depthWrite:false,side:THREE.DoubleSide});
  const shadePatch=(ps)=>{
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(ps.flat(),3));
    geo.setIndex([0,1,2,0,2,3]);
    const patch=new THREE.Mesh(geo,shaded);patch.name='街巷 · 檐下淡影';group.add(patch);
  };
  for(const s of [-1,1]){
    const x=s*(s>0?9.8:10.46),d=s>0?1.18:.52;
    shadePatch([[x-d,.009,-20],[x-d,.009,20],[x+d,.009,20],[x+d,.009,-20]]);
  }
  shadePatch([[-6.75,.009,-8.65],[-4,.009,6.42],[3.82,.009,6.42],[3.82,.009,-8.65]]);

  function pot(x,z,k=1) {
    local(x,0,z,0,()=>{
      rod([0,0,0],[0,.46*k,0],.17*k,0x985b43,8,.27*k);
      rod([0,.44*k,0],[0,.53*k,0],.29*k,0xb47655,8);
      for(let i=0;i<7;i++){
        const a=i*2.39,b=.4*k,u=b*Math.cos(a),v=b*Math.sin(a);
        tri([.12*u,.48*k,.12*v],[u,(.7+.3*rnd())*k,v],[.32*v,.61*k,-.32*u],i%2?0x4c7447:0x76904c);
      }
    });
  }
  // Local facade faces +Z. Clay sill, gridded upper windows, lit shop recess,
  // sign, hanging lanterns and alternating scarf awnings distinguish each bay.
  function shop(x,z,rot,W,D,j,caption,roomId,oldDepth=D,bodyW=W) {
    local(x,0,z,rot,()=>{
      const H=4.37+(j%3)*.65,front=D/2,c=walls[j%walls.length];
      const custom=interiors.includes(caption),cs=Math.cos(rot),sn=Math.sin(rot);
      const to=(u,v)=>[x+u*cs+v*sn,z+v*cs-u*sn];
      const volume={x,z,w:bodyW,d:D,cs,sn};
      const mins=to(-bodyW/2+.13,-front+.175),maxs=to(bodyW/2-.13,front-.16);
      const zoneTitle=({木雕:'木雕间',南琶:'南琶结构室',云锣:'云锣陈列'})[caption]??caption;
      roomZones.push({id:roomId,title:zoneTitle,bounds:[Math.min(mins[0],maxs[0]),Math.max(mins[0],maxs[0]),Math.min(mins[1],maxs[1]),Math.max(mins[1],maxs[1]),-.10,.94]});
      shopRoom(k,bodyW,D,j,caption,H,c,x===0,low,custom);
      lane.shop(to,j,W,H,front);
      silks.street(to,W,front,H,j);
      if(custom){
        const drift=(D-5)*.5;
        local(0,0,drift,0,()=>fit.fill(caption,{
          to:(u,v)=>to(u,v+drift),yaw:rot,Dp:5,stageRecess:caption==='听戏'?2.17:0,opera
        }));
        const rear=rearShop(k,caption,D,W,low),extra=(D-oldDepth)*.5;
        const vz=-front+1.234,standZ=vz+.918;
        const action=craft.add(caption,{u:0,v:vz,lookV:standZ,to,yaw:rot});
        const turns=rear.side?.map(([u,v])=>[u,v+extra])??[];
        if(caption==='听戏'){
          turns.length=0;turns.push([2.616,-.91+extra],[2.616,-2.963+extra],[2.616,standZ],[0,standZ]);
        }
        rearRooms.push({id:caption,depth:D,width:W,far:to(0,standZ),turn:turns.map(([u,v])=>to(u,v)),near:to(0,front-1.10),lamps:3,action:action.title});
        lamps.create(to,j%2?.498:-.498,front-1.09,2.656,3.368,rear.style,volume);
        lamps.create(to,j%2?-1.35:1.35,.15,2.707,3.368,0,volume);
        lamps.create(to,j%2?-.528:.528,-D/2+1.48,2.68,3.368,caption==='听戏'?2:(j%3),volume);
        if(caption==='听戏'||caption==='书铺'){
          lamps.create(to,-1.62,-D/2+1.47,2.741,3.368,2,volume);
          rearRooms.at(-1).lamps++;
        }
      } else {
        lamps.create(to,0,front-1.316,2.646,3.367,0,volume);
        lamps.create(to,0,-front+1.396,2.698,3.367,caption==='云锣'?2:1,volume);
        if(caption==='木雕')craft.add(caption,{u:-2.54,v:1.298,lookU:-1.35,lookV:1.56,to,yaw:rot});
        if(caption==='十音八乐'){
          // Keep the entire front door and its opened leaves free as a
          // vestibule. Both stops are along the east wall, facing the aisle.
          craft.add(caption,{u:2.43,v:.53,to,yaw:rot,turn:-Math.PI/2});
        }
        if(caption==='云锣')craft.add(caption,{u:0,v:-front+1.03,to,yaw:rot});
      }
      box(0,2.75,front+.173,W*.87,.24,.21,wood);
      box(0,3.17,front+.147,W,.125,.43,brown);
      panel('cloud',0,2.778,front+.29,W*.863,.219,W/.72,1);
      box(0,3.27,front+.175,W,.119,.48,0xb16c49);
      for(let k=-1;k<=1;k++){
        const u=k*W*.294,wh=H-3.78;
        box(u,3.39+wh/2,front+.066,W*.212,wh,.15,brown);
        box(u,3.39+wh/2,front+.15,W*.18,wh*.78,.05,0x49625d);
        if(j%3===0)panel('lattice',u,3.39+wh/2,front+.18,W*.18,wh*.78,1.5,wh*.83);
        for(let l=-1;l<=1;l++)box(u+l*W*.052,3.39+wh/2,front+.21,.048,wh*.88,.06,wood);
        box(u,3.39+wh/2,front+.245,W*.20,.042,.055,wood);
      }
      if(!low)for(let k=0;k<8;k++)box((k-3.5)*W/8,H-.135,front+.13,.103,.21,.56,brown);
      if(caption){
        // Identify the craft by its materials, not by implying a named
        // operating shop. The original safe doorway stays unchanged.
        if(caption==='茶寮'||caption==='书铺'){
          const u=caption==='茶寮'?-W*.282:W*.276;
          // The bookshop's timber sign sits in front of the lower awning,
          // not half behind its edge. The other narrow hanging sign is clear.
          const arm=caption==='书铺'?1.176:.635;
          rod([u,3.307,front+.18],[u,3.284,front+arm-.016],.026,0x765741,6);
          rod([u,3.293,front+arm],[u,2.675,front+arm],.025,brown,6);
          box(u,2.723,front+arm-.001,.588,.829,.064,caption==='茶寮'?0x668171:0xb1895f);
          plaque(caption,u,2.739,front+arm+.041,.459,.658,'#fff0c1',caption==='茶寮'?'#345046':'#634631');
        }else if(caption==='纸伞'||caption==='莆仙戏'){
          const Wp=caption==='纸伞'?2.54:2.26,c=caption==='纸伞'?'#5c4340':'#592f2f';
          box(0,2.801,front+.342,Wp+.079,.578,.093,caption==='纸伞'?0xc2a483:0x9e6347);
          plaque(caption,0,2.801,front+.396,Wp,.479,'#f8dda6',c);
          for(const d of [-1,1])orb(d*(Wp*.5+.132),2.798,front+.412,.041,.046,.023,0xd1a173,6,3);
        }else{
          const storeSign={米粉:[1.89,'#6a5740'],刻木:[2.31,'#633b2c'],荔枝:[2.17,'#623d32'],古建构件:[2.22,'#516063'],
            泥塑:[2.19,'#785644'],香铺:[2.06,'#5d4942'],听戏:[2.48,'#49373d'],玉雕:[2.01,'#31524e']};
          const [w,c]=storeSign[caption]??[Math.min(W*.48,2.6),signColors[j%4]];
          plaque(caption,0,2.803,front+.354,w,.565,'#ffe9a8',c);
        }
      }
      if(caption==='古建构件')drawFrame(box,0,3.331,front+.352,1.58);
      if(j%2===0) {
        for(const s of [-1,1]){
          const x=s*W*.322,z=front+.65;
          box(x,3.114,front+.45,.073,.081,.97,brown);
          rod([x,3.123,z],[x,2.181,z],.012,0x553327,5);
          for(let n=0;n<3;n++)lantern(x,2.888-n*.356,z,.399,n?0xc92a1a:null);
        }
      }else{
        const awning=j%3===0?0x99452e:teal;
        for(const s of [-1,1]){
          const a=W*.17*s,b=W*.404*s;
          quad([a,2.79,front+.2],[b,2.79,front+.2],[b,2.53,front+1.01],[a,2.53,front+1.01],awning);
          box((a+b)/2,2.45,front+1.01,Math.abs(a-b),.186,.042,awning);
          box((a+b)/2,2.39,front+1.04,Math.abs(a-b),.038,.029,0xe8d099);
          rod([b,2,front+.14],[b,2.55,front+.965],.031,wood,5);
        }
      }
      if(j%3===1){
        pot(-W*.38,front+.69,1.19);block(-W*.38,front+.69,.6,.6,.78);
      }
      const kiln=[0xf9f3e8,0xead1cc,0xdad7ce,0xccbfb3,null,0xfff1ec];
      roof(0,H+.2,0,bodyW+.34,D+1.13,1.16+j%2*.31,false,kiln[j%kiln.length]);
      // Stepped gables cap both ends of each row house.
      for(const s of [-1,1]){
        const xx=s*(bodyW*.5-.099);
        box(xx,H+.42,0,.22,.93,D+.12,shell);
        box(xx,H+.91,0,.29,.12,D+.23,0x545450);
        box(xx,H+1.19,0,.23,.49,D*.54,shell);
        box(xx,H+1.45,0,.29,.088,D*.58,0x545450);
      }
    });
  }

  const titles=interiors;
  const wasDepth=[8.45,8.35,8.8,8.75,8.15,8.96,8.47,8.2,8.48,8.3,9.12,8.72];
  const depthByRoom=[10.26,10.16,10.63,10.58,10.02,10.72,10.34,10.03,10.36,10.16,11.06,10.58];
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const j=i+(s>0?6:0),D=depthByRoom[j];
    // Keep every threshold and exterior guide in place. Add physically
    // usable space towards the backs, rather than uniformly scaling props.
    shop(s*(10.97+D*.5),-17.5+i*7,-s*Math.PI/2,7,D,j,titles[j],'xinghua-shop-'+j,wasDepth[j]);
  }
  // Two artisan workshops make the island in the lane. The side walls
  // have framed brick screens instead of a second, overlapping building.
  shop(0,3,0,7.92,6,6,'非遗工坊','xinghua-workshop',6,8.98);
  shop(0,-3,Math.PI,7.92,6,4,'木雕','xinghua-woodwork',6,8.98);
  for(const s of [-1,1])local(s*4.50,0,0,s*Math.PI/2,()=>{
    lane.sideWall(s);
    silks.court(s);
    box(0,.34,.06,11.81,.61,.15,stone);
    panel('granite',0,.33,.15,11.78,.63,6.35,.33);
    panel('brick',0,2.17,.017,11.91,3.1,7.44,1.94,s>0?0xfff3e7:0xe6c6bd);
    panel('cloud',0,3.36,.029,11.91,.176,12,1);
    for(let i=-2;i<=2;i++){
      const u=i*2.04;
      box(u,1.94,.07,1.65,2.17,.106,0xc9946c);
      box(u,1.96,.14,1.41,1.93,.11,clay);
      panel(s>0?'wood':'lattice',u,1.96,.204,1.409,1.91,1.53,1.72);
      for(let j=-2;j<=2;j++){
        box(u+j*.275,1.94,.22,.073,1.91,.055,0xe1b786);
        box(u,1.94+j*.36,.231,1.42,.061,.041,0xe3b98a);
      }
      orb(u,1.94,.23,.35,.35,.064,0xa45b3c,8,4);
      orb(u,1.94,.26,.23,.23,.069,shell,8,4);
    }
    block(0,0,11.96,.61);
  });
  // Small stage and benches close the far end of the lane.
  for(let i=-1;i<=1;i++){
    const D=i===0?6.26:7.02;
    shop(i*7.28,-19.45-D/2,0,7.28,D,8+i,['南琶','十音八乐','云锣'][i+1],['xinghua-lute','xinghua-music','xinghua-gong'][i+1],5);
  }
  for(const s of [-1,1]){
    for(const z of [-14.45,9.18]){
      const x=z>0&&s>0?4.897:7.39*s;
      box(x,.2,z,1.22,.42,1.18,stone);box(x,.45,z,1.31,.1,1.26,shell);
      tree(x,.46,z,z<0?1.44:1.25);
      block(x,z,1.35,1.33);
    }
    box(s*6.1,.45,-12.84,2.62,.157,.61,wood);
    for(const j of [-1,1])box(s*6.1+j*.94,.22,-12.84,.22,.41,.5,brown);
    block(s*6.1,-12.84,2.66,.68,1);
    const treeX=s<0?-8.13:4.282;
    if(s<0)tree(treeX,0,17.92,1.52);
    else local(treeX,0,17.92,0,()=>{
      // The tree is beside the steps, not disappearing on ascent. Use an
      // asymmetrically pruned crown: large branches face the alley and the
      // stair-facing tips remain inside this planting's own footprint.
      // Keep trunk, blocker and released random stream in their old places.
      rod([0,0,0],[-.103,4.14,.11],.254,0x6e4c39,7,.108);
      const crown=[
        [-.811,4.06,.24,.874,.86,.76],[-.44,4.42,-.44,.81,.82,.69],
        [-.72,4.52,.83,.88,1.03,.86],[-.29,5.08,.06,1.04,.96,.96],
        [.429,4.35,-.32,.70,.84,.83],[-1.17,3.8,.57,.69,.76,.76],
        [-.98,5.31,-.34,.66,.79,.72],[.221,5.34,.50,.78,.74,.72]
      ];
      const green=[0x476c47,0x6b8c47,0x7d9952,0x91aa58];
      for(const [i,[u,v,z,rx,ry,rz]] of crown.slice(0,low?5:8).entries()){
        rod([-.038,1.86+i*.122,.043],[u,v-.127,z],i<4?.122:.088,0x664630,5,.048);
        orb(u,v,z,rx,ry,rz,green[i%4],low?5:7,low?3:4);
        rnd();rnd();rnd();
      }
    });
    block(treeX,17.92,.56,.56);
  }
  // Old city gate is separated from the alley itself by an open passage,
  // instead of the previous invented low decorative screen.
  const ceilingNights=drumTower(k,THREE,low);
  const study=studyWalk(k,THREE,low,ceilingNights.street);
  roomZones.push({id:'xinghua-study-upstairs',title:'莆阳书房',bounds:[2.91,16.56,24.47,28.92,5.55,6.52]});
  local(12.45,0,27.37,Math.PI,()=>craft.add('莆阳书房',{
    u:0,v:0,lookU:1.021,lookV:.928,ground:5.65,to:(u,v)=>[12.45-u,27.37-v],yaw:Math.PI
  }));
  for(const s of [-1,1])local(s<0?-5.973:4.173,0,s<0?14.61:12.695,s<0?-.149:.095,()=>{
    box(0,.873,0,1.4,1.693,.123,0x623e32);box(0,1.754,0,1.53,.145,.268,0x63483c);
    plaque(s<0?'县巷 · 百工坊':'历史街区',0,1.248,.092,1.322,.48);
    block(0,0,1.48,.21,1.85);
  });

  // The western alley has a compact stone well. Its position and pattern
  // are interpretive; the recovered Lu well is not claimed to be here.
  local(-6.19,0,-3.22,0,()=>{
    block(0,0,2.32,2.29,1.05);
    rod([0,.01,0],[0,.14,0],1.19,stone,10,1.14);
    rod([0,.14,0],[0,.25,0],.986,shell,10,.971);
    rod([0,.25,0],[0,.77,0],.83,0x958975,10,.83);
    rod([0,.76,0],[0,.779,0],.69,0x284746,16,.69);
    function at(i,h,r){return [Math.cos(i*Math.PI/6)*r,h,Math.sin(i*Math.PI/6)*r]}
    for(let i=0;i<12;i++){
      const c=[0xb7ae9b,0xc2b7a3,0xa59c88,0xb7b09c][i%4];
      const b=i+.98;
      quad(at(i,.75,.9),at(b,.75,.9),at(b,.958,.9),at(i,.958,.9),c);
      quad(at(i,.958,.9),at(b,.958,.9),at(b,.958,.631),at(i,.958,.631),0xd3c5a9);
      quad(at(i,.958,.63),at(b,.958,.63),at(b,.75,.63),at(i,.75,.63),0x6e6a5e);
    }
    for(const s of [-1,1])box(.934*s,.821,0,.122,1.64,.13,wood);
    rod([-.998,1.56,0],[1.17,1.56,0],.061,brown,8);
    rod([-.251,1.56,0],[.17,1.56,0],.135,0xb08552,10);
    block(0,0,2.6,.24,1.72);
  });
  const handle=kit(THREE,low,195);
  handle.rod([0,0,0],[0,-.281,0],.044,brown,7);handle.rod([0,-.281,0],[.216,-.281,0],.042,wood,7);
  const crank=handle.finish().group;crank.position.set(-5.06,1.56,-3.22);group.add(crank);
  const fibre=kit(THREE,low,86);fibre.rod([0,0,0],[0,-.537,0],.012,0xc59961,5);const rope=fibre.finish().group;rope.position.set(-6.121,1.56,-3.115);group.add(rope);
  const bucketKit=kit(THREE,low,885);
  bucketKit.rod([0,0,0],[0,.171,0],.095,brown,13,.141);
  for(const j of [-1,1])bucketKit.rod([j*.107,.154,0],[0,.244,0],.009,0xe5bd70,4);
  bucketKit.rod([0,.171,0],[0,.176,0],.128,0x345453,12,.128);
  const bucket=bucketKit.finish().group;bucket.position.set(-6.121,.78,-3.115);group.add(bucket);
  const well={title:'西巷井绳',position:[-7.45,1.65,-1.475],target:[-6.876,1.581,-2.91],radius:1.39,label:()=>'转辘轳',workbench:['lane','well'],
    model:{eye:[-5.283,2.54,-1.48],at:[-6.021,1.197,-3.17],portraitFov:85,
     pose(a){this.value=a*100;bucket.position.y=.780+.34*a;crank.rotation.x=-.34*a/.135;rope.scale.y=1-.34*a/.537}
    }};
  // Traditional still-life: pots, a tea tray, three split-bamboo baskets and
  // heaps of local lychees beneath pleated paper umbrellas. Two routes differ.
  function umbrella(x,y,z,r,colors) {
    local(x,y,z,0,()=>{
      rod([0,-y,0],[0,.441,0],.038,0xa76a37,7);
      const n=low?14:20;
      const at=(i,t,h)=>[Math.cos(i*2*Math.PI/n)*r*t,h,Math.sin(i*2*Math.PI/n)*r*t];
      for(let i=0;i<n;i++){
        tri([0,.413,0],at(i,1,0),at(i+1,1,0),colors[i%2]);
        rod([0,.387,0],at(i,1,-.012),.013,0xb6753f,4,.013,false);
        rod([0,-.33,0],at(i,.568,.17),.014,0xbc8b4e,4,.014,false);
        quad(at(i,.869,.056),at(i+1,.869,.056),at(i+1,.912,.041),at(i,.912,.041),0xffd899);
      }
      orb(0,.437,0,.073,.082,.073,brown,6,3);
    });
  }
  function stall(x,z,rot,goods) {
    local(x,0,z,rot,()=>{
      const W=2.56,D=.91;
      block(0,0,W+.18,D+.21,2.8);
      box(0,.84,0,W,.123,D,0x9d6541);
      box(0,.68,0,W-.13,.22,D-.12,wood);
      panel('cloud',0,.689,D/2-.046,W-.19,.203,4,1);
      for(const k of [-1,1])for(const l of [-1,1])box(k*1.11,.41,l*.327,.093,.82,.098,brown);
      umbrella(-.45,2.196,-.31,1.41,goods?[0xc6452f,0xe07644]:[0x4a8275,0x5d9483]);
      if(goods){
        for(let i=-1;i<=1;i++){
          const px=i*.742;
          rod([px,.913,0],[px,1.071,0],.243,0xae7542,10,.32);
          for(const [h,r] of [[.961,.278],[1.055,.33]])rod([px,h,0],[px,h+.031,0],r,0xdb9f5a,10);
          cluster(k,px,1.192,0,.082,low);
          cluster(k,px-.084,1.152,.152,.064,low);
          cluster(k,px+.132,1.123,-.129,.065,low);
        }
      }else{
        for(let i=-1;i<=1;i++){
          const x=i*.67,c=[0x3c7162,0xe7d5b9,0xc77f46][i+1];
          rod([x,.906,0],[x,1.031,0],.143,c,10,.196);
          orb(x,1.11,0,.2,.17,.184,c,10,6);
          rod([x,1.19,0],[x,1.353,0],.103,c,10,.078);
          rod([x,1.349,0],[x,1.384,0],.103,0xdcb777,10);
          rod([x,1.383,0],[x,1.391,0],.067,0x3e382f,10);
        }
      }
    });
  }
  stall(-9.48,6.53,Math.PI/2,true);
  stall(9.43,-6.47,-Math.PI/2,false);
  // A pair of display benches flank the central workshop entry.
  for(const s of [-1,1]){
    local(2.78*s,0,6.68,0,()=>{
      box(0,.59,0,1.514,.116,.61,wood);
      for(const j of [-1,1])box(j*.608,.267,0,.104,.57,.45,brown);
      for(let i=-1;i<=1;i++){
        const x=i*.391;
        rod([x,.662,0],[x,.754,0],.148,0x86412d,7);
        orb(x,.914,0,.149,.207,.142,0xc58a5b,7,4);
        orb(x,1.111,0,.115,.121,.113,0xe2b27a,7,4);
        rod([x,1.187,0],[x,1.231,0],.17,0x593426,7,.082);
      }
      block(0,0,1.63,.66,1.33);
    });
  }
  // The retrofit remains an everyday walkthrough: no permanent seasonal
  // canopy or temporary event lights over this market pedestrian route.
  for(let i=0;i<26;i++)rnd(); // preserve subsequent distant trees/houses on the same seed
  for(let i=0;i<10;i++)tree(-22+i*4.73,0,-40.41,1.95+rnd()*.89,true);
  // The houses behind the lane show the city continues beyond the
  // miniature historic block. The vernacular facades are not named originals.
  function distantHouse(x,z,rot) {
    local(x,0,z,rot,()=>{
      const h=3+3*rnd(),w=6.9,d=5.7;
      box(0,h/2,0,w,h,d,walls[Math.floor(rnd()*walls.length)]);
      // The gable wall faces the avenue at the ends of the side streets.
      for(const s of [-1,1]){
        const x=s*(w*.5+.016);
        for(const dz of [-1.23,1.23]){
          const y=h*.65;
          quad([x,y-.51,dz-.53],[x,y+.51,dz-.53],[x,y+.51,dz+.53],[x,y-.51,dz+.53],0x645649);
          if(!low)box(x,y-.56,dz,.21,.096,1.24,0xba9c7a);
        }
      }
      for(const s of [-1,1]){
        const l=-w*.54,r=w*.54,t=h+1.6,e=s*d*.57;
        quad([l,t,0],[r,t,0],[r,h,e],[l,h,e],s<0?0x525856:0x666860);
        tri([s*w/2,h,-d/2],[s*w/2,t,0],[s*w/2,h,d/2],shell);
        box(0,h-.19,s*d*.5,5.1,.38,.07,wood);
      }
    });
  }
  for(const s of [-1,1]){
    for(let skip=0;skip<40;skip++)rnd(); // old silhouette consumed two draws for each of twenty houses
    for(let i=0;i<5;i++)distantHouse(-14.53+i*7.29,s<0?-43:i>=1&&i<=3?68.81:58.3,0);
  }
  courtyardBlocks(k,low);
  roomZones.push(temple(k,low,lamps));
  const gallery=backCourt(k,low,opera);
  roomZones.push({id:'xinghua-back-court',title:'戏乐后院',bounds:[-11.42,11.42,-37.72,-25.97,-.1,.94]});
  countyLane(k,THREE,low,lane);
  const actions=streetActions(k,THREE,low);
  const lightLane=lane.finish(),lightSilk=silks.finish();
  shade(-16,16,-37.76,21.4,0);
  shade(-11,10,41.87,64.28,.061);
  const spawn=[0,study.ground(0,48.66)+1.65,48.66],look=[0,6.6,26.72];
  lamps.finish();
  const setNight=t=>{lightSilk(t);lightLane(t);actions.setNight?.(t);ceilingNights.setNight(t);opera.setNight(t);study.setNight(t);lamps.setNight(t);};
  const update=(dt,time,pos,mode)=>{actions.update(dt,time);fit.update(dt);craft.update(dt);lamps.update(dt,pos,mode);};
  const interactions=[...actions.interactions,...fit.interactions,...craft.interactions,...gallery,well];
  // Extend the modern street beyond the heritage block so the return aerial
  // sees more city blocks, not the edge of a flat stage. No gameplay colliders.
  const backdropColors=[0x9e9d91,0xa9a699,0xb0ab9d,0xbab4a4,0x979d98];
  for(let row=0;row<2;row++){
    const z=80+row*18;
    flat(0,.008,z-7,132,5.6,0x737977);
    for(let j=-6;j<=6;j++){
      const x=j*10.5+(row?4.2:0),h=6.3+((Math.abs(j*7+row*3))%9)*1.24;
      const w=6.2+(Math.abs(j)%4)*.78,d=8.4+Math.abs(j+row)%3;
      if((j+row+14)%5===0)continue;
      box(x,h/2,z,w,h,d,backdropColors[(j+row+10)%5]);
      box(x,h+.19,z,w+.22,.35,d+.22,0x676b65);
      box(x+.82,h+.81,z+.97,w*.29,1.05,d*.24,0xa8a293);
      if(!low||row===0)for(let yy=2.25;yy<h-1;yy+=2.45)
        for(let i=-1;i<=1;i++)box(x+i*w*.25,yy,z-d/2-.012,1.04,.81,.025,0x6f7a77);
    }
  }
  outerStreets(k,low);
  const model=finish(),seatAnchors=[...fit.seats,...study.seats.map(s=>({...s,activity:'scroll'}))];
  // coastKit is shared with the temple scene. Look up only the exact chair
  // footprint by centre and rise, without applying exemptions to other props.
  for(const seat of seatAnchors){
    const [x,y,z]=seat.position;
    const c=model.colliders.find(({min,max})=>
      Math.abs((min[0]+max[0])*.5-x)<1e-5&&Math.abs((min[2]+max[2])*.5-z)<1e-5&&
      min[1]<y&&max[1]>y&&max[0]-min[0]<.825&&max[2]-min[2]<.825);
    if(c)c.seatId=seat.id;
  }
  // Measured in the authored model, never geographic camera coordinates.
  const landmarkStations=[
    {id:'xinghua-wenxian-front',title:'文献路 · 古谯楼正立面',position:[.17,1.711,48.76],look:[.21,6.51,30.23],status:'verified'},
    {id:'xinghua-arch-shade',title:'古谯门 · 券洞明暗',position:[-.37,1.65,27.92],look:[.46,2.42,22.26],status:'estimated'},
    {id:'xinghua-craft-lane',title:'县巷 · 铺面与巷深',position:[-7.87,1.65,1.0],look:[-11.6,2.43,-12.1],status:'estimated'},
    {id:'xinghua-study-window',title:'莆阳书房 · 回望文献路',position:[10.993,7.3,27.091],look:[10.56,6.12,45.83],status:'interpretive'}
  ];
  return {...model,...actions,setNight,interactions,update,seats:seatAnchors,rooms:fit.allRooms,roomZones,landmarkStations,experienceAudit:craft.audit,shopAudit:{rearRooms,fixtures:lamps.items.length,pool:lamps.slots.map(o=>o.L)},
    publicDoors:[
      {id:'xinghua-main-arch',title:'古谯门通洞',outside:[0,32.211],inside:[0,20.9]},
      ...fit.allRooms.map((q,i)=>({id:'xinghua-shop-'+i,title:q.id,outside:q.outside,inside:q.inside})),
      {id:'xinghua-workshop',title:'非遗工坊',outside:[0,6.807],inside:[0,4.411]},
      {id:'xinghua-woodwork',title:'木雕间',outside:[0,-6.79],inside:[0,-4.459]},
      {id:'xinghua-lute',title:'南琶结构室',outside:[-7.28,-18.802],inside:[-7.28,-21.055]},
      {id:'xinghua-music',title:'十音八乐',outside:[0,-18.682],inside:[0,-21.257]},
      {id:'xinghua-gong',title:'云锣陈列',outside:[7.28,-18.778],inside:[7.28,-21.206]},
      {id:'xinghua-back-court',title:'戏乐后院',outside:[0,-24.83],inside:[0,-26.506]},
      ...study.doors,...templeDoors],
    photoPockets:{xinghua:{x:5.75,z:35.10,yaw:0},xinghuaChenghuang:templePhoto,puxian:{x:-2.3,z:-27.8,yaw:0}},
    photoKeepClear:[[[0,19.8],[0,31.22],1.53],[[7.146,9.812],[7.146,23.27],.78],...fit.allRooms.map(q=>[q.outside,q.inside,.51])],
    spawn,look,bounds:[-23.19,23.19,-37.76,64.24],ground:(u,v)=>v>=49.01?.061:study.ground(u,v),
    sky:0xbcd5df,fog:{color:0xe6dfcf,near:31,far:105},
    tour:[{position:[12.32,23.54,48.55],look:[0,8.2,26.72]},
      {position:[9.44,23.8,27.07],look:[0,9.24,18.64]},
      {position:[2.24,15.66,11.31],look:[0,3,-7]},
      {position:[-11.83,14.42,-7.92],look:[.3,4.7,-19.26]},
      {position:[-15.9,19.7,12.34],look:[1.25,7.56,26.72]},
      {position:[-13.42,22.68,30.76],look:[.31,10.21,26.72]},
      {position:[2.87,10.08,44.47],look:[0,7.31,26.72]},{position:spawn,look}],
    hotspots:[
      {position:[-.4925,1.711,47.912],title:'兴化府城隍庙',text:'看两侧石狮与圆窗之间的层次，从中间的山门穿过天井，便是正殿。'},
      {position:[0,1.65,36.71],title:'文献路 · 古谯楼',text:'坐北朝南的古谯楼是兴化古城的地标。石砌基台两端伸出，形成凹字形。上部木构楼阁面阔九间、进深五间，屋顶两重檐。进中间门洞可以继续沿街走。'},
      {position:[0,1.65,26.24],title:'古谯门',text:'从文献路抬头看「古谯门」门额。下面三块小石刻各有一组坎卦，中间一横相连，上下两横断开。'},
      {position:[-.86,1.62,15.78],title:'兴化府街口',text:'莆田荔城的兴化府街区至今仍可读出宋代以来的里弄格局。县巷南端的石坊题为「文献名邦」，北端题为「壶兰雄邑」。这里把两坊之间的街巷缩短了，可以穿过非遗工坊，也可以从井边绕行。'},
      {position:[2.05,1.59,7.67],title:'巷里的手艺',text:'木雕、泥塑和玉雕等非遗项目在街区汇聚。沿着工坊侧墙走，看看砖格、木棂与瓦顶在不同光线下的层次。'},
      {position:[0,1.65,3.8],title:'工坊里的木船',text:'入口左侧摆着一艘小木船，船身和帆片分层雕出。试着转动展台，看看船头的形状，再从工坊后门穿过去。'},
      {position:[0,1.65,-3.6],title:'木雕间',text:'莆田木雕是街区展示的传统手艺之一。沿着通道走出木雕间，前面就是古乐铺和院落。'},
      {position:[-12.93,1.65,3.5],title:'莆仙戏服',text:'莆仙戏里不少衣装有自己的称呼，例如「统」和「素」。在这副教学衣架上抬起双袖，可以从袖口到领缘细看花饰。'},
      {position:[-7.28,1.65,-21.528],title:'南琶陈列',text:'南琶是莆仙十音八乐使用的乐器之一。把展品分成两边看：弦沿着面板延伸，琴头向后弯折。'},
      {position:[-12.72,1.65,10.5],title:'荔枝铺',text:'门口竹篮装着连枝的荔枝。挑一颗，从果蒂往下剥开，比较粗糙的红色外皮、浅粉内侧和白色果肉。'},
      {position:[-7.45,1.64,-1.47],title:'一口老井',text:'古街修缮时，人们在查阅文献、走访居民后，于2022年找回了禄井。观察井栏上的辘轳结构，看看井绳如何收放。'},
      {position:[.28,1.58,-15.58],title:'戏曲与古乐',text:'兴化府不定期上演莆仙戏、十音八乐等节目。'},
      {position:[0,1.65,-21.95],title:'穿堂听音',text:'十音可用云锣，八乐不用云锣。穿过这间铺子，就到了戏乐后院，正对院子的是莆仙戏台。'},
      ...fit.guides,...study.guides,...craft.guides,
      {position:[0,1.65,-31.76],title:'古乐后院',text:'穿过门楼再回望，两边是廊，中间露出一方天井。看台上的三尊莆仙戏人偶，再到右廊试弹南琶、敲响云锣。'}
    ]};
}
