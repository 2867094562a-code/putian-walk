import {guanghuaRakeLight} from './guanghuaRakeLight.js';
// Public digital galleries, not a reconstruction of currently open temple rooms.
// No copied textures, religious rites, fighting instruction or undisclosed buildings.
const wood=0x613f29,dark=0x3e2e25;
const ash=0xaaa19b,nickel=0xc5c6b7,gold=0xa97740;

function wallX(K,x,y,lo,hi,h,color,d=.48){
 if(hi-lo<.005)return;
 const z=(lo+hi)*.5,L=hi-lo;
 K.ashlar(x,y+h*.5,z,d,h,L,color);K.block(x,z,d+.019,L,y-.09,y+h);
 K.ashlar(x,y+.266,z,d+.22,.532,L+.018,0x9c9b8e);
}

function wallZ(K,x0,x1,y,z,h,c,hasWindow=false){
 const w=x1-x0,x=(x0+x1)*.5;
 K.block(x,z,w,.435,y-.09,y+h);
 if(!hasWindow){K.ashlar(x,y+h*.5,z,w,h,.409,c);return;}
 const dw=w*.182,dh=1.537,yy=y+2.142,sw=w-dw;
 K.ashlar(x,y+(yy-y-dh*.5)*.5,z,w,yy-y-dh*.5,.41,c);
 K.ashlar(x,(yy+dh*.5+y+h)*.5,z,w,y+h-yy-dh*.5,.41,c);
 for(const d of [-1,1]){
  K.ashlar(x+d*(sw*.5+dw*.25),yy,z,dw*.5,dh,.42,c);
  K.timber(x+d*(sw*.5-.027),yy,z,.091,dh+.212,.354,wood);
 }
 K.box(x,yy,z,sw,dh,.027,0x686b55);
 const laths=Math.max(5,Math.min(20,Math.floor(sw/.56)));
 for(let i=0;i<laths;i++)K.timber(x+sw*((i+.5)/laths-.5),yy,z,.041,dh,.107,dark);
 for(const d of [-1,1])K.ashlar(x,yy+d*dh*.486,z,sw+.197,.11,.535,nickel);
}

function sidelantern(T,K,x,y,z,c,mountain){
 const {cyl,beam,timber,group}=K;
 const frameMat=new T.MeshBasicMaterial({color:c});
 const fixture=new T.Mesh(new T.CylinderGeometry(.259,.249,.434,K.low?8:12),frameMat);
 fixture.position.set(x,y,z);group.add(fixture);
 beam([x,y+.226,z],[x,y+.825,z],.024,dark);
 for(const d of [-1,1])cyl(x,y+d*.223,z,.287,.039,0x8e7040,.287,12);
 for(let j=0;j<10;j++){
  const a=j*Math.PI/5;
  beam([x+.251*Math.sin(a),y-.224,z+.251*Math.cos(a)],[x+.26*Math.sin(a),y+.219,z+.26*Math.cos(a)],.015,0x644625,true);
 }
 const d=new T.PointLight(mountain?0xffc48d:0xf0bc8d,2.2,5.9,2);
 d.position.set(x,y-.07,z);
 group.add(d);const day=new T.Color(c),night=new T.Color(mountain?0xffcc80:0xffe6af);
 return t=>{frameMat.color.copy(day).lerp(night,t);d.intensity=(mountain?6.6:4.7)+t*(mountain?13:9);};
}
function threeSign(T,K,lines,pos,yaw,w=.98,h=.58,floor=false){
 const {group}=K;
 const facade=new T.Group();facade.position.fromArray(pos);facade.rotation.y=yaw;group.add(facade);
 const frame=new T.Mesh(new T.BoxGeometry(w+.115,h+.106,.09),new T.MeshStandardMaterial({color:0x5d4930,roughness:.72}));
 facade.add(frame);
 if(floor)for(const d of [-1,1]){
  const m=new T.Mesh(new T.BoxGeometry(.091,1.18,.091),frame.material);
  m.position.set(d*w*.341,-.708,0);facade.add(m);
 }
 if(typeof document==='undefined')return;
 const canvas=document.createElement('canvas');
 canvas.width=768;canvas.height=320;const ctx=canvas.getContext('2d');
 ctx.fillStyle='#ded3b6';ctx.fillRect(0,0,768,320);ctx.strokeStyle='#756a4d';ctx.lineWidth=7;ctx.strokeRect(17,17,734,286);
 ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#322e24';ctx.font='bold 80px serif';ctx.fillText(lines[0],384,lines.length>1?109:159,701);
 ctx.fillStyle='#5e4930';ctx.font='43px sans-serif';ctx.fillText(lines[1]??'',384,214,674);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const face=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture}));
 face.position.z=.051;facade.add(face);
}

