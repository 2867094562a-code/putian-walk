// The physical controls below belong to the virtual interpretation displays.
// Activating one never changes, or invites operation of, the real monuments.
import {rig} from './water-displays.js';

const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const collider=(x,y,z,w,h,d)=>({min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2]});
const stat=(T,tone)=>new T.MeshStandardMaterial({color:tone,roughness:.71});
function piece(T,g,geometry,mat,x,y,z){
  const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);g.add(m);return m;
}
function dial(T,g,x,y,z,color=0xc6a466,scale=1){
  const unit=new T.Group();unit.position.set(x,y,z);unit.scale.setScalar(scale);g.add(unit);
  const wood=stat(T,0x513b28),metal=stat(T,color);
  const wheel=piece(T,unit,new T.TorusGeometry(.235,.032,5,16),metal,0,0,0);
  for(let i=0;i<5;i++){
    const a=2*Math.PI*i/5,arm=piece(T,unit,new T.BoxGeometry(.032,.38,.04),wood,0,0,0);
    arm.rotation.z=a;
  }
  const cap=piece(T,unit,new T.CylinderGeometry(.062,.062,.1,9),metal,0,0,.026);
  cap.rotation.x=Math.PI/2;
  piece(T,unit,new T.SphereGeometry(.054,7,5),wood,.219,0,.044);
  wheel.name='活动手轮';
  return unit;
}

