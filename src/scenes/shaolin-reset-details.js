import graniteNormal from '../materials/assets/shaolin-plinth-v30-normal.webp';

// South Shaolin only; fixtures share existing surfaces, without widening door
// colliders. The tablet is an authored name exhibit, not an artefact replica.
export function shaolinResetDetails(T,K,H,shrine,side){
 const {group,low,ashlar,timber,box,beam,cyl,shade}=K;
 const actions=[];
 const holder=new T.Group();holder.name='南少林 / 照明与石样';group.add(holder);
 const normal=typeof document!=='undefined'?new T.TextureLoader().load(graniteNormal,texture=>{
  texture.userData.bakedSurface='shaolin-plinth-v30';
 }):null;
 if(normal){normal.colorSpace=T.NoColorSpace;normal.anisotropy=low?2:6;normal.name='shaolin-plinth-v30 / Cycles tangent +Y';}
 const slate=new T.MeshStandardMaterial({color:0x868777,normalMap:normal,
  normalScale:new T.Vector2(.94,.94),roughness:.89});
 slate.userData.bakedSurface='shaolin-plinth-v30';
 function face(x,y,z,w,h,d){
  const q=new T.Mesh(new T.BoxGeometry(w,h,d),slate);q.position.set(x,y,z);holder.add(q);return q;
 }
 // Third-dimensional foot and cap at the exact cotangent of gallery and wall.
 // The inner margin of everything solid remains at x>=19.001, under the wall footprint.
 for(const d of [-1,1]){
  ashlar(d*19.67,H-.075,-17.015,1.324,.195,.476,0xa5a596);
  ashlar(d*19.697,H+.174,-17.08,1.219,.31,.31,0x9c9c8d);
  face(d*19.748,H+.597,-17.012,1.04,.49,.194);
  ashlar(d*19.739,H+.881,-17,1.086,.095,.217,0xb7b6a7);
 }
 ashlar(21.003,H-.086,(side.z0+side.z1)*.5,.158,.109,side.z1-side.z0,0x8a8878);

 // Courtyard lamps: shielded, matching posts in the walkable approach.
 const amber=new T.MeshStandardMaterial({color:0xe39b61,emissive:0xfaa45e,emissiveIntensity:.085,roughness:.69});
 const amberGeo=new T.CylinderGeometry(.287,.217,.431,low?9:16);
 const lamps=[];
 for(const sx of [-1,1]){
  const x=sx*6.27,z=shrine.entry+2.245,y=shrine.H+4.13;
  const bulb=new T.Mesh(amberGeo,amber);bulb.position.set(x,y,z);holder.add(bulb);
  cyl(x,y+.228,z,.311,.083,0x756347,.265,10);
  cyl(x,y-.246,z,.271,.055,0x786347,.244,10);
  beam([x,y+.241,z],[x,y+1.93,z-.049],.023,0x493c32);
  if(!low)for(let i=0;i<8;i++){
   const a=i*Math.PI/4;beam([x+.224*Math.cos(a),y-.208,z+.224*Math.sin(a)],
    [x+.29*Math.cos(a),y+.206,z+.29*Math.sin(a)],.013,0x876646);
  }
  const warm=new T.SpotLight(0xffbb7b,1.25,8.7,.54,.65,2);
  warm.position.set(x,y-.27,z);warm.target.position.set(sx*5.52,shrine.H,z+.42);
  holder.add(warm,warm.target);lamps.push(warm);
 }

 // Give the existing north plinth a reason to stop here. Stone texture on
 // the physical tablet is baked; the adjacent paper caption names the find.
 const x=27.54,z=-14.45;
 const plate=face(x,H+1.045,z+.052,1.29,.243,.426);
 plate.rotation.x=-.33;
 shade(x,H,z,.99,.435,.245);
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=512;c.height=180;
  const ctx=c.getContext('2d');
  ctx.fillStyle='#e9ddbb';ctx.fillRect(0,0,512,180);
  ctx.lineWidth=3;ctx.strokeStyle='#93846e';ctx.strokeRect(12,11,488,158);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#2f3731';
  ctx.font='bold 57px serif';ctx.fillText('遗址石刻',256,72);
  ctx.font='normal 24px sans-serif';ctx.fillText('林山村遗址 · 题字石样',256,132);
  const ink=new T.CanvasTexture(c);ink.colorSpace=T.SRGBColorSpace;
  const p=new T.Mesh(new T.PlaneGeometry(1.02,.355),new T.MeshStandardMaterial({map:ink,roughness:.9}));
  p.position.set(x,H+1.302,z+.015);p.rotation.x=-.166;holder.add(p);
  timber(x,H+1.274,z-.026,1.09,.393,.05,0x6b5335);
  // Render the name on the plate's own face, following the same slope and
  // light as the stone. The paper caption above only identifies the exhibit.
  const glyph=document.createElement('canvas');glyph.width=768;glyph.height=144;
  const g=glyph.getContext('2d');
  g.font='bold 116px serif';g.textBaseline='middle';g.textAlign='center';
  for(const [j,val] of [...'林泉院'].entries()){
   const u=384+(j-1)*154;
   g.strokeStyle='#b9b89b';g.lineWidth=4;g.strokeText(val,u+1,75);
   g.fillStyle='#454739';g.fillText(val,u,72);
  }
  const tracing=new T.CanvasTexture(glyph);tracing.colorSpace=T.SRGBColorSpace;
  const inscription=new T.Mesh(new T.PlaneGeometry(1.225,.212),
   new T.MeshStandardMaterial({map:tracing,transparent:true,alphaTest:.01,roughness:.86}));
  inscription.position.z=.216;plate.add(inscription);
 }
 const sampleLight=new T.SpotLight(0xffd595,2.95,3.2,.67,.82,2);
 sampleLight.position.set(x-.76,H+1.433,z+.41);sampleLight.target.position.set(x,H+1.045,z+.222);
 holder.add(sampleLight,sampleLight.target);
 let left=true,glide=-1;
 actions.push({
  title:'林泉院题字石样',position:[x,H+1.65,z+1.19],target:[x,H+1.324,z+.395],radius:1.5,
  visibleFrom:p=>p[0]>25.25&&p[0]<30.8&&p[2]<-12.05&&p[2]>-15.17,
  hint:'在东廊左侧石台前，拨动侧灯辨认题字。',label:()=>left?'换右侧光':'换左侧光',
  activate(){left=!left;return left?'光从左侧划过石样，看看阴影怎样移动。':'右侧光扫过石样：这三个字，见于林山村遗址石刻记载。';}
 });
 return {actions,
  update(dt){glide=T.MathUtils.damp(glide,left?-1:1,5.9,dt);sampleLight.position.x=x+.76*glide;},
  setNight(t){
   amber.emissiveIntensity=.085+.63*t;
   lamps.forEach(p=>p.intensity=1.25+25.6*t);
   sampleLight.intensity=2.95+4.6*t;
  }
 };
}