export function placeSeat(K,seats,{id,title,x,z,y,yaw=0,w=1.3,back=true,lift=.49,c=0x7d563d,radius=1.67}){
 const sx=Math.sin(yaw),cx=Math.cos(yaw);
 const at=(u,v)=>[x+cx*u+sx*v,z-sx*u+cx*v]; // local +z points behind the viewer
 function plank(u,v,h,a,b,d,hex){
  const [X,Z]=at(u,v);K.timber(X,y+h,Z,a,b,d,hex,yaw);
 }
 for(const s of [-1,1]){
  for(const z1 of [-.192,.191])plank(s*(w*.5-.141),z1,lift*.464,.106,lift*.928,.104,c);
  plank(s*(w*.5-.141),0,lift*.326,.093,.069,.551,dark);
 }
 for(let i=0;i<4;i++)plank(0,(i-1.5)*.135,lift-.038,w,.083,.124,c);
 if(back){
  for(const t of [-1,1])plank((w*.5-.141)*t,.282,lift+.206,.102,.429,.1,c);
  for(const dx of [.126,.282])plank(0,.281,lift+dx,w,.097,.083,c);
 }
 const bx=Math.abs(cx)*(w+.028)+Math.abs(sx)*.612,bz=Math.abs(sx)*(w+.028)+Math.abs(cx)*.612;
 K.block(x,z,bx,bz,y,y+(back?lift+.422:lift));
 K.colliders[K.colliders.length-1].seatId=id;
 K.shade(x+.095,y,z+.127,bx*.72,bz*.83,.24);
 seats.push({id,title,position:[x,y+lift,z],yaw,entry:at(0,-.731),exits:[at(0,-.863),at(w*.5+.421,-.02),at(-w*.5-.421,-.02)],radius});
}

