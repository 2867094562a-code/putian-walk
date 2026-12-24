// A scene-local irradiance atlas for static luminaires. One filtered sample,
// including low mode; no realtime shadow maps, extra meshes or global exposure.
// R = court lanterns (dusk); G = hall coverage; B = gallery entrance & tables.
export function guanghuaRelight(T,group,low,hall,stoneLamps,pendants,gateLamps=[]) {
  const size=low?128:256, data=new Uint8Array(4*size*size);
  const minX=-41,minZ=-68,width=66,depth=104,front=hall.entry;
  const fade=(a,b,v)=>T.MathUtils.smoothstep(v,a,b);
  const fall=(x,z,cx,cz,rx,rz)=>{
    const s=((x-cx)/rx)**2+((z-cz)/rz)**2;
    return s>=1?0:(1-s)**2*(1-.37*s);
  };
  const rect=(x,z,x0,x1,z0,z1,margin)=>fade(x0,x0+margin,x)*(1-fade(x1-margin,x1,x))*fade(z0,z0+margin,z)*(1-fade(z1-margin,z1,z));
  for(let iz=0;iz<size;iz++)for(let ix=0;ix<size;ix++) {
    const x=minX+width*(ix+.5)/size,z=minZ+depth*(iz+.5)/size;
    let court=0,room=0,gallery=0;
    for(const [cx,,cz,k] of stoneLamps) {
      // Lighting starts beside the plinth, not on top of the lantern itself.
      // Offset toward the walkable paving; no contribution after the radius.
      court+=.44*fall(x,z,cx-.34*Math.sign(cx),cz,2.6+1.28*k,2.1+1.48*k);
    }
    for(const [cx,,cz] of pendants) {
      const pitch=hall.H&&cz<-28;
      court+=(pitch?.69:.52)*fall(x,z,cx,cz+.62,pitch?4.25:3.91,pitch?5.1:3.71);
    }
    for(const [cx,,cz] of gateLamps) court+=.76*fall(x,z,cx,cz,2.77,4.72);
    // Corridor segment between the two stone-workroom doors; inward-facing slots.
    gallery+=.74*fall(x,z,-26.40,-6.52,3.68,2.40)+.74*fall(x,z,-26.40,-.75,3.68,2.48);
    gallery+=.63*fall(x,z,-30.63,-.52,4.20,4.10)+.42*fall(x,z,-31.35,-6.26,4.45,2.92);
    gallery*=rect(x,z,-40.1,-24.56,-9.86,2.62,.56);
    // Side bays remain lit on entry during the day and are a little warmer at night.
    for(const cx of [-6.37,6.37])for(const cz of [front-3.02,front-8.31,front-13.82])
      room+=(cx<0?.39:.32)*fall(x,z,cx,cz,5.86,4.96);
    room+=.47*fall(x,z,-10.36,front-8.31,4.40,4.86);
    room+=.30*fall(x,z,0,front-12.15,6.70,4.33);
    room*=rect(x,z,-13.20,13.20,hall.back+.21,front+.08,.49);
    for(const cx of [-7.47,0,7.47]) {
      // Keep the light through each doorway, but not through its adjacent brick.
      const open=1-fade(.92,1.58,Math.abs(x-cx));
      room+=.57*fall(x,z,cx,front+.12,4.28,4.29)*(z>front-.74?open:1);
    }
    for(const sign of [-1,1])
      room+=.49*fall(x,z,sign*12.18,front-6.49,2.80,2.78)*(Math.abs(x)<12.91?1:1-fade(.84,1.55,Math.abs(z-front+6.49)));
    const j=(iz*size+ix)*4;
    data[j]=Math.min(255,Math.round(court*255));
    data[j+1]=Math.min(255,Math.round(room*255));
    data[j+2]=Math.min(255,Math.round(gallery*255));
    data[j+3]=255;
  }
  const map=new T.DataTexture(data,size,size);
  map.name='广化寺 / 局部灯光与门廊间接光';map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  const phase={value:0}, tracked=new Set();
  group.traverse(o=>{
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      if(!m||!(m.isMeshLambertMaterial||m.isMeshStandardMaterial)||m.transparent||tracked.has(m))continue;
      tracked.add(m);m.guanghuaIrradiance=map; // Reuse the normal scene texture disposal path.
      const prior=m.onBeforeCompile,oldKey=m.customProgramCacheKey,key=oldKey.call(m);
      m.customProgramCacheKey=()=>key+'|guanghua-receiver-v1';
      m.onBeforeCompile=(s,r)=>{
        prior.call(m,s,r);
        s.uniforms.ghIrradiance={value:map};s.uniforms.ghDusk=phase;
        s.vertexShader='varying vec3 ghWorld;\n'+s.vertexShader.replace('#include <project_vertex>',`
          #include <project_vertex>
          vec4 ghM=vec4(transformed,1.);
          #ifdef USE_BATCHING
            ghM=batchingMatrix*ghM;
          #endif
          #ifdef USE_INSTANCING
            ghM=instanceMatrix*ghM;
          #endif
          ghWorld=(modelMatrix*ghM).xyz;
        `);
        s.fragmentShader='varying vec3 ghWorld; uniform sampler2D ghIrradiance; uniform float ghDusk;\n'+s.fragmentShader.replace('#include <aomap_fragment>',`
          #include <aomap_fragment>
          if(ghWorld.y<4.72&&ghWorld.y>-.19 && ghWorld.x>-41. && ghWorld.x<25. && ghWorld.z>-68. && ghWorld.z<36.) {
            vec3 pool=texture2D(ghIrradiance,(ghWorld.xz-vec2(-41.,-68.))/vec2(66.,104.)).rgb;
            float faceUp=max(0.,dot(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz)));
            float fallH=1.-smoothstep(.31,2.34,ghWorld.y);
            float roomH=1.-smoothstep(1.46,4.72,ghWorld.y);
            float weight=ghDusk*ghDusk;
            vec3 court=vec3(.64,.425,.234)*pool.r*weight*fallH*(.49+.51*faceUp);
            vec3 hall=vec3(.42,.326,.226)*pool.g*(.78+.22*weight)*roomH*(.60+.40*faceUp);
            vec3 work=vec3(.41,.359,.282)*pool.b*(.82+.18*weight)*roomH*(.68+.32*faceUp);
            reflectedLight.indirectDiffuse+=diffuseColor.rgb*(court+hall+work);
          }
        `);
      };
    }
  });
  // Emissive cores have the same dusk clock as their projected light.
  const n=stoneLamps.length, coreMat=new T.MeshBasicMaterial({color:0x9c8151});
  const cores=new T.InstancedMesh(new T.BoxGeometry(1,1,1),coreMat,n), xform=new T.Object3D();
  stoneLamps.forEach(([x,y,z,k],i)=>{
    xform.position.set(x,y,z);xform.scale.set(.535*k,.624*k,.535*k);xform.updateMatrix();cores.setMatrixAt(i,xform.matrix);
  });
  cores.name='塔院 / 原石灯的灯芯';
  group.add(cores);
  const before=new T.Color(0xa58b63),after=new T.Color(0xffd7a0);
  return t=>{phase.value=t;coreMat.color.copy(before).lerp(after,t*.87);};
}
