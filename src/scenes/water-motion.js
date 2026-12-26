// Currents have a world-space phase. One clock per material, no video, image
// sequence, texture upload or per-pixel CPU work. Flow directions are specific
// to this interpretation of each scene: spillway +X, fall -Y and pool +Z.
const conditions = {
  mulanStill: 'const float downstream=0.;',
  mulanTail: 'const float downstream=1.;',
  river: `
    vec2 p=vec2(waterPoint.x,waterPoint.z);
    float speed=1.35;
    float shore=0.;
    float white=0.;
    if (p.x>3.){
      // Long streaks start at the foot of the apron, downstream of each gate.
      float u=p.x-2.95*seconds;
      float tongue=.5+.5*cos((p.y-3.675)*2.371+.21*sin(u*1.35+p.y*.35));
      white=(1.-smoothstep(4.5,13.4,p.x))*tongue*
            smoothstep(.08,.98,.46+.38*cos(1.34*u+p.y*7.7)+.21*cos(u*3.3-p.y*12.));
    }
  `,
  pool: `
    vec2 d=waterPoint.xz-vec2(2.84,-14.);
    vec2 p=vec2(length(vec2(.69*d.x,d.y)),d.x+.18*d.y);
    float speed=1.02;
    float shore=0.;
    float white=.37*(1.-smoothstep(1.,9.,p.x))*smoothstep(-.4,.85,sin((p.x-1.6*seconds)*3.65+sin(p.y*2.35)));
  `,
  gorgePool: `
    vec2 d=waterPoint.xz;
    float left=length(vec2((d.x+2.21)*.83,d.y+14.40));
    float right=length(vec2((d.x-7.75)*.91,d.y+26.82));
    vec2 p=vec2(d.y+.19*sin(d.x*.71),d.x+.19*sin(d.y*.41));
    float speed=.67;
    float shore=0.;
    float white=.37*(1.-smoothstep(.2,6.8,left))*smoothstep(-.35,.96,sin((left-1.5*seconds)*4.7));
    white+=.26*(1.-smoothstep(.5,6.1,right))*smoothstep(-.23,.93,sin((right-1.7*seconds)*4.89));
  `,
  sea: `
    vec2 d=waterPoint.xz;
    float edge=length(max(abs(d-vec2(0.,2.55))-vec2(14.48,20.96),vec2(0.)));
    float shore=1.-smoothstep(1.,9.2,edge);
    float breaker=sin(edge*2.4+seconds*3.7+.61*sin(d.x*1.94+d.y*1.03)+.36*sin(d.y*2.9+d.x));
    float white=shore*(.66*smoothstep(.57,.98,breaker)+.23);
    vec2 p=vec2(dot(d,vec2(.37,-.929)),dot(d,vec2(.929,.37)));
    float speed=1.49;
  `
};
const surface=`
  // Wave bands translate in the travel direction. A second, slower family
  // breaks the crests into short highlights. Fade the fine scale at distance.
  float viewDistance=length(cameraPosition-waterPoint);
  float nearWater=1.-smoothstep(10.,46.,viewDistance);
  float u=p.x-speed*seconds;
  float v=p.y+.15*sin(u*1.4+p.y*.9+seconds*.84);
  float bend=.5*sin(v*1.02+u*.44)+.28*sin(v*2.9-.81*u);
  float swell=sin(u*2.87+v*.44+bend*1.72);
  float crests=sin(u*5.18-v*.63+1.12*sin(.99*u+2.6*v)+seconds*1.35);
  float shortWave=sin(u*9.34+1.57*v+1.9*bend+seconds*3.47);
  float crestMask=smoothstep(-.23,.84,sin(v*2.3+u*.65-bend*2.7));
  float foam=white+(.47*nearWater+.07)*smoothstep(.82,.995,crests)*crestMask;
  foam+=.38*smoothstep(.9,.995,shortWave)*smoothstep(.09,.9,swell)*nearWater;
  float shimmer=.15*swell+.08*crests+nearWater*.105*shortWave;
  vec3 water=diffuseColor.rgb*(1.+shimmer+.14*shore);
  float sky=1.-clamp(normalize(cameraPosition-waterPoint).y,0.,1.);
  water=mix(water,vec3(.69,.82,.77),.18*sky*sky*sky);
  diffuseColor.rgb=mix(water,vec3(.91,.984,.956),min(.96,foam));
`;
// Low-frequency advection stays visible from normal walking height at night.
// Elongated broken strands read as a channel current, not moving tiles.
const mulanCurrent=`
  vec2 p=waterPoint.xz;
  float dist=length(cameraPosition-waterPoint);
  float detail=1.-smoothstep(17.,84.,dist);
  float gateDist=abs(p.x+.62);
  
  float silt=.55*sin(p.y*.145+p.x*.095)+.25*sin(p.y*.43-p.x*.178);
  float lane=abs(fract((5.-p.y)/2.65+.5)-.5)*2.65;
  float zoomOut=smoothstep(10.,80.,dist);
  float head=clamp(1.5+mulanOffsets.x-mulanOffsets.y,.24,2.26);
  float k=clamp(head/1.5,.16,1.5);
  float width=mix(.96,.52,downstream);
  // The +X handoff across the weir accelerates toward the apron and widens
  // into wakes; phase never slides backward while a level control is dragged.
  float u=p.x-seconds*mix(.69,1.39,downstream),v=(p.y+silt*.64)*width;
  float strand = sin(v*4.88 + .77*sin(u*.76 + v*.48) + .29*cos(u*1.37-v*.41));
  float packet = .52*sin(u*.92+v*1.16)+.33*cos(u*1.74-v*2.38)+.15*sin(u*3.8+v*.97);
  float moving = smoothstep(.35,.93,strand)*smoothstep(-.52,.71,packet);
  float riffle = sin(u*2.39+1.04*v+.58*cos(v*2.13))*.67+.24*sin(.55*u*3.11-v*1.23);
  float broad = sin(u*.38+v*.81)*.046+sin(u*.71-v*.94)*.041;
  float channel = .17*moving*(.61+.39*detail)+(.046+.041*detail)*riffle+broad;
  vec3 base=diffuseColor.rgb*(.84+channel)*vec3(.97,1.022,1.048);
  float viewY=clamp(normalize(cameraPosition-waterPoint).y,0.,1.);
  base=mix(base,vec3(.48,.625,.63),(.06+.075*zoomOut)*(1.-viewY));
  // Reflect the upstream bridge between the same two surveyed-in-scene
  // abutments as the mesh. Ray origin follows the user-controlled water level.
  if(downstream<.5){
    vec3 eye=normalize(waterPoint-cameraPosition);
    eye.y=-eye.y;
    float slope=5.4/90.25, denom=eye.x-slope*eye.z;
    if(abs(denom)>.015){
      float t=(-66.5+slope*(p.y-10.9)-p.x)/denom;
      vec3 hit=waterPoint+t*eye;
      float f=(10.9-hit.z+.31*packet+.18*strand)/90.25;
      if(t>0. && f>0. && f<1.){
        float y=hit.y+(.44*riffle+.24*strand+.13*packet)*(1.-viewY);
        float deck=1.-smoothstep(.17,.43,abs(y-2.52)-1.54*abs(eye.y/denom));
        float post=(1.-smoothstep(.27,.59,abs(fract(f*9.+.5)-.5)*10.03))*(1.-smoothstep(2.23,2.56,y));
        float mirror=max(deck,post)*(.48+.19*packet)*(1.-viewY);
        base=mix(base,vec3(.073,.116,.111),mirror);
      }
    }
  }
  // Rounded upstream wave shoulders wrap each real cutwater. White streaks
  // downstream start in slot centers, then split and disperse past the apron.
  float arch=gateDist+.57*lane*lane;
  float bow=(1.-smoothstep(.093,.37,abs(arch-2.28)))*smoothstep(.23,.51,lane)*(1.-smoothstep(.84,1.27,lane));
  float gap=lane/1.325;
  float plume=(1.-smoothstep(.21,.66,abs(gap-.66 + .12*sin(u*.67+v*.47))));
  float froth = downstream > .5
     ? plume*smoothstep(9.0,11.7,p.x)*(1.-smoothstep(16.1,28.5,p.x))
     : bow*(1.-smoothstep(-2.39,-1.43,p.x));
  float pulse=smoothstep(.10,.88,packet+.32*sin(u*4.93+v*4.71));
  float films=(.024+.096*detail)*moving;
  float foam=min(.59,films + froth*(.17+.38*pulse)*(.67+.33*min(k,1.))*(.60+.40*detail));
  diffuseColor.rgb=mix(base,vec3(.88,.963,.973),foam);
`;
// Continuous water-coordinate noise. The same wave crosses a slot seam
// and its downstream lip instead of repeating on each slab of the weir.
const spillNoise=`
 float crestHash(vec2 p){
   vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
   q+=dot(q,q.yzx+33.33);
   return fract((q.x+q.y)*q.z);
 }
 float spill(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(crestHash(i),crestHash(i+vec2(1.,0.)),f.x),
              mix(crestHash(i+vec2(0.,1.)),crestHash(i+1.),f.x),f.y);
 }
`;
const cascades = {
  weirApron30: `
   float x=waterPoint.x,y=waterPoint.y,z=waterPoint.z;
   float tail=-2.16+mulanOffsets.y;
   if(y<tail-.012 && x>=3.9)discard;
   float head=clamp(1.50+mulanOffsets.x-mulanOffsets.y,.24,2.26);
   float band=2.0+1.12*sqrt(head/1.5),u=x-seconds*band;
   float lane=floor((5.-z)/2.65), a=fract((5.-z)/2.65);
   float apron=smoothstep(2.35,7.6,x);
   float eddy=spill(vec2(u*.94,z*1.62));
   float run=z+.13*sin(x*1.57+z*.81)+.31*(eddy-.5);
   float rib=spill(vec2(.82*u,run*6.47));
   float fleck=spill(vec2(3.68*u,run*13.5));
   float bubble=spill(vec2(u*7.31,run*22.3));
   float stripe=.49*rib+.32*fleck+.19*bubble;
   float lip=.69*exp(-abs(x-1.44)*4.)+.58*exp(-abs(x-2.7)*3.2)+
     .51*exp(-abs(x-4.)*3.6)+.55*exp(-abs(x-5.61)*3.1)+.59*exp(-abs(x-7.5)*3.2)+.4*exp(-abs(x-10.25)*2.6);
   float tongue=1.-smoothstep(.24,.54,abs(a-.5+.04*(eddy-.5)));
   float lanes=mix(.24+.76*tongue,1.,apron);
   float churn=smoothstep(.015,.155,y-tail)*smoothstep(.96,1.47,x)*clamp(.48+.45*sqrt(head),.5,1.18);
   float foam=smoothstep(.24,1.00,(stripe*.83+lip*.52+.20*eddy+.076*apron)*lanes)*churn;
   float glint=smoothstep(.62,.91,stripe)*.13;
   vec3 film=mix(vec3(.098,.232,.212),diffuseColor.rgb*.71,.34+.53*stripe)+glint;
   diffuseColor.rgb=mix(film,vec3(.86,.94,.952)*(.80+.20*bubble),min(.987,foam));
  `,
  canyonNear15: `
    // Irregular runnels hug the dark lip then bloom into aerated spray.
    float h=waterPoint.y, x=waterPoint.x;
    float lane=x+.098*h+.35*sin(h*.24);
    float travel=h+seconds*(5.6+1.91*sin(lane*.91));
    float braid=sin(lane*13.9+.91*sin(h*.65+lane*2.1))*.58+
      .33*sin(lane*28.1+travel*.51)+.21*cos(lane*44.17-travel*1.92);
    float mist=.33*(1.-smoothstep(-1.25,4.7,h));
    float seams=smoothstep(.15,.80,braid);
    float foam=smoothstep(-.29,.89,sin(travel*2.8+lane*6.3+.99*sin(travel*.74))+.71*braid);
    float lip=.12*smoothstep(17.,21.,h);
    diffuseColor.rgb=mix(diffuseColor.rgb*(.76+.18*seams-lip),vec3(.959,.987,.970),.41*foam+mist);
  `,
  canyonThread15: `
    float h=waterPoint.y, x=waterPoint.x;
    float t=h+seconds*(4.4+.68*sin(x*3.4));
    float lane=x+.07*h+.17*sin(h*.77);
    float streak=.54*sin(t*1.78+lane*16.3)+.36*sin(t*3.93-lane*8.72)+.32*sin(t*.97+lane*29.);
    float veils=smoothstep(.33,1.,streak);
    diffuseColor.rgb=mix(diffuseColor.rgb*(.66+.115*streak),vec3(.83,.91,.887),.38*veils+.17*(1.-smoothstep(-1.2,3.8,h)));
  `,
  weirApron15: `
    float x=waterPoint.x, u=x-2.95*seconds, v=waterPoint.z;
    // The stone ribs and varying wetness remain readable: the brightest
    // bubbles hug individual step fronts rather than tiling the entire ramp.
    float slot=floor((5.-v)/2.65);
    float pulse=.68+.25*sin(slot*1.193)+.06*sin(slot*2.57);
    float lane=sin(v*11.7+.61*sin(u*1.4+v*6.3));
    float curl=sin(u*3.76-v*5.43+.79*sin(u*.46-v*8.9));
    float fine=sin(u*5.28-v*18.6+.47*lane);
    float riffle=smoothstep(.26,1.1,.61*lane+.46*curl+.27*fine);
    float front=exp(-abs(x-1.43)*12.)*.31+exp(-abs(x-2.66)*11.)*.23+
      exp(-abs(x-3.98)*9.)*.23+exp(-abs(x-5.55)*8.)*.26+exp(-abs(x-7.40)*8.)*.19+
      .17*exp(-abs(x-10.14)*4.2);
    float pale=clamp(.07+(.55*riffle+front)*pulse,0.,.94);
    diffuseColor.rgb=mix(diffuseColor.rgb*(.89+.102*lane+.06*curl),vec3(.947,.966,.930),pale);
  `,
  waterfall: `
    float h=waterPoint.y, x=waterPoint.x;
    float travel=h+seconds*7.3;
    float curtain=sin(travel*1.49+sin(x*6.37+travel*.35)+x*1.82);
    float thin=sin(travel*.86+sin(x*19.4+seconds*.89)+x*3.02);
    float spray=(1.-smoothstep(-1.,4.7,h))*.4;
    float crest=smoothstep(.22,.91,.62*curtain+.42*thin);
    diffuseColor.rgb*=.87+.081*thin;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.84,.966,1.),min(.92,spray+.66*crest));
  `,
  weir: `
    float v=waterPoint.z, t=waterPoint.x-seconds*2.61;
    float wave=sin(v*11.7+t*2.19+.67*sin(v*18.-t*.76));
    float drop=sin(v*5.6-t*5.19+sin(t*.72+v*1.4));
    vec3 stream=diffuseColor.rgb*(.78+.17*wave+.09*drop);
    diffuseColor.rgb=mix(stream,vec3(.92,.995,.979),smoothstep(.08,1.22,.72*wave+.6*drop));
  `,
  ravineTail: `
    float t=waterPoint.z-seconds*1.87;
    float ripple=sin(t*12.7+1.53*sin(waterPoint.x*5.7-t));
    float vein=smoothstep(.22,.88,ripple+.38*cos(waterPoint.x*5.8+t*4.32));
    diffuseColor.rgb=mix(diffuseColor.rgb*.83,vec3(.69,.85,.82),vein*.71);
  `,
  foam: `
    float swirl=sin(waterPoint.x*5.7+waterPoint.z*4.19-seconds*5.63);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,1.,.992),smoothstep(-.19,.97,swirl)*.58);
  `
};
export function animateWater(material, kind, stage) {
  const clock={value:0};
  const vertex=kind==='foam'?`
    vec3 seed=instanceMatrix[3].xyz;
    float lift=seed.x*1.86+seed.z*3.6+seconds*5.12;
    transformed.y=(transformed.y+.17*sin(lift))*(1.+.21*sin(lift+.73));
    transformed.x+=.12*cos(lift*.93);
    transformed.z+=.13*sin(lift*1.3);
  `:kind==='weirApron30'&&stage?`
    float fromHead=1.-smoothstep(.87,4.8,transformed.x);
    float intoTail=smoothstep(10.7,13.67,transformed.x);
    float slot=floor((5.-transformed.z)/2.65);
    float center=5.-(slot+.5)*2.65;
    float head=clamp(mulanOffsets.x-mulanOffsets.y,-1.26,.76);
    float confined=1.-smoothstep(2.42,7.49,transformed.x);
    transformed.z=center+(transformed.z-center)*(1.+.16*head*confined);
    transformed.y+=mulanOffsets.x*.09*fromHead+mulanOffsets.y*intoTail;
  `:kind==='weirApron15'&&stage?`
    float fromHead=1.-smoothstep(1.05,4.3,transformed.x);
    float intoTail=smoothstep(8.7,11.6,transformed.x);
    float slot=floor((5.-transformed.z)/2.65);
    float center=5.-(slot+.5)*2.65;
    float head=clamp(mulanOffsets.x-mulanOffsets.y,-.89,.74);
    transformed.z=center+(transformed.z-center)*(1.+.21*head);
    // Keep slot water on the granite face and let the tailwater hide the
    // lower aprons naturally. Never raise the sheet to the walking crest.
    transformed.y+=max(0.,mulanOffsets.x)*.10*fromHead+max(0.,mulanOffsets.y)*.055*intoTail;
  `:'';
  const fragment=conditions[kind]?conditions[kind]+((kind==='mulanStill'||kind==='mulanTail')?mulanCurrent:surface):cascades[kind];
  material.customProgramCacheKey=()=>'putian-current-'+kind+(stage?'-stage':'');
  material.onBeforeCompile=shader=>{
    shader.uniforms.seconds=clock;
    if(stage)shader.uniforms.mulanOffsets={value:stage};
    const prefix='varying vec3 waterPoint; uniform float seconds;\n'+(stage?'uniform vec2 mulanOffsets;\n':'');
    shader.vertexShader=prefix+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      ${vertex}
      #ifdef USE_INSTANCING
        waterPoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      #else
        waterPoint=(modelMatrix*vec4(transformed,1.)).xyz;
      #endif
    `);
    shader.fragmentShader=prefix+(kind==='weirApron30'?spillNoise:'')+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      ${fragment}
    `);
  };
  return seconds=>{clock.value=seconds;};
}