// Room module uses two swept-open front doorways; bounded access courts close the world edge.
function galleryShell(T,K,spec){
 const {Y,mountain,L,R,lo,hi,sign}=spec;
 const X=(L+R)*.5,Z=(lo+hi)*.5,w=R-L,d=hi-lo;
 const front=sign>0?L:R,back=sign>0?R:L,roots=mountain?0x9b9e91:0xa59c88;
 const color=mountain?0xc1baab:0xb99179;
 const stoneRoof=mountain?0x48534d:0x836347,trim=mountain?0x694b35:0x634a41;
 const h=mountain?4.31:3.74;
 const doors=spec.doors;
 K.pavement(X,Y+.027,Z,w-.118,d-.131,mountain?19:11,mountain?13:8,
  mountain?[0x9b8064,0xa78a6b,0x97795c,0xa18367,0x9e8367]:[roots,0xaba8a1,0xa7a291,0x9e9d8f]);
 // Recess each gallery foundation below its own visible terrace surface.
 K.box(X,Y-(mountain?.419:.432),Z,w+.92,mountain?.762:.78,d+.68,0x848479);
 wallX(K,back,Y,lo,hi,h,color);
 for(const z of [lo,hi]){
  if(mountain)wallZ(K,L,R,Y,z,h,color,true);
  else{
   for(let j=0;j<4;j++)wallZ(K,L+j*w*.25,L+(j+1)*w*.25,Y,z,h,j%2?0xb49581:color,j===1||j===2);
   for(let i=0;i<5;i++){
    const x=L+i*w*.25;
    K.ashlar(x,Y+h*.5,z,.174,h,.478,0xa1907c);
    K.ashlar(x,Y+.299,z,.254,.595,.518,0x8c867a);
   }
  }
 }
 let last=lo;
 for(const z of doors){
  wallX(K,front,Y,last,z-1.34,h,color,.63);
  K.ashlar(front,Y+3.03,z,.721,h-2.85,2.676,trim); // decorative lintel above head level
  K.ashlar(front,Y+2.736,z,.815,.19,2.81,0xa39a86);
  for(const m of [-1,1]){
   const dz=z+m*1.387;
   K.timber(front,Y+1.479,dz,.635,2.953,.098,trim);
   K.timber(front+.702*sign,Y+1.294,dz,.986,2.582,.124,mountain?0x67513a:0x785443);
   K.block(front+.702*sign,dz,1.012,.133,Y-.02,Y+2.591);
   K.ashlar(front+.07*sign,Y+.142,dz,.657,.279,.24,nickel);
  }
  K.ashlar(front,Y+.019,z,1.02,.049,2.61,0xbab9a6);
  last=z+1.34;
 }
 wallX(K,front,Y,last,hi,h,color,.63);
 if(mountain){
  // Exposed triangular roof trusses, not the low timber ceiling of the stone workshop.
  const wR=w+2.03,dR=d+2.29,hR=2.283;
  for(let i=0;i<8;i++){
   const x=L+.59+i*(w-1.18)/7;
   const tr=(side,t)=>[x*(1-.05*t)+X*.05*t,Y+h+.068+hR*t**1.8,Z+side*dR*.5*(1-t)];
   for(const side of [-1,1]){
    for(let j=0;j<4;j++)K.beam(tr(side,j/4),tr(side,(j+1)/4),.072,wood,true);
    K.beam([x,Y+h+.137,Z],tr(side,.672),.063,wood,true);
    K.timber(x,Y+h-.307,Z+side*d*.466,.167,.388,.446,0x765844);
   }
   K.beam([x,Y+h+.061,Z-d*.421],[x,Y+h+.061,Z+d*.421],.105,dark,true);
   K.beam([x,Y+h+.031,Z],tr(1,1),.072,wood,true);
   if(i%2===0)K.timber(x,Y+h+.761,Z,.162,.109,.471,0x7d653e);
  }
  for(const z of [lo,hi])K.timber(X,Y+h-.122,z,w+.461,.383,.61,dark);
  K.roof(X,Y+h+.1,Z,wR,dR,hR,stoneRoof,trim,0xb3a38b,true);
 }else{
  // Each ceiling joist runs across both roof slopes; instantiate only once.
  for(let i=0;i<8;i++){
   const x=L+.455+i*(w-.91)/7;
   K.timber(x,Y+h-.13,Z,.078,.152,d+.204,dark);
   for(const z of [lo+.73,hi-.73])K.ashlar(x,Y+h+.08,z,.101,.21,.096,gold);
  }
  for(const s of [-1,1])for(const z of doors)K.timber(front+s*.451,Y+h-.21,z,.099,.232,3.535,wood);
  for(let i=0;i<5;i++)K.timber(X,Y+h-.385,lo+.674+i*(d-1.348)/4,w-.1,.214,.146,trim);
  K.roof(X,Y+h+.1,Z,w+2.03,d+2.29,1.689,stoneRoof,trim,0xb3a38b);
 }
 threeSign(T,K,mountain?['武术文化展示区','Martial Arts Culture Gallery']:['石构剖示展室','工艺展室'],[front-sign*.412,Y+3.067,Z],-sign*Math.PI/2,mountain?2.95:2.61,.714);
 const setNight=sidelantern(T,K,X,Y+h-.89,Z+1.171,mountain?0xeed6aa:0xe9dbc0,mountain);
 return {X,Z,front,back,Y,w,d,setNight};
}
function materialBoard(T,K,x,y,z,width,height,relief){
 const group=new T.Group();group.position.set(x,y,z);group.rotation.y=Math.PI/2;K.group.add(group);
 const stoneMat=new T.MeshStandardMaterial({color:0x9b9790,roughness:.82});
 const rock=new T.Mesh(new T.BoxGeometry(width,height,.19),stoneMat);
 rock.position.z=-.143;group.add(rock);
 const inside=new T.Mesh(new T.BoxGeometry(width*.825,height*.828,.076),new T.MeshStandardMaterial({color:0x777b73,roughness:.86}));
 inside.position.z=-.054;group.add(inside);
 const pos=[],ix=[];
 const n=K.low?8:12,m=5;
 for(let j=0;j<=n;j++){
  const t=j/n,r=.032+.97*(Math.sin(t*Math.PI)**.64);
  for(let i=0;i<=m;i++){
   const h=i/m*2-1;
   pos.push(h*r,t,r*(1-Math.abs(h)**1.11)*.178);
   if(i<m&&j<n){
    const a=j*(m+1)+i;ix.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1);
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();
 const petals=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0xd9d3be,roughness:.71,side:T.DoubleSide}),relief?32:12);
 const e=new T.Object3D();
 for(let i=0;i<petals.count;i++){
  const f=i%8,t=f*Math.PI/4,ring=(i>>3);
  const a=t+ring*.14;
  const r=relief?[.26,.66,.97,1.29][ring]:[.43,.67][ring];
  const d=relief?[.507,.41,.275,.165][ring]:[.259,.172][ring];
  e.position.set(r*Math.sin(a),r*Math.cos(a),.001);
  e.rotation.set(0,0,-a);e.scale.set(d*.33,d,.711);e.updateMatrix();petals.setMatrixAt(i,e.matrix);
 }
 group.add(petals);
 for(const size of [1.737,1.585]){
  const disk=new T.Mesh(new T.TorusGeometry(size,.019,6,36),stoneMat);
  disk.scale.set(1,.86,.81);disk.position.z=.006;group.add(disk);
 }
 return group;
}

