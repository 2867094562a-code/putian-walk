import {barrier} from './water-kit.js';

const clamp=x=>Math.max(0,Math.min(1,x));

// Seat Y is the surface, not camera height. Exits all stay on the same
// finished floor, beside (not through) the seating collision.
export function rest(k,colliders,seats,id,title,x,z,y,w,yaw=0) {
  const {add,box}=k,ex=Math.cos(yaw),ez=-Math.sin(yaw),nx=-Math.sin(yaw),nz=-Math.cos(yaw);
  const local=(u,v)=>[x+ex*u+nx*v,z+ez*u+nz*v];
  for(const s of [-1,1]){
    let [a,b]=local(s*(w/2-.26),0);
    add('stone',a,y+.173,b,.29,.348,.43,'#837568',yaw);
    add('stone',a,y+.04,b,.33,.079,.51,'#a69579',yaw);
  }
  for(const v of [-.164,0,.164]){
    const [a,b]=local(0,v);
    add('grain',a,y+.411,b,w,.106,.154,'#955f3d',yaw);
    for(const s of [-1,1]){
      const [m,n]=local(s*(w/2-.25),v);
      box(m,y+.465,n,.034,.011,.036,'#685c4b');
    }
  }
  const hw=Math.abs(ex)*(w/2)+Math.abs(nx)*.242,hd=Math.abs(ez)*(w/2)+Math.abs(nz)*.242;
  const ports=w>2.9?[-.82,.82]:[0];
  const bench={min:[x-hw,y,z-hd],max:[x+hw,y+.474,z+hd],seatIds:ports.map((_,i)=>id+'-'+i)};
  if(ports.length===1)bench.seatId=id+'-0';
  colliders.push(bench);
  for(const [i,d] of ports.entries()) {
    const [a,b]=local(d,0);
    seats.push({id:id+'-'+i,title:ports.length===1?title:title+' '+(i+1),position:[a,y+.465,b],yaw,
      entry:local(d,.78),exits:[local(d,.87),local(d+.27,.98),local(d-.27,.98)],radius:1.04});
  }
}

function addGalleryMap(T,k,x,y,z){
  if(typeof document==='undefined')return;
  const c=document.createElement('canvas');c.width=768;c.height=480;
  const p=c.getContext('2d');p.fillStyle='#efe5c8';p.fillRect(0,0,768,480);
  p.fillStyle='#294437';p.fillRect(14,14,740,66);
  p.font='700 36px KaiTi, sans-serif';p.fillStyle='#fff0c1';p.textBaseline='middle';p.fillText('从上湖到双瀑',35,49);
  // Teaching diagram is newly drawn, not a tracing of an existing map.
  p.strokeStyle='#c9bb93';p.lineWidth=2;
  for(let n=0;n<6;n++){
    p.beginPath();p.ellipse(348,272,193+n*31,116+n*15,-.15,0,Math.PI*2);p.stroke();
  }
  p.strokeStyle='#45847f';p.lineCap='round';p.lineJoin='round';
  function line(a,w,stroke){
    p.strokeStyle=stroke;p.lineWidth=w;p.beginPath();p.moveTo(...a[0]);for(const pt of a.slice(1))p.lineTo(...pt);p.stroke();
  }
  line([[229,153],[290,153],[354,192],[362,228],[386,249],[391,290],[482,320],[555,389]],14,'#5d9c97');
  line([[428,215],[426,255],[405,278],[391,290]],7,'#5c9993');
  p.fillStyle='#77aaa0';p.beginPath();p.ellipse(252,151,63,29,.19,0,Math.PI*2);p.fill();
  p.beginPath();p.ellipse(394,290,27,17,.47,0,Math.PI*2);p.fill();
  const labels=[[155,141,'上湖',212,141],[463,166,'谷口',378,218],[246,265,'珠帘漈',366,260],[484,239,'玉箸漈',431,250],[536,339,'落潭',476,312]];
  p.fillStyle='#264b45';p.font='700 25px KaiTi, sans-serif';
  for(const [x0,y0,t,X,Y] of labels){line([[x0+22,y0+15],[X,Y]],1,'#78917d');p.fillText(t,x0,y0);p.beginPath();p.arc(X,Y,4,0,Math.PI*2);p.fill();}
  p.fillStyle='#55634e';p.font='21px sans-serif';p.fillText('地形剖面 · 水路与高差',35,446);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const mesh=new T.Mesh(new T.PlaneGeometry(3.35,2.1),new T.MeshBasicMaterial({map}));
  mesh.position.set(x,y,z);mesh.rotation.y=Math.PI;mesh.name='双瀑资料亭 · 手绘行水示意';k.group.add(mesh);
}

