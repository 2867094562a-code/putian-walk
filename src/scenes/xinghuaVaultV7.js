import {archiveArchFaces,localArchitecturalBake} from './coastBakedArchitectureV18.js';
// One masonry surface per location. No outward-facing red wall extends behind
// the curved portal, and no panel floats over the inner arch. Compute UVs in
// local physical metres: around the semicircle and along the full depth.
export function vault(T,k,low,b,a,leg,depth,top,z0){
 const {box,block}=k;
 const r=a+.292,two=[-1,1],w1=0x8c4c45,w2=0xa06555,wall=0xcb4b36;
 const lip=.098,inset=.283,wallSpans=low?11:17;
 const bands=[-depth,-depth+inset,...Array.from({length:wallSpans-1},(_,i)=>
   -depth+inset+(i+1)*(depth-inset)*2/wallSpans),depth-inset,depth];
 const batches={rough:{p:[],uv:[],rgb:[]},old:{p:[],uv:[],rgb:[]},ring:{p:[],uv:[],rgb:[]}};
 const rgb=(c)=>new T.Color(c).toArray();
 const clamp=(n)=>Math.min(1,Math.max(0,n));
 const lighten=(z,y)=>.45+.53*Math.pow(clamp(Math.abs(z)/depth),2.65)-.064*Math.sin(Math.PI*clamp(y/4.15));
 const localRadius=z=>a+lip*clamp((Math.abs(z)-(depth-inset))/inset);
 const push=(key,A,B,C,D,color,uv,occlude=false)=>{
   // The fan above the arch runs right to left, unlike the straight wall.
   // Give both the same outward normal for the sun's depth bias and TBN.
   const wallFace=A[2]===B[2]&&B[2]===C[2]&&C[2]===D[2];
   const signedArea=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]);
   const flip=wallFace?signedArea*A[2]<0:A[0]<0&&A[1]<leg;
   const m=batches[key],xs=flip?[A,D,C,A,C,B]:[A,B,C,A,C,D];
   const us=flip?[uv[0],uv[3],uv[2],uv[0],uv[2],uv[1]]:[uv[0],uv[1],uv[2],uv[0],uv[2],uv[3]],c=rgb(color);
   for(let i=0;i<6;i++){
     m.p.push(xs[i][0],xs[i][1],xs[i][2]+z0);m.uv.push(...(key==='rough'?us[i].map(u=>u*.5):us[i]));
     const shade=occlude?lighten(xs[i][2],xs[i][1]):1;
     m.rgb.push(c[0]*shade,c[1]*shade,c[2]*Math.min(1,shade+.013));
   }
 };
 const uv=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
 const arc=(t,r,z)=>[r*Math.cos(t),leg+r*Math.sin(t),z];
 for(const s of two){
   const z=s*depth;
   for(const [x,X] of [[-b,-r],[r,b]]){
     const foot=.549,topZ=z+s*.037,bottomZ=z+s*.064;
     // Red-grey render stays dominant. Split the real exterior triangles
     // at the two low stone courses and bridge their short horizontal caps.
     push('old',[x,foot,z],[X,foot,z],[X,top,z],[x,top,z],s<0?w2:wall,uv(x*.218,foot*.337,X*.218,top*.337));
     push('rough',[x,.025,bottomZ],[X,.025,bottomZ],[X,.171,bottomZ],[x,.171,bottomZ],0xa49884,uv(x/.69,0,X/.69,.46));
     push('rough',[x,.171,bottomZ],[X,.171,bottomZ],[X,.171,topZ],[x,.171,topZ],0xc3b39f,uv(x/.69,0,X/.69,.22));
     push('rough',[x,.171,topZ],[X,.171,topZ],[X,foot,topZ],[x,foot,topZ],0x9d8b7c,uv(x/.706,.215,X/.706,1.511));
     push('rough',[x,foot,topZ],[X,foot,topZ],[X,foot,z],[x,foot,z],0xb8a894,uv(x/.706,0,X/.706,.09));
   }
   for(const d of two){
     const x=d*(a+lip),X=d*r;
     push('rough',[X,.025,z],[X,.025,z+s*.064],[X,.171,z+s*.064],[X,.171,z],0x957e6c,uv(0,0,.093,.438));
     push('rough',[X,.171,z],[X,.171,z+s*.037],[X,.549,z+s*.037],[X,.549,z],0x958272,uv(0,.438,.073,1.545));
   }
 }
 archiveArchFaces(push,depth,a+lip,leg,r);
 const n=28;
 for(let i=0;i<n;i++){
   const t=i*Math.PI/n,t1=(i+1)*Math.PI/n;
   const shade=[0xa69682,0xaf9e87,0x9e8e7c,0xa99a87][(i*7)%4];
   for(const s of two){
     const z=s*depth,P=arc(t,r,z),Q=arc(t1,r,z);
     push('old',P,Q,[Q[0],top,z],[P[0],top,z],s<0?w2:wall,
          [[P[0]*.218,P[1]*.337],[Q[0]*.218,Q[1]*.337],[Q[0]*.218,top*.337],[P[0]*.218,top*.337]]);
   }
   // Stepped mouth ends transition into one continuous barrel; all ring and
   // jamb seams share endpoints. Longitudinal stations hold baked contact
   // shade from the two actual mouths, not a flat black mask or an invisible
   // collider. Alternating courses stagger the stones at the inside ceiling.
   for(let j=1;j<bands.length;j++){
     const z=bands[j-1],Z=bands[j],a0=localRadius(z),a1=localRadius(Z),shift=(i%2)*.49;
     push('rough',arc(t,a0,z),arc(t,a1,Z),arc(t1,a1,Z),arc(t1,a0,z),shade,
       uv(z/.608+shift,i*.966,Z/.608+shift,(i+1)*.966),true);
   }
 }
 for(const s of two){
   for(let j=1;j<bands.length;j++)for(let row=0;row<5;row++){
     const z=bands[j-1],Z=bands[j],x=s*localRadius(z),X=s*localRadius(Z);
     const y=leg*row/5,Y=leg*(row+1)/5,shift=(row%2)*.5;
     const c=[0xa69786,0x9e9181,0xa19583,0xa79888,0x9d8b7c][(row+j%3)%5];
     push('rough',[x,y,z],[X,y,Z],[X,Y,Z],[x,Y,z],c,uv(z/.717+shift,y/.421,Z/.717+shift,Y/.421),true);
   }
   block(s*(a+.19),0,.38,depth*2,top);
 }
 // Candidate sizes are design units, not historic survey measurements.
 // Remove no middle pavers: both wheelchair-width lines and side gutters
 // remain ordinary flat walkable ground.
 const base=new T.Color(),cols=[0xb8a797,0xb0a091,0xc0ad9a,0xa99c8b];
 for(let j=0;j<20;j++)for(let i=0;i<7;i++){
   const z=-depth+(j+.5)*depth*2/20,edge=i===0||i===6;
   const color=base.set(cols[(j+i)%cols.length]).multiplyScalar(lighten(z,.08)*(edge?.74:1)).getHex();
   k.paving(-a+(i+.5)*a*2/7,.009,z,a*2/7-.014,depth*2/20-.008,color);
 }
 // Restrained modern wayfinding on the stone jambs. Not a claim that the
 // monument has these fixtures or is open after dark.
 const lights=[];
 for(const [s,z] of [[-1,-1.23],[1,1.37]]){
   const x=s*(a-.047),y=2.004;
   box(x,y,z,.082,.186,.121,0x4d4640);box(x-s*.043,y,z,.032,.144,.097,0xa89573);
   const slit=new T.Mesh(new T.BoxGeometry(.012,.076,.092),new T.MeshBasicMaterial({color:0xc2a272,toneMapped:true}));
   slit.position.set(x-s*.063,y-.023,z+z0);
   slit.name='古谯门 · 虚拟导向灯';k.group.add(slit);
   const lamp=new T.PointLight(0xffca94,1.84,2.22,2);
   lamp.position.set(x-s*.235,y-.071,z+z0);k.group.add(lamp);lights.push({slit,lamp});
 }
 function stoneMap(kind){
  if(typeof document==='undefined')return null;
  const c=document.createElement('canvas'),N=c.height=c.width=low?128:256,ctx=c.getContext('2d',{willReadFrequently:true});
  if(!ctx)return null;
  let seed=kind==='old'?12369:612;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  ctx.fillStyle=kind==='old'?'#d8c6ba':'#dbd1c5';ctx.fillRect(0,0,N,N);
  for(let i=0;i<N*(kind==='old'?8:4);i++){
   const x=noise()*N,y=noise()*N,w=1+noise()*(kind==='old'?15:3);
   ctx.fillStyle=noise()<.65?'rgba(75,49,42,.038)':'rgba(255,244,227,.044)';
   ctx.fillRect(x,y,w,1.1+noise()*3);
  }
  if(kind!=='old'){
   ctx.fillStyle='#ada29a';ctx.fillRect(0,1.3,N,1.3);ctx.fillRect(0,0,.7,N);
   ctx.fillStyle='#f0e2d5';ctx.fillRect(0,2.4,N,1.1);ctx.fillRect(1,1,1,N-1);
  }
  const image=ctx.getImageData(0,0,N,N);
  for(let i=0;i<image.data.length;i+=4){const q=(noise()-.5)*(kind==='old'?15:20);for(let j=0;j<3;j++)image.data[i+j]+=q;}
  ctx.putImageData(image,0,0);
  const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
  texture.wrapS=texture.wrapT=T.RepeatWrapping;
  texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
  texture.anisotropy=low?1:6;return texture;
 }
 // Only this frame requires two-sided normals. Intersections share the same
 // authored boundary; no polygon offsets or extra front layer conceal seams.
 for(const [mat,{p,uv,rgb}] of Object.entries(batches)){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
   const settings={side:mat==='ring'?T.FrontSide:T.DoubleSide,vertexColors:true};
   const material=mat==='old'?new T.MeshLambertMaterial({...settings,map:stoneMap(mat)}):
     localArchitecturalBake(T,mat==='ring'?'arch':'ashlar',low,settings);
   const obj=new T.Mesh(geo,material);
   obj.name='古谯门 · '+{rough:'洞壁条石',ring:'券拱边石',old:'暗红灰浆面'}[mat];
   obj.receiveShadow=true;k.group.add(obj);
 }
 return t=>{for(const {slit,lamp} of lights){lamp.intensity=1.84+3.1*t;slit.material.color.setRGB(.571+.39*t,.405+.35*t,.241+.228*t)}};
}