function assembleStone(T,K,room,actions,hotspots){
 const {Y}=room, z=-4.06,x=-38.537,boardY=Y+1.905;
 K.ashlar(x+.465,Y+.288,z,1.38,.575,4.76,0x95948c);
 K.ashlar(x+.478,Y+.586,z,1.451,.131,4.818,0xb6b0a5);
 K.block(x+.414,z,1.499,4.827,Y-.02,Y+3.186);
 const boardVolume=K.colliders.at(-1);
 materialBoard(T,K,x,boardY,z,4.57,3.682,true).scale.setScalar(.69);
 const grazer=guanghuaRakeLight(T,K,[x,boardY,z]);
 // Extend the plinth under the first physical sample, without moving any
 // artwork, label or interaction. The blocking volume follows its slab.
 const samplePlinthZ=-7.072;
 K.block(-35.55,samplePlinthZ,1.75,2.83,Y-.05,Y+.761);
 K.ashlar(-35.55,Y+.327,samplePlinthZ,1.636,.642,2.663,0xaba9a4);
 K.ashlar(-35.55,Y+.656,samplePlinthZ,1.741,.121,2.821,nickel);
 for(const [Z,x,f,c] of [[-8.026,-35.4,.36,0x81786b],[-7.231,-35.68,.37,0x999791],[-6.412,-35.51,.467,0xa9a498]]){
  K.stone(x,Y+.902,Z,f,.343,.383,c,.61*(Z+8));
  K.box(x,Y+.72,Z,.821,.037,.692,0x4b4336);
 }
 K.ashlar(-35.72,Y+.595,-1.25,1.619,1.19,2.577,0x5c5145);
 K.ashlar(-35.72,Y+1.184,-1.25,1.71,.12,2.64,0x958779);
 K.block(-35.72,-1.25,1.75,2.67,Y,Y+1.51);
 threeSign(T,K,['石檐分件','檐口 · 逐层出挑'],[-35.716,Y+1.138,-1.25+1.365],0,1.334,.333);
 const plate=new T.Group();plate.position.set(-35.7,Y+1.241,-1.18);K.group.add(plate);
 const mat=new T.MeshStandardMaterial({color:0xb8b0a5,roughness:.89});
 for(const [xx,y,zz,w,h,d] of [[0,.096,0,1.23,.192,1.68],[0,.308,-.161,1.083,.233,1.36],[.04,.544,-.324,.92,.238,1.106],[.07,.766,-.459,.74,.205,.824]]){
  const u=new T.Mesh(new T.BoxGeometry(w,h,d),mat);
  u.position.set(xx,y,zz);plate.add(u);
 }
 for(let i=-1;i<=1;i++){
  const o=new T.Mesh(new T.BoxGeometry(.185,.16,1.03),mat);
  o.position.set(i*.264,.142,.57);plate.add(o);
 }
 // Small stone sample matching frames and neutral plate lights, not image planes.
 for(const [Z,heading,caption] of [[-8.026,'粗凿','观察不规则崩边'],[-7.231,'修平','看刀痕如何变细'],[-6.412,'留纹','比较凸凹与明暗']]){
  K.timber(-35.92,Y+1.328,Z,.241,.234,.421,0x625747);
  threeSign(T,K,[heading,caption],[-35.759,Y+1.354,Z],Math.PI/2,.397,.212);
 }
 for(const v of [-1,1]){
  K.ashlar(x+.179,Y+1.065,z+v*2.821,.688,1.899,.436,0x8e8477);
  K.ashlar(x+.187,Y+.06,z+v*2.821,.779,.12,.514,0x938d80);
  K.block(x+.187,z+v*2.821,.801,.519,Y-.025,Y+2.027);
  for(const height of [.367,.814,1.259,1.687])K.ashlar(x+.187,Y+height,z+v*2.821,.796,.054,.514,0xa49981);
  for(let i=0;i<4;i++)K.stone(x+.434,Y+.277+i*.439,z+v*2.821,.156,.121,.133,0xb4ad9c,i*.32);
 }
 let rakeMode=0,turned=false,ang=0;
 actions.push({title:'斜光看石刻',position:[-34.36,Y+1.65,-4.06],radius:2.17,target:[x,boardY,z],sightSelf:boardVolume,hint:'进石构展室，站到石花板前，比一比两侧打光时的阴影。',label:()=>['从右侧打光','从左侧打光','恢复展室灯'][rakeMode],
  activate(){rakeMode=(rakeMode+1)%3;return ['恢复展室照明，可以接着看石料与檐口样件。','右侧斜光掠过石花板，留意花瓣凸起的边。','左侧斜光换了方向，比较另一边的轮廓。'][rakeMode];}});
 actions.push({title:'看石檐叠压',position:[-34.33,Y+1.65,-1.91],radius:1.55,hint:'在室内另一展示台观察阶梯状石檐样件。',label:()=>turned?'转回迎檐面':'转看石檐底',
  activate(){turned=!turned;return turned?'转看底部石条如何叠挑。':'已回到迎檐面。';}});
 hotspots.push({position:[-33.63,Y+1.65,-4.12],title:'石构剖示展室',text:'从塔檐分件上看出挑的层次，也可以拨转侧光，比较石刻深浅。'});
 const update=(dt,time,p)=>{
  const near=p&&Math.hypot(p.x+34.36,p.z+4.06)<5.12;
  if(p&&!near)rakeMode=0;
  grazer.set(dt,near?rakeMode:0);
  ang=T.MathUtils.damp(ang,turned?2.16:0,4.28,dt);
  plate.rotation.y=ang;
 };
 update(0);
 return update;
}

