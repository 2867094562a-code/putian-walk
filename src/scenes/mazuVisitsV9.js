import {westZones} from './mazuWestRooms.js';
import {kit} from './coastKit.js';

// Close-up exhibits follow the walkable route. The bay guide points at the
// actual outside column line, without a display table in the sanctuary.
const timber=0x5d3928,ink=0x132e2b,ivory=0xffdca2,teal=0x53b9a2,copper=0xbd6537;
const plaqueColor=0xbd462e;
const stations=[
 ['south-west','西廊 · 看迎海风向','风向模型',[-17.82,18.86],[-16.97,16.98],'wind',
  '从南广场朝山门走，进左手南廊，找檐下琥珀色小展签。',
  '波纹推动小旗转向，顺着旗尖看迎风的一侧。'],
 ['south-east','东廊 · 试滑轮收绳','滑轮模型',[17.82,18.84],[18.79,16.8],'pulley',
  '从南广场朝山门走，进右手南廊，找带铜轮的滑轮。',
  '铜轮转动，木质配重抬升，另一端的帆索收紧。'],
 ['bell-outside','南广场 · 看钟摆','钟摆模型',[-12.6,10.03],[-13.55,9.82],'bell',
  '到山门内左侧小亭外，站在石栏内面朝钟亭。',
  '钟身保持不动，摆锤作逐渐衰减的摆动。'],
 ['drum-outside','南广场 · 看鼓面振动','鼓面模型',[12.6,10.03],[13.54,9.77],'drum',
  '到山门内右侧小亭外，看鼓亭前的小展台。',
  '鼓槌回弹，鼓面上由内向外的圆环显示一次模拟振动。'],
 ['main-join','天后殿西翼 · 观察石柱雕纹','石柱模型',[-6.58,-15.86],[-7.84,-17.03],'column',
  '从中门进入天后殿后往左侧绕，展签在西翼。',
  '模型转过半圈，让你对照柱身与底座。'],
 ['west-lower','西线左廊 · 拼梁柱','梁柱模型',[-43.58,8.35],[-44.47,7.36],'joint',
  '过西轴石牌坊后，沿左侧百柱廊向山坡上走，在第三跨找青绿色木构模型。',
  '横梁在演示模型中抬起，露出立柱与梁的搭接位置。'],
 ['west-upper','西线右廊 · 看通廊顺坡','阶廊模型',[-32.4,8.33],[-31.48,7.17],'grade',
  '过西轴石牌坊后走右侧廊，面向靠外廊柱中间的阶廊展示。',
  '三节廊架沿坡逐级抬起，可以从坡脚看到每段高差。'],
 ['imperial-gate','圣旨门 · 看三重檐','三重檐模型',[-37.8,-11.81],[-36.58,-13.21],'triple',
  '沿西轴主路上坡，圣旨门前停在台阶一侧，看小展台再穿过门洞。',
  '三层檐从下向上分开。'],
 ['west-sleeping','寝殿外廊 · 看单重檐','单檐模型',[-43.65,-17.12],[-45.85,-17.12],'single',
  '从圣旨门上平台，往左走到寝殿外廊，靠近圣旨门一侧有单檐展签。',
  '举起一整层檐面，露出下面的柱梁。近看檐下柱梁搭接。'],
 ['west-prince','太子殿外廊 · 比较下檐','双檐模型',[-32.15,-22.78],[-30.14,-22.78],'double',
  '从西线平台转右，到太子殿外廊靠近上山石阶的一端看双檐模型。',
  '两层檐错开，能看见上、下层盖住的两段。留意两段屋檐遮出的暗部。'],
 ['tower-oct','朝天阁塔脚 · 识八角','八角轮廓',[-41.42,-35.28],[-42.73,-36.0],'oct',
  '走上西轴高台，在左侧朝天阁塔脚外廊找铜绿小模型。',
  '八条边从石台轮廓浮出。'],
 ['tower-hex','升天楼塔脚 · 识六角','六角轮廓',[-34.4,-35.28],[-33.27,-36.05],'hex',
  '走上西轴高台，在右侧升天楼塔脚外廊留意浅石色模型。',
  '六条边从石台轮廓浮出，与对面八角朝天阁对照。'],
 ['summit','山顶观海台 · 转动方位盘','山海方位盘',[-32.91,-50.91],[-31.85,-52.06],'compass',
  '穿过双塔之间的石阶，抵达山顶石像前平台，留在围栏内转向方位盘。',
  '转一转方位盘，比对上山方向和回望海面的方向。'],
 ['lingci','灵慈殿外廊 · 看瓦面叠搭','瓦面模型',[.05,-44.55],[1.05,-46.17],'tiles',
  '沿殿后海上长廊向北，走到灵慈殿外廊前，面向入口旁的瓦面。',
  '每片瓦沿坡叠盖下一片。瓦片滑开，露出下面的承托。'],
 ['shunji','顺济殿外廊 · 比对门面窗格','窗格模型',[14.91,-45.28],[15.81,-46.54],'screen',
  '沿殿后庭院向东到顺济殿门面，站在外廊看小窗格。',
  '木格窗翻到另一面，能看到背后木框。']
];
const warm=0xd6ac60;

