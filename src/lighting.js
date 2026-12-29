import {lightWash} from './scenes/architectural-light.js';
import {localReflections} from './materials/v18-site-reflection.js';
import {bankContact} from './materials/bank-contact.js';

// One in-memory solar clock for the active tab. It starts at the first visit,
// not on the atlas. Entering a different location or toggling LOD never resets it.
const PERIOD=720;
let epoch, testSecond=null, lockedTime=null;
// A fixed sun follows the visitor through LOD changes and transit. Resume
// from the selected hour so returning to the cycle never flashes the sky.
export function chooseSun(seconds){
 if(Number.isFinite(seconds))lockedTime=wrap(seconds);
 else if(lockedTime!==null){
  epoch=performance.now()*.001-lockedTime;
  lockedTime=null;
 }
}
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u)};
const wrap=x=>((x%PERIOD)+PERIOD)%PERIOD;
const sample=()=>wrap(testSecond??lockedTime??(performance.now()*.001-epoch));
const places={
 // Bounce: [x,y,z,peak intensity,range]. Sky shafts: [x,y,z,length,spread].
 mazu:{bounce:[0,5.4,-11.2,22,10],sky:[[-7,.05,12,17,2.4],[5,.05,16,14,1.9],[7.8,2.45,-1.7,17,2.7]],lamps:[[-2.2,3.2,13.68,3.16,1.38],[2.2,3.2,13.68,3.16,1.38],[-3.72,8.07,-7.64,5,1.87],[3.72,8.07,-7.64,5,1.87],[-2.15,7.95,-13.45,4.89,1.6],[2.15,7.95,-13.45,4.89,1.6]],mist:[[-22,.15,4,42,3.8],[23,.9,-21,48,3.5]]},
 xinghua:{bounce:[0,3,3,13,7.6],sky:[[-4,.03,12.76,9,1.21],[3.6,.03,11.3,9,1.16],[-2,.03,-13,15,2]],lamps:[[-3.12,4,11.69,3.91,1.33],[3.12,4,11.85,3.91,1.33],[0,3.86,-9.6,3.82,1.45]],mist:[[-6.3,1.4,-15,21,3]]},
 guanghua:{bounce:[0,5.3,-47.6,30,11.3],sky:[[-4,.03,16,19,2.74],[4.66,.08,9,17,1.46],[4,.3,-12,16,2.32]],lamps:[[-5.394,2.14,21.671,2.1,1.18],[5.394,2.14,21.671,2.1,1.18]],mist:[[-13,.85,-9,18,4],[12,1.9,-28,24,4]]},
 shaolin:{bounce:[0,8.35,-33.7,32,12.2],sky:[[-3,.07,21.7,15,2.22],[4.1,.1,17,16,1.74],[-5,3.6,-7.2,15,2.6]],lamps:[[-2.899,2.15,24.113,2.1,1.14],[2.899,2.15,24.113,2.1,1.14]],mist:[[-14,2,-5.7,25,3.9],[17,3.5,-14,31,5.1]]},
 jiulihu:{bounce:[13.8,3.37,30.77,6.2,5.3],sky:[[1.8,-.25,-8.7,19,2.84],[6.68,-.46,-5.13,15.2,1.58],[1,.24,7.3,13,1.22],[-13.8,1,18,18,1.7]],lamps:[[14.35,3.33,31,1.22,1],[14.35,3.33,37,1.22,1],[-18.35,3.33,37,1.22,1]],mist:[[3.9,.45,-12.3,15,3.64],[-3.4,.09,-6,9,2.34],[12.35,1.2,-17.4,19,2.64]]},
 mulan:{bounce:[10,3.13,24.5,12,8.5],sky:[[2,-.71,-7.2,16,3.15],[6.4,-1.13,-13.6,15,2.23],[-.7,-.57,-26.6,21,2.85]],lamps:[[10,3.24,24,3.18,1.92],[10,3.24,30,3.18,1.92],[4,3.24,24,3.18,1.92],[16,3.24,24,3.18,1.92]],mist:[[.82,-.37,-13,31,4],[4,-.23,-26.7,37,5.8]]}
};