function demonstration(T,K,room,actions,hotspots){
 const {Y}=room,x=36.55,z=-9.28,{low,group}=K;
 K.timber(x,Y+.226,z,4.53,.454,7.298,0x694430);
 K.box(x,Y+.295,z,4.568,.19,7.306,0x864d36);
 for(let i=0;i<17;i++)K.timber(36.53,Y+.458,z+(i-8)*.407,4.59,.04,.392,i%2?0xa4764f:0x936948);
 K.box(34.216,Y+.29,z,.101,.582,7.312,0x3e3022);
 K.block(x,z,4.651,7.322,Y-.015,Y+1.09);
 for(const s of [-1,1]){
  K.timber(34.201,Y+.533,z+s*3.53,.173,1.071,.177,wood);
  K.timber(38.42,Y+1.801,z+s*3.234,.346,3.601,.351,dark);
  K.ashlar(38.42,Y+.555,z+s*3.234,.524,.381,.534,ash);
 }
 K.timber(38.41,Y+3.586,z,.401,.284,6.984,dark);
 for(let i=0;i<20;i++)K.timber(38.632,Y+2.058,z+(i-9.5)*.303,.139,3.012,.186,i%3?0x75624b:0x65533c);
 // Narrow scrolls reveal the rehearsal room as a cultural display, not a temple altar.
 for(const [sgn,line,c,subtitle] of [[-1,'礼来',0x6a483d,'数息准备'],[1,'礼毕',0x394e4a,'从容收势']]){
  const it=z+sgn*2.281;
  K.timber(38.397,Y+2.404,it,.12,1.637,.853,c);
  K.timber(38.29,Y+3.263,it,.121,.073,1.039,0xb69b6b);
  K.timber(38.29,Y+1.547,it,.122,.069,.986,0xb29b6b);
  threeSign(T,K,[line,subtitle],[38.274,Y+2.446,it],-Math.PI/2,.819,.591);
 }
 // Discrete central carpet and cross-grain stage border under the performer.
 K.box(36.467,Y+.489,z,2.822,.012,3.719,0x7d5140);
 for(const s of [-1,1]){
  K.box(36.467,Y+.498,z+s*1.786,2.822,.007,.031,0xbd9b72);
  K.box(36.467+s*1.348,Y+.498,z,.032,.006,3.597,0xbd9b72);
 }
 const Tstage=new T.PointLight(0xffc991,16.3,7.2,2);
 Tstage.position.set(34.92,Y+3.591,z-.55);group.add(Tstage);
 threeSign(T,K,['礼 · 定 · 收','起势 · 开合 · 收势'],[38.35,Y+3.108,z],-Math.PI/2,2.18,.674);
 // Hand-authored low key pose; arms slowly open and close with empty hands.
 const g=new T.Group();g.name='舞台 / 非接触礼式演示';g.position.set(x,Y+.492,z);
 g.rotation.y=-Math.PI/2;group.add(g);
 const cloth=new T.MeshStandardMaterial({color:0x77716b,roughness:.98});
 const seam=new T.MeshStandardMaterial({color:0xa7845e,roughness:.9});
 const darkcloth=new T.MeshStandardMaterial({color:0x484745,roughness:.96});
 const skin=new T.MeshStandardMaterial({color:0xb48965,roughness:.89});
 const o=(geo,mat)=>{const a=new T.Mesh(geo,mat);g.add(a);return a};
 const orb=new T.SphereGeometry(1,low?10:17,low?7:12);
 const joint=o(orb,cloth),head=o(orb,skin),cover=o(orb,darkcloth),belt=o(new T.CylinderGeometry(.286,.245,.144,low?10:14),darkcloth);
 const torso=o(new T.LatheGeometry([[0,0],[.255,0],[.267,.192],[.327,.414],[.365,.627],[.293,.753],[.18,.823],[.137,.9],[0,.913]].map(p=>new T.Vector2(...p)),low?14:22),cloth);
 const neck=o(new T.CylinderGeometry(.083,.96*.083,.16,10),skin);
 const collar=o(new T.TorusGeometry(.164,.019,6,18),seam);collar.rotation.x=Math.PI/2;
 const bead=o(new T.CylinderGeometry(.018,.018,.019,8),seam);bead.rotation.x=Math.PI/2;
 const eyes=[o(orb,darkcloth),o(orb,darkcloth)];
 for(const dot of eyes)dot.scale.set(.026,.011,.013);

 const soles=[o(new T.BoxGeometry(.214,.121,.47),darkcloth),o(new T.BoxGeometry(.214,.121,.47),darkcloth)];
 const cavity=o(orb,skin);cavity.scale.set(.063,.089,.057);
 const rib=o(new T.BoxGeometry(.071,.603,.067),seam);
 const elem=()=>{
  const tube=new T.CylinderGeometry(1,1,1,low?9:13);
  return [o(tube,cloth),o(tube,cloth),o(tube,darkcloth),o(tube,darkcloth),o(orb,skin)];
 };
 const limbs=[elem(),elem()],unity=new T.Vector3(0,1,0),V=p=>new T.Vector3(...p);
 function drawPart(mesh,a,b,r0,r1){
  const u=V(a),v=V(b),D=v.clone().sub(u);
  mesh.position.copy(u.addScaledVector(D,.5));mesh.quaternion.setFromUnitVectors(unity,D.clone().normalize());
  mesh.scale.set(r0,D.length()+.045,r1);
 }
 function pose(p,t){
  const pace=p*Math.PI*2;
  const q=(1-Math.cos(pace))*.5,bow=.113*q*Math.sin(pace*.5);
  const side=Math.sin(pace)*.105;
  const y=1.069-.162*q;
  torso.position.set(side,y,0);
  torso.rotation.set(bow,0,-side*.29);torso.scale.set(1,1,.77);
  belt.position.set(side,y+.245,.002);belt.scale.z=.755;
  neck.position.set(side*.94,y+.918,-.035);
  head.position.set(side*.98,y+1.159,.008);
  head.scale.set(.189,.229,.202);head.rotation.set(.22*q,0,-.038*q);
  cover.position.set(side*.98,y+1.29,-.042);cover.scale.set(.191,.116,.176);
  cavity.position.set(side*.979,y+1.158,.183-.044*q);
  collar.position.set(side*.94,y+.852,-.038);collar.scale.set(1,.767,.887);
  bead.position.set(side+.06,y+.604,.216+.039*q);
  eyes.forEach((v,i)=>v.position.set(side*.979+(i-.5)*.136,y+1.204,.174-.028*q));
  joint.position.set(side,y-.043,.008);joint.scale.set(.333,.197,.233);
  rib.position.set(side+.027,y+.543,.216);rib.rotation.set(-.043,0,.231);
  for(const [i,d] of [-1,1].entries()){
   const [upper,lower,thigh,calf,hand]=limbs[i];
   const ankle=[d*.366,.099,.063];
   const knee=[d*(.344+q*.087),.596-.083*q,.073+q*.16];
   drawPart(thigh,[side+d*.198,y+.015,0],knee,.132,.126);
   drawPart(calf,knee,ankle,.097,.096);
   soles[i].position.set(d*.366,.064,.149);soles[i].rotation.y=-d*.19;
   const shoulder=[side+d*.316,y+.739,.004],elbow=[side+d*(.354+q*.459),y+.407+.081*q,.175+.042*q];
   const palm=[side+d*(.096+q*.917),y+.632+.083*q,.453-.128*q];
   drawPart(upper,shoulder,elbow,.121,.115);drawPart(lower,elbow,palm,.094,.084);
   hand.position.fromArray(palm);hand.scale.set(.075,.112,.071);
  }
  g.rotation.y=-Math.PI/2+.103*Math.sin(pace);
 }
 let performing=false,t=0,phase=0;
 const captions=['开场｜台上作礼。','展演｜看衣袖与灯影缓缓移过地面。','收场｜演示员回到站姿。'];
 const activation={title:'看一段台上演示',position:[33.29,Y+1.65,-9.41],radius:2.02,
  hint:'过莲池，入东侧武术文化展示区，从看台前观察三段动作。',label:()=>!performing?'看开场礼':phase===0?'看展演':phase===1?'看收场':'结束演示',
  activate(){
   if(!performing){performing=true;phase=0;t=0;pose(0,0);return captions[phase];}
   if(phase<2){phase++;t=0;return captions[phase];}
   performing=false;phase=0;t=0;pose(0,0);return '演示已收势。';
  }
 };
 actions.push(activation);
 hotspots.push({position:[31.22,Y+1.65,-8.93],title:'武术文化展示区',text:'寺方公开资料记录武术交流和展演。可在台前坐下，看开场礼和收场时灯下的衣袖。'});
 pose(0,0);
 return (dt,time)=>{
  if(!performing)return;
  t+=dt;
  const stops=[0,.27,.68,1],u=Math.min(1,t/[2.05,3.28,2.32][phase]);
  pose(stops[phase]+(stops[phase+1]-stops[phase])*u,time);
 }
}
export const galleryZones={
 guanghua:{x0:-42.0,x1:-18.954,z0:-11.21,z1:4.19,start:-10.029,end:2.99,doors:[-6.519,-.751]},
 shaolin:{x0:18.55,x1:42.05,z0:-16.79,z1:-2.113,start:-15.04,end:-4.207,doors:[-12.14,-6.814]}
};