export function gorgeInteractions(T,k,low,colliders,ground,focus=()=>'main',chooseFall=()=>{}){
  const e=rig(T,k,low),{actions,frames,batch,put}=e;
  // The coordinate mapping uses the actual wall diagram's authored plane.
  const X=-4.83,Y=1.67,Z=19.42;
  function onMap(u,v){return [X+(.5-u/768)*3.35,Y+(.5-v/480)*2.1,Z];}
  const bends=[[242,151],[287,156],[354,192],[361,228],[386,249],[391,290],[480,321],[553,388]].map(a=>onMap(...a));
  const split=[[430,215],[426,252],[405,278],[391,290]].map(a=>onMap(...a));
  const markerMaps=[[245,151],[366,260],[431,250],[394,290]];
  const M=low?31:48,cyan=new T.MeshBasicMaterial({color:'#69d3d4'});
  const drops=batch(new T.BoxGeometry(),M,'上湖至双瀑 · 行水灯路',cyan);
  const mark=batch(new T.TorusGeometry(.075,.019,5,12),4,'湖、瀑、潭四站',new T.MeshBasicMaterial({color:'#ffc875'}));
  markerMaps.forEach((v,i)=>{const [a,b,c]=onMap(...v);put(mark,i,a,b,c-.006,1,1,1);});
  const helpDial=dial(T,k.group,-4.82,.79,19.403,0xa58b59,.74);
  helpDial.rotation.y=Math.PI;
  k.box(-4.82,.782,19.486,.69,.22,.11,'#664e36');
  // The actual front of the bottom map molding is z=19.468. Set the text
  // on its own plate outside the molding, without enlarging the pedestal.
  k.box(-4.82,.483,19.454,1.64,.225,.052,'#664e36');
  k.sign(-4.82,.483,19.42,1.58,.175,Math.PI,'转动手轮 · 让水走一遍','#ffe5ae','#325447');
  let flowing=false,dep=0;
  drops.visible=mark.visible=false;
  actions.push({id:'jiuli-route-diorama',title:'双瀑资料亭 · 行水图',area:'双瀑资料亭',position:[-4.81,1.65,17.92],
    target:[-4.83,1.56,19.412],radius:2.55,hint:'从主栈道穿过双瀑资料亭敞口，左半幅大图下方有手轮。',
    label:()=>flowing?'收起行水图':'转动手轮追水',
    activate(){flowing=!flowing;return flowing?'沿蓝光追到狭谷，看看两股水分别从哪块岩边跌下，最后汇入白龙潭。':'收起行水图。';}});
  frames.push((dt,t)=>{
    dep=T.MathUtils.damp(dep,+flowing,6,dt);
    helpDial.rotation.z=dep*5.7;
    drops.visible=mark.visible=dep>.018;
    cyan.color.setRGB(.25*dep,.71*dep,.74*dep);
    if(!drops.visible)return;
    for(let i=0;i<M;i++){
      const route=i%4===0?split:bends,f=((t*.56+i*.428)%1)*(route.length-1), at=Math.floor(f),p=route[at],q=route[at+1],d=f-at;
      put(drops,i,T.MathUtils.lerp(p[0],q[0],d),T.MathUtils.lerp(p[1],q[1],d),Z-.023,.036,.061,.024,null,0,0,-Math.atan2(q[0]-p[0],q[1]-p[1]));
    }
    drops.instanceMatrix.needsUpdate=true;
  });

  // Twin traces are aligned to the actual falls. The existing telescope
  // also rotates toward one of them; the other interactions stay independent.
  const annotations=[];
  for(const [x,y,z,wide,title,color] of [[-2.96,15,-16.05,4.1,'珠 帘 漈','#a8f4dc'],[8.48,18.55,-30.67,2.1,'玉 箸 漈','#fbd497']]){
    const pg=new T.Group();pg.position.set(x,y,z);pg.visible=false;
    const c=new T.MeshBasicMaterial({color,transparent:true,opacity:.88,depthWrite:false});
    for(const s of [-1,1]){
      piece(T,pg,new T.BoxGeometry(.09,3.8,.084),c,s*(wide*.5+.52),-.655,0);
      piece(T,pg,new T.BoxGeometry(.46,.095,.086),c,s*(wide*.5+.31),1.2,0);
    }
    pg.name=title+' 透视标框';k.group.add(pg);annotations.push(pg);
  }
  let trace=0,ttl=0;
  const tracesSwitch=dial(T,k.group,-.39,.978,-1.315,0xb7ad7f,.63);
  k.add('stone',-.39,.429,-1.315,.285,.86,.237,'#6b796e');
  colliders.push(collider(-.39,0,-1.315,.3,1.19,.25));
  k.sign(-.39,1.247,-1.207,.73,.147,0,'双瀑对照','#ffeabd','#36564b');
  actions.push({id:'jiuli-compare',title:'近潭双瀑对照',area:'近潭观瀑台',position:[-.22,1.65,.17],target:[-.39,1.035,-1.151],
    radius:1.75,hint:'走到最靠潭的看台，观测镜右手边有一枚小手轮。抬头能对照前后两条飞瀑。',
    label:()=>trace?'收起双瀑标框':'标出两条瀑布',
    activate(){trace^=1;ttl=trace?9:0;return trace?'青色在前，是珠帘漈；金色靠岩，是玉箸漈。沿栏边横移两步，比较两处落点。':'收起双瀑标记。';}});
  frames.push(dt=>{
    if(trace&&(ttl-=dt)<=0)trace=0;
    tracesSwitch.rotation.z=T.MathUtils.damp(tracesSwitch.rotation.z,trace?Math.PI*.75:0,5,dt);
    for(const p of annotations) p.visible=Boolean(trace);
  });

  const bx=7.65,bz=-1.39;
  const dome=piece(T,k.group,new T.SphereGeometry(.225,9,7,0,Math.PI*2,0,1.47),stat(T,0x906b41),bx,.989,bz);
  dome.name='声景听筒罩';
  k.add('stone',bx,.44,bz,.37,.88,.34,'#7c8470');
  k.sign(bx,1.174,bz+.126,.69,.156,0,'水 声 采 样','#fceabe','#344f46');
  colliders.push(collider(bx,0,bz,.4,1.01,.36));
  const current=new T.MeshBasicMaterial({color:'#81e5d7'});
  const signal=batch(new T.BoxGeometry(),low?11:17,'水声响应 · 实时波纹',current);
  signal.visible=false;
  let sample=0,side=false,firstWasSide=false,level=0,stamp=0;
  const nearTone=new T.Color('#81e5d7'),farTone=new T.Color('#f3c77a');
  const listenLabel=side=>side?'听玉箸漈的细流':'听珠帘漈落潭';
  actions.push({id:'jiuli-listen',title:'临瀑声景听筒',area:'近潭观瀑台',position:[bx,1.65,bz+1.15],target:[bx,1.05,bz+.221],
    radius:1.66,hint:'过短栈桥向右，找栏边的铜色听筒。再按一次换听另一条瀑布。',
    label:()=>sample===2?'收起听筒':listenLabel(sample===1?!firstWasSide:focus()==='side'),
    activate(){
      sample=(sample+1)%3;if(!sample)return '收起听筒。';
      if(sample===1)firstWasSide=focus()==='side';
      side=sample===1?firstWasSide:!firstWasSide;chooseFall(side?'side':'main');stamp=side?3.35:4.15;
      current.color.copy(side?farTone:nearTone);
      return side?{message:'听玉箸漈细水敲岩的声音。看金色水纹一簇一簇起落。',audio:'brook'}:
        {message:'听珠帘漈的低沉水声，青色声纹随落潭水势起伏。',audio:'waterfall'};
    }});
  frames.push((dt,t)=>{
    stamp=Math.max(0,stamp-dt);
    level=T.MathUtils.damp(level,sample?1:0,5.1,dt);
    signal.visible=level>.025;
    dome.rotation.z=(side?-.13:.13)*level;
    if(!signal.visible)return;
    for(let i=0;i<signal.count;i++){
      const j=i/(signal.count-1)-.5, phase=i*.68+t*(side?7.3:5.1)+Math.sin(i*.3-t)*3;
      const p=level*(.042+((side?.07:.15)+(side?.16:.45)*clamp(stamp))*Math.pow(.5+.5*Math.sin(phase),side?3.4:1.45));
      put(signal,i,bx+j*(side?.66:.84),1.261+p*.5,bz+.227,.031,p,.035);
    }
    signal.instanceMatrix.needsUpdate=true;
  });

  const tx=13.46,tz=26.37,h=ground(tx,tz);
  const board=new T.Group();board.position.set(tx,h+1.21,tz);k.group.add(board);
  board.name='古道翻面指路牌';
  for(const s of [-1,1]){
    const u=s*.023;
    piece(T,board,new T.BoxGeometry(.84,.262,.033),stat(T,s>0?0x5c4832:0x355746),0,0,u);
    piece(T,board,new T.ConeGeometry(.15,.239,3),stat(T,s>0?0xefd58e:0xf0d4a0),s*.32,.008,u+s*.028).rotation.z=s*Math.PI*.5;
    piece(T,board,new T.BoxGeometry(.37,.042,.032),stat(T,0xe9c985),s*.04,0,u+s*.025);
  }
  k.add('grain',tx,h+.55,tz,.101,1.1,.10,'#786348');
  k.sign(tx,h+1.53,tz-.049,.841,.18,Math.PI,'古 道 路 标','#ffe8ac','#465d43');
  const stops=[[13.67,26.83],[13.62,28.59],[13.62,31.28],[13.62,35.14],[13.62,38.5],[11.52,40.44],[8.35,40.44],[4.32,40.44],[.32,40.44],[-1.95,39.12]];
  const led=batch(new T.CylinderGeometry(.077,.097,.171,7),stops.length,'石阶灯路 · 通往六角亭',new T.MeshBasicMaterial({color:'#ffde88'}));
  led.visible=false;
  let path=false;
  colliders.push(collider(tx,h,tz,.135,1.46,.22));
  actions.push({id:'jiuli-switch-path',title:'古道翻面路标',area:'霞客古道',position:[12.59,h+1.65,tz-.5],target:[tx,h+1.19,tz-.153],
    radius:1.42,hint:'沿右侧石阶往高处走，靠外缘有一面可翻转的小路标。',
    label:()=>path?'熄灭指路点':'翻牌亮起登亭路',
    activate(){path=!path;return path?'从这段石阶一直上，沿着金色路点左转，再找六角亭上路入口。':'登亭路点已关闭。';}});
  frames.push((dt,t)=>{
    board.rotation.y=T.MathUtils.damp(board.rotation.y,path?Math.PI:0,5,dt);
    led.visible=path;
    if(path){
      for(const [i,[a,b]] of stops.entries())put(led,i,a,ground(a,b)+.076,b,1,1+.28*Math.sin(t*4.6-.61*i),1);
      led.instanceMatrix.needsUpdate=true;
    }
  });
  return e;
}

