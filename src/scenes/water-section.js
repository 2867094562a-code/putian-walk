import {barrier} from './water-kit.js';
import {mulanIrrigation} from './mulan-irrigation.js';
import {rig} from './water-displays.js';

// Educational models: conceptual sections and a gravity-fed branch network,
// not scale replicas of the historic fabric or of today's exhibits.
export function riverDisplays(T,k,low,colliders){
  const rigged=rig(T,k,low),{batch,put,lamps,actions,stories,frames}=rigged;
  const {box,add,beam,sign,pick,rng}=k;
  const lights=[];
  for(const x of [4,10,16])for(const z of [24,30]){
    lights.push([x,3.24,z,x,0,z]);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      add('pole',x+.258*Math.cos(a),3.24,z+.258*Math.sin(a),.018,.49,.018,'#84552b');
    }
    for(const s of [-1,1])add('disc',x,3.24+.248*s,z,.289,.039,.289,'#b7833e');
  }
  lamps(lights);

  function stand(x,z,w,d,label){
    colliders.push(barrier(x-w/2,x+w/2,z-d/2,z+d/2));
    add('grain',x,.387,z,w-.19,.765,d-.17,'#683c2b');
    for(const s of [-1,1]){
      add('grain',x,.11+.27*(s+1),z,w,.095,d,'#90563c');
      for(const q of [-1,1])add('grain',x+s*(w/2-.133),.391,z+q*(d/2-.106),.19,.778,.18,'#744732');
    }
    box(x,.731,z,w,.049,d,'#d7ad62');add('grain',x,.78,z,w,.064,d,'#8e552b');
    // Mount the lettering on the front skirt; the inner face cut off the top row.
    box(x,.46,z-d/2-.005,w*.713,.384,.037,'#4a4a37');
    sign(x,.46,z-d/2-.032,w*.71,.38,Math.PI,label,'#ffe9b8','#344e44');
    for(const s of [-1,1])for(const q of [-1,1]){
      box(x+(w/2-.15)*s,.42,z-d/2-.009,.109,.57,.031,'#bd8a52');
      box(x+(w/2-.15)*s,.425+q*.206,z-d/2-.029,.066,.066,.025,'#634931',0,0,.785);
    }
  }

  // Localised metal channel strips, tenons, handles and graduated flood
  // marks on the original three-bay exhibit. All are at tabletop scale.
  for(let i=0;i<4;i++){
    const x=10+1.238*(i-1.5);
    for(const s of [-1,1]){
      add('grain',x+s*.093,1.31,26.625,.032,.805,.059,'#51453a');
      for(const y of [1.035,1.329,1.606])box(x+s*.092,y,26.588,.027,.027,.021,'#deb675',0,0,.79);
      box(x+s*.105,1.31,26.825,.045,.821,.056,'#63513a');
    }
    for(let j=0;j<9;j++)box(x+(j%2?.014:0),1.121+.058*j,26.645,j%2?.066:.091,.014,.025,'#57412d');
    for(const h of [1.05,1.68])box(x,h,26.623,.207,.027,.051,'#c8a05b');
    // Angular upstream cutwaters.
    add('stone',x,1.264,27.353,.15,.747,.15,'#aea898',Math.PI/4);
  }
  for(const s of [-1,1])for(const h of [.164,.63])box(10+s*2.39,h,25.852,.327,.023,.023,'#ba8542');
  // Model of the foundation. The full assembly, from pine piles through the
  // granular layer and interlocked stones, separates at a visitor's signal.
  const X=16,Z=25.58;
  stand(X,Z,3.66,1.39,'陂基构造 · 分层示意');
  for(let i=0;i<9;i++)for(let j=0;j<3;j++){
    const x=X+(i-4)*.367,z=Z+(j-1)*.392;
    add('pole',x,1.057,z,.128,.468,.128,pick(['#97673f','#846343','#935d43']));
    add('disc',x,1.276,z,.109,.033,.109,'#dba869');
    add('disc',x,1.297,z,.068,.011,.068,'#b78250');
  }
  const pieces=low?51:83;
  const fill=batch(new T.IcosahedronGeometry(1,0),pieces,'陂基 · 碎石垫层');
  for(let i=0;i<pieces;i++){
    const x=X+((i%17)-8)*.194,z=Z+((i+.5)/pieces-.5)*1.13;
    put(fill,i,x,1.39+(rng()-.5)*.032,z,.186,.137,.231,pick(['#7d715d','#84796b','#aca38a','#998971']),rng()*.64,rng()*2,rng()*.33);
  }
  const ashlar=batch(new T.BoxGeometry(),25,'陂基 · 条石咬合');
  let number=0;
  for(let row=0;row<3;row++)for(let col=0;col<4;col++){
    put(ashlar,number++,X+.823*(col-1.5),1.576,Z+(row-1)*.382,.807,.179,.37,pick(['#aaa08a','#c8bc9c','#a99c87']));
  }
  for(let i=0;i<13;i++)put(ashlar,number++,X+.253*(i-6),1.742,Z,.238,.135,1.141,pick(['#cdbd9b','#ccc0ac','#a5957b']));
  let exploded=false,depth=0;
  actions.push({id:'mulan-foundation',position:[16,1.65,23.98],radius:3.46,title:'陂基拆解台',hint:'进纪念馆正门，向左走到靠窗的一排木桩模型前。',
    label:()=>exploded?'合拢陂基':'分解陂基',
    activate(){exploded=!exploded;return {message:exploded?'从下往上看：松木桩、碎石垫层和两层交错的花岗岩条石。':'陂基各层重新合拢。'};}});
  stories.push({position:[16,1.65,23.98],title:'石下的松木桩',text:'古人先在软泥里打入松木桩，铺上碎石，再把花岗岩条石纵横交错铺砌。试着拆开这座示意模型，看看它如何把重量分散开。'});
  frames.push(dt=>{
    depth=T.MathUtils.damp(depth,exploded?1:0,4.35,dt);
    fill.position.y=.31*depth;ashlar.position.y=.64*depth;
  });

  // Hydraulic exhibit in the pocket garden. Shallow terraced paddies stand
  // below the trunk channel. Water reaches each pair after a different delay.
  const x=-21.52,z=24.38;
  stand(x,z,3.67,2.38,'自流灌溉 · 分水沙盘');
  for(const s of [-1,1])for(const q of [-1,1]){
    const px=x+s*1.668,pz=z+q*.978;
    add('grain',px,1.91,pz,.074,2.28,.074,'#734832');
    add('disc',px,.85,pz,.096,.164,.096,'#ac956e');
    beam([px,2.59,pz],[px-.309*s,2.936,pz],.052,'#855036');
  }
  for(const s of [-1,1]){
    const over=s<0?2.151:1.301,drop=over*.269;
    box(x,3.266-drop/2,z+s*over*.49,3.892,.105,over*1.053,'#3a584f',0,s*.269);
    for(let i=-9;i<=9;i++)beam([x+.207*i,3.319,z],[x+.207*i,3.319-drop,z+s*over],.059,'#6d7663');
    add('grain',x,3.262-drop,z+s*(over-.036),3.86,.098,.101,'#815233');
  }
  box(x,3.312,z,3.87,.11,.14,'#885133');
  sign(x,2.583,z-2.162,2.74,.324,Math.PI,'木兰溪 · 自流入田','#f7dfb4','#345245');
  // A tiny intake and feed canal at the uphill end of the model.
  add('stone',x,1.052,z+.854,3.12,.472,.497,'#716953');
  box(x,1.302,z+.874,2.997,.035,.311,'#54beba');
  for(let j=0;j<9;j++){
    const px=x+.341*(j-4);add('stone',px,1.339,z+1.014,.06,.151,.117,'#b4a286');
    box(px,1.424,z+1.014,.085,.043,.15,'#d9c596');
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const px=x+.84*s,pz=z+.347-i*.584,Y=1.179-.111*i;
      add('stone',px,(Y+.788)/2,pz,1.314,Y-.788,.568,'#937a4d');
      box(px,Y,pz,1.194,.024,.465,'#876843');
      for(let a=-4;a<=4;a++)for(let row=-1;row<=1;row++){
        const mx=px+.114*a,mz=pz+.132*row;
        add('spike',mx,Y+.069,mz,.025,.173,.032,pick(['#819739','#a4a846','#87933e']),0,0,.184);
        if(!low)add('spike',mx+.026,Y+.064,mz,.016,.126,.024,'#b2b349',0,.21,-.37);
      }
    }
  }
  for(let j=0;j<3;j++){
    const Y=1.179-.111*j,pz=z+.347-j*.584;
    add('stone',x,(Y+.77)/2,pz,.377,Y-.812,.599,'#706c52');
    for(const s of [-1,1])box(x+s*.157,Y+.037,pz-.101,.063,.125,.391,'#c6af78');
  }
  // Two observation bamboos with reference bands evoke the recorded
  // method of observing tide and stream height, not calibrated gauges.
  for(const s of [-1,1]){
    const X=x+s*.317;
    add('pole',X,1.468,z+.703,.035,.461,.035,'#b39855');
    for(let i=0;i<4;i++)add('disc',X,1.355+i*.089,z+.703,.038,.02,.038,'#65432d');
  }
  const fields=batch(new T.BoxGeometry(),9,'自流入田 · 主渠与六畦',
    new T.MeshStandardMaterial({color:'#74a99e',roughness:.28,metalness:.10}));
  const spur=batch(new T.BoxGeometry(),6,'自流入田 · 各支沟水舌',
    new T.MeshStandardMaterial({color:'#91b9a9',roughness:.31,metalness:.07}));
  const branch=batch(new T.BoxGeometry(),4,'左沟与右沟 · 木挡板');
  const paddle=batch(new T.BoxGeometry(),3,'引水口 · 主渠挡板');
  for(const m of [fields,spur,branch,paddle])m.frustumCulled=false;
  put(paddle,0,x,1.368,z+.635,.507,.233,.069,'#9b4d2a');
  put(paddle,1,x,1.5,z+.635,.529,.053,.092,'#c39858');
  put(paddle,2,x,1.546,z+.635,.061,.118,.053,'#594533');
  const irrigation=mulanIrrigation(),handles=[0,0];
  fields.userData.irrigation=irrigation;
  // Visitors face +Z, so scene +X is screen left. Controls are just ahead
  // of the collision edge, with signs mounted to the front of the table.
  for(const [i,s,way] of [[0,1,'左'],[1,-1,'右']]){
   add('grain',x+s*.86,.759,z-1.184,.39,.262,.124,'#85604a');
   sign(x+s*.86,.777,z-1.248,.34,.167,Math.PI,way+'沟','#ffefc3','#3e6157');
   actions.push({id:'mulan-ditch-'+i,position:[x+s*.92,1.65,z-2.54],target:[x+s*.86,.885,z-1.251],
    radius:2.18,title:'自流灌溉 · '+way+'沟',
    hint:'走到沙盘前，对准'+way+'沟拨片。',
    label:()=>irrigation.open[i]?'合上'+way+'沟':'打开'+way+'沟',
    activate(){return irrigation.toggle(i)?'水进入'+way+'沟，看上排田畦先起倒影。':way+'沟停止进水，余水缓缓排走。'}});
  }
  sign(x,.777,z-1.248,.35,.167,Math.PI,'主渠','#ffefc3','#3e6157');
  actions.push({id:'mulan-irrigation',position:[x,1.65,z-2.57],target:[x,.885,z-1.251],radius:2.27,
    title:'自流灌溉沙盘',hint:'小棚里，正对主渠可同时开两条支沟；也可分别开左沟和右沟。',
    label:()=>irrigation.active()?'合闸退水':'两沟同开',
    activate(){const on=!irrigation.active();irrigation.both(on);return on?'两沟都已打开。比较六畦田的进水先后。':'两沟合闸，先停来水，再等田畦露出。';}});
  stories.push({position:[x,1.65,z-2.57],title:'沿支沟入田',text:'灌区以干渠和支渠引水，利用地势落差自流入田。打开一侧沟口，看看第一畦先从哪里湿起来；再试试另一侧，或同时开两沟。'});
  frames.push((dt,t)=>{
    irrigation.tick(dt);
    paddle.position.y=.165*Math.min(1,irrigation.feed*7);
    fields.visible=irrigation.feed>.002||irrigation.flood.some(q=>q>.001);
    spur.visible=irrigation.flood.some(q=>q>.001);
    for(let j=0;j<3;j++){
      const Y=1.179-.111*j,pz=z+.347-j*.584;
      const front=clamp((irrigation.feed-.043-j*.264)*5.33);
      put(fields,j,x,Y+.023,pz+.298*(1-front),front>.001?.236:0,.029,front*.593);
      for(const [i,s] of [[0,1],[1,-1]]){
       const lead=irrigation.front(i,j),wet=irrigation.wet(i,j);
       const id=2*j+i;
       put(spur,id,x+s*(.098+.112*lead),Y+.034,pz+.035,.224*lead,.026,lead>.002?.071:0);
       put(fields,3+id,x+s*(.246+.582*wet),Y+.015+wet*.011+.001*Math.sin(t*4+j+i),pz,
        1.151*wet,.019,wet>.002?.448:0);
      }
    }
    for(const [i,s] of [[0,1],[1,-1]]){
      handles[i]=T.MathUtils.damp(handles[i],Number(irrigation.open[i]),5.8,dt);
      const y=1.364+.119*handles[i];
      put(branch,i*2,x+s*.352,y,z+.546,.05,.206,.212,'#a56d42');
      put(branch,i*2+1,x+s*.352,y+.132,z+.546,.071,.052,.102,'#a78a55');
    }
    for(const m of [fields,spur,branch])m.instanceMatrix.needsUpdate=true;
  });
  frames.at(-1)(0,0);
  return rigged;
}
function clamp(x){return Math.max(0,Math.min(1,x));}