function galleryRoof(T,k,low,x,z){
  const colors=['#59605c','#525951','#5e625d','#505957','#66665e'].map(v=>new T.Color(v));
  const ps=[],tints=[],idx=[];
  const n=low?112:184,m=low?9:13;
  const tip=(u,v)=>4.17-1.31*u+.24*u**6+.064*(2*v-1)**8;
  for(const dir of [-1,1])for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const s=ps.length/3;
    const tile=Math.floor(i/4),part=i%4,occ=((tile*3+j*7)%13+13)%13;
    const ink=colors[(tile+j*3)%colors.length].clone().multiplyScalar((part===0?.87:1.0)+.012*occ);
    for(const [r,t,d] of [[j/m,i/n,0],[j/m,(i+1)/n,1],[(j+1)/m,i/n,0],[(j+1)/m,(i+1)/n,1]]){
      const roll=[.008,.055,.070,.052][(part+d)%4],lap=r===j/m?.017:-.011;
      ps.push(x+dir*4.29*r,tip(r,t)+roll+lap,z+(t-.5)*7.91);
      tints.push(...ink.toArray());
    }
    if(dir<0)idx.push(s,s+2,s+1,s+1,s+2,s+3);
    else idx.push(s,s+1,s+2,s+1,s+3,s+2);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(ps,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  geo.setIndex(idx);geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide}));
  mesh.name='双瀑资料亭 · 压瓦与起翘檐口';mesh.castShadow=true;mesh.receiveShadow=true;k.group.add(mesh);
}

