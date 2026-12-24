import {levelValleyStation} from './jiuli-station-ground.js';
import {jiuliRoadRock,jiuliRoadX} from '../jiuli-road.js';
import {throat,highland} from './jiuli-aerial-terrain.js';
import {attachWaterRelief} from './water-surface-v18.js';
import {canyonRelief,canyonWater} from './water-canyon-v11.js';
import {gorgeInteractions,roomFill} from './water-interact.js';
import {installWaterExhibits,valleyDisplays} from './water-displays.js';
import {highTrail,trailActions} from './water-trail.js';
import {kit,barrier} from './water-kit.js';
import {profile,batchSurface} from './water-form.js';
import {rest,valleyStop,observatory} from './water-visit.js';
import {jiuliFieldDetail} from './water-reference.js';
import {jiuliAerialBuses} from './jiuli-transit-lod.js';

// Interpretive walk, not a measured trail. Source: Fujian Department of Water
// Resources / China Water Resources News, 2021-06-22, 九鲤湖“还水于瀑”.
export function build(THREE, {low=false}={}) {
  const k=kit(THREE,871936,low);
  const {rng,pick,add,box,rock,beam,tree,rail,water,flow,finish,ripples,spray,sign}=k;
  const granite=['#576c68','#415858','#637971','#849385','#526c63'];
  const moss=['#578045','#7a9649','#475f36','#586f40'];
  const timber=['#b07b50','#ba895f','#b68155','#be9163','#c19162'];
  const fern=(x,y,z,s)=>{
    for(let i=0;i<5;i++){
      const a=i*1.257, w=s*(.38+rng()*.38);
      add('spike',x+w*.37*Math.sin(a),y+w*.31,z+w*.37*Math.cos(a),.12*s,w,.13*s,pick(['#91b247','#819c49','#72a647']),a,.79);
    }
  };
  // The source lake sits above the gorge. Here it is outside
  // the walking zone but visible on the opening flight.
  const ravine=profile([[-39,4.35,12.49],[-34,2.87,12.59],[-31,-1.8,11.9],[-25,-4.6,11.4],[-20,-7.0,12.96],[-14,-9.15,13.9],[-8,-7.0,12.2],
    [-4,-4.27,10.68],[0,-5.7,12.5],[7,-2.8,11.02],[11,-1,8.2],[15,2,8],[21,4.9,9.3],[29,7,11.4],[37,13,16.3],[48,13.7,18.1],[59,7.3,15.2]]);
  water(2,10,30,98,-1.23,['#315648','#345748','#355c4a','#385b4d','#395e4d'],244,'gorgePool',
    {axis:'z',bounds:ravine,name:'双瀑深潭 · 下游狭槽'});
  water(-13,-49.3,55,57.4,21.02,['#477e71','#497c6e','#538374','#51816f'],156,'pool',
    {axis:'z',bounds:throat,name:'上游宽湖 · 向狭谷收束'});

  // Extend the visible bank behind the old -23 end cap. The new bed runs
  // under water, while the shelves overlap both rock faces and the dry bank
  // instead of leaving uncovered triangles at the base of the narrow falls.
  const ledges=[];
  const baseZ=-23,startZ=-41,sections=low?22:37;
  const bankTop=u=>.26+Math.cos(u*.27)*.46;
  for(let i=0;i<sections;i++){
    const z=Tmix(startZ,baseZ,i/sections),Z=Tmix(startZ,baseZ,(i+1)/sections);
    const [l,r]=ravine(z),[L,R]=ravine(Z);
    ledges.push([[l-1.6,-2.20,z],[r+1.6,-2.20,z],[L-1.6,-2.20,Z],[R+1.6,-2.20,Z],'#3d5149']);
    for(const s of [-1,1]){
      const edge=(at,x)=>{
        const u=Math.min(1,(baseZ-at)/14),m=3.12+Math.sin(at*.45)*.55;
        const crest=bankTop(at)+Math.sin(Math.PI*u)*.49;
        return [[x-.19*u*s,Tmix(-1.34,-1.61,u),at],[x+(m*.48-.62*u)*s,Tmix(-1.34,bankTop(at),.48)-.34*u,at],
          [x+m*s,crest,at],[x+18*s,crest-.10,at]];
      };
      const a=edge(z,s<0?l:r),b=edge(Z,s<0?L:R);
      const bankColor=['#647469','#656d5d','#71816e','#5e6a5d'];
      for(let j=0;j<a.length-1;j++){
        // Match the older bank cross-section exactly at the shared lip.
        ledges.push([a[j],b[j],a[j+1],b[j+1],bankColor[(i+j+Number(s>0))%bankColor.length]]);
      }
    }
  }
  batchSurface(THREE,k.group,'双瀑潭沿 · 侧谷岩滩与连续沉床',ledges,{land:'ravine',low});
  const land=[];
  for(const sgn of [-1,1]){
    for(let i=0;i<36;i++){
      const z=-23+i*2.08,Z=z+2.08,j=sgn>0?1:0,L=ravine(z)[j],R=ravine(Z)[j];
      const side=3.12+Math.sin(z*.45)*.55,side2=3.12+Math.sin(Z*.45)*.55;
      const height=u=>u<5?.26+Math.cos(u*.27)*.46:-.24,h=height(z),h2=height(Z);
      land.push([[L,-1.34,z],[R,-1.34,Z],[L+side*sgn,h,z],[R+side2*sgn,h2,Z],
        pick(['#777968','#696f5d','#747863','#72836a','#69755e'])]);
      land.push([[L+side*sgn,h,z],[R+side2*sgn,h2,Z],[L+18*sgn,h-.1,z],[R+18*sgn,h2-.1,Z],
        pick(['#5f714a','#677c4f','#647b53','#687d55'])]);
    }
    // Preserve the original seed stream for lower walk scenery (2 tints
    // per old upper-bank strip); upper rock placement has its own mesh.
    for(let i=0;i<58;i++)rng();
  }
  batchSurface(THREE,k.group,'谷底曲线 · 上湖植被与水线',levelValleyStation(land),{land:'bank',low});
  for(let side=0;side<2;side++)for(let i=0;i<(low?52:102);i++){
    const count=3+2+2*(low?3:5)+(i%4===0?5:0);
    for(let n=0;n<count;n++)rng();
  }
  // Off-axis ridges shield the lookout. No cylindrical walls or huge flat
  // pool: the rock lips form two separate drops of unequal width.
  for(let i=0;i<32;i++){
    const a=6.28*i/32,r=51+13*rng();
    const px=Math.cos(a)*r,pz=Math.sin(a)*r;
    const w=14+rng()*10,h=16+rng()*28,d=14+rng()*9,tone=pick(['#607f6e','#5b846d','#527a65']);
    if(pz>=-3){
      const P=pz>26&&Math.abs(px)<42?pz+31:pz;
      const x=px>19&&Math.abs(px-jiuliRoadX(P))<28?jiuliRoadRock(px,P,Math.max(w,d)*.72,px>jiuliRoadX(P)?'east':'west'):px;
      rock(x,-4,P,w,h,d,tone);
    }
    else for(let j=0;j<3;j++)rng();

  }
  const ridgeEdges=canyonRelief(THREE,k,low);
  const cataracts=canyonWater(THREE,k,low);
  const fieldTick=jiuliFieldDetail(THREE,k,low,cataracts);
  // A fringe of irregular boulders and broadleaf trees, always outside the path.
  for(let i=0;i<62;i++){
    const side=i%2?1:-1;
    const x=(side===1?20:-26)+side*rng()*6,z=-13+rng()*53,h=3+rng()*9;
    // Keep the new valley-foot pedestrian outfall clear without consuming
    // new random samples or changing the landscape outside this band.
    const bankZ=side===1&&z>7.25&&z<15.23?(z<11.4?z-7.03:z+7.03):z;
    const bankX=side===1&&x>21.18?jiuliRoadRock(x,bankZ,5.28):x;
    rock(bankX,h*.29-2,bankZ,4.7,h,4.8,pick(granite));
    if(i%2||!low) tree(bankX,h*.83-1,bankZ,1.7);
  }
  for(let i=0;i<18;i++) {
    const x=-18.55+rng()*11,z=-8+rng()*12.1;
    rock(x,-.87,z,1.7+rng()*2,1.6+rng()*2.9,1.9+rng(),pick(granite));
    if(i%2) tree(x,.63,z,1.1+rng()*.55);
  }
  // The headland conceals the fall until the turn onto the lake.
  for(let i=0;i<27;i++) {
    const sample=-14.9+rng()*16.1,z=16.5+rng()*9;
    if(sample>-9.52&&z<22.02)continue;
    // Scatter in the planting pocket, not across the west deck (x -18..-13)
    // or the doorway of the photo shelter (x -7..1). Keep the same RNG order.
    const x=sample<-9.52 ? -10.86+(sample+14.9)*.27 : sample;
    rock(x,-1.22,z,1.12+.39*rng(),1.22+rng()*1.63,1.24,pick(i%2?moss:granite));
    if(i%2===0)tree(x<-4?x:x-5,-.21,z,1.02+rng()*.21);
  }
  for(let i=0;i<19;i++) {
    const x=-20-rng()*3,z=7+rng()*20;
    tree(x,-.25,z,1.12+rng()*.5);
    rock(x,-.15,z,1.3,1.65,1.37,pick(granite));
    fern(-18.45,-.04,z,1.28);
  }
  for(let i=0;i<26;i++) {
    const x=-18.6-rng()*1.34,z=9+rng()*18,h=3+rng()*4;
    add('pole',x,h*.5-.24,z,.062,h,.062,'#617c39',0,0,.03+rng()*.11);
    for(let j=0;j<4;j++)add('rough',x-.15*j,h-.54-j*.64,z,.72,.15,.25,pick(moss),j*.84);
  }
  // Timber planking, dark beams visible from the side, and rain-worn brass bolts.
  function deck(x0,x1,z0,z1,alongX=false){
    const w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;
    box(x,-.35,z,w,.53,d,'#696156');
    const n=Math.ceil((alongX?w:d)/.33);
    for(let i=0;i<n;i++){
      const px=alongX?x0+w*(i+.5)/n:x,pz=alongX?z:z0+d*(i+.5)/n;
      const boardColor=pick(timber);
      const wet=z0<5 && (i%7===2 || i%11===5);
      add(z0<4?'wetstone':z0<8?'stone':'grain',px,-.055,pz,alongX?d:w,.11,alongX?w/n-.012:d/n-.012,z0<8?pick(['#8f8571','#978f7d','#827761','#867761','#9b927e']):(wet?'#916443':boardColor),
          (alongX?Math.PI/2:0)+(i%2)*Math.PI);
      // Flush brass fasteners and dark recesses in the spray-dampened boards.
      if(z0>=8 && (!low||z0<5) && i%4===0)for(const side of [-1,1]){
        const ax=px+(alongX?0:side*(w/2-.37)),az=pz+(alongX?side*(d/2-.37):0);
        box(ax,.007,az,.031,.009,.031,'#edc586',Math.PI*.25);
      }
      if(z0>=8&&!low&&i%2===0) for(const side of [-1,1]) {
        add('disc',px+(alongX?0:side*(w/2-.37)),.002,pz+(alongX?side*(d/2-.37):0),.026,.004,.026,'#805139');
      }
    }
    for(let a=x0+.25;a<x1;a+=3)for(let b=z0+.25;b<z1;b+=3)
      add('pole',a,-1.1,b,.19,1.8,.19,'#523d2d');
  }
  deck(-18,-13,13,22); deck(-18,14,8,13,true); deck(10,14,13,22);
  deck(1,7,4,8); deck(-2,10,-2,4,true);
  const rim=[[-18,22],[-18,8],[1,8],[1,4],[-2,4],[-2,-2],[10,-2],[10,4],[7,4],[7,8],[14,8],[14,22]];
  rail(10,22,10,13);rail(10,13,.97,13);rail(-7,13,-13,13);rail(-13,13,-13,22);
  function branchRail(x,z,X,Z){
    const n=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/1.44));
    for(let i=0;i<n;i++){
      const point=(v,h)=>[Tmix(x,X,(i+v)/n),h,Tmix(z,Z,(i+v)/n)];
      const root=point(0,-.015),top=point(0,1.08+(i%3)*.035),fork=point(.64,.54);
      beam(root,top,.131,'#665144');beam(top,point(1,1.09+((i+1)%3)*.035),.108,'#6f594a');
      beam(point(0,.14),fork,.074,'#816c59');beam(fork,point(.41,1.09),.066,'#746354');
      beam(fork,point(1,.93),.071,'#756251');
    }
    beam([X,0,Z],[X,1.09,Z],.131,'#655246');
  }
  for(let i=1;i<rim.length;i++){
    const a=rim[i-1],b=rim[i];
    // Real break through the existing east rail to the valley-road connector.
    if(a[0]===14&&b[0]===14){rail(14,8,14,9.97);rail(14,12.82,14,22);}
    else if(Math.min(a[1],b[1])<=8)branchRail(...a,...b);
    else rail(...a,...b);
  }
  // Fallen leaves & fragments of shade on the planks.
  for(let q=0;q<(low?33:72);q++) {
    const x=-17.8+rng()**2*4.5,z=13+rng()*8.9;
    add('rough',x,.006,z,.045,.009,.087,pick(['#bd7735','#a45a22','#a7a04d','#9d8137']),rng()*3.14);
  }
  // Red trail marker at the turn, smaller lanterns above viewing decks.
  for(const [x,z,r] of [[-15.56,8.17,0],[4.2,12.83,Math.PI],[-.1,8.16,0],[9.55,-1.84,0]]){
    box(x,.99,z,.124,1.96,.124,'#553b2a');
    if(x>-14) {
      add('round',x,1.6,z,.233,.28,.233,'#bf3b22');
      add('disc',x,1.835,z,.15,.062,.15,'#67381d');
      add('disc',x,1.37,z,.133,.066,.133,'#ffbb4a');
      continue;
    }
    add('grain',x,1.52,z,2.25,.601,.142,'#593d29',r);
    sign(x,1.52,z+.075,2.14,.523,0,'观瀑台    →');
    for(const dir of [-1,1])box(x+dir*1.07,1.52,z,.029,.68,.18,'#d7a75a');
    if(typeof document!=='undefined')continue;
    box(x,1.52,z+.064,.72,.043,.018,'#ffe6ad');
    for(const s of [-1,1])box(x+.273,1.52+s*.054,z+.064,.19,.04,.019,'#ffe6ad',0,0,-s*.66);
  }
  // Spray zone: droplets above the impact plume, rings on the open pool,
  // spray-darkened schist and trailing ferns rooted in the rocky ledges.

  const wakes=[];
  for(const [x,z,r] of [[cataracts.mainFoot[0]+.44,cataracts.mainFoot[1]+1.54,3.08],[cataracts.sideFoot[0]-.27,cataracts.sideFoot[1]+1.02,1.73],[2.8,-12.71,2.14],[5,-5.7,.74],[-1.42,-4.32,.82],[8.93,-3.37,.57],[2.3,7.13,.53],[10.23,1.25,1.24]]) {
    for(let i=0;i<3;i++)wakes.push([x,-1.23,z,r,r*.49,i/3]);
  }
  ripples(wakes);
  function fronds(x,y,z,scale,fall=false) {
    const n=low?8:15;
    for(let i=0;i<n;i++){
      const a=i*2.399, length=scale*(.44+rng()*.57);
      add('leaf',x,y,z,length*.21,length*.81,length,
         pick(['#507345','#65984b','#85aa41','#86aa45','#48805a']),a,fall?.68+rng()*.32:-rng()*.64,rng()*.4);
    }
  }
  for(const [x,z,w,h] of [[-5,-12,2.4,1.9],[-6,-8,2.7,1.7],[10.5,-11.3,1.95,1.5],[12.5,-8.6,2.4,1.71],[13.2,-4.25,1.7,1.26],[-4.5,-3.3,1.6,1.23],[-5,2.7,1.7,1.5],[-11.8,5.6,1.3,1.1],[12.7,2.6,1.93,1.55]]) {
    rock(x,-.88,z,w,h,w*.85,'#435f56');
    rock(x,-.92+h*.75,z,w*.74,h*.25,w*.65,pick(moss));
    for(let i=0;i<4;i++)fronds(x+(rng()-.5)*w,-.93+h*.81,z+(rng()-.5)*w,1.14);
    for(let i=0;i<(low?2:5);i++)rock(x+(rng()-.5)*w*2,-1.18,z+rng()*w,.37+rng()*.46,.18+rng()*.45,.41+rng()*.37,pick(granite));
  }
  for(let i=0;i<(low?12:19);i++)fronds(-18.43,.17,9+i*15/(low?12:19),1.25);
  for(let i=0;i<(low?10:17);i++){
    const x=-12.7+rng()*1.34,z=13.7+rng()*9.22;
    rock(x+.67,-.59,z,.71,.99,.71,pick(moss));fronds(x+.67,.2,z,1.15);
  }
  // Rain-darkened seams, fish-tail braces and iron collars under the viewpoint.
  for(let x=-1.85;x<=9.9;x+=1.46) {
    add('grain',x,-.76,-1.88,.18,1.34,.18,'#5e3a23');
    box(x,-.91,-1.88,.211,.12,.213,'#343c39');
    beam([x,-1.04,-1.96],[x+.61,-.14,-1.96],.12,'#805131');
    beam([x,-1.04,-1.96],[x-.61,-.14,-1.96],.12,'#805131');
  }
  for(let i=0;i<(low?8:16);i++){
    const x=-1.54+rng()*11.1,z=-1.75+rng()*.44;
    for(let j=0;j<4;j++)add('leaf',x+j*.046,.011,z,.067,.056,.186,pick(['#a66e29','#97913e','#695330']),j*1.64);
  }
  const colliders=[[-18,-2,-2,4],[10,14,-2,4],[-18,1,4,8],[7,14,4,8],[-13,-7,13.05,30],[1,10,13.05,30],[-7,1,19.65,30],[-13,-7,30,39],[3,10,30,39]].map(a=>barrier(...a));
  const seats=[
    {id:'jiuli-hex-west',title:'六角亭西凳',position:[-3.84,2.658,34.81],yaw:-Math.PI*.5,entry:[-3.03,34.81],exits:[[-2.96,34.81],[-3.04,34.43]],radius:1.04},
    {id:'jiuli-hex-east',title:'六角亭东凳',position:[-.16,2.658,34.81],yaw:Math.PI*.5,entry:[-.97,34.81],exits:[[-1.04,34.81],[-.97,35.18]],radius:1.04},
  ];
  const shelter=valleyStop(THREE,k,low,colliders,seats),optic=observatory(THREE,k,colliders);
  // Public seat faces the twins from a side bay rather than the crossing aisle.
  rest(k,colliders,seats,'jiuli-water','近潭观瀑长凳',8.49,2.57,0,1.98,0);
  const locations=[
    {title:'亲水栈道',position:[4,1.65,10.57],description:'从起点沿木板路向前，经过短栈桥可近看双瀑。'},
    {title:'近潭观瀑台',position:[4.45,1.65,.76],description:'走过短栈桥，栏前可看宽瀑与侧瀑；长凳在右侧。'},
    {title:'双瀑资料亭',position:[-3.06,1.65,17.41],description:'在主栈道向陆侧转入开口的双坡檐亭，亭中有档案实拍与双瀑示意。'},
    {title:'霞客古道六角亭',position:[-2.04,3.75,34.81],description:'从两端沿台阶上行，绕高处回路进六角亭，可坐下休息，再从另一端回栈道。'},
  ];
  const ground=highTrail(THREE,k,low,colliders);
  const spawn=[4,1.65,11.6],look=[1.03,8.82,-20.5];
  const landmarkStations=[
    {id:'jiuli-gorge-arrival',title:'谷口 · 从栈道望峡谷',position:spawn,look,status:'estimated'},
    {id:'jiuli-crossing-shore',title:'横栈道 · 回看两岸',position:[-10.22,1.65,10.43],look:[.08,8.56,-24.12],status:'estimated'},
    {id:'jiuli-twins-close',title:'近潭看台 · 前后双瀑',position:[2.16,1.65,.96],look:[1.15,10.24,-20.98],status:'verified'},
    {id:'jiuli-rill-level',title:'岩滩机位 · 泡沫入潭',position:[7.12,1.65,1.72],look:[.95,.36,-13.04],status:'verified'},
  ];
  const exhibits=valleyDisplays(THREE,k,low,colliders,ground);
  const stairLight=new THREE.MeshStandardMaterial({color:'#695f4a',emissive:'#ffbc70',emissiveIntensity:.028});
  const tread=new THREE.InstancedMesh(new THREE.BoxGeometry(.091,.049,.121),stairLight,14);
  tread.name='山路踏步标灯';
  for(let i=0;i<14;i++){
    const z=22.3+.571*i,x=i%2?-17.6:13.6;
    tread.setMatrixAt(i,new THREE.Matrix4().makeTranslation(x,ground(x,z)+.041,z));
  }
  k.group.add(tread);
  const newActivities=gorgeInteractions(THREE,k,low,colliders,ground,optic.focus,optic.aim);
  newActivities.dimmers.push(roomFill(THREE,k,[-2,5.62,34.81],4.6,.59,.56,true));
  const terrain=highland(THREE,k,low,ridgeEdges);
  const scene=installWaterExhibits(trailActions(THREE,finish({
    spawn,look,ground,seats,locations,landmarkStations,
    roomZones:[
      {id:'jiuli-twin-shelter',title:'双瀑资料亭',bounds:[-6.57,.57,13.2,19.36,-.09,1.29]},
      {id:'jiuli-trail-pavilion',title:'霞客古道六角亭',bounds:[-4.17,.17,32.72,36.91,1.95,3.35]},
    ],
    publicDoors:[
      {id:'jiuli-shelter-front',title:'双瀑资料亭敞口',outside:[-3.14,12.14],inside:[-3.14,14.57]},
      {id:'jiuli-hex-north',title:'六角亭上路入口',outside:[-2.03,39.12],inside:[-2.03,36.57]},
      {id:'jiuli-hex-south',title:'六角亭向谷入口',outside:[-2.03,31.25],inside:[-2.03,33.18]},
    ],
    photoPockets:{jiulihu:{x:-1.47,z:19.34,yaw:Math.PI}},
    photoKeepClear:[[[-7.02,11.02],[11.52,11.02],.6],[[-3.14,12.55],[-3.14,17.92],.6]],
    bounds:[-17.69,13.69,-1.69,43.69], colliders,
    sky:0xccdfde,fog:{color:0xb4c9bf,near:30,far:115},
    tour:[
      {position:[-23,60,-78],look:[-5,17,-28]},
      {position:[12,33,23],look:[2,10,-22]},
      {position:[13.6,12,10],look:[2.6,9.6,-20]},
      {position:[7,7,-4.4],look:[3,8.1,-17]},
      {position:[-1,4,5],look:[3,6.4,-17]},
      {position:[.5,2.82,9.3],look:[2,5,-12]},
      {position:spawn,look}
    ],
    hotspots:[shelter.story,
      {position:[-15.5,2.93,26.5],title:'石阶入林',text:'九鲤湖与九龙谷由霞客古道相连。徐霞客在 1620 年写下《游九鲤湖日记》，记录沿途水景。'},
      {position:[-2,3.73,34.4],title:'古道六角亭',text:'修缮后的古道增设了六角亭和休憩平台。到亭里歇一歇，可以从另一侧门口继续沿石阶下山。'},
      {position:[12,3.68,39.6],title:'回望九漈',text:'九漈是接连跌落的九级瀑布，形态各不相同。沿石阶回到木栈道，可以从近处看水落潭中。'},
      {position:[-15.52,2.24,8.2],title:'林荫转角',text:'九鲤湖在仙游县钟山镇。沿栈道右转，先看两岸的阔叶林，再到潭边找飞瀑。'},
      {position:[3.8,1.4,-1.94],title:'九漈飞瀑',text:'九鲤湖以湖、洞、瀑、石闻名。站在栈道栏杆后，往前找铺开的珠帘漈，再往右后方找贴岩的玉箸漈。两股水汇入同一座白龙潭。'},
      {position:[12,1.38,18.85],title:'还水于瀑',text:'当地关停一级电站，让原先引去发电的溪水重新流向瀑布。这里的水还流向下游的东圳水库。'}
    ]
  })),exhibits);
  scene.interactions.push(optic.action);
  installWaterExhibits(scene,newActivities);
  const streetLOD=jiuliAerialBuses(scene);
  const old=scene.update;scene.update=(dt,t,p,mode,...args)=>{old(dt,t,p,mode,...args);cataracts.tick(t);terrain.tick(t);fieldTick(t);optic.update(dt);streetLOD(p,mode);};
  const night=scene.setNight;scene.setNight=t=>{
    night?.(t);shelter.setNight(t);fieldTick.setNight(t);cataracts.setNight(t);stairLight.emissiveIntensity=.028+.67*t;
  };scene.setNight(0);
  return attachWaterRelief(THREE,scene,'jiulihu',low);
}
function Tmix(a,b,t){return a+(b-a)*t;}