// Metre-space eave envelopes measured against the authored scene, not player
// positions. These approximate the opaque roofs without a second render pass.
// [center X, height, center Z, half width, half depth]; edges are a soft penumbra.
const roofs={
 mazu:[[0,9.83,-15,18.75,11.02],[0,4.52,13.3,4.6,1.67],[0,6.91,-33.5,11.86,3.38],[-15.55,3.99,9.97,2.24,2.13],[15.55,3.99,9.97,2.24,2.13]],
 xinghua:[[0,5.55,26.72,18.42,4.19],[0,3.18,0,3.97,6.21],[-16.5,3.39,0,5.56,21.03],[16.5,3.39,0,5.56,21.03],[0,3.18,-21.95,10.96,2.6]],
 guanghua:[[0,6.12,-44.46,15.74,11.31],[-1.65,5.28,30.05,4.81,1.79],
   [20.49,3.97,3,1.42,27.5],[-20.49,3.97,-17.265,1.42,7.235],
   [-20.49,3.97,16.745,1.42,13.755],[-30.48,3.89,-3.51,11.76,7.82]],
 shaolin:[[0,17.89,-36.65,15.16,10.86],[0,13.07,-25.76,18.74,4.22],[0,9.18,4,10.38,2.85]],
 jiulihu:[[-2,5.68,34.81,3.12,3.05]],
 mulan:[[10,3.91,27,9.43,5.23]]
};
const palette={
 mazu:[0x6da3cf,0xffccb3,0xaabbd0],
 xinghua:[0x82a8c6,0xeac6b4,0xc0c6d1],
 guanghua:[0x82a9c8,0xd7bebe,0xb5c4d2],
 shaolin:[0x769fc7,0xc8b2bc,0xa6b8cf],
 jiulihu:[0x72a3bd,0xacc2c1,0x91afc8],
 mulan:[0x79a8c4,0xd6c4ac,0xadbdca]
};
// Air density follows the scenery: a humid coastal inlet and forest valley
// scatter more than open river banks or a sheltered paved street.
const atmosphere={
 mazu:{beam:.50,bank:.78},xinghua:{beam:.30,bank:.49},guanghua:{beam:.47,bank:.62},
 shaolin:{beam:.50,bank:.70},jiulihu:{beam:.57,bank:1.04},mulan:{beam:.19,bank:.58}
};
// Art-direction presets, not meteorological measurements. Coastal light
// stays cool and punchier, the gorge remains diffuse, and enclosed stone
// courts receive daylight bounce without the previous uniform amber wash.
const optics={
 mazu:{sun:1.75,sky:1.55,moon:.31,fill:.87,air:.87,sunTint:0xfff9ef,bounce:0xffc686,ground:0xb6b8b2,water:0xc2d8e6,azimuth:-.58,cloud:.51},
 xinghua:{sun:1.60,sky:1.65,moon:.27,fill:1.10,air:.81,sunTint:0xfffaf4,bounce:0xffcda0,ground:0xbfb5a7,water:0xc7d6df,azimuth:-.46,cloud:.27},
 guanghua:{sun:1.64,sky:1.62,moon:.27,fill:1.11,air:.86,sunTint:0xfffaf3,bounce:0xffd0a6,ground:0xb9b8ad,water:0xc7d6df,azimuth:.53,cloud:.35},
 shaolin:{sun:1.59,sky:1.65,moon:.27,fill:1.09,air:.87,sunTint:0xfffaf4,bounce:0xffcba2,ground:0xb9b6aa,water:0xc3d4de,azimuth:.58,cloud:.37},
 jiulihu:{sun:1.18,sky:1.86,moon:.24,fill:1.06,air:.82,sunTint:0xf2f9ff,bounce:0xffc48f,ground:0xa6b8a5,water:0xb7d2ce,azimuth:-.34,cloud:.69},
 mulan:{sun:1.64,sky:1.69,moon:.28,fill:1.05,air:.76,sunTint:0xf9fcf6,bounce:0xffcf9a,ground:0xb9bdb0,water:0xcbd6d6,azimuth:.65,cloud:.48}
};
const declRoof=`uniform vec3 roofLightDir;
 float roofEdge(vec2 q,vec4 rect,float softness){
   vec2 d=abs(q-rect.xy)-rect.zw;
   return 1.-smoothstep(-softness,softness,max(d.x,d.y));
 }`;
function roofCode(rows){
 const gl=n=>Number(n).toFixed(4);
 return declRoof+`vec2 roofShade(vec3 p){
   vec2 k=vec2(0.);
   vec2 raySlope=roofLightDir.xz/max(.38,roofLightDir.y);
   ${rows.map(([x,y,z,w,d])=>`{
     float rise=${gl(y)}-p.y;
     if(rise>.055 && rise<16.){
       vec4 rect=vec4(${gl(x)},${gl(z)},${gl(w)},${gl(d)});
       float below=smoothstep(.055,.54,rise);
       k=max(k,below*vec2(roofEdge(p.xz,rect,.56),
         roofEdge(p.xz+raySlope*rise,rect,.54+.054*rise)));
     }
   }`).join('')}
   return k;
 }`;
}

