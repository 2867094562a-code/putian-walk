import mulanNormal from '../materials/assets/mulan-v30-normal.webp';
import mulanTint from '../materials/assets/mulan-v30-tint.webp';
import jiuliSlateNormal from '../materials/assets/v30-jiuli-slate-normal.png';
import {waterReliefAtlas} from '../materials/assets/water-v18-atlas-inline.js';
import bakeRecord from '../materials/assets/water-v18-record.json' with {type:'json'};

// Same atlas drives low and desktop. Only mip resolution and strength differ.
// Virtual metre sizes keep wood grain, rock cleavages, chisel marks and half
// buried paving physical rather than locked to each triangle.
const look={
 ravine:{repeat:4.07,depth:.81,kind:'cliff',pal:.79,turn:.24},
 'jiuli-slate':{repeat:2.6,depth:.71,kind:'cliff',pal:.57,turn:.12},
 wetwalk:{repeat:2.16,depth:.65,kind:'grain',pal:.81,turn:.0},
 mulanCut:{repeat:1.55,depth:.69,kind:'stone',pal:.73,turn:.0},
 weir:{repeat:1.55,depth:.77,kind:'stone',pal:.88,turn:.0},
 bank:{repeat:2.58,depth:.61,kind:'stone',pal:.82,turn:.18}
};
const fixtures={
 jiulihu:[
   [/^珠帘崖壁|^九鲤湖上游 · 连续山体|^双瀑潭沿|^双瀑资料亭 · 条石地面/,'jiuli-slate'],
   [/^霞客谷 · 潭沿块石|^Landscape · rough$/,'ravine'],[/^Landscape · grain$/,'wetwalk']],
 mulan:[[/^陂墩 · 北岸重力坝/,'mulanCut'],[/^陂墩 |^陂墩尾部|^石砌跌水台|^Landscape · wetstone$/,'weir'],[/^沿河岸线|^两岸向陂身收束|^Landscape · stone$/,'bank']]
};
function texture(T,src,name,low,normal){
 const n=name==='mulanCut'?(low?192:384):(low?160:320);
 const rgba=normal?[128,128,255,255]:[240,240,240,217];
 // WebGL immutable storage is allocated on first draw. Keep the upload
 // dimensions fixed even when the bitmap decodes after that draw.
 const flat=new Uint8Array(n*n*4);
 for(let i=0;i<flat.length;i+=4)flat.set(rgba,i);
 const tx=new T.DataTexture(flat,n,n,T.RGBAFormat);
 tx.wrapS=tx.wrapT=T.RepeatWrapping;
 tx.colorSpace=normal?T.NoColorSpace:T.SRGBColorSpace;
 tx.generateMipmaps=true;tx.minFilter=T.LinearMipmapLinearFilter;tx.magFilter=T.LinearFilter;
 tx.anisotropy=low?1:4;tx.needsUpdate=true;
 const slate=name==='jiuli-slate';
 tx.name=(slate?'V30 九鲤湖 · ':'V18 水景 · ')+name+(normal?' · Blender 真烘焙法线':' · 对齐色与粗糙度');
 tx.userData.bake={family:name,method:name==='mulanCut'?'Blender Cycles selected-to-active tangent normal + AO':slate?'Blender Cycles selected-to-active / tangent +Y':bakeRecord.method,size:n,ready:false};
 if(typeof document!=='undefined'){
  let live=true;
  const im=new Image();
  tx.addEventListener('dispose',()=>{live=false;im.onload=null;});
  im.onload=()=>{
   if(!live)return;
   const cn=document.createElement('canvas');cn.width=cn.height=n;
   const ctx=cn.getContext('2d',{alpha:!normal,willReadFrequently:true});if(!ctx)return;
   ctx.drawImage(im,0,0,n,n);
   const from=ctx.getImageData(0,0,n,n).data,w=n*4,data=new Uint8Array(w*n);
   // Blender's image stores top-first rows while DataTexture flipY is false.
   // Preserve the baked OpenGL +Y channel (do not invert it a second time).
   for(let y=0;y<n;y++)data.set(from.subarray(y*w,(y+1)*w),(n-1-y)*w);
   if(!live)return;
   flat.set(data);tx.userData.bake.ready=true;
   if(normal)tx.userData.bakedSurface=name==='mulanCut'?'v30-mulan-granite':slate?'v30-jiuli-slate':'v18-water-'+name;
   tx.needsUpdate=true;
  };
  im.src=src;
 }
 return tx;
}
const materialPrefix=`
 varying vec3 waterBakePosition;
 uniform sampler2D waterBakeNormal;
 uniform sampler2D waterBakeTint;
 mat3 waterTangentFrame(vec3 viewPt,vec3 n,vec2 uv){
  vec3 qx=dFdx(viewPt),qy=dFdy(viewPt);
  vec2 u=dFdx(uv),v=dFdy(uv);
  vec3 p=cross(qy,n),q=cross(n,qx);
  vec3 t=p*u.x+q*v.x,b=p*u.y+q*v.y;
  float det=max(dot(t,t),dot(b,b));
  return mat3(t*inversesqrt(max(det,1e-10)),b*inversesqrt(max(det,1e-10)),n);
 }
`;
function decorate(T,m,atlas,name,low){
 const a=look[name],grain=a.kind==='grain';
 const grainHeader=grain?`
  varying vec3 waterGrainPoint;
  varying vec3 waterGrainSize;
  varying float waterGrainPhase;
 `:'';
 const old=m;
 if(old.isMeshLambertMaterial){
  // Let the authored painted base diffuse still define each plank or rock.
  // Standard adds the actual bright wet and dull dry response with the atlas.
  m=new T.MeshStandardMaterial({color:old.color,map:old.map,
   roughness:.88,metalness:0,flatShading:old.flatShading,side:old.side,
   vertexColors:old.vertexColors,transparent:old.transparent,opacity:old.opacity,
   emissive:old.emissive,emissiveIntensity:old.emissiveIntensity,
   fog:old.fog,alphaTest:old.alphaTest});
  m.name=old.name;
 }
 const sourceKey=old.customProgramCacheKey?.()??'normal';
 const prior=old.onBeforeCompile??(()=>{});
 const normalStrength=(a.depth*(low?.78:1)).toFixed(3);
 // Enumerable texture handles are collected by the existing app disposal.
 m.normalMap=atlas.normal;m.waterBakeTint=atlas.tint;
 m.userData.bakedWaterFamily=name;
 m.customProgramCacheKey=()=>sourceKey+'-v18-water-atlas-'+name+(low?'-mobile':'-desktop');
 m.onBeforeCompile=(shader,renderer)=>{
  prior.call(m,shader,renderer);
  shader.uniforms.waterBakeNormal={value:atlas.normal};shader.uniforms.waterBakeTint={value:atlas.tint};
  shader.vertexShader='varying vec3 waterBakePosition;\n'+grainHeader+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 bakePoint = vec4(transformed,1.);
   ${grain?`
   // Project true plank grain in physical local coordinates. Long boards
   // turn differently at junctions. Keep each board's grain with its length.
   waterGrainSize=vec3(1.);
   waterGrainPhase=0.;
   #ifdef USE_INSTANCING
     waterGrainSize=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
     vec3 plankCenter=instanceMatrix[3].xyz;
     waterGrainPhase=sin(dot(plankCenter,vec3(3.127,9.21,6.12)));
   #endif
   waterGrainPoint=transformed*waterGrainSize;
   `:''}
   #ifdef USE_INSTANCING
     bakePoint=instanceMatrix*bakePoint;
   #endif
   waterBakePosition=(modelMatrix*bakePoint).xyz;
  `);
  shader.fragmentShader=materialPrefix+grainHeader+shader.fragmentShader
   .replace('#include <normal_fragment_maps>',`
     // Dominant projection uses the actual surface normal, not camera
     // direction or per-triangle UV resets. Rotate cliff strata mildly.
     vec3 basis = inverseTransformDirection(normal,viewMatrix);
     vec3 dominant = abs(basis);
     vec3 p=waterBakePosition;
     p.z+=${a.turn.toFixed(3)}*p.x;
     vec2 surfaceUV = dominant.y >= max(dominant.x,dominant.z) ? p.xz :
                      (dominant.z>=dominant.x ? p.xy : p.zy);
     ${grain?`
      vec3 local = waterGrainPoint;
      vec3 sizes = waterGrainSize;
      vec3 side = abs(cross(dFdx(local),dFdy(local)));
      vec2 xy = sizes.x >= sizes.y ? local.xy : local.yx;
      vec2 xz = sizes.x >= sizes.z ? local.xz : local.zx;
      vec2 yz = sizes.y >= sizes.z ? local.yz : local.zy;
      surfaceUV=side.y>=max(side.x,side.z)?xz:(side.z>=side.x?xy:yz);
      surfaceUV.y=surfaceUV.y*.74+.48*waterGrainPhase;
     `:''}
     vec2 atlasUV = surfaceUV/${a.repeat.toFixed(3)};
     vec3 relief=texture2D(waterBakeNormal,atlasUV).rgb*2.-1.;
     relief.xy *= ${normalStrength};
     vec4 ink=texture2D(waterBakeTint,atlasUV);
     normal=normalize(waterTangentFrame(-vViewPosition,normal,atlasUV)*relief);
     // Raw Blender pigment remains neutral near 1; subtract very little
     // flaked stone tone without recoloring authored regional stone/wood.
     diffuseColor.rgb *= mix(vec3(1.),ink.rgb,${a.pal.toFixed(3)});
   `).replace('#include <lights_physical_fragment>',`
    roughnessFactor=mix(roughnessFactor, ${a.kind==='cliff'?'min(.94,ink.a)':'ink.a'}, ${a.kind==='grain'?'.82':'.73'});
    #include <lights_physical_fragment>
   `);
 };
 m.needsUpdate=true;
 return m;
}
export function attachWaterRelief(T,avatar,id,low){
 const maps=new Map(),table=fixtures[id],replaced=new Set(),normalCandidates=new Set(),materialsReused=new Set(),textures=new Set();
 if(!table)return avatar;
 const atlas=(name)=>{
  if(!maps.has(name)){
   const [normal,tint]=name==='mulanCut'?[mulanNormal,mulanTint]:name==='jiuli-slate'?[jiuliSlateNormal,waterReliefAtlas.ravine[1]]:waterReliefAtlas[name];
   maps.set(name,{normal:texture(T,normal,name,low,true),tint:texture(T,tint,name,low,false),count:0});
  }
  return maps.get(name);
 };
 avatar.group.traverse(o=>{
  if(!o.isMesh||o.material?.isMeshBasicMaterial||o.userData.waterSpecular)return;
  const family=table.find(([r])=>r.test(o.name))?.[1];
  if(!family||Array.isArray(o.material)||!o.material)return;
  const old=o.material,layer=atlas(family);
  if(old.normalMap)normalCandidates.add(old.normalMap);
  o.material=decorate(T,old,layer,family,low);
  if(old!==o.material)replaced.add(old);
  layer.count++;
 });
 avatar.group.traverse(o=>{
  if(o.isMesh&&o.material){
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    materialsReused.add(m);
    for(const t of Object.values(m))if(t?.isTexture)textures.add(t);
   }
  }
 });
 for(const n of normalCandidates)if(!textures.has(n))n.dispose();
 for(const old of replaced)if(!materialsReused.has(old))old.dispose();
 avatar.waterBake=[...maps].map(([name,a])=>({name,meshes:a.count,resolution:a.normal.image.width,atlas:a.normal,albedoRoughness:a.tint}));
 return avatar;
}
