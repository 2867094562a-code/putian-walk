// Two temples: small interpretive working models. Do not animate sacred images,
// drill historic material, or represent these exhibits as an on-site service.
const stone=0xb29d7f, cream=0xd3bea0, edge=0x877564, dark=0x314b48, wood=0x664332;
const blue=0x72b9bb,gold=0xf4c069,deep=0x2d3631, leaf=0x769578;
const radians=Math.PI/180;
const mat=(T,color)=>new T.MeshStandardMaterial({color,roughness:.82});
const bright=(T,color)=>new T.MeshBasicMaterial({color,side:T.DoubleSide});
const meshConstructors=new WeakMap();
function add(parent,geo,m,x=0,y=0,z=0){
 const Mesh=meshConstructors.get(parent),mesh=new Mesh(geo,m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function group(T,parent,x=0,y=0,z=0,label=''){
 const g=new T.Group();meshConstructors.set(g,T.Mesh);g.name=label;g.position.set(x,y,z);parent.add(g);return g;
}
function block(T,g,x,y,z,w,h,d,m){return add(g,new T.BoxGeometry(w,h,d),m,x,y,z);}
function cylinder(T,g,x,y,z,r,h,m,n=12,r1=r){return add(g,new T.CylinderGeometry(r1,r,h,n),m,x,y,z);}
function ring(T,g,x,y,z,r,m,w=.028,n=28){
 const q=add(g,new T.RingGeometry(Math.max(.001,r-w),r,n),m,x,y,z);
 q.rotation.x=-Math.PI/2;return q;
}
function bar(T,g,a,b,w,m){
 const dir=new T.Vector3(...b).sub(new T.Vector3(...a));
 const q=add(g,new T.CylinderGeometry(w,w,dir.length(),6),m);
 q.position.fromArray(a).addScaledVector(dir,.5);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
 return q;
}
function lerp(a,b,t){return a+(b-a)*t;}
function led(T,g,x,y,z,r=.045,c=gold){return add(g,new T.SphereGeometry(r,10,7),bright(T,c),x,y,z);}
function finish(T,g,x,z,state,n=3){
 const a=[];
 for(let i=0;i<n;i++){
  cylinder(T,g,x+i*.155,.017,z,.046,.029,mat(T,edge),10);
  a.push(led(T,g,x+i*.155,.035,z,.023));
 }
 return ()=>a.forEach((p,i)=>p.visible=state()>0&&i<state());
}

function octagon(T,g,state){
 const pieces=[],sh=new T.Shape(),r=.635,a=Math.PI/8;
 sh.moveTo(.037,0);sh.lineTo(Math.cos(a)*r,Math.sin(a)*r);sh.lineTo(Math.cos(a)*r,-Math.sin(a)*r);sh.closePath();
 const geo=new T.ExtrudeGeometry(sh,{depth:.073,bevelEnabled:false});geo.rotateX(-Math.PI/2);
 const base=mat(T,stone),tan=mat(T,cream),c=mat(T,wood),engrave=bright(T,dark);
 cylinder(T,g,0,.024,0,.83,.042,c,8,.83).rotation.y=a;
 for(let i=0;i<8;i++){
  const tile=group(T,g,0,.055,0);add(tile,geo,i%2?base:tan);
  block(T,tile,.47,.08,0,.156,.005,.011,engrave);
  pieces.push(tile);
 }
 const meter=finish(T,g,-.15,.715,state,2),done=ring(T,g,0,.137,0,.521,bright(T,gold),.019,8);
 done.rotation.z=Math.PI/8;
 return(f,s)=>{
  meter();done.visible=s===2&&f>1.7;
  for(let i=0;i<8;i++){
   const turn=i*Math.PI/4, spread=Math.max(0,1-f)*((i%2)?.185:.219);
   const error=Math.max(0,2-f)*.073*(i%2?1:-1);
   const p=pieces[i];p.position.set(spread*Math.cos(turn),.055+.06*Math.max(0,1-f),-spread*Math.sin(turn));
   p.rotation.y=turn+error;
  }
 };
}
function drains(T,g,state){
 // Isolated teaching tray: opening a tabletop stop shows downhill runoff.
 const c=mat(T,stone),blueM=bright(T,blue),amber=mat(T,edge);
 block(T,g,0,.06,0,1.68,.115,1.08,c);
 block(T,g,0,.105,.243,1.48,.052,.09,amber);
 for(const s of [-1,1]){
  block(T,g,s*.30,.122,-.015,.073,.12,.837,amber);
  block(T,g,s*.53,.117,-.015,.064,.115,.837,amber);
 }
 const sluice=block(T,g,0,.158,-.351,.642,.116,.08,mat(T,wood));
 const water=group(T,g,0,.129,0);
 for(const x of [-.403,.403]){
  const q=block(T,water,x,.014,.105,.139,.009,.685,blueM);q.material=blueM;
  block(T,water,x,.023,.466,.2,.011,.11,blueM);
 }
 const beads=[];
 for(let i=0;i<8;i++)beads.push(led(T,water,0,.044,0,.033,i%2?0xe6faf5:0x83d4d3));
 const meter=finish(T,g,-.07,.544,state,2);
 return(f,s,t)=>{
  sluice.position.x=.51*Math.min(1,f);sluice.scale.y=1+.37*Math.min(1,f);
  water.visible=s===1;meter();
  const period=(t*.94)%1;
  for(let i=0;i<beads.length;i++){
   const q=beads[i],edge=i%2?1:-1;const u=(period+((i>>1)/4))%1;
   q.position.set(edge*.403,.049+u*.013,lerp(-.28,.48,u));
  }
 };
}
function shadows(T,g,state){
 const c=mat(T,stone),e=mat(T,wood);
 cylinder(T,g,0,.03,0,.729,.06,c,24);
 for(let i=0;i<13;i++){
  const a=(i-6)*Math.PI/13;
  bar(T,g,[Math.sin(a)*.567,.065,Math.cos(a)*.567],[Math.sin(a)*.666,.065,Math.cos(a)*.666],.012,e);
 }
 cylinder(T,g,0,.208,0,.046,.342,mat(T,edge));led(T,g,0,.399,0,.027);
 const trace=group(T,g,0,.067,0);
 const projection=block(T,trace,0,.004,.234,.083,.009,.468,bright(T,deep));
 const tip=led(T,trace,0,.063,.43,.036);
 const meter=finish(T,g,-.155,.783,state,2);
 return(f,s)=>{
  meter();trace.rotation.y=lerp(-85,79,f/2)*radians;
  const l=.53-.25*Math.sin(f*Math.PI/2);
  projection.scale.z=l/.468;projection.position.z=l/2;tip.position.z=l;
 };
}
function samples(T,g,state){
 const base=mat(T,edge),light=mat(T,cream),iron=mat(T,dark),finishWood=mat(T,wood);
 block(T,g,0,.134,-.27,1.36,.269,.48,finishWood);
 block(T,g,0,.287,-.26,1.43,.057,.523,base);
 for(const x of [-.35,.352])block(T,g,x,.139,.284,.062,.096,.602,iron);
 const drawer=group(T,g,0,.10,-.28);
 block(T,drawer,0,.005,0,1.24,.067,.429,finishWood);
 const lip=block(T,drawer,0,.073,.228,1.273,.159,.064,base);lip.castShadow=false;
 block(T,drawer,0,.089,.271,.262,.051,.051,iron);
 for(let j=0;j<3;j++){
  const x=(j-1)*.37,col=j===0?base:light;
  block(T,drawer,x,.083,-.006,.296,.095,.311,col);
  for(let k=0;k<5;k++){
   const y=.154+(j===1?.013*(k%2):.012*Math.sin(k*2.3));
   if(j===2){ring(T,drawer,x,y,0,.043+.016*k,iron,.006,12);continue;}
   bar(T,drawer,[x-.100,y,-.101+k*.045],[x+.102,y,.006+k*.039],j===0?.011:.006,iron);
  }
 }
 const spot=ring(T,g,0,.055,.42,.312,bright(T,gold),.014,20);
 return(f,s)=>{drawer.position.z=-.28+.62*Math.min(1,f);spot.visible=s>0;};
}
function coffer(T,g,state){
 const parts=[],leafs=[deep,wood,stone,cream,gold],m=mat(T,wood);
 const pedestal=cylinder(T,g,0,.068,0,.77,.136,m,8);pedestal.rotation.y=Math.PI/8;
 for(let i=0;i<5;i++){
  const frame=group(T,g,0,.16+i*.081,0),r=.688-i*.112;
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4,b=(j+1)*Math.PI/4;
   bar(T,frame,[Math.cos(a)*r,0,Math.sin(a)*r],[Math.cos(b)*r,0,Math.sin(b)*r],.046,mat(T,leafs[i]));
  }
  parts.push(frame);
 }
 const path=group(T,g,0,.158,0);
 for(const s of [-1,1])bar(T,path,[s*.276,0,0],[s*.276,.79,0],.012,bright(T,gold));
 return(f,s)=>{
  path.visible=s>0;
  parts.forEach((p,i)=>{p.position.y=.16+i*(.081+.133*Math.min(f,1));p.rotation.y=i*.094*Math.min(f,1);});
 };
}
function reliefRoute(T,g,state){
 const tones=[0x9a8060,0x7e8867,0x748c72,leaf];
 const rungs=[];
 for(let j=0;j<4;j++){
  const layer=group(T,g,0,.045+.053*j,-.352+j*.215);
  const b=block(T,layer,0,.029,0,1.46-j*.105,.074,.269,mat(T,tones[j]));
  b.rotation.y=.08*Math.sin(j);
  for(const s of [-1,1])cylinder(T,layer,s*(.485-.031*j),.089,.023,.118+.031*(j%2),.094,mat(T,leaf),9,.081);
  rungs.push(layer);
 }
 const trail=group(T,g,0,.076,0);
 for(let j=0;j<6;j++)led(T,trail,.037*Math.sin(j*1.9),.029+.081*Math.floor(j/1.65),-.42+.18*j,.049);
 const indicator=finish(T,g,-.15,.553,state,2);
 return(f,s)=>{
  rungs.forEach((p,i)=>p.position.y=.045+i*(.053+.054*f));
  trail.visible=s===2;indicator();
 };
}
function gateModel(T,g,state){
 const red=mat(T,0xa45539),eave=mat(T,0x435d55),base=mat(T,stone);
 block(T,g,0,.043,0,1.68,.086,.79,base);
 for(const x of [-.63,-.215,.215,.63]){
  cylinder(T,g,x,.31,0,.058,.468,red,8);
  block(T,g,x,.123,0,.154,.073,.148,base);
 }
 block(T,g,0,.555,0,1.546,.092,.124,red);
 const shell=group(T,g,0,.600,0);
 for(let i=0;i<3;i++){
  const h=.078+i*.109,w=1.71-.146*i;
  block(T,shell,0,h,0,w,.091,.719-i*.103,eave);
  for(const s of [-1,1])bar(T,shell,[s*(w/2-.078),h,.318-i*.051],
   [s*(w/2+.062),h+.081,.32-i*.055],.03,base);
 }
 const pieces=group(T,g,0,.447,0);
 for(const x of [-.604,-.21,.21,.605]){
  block(T,pieces,x,.117,0,.16,.086,.28,mat(T,gold));
  block(T,pieces,x,.199,0,.255,.071,.358,mat(T,stone));
 }
 return(f,s)=>{
  shell.position.y=.600+.524*Math.min(f,1);
  shell.position.z=-.17*Math.min(f,1);pieces.visible=s===1;
 };
}
function figure(T,parent,c,x,y,z,posture){
 const g=group(T,parent,x,y,z),m=bright(T,c);
 // An abstract rest silhouette, not a form, strike, defence or instruction.
 const points=posture===0?[[-.08,.292],[.077,.29],[-.042,.177],[.042,.177]]:
  posture===1?[[-.138,.246],[.139,.246],[-.141,.168],[.144,.165]]:
  [[-.076,.212],[.094,.214],[-.099,.132],[.091,.132]];
 const at=p=>[p[0],p[1],.006];
 const head=add(g,new T.CircleGeometry(.041,16),m,0,.365,.006);
 bar(T,g,[0,.293,0],[0,.13,0],.024,m);
 for(const [i,s] of [-1,1].entries()){
  bar(T,g,[s*.023,.284,0],at(points[i]),.015,m);
  bar(T,g,at(points[i]),at(points[i+2]),.015,m);
  bar(T,g,[s*.025,.131,0],[s*.052,.014,0],.019,m);
 }
 return head;
}
function booklet(T,g,state){
 const trim=mat(T,wood),paper=mat(T,cream);
 block(T,g,0,.06,0,1.57,.119,.70,trim);
 const leaves=[];
 for(let i=0;i<3;i++){
  const flip=group(T,g,-.006,.127+.022*i,.125+i*.012);
  const page=block(T,flip,.359,.014,0,.724,.022,.522,paper);
  // Silhouettes are upright on the framed board above their hinged swatches.
  const chart=group(T,g,(-1+i)*.459,.154,-.272);
  block(T,chart,0,.223,-.019,.406,.492,.04,trim);
  block(T,chart,0,.222,.004,.363,.447,.019,paper);
  figure(T,chart,dark,0,.039,.019,i);
  leaves.push({flip,chart,page});
 }
 return(f,s)=>{
  leaves.forEach(({flip,chart},i)=>{
   const phase=Math.max(0,Math.min(1,f-i));
   flip.rotation.z=-Math.PI*.80*phase;chart.visible=i<=s&&(i===Math.max(0,s-1)||i===0);
  });
 };
}
function lattice(T,g,state){
 const w=mat(T,wood),bone=mat(T,cream),shade=bright(T,0x914b32);
 block(T,g,0,.042,0,1.687,.084,.987,bone);
 const panel=group(T,g,0,.135,-.305);
 for(const x of [-.44,.44])block(T,panel,x,.292,0,.064,.615,.071,w);
 for(const y of [.016,.591])block(T,panel,0,y,0,.891,.061,.070,w);
 for(let i=-2;i<=2;i++){
  const x=i*.141;
  bar(T,panel,[x-.111,.03,0],[x+.108,.574,0],.019,w);
 }
 const flaps=[];
 for(let i=-2;i<=2;i++){
  const q=block(T,g,i*.159,.095,.164,.061,.008,.479,shade);flaps.push(q);
 }
 return(f,s)=>{
  panel.rotation.y=lerp(-.44,.63,f/2);
  for(let i=0;i<flaps.length;i++){
   const q=flaps[i];q.rotation.y=lerp(-.18,.46,f/2);
   q.position.x=(i-2)*.158+.10*f;q.scale.z=.77+.20*f;
  }
 };
}
const acts={
 guanghua:[
  ['gh-eight','前庭','复位八面样砖',[4.65,21.67,0,0],octagon,['对齐八块边线','合上中心纹样','把样砖分开'],['八枚样砖转到同一角度，再合边。','八面砖接成一圈，细铜线标出闭合轮廓。','样砖已分开。'], '面对塔前小桌，观察八面如何围成中心。'],
  ['gh-drain','塔院','开启石槽剖模',[-8.54,-16.34,0,0],drains,['打开模型分水槽','收起模型流水'],['两条石槽里各有一列蓝色水珠向低处移动。','水流已收起。两条槽汇水的高度不同。'],'由塔院往石经幢走，在西边的小石槽模型旁停下。'],
  ['gh-shadow','后园','拨转石刻日影盘',[9.91,-59.83,'hall',0],shadows,['拨到短影','拨到反向长影','复位长影'],['指针转至中位，影带收短。','影带转到刻线另一侧，石面凹纹更明显。','已回复参考长影。'],'绕殿到后池东外沿，转动桌面标尺。'],
  ['gh-coffer','主殿','展开藻井桌面剖样',[-5.1,'inside','hall',0],coffer,['拉开五道叠框','合回叠框'],['五道框向上错开，露出由外至内的层次。','样件已合拢。'],'从中门进入后看左侧，案上是独立藻井剖样。'],
  ['gh-drawer','石构展室','拉出三种石工样块',[-32.5,.99,0,Math.PI],samples,['拉开刻痕抽屉','推回抽屉'],['粗痕、修平与留纹三种小样露出来，可并排比较。','展柜样块已收好。'],'从廊口穿进石构展室，到靠北墙的矮柜前。'],
 ],
 shaolin:[
  ['sl-contours','前场','展开九莲山等高样台',[5.72,26.55,0,0],reliefRoute,['抬起四层样台','点亮上山游线','闭合样台'],['四层台地拉开，可以辨出上下关系。','金色点提示这页的入口、山门、院落到殿前方向。','样台已合拢。'],'入口右手的小桌上，可从低处沿金色路点看到山门。'],
  ['sl-gate','山门外院','提开山门檐架样模',[4.35,.63,'base',0],gateModel,['提起模型瓦檐','放回瓦檐'],['样模瓦檐抬起，露出柱、横枋和承檐的构件。','瓦檐已落回柱架上。'],'穿过山门向右，观察小模型的三开间结构。'],
  ['sl-window','主殿','转动木格光带样件',[5.13,'inside','hall',0],lattice,['转到斜栅位','转到对栅位','恢复样窗'],['台面明暗随窗格方向偏转。','木格再次对齐，几道光带移到另一侧。','样窗复位，光带恢复原来的方向。'],'进正殿中门后沿右侧走，单独观察窗格与投影样件。'],
  ['sl-book','武术文化展示区','翻看静姿图册',[31.58,-5.03,'base',Math.PI],booklet,['翻到开场意象','翻到静立意象','翻到收场意象','合上图册'],['纸页翻起，露出开场静姿的轮廓。','第二页展示静立轮廓，留意重心落在哪只脚上。','第三页展示收势，留意手臂与肩线恢复原位。','已合上图册，舞台演示仍可独立使用。'],'从东侧展厅入口向北边案桌走；沿桌翻看三段静姿。'],
 ]
};

const titleMap={
 guanghua:{main:'广化寺 · 大雄宝殿',side:'广化寺 · 石构展室',sideId:'guanghua-stone-workroom'},
 shaolin:{main:'南少林寺 · 大雄宝殿',side:'南少林寺 · 武术文化展示区',sideId:'shaolin-culture-gallery'},
};
export function templeV9Play(T,K,mountain,base,shrine){
 const key=mountain?'shaolin':'guanghua',names=titleMap[key];
 const hallBounds=[-12.89,12.89,shrine.back+.26,shrine.entry-.24,shrine.H-.076,shrine.H+1.04];
 const sideBounds=mountain?[24.76,39.39,-15.21,-3.92,base-.076,base+1.04]:[-39.61,-24.96,-9.65,2.36,-.076,1.04];
 const zones=[{id:key+'-main-hall',title:names.main,bounds:hallBounds},{id:names.sideId,title:names.side,bounds:sideBounds}];
 const within=(bounds,p,eye=1.65)=>p[0]>bounds[0]&&p[0]<bounds[1]&&p[2]>bounds[2]&&p[2]<bounds[3]&&p[1]-eye>bounds[4]&&p[1]-eye<bounds[5];
 // Dim architectural sconces, with nonzero light even in full daylight.
 // The lamp shades are independent from the existing timed night fixtures.
 for(const [i,p] of [[0,[mountain?-11.1:11.1,shrine.H+3.35,shrine.entry-9.15]],[1,[mountain?38.74:-39.08,base+2.98,mountain?-6.60:-.78]]]){
  const g=group(T,K.group,...p,zones[i].id+' / 常亮小灯');
  const shell=mat(T,i===0?0x6e4734:0x61594b),glass=new T.MeshStandardMaterial({color:0xf2d0a0,emissive:0xfcc785,emissiveIntensity:.69,roughness:.51});
  cylinder(T,g,0,-.126,0,.194,.277,glass,10,.177);
  cylinder(T,g,0,.036,0,.258,.061,shell,10,.218);
  cylinder(T,g,0,-.287,0,.219,.045,shell,10);
  bar(T,g,[0,.09,0],[0,.365,0],.026,shell);
  const lamp=new T.PointLight(0xffc483,i===0?9.4:8.7,8.4,2);
  lamp.name=zones[i].id+' / 常亮室灯';lamp.position.set(0,-.18,.02);g.add(lamp);
 }
 const interactions=[], motions=[];
 for(const [id,area,title,where,make,labels,messages,hint] of acts[key]){
  const [x,z0,h,yaw]=where;
  const y=h==='hall'?shrine.H:h==='base'?base:h, z=z0==='inside'?shrine.entry-(mountain?5.35:5.75):z0;
  const north=Math.cos(yaw),east=Math.sin(yaw), b=.592,w=1.885;
  K.timber(x,y+.73,z,w,.15,2*b,wood,yaw);
  K.box(x,y+.802,z,w+.081,.034,2*b+.061,edge,yaw);
  for(const s of [-1,1])for(const q of [-1,1]){
   K.timber(x+s*.753*Math.cos(yaw)+q*.437*east,y+.331,z-s*.753*east+q*.437*north,.162,.669,.186,wood,yaw);
  }
  K.block(x,z,w+.094,2*b+.068,y-.07,y+.829);
  const piece=group(T,K.group,x,y+.823,z,title+' / 可操作展品');piece.rotation.y=yaw;
  let state=0,t=0,u=0;
  const apply=make(T,piece,()=>state);
  apply(0,0,0);
  const room=area==='主殿'?zones[0]:area==='石构展室'||area==='武术文化展示区'?zones[1]:null;
  const anchor=[x+1.60*east,y+1.65,z+1.60*north];
  const look=[x+.46*east,y+1.17,z+.46*north];
  const act={v9Id:id,v9Area:area,v9Piece:piece,position:anchor,target:look,title,radius:1.32,hint,
   label:()=>labels[state],activate(){state=(state+1)%labels.length;t=0;return messages[state===0?messages.length-1:state-1];}};
  if(room)act.visibleFrom=p=>within(room.bounds,p);
  interactions.push(act);
  motions.push(dt=>{
   const a=T.MathUtils.damp(u,state,6.7,Math.max(0,Math.min(.15,dt)));
   u=Math.abs(a-state)<.001?state:a;t=(t+dt)%101;
   apply(u,state,t);
  });
 }
 return {zones,interactions,update(dt){for(const run of motions)run(dt);}};
}