export function weirInteractions(T,k,low,colliders,far){
  const e=rig(T,k,low),{actions,frames,batch,put}=e;
  // Small shore model, completely separate from the historic structures.
  const x=-14.2,z=6.43,w=3.35,d=1.42;
  colliders.push(collider(x,0,z,w,1.35,d));
  for(const s of [-1,1]){
    k.add('stone',x+s*1.36,.326,z,.339,.65,1.081,'#8e816b');
    k.add('grain',x+s*1.32,.587,z,.391,.126,1.197,'#5e4936');
  }
  k.add('grain',x,.69,z,w,.18,d,'#836147');
  k.box(x,.804,z,w-.165,.062,d-.14,'#566554');
  k.sign(x,.594,z+d/2+.011,2.31,.27,0,'试水模型 · 双槽分流','#fae2ad','#355548');
  for(const s of [-1,1]){
    k.add('stone',x+s*1.48,.981,z,.137,.39,1.26,'#aaa183');
    k.add('stone',x+s*.387,1.092,z-.193,.143,.57,.45,'#a29678');
    for(let j=0;j<5;j++)k.add('stone',x+s*.414,.887-j*.013,z-.024+j*.107,.157,.128-j*.012,.121,'#92866f');
  }
  for(const s of [-1,1])k.box(x+s*.137,.93,z+.279,.046,.09,.341,'#918574');
  const bronze=stat(T,0xaa723c),timber=stat(T,0x8e5732),flap=piece(T,k.group,new T.BoxGeometry(.624,.277,.076),timber,x,1.009,z-.249);
  const axis=piece(T,k.group,new T.CylinderGeometry(.033,.033,.893,7),bronze,x,1.302,z-.249);
  axis.rotation.z=Math.PI*.5;
  const handle=dial(T,k.group,x-.889,1.147,z+.474,0xb79a57,.83);
  const tray=piece(T,k.group,new T.BoxGeometry(1.967,.023,.278),new T.MeshBasicMaterial({color:'#429c92'}),x,1.042,z-.568);
  tray.name='岸边试水 · 上游储水';
  const lines=batch(new T.BoxGeometry(),low?20:32,'岸边试水 · 下游流速对照',new T.MeshBasicMaterial({color:'#a9e3da'}));
  const channels=batch(new T.BoxGeometry(),8,'双槽模型 · 退水面',new T.MeshBasicMaterial({color:'#4e9f96',transparent:true,opacity:.75,depthWrite:false}));
  // Both slots sit inside the model tray. The left has a longer fall
  // broken up by staggered treads; the right runs along the shorter guide.
  for(const s of [-1,1])for(let i=0;i<4;i++){
    const xx=x+s*(.19+.105*i),zz=z-.12+.187*i,ty=.968-(s<0?.038:.021)*i;
    k.add('stone',xx,ty-.088,zz,.294,.165,.191,s<0?'#938975':'#87887b');
  }
  channels.visible=lines.visible=false;
  let opened=false,amt=0;
  actions.push({id:'mulan-shore-flume',title:'岸边手轮试水台',area:'上游亲水步道',position:[x-.27,1.65,z+1.93],
    target:[x-.76,1.22,z+.79],radius:2.45,hint:'从陂头朝上游走，临水小亭前有一座双槽试水模型。',
    label:()=>opened?'落闸对比停水':'提起模型闸板',
    activate(){opened=!opened;return {message:opened?'看模型水流在闸口下分成两股：左槽逐级跌水，右槽沿浅槽散开。':'模型落闸。看闸前留住水，下面两槽慢慢退水。'};}});
  frames.push((dt,t)=>{
    amt=T.MathUtils.damp(amt,+opened,4.6,dt);
    handle.rotation.z=amt*9.15;flap.position.y=1.009+.281*amt;tray.position.y=1.042-.048*amt;
    channels.visible=lines.visible=amt>.027;
    if(!lines.visible)return;
    channels.material.opacity=.67*amt;
    for(const s of [-1,1])for(let i=0;i<4;i++){
      const xx=x+s*(.19+.105*i),zz=z-.12+.187*i,ty=.968-(s<0?.038:.021)*i;
      put(channels,(s<0?0:4)+i,xx,ty+.009,zz,.228,.012,.188,null,0,s*.34,0);
    }
    channels.instanceMatrix.needsUpdate=true;
    for(let i=0;i<lines.count;i++){
      const s=i%2?1:-1,f=(t*(s<0?1.52:1.12)+i*.622)%1;
      const start=.145+.385*f,scatter=.052*Math.sin(i*2.39+t*1.51),height=s<0?.149:.08;
      put(lines,i,x+s*start+scatter,.993-height*f,z-.241+.753*f,.024+.012*f,.013,.049+amt*(s<0?.096:.128),null,0,s*.404,0);
    }
    lines.instanceMatrix.needsUpdate=true;
  });

  // Historical timeline: the three plaques are in the same accessible hall,
  // not three manufactured archaeological rooms. The dam lights trace the
  // reported sequence, not a reconstruction of unsuccessful first sites.
  const yy=1.61,zz=31.488;
  const lampMat=new T.MeshBasicMaterial({color:'#ffe091'});
  const traces=batch(new T.BoxGeometry(),23,'三次筑陂 · 纪事对照',lampMat);
  traces.visible=false;
  const chronButton=dial(T,k.group,10,.82,31.392,0xbe9a5d,.67);
  chronButton.rotation.y=Math.PI;
  k.box(10,.817,31.559,.73,.248,.199,'#7b583d');
  const chron=[
   ['钱四娘','1064年前后，先在将军岩一带筑陂。峡窄流急，第一次堰陂未能经住山洪。','将军岩 · 上游山洪'],
   ['林从世','随后把陂址选在较下游的温泉口一带。海潮往上推，这次筑陂也未能留住堰身。','温泉口 · 下游海潮'],
   ['李宏与冯智日','第三次把陂址选在前两处之间。1083年建成，上留淡水，下挡咸潮。','陂头 · 蓄淡挡潮']
  ];
  chron.forEach(([title,detail,pin],i)=>{
   const x=15.4-i*5.4;
   k.sign(x,1.047,31.434,2.83,.248,Math.PI,pin,'#3d5f51','#ead5a6');
   actions.push({id:'mulan-chronology-'+i,title:'三次筑陂 · '+title,area:'木兰陂纪念馆',
    position:[x,1.65,30.16],target:[x,1.56,31.45],radius:1.86,
    hint:'走到纪事墙前，比较三处陂址的来水方向。',
    label:()=>'看'+title+'这次筑陂',activate(){chapter=i;return detail}});
  });
  let chapter=-1,hist=0,shown=-1;
  k.sign(10,.508,31.444,2.14,.239,Math.PI,'三次筑陂 · 依次看','#ffe2ab','#3d564a');
  actions.push({id:'mulan-chronology',title:'三次筑陂纪事墙',area:'木兰陂纪念馆',position:[10,1.65,29.41],
    target:[10,1.02,31.401],radius:2.57,hint:'绕过中间沙盘，到纪事墙依次阅读，也能直接选一段。',
    label:()=>chapter===2?'收起纪事光标':'下一段 · '+chron[chapter+1][0],
    activate(){chapter=chapter===2?-1:chapter+1;return chapter<0?'可从任一陂址再看。':chron[chapter][1];}});
  frames.push(dt=>{
    if(shown!==chapter){hist=0;shown=chapter;}
    hist=clamp(hist+.83*dt);
    chronButton.rotation.z=(Math.max(0,chapter)*.72+hist*.8)*2.12;
    traces.visible=chapter>=0;
    if(!traces.visible)return;
    for(let i=0;i<23;i++){
      const row=Math.min(2,Math.floor(i/8)),q=i-8*row,col=15.4-5.4*row;
      const up=row===chapter?clamp((hist-q*.077)*3.6):0;
      const dir=row===1?-1:1;
      put(traces,i,col+dir*(-1.42+q*.409),yy+up*.044,zz,.311*up,.069*up,.056*up);
    }
    traces.instanceMatrix.needsUpdate=true;
  });

  const bx=-7.8,bz=17.89,base=.275;
  k.add('grain',bx,base+.43,bz,.14,.86,.137,'#73593c');
  colliders.push(collider(bx,base,bz,.19,.95,.227));
  const fan=dial(T,k.group,bx,base+1.008,bz,0xb6924f,.78);
  fan.rotation.y=Math.PI;
  const viewMarkers=[];
  for(const [u,v,col] of [[-4,-4.85,'#85e8c5'],[13,-4.9,'#ffd58c']]){
    const pole=piece(T,k.group,new T.CylinderGeometry(.047,.051,1.4,8),new T.MeshBasicMaterial({color:col}),u,.38,v);
    const flag=piece(T,k.group,new T.ConeGeometry(.36,.79,3),new T.MeshBasicMaterial({color:col}),u,1.34,v);
    flag.rotation.z=-Math.PI*.5;viewMarkers.push(pole,flag);
    pole.visible=flag.visible=false;pole.name=flag.name='亭中远望 · 虚拟河向标';
  }
  k.sign(bx,base+.864,bz-.085,.578,.192,Math.PI,'亭 内 望 陂','#ffe4a3','#3d5649');
  let watch=false;
  actions.push({id:'mulan-pavilion-view',title:'临水小亭双向观景盘',area:'临水小亭',position:[-8.61,base+1.65,16.91],
    target:[bx,base+1.02,bz-.135],radius:1.51,hint:'从河边敞口进四柱小亭，靠园侧红柱处有一枚铜色观景盘。',
    label:()=>watch?'隐藏河向标':'拨动罗盘标出河向',
    activate(){watch=!watch;return watch?'转身看河：青标指上游的平水面，金标指下游的石阶。想看久一点，可以在亭里坐下。':'河向标已隐藏。';}});
  frames.push(dt=>{
    fan.rotation.z=T.MathUtils.damp(fan.rotation.z,watch?Math.PI*.48:0,5,dt);
    for(const g of viewMarkers)g.visible=watch;
  });
  return e;
}


// Baked-looking fixture plus a finite-range actual local fill, always on.
// Ceiling centers and small cutoffs keep nearby outdoor courts daylight-led.
export function roomFill(T,k,p,distance,day,dark,fixture){
  const light=new T.PointLight(0xffd9a1,day,distance,1.75);
  light.position.set(...p);light.name='展区常亮柔光';k.group.add(light);
  let glass=null;
  if(fixture){
    const material=new T.MeshStandardMaterial({color:'#d8ba83',emissive:'#ffbc71',emissiveIntensity:.42});
    glass=piece(T,k.group,new T.SphereGeometry(.125,8,6),material,...p);
    piece(T,k.group,new T.CylinderGeometry(.13,.135,.064,8),stat(T,0x806344),p[0],p[1]+.114,p[2]);
    glass.name='常亮暖色灯芯';
  }
  return t=>{light.intensity=day+dark*t;if(glass)glass.material.emissiveIntensity=.42+.54*t;};
}