// The street has multiple local downlights and shop lights. Keep the
// lighting equation in a loop instead of expanding an entire PBR evaluation
// per lamp in every surface program. Shadow/cookie samplers still need
// constant indices, so retain Three's original loops for those variants.
export function streetLightLoops(chunk){
 return chunk.replace(/#pragma unroll_loop_start\s+for\s*\(\s*int i = 0; i < NUM_(POINT|SPOT)_LIGHTS;[\s\S]*?#pragma unroll_loop_end/g,(original,type)=>{
  const spot=type==='SPOT',light=spot?'spotLight':'pointLight';
  const guarded=spot?'NUM_SPOT_LIGHT_SHADOWS > 0 || NUM_SPOT_LIGHT_MAPS > 0':'NUM_POINT_LIGHT_SHADOWS > 0';
  return [
   '#if '+guarded,
   original,
   '#else',
   'for (int lamp = 0; lamp < NUM_'+type+'_LIGHTS; ++lamp) {',
   '  '+light+' = '+light+'s[lamp];',
   '  get'+(spot?'Spot':'Point')+'LightInfo('+light+', geometryPosition, directLight);',
   '  if (!directLight.visible) continue;',
   '  RE_Direct(directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight);',
   '}',
   '#endif'
  ].join('\n');
 });
}

