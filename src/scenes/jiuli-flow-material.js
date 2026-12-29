// Each vertex carries a stream coordinate: horizontal fraction and signed
// time since it crossed the crest. On the vertical run dt/dy decreases as
// gravity accelerates the flow. Tracks therefore stretch towards the basin.
export function cascade(T,group,tag,quads,side){
 const pos=[],coords=[],colors=[],tagColor=new T.Color(),clock={value:0};
 for(const [a,b,c,d,tone] of quads){
   tagColor.set(tone);
   for(const [x,y,z,u,v] of [a,b,c,b,d,c]){
     pos.push(x,y,z);coords.push(u,v);colors.push(...tagColor.toArray());
   }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('stream',new T.Float32BufferAttribute(coords,2));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
 mat.customProgramCacheKey=()=> 'jiuli-water-313-'+Number(side);
 mat.onBeforeCompile=s=>{
  s.uniforms.jiuliTime=clock;
  const common='uniform float jiuliTime; varying vec2 laneUV;\n';
  s.vertexShader=common+'attribute vec2 stream;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    laneUV=stream;
    float wet=smoothstep(0.,.12,stream.y);
    float transit=2.3*(sqrt(max(0.,stream.y)+.026)-.16125)+min(0.,stream.y);
    float t=(transit-jiuliTime)*6.7+stream.x*12.1;
    float edge=pow(abs(stream.x-.5)*2.,3.);
    float rill=sin(t*1.31-stream.x*41.);
    transformed.x+=wet*(.028+.107*edge*stream.y)*(sin(t)+.41*rill);
    transformed.z+=wet*(.045+.103*stream.y)*cos(t*1.35)*(.73+.27*cos(stream.x*33.));
    transformed.y+=.022*(1.-wet)*sin(3.*t);
  `);
  s.fragmentShader=common+`
    float hashFlow(vec2 q){return fract(sin(dot(q,vec2(37.127,71.341)))*4372.54231);}
    float flowNoise(vec2 q){
      vec2 i=floor(q),f=fract(q);
      f=f*f*(3.-2.*f);
      return mix(mix(hashFlow(i),hashFlow(i+vec2(1.,0.)),f.x),
                 mix(hashFlow(i+vec2(0.,1.)),hashFlow(i+vec2(1.)),f.x),f.y);
    }
  `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float u=laneUV.x;
    float v=laneUV.y;
    float transit=2.3*(sqrt(max(0.,v)+.026)-.16125)+min(0.,v);
    float slide=transit-jiuliTime;
    float bend=(flowNoise(vec2(8.1*u,6.7*v))-.48)*1.33+(flowNoise(vec2(2.7*u,2.3*slide))-.5)*.83;
    float lane=u*${side?'14.1':'23.8'}+bend*(.43+clamp(v,0.,1.));
    float dns=flowNoise(vec2(lane,slide*7.4));
    float thin=flowNoise(vec2(lane*2.39,slide*14.7));
    float grains=flowNoise(vec2(lane*4.19,slide*35.5));
    float filaments=smoothstep(.37,.76,dns*.57+thin*.29+grains*.14);
    float pocket=flowNoise(vec2(u*${side?'7.6':'5.5'},slide*4.6));
    float flow=smoothstep(-.27,.12,v);
    // The further the water falls the more air it entrains.
    float white=smoothstep(.45,1.,v)*(.22+.24*grains);
    float boundary=min(u,1.-u);
    ${side?'boundary=min(boundary,abs(u-.5)+.08*(1.-smoothstep(.055,.25,v)));':''}
    float feather=${side?'.053':'.102'}*(.99+.42*smoothstep(.39,.94,v));
    float coverage=smoothstep(-.014,feather,boundary+feather*(.49*dns+.36*thin+.25*grains-.57));
    float line=flowNoise(vec2(lane*.42,2.1*slide));
    float fineGap=smoothstep(.17,.48,line*.59+dns*.41);
    float depth=mix(.47+.47*fineGap,.97,smoothstep(.62,.99,v));
    ${side?`
    float filigree=flowNoise(vec2(u*16.,slide*4.8+v*2.));
    float fanned=smoothstep(.23,.69,filigree*.54+line*.46);
    float thinThread=mix(.95,.58,step(.5,u));
    depth*=mix(1.,(.49+.51*fanned)*thinThread,smoothstep(.055,.26,v)*(1.-smoothstep(.85,1.,v)));
    `:`
    float sheen=smoothstep(.33,.54,flowNoise(vec2(u*9.2,slide*3.9)));
    coverage*=smoothstep(.001,.093,u+.028*sheen-.061*(1.-v));
    depth*=.76+.22*sheen+.13*smoothstep(.13,.65,v);
    `}
    diffuseColor.a*=mix(1.,coverage*depth,smoothstep(-.01,.124,v));
    float darkEdges=1.-.47*pow(abs(u-.5)*2.,2.4);
    float foam=(${side?'.13+.60*filaments+.12*pocket':'.26+.59*filaments+.14*pocket'}+white)*flow*darkEdges;
    vec3 deep=vec3(.047,.126,.119);
    vec3 body=mix(deep,vColor.rgb*${side?'.26':'.35'},smoothstep(-.16,.52,v));
    vec3 litWater=mix(vec3(.69,.776,.726),vec3(.975,.961,.921),grains);
    ${side?`foam*=.78+.13*thin;`:`foam+=.15*flow*smoothstep(.18,.56,u)*(1.-smoothstep(.77,1.,u));`}
    // Grade both the highlights and the core with the scene's solar colour.
    diffuseColor.rgb=diffuse*mix(body,litWater,clamp(foam,0.,.96));
  `);
 };
 const mesh=new T.Mesh(g,mat);mesh.name=tag;mesh.renderOrder=-1;mesh.userData.waterSpecular=true;group.add(mesh);
 return t=>{clock.value=t;};
}

