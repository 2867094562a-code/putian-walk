import {templeV9Play} from './templeV9Play.js';
import {expandedGallery,galleryZones} from './templePavilions.js';
import {shaolinApproach} from './templeObserved.js';
import { addRitual } from '../ritual.js';
import { templeHall } from './templeHall.js';
import { templeVisits } from './templeVisits.js';
import { templeKit } from './temples.js';
import { shaolinGateEaves,templeLandmarkStations } from './templeV11.js';
import { bakedTemple } from './templeAtlasV18.js';
import {shaolinResetDetails} from './shaolin-reset-details.js';
import {shaolinPines} from './shaolin-pines.js';

// Present-day mountain setting, gate and court, interpreted for exploration.
// Reference: 福建莆田南少林寺, https://www.zgnsls.com/company.html .
export function build(THREE,{low=false}={}) {
  const K=templeKit(THREE,low,9327);
  const {group,box,ashlar,timber,pillar,shade,cyl,stone,beam,quad,block,pavement,tree,lantern,roof,pick,random}=K;
  group.name='九莲山 · 莆田南少林寺';
  const baked=bakedTemple(THREE,group,low,'shaolin');
  const pines=shaolinPines(THREE,K);
  const red=0x9c3829, wood=0x763229, deep=0x472e26, gold=0xe6b662, ochre=0x8c4a3e;
  const roofTile=0x495951, ridge=0x805a4e, white=0xc9cbc1;
  const path=[0x9ca49a,0x959b91,0x9ea69f,0x8e9793,0xa6aca1,0xadb1a6];
  const steps=20, run=.53, lift=.165, H=steps*lift, toe=19.6, top=toe-run*steps;
  // Same tread interval for visible stair geometry and the collision/walk height sampler.
  const bankY=z=>H*Math.max(0,Math.min(1,(toe-z)/(toe-top)));
  const ground=(x,z)=>z<-17?shrine.ground(z):
   (z>top&&z<toe&&Math.abs(x)>5.67)?bankY(z):lift*Math.max(0,Math.min(steps,Math.ceil((toe-z)/run)));
  // Sink the broad grass base beneath the asphalt and its authored banks.
  box(0,-.61,0,275,.89,275,0x6f8651);
  K.hills([0x375850,0x40655c,0x51736d,0x628376,0x708d81],62.8);
  pavement(0,0,26,38,12.8,25,10,path);
  shaolinApproach(THREE,K,H,baked);
  box(0,H/2-.121,(top-17)/2,42,H,top+17,0x877b68);
  pavement(0,H,(top-17)/2,42,top+17,28,18,path);
  shade(-.64,H,3.34,12.12,3.65,.42);
  shade(-1.3,H,-16.91,13.2,2.103,.32);
  shade(-.61,0,19.5,7.2,1.48,.2);
  for(let i=0;i<steps;i++){
    const z=toe-(i+.5)*run,h=(i+1)*lift;
    box(0,h/2-.038,z,11.3,h+.015,run,0x897e68);
    for(let j=0;j<7;j++){
      const stepWidth=11.3/7;
      // Only the horizontal worn tread uses this chart. The old slab is
      // the unchanged visible riser, and the walk solver still uses its height.
      const x=(j-3)*stepWidth,w=stepWidth-.013,d=run-.013;
      // Recess the concrete carrier; the baked stone is the only finished tread.
      ashlar(x,h-.0365,z,w,.035,d,path[(j+3*i)%path.length]);
      baked.quad('step',[[x-w/2,h+.001,z+d/2],[x+w/2,h+.001,z+d/2],
        [x+w/2,h+.001,z-d/2],[x-w/2,h+.001,z-d/2]],path[(j+3*i)%path.length]);
    }
    box(0,h-.046,z+run/2,11.38,.074,.067,white);
    for(const s of [-1,1]){
      box(s*3.35,h+.003,z,.09,.014,run,0x907b5c);
      box(s*5.42,h+.05,z,.49,.21,run+.009,0x9b947f);
    }
  }
  baked.finish();
  for(const s of [-1,1]){
    block(13.13*s,(top+toe)/2,16.04,toe-top+.62);
    for(let i=0;i<=5;i++){
      const z=toe-.02-i*run*4,y=H*i/5;
      box(s*5.42,y+.594,z,.31,1.35,.31,0xc3b9a2);
      box(s*5.42,y+1.23,z,.41,.13,.41,white);
      stone(s*5.42,y+1.46,z,.18,.246,.18,0xeddfc7);
      ashlar(s*5.42,y+.16,z,.473,.315,.473,0xaaa18b);
      ashlar(s*5.42,y+.39,z,.407,.15,.407,white);
      ashlar(s*5.42,y+1.123,z,.361,.081,.361,0x978e7a);
      if(i<5)for(let k=1;k<=3;k++){
        const zz=z-run*k,yy=y+k*lift;
        ashlar(s*5.42,yy+.721,zz,.101,.498,.1,0xcac1ab);
      }
    }
    for(const y of [.5,.99])beam([s*5.42,y,toe+.04],[s*5.42,y+H,top-.06],.08,0xe3d7c2,true);
    quad([s*5.67,0,toe],[s*22,0,toe],[s*22,H,top],[s*5.67,H,top],0x526d3e);
    for(let i=0;i<33;i++){
      const x=s*(6.9+random()*14),z=top+random()*(toe-top);
      // The sloping bank stops at the two landings. The old centres were
      // within that strip, but up to 1.6 m of each rock crossed the treads.
      const bankZ=Math.max(top+1.633,Math.min(toe-1.633,z));
      stone(x,bankY(bankZ)+.13,bankZ,1.6,.72+random()*1.04,1.47,pick([0x455b36,0x648543,0x668156,0x667458,0x85816e]),i);
      if(i%4===0){
        const height=6+random()*7;
        if(Math.abs(x)>5.90+height*.264)pines.tree(x,bankY(z)-.025,z,height,false);
      }
    }
    for(let i=0;i<4;i++){
      const x=s*(i%2===0?9.2:14.8),z=23+2.42*i;
      shade(x-.42,0,z-.46,2.77,2.45,.31);
      pines.tree(x,-.023,z,6+random()*4);cyl(x,.08,z,.95,.15,0x907d65);
    }
    if(s>0)lantern(s*11.92,0,22.05,.754);
    for(const z of [-4.7,-13.1]){
      const x=13.92*s;
      shade(x-.8,H,z-.8,4.7,5.6,.37);
      box(x,H+.18,z,4.7,.36,5.25,0x94988a);box(x,H+.4,z,4.43,.12,4.94,0x668348);
      block(x,z,4.7,5.25);
      tree(x,H+.45,z,8.6+random()*2,false,false);
      for(let j=0;j<10;j++)stone(x+3.1*random()-1.55,H+.59,z+4*random()-2,.71,.39+random()*.62,.71,pick([0x4c7244,0x849f48,0xb96537]),j);
    }
    for(const z of [-4.4,-13.8])lantern(9.4*s,H,z,.84);
  }
  // Visitors can walk through any of the three apertures. The spandrels are true
  // curved bridge surfaces, not facade decals painted over a solid wall.
  const gateZ=4, bays=[[-5.65,1.29,1.91],[0,2.025,2.43],[5.65,1.29,1.91]];
  const roofHeight=H+5.88;
  function lattice(x,y,z,w,h,n){
    const bay=w/n,r=h*.4;
    timber(x,y,z,w,h,.14,0x523b2e);
    box(x,y,z+.08,w-.12,h-.061,.044,0x315046);
    for(const sign of [-1,1])box(x,y+h*.468*sign,z+.13,w,.046,.069,gold);
    for(let i=0;i<n;i++){
      const m=x-w*.5+bay*(i+.5);
      for(const sign of [-1,1]){
        beam([m-bay*.44,y,z+.13],[m,y+sign*r,z+.13],.023,0xd99048,true);
        beam([m,y+sign*r,z+.13],[m+bay*.44,y,z+.13],.023,0xd99048,true);
      }
      if(!low)stone(m,y,z+.158,.078,.078,.041,0xecc688);
    }
  }
  function wall(x0,x1){
    const x=(x0+x1)/2,w=x1-x0;
    ashlar(x,H+2.87,gateZ,w,5.74,2.11,ochre);
    box(x,H+.38,gateZ,w+.016,.75,2.28,0x736658);
    for(let i=0;i<2;i++)for(let j=0;j<2;j++)
      ashlar(x+(j-.5)*w/2,H+i*.375+.1875,gateZ,w*.5-.017,.354,2.307,i===j?0xb5a893:0xc2b39e);
    ashlar(x,H+.784,gateZ,w+.016,.113,2.43,0xe2d3b5);
    block(x,gateZ,w,2.29);
  }
  let last=-9.08;
  for(const [x,r,base] of bays){
    wall(last,x-r);last=x+r;
    const at=(a,z,extra=0)=>[x+Math.cos(a)*(r+extra),H+base+Math.sin(a)*(r+extra),z];
    for(let i=0;i<16;i++){
      const a=i/16*Math.PI,b=(i+1)/16*Math.PI;
      for(const s of [-1,1]){
        const z=gateZ+s*1.055,p=at(a,z),q=at(b,z);
        quad(p,q,[q[0],H+5.74,z],[p[0],H+5.74,z],ochre);
        const lip=z+s*.114;
        quad(at(a,z),at(b,z),at(b,lip),at(a,lip),0xa2957c);
        quad(at(a,lip),at(b,lip),at(b,lip,.251),at(a,lip,.251),0x89795e);
        quad(at(a+.004,lip+s*.011),at(b-.004,lip+s*.011),at(b-.004,lip+s*.011,.232),at(a+.004,lip+s*.011,.232),i%2?white:0xd9ccb1);
        quad(at(a,lip,.251),at(b,lip,.251),at(b,z,.251),at(a,z,.251),0xb4976d);
        beam(at(a,lip,.261),at(b,lip,.261),.029,0x785342);
      }
      quad(at(a,gateZ-1.055),at(b,gateZ-1.055),at(b,gateZ+1.055),at(a,gateZ+1.055),0x897562);
      if(!low)beam(at(a,gateZ-1.055),at(a,gateZ+1.055),.012,0x524638);
    }
    for(const s of [-1,1]){
      box(x+(r+.099)*s,H+base*.5,gateZ,.21,base,2.302,0x80735e);
      for(let j=0;j<4;j++)ashlar(x+(r+.104)*s,H+base*(j+.5)/4,gateZ,.233,base/4-.016,2.331,white);
      ashlar(x+(r+.107)*s,H+base-.012,gateZ,.361,.13,2.50,0xc9b58f);
      // Door leaves rest against the side of each opening. The centre remains clear.
      const u=x+(r-.097)*s;
      timber(u,H+base*.49,gateZ,.145,base*.964,1.96,wood);
      block(u,gateZ,.159,1.97);
      for(const h of [.153,.496,.838]){
        timber(u-s*.074,H+base*h,gateZ,.085,.118,1.97,deep);
        for(let l=-2;l<=2;l++)stone(u-s*.13,H+base*h,gateZ+l*.36,.039,.043,.043,0xdeac61);
      }
    }
  }
  wall(last,9.08);
  for(const s of [-1,1]){
    lattice(5.65*s,H+4.08,gateZ+1.128,3.22,.637,6);
    // The red infill begins at the stone foot, not behind its shared end face.
    box(15*s,H+2.03,gateZ,12,2.54,.82,ochre);block(15*s,gateZ,12,.84);
    box(15*s,H+.38,gateZ,12,.76,.98,0xb29f83);
    box(15*s,H+3.35,gateZ,12,.15,1.17,0xe6d29e);
    box(15*s,H+3.54,gateZ,12,.29,1.34,roofTile);
    box(15*s,H+3.75,gateZ,12,.18,.69,ridge);
    for(const x of [3.18,7.99]){
      pillar(s*x,H+2.91,gateZ+1.27,.23,5.65,red);block(s*x,gateZ+1.27,.57,.57);
      cyl(s*x,H+.31,gateZ+1.27,.36,.63,0xbeb39b);
      for(const h of [.121,.592,.741])cyl(s*x,H+h,gateZ+1.27,.381,.091,h<.7?white:0x9d8a6e);
      cyl(s*x,H+.697,gateZ+1.27,.28,.18,0xd3c2a6);
      cyl(s*x,H+.87,gateZ+1.27,.244,.09,0xc8934b,.244,low?10:16);
      for(const h of [4.67,5.1,5.5])cyl(s*x,H+h,gateZ+1.27,.248,.085,gold,.248,low?10:16);
      box(s*x,H+5.49,gateZ+1.38,.86,.27,.68,wood);
      box(s*x,H+5.69,gateZ+1.5,1.42,.16,.94,0x496963);
      for(const dir of [-1,1]){
        beam([s*x,H+4.911,gateZ+1.339],[s*x+.713*dir,H+5.53,gateZ+1.641],.081,wood,true);
        beam([s*x,H+5.242,gateZ+1.47],[s*x+.477*dir,H+5.46,gateZ+1.69],.033,gold,true);
      }
    }
    // Bronze-trimmed red hanging lanterns under the portico.
    for(const x of [4.02,8.63]){
      const X=x*s,z=gateZ+1.984;
      cyl(X,H+5.13,z,.031,1.21,deep);
      stone(X,H+4.38,z,.335,.415,.335,0xd54724);
      for(const d of [-.32,.32])cyl(X,H+4.38+d,z,.183,.068,gold);
      cyl(X,H+3.88,z,.04,.32,0xf5b54d);
      cyl(X,H+3.722,z,.086,.206,0xa21f19,.043,8);
      if(!low)for(let i=0;i<8;i++){
        const a=i/4*Math.PI;
        const at=(d,h)=>[X+Math.cos(a)*d,H+4.38+h,z+Math.sin(a)*d];
        for(const t of [-1,1])beam(at(.319,0),at(.184,t*.329),.014,gold);
      }
    }
  }
  box(0,H+5.675,gateZ,18.86,.27,3.69,wood);
  for(let i=-11;i<=11;i++){
    box(i*.793,H+5.671,gateZ+2.073,.226,.139,1.14,0x773125);
    box(i*.793,H+5.666,gateZ+2.67,.177,.103,.057,gold);
  }
  box(0,H+5.53,gateZ+1.784,18.73,.087,.16,gold);
  shaolinGateEaves(K,roofHeight,gateZ);
  K.plaque('地摩三入',0,H+5.038,gateZ+1.4,3.75,.9375);
  // Courtyard paving: two thin inlaid circles, interrupted at the two paths.
  for(const r of [5.4,5.72]){
    for(let i=0;i<72;i++){
      if(i%18===0)continue;
      const a=i/36*Math.PI,b=(i+1)/36*Math.PI;
      const pos=(angle,rad)=>[Math.cos(angle)*rad,H+.013,-8.5+Math.sin(angle)*rad];
      quad(pos(a,r),pos(a,r+.101),pos(b,r+.101),pos(b,r),r>5.5?0x997149:0x9b876f);
    }
  }
  const side=galleryZones.shaolin;
  for(const s of [-1,1]){
    const x=s*19.68;
    const spans=s<0?[[-17.067,4.413]]:[[-17.067,side.start],[side.end,4.413]];
    for(const [a,b] of spans){
      const z=(a+b)*.5,len=b-a;
      box(x,H+1.71,z,1.36,3.41,len,0xb3a99b);block(x,z,1.36,len);
      box(x,H+3.47,z,2.47,.34,len,roofTile);
      box(x,H+3.74,z,1.42,.24,len,ridge);
    }
    for(let i=0;i<6;i++){
      const z=1.5-i*3.45;
      if(s>0&&z>side.start-.8&&z<side.end+.8)continue;
      box(x-s*.72,H+1.97,z,.16,1.29,1.84,deep);
      for(let j=-3;j<=3;j++)box(x-s*.84,H+1.97,z+.275*j,.124,1.35,.085,0xe0b876);
    }
    if(s>0){
      for(const z of [side.start,side.end]){
        ashlar(x,H+1.725,z,1.12,3.45,.382,0xb2b1a3);block(x,z,1.13,.395);
        box(x,H+3.58,z,1.346,.238,.59,0x596654);
      }
      box(x,H+3.749,(side.start+side.end)*.5,2.41,.258,side.end-side.start,roofTile);
      for(let i=0;i<8;i++){
        const z=side.start+(side.end-side.start)*(i+.5)/8;
        beam([x-1.304,H+3.634,z],[x+.812,H+3.634,z],.081,0x584439,true);
      }
    }
  }
  const shrine=templeHall(THREE,K,H,-17,true);
  const detail=shaolinResetDetails(THREE,K,H,shrine,side);
  // Bolt the shielded fixture to the exposed inner face, not inside the masonry.
  // Its outer edge stays clear of the open approach to the east flight.
  const pathFixture=new THREE.Group();
  pathFixture.name='东侧廊道 / 下照灯';
  const hood=new THREE.Mesh(new THREE.BoxGeometry(.257,.166,.326),new THREE.MeshStandardMaterial({color:0x423e32,roughness:.89}));
  const diffuser=new THREE.Mesh(new THREE.BoxGeometry(.211,.025,.279),new THREE.MeshStandardMaterial({color:0x987748,emissive:0xffbb78,emissiveIntensity:.07}));
  hood.position.set(18.893,H+2.297,-16.39);diffuser.position.set(18.879,H+2.204,-16.39);
  pathFixture.add(hood,diffuser);
  const passageLight=new THREE.SpotLight(0xffc08a,.82,8.7,.54,.67,2.0);
  passageLight.position.set(18.84,H+2.181,-16.38);passageLight.target.position.set(18.32,H,-15.63);
  pathFixture.add(passageLight,passageLight.target);group.add(pathFixture);
  const visits=templeVisits(THREE,K,true,H,shrine);
  const gallery=expandedGallery(THREE,K,true,H);
  const playV9=templeV9Play(THREE,K,true,H,shrine);
  for(let i=0;i<(low?47:95);i++){
    const a=2.4*i,r=29+random()*13,x=Math.sin(a)*r,z=Math.cos(a)*(r+(Math.cos(a)<0?51:9)),h=9+random()*11;
    if(x>side.x0-1&&z>side.z0-5&&z<side.z1+4)continue;
    // A scenic conifer beside the back wall grows from valley grade, while
    // the nearby path is six metres higher. Prevent the lower crown itself
    // (not just the trunk centre) from growing into the public terrace.
    const crown=.25*h;
    const overBack=z<-50&&z+crown>-64.83&&Math.abs(x)-crown<19.02;
    // Keep the entire mountain-road strip clear, including both shoulders.
    const nearSouthSlot=z>29&&Math.abs(x)<27+.25*h&&z+.25*h>35&&z-.25*h<54.5;
    tree(x,-.15,overBack?Math.min(z,-65.4-crown):nearSouthSlot?55.4+crown:z,h,true,false);
  }
  // An open balustrade at the edge of the scenic walk, with hills in the distance.
  for(const [l,r] of [[-19,-2.15],[2.85,19]]){
    const x=(l+r)/2;
    box(x,.14,32.13,r-l,.27,.39,0x928979);
    for(let i=0;i<=6;i++){
      const x=l+(r-l)*i/6;
      box(x,.58,32.13,.286,1.16,.286,0xbbb19e);
      box(x,1.219,32.13,.38,.119,.38,white);
    }
    for(const y of [.48,.91])box(x,y,32.13,r-l,.144,.151,0xcebea2);
    block(x,32.13,r-l,.389,1.26);
  }
  for(const s of [-1,1])for(let i=0;i<43;i++){
    const x=s*(23.14+random()*7.8),z=-65+random()*99,dx=2.8+random(),h=3.4+random()*2.2,c=pick([0x4f7147,0x66784c,0x567348]);
    if(x>side.x0-1&&z>side.z0-5&&z<side.z1+5)continue;
    stone(x,0,z,dx,h,3.9,c,i);
  }
  pines.finish();
  const landmarkStations=templeLandmarkStations('shaolin',shrine,H);
  const interactions=[...visits.interactions,...gallery.actions,...playV9.interactions,...detail.actions];
  const avatar={...K.finish(),...visits,sky:0xbacacf,fog:{color:0xb1c3c0,near:32,far:123},
    templeBounce:[0,shrine.H+3.89,shrine.altar+4.18,26,12.1],

    publicDoors:[
      ...side.doors.map((z,i)=>({id:'martial-gallery-'+(i+1),title:'武术文化展示区 '+(i+1)+'号门',outside:[23.46,z],inside:[25.59,z]})),
      ...[-7.47,0,7.47].map((x,i)=>({id:'main-hall-front-'+i,title:'大雄宝殿前门 '+(i+1),outside:[x,shrine.entry+1.23],inside:[x,shrine.entry-1.11]})),
      ...[-1,1].map(s=>({id:'main-hall-side-'+s,title:s<0?'大雄宝殿西侧门':'大雄宝殿东侧门',outside:[s*14.36,shrine.entry-6.49],inside:[s*12.01,shrine.entry-6.49]})),
      ...[-5.65,0,5.65].map((x,i)=>({id:'mountain-gate-'+i,title:'山门开口 '+(i+1),outside:[x,5.71],inside:[x,2.29]})),
    ],
    landmarkStations,
    photoPockets:{shaolin:{x:10.36,z:-10.26,yaw:-.43,hint:'穿过山门，抬头看石阶上方的三道檐，再对比照片里的台基与栏杆。'}},
    roomZones:playV9.zones,seats:gallery.seats,interactions,
    setNight(t){visits.setNight(t);gallery.setNight(t);detail.setNight(t);passageLight.intensity=.82+14.4*t;diffuser.material.emissiveIntensity=.07+.61*t;},
    update(dt,time,p,mode){visits.update(dt,time,p,mode);gallery.update(dt,time,p,mode);playV9.update(dt);detail.update(dt);},
    ground:(x,z)=>{
      if(z>31.65&&Math.abs(x)>6.2)return NaN;
      const eastRoom=z>=side.z0+.27&&z<=side.z1-.27;
      const edge=z<-17?19.28:z<=top?18.99:18.55;
      return x>edge&&!eastRoom?NaN:ground(x,z);
    },
    // The road connector passes through the five-metre break in the railing.
    // Place the eye on that paved approach and keep the previous side limits.
    spawn:[.35,1.65,36.9],look:[0,3.87,24.04],bounds:[-18.68,side.x1-.27,-64.23,37.32],
    clearTourLaunch:{position:[.35,1.65,36.9],look:[0,3.87,24.04]},
    tour:[
      {position:[-22,27,34],look:[0,5,-4]},
      {position:[3.72,14.7,21.9],look:[0,H+4.9,4.0]},
      {position:[1.5,20.6,8.8],look:[0,7.5,-19]},
      {position:[20,21,6],look:[30,5,-10]},
      {position:[-7,18,-7],look:[0,9.7,-26]},
      {position:[5.6,10.8,-14],look:[0,10.4,-29]},
      {position:[0,8,-8],look:[0,8.7,-21]},
      {position:[0,21,11],look:[0,8.4,-11]},
      {position:[.35,1.65,36.9],look:[0,3.87,24.04]}
    ],
    hotspots:[...gallery.hotspots,
      {position:[-2.67,1.65,21.82],title:'九莲山下',text:'九莲山景区入口先过四柱石牌坊：从正面数有五处檐顶，中央最高，左右各向下降两级。继续上石阶，才到题作「入三摩地」的山门。'},
      {position:[.36,H+1.52,7.54],title:'穿过山门',text:'站到檐下看瓦檐怎样向外伸出，再从中央门洞望向莲池与后面的殿阶。'},
      {position:[3.03,H+1.52,-10.97],title:'莲池与殿阶',text:'两侧是莲池，中央石阶通向殿堂。回头看山门如何随坡层层退开。'},
      {position:[0,shrine.H+1.65,shrine.entry-5.72],title:'大雄宝殿',text:'正殿的多重灰瓦檐与白石阶在院中对照分明。进门后抬头看梁架，再沿外侧走道看供台。'},
      {position:[0,shrine.H+1.65,-54.71],title:'后院木台',text:'从殿侧沿石径绕到背面。木台边的松树比院墙高，回头能看到殿檐与山林的过渡。'}
    ]};
  return addRitual(THREE,avatar,{
    shop:[8.95,0,25.22],light:[-10.4,H,-15.65],urn:[8.66,shrine.H,shrine.porch-1.42],
    cushions:shrine.cushions,yaw:0
  });
}