// Occlude the directional key and sky separately, then apply a gentle
// highlight shoulder to the reflected layers. Emissives and water remain separate.
function shelterMaterials(T,group,id,code,roofLightDir,site,contact){
 const hasContact=!!contact.map.value;
 const contactCode=hasContact?`uniform sampler2D bankGrounding;
 uniform vec4 bankAtlasArea;
 float grounding(vec3 p){
   vec2 q=(p.xz-bankAtlasArea.xy)*bankAtlasArea.zw;
   if(any(lessThan(q,vec2(0.)))||any(greaterThan(q,vec2(1.))))return 0.;
   vec2 f=texture2D(bankGrounding,q).rg;
   float floorY=-2.7+(f.y/max(f.x,.001))*15.3;
   return f.x*(1.-smoothstep(.17,.61,abs(p.y-floorY)));
 }`:'';
 const wash=lightWash(id),lanternLevel={value:0};
 const tracked=new Set(),restore=[];
 const lights=T.ShaderChunk.lights_fragment_begin;
 const chunk=(id==='xinghua'?streetLightLoops(lights):lights).replace(
  'getDirectionalLightInfo( directionalLight, directLight );',
  'getDirectionalLightInfo( directionalLight, directLight );\n'+
  'directLight.color *= (1.0-0.88*roofOcclusion.y)*(1.0-0.23*roofOcclusion.x);'
 );
 group.traverse(o=>{
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m||!(m.isMeshLambertMaterial||m.isMeshStandardMaterial)||tracked.has(m))continue;
   tracked.add(m);
   const fn=m.onBeforeCompile,priorKey=m.customProgramCacheKey,baseKey=m.customProgramCacheKey();
   m.onBeforeCompile=(shader,renderer)=>{
     fn.call(m,shader,renderer);
     shader.uniforms.roofLightDir=roofLightDir;
     if(hasContact){shader.uniforms.bankGrounding=contact.map;shader.uniforms.bankAtlasArea=contact.area;}
     if(wash){
       shader.uniforms.lanternLevel=lanternLevel;
       shader.fragmentShader=wash+'\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         if(lanternLevel>.0001)outgoingLight+=lanternLevel*courtWash(shelterPosition,diffuseColor.rgb);
         #include <opaque_fragment>
       `);
     }
     shader.vertexShader='varying vec3 shelterPosition;\n'+shader.vertexShader.replace('#include <project_vertex>',`
       #include <project_vertex>
       vec4 shelterLocal=vec4(transformed,1.);
       #ifdef USE_BATCHING
         shelterLocal=batchingMatrix*shelterLocal;
       #endif
       #ifdef USE_INSTANCING
         shelterLocal=instanceMatrix*shelterLocal;
       #endif
       shelterPosition=(modelMatrix*shelterLocal).xyz;
     `);
     shader.fragmentShader='varying vec3 shelterPosition;\n'+code+'\n'+contactCode+'\n'+shader.fragmentShader
       .replace('#include <lights_fragment_begin>',`
         vec2 roofOcclusion=roofShade(shelterPosition);
         ${chunk}
         #if defined( RE_IndirectDiffuse )
           irradiance *= 1.-${(.225/site.fill).toFixed(4)}*roofOcclusion.x;
         #endif
       `).replace('#include <aomap_fragment>',`
         #include <aomap_fragment>
         ${hasContact?`
         float footing=grounding(shelterPosition);
         reflectedLight.directDiffuse *= 1.-.41*footing;
         reflectedLight.indirectDiffuse *= 1.-.78*footing;
         `:''}
         // Soft shoulder only on reflected light; emissive writing, button
         // lamps, photos and overlays retain their original appearance.
         reflectedLight.indirectSpecular *= 1.-.34*roofOcclusion.x;
         vec3 reflection=reflectedLight.directDiffuse+reflectedLight.indirectDiffuse+reflectedLight.directSpecular+reflectedLight.indirectSpecular;
         float peak=max(max(reflection.r,reflection.g),reflection.b);
         float tail=max(0.,peak-.76);
         float response=(.76+tail/(1.+.55*tail))/max(.76,peak);
         reflectedLight.directDiffuse*=response;
         reflectedLight.indirectDiffuse*=response;
         reflectedLight.directSpecular*=response;
         reflectedLight.indirectSpecular*=response;
       `);
   };
   m.customProgramCacheKey=()=>baseKey+'-shelter-v16-'+id+(hasContact?'-bank':'');
   m.needsUpdate=true;
   restore.push(()=>{m.onBeforeCompile=fn;m.customProgramCacheKey=priorKey;m.needsUpdate=true});
  }
 });
 return {n:tracked.size,lanternLevel,dispose(){restore.forEach(fn=>fn())}};
}

// Each walk occupies a bounded court, valley or waterfront. Keep the sun
// projection in scene coordinates so walking never shifts the shadow grid.
const courts={
 mazu:[-14,7,-15,61],xinghua:[0,6,5,52],guanghua:[-5,9,-17,58],
 shaolin:[2,8,-15,57],jiulihu:[0,10,-3,53],mulan:[0,0,-31,71]
};
function courtyardLight(T,D,group,id,low){
 const [x,y,z,r]=courts[id]||courts.mazu;
 D.target.position.set(x,y,z);
 if(low)return;
 const shadow=D.shadow,res=2048,texel=2*r/res;
 D.castShadow=true;shadow.autoUpdate=false;shadow.needsUpdate=true;
 shadow.mapSize.set(res,res);
 Object.assign(shadow.camera,{left:-r,right:r,bottom:-r,top:r,near:1,far:r*3.7});
 shadow.camera.updateProjectionMatrix();
 shadow.normalBias=.96*texel;
 shadow.bias=-.53*texel/shadow.camera.far;
 // Scope opaque depth programs to this visit. The renderer's default
 // shadow material otherwise retains a variant for every combination
 // of lanterns, cabin lights, instances and vertex attributes encountered.
 const depthPass=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
 group.traverse(o=>{
   if(!o.isMesh||o.userData.distant)return;
   const m=o.material;
   if(!m||m.transparent||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial))return;
   o.receiveShadow=true;
   o.castShadow=true;
   if(!o.customDepthMaterial&&!m.alphaTest&&!m.alphaHash&&!m.displacementMap&&!m.clipShadows){
     o.customDepthMaterial=depthPass;
   }
   if((m.map||m.alphaMap)&&!m.alphaTest&&!m.alphaHash&&!m.displacementMap){
     // Opaque casters share a depth material within this scene. A stale
     // map uniform can re-upload the previous scene's disposed paving image.
     // Fully opaque depth needs only geometry. Preserve any cutout maps.
     const previous=o.onBeforeShadow;
     o.onBeforeShadow=function(renderer,scene,camera,shadow,geometry,depth,group){
       previous.call(this,renderer,scene,camera,shadow,geometry,depth,group);
       if(depth?.isMeshDepthMaterial&&!depth.alphaTest&&!depth.alphaHash){
         depth.map=null;depth.alphaMap=null;
       }
     };
   }
 });
 return depthPass;
}

function makeSky(T,low,site) {
 const u={zenith:{value:new T.Color()},horizon:{value:new T.Color()},ray:{value:new T.Vector3()},
   dusk:{value:0},dark:{value:0},phase:{value:0},humidity:{value:site.cloud}};
 const mat=new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthTest:true,depthWrite:false,
  vertexShader:`
    varying vec3 skyDir;
    void main(){
      skyDir=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_Position.z=gl_Position.w*.999995;
    }`,
  fragmentShader:`
    varying vec3 skyDir;
    uniform vec3 zenith,horizon,ray;
    uniform float dusk,dark,phase,humidity;
    float hashSky(vec2 p){
      vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float vapour(vec2 p){
      vec2 i=floor(p),t=fract(p); t=t*t*(3.-2.*t);
      return mix(mix(hashSky(i),hashSky(i+vec2(1.,0.)),t.x),
                 mix(hashSky(i+vec2(0.,1.)),hashSky(i+1.),t.x),t.y);
    }
    void main(){
      vec3 v=normalize(skyDir);
      float y=max(0.,v.y);
      float mu=dot(v,ray);
      float rim=1.-smoothstep(0.,.65,y);
      vec3 c=mix(horizon,zenith,sqrt(smoothstep(-.02,.92,y)));
      c+=vec3(.20,.052,.025)*(dusk*rim*max(mu,0.));
      vec2 wind=vec2(sin(phase),1.-cos(phase));
      vec2 st=v.xz*vec2(1.56,2.9)/max(.085,y+.074)+wind;
      float mass=.52*vapour(st)+.28*vapour(st*2.12+wind*.2)+.14*vapour(st*4.55)+.06*vapour(st*10.05);
      float cover=smoothstep(.47,.71,mass)*smoothstep(.015,.29,y);
      vec3 lit=mix(vec3(.98,.98,.96),vec3(1.,.65,.42),dusk);
      c=mix(c,mix(lit,horizon,.76*smoothstep(.61,.81,mass)),cover*(.47+.59*humidity)*(1.-.986*dark));
      float disk=smoothstep(.99934,.99965,mu);
      float aureole=.14*pow(max(mu,0.),30.)+.33*pow(max(mu,0.),174.);
      c+=vec3(1.,.823,.56)*(1.-dark)*(disk*2.+aureole);
      float moon=smoothstep(.99951,.99972,-mu);
      c+=vec3(.59,.77,1.)*dark*(moon+pow(max(-mu,0.),130.)*.088);
      // Broken broad haze structures above the skyline, not a fog blanket
      // over architecture. One existing sky draw, bounded cost on phones.
      vec2 lay=vec2(dot(v.xz,vec2(.73,.68)),dot(v.xz,vec2(-.68,.73)))/(.54+y);
      float bank=sin(9.8*lay.x+sin(7.5*lay.y+.24*phase))+
                 .61*sin(14.8*lay.y+3.1*lay.x-.3*phase);
      ${low?'':`bank+=.24*sin(19.2*lay.x-9.7*lay.y)+.16*cos(20.1*lay.y+6.1*lay.x);`}
      float cloudSoft=smoothstep(.48,1.56,bank)*smoothstep(.056,.249,y);
      vec3 overcast=mix(vec3(.74,.82,.84),vec3(.82,.71,.64),dusk*.59);
      c=mix(c,overcast,humidity*.37*cloudSoft*(1.-dark));
      ${low?'':`
      // Sparse fixed stars on the celestial dome. No HDR texture or video.
      vec2 uv=103.*v.xz/(1.+y);
      vec2 cell=floor(uv);
      vec2 p=fract(vec2(cell.x*.1031,cell.y*.11369));
      p+=dot(p,p.yx+33.33);
      float n=fract((p.x+p.y)*p.x);
      float r=length(fract(uv)-vec2(.26+.47*fract(n*40.),.26+.5*fract(n*132.)));
      c+=vec3(.44,.62,.81)*smoothstep(.955,1.,n)*(1.-smoothstep(.018,.119,r))*dark*smoothstep(.04,.34,y);
      // A restrained high cirrus layer. The phase returns exactly at 12 min.
      vec2 a=v.xz/(.12+y);
      float band=sin(a.x*4.6+.75*sin(a.y*4.53+phase)+phase)+.39*sin(a.x*10.4+a.y*2.7);
      float cloud=.189*smoothstep(.6,1.35,band)*smoothstep(.06,.3,y)*(1.-dark);
      c=mix(c,horizon,cloud);
      `}
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`
 });
 const mesh=new T.Mesh(new T.SphereGeometry(160,low?18:32,low?10:17),mat);
 mesh.name='天际 · 日月星空';mesh.frustumCulled=false;mesh.renderOrder=4000;
 return {mesh,u};
}

// One depth-tested draw for all translucent shafts, lantern cones and local
// banks of mist. These are deliberately stylised camera-facing volumes,
// not expensive ray marching, dynamic occlusion maps or a fullscreen filter.
function makeAir(T,place,sockets,low,code,roofLightDir,airProfile) {
 const pos=[],meta=[],tone=[],uv=[],index=[],colour=new T.Color();
 function add(x,y,z,length,radius,kind,alpha,hex){
   let i=pos.length/3;colour.set(hex);
   for(const [side,h] of [[-1,0],[1,0],[-1,1],[1,1]]){
     pos.push(x,y,z);meta.push(kind,length,radius,alpha);
     tone.push(colour.r,colour.g,colour.b);uv.push(side,h)
   }
   index.push(i,i+1,i+2,i+1,i+3,i+2);
 }
 let shafts=0;
 for(const [x,y,z,L,R] of place.sky.slice(0,low?1:2)){
    add(x,y,z,L,R,0,.079*airProfile.beam,0xf6f5ee);shafts++;
 }
 const lamps=[...place.lamps,...sockets].slice(0,low?6:11);
 for(const [x,y,z,L,R,hex=0xffaa44] of lamps)add(x,y-L,z,L,R,1,.149,hex);
 for(const [x,y,z,w,h] of place.mist.slice(0,low?1:3))add(x,y,z,h,w*.5,2,.073*airProfile.bank,0xd1e4dc);
 const g=new T.BufferGeometry();
 for(const [k,l,n] of [['position',pos,3],['profile',meta,4],['tint',tone,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(l,n));
 g.setIndex(index);
 const u={direction:roofLightDir,roofLightDir,solarVeil:{value:0},dark:{value:0},lamps:{value:0},gold:{value:0},clock:{value:0}};
 const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthTest:true,depthWrite:false,uniforms:u,
   blending:T.AdditiveBlending,vertexShader:`
    attribute vec4 profile;
    attribute vec3 tint;
    uniform vec3 direction;
    uniform float gold,dark,lamps,solarVeil;
    varying vec2 vUV;
    varying vec4 pigment;
    varying float kind;
    varying vec3 veilPoint;
    void main(){
      vUV=uv;kind=profile.x;
      bool solar=kind<.5;
      bool mist=kind>1.5;
      float radius=profile.z;
      vec3 dir=solar?direction:vec3(0.,1.,0.);
      vec3 axis=dir*profile.y;
      vec3 toEye=cameraPosition-(position+axis*.5);
      float distanceFade=smoothstep(1.6,4.8,length(toEye));
      vec3 across=cross(dir,toEye);
      across/=max(length(across),.001);
      float opening=mist?1.:mix(1.,solar?.48:.1,uv.y);
      vec3 pt=position+axis*uv.y+across*(uv.x*radius*opening);
      float strength=profile.w*distanceFade;
      vec3 c=tint;
      if(solar){
        // A ray seen near the light direction is more visible; perpendicular
        // noon views retain air rather than painting white stripes over the landscape.
        float forward=max(0.,dot(normalize(pt-cameraPosition),direction));
        strength*=solarVeil*(.31+.69*pow(forward,2.4));
        c=mix(tint,vec3(1.,.78,.57),gold*.49);
      }else if(mist){
        strength*=mix(1.,.54,dark);c=mix(tint,vec3(.26,.5,.9),dark);
      }else strength*=lamps;
      pigment=vec4(c,strength);veilPoint=pt;
      gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
    }`,
   fragmentShader:`
    varying vec2 vUV;
    varying vec4 pigment;
    varying float kind;
    varying vec3 veilPoint;
    uniform float clock;
    ${code}
    void main(){
      if(pigment.a<.0004)discard;
      float lateral=1.-smoothstep(.02,1.,abs(vUV.x));
      float body=smoothstep(0.,kind<.5?.24:.18,vUV.y);
      body*=1.-smoothstep(kind>.5&&kind<1.5?.88:.51,1.,vUV.y);
      float grain=1.;
      if(kind>1.5){
        float by=vUV.y-.39-.055*sin(7.*vUV.x+clock);
        body*=1.-smoothstep(.04,.44,abs(by));
        grain=.74+.25*sin(8.*vUV.x+clock*.5);
      }else if(kind<.5)grain=.79+.145*sin(vUV.x*16.+clock)+.055*cos(vUV.x*41.-clock*.5);
      float airAccess=1.;
      if(kind<.5){
        vec2 cover=roofShade(veilPoint);
        airAccess=1.-max(cover.x,cover.y);
      }else if(kind>1.5)airAccess=1.-roofShade(veilPoint).x;
      float alpha=pigment.a*lateral*body*grain*airAccess;
      gl_FragColor=vec4(pigment.rgb,alpha);
      #include <colorspace_fragment>
    }`
 });
 mat.forceSinglePass=true;
 const mesh=new T.Mesh(g,mat);mesh.name='庭院 • 树隙光与灯下薄雾';mesh.frustumCulled=false;mesh.renderOrder=4;
 return {mesh,u,shafts,beams:lamps.length};
}

// Water is painted by a separate animation shader. Colour-grade its final
// surface *after* the foam is mixed, without touching motion or interactive signs.
function waterLight(group,id,T) {
 const multiplier={value:new T.Color(0xffffff)},restore=[],seen=new Set(),glints=[];
 if(['mazu','mulan','jiulihu'].includes(id))group.traverse(o=>{
   const m=o.material;
   if(!m?.isMeshBasicMaterial||o.userData.waterLamps||m.userData.waterLamps||seen.has(m))return;
   const key=m.customProgramCacheKey?.()||'';
   if(key.startsWith('putian-current-')){
     const fn=m.onBeforeCompile,priorKey=m.customProgramCacheKey;
     m.onBeforeCompile=(s,r)=>{
        fn.call(m,s,r);s.uniforms.tideLight=multiplier;
        s.fragmentShader='uniform vec3 tideLight;\n'+s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=tideLight;\n#include <opaque_fragment>');
     };
     m.customProgramCacheKey=()=>key+'-solar';m.needsUpdate=true;
     restore.push(()=>{m.onBeforeCompile=fn;m.customProgramCacheKey=priorKey;m.needsUpdate=true});
     seen.add(m)
   }else if(m.color&&(o.userData.waterSpecular||(o.isInstancedMesh&&o.instanceColor&&o.geometry?.type==='BoxGeometry'&&o.count>=36))){
     const c=m.color.clone();
     glints.push([m,c]);restore.push(()=>m.color.copy(c));seen.add(m)
   }
 });
 return {n:seen.size,grade(c){multiplier.value.copy(c);for(const [m,base] of glints)m.color.copy(base).multiply(c)},dispose(){restore.forEach(fn=>fn())}};
}

export function createLighting(T,world,avatar,{id,low=false,reduced=false}={}){
 if(epoch==null)epoch=performance.now()*.001-104;
 let ended=false,seconds=0,night=0,lamps=0,altitude=0,lastMap=-Infinity,lastSun=-Infinity;
 const node=new T.Group();node.name='昼夜 • 12 分钟';
 const floor=avatar.fog??{color:0xc2dedc,near:31,far:113};
 const site=optics[id]??optics.mazu;
 const base=places[id]||places.mazu,observed=avatar.templeBounce;
 const place=Array.isArray(observed)&&observed.length===5&&observed.every(Number.isFinite)?{...base,bounce:observed,lamps:[]}:base;
 const H=new T.HemisphereLight(),D=new T.DirectionalLight(),bounce=new T.PointLight(site.bounce,0,place.bounce[4],2);
 bounce.position.fromArray(place.bounce);
 const sockets=[],position=new T.Vector3();
 avatar.group.updateWorldMatrix(true,true);
 avatar.group.traverse(o=>{
  const b=o.userData.beam;
  if(!b||!(b.height>0)||!(b.radius>0))return;
  o.getWorldPosition(position);
  sockets.push([...position.toArray(),b.height,b.radius,b.color??0xffbd63])
 });
 const roofLightDir={value:new T.Vector3(0,1,0)},cover=roofCode(roofs[id]||roofs.mazu);
 const depthPass=courtyardLight(T,D,avatar.group,id,low);
 const contact=bankContact(T,avatar,id,low);
 const shelter=shelterMaterials(T,avatar.group,id,cover,roofLightDir,site,contact);
 const reflections=localReflections(T,avatar.group,site,(palette[id]||palette.mazu)[0],low);
 const density=atmosphere[id]??atmosphere.mazu;
 const sky=makeSky(T,low,site),air=makeAir(T,place,sockets,low,cover,roofLightDir,{beam:density.beam*site.air,bank:density.bank*site.air}),water=waterLight(avatar.group,id,T);
 node.add(sky.mesh,air.mesh,H,D,D.target,bounce);world.add(node);
 const oldFog=world.fog,oldBg=world.background;
 const fog=world.fog=new T.Fog(floor.color,floor.near,floor.far);
 const bg=world.background=new T.Color();
 const [azure,afterglow,early]=palette[id]||palette.mazu;
 const c={
   day:new T.Color(avatar.sky??0xc8e6e5).lerp(new T.Color(azure),.68),dusk:new T.Color(0x767fa2),night:new T.Color(0x0b1936),
   clear:new T.Color(floor.color),amberHaze:new T.Color(afterglow),dawn:new T.Color(early),haze:new T.Color(0x293950),
   cream:new T.Color(site.sunTint),amber:new T.Color(0xf9d9b8),moon:new T.Color(0xbbccee),
   white:new T.Color(0xf6faff),earth:new T.Color(site.ground),earthDark:new T.Color(0x8c8d9f),
   waterDay:new T.Color(0xffffff),waterGold:new T.Color(0xffefe3),waterNight:new T.Color(site.water).multiplyScalar(.57),grade:new T.Color()
 };
 const ray=sky.u.ray.value,azimuth=new T.Vector3(0,1,0);
 function update(cam,storySecond){
   if(ended)return;
   seconds=Number.isFinite(storySecond)?wrap(storySecond):sample();
   const a=seconds*Math.PI/360,h=Math.sin(a),cos=Math.cos(a);
   // Crossing the local horizon is exactly 6:00 and 12:00. Light transitions
   // straddle the crossing, so no frame switches a binary day/night material.
   night=1-smooth(-.21,.085,h);lamps=1-smooth(-.102,.098,h);
   const gold=1-smooth(.015,.42,Math.abs(h));
   ray.set(-cos+.32*h,.91*h,.53*h-.38*cos).normalize().applyAxisAngle(azimuth,site.azimuth);
   altitude=Math.asin(ray.y)*180/Math.PI;
   // The old interpolation turned the key abruptly overhead when dawn or
   // dusk passed its halfway point. Fade each celestial key at the horizon
   // before taking the opposite direction, with hemisphere bounce continuous.
   const moonUp=h<0,comeUp=smooth(0,.35,Math.abs(h));
   // Switch between two fixed shadow projections with a small overlap.
   // The court projection ends before the sand. Moving the light and target
   // together preserves sun direction and keeps the texels stationary.
   if(id==='mazu'&&D.castShadow&&cam){
     const south=cam.position.z>42||(D.target.position.z>0&&cam.position.z>37);
     const z=south?53:courts.mazu[2];
     if(D.target.position.z!==z){
       D.target.position.set(-14,south?3:7,z);D.target.updateMatrixWorld();
       D.shadow.needsUpdate=true;
     }
   }
   D.position.copy(ray).multiplyScalar((moonUp?-1:1)*(courts[id]?.[3]??60)*1.8).add(D.target.position);
   if(D.castShadow){
     // Lock the light grid to the site. Keep the moving banners and dynamic
     // exhibits current without re-rendering depth on every high-Hz frame.
     const now=performance.now();
     if(now-lastMap>=1000/18||Math.abs(seconds-lastSun)>.16){
       D.shadow.needsUpdate=true;lastMap=now;lastSun=seconds;
     }
   }
   D.color.copy(moonUp?c.moon:c.cream).lerp(c.amber,moonUp?0:gold*.53);
   D.intensity=comeUp*(moonUp?site.moon*1.21:site.sun*(low?1.1:1.52)*(1.-.18*gold));
   H.color.copy(c.white).lerp(c.amber,gold*.072).lerp(c.moon,night*.78);
   H.groundColor.copy(c.earth).lerp(c.earthDark,night);
   H.intensity=site.sky-.075*gold-.62*night-(low?.072:.29)*(1.-night);
   bounce.intensity=place.bounce[3]*(.095+.805*lamps);
   bg.copy(c.clear).lerp(cos>0?c.dawn:c.amberHaze,gold*.42).lerp(c.haze,night);
   fog.color.copy(bg);fog.near=floor.near*(1+.13*night);fog.far=floor.far*(1+.12*night-.075*gold);
   sky.u.horizon.value.copy(bg);
   sky.u.zenith.value.copy(c.day).lerp(c.dusk,gold*.54).lerp(c.night,night);
   sky.u.phase.value=reduced?0:a;sky.u.dusk.value=gold*(1-night);sky.u.dark.value=night;
   if(cam)sky.mesh.position.copy(cam.position);
   roofLightDir.value.subVectors(D.position,D.target.position).normalize();
   shelter.lanternLevel.value=lamps;
   air.u.solarVeil.value=smooth(.14,.66,h)*(1-night);
   air.u.gold.value=gold;air.u.lamps.value=lamps;air.u.dark.value=night;air.u.clock.value=reduced?0:8*a;
   water.grade(c.grade.copy(c.waterDay).lerp(c.waterGold,gold*.32).lerp(c.waterNight,night));
   reflections.update(night,gold,Math.atan2(ray.x,ray.z));
   avatar.setNight?.(lamps)
 }
 function snapshot(){
  return {id,cycle:PERIOD,seconds,fixed:lockedTime!==null,shadowSize:D.castShadow?D.shadow.mapSize.x:0,phase:seconds<360?'day':'night',night,lamps,sunAltitude:altitude,beams:air.beams,shafts:air.shafts,
    sky:sky.u.zenith.value.getHexString(),fog:fog.color.getHexString(),low,water:water.n,roofVolumes:(roofs[id]||roofs.mazu).length,shadedMaterials:shelter.n,contactPatches:contact.count,reflectionMaterials:reflections.count,reflectionSize:reflections.size??null,solarKey:D.intensity,skyFill:H.intensity,veil:air.u.solarVeil.value,sockets:sockets.length,nightHook:typeof avatar.setNight==='function'}
 }
 update();
 return {update,snapshot,
   setTestSeconds(t){testSecond=Number.isFinite(t)?wrap(t):null;update();return snapshot()},
   dispose(){
    if(ended)return;ended=true;
    D.shadow.dispose();depthPass?.dispose();water.dispose();shelter.dispose();contact.dispose();reflections.dispose();world.remove(node);world.fog=oldFog;world.background=oldBg;
    for(const obj of [sky.mesh,air.mesh]){obj.geometry.dispose();obj.material.dispose()}
    node.clear()
   }
 }
}
