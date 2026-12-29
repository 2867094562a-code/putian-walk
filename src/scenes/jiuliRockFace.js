// One continuous chart over the two walls and the narrow ridge. Unfold the
// return on the east so a vertical seam there won't stretch across the rib.
const span=76;
const clamp=x=>Math.max(0,Math.min(1,x));
const wall=(x,z)=>x+.68*(z+30)*Math.max(-1,Math.min(1,(x-5.91)*.74));
const byte=v=>Math.round(255*clamp(v));
function rockNoise(){
  let seed=347911;
  const grid=Float32Array.from({length:128*128},()=>{
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  });
  return (x,y)=>{
    const i=Math.floor(x),j=Math.floor(y);
    const a=i&127,b=(i+1)&127,c=(j&127)*128,d=((j+1)&127)*128;
    const u=x-i,v=y-j;
    return (grid[c+a]*(1-u)+grid[c+b]*u)*(1-v)+(grid[d+a]*(1-u)+grid[d+b]*u)*v;
  };
}

// RG = tangent slopes, B = weathering and crevice shade, A = wetness.
// The original V18 slate normals and V31 parallax supply the finer relief.
export function jiuliRockFace(T,cliff,low){
  const width=low?320:640,height=width/2,step=span/width;
  const noise=rockNoise(),field=new Float32Array(width*height);
  const texels=new Uint8Array(width*height*4);
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const x=(i+.5)*step-span/2,y=(j+.5)*step-2;
    const grain=noise(x*3.1,y*3.1)-.5;
    const fold=noise(x*.29,y*.36)-.5;
    const bend=noise(x*.87,y*.72)-.5;
    const layer=noise(x*.11+30,y*.105);
    // Thin vertical drainage follows the joints. Sloping beds break off
    // irregularly between them, leaving larger expanses of bare wet slate.
    const s=x+.062*y+.37*fold+.135*bend+.067*grain;
    const course=y-.46*x+2.35*layer+.39*fold+.18*bend;
    const run=noise(s*.67+31,y*.051);
    const flutes=noise(s*2.34,y*.115);
    const u=s*.31+2.54*noise(s*.145+17,y*.045)+.16*bend;
    const v=course*.24+1.47*noise(x*.088+6,y*.109)+.091*grain;
    const edge=Math.abs(u-Math.round(u)),bed=Math.abs(v-Math.round(v));
    const joint=clamp(1-edge*22)*clamp(.21+1.81*fold+.59*run+1.13*(flutes-.5));
    const weight=clamp(2.31*layer-1.08+1.61*bend);
    const split=clamp(1-bed*17)*weight;
    const ledge=clamp(1-Math.abs(bed-.063)*16)*weight;
    const block=.43*noise(Math.floor(u)+43,Math.floor(v)+57)+.57*noise(s*.19,course*.38);
    const cut=.39*joint+.34*split;
    const drip=clamp((run-.38)*2.6+.59*(flutes-.5));
    const k=j*width+i;
    field[k]=.29*block+.18*fold+.09*bend+.04*grain+.13*ledge-cut;
    texels[4*k+2]=byte(.17+.36*block+.32*layer+.13*fold+.14*bend+.12*grain+.11*ledge-1.26*cut);
    texels[4*k+3]=byte(.045+.74*drip+.24*flutes+.62*joint+.18*bend);
  }
  // DataTexture row zero is the bottom, so +V already follows +Y.
  const gain=.19/(2*step);
  for(let j=1;j<height-1;j++)for(let i=1;i<width-1;i++){
    const k=j*width+i;
    texels[4*k]=byte(.5+gain*(field[k-1]-field[k+1]));
    texels[4*k+1]=byte(.5+gain*(field[k-width]-field[k+width]));
  }
  // The outside texels have no central difference. Keep a neutral
  // slope there so the lowest mip does not bias the tangent normal.
  for(let i=0;i<width;i++)for(const k of [i,(height-1)*width+i])texels[4*k]=texels[4*k+1]=128;
  for(let j=0;j<height;j++)for(const k of [j*width,j*width+width-1])texels[4*k]=texels[4*k+1]=128;
  const texture=new T.DataTexture(texels,width,height,T.RGBAFormat);
  texture.name='珠帘崖壁 · 斜岩层与纵向渗水';
  texture.generateMipmaps=true;
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
  texture.needsUpdate=true;

  const m=cliff.material;
  // Replace only this wall's generic ground wear. Later atlas, heightfield
  // and light hooks keep the original Three.js include points and material.
  m.jiuliWeather=texture;
  m.customProgramCacheKey=()=>'jiuli-wet-cleavage';
  m.onBeforeCompile=shader=>{
    shader.uniforms.jiuliWeather={value:texture};
    const vertex='varying vec3 jlWall;\n';
    shader.vertexShader=vertex+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      jlWall=position;
    `);
    shader.fragmentShader=vertex+'uniform sampler2D jiuliWeather;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float jlX=jlWall.x+.68*(jlWall.z+30.)*clamp((jlWall.x-5.91)*.74,-1.,1.);
        vec2 jlUV=vec2(jlX+${span/2}.,jlWall.y+2.)/vec2(${span}.,${span/2}.);
        float jlEdge=smoothstep(.004,.064,min(jlUV.x,1.-jlUV.x));
        vec4 jl=mix(vec4(.5,.5,.53,.27),texture2D(jiuliWeather,jlUV),jlEdge);
        float jlMist=1.-smoothstep(1.4,5.3,min(abs(jlWall.x+3.21),abs(jlWall.x-8.59)));
        float jlDamp=clamp(jl.a+.37*jlMist+.22*(1.-smoothstep(-1.,5.,jlWall.y)),0.,1.);
        vec3 jlStone=mix(diffuseColor.rgb*vec3(.7,.82,.96),vec3(.153,.157,.154),.64);
        jlStone*=mix(vec3(1.04,1.,.94),vec3(.245,.315,.36),jlDamp);
        diffuseColor.rgb=jlStone*(.16+1.57*jl.b);
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        #if defined(USE_NORMALMAP_TANGENTSPACE) && !defined(USE_TANGENT)
          mat3 jlTBN=getTangentFrame(-vViewPosition,normal,jlUV*vec2(1.,.5));
          normal=normalize(jlTBN*vec3(jl.rg*2.-1.,1.));
        #endif
      `)
      .replace('#include <lights_physical_fragment>',`
        #include <lights_physical_fragment>
        material.roughness=mix(material.roughness,min(1.,.405+geometryRoughness*.4),.87*jlDamp);
      `);
  };

  // Share wet seams and darken the leaf bases on this same atlas. No
  // transparent shadow cards or additional texture reads at the roots.
  return {
    moisture(x,y,z){
      const i=Math.floor((wall(x,z)+span/2)/step),j=Math.floor((y+2)/step);
      return i>=0&&i<width&&j>=0&&j<height?texels[4*(j*width+i)+3]/255:.27;
    },
    root(x,y,z,r){
      const u=(wall(x,z)+span/2)/step-.5,v=(y+2)/step-.5;
      const w=Math.max(1,r*.97/step),h=Math.max(1,r*.58/step);
      for(let j=Math.max(0,Math.ceil(v-h));j<=Math.min(height-1,v+h);j++)
       for(let i=Math.max(0,Math.ceil(u-w));i<=Math.min(width-1,u+w);i++){
        const cover=clamp(1-((i-u)/w)**2-((j-v)/h)**2);
        const p=4*(j*width+i)+2;
        texels[p]=Math.round(texels[p]*(1-.58*cover));
       }
    }
  };
}