export function valleyStop(T,k,low,colliders,seats){
  const {box,beam,add,sign,pick}=k;
  const wood='#775641',dark='#504137',tiles=['#708077','#636f67','#65766a','#798779'];
  // This is a new shelter for the digital itinerary, not an identification
  // of one of the original pavilions at the bottom of the real gorge.
  const X=-3,Z=16.48;
  // Grout remains above the footing but 13 mm below the visible tile face.
  box(X,-.24125,Z,7.99,.4585,6.97,'#796e5b');
  const floor=new T.InstancedMesh(new T.BoxGeometry(.786,.158,.856),new T.MeshStandardMaterial({roughness:.88}),80);
  floor.name='双瀑资料亭 · 条石地面';floor.receiveShadow=true;k.group.add(floor);
  for(let row=0;row<8;row++)for(let col=0;col<10;col++){
    const id=row*10+col,px=X+(.8*col-3.6),pz=Z+.87*(row-3.5);
    floor.setMatrixAt(id,new T.Matrix4().makeTranslation(px,-.078,pz));
    floor.setColorAt(id,new T.Color(pick(tiles)).lerp(new T.Color('#898675'),.31));
  }
  for(const x of [-6.71,.71])for(const z of [13.66,19.36]){
    colliders.push(barrier(x-.18,x+.18,z-.18,z+.18));
    add('stone',x,.138,z,.37,.276,.37,'#928887');
    add('grain',x,1.66,z,.196,3.095,.199,wood);
    box(x,2.93,z,.35,.208,.31,'#827057');
  }
  for(const x of [-6.91,.91])
    colliders.push(barrier(x-.065,x+.065,13.07,19.56));
  colliders.push(barrier(-7.04,1.04,19.6,20.13));
  box(X,.24,19.69,7.98,.49,.333,'#796d5d');
  box(X,1.63,19.64,7.98,2.37,.15,'#bbb69b');
  beam([-6.72,2.86,19.557],[.72,2.86,19.557],.12,'#665043',.15);
  for(let i=0;i<18;i++){
    const x=-6.66+i*.43, cap=3.85-.24*Math.abs(x-X);
    if(cap>2.91)beam([x,2.866,19.568],[x,cap,19.568],.071,'#7f705c',.06);
  }
  for(let i=0;i<5;i++){
    const z=13.22+i*1.51;
    for(const x of [-6.85,.85])box(x,.62,z,.082,1.25,.126,wood);
    for(const x of [-6.88,.88])for(const h of [.31,.96])box(x,h,z,.122,.098,1.49,dark);
  }
  galleryRoof(T,k,low,X,Z);
  const roof=low?14:22;
  for(const q of [-1,1]){
    const x=X+q*2.08;
    box(x,3.369,Z,4.52,.052,7.84,'#5a5243',0,0,-q*.28);
    beam([X+q*4.23,2.86,Z-3.94],[X+q*4.23,2.86,Z+3.94],.187,wood);
    for(let i=0;i<=roof;i++){
      const z=Z-3.849+i*7.7/roof;
      beam([X,4.081,z],[X+q*4.253,2.919,z],.086,pick(tiles),.093);
    }
    beam([X,4.128,Z-3.94],[X+q*4.26,2.982,Z-3.94],.124,'#938363',.113);
    beam([X,3.96,Z+3.81],[X+q*4.19,2.842,Z+3.81],.273,wood,.13);
  }
  box(X,4.128,Z,.141,.174,7.95,'#4d5148');
  // The lintel returns to both front posts; the hanging board is below
  // the timber but above the highest walking eye and its jump arc.
  box(X,3.09,13.55,7.62,.19,.195,wood);
  const panelX=X+.69; // Centre over the open aisle beside the rubbing display.
  for(const side of [-1,1]){
    const x=panelX+side*1.04;
    box(x,3.053,13.242,.106,.114,.74,wood);
    box(x,2.98,12.948,.102,.24,.117,'#956439');
  }
  box(panelX,2.72,12.96,2.94,.536,.152,dark);
  sign(panelX,2.72,12.87,2.79,.457,Math.PI,'双 瀑 资 料 亭','#faedc8','#314a42');
  box(-4.83,1.667,19.51,3.54,2.26,.084,dark);
  addGalleryMap(T,k,-4.83,1.67,19.458);
  // Hold the real archive at its separate side bay; trim and captions stay
  // on the rear wall instead of gaining another freestanding obstacle.
  for(const [x,z] of [[-6.61,13.72],[.61,13.72],[-6.61,19.32],[.61,19.32]]){
    beam([x,2.48,z],[x+(x<X?.37:-.37),2.94,z],.084,'#6b5644');
  }
  box(-.91,2.327,19.538,1.93,.27,.059,'#635241');
  sign(-.91,2.33,19.494,1.87,.224,Math.PI,'九鲤湖影像档案','#e4d8b8','#554b3b');
  // Main gallery wall holds the terrain relief and archive plaque away
  // from the entrance. Leave a 2.5 m clear central aisle.
  rest(k,colliders,seats,'jiuli-shelter','资料亭长凳',-.59,16.76,0,1.86,Math.PI*.5);
  // One warm bulb and a narrow radius; no fake shafts passing through roofs.
  const glass=new T.MeshStandardMaterial({color:'#e2c185',emissive:'#ffc17f',emissiveIntensity:.13});
  const lens=new T.CylinderGeometry(.108,.117,.218,low?8:12);
  for(const [x,z] of [[-4.75,17.62],[-1.21,17.62]]){
    const bulb=new T.Mesh(lens,glass);bulb.position.set(x,2.72,z);k.group.add(bulb);
    add('pole',x,2.98,z,.027,.41,.027,dark);
    for(const d of [-1,1])add('disc',x,2.72+d*.12,z,.31,.062,.31,dark);
    for(let i=0;i<6;i++){
      const a=i*1.047;
      add('pole',x+.147*Math.sin(a),2.723,z+.147*Math.cos(a),.014,.211,.014,dark);
    }
  }
  const ceilingLight=new T.PointLight(0xffdb9f,.68,5.95,2);
  ceilingLight.position.set(-3,2.42,16.88);k.group.add(ceilingLight);
  return {story:{position:[-4.34,1.65,17.92],title:'双瀑资料亭',text:'从主栈道转进亭子，先看九鲤湖的 1941 年档案照片，再到行水图前顺着蓝光找上湖、双瀑和白龙潭。'},
    setNight(t){glass.emissiveIntensity=.42+.61*t;ceilingLight.intensity=.68+.63*t;}};

}