// Authored ballistic model: drops spread from each real impact and settle
// back into the visible water; a separate surface transport field moves
// fine foam downstream. Two draws and a fixed particle pool per fall.
export function impact(T,group,name,[x,z],{side,low,y,rng}){
 const clock={value:0},width=side?1.22:2.73,carry=side?1.62:2.55;
 const data=new T.BufferGeometry();
 const n=side?(low?52:110):(low?91:224),positions=[],seeds=[];
 for(let i=0;i<n;i++){
   positions.push(x+(rng()-.5)*width*1.61,y+.044,z+(rng()-.4)*.67);
   seeds.push(rng(),rng(),rng(),rng());
 }
 data.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 data.setAttribute('seed',new T.Float32BufferAttribute(seeds,4));
 const style=new T.ShaderMaterial({
   fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock,
     scale:{value:side?.72:1},nightLevel:{value:1}},transparent:true,depthWrite:false,
   vertexShader:`
     #include <fog_pars_vertex>
     uniform float clock,scale;attribute vec4 seed;varying float fade;varying float style;
     void main(){
       float lifetime=(.22+.47*seed.z)*scale;
       float q=fract(seed.x+clock/lifetime);
       vec3 pt=position;
       float speed=.4+seed.w*2.2;
       pt.x+=sin(seed.y*6.283)*speed*q*scale;
       pt.z+=(.4+cos(seed.y*6.283)*speed)*q*scale;
       pt.y+=q*(1.-q)*4.*(.18+1.11*seed.w)*scale;
       vec4 mvPosition=modelViewMatrix*vec4(pt,1.);
       gl_Position=projectionMatrix*mvPosition;
       gl_PointSize=clamp((17.+50.*seed.z)*scale/max(1.,-mvPosition.z),1.0,8.);
       fade=smoothstep(0.,.11,q)*(1.-smoothstep(.63,1.,q));
       style=seed.w;
       #include <fog_vertex>
     }`,
   fragmentShader:`
     #include <fog_pars_fragment>
     uniform float nightLevel;varying float fade;varying float style;
     void main(){
       vec2 uv=(gl_PointCoord-.5)*vec2(2.,1.7);
       float shape=(1.-smoothstep(.05,1.,dot(uv,uv)))*fade*(.24+.43*style);
       gl_FragColor=vec4(vec3(.73,.86,.82)*nightLevel,shape);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       #include <fog_fragment>
     }`
 });
 const drops=new T.Points(data,style);
 drops.name=name+' · 冲击飞沫';drops.frustumCulled=false;drops.userData.photoIgnore=true;
 group.add(drops);
 const mat=new T.ShaderMaterial({
   fog:true,uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock,nightLevel:{value:1}},transparent:true,depthWrite:false,
   vertexShader:`
     #include <fog_pars_vertex>
     varying vec2 field;
     void main(){field=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
     }`,
   fragmentShader:`
     #include <fog_pars_fragment>
     uniform float clock,nightLevel;
     varying vec2 field;
     float nh(vec2 q){return fract(sin(dot(q,vec2(13.127,61.413)))*34272.42);}
     float nn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(nh(i),nh(i+vec2(1.,0.)),f.x),mix(nh(i+vec2(0.,1.)),nh(i+1.),f.x),f.y);}
     void main(){
       vec2 p=field*vec2(2.,1.)-vec2(1.,.07);
       float z=4.*p.y-clock*.83;
       vec2 q=vec2(p.x*7.8+nn(vec2(z*.7,clock*.21))*.83,z);
       float n=nn(q)+.27*nn(q*3.08);
       float edge=1.-smoothstep(.28,.52+.36*field.y,abs(p.x)+.18*nn(q*1.7));
       float falloff=1.-smoothstep(.21,1.,field.y);
       float foam=smoothstep(.58,.96,n)*edge*falloff*smoothstep(-.055,.035,p.y);
       gl_FragColor=vec4(vec3(.83,.93,.89)*nightLevel,foam*.647);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       #include <fog_fragment>
     }`
 });
 const foam=new T.Mesh(new T.PlaneGeometry(width*2.62,carry*2.1),mat);
 foam.name=name+' · 活动泡沫';foam.rotation.x=-Math.PI*.5;foam.scale.y=-1;
 mat.side=T.DoubleSide;foam.position.set(x,y+.018,z+carry*.98);foam.renderOrder=1;foam.userData.photoIgnore=true;
 group.add(foam);
 const veil=mistVeil(T,group,name,[x,y,z],side,low,clock,rng);
 return {tick:t=>{clock.value=t;},setNight:t=>{
   veil.uniforms.nightLevel.value=style.uniforms.nightLevel.value=mat.uniforms.nightLevel.value=1-.86*t;
 }};
}

