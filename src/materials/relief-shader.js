// The light rig, the water shaders and the sculpt bakes keep ownership of
// their own maps. This pass adjusts the coordinates at which they are read.

// Unlike an offset of fixed UV length, this works on a narrow window rail,
// a long stair and the rounded profile of a dragon column. Solve the ray
// in metres, then translate it to the different pigment / normal UV charts.
const ray=`
uniform sampler2D ptField;
uniform vec4 ptSurface; // relief (m), mean height, recess shade, fade distance
uniform vec2 ptBounds; // chart width (0 = seamless repeat), gutter
struct PTContact {vec2 uv; vec2 shift; float h;};
PTContact ptTrace(vec3 eye,vec2 uv,vec2 dx,vec2 dy){
 float h=textureGrad(ptField,uv,dx,dy).PT_CHANNEL;
 vec3 sx=dFdx(-eye),sy=dFdy(-eye),n=cross(sx,sy);
 float area=max(length(n),1.e-10);
 n/=area;
 float dist=max(length(eye),.001);
 vec3 v=eye/dist;
 float cosine=max(0.,dot(n,v));
 vec2 offset=vec2(dot(cross(sy,n),v),dot(cross(n,sx),v))/area;
 float depth=ptSurface.x*smoothstep(.068,.245,cosine)/max(.215,cosine);
 depth*=1.-smoothstep(.43*ptSurface.w,ptSurface.w,dist);
 offset*=depth;
 vec2 travel=dx*offset.x+dy*offset.y;
 float weight=smoothstep(.30,1.33,length(offset));
 weight*=min(1.,.037/max(length(travel),.0001));
 // Keep the temple's four padded charts inside their own UV rectangle,
 // including intermediate samples. The outer bevel fades toward zero.
 if(ptBounds.x>0.){
   vec2 p=mod(uv,ptBounds.x);
   vec2 room=mix(vec2(ptBounds.x)-p,p,step(vec2(0.),travel))-ptBounds.y;
   vec2 ratio=room/max(abs(travel),vec2(.0001));
   weight*=clamp(min(ratio.x,ratio.y),0.,1.);
 }
 vec2 shift=vec2(0.);
 if(weight>.001){
   offset*=weight;travel*=weight;
   float previous=1.-h;
   // Stop at the first intersection, then linearly refine the last step.
   for(int i=1;i<=8;i++){
     float t=float(i)*.125;
     float error=1.-textureGrad(ptField,uv-travel*t,dx,dy).PT_CHANNEL-t;
     if(error<=0.){
       float hit=t-.125*(-error)/max(.000001,previous-error);
       shift=offset*hit;
       uv-=travel*hit;
       h=textureGrad(ptField,uv,dx,dy).PT_CHANNEL;
       break;
     }
     previous=error;
   }
 }
 return PTContact(uv,shift,h);
}
`;
const timber=`
 #include <uv_vertex>
 #ifdef USE_INSTANCING
   vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   vec3 axis=abs(normal);
   vec2 span=axis.y>.9?dims.xz:(axis.x>axis.z?dims.zy:dims.xy);
   vec2 phase=fract(instanceMatrix[3].xz*vec2(.293,.537)+instanceMatrix[3].yy*.661);
   vec2 st=span.x>span.y?uv.yx:uv;
   if(span.x>span.y)span=span.yx;
   // Select one of the four boards in the baked image. Keep long grain
   // along each beam or upright even when the instance rotates.
   vNormalMapUv=vec2((st.x-.5)*min(.212,span.x*.56)+(.5+floor(4.*phase.x))*.25,st.y*span.y*.64+phase.y);
   #ifdef USE_MAP
     vMapUv=st;
   #endif
 #endif
`;
const stone=`
 #include <uv_vertex>
 #ifdef USE_INSTANCING
   vec3 dims=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   vec3 axis=abs(normal);
   vec2 span=axis.y>.9?dims.xz:(axis.x>axis.z?dims.zy:dims.xy);
   vNormalMapUv=uv*span*.82+fract(instanceMatrix[3].xz*vec2(.293,.537)+instanceMatrix[3].yy*.661);
 #else
   vNormalMapUv=vec2(position.x,-position.z)*.78;
 #endif
`;
const trace=(uv)=>`
 vec2 ptX=dFdx(${uv}),ptY=dFdy(${uv});
 PTContact ptHit=ptTrace(vViewPosition,${uv},ptX,ptY);
 #ifdef USE_MAP
   vec2 ptPigmentX=dFdx(vMapUv),ptPigmentY=dFdy(vMapUv);
   vec2 ptPigment=vMapUv-ptPigmentX*ptHit.shift.x-ptPigmentY*ptHit.shift.y;
   diffuseColor*=textureGrad(map,ptPigment,ptPigmentX,ptPigmentY);
 #endif
 float ptCavity=clamp(ptSurface.y-ptHit.h,-.25,.63);
 diffuseColor.rgb*=1.-ptCavity*ptSurface.z;
`;
const shade=`
 vec3 ptNx=dFdx(normal),ptNy=dFdy(normal);
 float ptVariance=min(.085,.32*(dot(ptNx,ptNx)+dot(ptNy,ptNy)));
 roughnessFactor=clamp(roughnessFactor+.16*ptCavity+ptVariance,.29,.99);
`;
const glaze=`
 float ptStain=1.-smoothstep(.19,.50,vNormalMapUv.y+.15*(ptHit.h-.61));
 vec2 ptScale=vec2(2.41,.24);
 float ptRun=textureGrad(ptField,vNormalMapUv*ptScale,ptX*ptScale,ptY*ptScale).b;
 diffuseColor.rgb*=1.+.64*(ptRun-.61)-.18*ptStain;
`;
// Split the regular slate diagonals with continuous, metre-scale bends.
// This projection drives both the old normal and the new parallax field.
const strata=`
 vec3 ptRock=waterBakePosition;
 vec2 ptSpan=vec2(ptRock.x+.44*ptRock.z,ptRock.y);
 atlasUV=mat2(.78,.11,-.11,.78)*atlasUV;
 atlasUV+=vec2(.087*sin(.43*ptSpan.x+.56*ptSpan.y)+.052*sin(.93*ptSpan.y-.81*ptRock.z),
               .123*sin(.38*ptSpan.y-.57*ptSpan.x)+.064*cos(.73*ptSpan.x+.51*ptSpan.y));
`;
const weather=`
 // Two secondary scales break the repeating slate pattern and let wet
 // streaks continue down the faces bordering the falls.
 vec2 ptWall=waterBakePosition.xy+vec2(waterBakePosition.z*.39,0.);
 vec2 ptRun=ptWall*vec2(.137,.038);
 ptRun.x+=.051*sin(.422*ptWall.y+.56*ptWall.x);
 float ptFlute=texture2D(ptField,ptRun).r;
 float ptShelf=texture2D(ptField,mat2(.050,.034,-.034,.050)*ptWall+vec2(.15,.37)).r;
 float ptWash=1.-smoothstep(.22,.66,ptFlute+.15*(ptHit.h-.54));
 float ptSpray=1.-smoothstep(1.1,4.1,min(abs(waterBakePosition.x+3.18),abs(waterBakePosition.x-8.61))+.8*(ptShelf-.54));
 float ptDamp=(1.-smoothstep(.1,5.4,waterBakePosition.y+2.*(ptShelf-.53)))*.69+.51*ptWash*ptSpray;
 float ptMoss=smoothstep(.55,.84,ptShelf+.42*(ptFlute-.54))*(1.-.68*ptSpray);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.059,.11,.046),.42*ptMoss);
 diffuseColor.rgb*=mix(vec3(1.077,1.031,.98),vec3(.48,.60,.63),min(1.,ptDamp));
 diffuseColor.rgb*=1.+.39*(ptShelf-.54)-.16*ptWash;
 roughnessFactor=mix(roughnessFactor,.44,clamp(ptDamp,0.,1.));
`;
const inspect=`
 #include <dithering_fragment>
 if(ptDebug==1)gl_FragColor=vec4(vec3(ptHit.h),1.);
 if(ptDebug==2)gl_FragColor=vec4(.5+.5*normal,1.);
 if(ptDebug==3)gl_FragColor=vec4(vec3(roughnessFactor),1.);
 if(ptDebug==4)gl_FragColor=vec4(min(length(ptHit.shift)*.22,1.),abs(ptHit.shift)*.12,1.);
 if(ptDebug==5)gl_FragColor=vec4(diffuseColor.rgb,1.);
 // GPU orientation check. Compare the tangent normal against the actual
 // level-zero height samples uploaded at its final hit, including chart and
 // projection transforms. A reversed green channel fails this test.
 if(ptDebug==8){
   vec2 texel=1./vec2(textureSize(ptField,0));
   vec2 du=vec2(texel.x,0.),dv=vec2(0.,texel.y);
   vec2 slope=vec2(
    textureLod(ptField,ptHit.uv-du,0.).PT_CHANNEL-textureLod(ptField,ptHit.uv+du,0.).PT_CHANNEL,
    textureLod(ptField,ptHit.uv-dv,0.).PT_CHANNEL-textureLod(ptField,ptHit.uv+dv,0.).PT_CHANNEL
   );
   vec2 axis=textureLod(normalMap,ptHit.uv,0.).xy*2.-1.;
   float agreement=dot(axis,slope)/max(.000001,length(axis)*length(slope));
   gl_FragColor=vec4(12./255.,.5+.5*agreement,float(ptMarker)/255.,1.);
 }
 if(ptDebug==6||ptDebug==7){
   float value=ptDebug==6?ptHit.h:min(1.,length(ptHit.shift)*.15);
   gl_FragColor=vec4(12./255.,value,float(ptMarker)/255.,1.);
 }
`;
export function installRelief(T,m,field,controls){
 const {layout,packed,water,params,edge}=controls;
 const previous=m.onBeforeCompile,oldKey=m.customProgramCacheKey();
 m.customProgramCacheKey=()=>oldKey+'|v31-'+layout+(water?'-atlas':'');
 m.onBeforeCompile=(s,r)=>{
   previous.call(m,s,r);
   s.uniforms.ptField={value:field};
   s.uniforms.ptSurface=params;
   s.uniforms.ptBounds={value:edge};
   let frag=s.fragmentShader;
   if(water){
     // Run after V18 chooses the physical UV projection. Keep its TBN
     // at the undisturbed UV. Wet-edge animation runs later as usual.
     const normalRead='texture2D(waterBakeNormal,atlasUV)';
     const tintRead='texture2D(waterBakeTint,atlasUV)';
     if(!frag.includes(normalRead)||!frag.includes(tintRead)){
       if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__)throw Error('Water projection hook changed');
       return;
     }
     if(layout==='slate'){
       // A quiet base lets the varying cliff planes and the neighbouring
       // waterfall retain the large-scale silhouette in distant views.
       frag=frag.replace('diffuseColor.rgb*=chroma*','diffuseColor.rgb*=mix(1.,chroma,.24)*')
         .replace('vec4 ink=','relief.xy*=mix(.94,.47,smoothstep(6.,23.,length(vViewPosition)));\nvec4 ink=');
     }
     frag=frag.replace('#include <map_fragment>','')
       .replace('vec3 relief=',(layout==='slate'?strata:'')+trace('atlasUV')+'\nvec3 relief=')
       .replace(normalRead,'textureGrad(waterBakeNormal,ptHit.uv,ptX,ptY)')
       .replace(tintRead,'textureGrad(waterBakeTint,ptHit.uv,ptX,ptY)')
       // Ground wear at sub-centimetre scale now comes from the baked
       // rock, rather than a fixed grid of tiny square noise cells.
       .replace(/float flake=fract[^;]+;/,'float flake=.5;')
       .replace('#include <lights_physical_fragment>',shade+(layout==='slate'?weather:'')+'\n#include <lights_physical_fragment>');
   }else{
     if(layout==='wood'||layout==='stone'){
       s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',layout==='wood'?timber:stone);
     }
     frag=frag.replace('#include <map_fragment>',trace('vNormalMapUv')+(layout==='plaster'?glaze:''))
       .replace('#include <normal_fragment_maps>',`
         vec3 ptNormal=textureGrad(normalMap,ptHit.uv,ptX,ptY).rgb*2.-1.;
         ${packed?'ptNormal.z=sqrt(max(.00001,1.-dot(ptNormal.xy,ptNormal.xy)));':''}
         ptNormal.xy*=normalScale;
         normal=normalize(tbn*ptNormal);
         ${shade}
       `);
     if(m.roughnessMap){
       const chunk=T.ShaderChunk.roughnessmap_fragment.replace('texture2D( roughnessMap, vRoughnessMapUv )','textureGrad(roughnessMap,ptHit.uv,ptX,ptY)');
       frag=frag.replace('#include <roughnessmap_fragment>',chunk);
     }
     // Leave the include for the downstream lighting rig to chain into.
     if(m.aoMap)frag=frag.replace('#include <aomap_fragment>','#define vAoMapUv ptHit.uv\n#include <aomap_fragment>\n#undef vAoMapUv');
   }
   if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__){
     s.uniforms.ptDebug=controls.debug;s.uniforms.ptMarker={value:controls.marker};
     frag='uniform int ptDebug; uniform int ptMarker;\n'+frag.replace('#include <dithering_fragment>',inspect.replaceAll('PT_CHANNEL',packed?'b':'r'));
   }
   s.fragmentShader=ray.replaceAll('PT_CHANNEL',packed?'b':'r')+frag;
 };
 m.needsUpdate=true;
}