export function observatory(T,k,colliders){
  const x=-1.38,z=-1.24,{add,box,beam}=k;
  colliders.push(barrier(x-.26,x+.26,z-.21,z+.21));
  add('stone',x,.114,z,.52,.229,.43,'#807f73');
  add('pole',x,.568,z,.064,.911,.064,'#5d5a45');
  const optic=new T.Group();optic.position.set(x,1.047,z);k.group.add(optic);
  const metal=new T.MeshStandardMaterial({color:'#526c62',metalness:.61,roughness:.43}),
    lens=new T.MeshStandardMaterial({color:'#4e7581',metalness:.49,roughness:.22,emissive:'#245669',emissiveIntensity:.16}),
    rim=new T.MeshStandardMaterial({color:'#ac8350',roughness:.43,metalness:.48});
  const rubber=new T.MeshStandardMaterial({color:'#343f37',roughness:.78});
  for(const [width,length,along,mat] of [[.107,.561,0,metal],[.133,.096,-.25,rim],[.087,.049,.294,rim],[.108,.019,-.307,lens],
    [.096,.029,.33,rubber],[.121,.036,.083,rim],[.126,.044,.105,rubber],[.093,.026,.356,rubber]]){
    const piece=new T.Mesh(new T.CylinderGeometry(width,width,length,18),mat);
    piece.rotation.x=Math.PI*.5;piece.position.z=along;optic.add(piece);
  }
  for(const [x0,z0] of [[x-.174,z+.105],[x+.174,z+.105]])
    beam([x0,.24,z0],[x,1.023,z],.053,'#554d40');
  const dirtLabel=new T.MeshStandardMaterial({color:'#a8a883',metalness:.41,roughness:.33});
  const flag=new T.Mesh(new T.BoxGeometry(.196,.081,.099),dirtLabel);flag.position.set(0,.086,.093);optic.add(flag);
  // The brass bead indicates which falls the optics are pointed toward.
  const teal=new T.Color('#83dcbd'),gold=new T.Color('#e6be72');
  const beadMat=new T.MeshBasicMaterial({color:teal});
  const bead=new T.Mesh(new T.SphereGeometry(.036,7,5),beadMat);
  bead.position.set(0,.134,-.162);optic.add(bead);
  let side=false,t=0;
  const focus=()=>side?'side':'main',aim=key=>{side=key==='side';};
  return {focus,aim,action:{position:[x+.18,1.65,z+1.04],target:[x,1.16,z+.31],radius:1.7,title:'双瀑观测镜',hint:'在栏边打开观测镜，可转动、放大看珠帘漈和玉箸漈。',
      label:()=> '使用观测镜',
      activate(){return {waterScope:{eye:[x,1.19,z-.37],focus,aim}};}},
    update(dt){t=T.MathUtils.damp(t,side?1:0,5.5,dt);
      optic.rotation.y=T.MathUtils.lerp(.105,-.338,t);optic.rotation.x=T.MathUtils.lerp(.455,.581,t);
      beadMat.color.copy(teal).lerp(gold,t);
    }};
}