function fixtureLabel(T,title){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=392;c.height=171;
 const g=c.getContext('2d');if(!g)return null;
 g.fillStyle='#192c26';g.fillRect(0,0,392,171);
 g.strokeStyle='#d2a65d';g.lineWidth=3;g.strokeRect(7,7,378,157);
 g.fillStyle='#bcad8b';g.font='600 23px sans-serif';g.textAlign='center';g.fillText('数字展项',196,54);
 g.fillStyle='#f6daa0';g.font='600 42px sans-serif';g.fillText(title,196,111);
 g.strokeStyle='#808f78';g.beginPath();g.moveTo(125,132);g.lineTo(267,132);g.stroke();
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;return tx;
}

export function mazuVisitsV9(base,T,low,ground){
 const blocks=new Map(),interactions=[],controller={};
 const glow=new T.MeshBasicMaterial({color:0xffebad,transparent:true,opacity:.84,depthWrite:false,toneMapped:false});
 const glass=new T.MeshBasicMaterial({color:0xd9cf9f,transparent:true,opacity:.22,depthWrite:false,toneMapped:false});
 const circle=(r)=>new T.Mesh(new T.RingGeometry(r*.87,r,low?20:36),glow);
 const beam=(k,a,b,r=.028,c=ivory)=>k.rod(a,b,r,c,low?5:7);
 const form=(seed,cb)=>{const a=kit(T,low,seed);cb(a);return a.finish().group;};

 function exhibit(id,type,shell){
  let read=()=>[],apply=()=>{};
  const group=(n,cb)=>{const g=form(id.length+n,cb);shell.add(g);return g;};
  const ring=(r,y)=>{const o=circle(r);o.position.y=y;shell.add(o);return o;};
  const mount=(i,g,offset=0)=>{g.position.y=.35+i*.136+offset;};
  const radial=(angle,r)=>[Math.cos(angle)*r,0,Math.sin(angle)*r];
  const polygon=(k,n,r,y,col)=>{const p=i=>{const [x,,z]=radial(i*2*Math.PI/n,r);return [x,y,z]};
   for(let i=0;i<n;i++){beam(k,p(i),p(i+1),.027,col);k.orb(...p(i),.047,.047,.047,ivory,6,3);} };
  const arc=(k,r,y,colour)=>{for(let i=0;i<(low?14:22);i++){const n=low?14:22;
   beam(k,[r*Math.cos(i*2*Math.PI/n),y,r*Math.sin(i*2*Math.PI/n)],[r*Math.cos((i+1)*2*Math.PI/n),y,r*Math.sin((i+1)*2*Math.PI/n)],.021,colour);}};
  if(type==='wind'||type==='compass'){
   group(0,k=>{arc(k,.425,.293,timber);arc(k,.365,.303,warm);beam(k,[0,.25,0],[0,.66,0],.052,copper);
    for(let i=0;i<8;i++){const p=radial(i*Math.PI/4,.34);k.box(p[0],.316,p[2],.079,.023,.079,i%2?teal:ivory);}});
   const vane=group(1,k=>{beam(k,[-.42,.65,0],[.44,.65,0],.033,warm);k.tri([.57,.65,0],[.30,.65,-.10],[.30,.65,.10],ivory);k.tri([.57,.65,0],[.30,.65,.10],[.30,.65,-.10],ivory);
    if(type==='wind')for(let i=0;i<4;i++){const a=-.04-i*.105;k.quad([a,.66,.012],[a-.105,.66,.012],[a-.105,.481,.062],[a,.481,.062],i%2?teal:copper);k.quad([a,.481,.062],[a-.105,.481,.062],[a-.105,.66,.012],[a,.66,.012],teal);}});
   apply=(f,t)=>{vane.rotation.y=(type==='wind'?.42:0)+(type==='wind'?2.17:Math.PI)*f+(type==='wind'?.06*Math.sin(t*4)*f:0);};
   read=()=>[vane.rotation.y];
  }else if(type==='pulley'){
   group(0,k=>{beam(k,[0,.31,0],[0,.911,0],.053,timber);beam(k,[-.39,.864,0],[.36,.864,0],.049,copper);});
   const wheel=group(1,k=>{for(let i=0;i<8;i++){const a=i*Math.PI/4,b=(i+1)*Math.PI/4,r=.235;const P=[r*Math.cos(a),r*Math.sin(a),0];
    beam(k,P,[r*Math.cos(b),r*Math.sin(b),0],.029,warm);beam(k,[0,0,0],P,.019);}});
   wheel.position.set(.13,.852,.086);
   const payload=group(2,k=>{k.box(.35,0,.086,.165,.141,.15,teal);});
   const rope=group(3,k=>beam(k,[.35,0,.086],[.35,1,.086],.013,ivory));rope.position.y=.852;
   apply=(f)=>{wheel.rotation.z=-f*6.283;payload.position.y=.418+.29*f;rope.scale.y=payload.position.y-.852;};
   read=()=>[wheel.rotation.z,payload.position.y];
  }else if(type==='bell'||type==='drum'){
   group(0,k=>{for(const x of [-.42,.42])beam(k,[x,.255,0],[x,1.02,0],.034,timber);
    beam(k,[-.45,.962,0],[.45,.962,0],.052,warm);
    if(type==='bell'){k.rod([0,.565,0],[0,.89,0],.251,copper,14,.126,false);k.rod([0,.566,0],[0,.592,0],.263,warm,17,.251,false);}
    else{k.rod([0,.659,-.09],[0,.659,.07],.275,copper,16);k.rod([0,.659,.07],[0,.659,.086],.255,ivory,16);}
   });
   const striker=group(1,k=>{beam(k,[0,0,0],[0,-.339,0],.019,ivory);k.orb(0,-.347,0,.055,.055,.055,warm,7,4);});
   striker.position.set(type==='bell'?0:.15,type==='bell'? .892:.989,type==='bell'?.15:.302);
   const wave=ring(.24,.658);wave.position.z=.096;
   apply=(f,t,p)=>{const d=p>=0?Math.exp(-1.85*p)*Math.sin(17*p):0;
    striker.rotation.z=(type==='drum'?-.68:0)+d*.74;striker.rotation.x=type==='drum'?-d*.52:0;
    wave.visible=p>=0&&p<1.6;wave.scale.setScalar(Math.min(1.7,.3+Math.max(0,p)*1.12));};
   read=()=>[striker.rotation.z,striker.rotation.x,wave.visible,wave.scale.x];
  }else if(type==='column'){
   const stone=group(1,k=>{k.rod([0,.30,0],[0,1.035,0],.139,0xbeb9a3,10,.126);
    for(const y of [.288,.346,1.014])k.rod([0,y,0],[0,y+.045,0],.17,warm,8);
    for(let i=0;i<24;i++){const p=t=>[.145*Math.cos(t*.56),.382+t*.024,.145*Math.sin(t*.56)];beam(k,p(i),p(i+1),.02,i%6===0?teal:0xf9dcad);}});
   apply=f=>{stone.rotation.y=f*Math.PI;stone.position.y=f*.11;};
   read=()=>[stone.rotation.y,stone.position.y];
  }else if(type==='hex'||type==='oct'){
   const n=type==='hex'?6:8;
   group(0,k=>{polygon(k,n,.399,.31,type==='hex'?0xc6cab9:0x366753);
    for(let i=0;i<n;i++){const [x,,z]=radial(i*2*Math.PI/n,.265);beam(k,[x,.31,z],[x,.78,z],.032,timber);}});
   const edge=group(2,k=>polygon(k,n,.424,0,type==='hex'?ivory:teal));
   apply=(f,t)=>{edge.position.y=.356+.526*f;edge.rotation.y=f*Math.PI/n;};read=()=>[edge.position.y,edge.rotation.y];
  }else if(type==='tiles'||type==='screen'){
   group(0,k=>{for(const x of [-.39,.39])beam(k,[x,.32,0],[x,.90,0],.043,warm);
    for(const y of [.32,.90])beam(k,[-.41,y,0],[.41,y,0],.037,timber);});
   const planes=[];
   for(let i=0;i<5;i++){
    const div=(i-2)*.154,g=group(i+1,k=>{
     if(type==='tiles'){k.box(0,.494+i*.071,.036,.644,.078,.144,i%2?warm:copper);
      beam(k,[-.31,.53+i*.071,.109],[.31,.53+i*.071,.109],.023,ivory);}
     else for(let j=0;j<4;j++)beam(k,[0,.347+j*.139,0],[0,.422+j*.139,.078],.034,i%2?teal:warm);
    });
    if(type==='screen')g.position.x=div;
    planes.push(g);
   }
   apply=f=>planes.forEach((g,i)=>{if(type==='tiles'){g.position.y=.017*i*f;g.position.z=f*(i-2)*.113;}else{g.rotation.y=f*2.15;g.position.z=f*.063;}});
   read=()=>planes.map(g=>g.position.z+g.rotation.y);
  }else{
   const n=type==='triple'?3:type==='double'?2:type==='grade'?3:1;
   group(0,k=>{for(const x of [-.35,.35])for(const z of [-.13,.13])beam(k,[x,.256,z],[x,.418,z],.034,timber);});
   const tiers=[];
   for(let i=0;i<n;i++){
    const f=1-.188*i;
    const g=group(i+1,k=>{
     if(type==='joint'){
      k.box(0,.04,0,.82,.16,.177,warm);k.box(0,-.086,0,.21,.115,.132,teal);
     }else{
      const a=[-.48*f,0,-.258*f],b=[.48*f,0,-.258*f],c=[.348*f,.123,0],d=[-.348*f,.123,0],e=[-.48*f,0,.258*f],u=[.48*f,0,.258*f];
      k.quad(e,u,c,d,type==='single'?0x56686a:teal);k.quad(b,a,d,c,type==='single'?0x56686a:teal);
      k.quad(e,d,c,u,type==='single'?0x56686a:teal);k.quad(b,c,d,a,type==='single'?0x56686a:teal);
      beam(k,d,c,.032,warm);beam(k,e,u,.024,ivory);
     }
    });
    if(type==='grade')g.position.set((i-1)*.272,0,(1-i)*.202);
    tiers.push(g);
   }
   apply=f=>tiers.forEach((g,i)=>{mount(i,g,.12+f*(type==='grade'?.102*i:.30+i*.15));});
   read=()=>tiers.map(g=>g.position.y);
  }
  return {apply,read};
 }
 for(const [id,title,sign,approach,point,type,hint,notice] of stations){
  const [x,z]=point,y=ground(x,z),[,az]=approach;
  const [ax]=approach;
  const west=['single','double','oct','hex','compass'].includes(type);
  const p=new T.Group();p.name='数字展项 · '+sign; p.position.set(x,y+(west?1.18:1.52),z);
  p.rotation.y=Math.atan2(ax-x,az-z);base.group.add(p);
  if(west){
   // Keep the tabletop below the sight line to the moving teaching model.
   base.local(x,y,z,p.rotation.y,()=>{
     base.block(0,.105,1.207,.845,1.54);
     base.detailShadow(0,.017,.105,.835,.534,.49);
   });
  }
  const wood=form(id.length,k=>{
   if(west){
     k.box(0,-1.125,.115,1.058,.122,.536,0xb6aa90);
     for(const s of [-1,1]){
       k.box(s*.394,-.656,.106,.127,.838,.347,timber);
       k.box(s*.394,-.986,.106,.149,.137,.387,plaqueColor);
       k.box(s*.394,-.303,.106,.17,.118,.383,warm);
     }
     k.box(0,-.865,.111,.795,.09,.077,timber);
     k.box(0,-.247,.091,1.105,.074,.482,timber);
     k.box(0,.261,.102,1.105,.063,.466,timber);
     k.box(0,.307,.102,1.205,.062,.842,warm);
     k.box(0,.351,.102,1.17,.028,.814,ink);
     if(type==='hex'||type==='oct')k.rod([0,.363,.14],[0,.418,.14],.367,0x9c7951,16);
   }
   k.box(0,0,-.048,1.12,.47,.093,timber);
   k.box(0,0,.002,1.074,.422,.015,warm);
   k.box(0,0,.014,1.018,.379,.014,ink);
   k.box(0,-.246,-.01,1.17,.029,.17,plaqueColor);
  });p.add(wood);
  const map=fixtureLabel(T,sign);
  if(map){const glyph=new T.Mesh(new T.PlaneGeometry(1.018,.379),new T.MeshBasicMaterial({map,toneMapped:false}));
   glyph.position.z=.026;p.add(glyph);}
  const interactive=new T.Group();interactive.position.set(0,.11,.14);p.add(interactive);
  const back=new T.Mesh(new T.PlaneGeometry(1.12,.85),glass);back.position.set(0,.555,-.28);interactive.add(back);
  const w=exhibit(id,type,interactive);let active=false,f=0,age=-1,count=0;
  const A=[ax,ground(...approach)+1.65,az];
  const target=[x,y+(west?1.703:1.61),z];
  const pulse=type==='bell'||type==='drum';
  const geometry={apply:w.apply,read:w.read};
  function activate(){
   active=pulse||!active;age=0;count++;
   return active?notice:sign+'归位。';
  }
  interactions.push({id:'mazu-visit-'+id,title,position:A,approach:[...approach],target,radius:2.55,hint,
   visibleFrom(from){return Math.hypot(from[0]-ax,from[2]-az)<2.33&&Math.abs(from[1]-A[1])<.9;},
   label:()=>pulse?(type==='bell'?'轻敲钟样':'轻敲鼓样'):active?'复位展项':'展开演示',audio:pulse?type:undefined,activate});
  w.apply(0,0,-1);
  blocks.set(id,(dt,camera,time)=>{
   const d=camera?Math.hypot(camera.x-x,camera.z-z):0;
   p.visible=d<(low?13.5:21.5);
   if(age>=0){age+=dt;if(pulse&&age>1.8){active=false;age=-1;}}
   const result=active?1:0;f+=(result-f)*(1-Math.exp(-4.3*dt));
   if(Math.abs(f-result)<.0008)f=result;
   if(p.visible||age>=0||f!==result)geometry.apply(f,time,age);
  });
  controller[id]=()=>({active,count,value:geometry.read()});
 }
 // Look across the real seven bays from the foot of the stone stair.
 // Text cue only: no new geometry, marker, camera move, or ritual blocker.
 let bayReads=0;
 const bayApproach=[0,7.45],bayLook=[0,8.95,-7.76];
 interactions.push({id:'mazu-visit-main-bays',title:'天后殿前 · 数屋架开间',
  position:[bayApproach[0],ground(...bayApproach)+1.65,bayApproach[1]],
  approach:bayApproach,target:bayLook,radius:2.5,
  visibleFrom:([x,y,z])=>Math.abs(y-1.65)<.9&&Math.hypot(x,z-bayApproach[1])<2.33,
  hint:'站在石阶下朝天后殿抬头，从正中的门间往左右数。',
  label:'沿柱列数开间',activate(){bayReads++;
   return '正中的门间，两侧各有三间。顺着檐下一对对相邻的柱子数，一共七间。';}});
 controller['main-bays']=()=>({active:false,count:bayReads,value:[7]});
 return {interactions,update(dt=0,camera,time=0){for(const live of blocks.values())live(Math.min(.13,dt),camera,time);},
  snapshot(){return Object.fromEntries(Object.entries(controller).map(([id,f])=>[id,f()]));}};
}