export function expandedGallery(T,K,mountain,base){
 const y=mountain?base:0;
 const key=mountain?'shaolin':'guanghua',spec=galleryZones[key];
 const {x0,x1,z0,z1}=spec;
 const X=(x0+x1)*.5,Z=(z0+z1)*.5,w=x1-x0,d=z1-z0;
 const c=mountain?0x9ea797:0xa8a295,c1=mountain?0x8c978e:0x9f988a;
 // Do not lay a second coplanar pavement over the core courtyard.
 const Fx=mountain?21:x0,Ex=mountain?x1:-22.003,Fw=Ex-Fx,C=(Fx+Ex)*.5;
 K.box(C,y-.35,Z,Fw,.66,d,0x899083);
 K.pavement(C,y,Z,Fw,d,Math.ceil(Fw/1.35),Math.ceil(d/1.24),[c,c1,0x9e9d8e,0xb0aea1]);
 for(const z of [z0,z1]){
  K.ashlar(X,y+.458,z,w,.918,.365,c);
  K.ashlar(X,y+.946,z,w,.164,.491,0x9b9f8d);
  K.block(X,z,w,.421,y-.092,y+1.049);
 }
 if(mountain){
  K.ashlar(x1,y+.456,Z,.38,.916,d,c);
  K.ashlar(x1,y+.944,Z,.513,.154,d,0x979e91);
  K.block(x1,Z,.39,d,y-.09,y+1.033);
 }else{
  K.ashlar(x0,y+.61,Z,.43,1.22,d,c);
  K.ashlar(x0,y+1.238,Z,.62,.158,d,ash);
  K.block(x0,Z,.46,d,y-.09,y+1.34);
 }
 const shell=galleryShell(T,K,mountain?
  {Y:y,L:24.51,R:39.63,lo:-15.46,hi:-3.67,sign:1,mountain:true,doors:spec.doors}:
  {Y:y,L:-39.86,R:-24.71,lo:-9.91,hi:2.609,sign:-1,mountain:false,doors:spec.doors});
 const actions=[],hotspots=[],seats=[];
 const local=mountain?demonstration(T,K,shell,actions,hotspots):assembleStone(T,K,shell,actions,hotspots);
 if(mountain){
  // Separate bench lengths and aisles, not a row of otherwise unusable props.
  placeSeat(K,seats,{id:'shaolin-exhibit-north',title:'北排观演席',x:29.34,z:-6.89,y,yaw:-Math.PI/2,w:1.524,c:0x7d6146});
  placeSeat(K,seats,{id:'shaolin-exhibit-south',title:'南排观演席',x:29.34,z:-11.73,y,yaw:-Math.PI/2,w:1.524,c:0x7d6146});
  placeSeat(K,seats,{id:'shaolin-exhibit-front',title:'前排观演席',x:31.56,z:-12.107,y,yaw:-Math.PI/2,w:1.42,c:0x7b563d});
  placeSeat(K,seats,{id:'shaolin-court-seat',title:'莲池外侧长凳',x:16.143,z:-9.741,y,yaw:Math.PI*.51,w:1.75,c:0x7b563d});
  for(const z of [-14.45,-4.88]){
   K.ashlar(27.54,y+.417,z,1.628,.809,.637,0x88857a);
   K.ashlar(27.54,y+.827,z,1.729,.121,.684,0xb7ae94);
   K.block(27.54,z,1.756,.709,y-.1,y+1.42);
   if(z===-14.45)continue; // Present-day exhibit label / 林泉院 name study.
   for(const a of [-1,1]){
    K.cyl(27.54+a*.413,y+.961,z,.149,.153,0x7b6546,.124,12);
    K.stone(27.54+a*.413,y+1.188,z,.233,.251,.18,0x9a8b75,.17);
   }
  }
 }else{
  placeSeat(K,seats,{id:'guanghua-stone-seat',title:'石作展室看台',x:-30.05,z:1.009,y,yaw:Math.PI/2,w:1.457,back:true,c:0x6a5246});
  placeSeat(K,seats,{id:'guanghua-pagoda-seat',title:'塔院赏石长凳',x:-8.91,z:-11.1,y,yaw:-Math.PI/2,w:1.68,back:true,c:0x705543});
  for(const z of [-8.44,1.99]){
   K.ashlar(-29.16,y+.417,z,1.253,.803,.697,0x9c9486);
   K.ashlar(-29.16,y+.819,z,1.331,.122,.799,0xbbaf9b);
   K.block(-29.16,z,1.36,.812,y-.08,y+1.169);
   for(let j=0;j<3;j++){
    const x=-29.46+j*.301;
    K.ashlar(x,y+1.024,z,.197,.202,.493,j%2?0x9d8f6e:0xa09a8e,.22*j);
   }
  }
 }
 return {
  actions,seats,hotspots,update:local,setNight:shell.setNight
 };
}
