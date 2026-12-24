// Low-resolution directional incident light proxy for the existing location
// palette: not an HDR photo and deliberately not used as the background.
// The renderer prefilters this one map by material roughness with PMREM.
// Refreshes the intensity/heading with the clock, not the texture itself.
export function localReflections(T,group,site,skyTint,low){
 const list=[],seen=new Set();
 group.traverse(o=>{
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m?.isMeshStandardMaterial||m.envMap||m.transparent||m.transmission>0||o.userData.waterSpecular||seen.has(m))continue;
   if(!m.normalMap&&!m.roughnessMap&&m.metalness<.13)continue;
   seen.add(m);list.push({m,env:m.envMap,intensity:m.envMapIntensity,rotation:m.envMapRotation?.clone()});
  }
 });
 if(!list.length)return {count:0,update(){},dispose(){}};
 const W=low?64:128,H=W/2,TWO_PI=Math.PI*2,texels=new Uint8Array(W*H*4);
 const earth=new T.Color(site.ground),sky=new T.Color(skyTint),t=new T.Color(),light=new T.Color(),skyLocal=new T.Color(),beam=new T.Color(site.sunTint);
 for(let j=0;j<H;j++){
  const phi=(j+.5)/H*Math.PI-Math.PI/2;
  const y=Math.sin(phi);
  for(let i=0;i<W;i++){
   const a=TWO_PI*((i+.5)/W-.5);
   const key=Math.max(0,Math.cos(a-.34-.20*site.azimuth)*Math.cos(phi-.48));
   const zen=Math.max(0,y),bounce=.35+Math.max(0,-y)*.48;
   const softCloud=.78+.14*Math.sin(a*3.0+.8)*Math.cos(phi*2.8);
   const skylight=Math.max(0, Math.min(1,1.4*y+.26));
   t.copy(earth).multiplyScalar(bounce).lerp(skyLocal.copy(sky).multiplyScalar(softCloud),skylight);
   // A broad, irregular window/court highlight is a gradient rather than
   // mirror imagery. Avoid duplicate skinny sun disks on glazed surfaces.
   t.multiplyScalar(.63+.24*zen).add(light.copy(beam).multiplyScalar(.43*Math.pow(key,16)));
   const p=(j*W+i)*4;
   const byte=v=>Math.round(255*Math.max(0,Math.min(v,1)));
   texels[p]=byte(t.r);texels[p+1]=byte(t.g);texels[p+2]=byte(t.b);texels[p+3]=255;
  }
 }
 const env=new T.DataTexture(texels,W,H,T.RGBAFormat);
 env.name='V18 · 场景间接光';
 env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.LinearSRGBColorSpace;
 env.minFilter=T.LinearFilter;env.magFilter=T.LinearFilter;env.needsUpdate=true;
 for(const {m} of list){m.envMap=env;m.needsUpdate=true;}
 return {count:list.length,size:[W,H],
  update(night,gold,heading){
   for(const {m} of list){
    const metal=Math.min(1,(m.metalness??0)*1.5);
    m.envMapIntensity=(.34+.40*metal)*(low?.91:1)*(1-.66*night-.09*gold);
    if(m.envMapRotation)m.envMapRotation.y=heading*.38;
   }
  },
  dispose(){
   for(const {m,env:old,intensity,rotation} of list){
    m.envMap=old;m.envMapIntensity=intensity;
    if(rotation&&m.envMapRotation)m.envMapRotation.copy(rotation);
    m.needsUpdate=true;
   }
   env.dispose();
  }
 };
}