// West room notes cover the first-floor teaching displays. The porches,
// steps, upper floors and adjacent outdoor models remain on the site note.
export const mazuRoomZones=[
 {id:'mazu-tianhou-west',title:'天后殿西翼',bounds:[-12.86,-4.62,-21.85,-10.04,2.95,3.15]},
 {id:'mazu-tianhou-center',title:'天后殿中区',bounds:[-4.62,4.62,-21.85,-10.04,2.95,3.15]},
 {id:'mazu-tianhou-east',title:'天后殿东翼',bounds:[4.62,12.86,-21.85,-10.04,2.95,3.15]},
 {id:'mazu-south-west-colonnade',title:'南广场西廊',bounds:[-19.21,-16.43,9.24,26.61,-.04,.22]},
 {id:'mazu-south-east-colonnade',title:'南广场东廊',bounds:[16.43,19.21,9.24,26.61,-.04,.22]},
 {id:'mazu-rear-gallery',title:'海上长廊',bounds:[-11.12,11.12,-36.30,-30.71,2.43,2.65]},
 {id:'mazu-west-west-colonnade',title:'西线左百柱廊',bounds:[-45.07,-42.11,-.20,14.68,-.06,2.49]},
 {id:'mazu-west-east-colonnade',title:'西线右百柱廊',bounds:[-33.89,-30.91,-.20,14.68,-.06,2.49]},
 ...westZones
];
export function mazuAlwaysOn(k,T,ground,{low}={}){
 const lamp=k.fixtures.filter(fixture=>{
  // Lanterns over the oblique tower counters may lie beyond the smaller
  // rectangular reading zone. Keep both lanterns in the same silk batch.
  if(fixture.indoor)return true;
  const [x,,z]=fixture;
  return mazuRoomZones.some(({bounds:[a,b,c,d,e,f]})=>
   x>=a-.06&&x<=b+.06&&z>=c-.06&&z<=d+.06&&ground(x,z)>=e&&ground(x,z)<=f);
 });
 const paint=new T.MeshBasicMaterial({color:0xffc97d,transparent:true,opacity:.44,toneMapped:false,
  depthWrite:false,blending:T.AdditiveBlending});
 const silk=new T.InstancedMesh(new T.SphereGeometry(1,low?7:10,low?5:7),paint,lamp.length);
 const tx=new T.Matrix4();for(const [i,[x,y,z,s]] of lamp.entries()){
  tx.makeScale(.264*s,.336*s,.264*s).setPosition(x,y,z);silk.setMatrixAt(i,tx);
 }
 silk.name='室内灯笼 · 白昼与夜间常亮';k.group.add(silk);
 // A fixed soft fill, plus outer scene's unchanged night and lantern system.
 // This remains on when the user toggles the optional hall votive exhibit.
 for(const x of [-4.6,4.6]){
  const lampFill=new T.PointLight(0xffdab0,14.2,12,1.76);
  lampFill.position.set(x,7.23,-15.18);lampFill.name='天后殿 · 常亮柔光';k.group.add(lampFill);
 }
 return lamp.length;
}
