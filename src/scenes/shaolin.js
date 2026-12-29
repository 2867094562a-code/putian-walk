import {templeV9Play} from './templeV9Play.js';
import {expandedGallery,galleryZones} from './templePavilions.js';
import {shaolinApproach} from './templeObserved.js';
import { addRitual } from '../ritual.js';
import { templeHall } from './templeHall.js';
import { templeVisits } from './templeVisits.js';
import { templeKit } from './temples.js';
import {shaolinEntry,shaolinCloisters,shaolinRanges} from './shaolinAxis.js';
import { templeLandmarkStations } from './templeV11.js';
import { bakedTemple } from './templeAtlasV18.js';
import {shaolinResetDetails} from './shaolin-reset-details.js';
import {shaolinPines} from './shaolin-pines.js';

// Present-day mountain setting, gate and court, interpreted for exploration.
// Reference: 福建莆田南少林寺, https://www.zgnsls.com/company.html .
export function build(THREE,{low=false}={}) {
  const K=templeKit(THREE,low,9327);
  const {group,box,ashlar,shade,cyl,stone,beam,quad,block,pavement,tree,lantern,pick,random}=K;
  group.name='九莲山 · 莆田南少林寺';
  const baked=bakedTemple(THREE,group,low,'shaolin');
  const pines=shaolinPines(THREE,K);
  const deep=0x472e26;
  const roofTile=0x607b74, ridge=0x869c91, white=0xc9cbc1;
  const path=[0x9ca49a,0x959b91,0x9ea69f,0x8e9793,0xa6aca1,0xadb1a6];
  const steps=20, run=.53, lift=.165, H=steps*lift, toe=19.6, top=toe-run*steps;
  // Same tread interval for visible stair geometry and the collision/walk height sampler.
  const bankY=z=>H*Math.max(0,Math.min(1,(toe-z)/(toe-top)));
  const ground=(x,z)=>z<-17?shrine.ground(z):
   (z>top&&z<toe&&Math.abs(x)>5.67)?bankY(z):lift*Math.max(0,Math.min(steps,Math.ceil((toe-z)/run)));
  // Sink the broad grass base beneath the asphalt and its authored banks.
  box(0,-.61,0,275,.89,275,0x6f8651);
  K.hills([0x375850,0x40655c,0x51736d,0x628376,0x708d81],62.8);
  // A finer square grid spans the forecourt. Restore the seed after it so
  // that a paving change doesn't move trees or roadside clearance.
  K.withSeed(9042,()=>pavement(0,0,26,38,12.8,58,20,[0xaaa99d,0xaead9f,0xb7b4a7,0xabaea4,0xb5b4a9]));
  for(let i=0;i<250;i++)random();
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
      stone(x,bankY(bankZ)-.031,bankZ,1.15,.34+random()*.424,1.02,pick([0x658145,0x789649,0x719259,0x68824b,0x8a985b]),i);
      if(i%4===0){
        const height=6+random()*7;
        if(Math.abs(x)>15.4&&z>12.49)pines.tree(x,bankY(z)-.025,z,height*.72,false);
      }
    }
    for(let i=0;i<4;i++){
      const x=s*(i%2===0?9.2:14.8),z=23+2.42*i;
      if(i>0)shade(x-.42,0,z-.46,2.77,2.45,.31);
      const h=5.3+random()*2.67;
      // Individual tree wells have a pale stone lip, a soil disk and an
      // open trunk. Use the same trunk collider as the existing planting.
      if(i===0)continue;
      cyl(x,.094,z,1.141,.181,0x928472,1.141,12);
      cyl(x,.188,z,1.162,.073,0xc9b9a6,1.162,12);
      cyl(x,.228,z,.97,.048,0x836e4b,.97,12);
      cyl(x,.281*h,z,.117,h*.564,0x605039,.103,8);
      for(let j=0;j<11;j++){
        const a=j*2.398,q=1-j/12,r=h*(.068+.129*q),b=[x+Math.cos(a)*r,h*(.59+j*.036),z+Math.sin(a)*r];
        beam([x,h*(.334+j*.028),z],b,.059,0x604931);
        stone(...b,h*.135,h*.159,h*.139,[0x648448,0x779048,0x90813e,0x748949][(j+2*i)%4],a);
      }
      block(x,z,1.942,1.942);
    }
    if(s>0)lantern(s*11.92,0,22.05,.754);
    for(const z of [-3.345,-13.928]){
      const x=13.92*s;
      shade(x-.56,H,z-.33,3.645,2.619,.33);
      box(x,H+.153,z,4.7,.305,3.283,0x94988a);
      box(x,H+.317,z,4.431,.083,3.014,0x667c40);
      block(x,z,4.7,3.283);
      for(let j=0;j<10;j++){
        const theta=j*2.4;
        stone(x+1.534*Math.cos(theta),H+.534,z+.833*Math.sin(theta),.59,.47+Math.sin(j*4.3)**2*.327,.551,[0x4c7244,0x849f48,0x5f8038][j%3],j);
      }
      // A small clipped crown stays below the end rooms of the cross walk.
      if(z>-6){
        cyl(x,H+1.46,z,.123,2.5,0x65523e);
        for(let j=0;j<9;j++)stone(x+.854*Math.cos(j*2.4),H+2.9+j%3*.379,z+.813*Math.sin(j*2.4),1.12,1.063,1.21,[0x759349,0x638445,0x65875a][j%3],j);
      }
    }
    for(const z of [-4.4,-13.8])lantern(9.4*s,H,z,.84);
  }
  shaolinEntry(K,H);
  shaolinCloisters(K,H);
  shaolinRanges(K,H);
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
    const crown=.372*h;
    const overBack=z<-50&&z+crown>-64.83&&Math.abs(x)-crown<19.02;
    // Keep the entire mountain-road strip clear, including both shoulders.
    const nearSouthSlot=z>29&&Math.abs(x)<27+.25*h&&z+.25*h>35&&z-.25*h<54.5;
    const Z=overBack?Math.min(z,-65.4-crown):nearSouthSlot?55.4+crown:z;
    if(Math.abs(x)<29.4&&Z<11&&Z>-63)continue;
    if(i%7===0&&Z<1)tree(x,-.15,Z,h*.734,true,false);
    else K.withSeed(50321+i,()=>tree(x,-.15,Z,h*.538,false,false));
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
      {position:[4.75,13.64,-15.6],look:[0,13.12,-29]},
      {position:[0,15.11,-10.4],look:[0,14.78,-28]},
      {position:[0,23,11],look:[0,9.65,-11]},
      {position:[.35,1.65,36.9],look:[0,3.87,24.04]}
    ],
    hotspots:[...gallery.hotspots,
      {position:[-2.67,1.65,21.82],title:'九莲山下',text:'九莲山景区入口先过四柱石牌坊：从正面数有五处檐顶，中央最高，左右各向下降两级。继续上石阶，才到题作「入三摩地」的山门。'},
      {position:[.36,H+1.52,7.54],title:'穿过山门',text:'站到檐下看瓦檐怎样向外伸出，再从中门望向放生池、天王殿和两侧的钟鼓楼。'},
      {position:[3.03,H+1.52,-10.97],title:'莲池与殿阶',text:'回望放生池，两侧钟鼓楼由廊道相连。游戏缩短了院落间距，从天王殿下就能望到大雄宝殿。'},
      {position:[0,shrine.H+1.65,shrine.entry-5.72],title:'大雄宝殿',text:'正殿的多重灰瓦檐与白石阶在院中对照分明。进门后抬头看梁架，再沿外侧走道看供台。'},
      {position:[0,shrine.H+1.65,-54.71],title:'后院木台',text:'从殿侧沿石径绕到背面。木台边的松树比院墙高，回头能看到殿檐与山林的过渡。'}
    ]};
  return addRitual(THREE,avatar,{
    shop:[8.95,0,25.22],light:[-10.4,H,-15.65],urn:[8.66,shrine.H,shrine.porch-1.42],
    cushions:shrine.cushions,yaw:0
  });
}
