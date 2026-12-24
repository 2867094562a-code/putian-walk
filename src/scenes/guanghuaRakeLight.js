// A single physical spot is reused by the fixed pair. Fade to zero while
// changing its mount. Facing the carving, larger z appears screen-left.
export function guanghuaRakeLight(T,K,center) {
 const [x,y,z]=center, {group,low}=K;
 const warm=0xffe5bd,target=new T.Object3D();
 target.position.set(x+.018,y,z);
 const light=new T.SpotLight(warm,0,4.6,.65,.81,2);
 light.name='石构展室 / 石花板可切换斜光';light.target=target;
 group.add(light,target);
 const lamps=[-1,1].map(sign=>{
   const sx=x+.964,sy=y+.349,sz=z+sign*2.37;
   const shell=new T.MeshStandardMaterial({color:0x625342,metalness:.49,roughness:.66});
   const bulb=new T.MeshStandardMaterial({color:0x5d5346,emissive:warm,emissiveIntensity:0,roughness:.34});
   const a=new T.Group();
   a.position.set(sx,sy,sz); a.lookAt(x,y,z); // +Z of an Object3D faces the aimed surface.
   const hood=new T.Mesh(new T.CylinderGeometry(.15,.088,.291,low?8:12),shell);
   hood.rotation.x=Math.PI/2;hood.position.z=.026;
   const diffuser=new T.Mesh(new T.CircleGeometry(.102,low?8:12),bulb);
   diffuser.position.z=.175;
   const lip=new T.Mesh(new T.TorusGeometry(.119,.017,5,low?8:12),shell);
   lip.position.z=.167;
   a.add(hood,diffuser,lip);group.add(a);
   const baseZ=z+sign*2.821,y0=y-.40;
   K.beam([x+.58,y0,baseZ],[sx,sy,sz],.072,0x544838,true);
   const origin=new T.Vector3(0,0,.167);a.updateMatrixWorld(true);
   origin.applyMatrix4(a.matrixWorld);
   return {bulb,origin};
 });
 const shade=new T.Color(0x635747),lit=new T.Color(0xe8c08b);
 let strength=0,side=0;
 return {set(dt,mode){
   const next=mode===2?1:0;
   if((!mode||next!==side)&&strength>.022)strength=T.MathUtils.damp(strength,0,15,dt);
   else {
     if(mode)side=next;
     strength=T.MathUtils.damp(strength,mode?1:0,7,dt);
   }
   light.position.copy(lamps[side].origin);
   light.intensity=39*strength;
   for(const [i,q] of lamps.entries()){
     const power=i===side?strength:0;
     q.bulb.color.copy(shade).lerp(lit,power);
     q.bulb.emissiveIntensity=.52*power;
   }
 }};
}