// Wind carries spray out of the plunge pool. Camera-facing lobes expand
// in metres, independent of screen resolution, and disappear at water level.
function mistVeil(T,group,name,[x,y,z],side,low,clock,rng){
 const n=side?(low?11:19):(low?23:38),pos=[],uv=[],seeds=[],index=[];
 for(let i=0;i<n;i++){
   const u=rng()*2-1,l=rng(),s=rng(),a=rng();
   for(const [dx,dy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){
     pos.push(x+u*(side?1.18:2.23),y,z+(s-.19)*(side?.85:1.36));
     uv.push(dx,dy);seeds.push(l,u,s,a);
   }
   const j=i*4;index.push(j,j+1,j+2,j+1,j+3,j+2);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setAttribute('spray',new T.Float32BufferAttribute(seeds,4));g.setIndex(index);
 const m=new T.ShaderMaterial({
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock,nightLevel:{value:1},
    scale:{value:side?.74:1},density:{value:low?.376:.239}},
  fog:true,transparent:true,depthWrite:false,
  vertexShader:`
   #include <fog_pars_vertex>
   uniform float clock,scale;
   attribute vec4 spray;
   varying vec2 q;
   varying float strength;
   void main(){
    float life=fract(clock/(1.34+spray.w*1.89)+spray.x);
    float swell=scale*(.64+life*(1.12+spray.z)*1.65);
    vec3 world=position;
    world.x+=life*scale*(.68+spray.y*1.69+.29*sin(life*4.+spray.z*9.));
    world.y+=life*scale*(1.74+spray.w*3.79);
    world.z+=life*scale*(1.046+spray.z*1.88);
    vec4 mvPosition=modelViewMatrix*vec4(world,1.);
    mvPosition.xy+=uv*swell;
    gl_Position=projectionMatrix*mvPosition;
    q=uv;
    float height=world.y-position.y+swell*(uv.x*viewMatrix[1].x+uv.y*viewMatrix[1].y);
    strength=smoothstep(-.01,.24,height)*smoothstep(0.,.16,life)*(1.-smoothstep(.24,1.,life));
    #include <fog_vertex>
   }`,
  fragmentShader:`
   #include <fog_pars_fragment>
   uniform float nightLevel,density;
   varying vec2 q;
   varying float strength;
   void main(){
    float a=1.-smoothstep(.01,1.,dot(q,q));
    gl_FragColor=vec4(vec3(.82,.93,.96)*nightLevel,a*a*strength*density);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`
 });
 const veil=new T.Mesh(g,m);veil.name=name+' · 随风水雾';veil.renderOrder=2;
 veil.userData.photoIgnore=true;veil.frustumCulled=false;group.add(veil);
 return m;
}