export function tideStop(T,k,colliders,seats,offset){
  const {group,add,box,sign}=k,x=23.8,z=6.00;
  rest(k,colliders,seats,'mulan-outwash','退水侧观景长凳',26.64,8.52,0,2.09,0);
  // A standalone reference staff sits by the outer strip, visibly separate
  // from the real hydraulic structure. Relative levels have no numeric claim.
  const staffWood='#775840';
  add('stone',x,.123,z,.62,.245,.48,'#897f6c');
  colliders.push(barrier(x-.31,x+.31,z-.28,z+.26));
  for(const s of [-1,1])add('grain',x+s*.23,.80,z,.076,1.31,.101,staffWood);
  add('stone',x,.803,z,.427,1.22,.07,'#b8ab87');
  for(const [side,tone,form] of [[-1,'#416e61','disc'],[1,'#8b6336','stone']]){
   const u=x+side*.103;
   for(let i=0;i<11;i++)add(form,u,.35+i*.084,z+.045,side<0?.023:i%3===0?.109:.070,.013,.014,tone);
  }
  sign(x,1.458,z+.087,.596,.219,0,'河面水位','#fbf0d1','#456155');
  sign(x-.105,1.291,z+.058,.181,.094,0,'上游','#fbf0d1','#416e61');
  sign(x+.105,1.291,z+.058,.181,.094,0,'下游','#fbf0d1','#89633a');
  const markers=[];
  for(const [xx,y,zz,c] of [[-6.48,-.64,2.5,0xa0e4b7],[11.3,-2.16,1.8,0xebca8a]]){
    const floor=new T.Mesh(new T.PlaneGeometry(22,.085),new T.MeshBasicMaterial({color:c,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));
    floor.rotation.x=-Math.PI*.5;floor.rotation.z=Math.PI*.5;floor.position.set(xx,y+.041,zz-8.5);floor.visible=false;group.add(floor);markers.push(floor);
  }
  const pins=['#569483','#c18a42'].map((color,i)=>{
   const g=i===0?new T.SphereGeometry(.043,10,8):new T.BoxGeometry(.121,.036,.065);
   const o=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.63}));
   o.name=i===0?'上游刻度标针':'下游刻度标针';
   o.position.set(x+(i===0?-.105:.105),.632,z+.086);
   group.add(o);return o;
  });
  const heights=markers.map(m=>m.position.y);
  let stage,active=false,a=0;
  return {bindStage(value){stage=value;},story:{position:[22.85,1.65,7.45],title:'退水侧观察点',text:'沿堰看水从条石阶落下，再向远处找两块方形护坦。在标尺旁调一下两侧河面，看看哪一级石阶先被水盖住。'},
    action:{id:'mulan-staff',position:[x-.27,1.65,z+.88],target:[x,1.18,z+.31],radius:1.82,title:'上下游水位标尺',hint:'沿亲水步道往下游走，找靠近栏杆的短标尺。',
      label:()=>stage?'调节河面水位':active?'收起水位线':'对比两侧水位',
      activate(){
        if(stage)return {riverStage:true};
        active=!active;return active?'绿色看堰前，金色看堰后。':'已收起两侧对照线。';
      }},
    update(dt){
      const on=stage?stage.snapshot().showLines:active;
      a=T.MathUtils.damp(a,on?1:0,4.9,dt);
      pins[0].position.y=.632+(offset?.x??0)*.61;
      pins[1].position.y=.632+(offset?.y??0)*.61;
      for(const [i,m] of markers.entries()){
        m.position.y=heights[i]+(i===0?offset?.x??0:offset?.y??0);
        m.visible=a>.008;m.material.opacity=.88*clamp(a);
      }
    }};

}
