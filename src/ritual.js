import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Optional, entirely virtual interpretive experience. No checkout, scores,
// belief claims, or required ritual before visiting the rest of the scene.
export function addRitual(T, avatar, {shop, light, urn, cushions=[], yaw=0}) {
 const root=new T.Group();root.name='礼俗体验';avatar.group.add(root);
 const wood=new T.MeshStandardMaterial({color:0x75452c,roughness:.8});
 const dark=new T.MeshStandardMaterial({color:0x3e2721,roughness:.85});
 const bronze=new T.MeshStandardMaterial({color:0x7f6243,roughness:.44,metalness:.48});
 const terracotta=new T.MeshStandardMaterial({color:0x913e2a,roughness:.91});
 const lacquer=new T.MeshStandardMaterial({color:0xb74a27,roughness:.68});
 const ash=new T.MeshStandardMaterial({color:0x91857a,roughness:1});
 const stickMat=new T.MeshStandardMaterial({color:0x732f20,roughness:.97});
 const ember=new T.MeshBasicMaterial({color:0xff9d49});
 const cloth=new T.MeshStandardMaterial({color:0xc2a15f,roughness:.87,side:T.DoubleSide});
 const colliders=avatar.colliders??(avatar.colliders=[]);
 function at(pos){
  const g=new T.Group();g.position.fromArray(pos);g.rotation.y=yaw;root.add(g);return g;
 }
 function mesh(g,geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m;
 }
 const box=(g,w,h,d,x,y,z,mat=wood)=>mesh(g,new T.BoxGeometry(w,h,d),mat,x,y,z);
 const cyl=(g,a,b,h,x,y,z,mat=bronze,n=16)=>mesh(g,new T.CylinderGeometry(a,b,h,n),mat,x,y,z);
 const ring=(g,r,t,x,y,z,mat=bronze)=>{
  const o=mesh(g,new T.TorusGeometry(r,t,8,24),mat,x,y,z);o.rotation.x=-Math.PI/2;return o;
 };
 function world(g,x,y,z){
  return [g.position.x+x*Math.cos(yaw)+z*Math.sin(yaw),g.position.y+y,g.position.z-x*Math.sin(yaw)+z*Math.cos(yaw)];
 }
 function collide(g,x,z,w,d,h,y=0){
  const [u,v,s]=world(g,x,y,z),a=Math.abs(Math.cos(yaw))*w/2+Math.abs(Math.sin(yaw))*d/2,b=Math.abs(Math.sin(yaw))*w/2+Math.abs(Math.cos(yaw))*d/2;
  colliders.push({min:[u-a,v,s-b],max:[u+a,v+h,s+b]});
 }
 function text(g,title,small,x,y,z,w,h){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=512;c.height=192;
  const q=c.getContext('2d');q.fillStyle='#452820';q.fillRect(0,0,512,192);
  q.strokeStyle='#d3ad69';q.lineWidth=5;q.strokeRect(12,10,488,172);
  q.fillStyle='#f8e6bf';q.textAlign='center';q.textBaseline='middle';
  q.font='700 63px serif';q.fillText(title,256,77,450);q.font='28px sans-serif';q.fillText(small,256,140,450);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});
  return mesh(g,new T.PlaneGeometry(w,h),mat,x,y,z);
 }
 const store=at(shop),station=at(light),vessel=at(urn);
 // Open-front timber counter, no decorative entrance blocking the player's path.
 for(const x of [-1.34,1.34])for(const z of [-.67,.67])box(store,.12,2.38,.13,x,1.19,z,dark);
 box(store,2.85,.13,1.56,0,.91,0);box(store,2.72,.69,.21,0,.49,.5,dark);
 box(store,2.85,.15,1.54,0,2.37,0,dark);
 const eave=box(store,3.04,.055,1.08,0,2.25,.84,cloth);eave.rotation.x=.22;
 box(store,2.7,.06,.08,0,2.10,1.34,dark);
 text(store,'香铺','取香处',0,1.78,-.63,1.93,.7);
 for(let i=0;i<5;i++){
  const x=-1.05+i*.46;
  box(store,.35,.075,.39,x,1.02,.16,lacquer);
  for(let j=0;j<7;j++){
   const o=cyl(store,.009,.009,.37,x-.123+.039*j,1.083,.174,stickMat,5);o.rotation.x=Math.PI/2;
  }
 }
 collide(store,0,0,2.86,1.54,1.05);
 // Lit incense is a simple represented ember, not a practical fire tutorial.
 for(const x of [-.37,.37])for(const z of [-.23,.23])box(station,.075,.82,.075,x,.42,z,dark);
 box(station,1.03,.13,.69,0,.85,0,wood);
 cyl(station,.19,.16,.13,0,.98,0,terracotta);
 const flame=mesh(station,new T.SphereGeometry(.044,8,8),ember,0,1.10,0);flame.scale.y=1.6;
 const flameLight=new T.PointLight(0xff9a55,7,3,2);flameLight.position.set(0,1.18,0);station.add(flameLight);
 text(station,'点香台','点好后前往香炉',0,1.37,-.31,1.02,.39);
 collide(station,0,0,1.03,.69,1.04);
 box(vessel,1.54,.23,1.14,0,.17,0,dark);
 for(const x of [-.39,.39])for(const z of [-.34,.34])cyl(vessel,.12,.17,.37,x,.455,z,bronze);
 const pan=mesh(vessel,new T.LatheGeometry(
  [[0,.58],[.45,.58],[.63,.66],[.68,.78],[.72,.92],[.73,1.00],[.64,1.02],[.59,.88],[.52,.72],[0,.72]].map(p=>new T.Vector2(...p)),28),bronze,0,0,0);
 ring(vessel,.677,.058,0,.991,0);ring(vessel,.645,.029,0,.737,0);
 cyl(vessel,.58,.55,.033,0,.901,0,ash);
 for(const x of [-.73,.73]){
  const lid=mesh(vessel,new T.TorusGeometry(.23,.059,10,20),bronze,x,.91,0);lid.rotation.y=Math.PI/2;
  box(vessel,.24,.14,.12,x*.87,.78,0,bronze);
 }
 for(let i=0;i<18;i++){
  const a=i/18*Math.PI*2;
  mesh(vessel,new T.SphereGeometry(.028,6,5),bronze,.675*Math.cos(a),.827,.675*Math.sin(a));
 }
 text(vessel,'香炉','插好后，可到蒲团行礼',0,.392,.588,1.24,.46);
 collide(vessel,0,0,1.65,1.14,1.12);
 const plumes=new T.Group();vessel.add(plumes);
 let blank=0,lit=0,placed=0,next=0;
 const sticks=[],embers=[],wisps=[];
 const smokeTex=(()=>{
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas');c.width=c.height=64;
  const b=c.getContext('2d'),g=b.createRadialGradient(32,32,1,32,32,31);
  g.addColorStop(0,'rgba(230,235,229,.48)');g.addColorStop(.46,'rgba(211,221,219,.29)');g.addColorStop(1,'rgba(205,216,215,0)');
  b.fillStyle=g;b.fillRect(0,0,64,64);return new T.CanvasTexture(c);
 })();
 for(let i=0;i<9;i++){
  const a=i*2.399,x=i===0?0:Math.cos(a)*(.10+.041*i),z=i===0?0:Math.sin(a)*(.10+.041*i);
  const length=.33+(i%3)*.035;
  const s=cyl(vessel,.011,.014,length,x,.904+length/2,z,stickMat,6);
  s.rotation.z=(i%3-1)*.07;s.visible=false;
  const e=mesh(vessel,new T.SphereGeometry(.017,6,5),ember,x,.906+length,z);e.visible=false;
  sticks.push(s);embers.push(e);
 }
 for(let i=0;i<10;i++){
  const material=new T.SpriteMaterial({map:smokeTex,transparent:true,opacity:0,depthWrite:false,color:0xe9f0e9});
  const sprite=new T.Sprite(material);sprite.visible=false;plumes.add(sprite);wisps.push(sprite);
 }
 const actions=[
  {position:world(store,0,1.65,1.31),radius:2.45,title:'取香铺',label:'取香（免费）',hint:'在殿外找有红匾的木铺。',activate(){
   if(blank+lit>=6)return '手上已有香，先用掉一些再取。';
   blank++;return '已取一支香。未点 '+blank+' · 已点 '+lit;
  }},
  {position:world(station,0,1.65,.85),radius:2.13,title:'殿外点香台',label:'点亮一支香',hint:'香铺取香后，往前殿外的点香台。',activate(){
   if(!blank)return lit?'已经有点好的香，可以去香炉。':'先在香铺取一支香。';
   blank--;lit++;return '已点亮一支，可以插香。已点 '+lit;
  }},
  {position:world(vessel,0,1.65,.97),radius:2.32,title:'殿外香炉',label:'插上一支香',hint:'沿殿前走到香炉旁。',activate(){
   if(!lit)return blank?'手上的香还没点。':'先取香并点亮，也可以直接去蒲团行礼。';
   lit--;sticks[next].visible=embers[next].visible=true;next=(next+1)%sticks.length;placed++;
   return '香已插好。可以沿中门进殿，也可以继续游览。';
  }},
  ...cushions.map(({position:[x,y,z],altar},i)=>({
   id:'kneeling-cushion-'+(i+1),position:[x,y+1.65,z],target:[x,y+.22,z],radius:1.18,
   title:cushions.length===1?'蒲团跪拜':'蒲团跪拜 · '+(i+1),label:'在蒲团行礼',
   hint:'走近蒲团，面朝殿内供像；不用先取香。',
   activate(){return {message:'随镜头缓缓跪下、俯身，再起身。',gesture:{type:'bow',altar:[...altar]}}}
  }))
 ];
 // Batch rigid repeats (35 bundled incense sticks, feet, ornaments and
 // stalls) while preserving the separately animated ember and inserted sticks.
 const moving=new Set([flame,...sticks,...embers]);
 for(const g of [store,station,vessel]){
  const batch=new Map();
  for(const a of [...g.children]){
   if(!a.isMesh||moving.has(a)||a.material.map)continue;
   a.updateMatrix();
   const bits=batch.get(a.material)??[];bits.push(a);batch.set(a.material,bits);
  }
  for(const [mat,bits] of batch){
   if(bits.length<2)continue;
   const parts=bits.map(x=>{
    const v=x.geometry.index?x.geometry.toNonIndexed():x.geometry.clone();
    return v.applyMatrix4(x.matrix);
   });
   const combined=mergeGeometries(parts);
   for(const v of parts)v.dispose();
   if(!combined)continue;
   for(const m of bits){m.removeFromParent();m.geometry.dispose()}
   g.add(new T.Mesh(combined,mat));
  }
 }
 avatar.interactions=[...(avatar.interactions??[]),...actions];
 const old=avatar.update;
 avatar.update=(dt,time,position,mode,feedback)=>{
  old?.(dt,time,position,mode,feedback);
  flame.scale.set(1+.12*Math.sin(time*7),1.65+.25*Math.sin(time*14),1);
  flameLight.intensity=7+.55*Math.sin(time*8);
  const count=Math.min(wisps.length,placed*3);
  for(let i=0;i<wisps.length;i++){
   const o=wisps[i];o.visible=i<count;if(!o.visible)continue;
   const a=(time*.32+i*.187)%1;
   o.position.set(.13*Math.sin(i*2.1)+a*.24*Math.sin(i+time*.6),1.16+a*1.72,.10*Math.cos(i*2.4)+a*.33*Math.cos(i+time*.7));
   o.scale.setScalar(.14+a*.71);o.material.opacity=Math.sin(Math.PI*a)*.37;
  }
 };
 return avatar;
}
