import {batchSurface} from './water-form.js';

// Abutment study based on the water department photo/text: the far-bank
// gravity portion retains a broad shoulder, unlike the southern overflow.
// Pattern and model heights are illustrative. Keep the old stone walk level.
export function mulanNorthernShoulder(T,k,far,low){
 const layers=[
  [-5.04,-1.94,.16,'#8b8878'],[-1.94,-.94,.29,'#a6a18d'],
  [.94,1.94,.26,'#979283'],[1.94,4.86,.08,'#797b6d']
 ];
 const run=12.8, tip=far+.29, pieces=[];
 const rows=low?14:23;
 // The original abutment cap extended across the far-bank promenade and
 // appeared in patches over the walk. Retreat below its existing footing at
 // the exact river edge; retain the abutment volume and its in-river nose.
 const cut=far+.028,sill=cut-.053;
 const rowZ=[...Array.from({length:rows+1},(_,i)=>tip-run*i/rows),cut,sill].sort((a,b)=>b-a);
 const grounded=(y,z)=>{
  const k=T.MathUtils.clamp((z-sill)/(cut-sill),0,1);
  return T.MathUtils.lerp(-.195,y,k*k*(3-2*k));
 };
 const factor=z=>Math.max(.03,Math.min(1,(tip-z)/6.1));
 const shade=(i,j)=>[0x858276,0x909082,0x9b9383,0x928b7d,0x7d8075][(i*7+j*3)%5];
 layers.forEach(([from,to,y,edge],index)=>{
  const steps=low?2:4;
  const cross=(n,t,z,f)=>{
   const [lo,hi,rise]=layers[n],x0=lo<0?-.905:.905,u=n===0?1-t:t;
   return [x0+(lo+(hi-lo)*t-x0)*f,grounded(rise*f*(.86+.14*Math.cos(Math.PI*u))-.044,z),z];
  };
  for(let i=0;i<rowZ.length-1;i++){
   const p=rowZ[i],q=rowZ[i+1],f=factor(p),g=factor(q);
   const pos=(t,z,a)=>cross(index,t,z,a);
   for(let j=0;j<steps;j++){
    const lo=j/steps,hi=(j+1)/steps;
    pieces.push([pos(lo,p,f),pos(hi,p,f),pos(lo,q,g),pos(hi,q,g),shade(i,j+index)]);
   }
   for(const u of [0,1]){
    const A=pos(u,p,f),B=pos(u,q,g);
    if(u===0&&index%2===1)continue;
    if(u===1&&index%2===0){
     // At the shared join, connect only the two actual heights: do not
     // stack two full faces at identical X all the way to the riverbed.
     const C=cross(index+1,0,p,f),D=cross(index+1,0,q,g);
     if(Math.abs(A[1]-C[1])+Math.abs(B[1]-D[1])>.00002)pieces.push([A,B,C,D,edge]);
    }else pieces.push([A,B,[A[0],-2.5,p],[B[0],-2.5,q],edge]);
   }
  }
 });
 batchSurface(T,k.group,'陂墩 · 北岸重力坝石砌收头',pieces,{land:'bank',low});
}

export function mulanWetEdges(avatar,offset){
 const names=/^沿河岸线|^陂墩 |^陂墩尾部|^石砌跌水台|^Landscape · wetstone$/;
 const seen=new Set();
 avatar.group.traverse(o=>{
  if(!o.isMesh||!names.test(o.name)||o.material?.isMeshBasicMaterial||seen.has(o.material))return;
  const m=o.material, base=m.onBeforeCompile, key=m.customProgramCacheKey();
  seen.add(m);
  m.customProgramCacheKey=()=>key+'-mulan-live-wet';
  m.onBeforeCompile=(s,r)=>{
   base.call(m,s,r);s.uniforms.mulanWetOffset={value:offset};
   s.fragmentShader='uniform vec2 mulanWetOffset;\n'+s.fragmentShader.replace('#include <lights_physical_fragment>',`
    float edgeLv = waterBakePosition.x < -.4 ? -.66 + mulanWetOffset.x : -2.16 + mulanWetOffset.y;
    float delta=waterBakePosition.y-edgeLv;
    float tideDamp = 1.-smoothstep(.018,.31,delta);
    float ruffle=.56+.22*sin(waterBakePosition.z*8.4+waterBakePosition.x*10.2);
    float wetEdge=clamp(tideDamp*(.75+.24*ruffle),0.,1.);
    vec3 stonePt=waterBakePosition;
    // Saturation darkens the capillary fringe below a dry crest. Broken
    // wet patches on the apron survive between the individual channels.
    float weather=.47+.19*sin(stonePt.z*4.72+1.18*sin(stonePt.x*6.47))+
      .17*sin(9.34*stonePt.x+stonePt.z*2.57)+.16*sin(stonePt.z*21.89-stonePt.x*11.36);
    float spillRun=smoothstep(.89,1.68,stonePt.x)*(1.-smoothstep(11.4,21.46,stonePt.x));
    float insideZone=smoothstep(-72.26,-71.06,stonePt.z)*(1.-smoothstep(4.55,5.39,stonePt.z));
    float sprayMask=(1.-smoothstep(-.064,.49,stonePt.y))*insideZone*spillRun;
    float damp=smoothstep(.12,.68,weather+.24*mulanWetOffset.x-.12*mulanWetOffset.y);
    float crestMask=(1.-smoothstep(.32,.81,abs(stonePt.x)))*insideZone;
    float blotch=smoothstep(.678,.874,weather+.11*mulanWetOffset.x);
    wetEdge=max(wetEdge,(.47+.48*damp)*sprayMask);
    wetEdge=max(wetEdge,.713*blotch*crestMask);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.38,.43,.407),wetEdge);
    roughnessFactor=mix(roughnessFactor,.315,wetEdge*.79);
    #include <lights_physical_fragment>`);
  };
  m.needsUpdate=true;
 });
 return avatar;
}