// The island's static architecture kit can share the moving water without
// rebuilding the shoreline or changing the seed of the original rocks.
export function islandSea(T,group,low,rnd,y) {
  const plane=new T.PlaneGeometry(410,410);
  plane.rotateX(-Math.PI/2);plane.translate(0,y,0);
  const surface=new T.MeshBasicMaterial({color:0x328c9b});
  const update=animateWater(surface,'sea');
  const sea=new T.Mesh(plane,surface);sea.name='湄洲潮汐';group.add(sea);
  const n=low?160:440;
  const flecks=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),n);
  const colors=[0xc4ebe1,0x6ac9c8,0x95e1e2].map(c=>new T.Color(c)),m=new T.Matrix4();
  const data=Array.from({length:n},(_,i)=>{
    flecks.setColorAt(i,colors[i%3]);
    return [rnd()*144-72,rnd()*144-72,.25+rnd()*3,.03+rnd()*.12];
  });
  group.add(flecks);
  const frame=t=>{
    update(t);
    for(let i=0;i<n;i++){
      const [x,z,w,d]=data[i],p=(t*.21+i*.618)%1,spread=Math.sin(Math.PI*p);
      m.makeScale(w*spread,.009,d*spread);m.setPosition(x+(p-.5)*2.5,y+.013,z-(p-.5)*6.21);
      flecks.setMatrixAt(i,m);
    }
    flecks.instanceMatrix.needsUpdate=true;
  };
  frame(0);return frame;
}
