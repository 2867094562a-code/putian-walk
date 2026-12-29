import {portCuts,berthInterferes,berthSilt} from '../mazu-port-geometry.js';

// Distant ridges sit inside the same waterline envelopes used to clear
// the pier. The rock ledge narrows upwards into an asymmetric wooded crest.
export function offshoreRidge(k,x,z,sea,w,d,h,seed,low){
 const segments=low?16:23;
 const tints=[0x827f70,0x999282,0x6a8761,0x4b7856,0x3d6950,0x527458];
 const profile=[[1,-.69],[.922,.078],[.815,h*.13],[.62,h*.41],[.431,h*.68],[.215,h*.86],[0,h]];
 let outer;
 for(let i=0;i<profile.length;i++){
  const [scale,rise]=profile[i],row=[];
  for(let j=0;j<segments;j++){
   const a=Math.PI*2*j/segments;
   const band=.866+.063*Math.cos(3*a+seed)+.043*Math.cos(5*a-.38*seed)+.026*Math.sin(a*9+seed);
   const radius=scale*band;
   const bump=1+scale*(.28*Math.cos(a*2+.47*seed)+.17*Math.sin(a*5+.36*seed));
   const px=x+w*(Math.cos(a)*radius+.19*(1-scale)*Math.cos(seed));
   const pz=z+d*(Math.sin(a)*radius+.16*(1-scale)*Math.sin(seed));
   const y=sea+rise*bump;
   row.push([px,y,pz]);
   if(i===1&&(j+seed)%3===0)k.orb(px,y-.13,pz,.062*w,.44+.17*(j%5),.084*d,j%2?0x9f9686:0x807d6c,5,3);
   if(i===4&&(j+seed)%3===1)k.orb(px,y-.12,pz,.114*w,h*.13,.133*d,j%2?0x43725a:0x57835f,6,3);
  }
  if(outer)for(let j=0;j<segments;j++){
   const u=(j+1)%segments;
   if(i===profile.length-1)k.tri(outer[j],row[j],outer[u],tints[i-1]);
   else k.quad(outer[j],row[j],row[u],outer[u],tints[i-1]);
  }
  outer=row;
 }
}

// North is negative Z within the compressed model. The outline is guided by
// the public folded precinct map/overviews (not a geographic polygon or DEM):
// broad west headland, wooded rear hill, urban foreground and rocky east edge.
export function peninsula(k,low,sea,T){
 const {tree,orb,rod,box,tri,quad,local,rnd,finishQuad,panel,paving,block,flat}=k;
 const levels=[0x697568,0x718475,0x647b67,0x788877,0x899281],grass=[0x4d7550,0x64865a,0x587b56,0x527151,0x658661];
 const sections=[
   [-109,-58,-19,8],[-95,-65,-9,16],[-78,-72,9,16],[-63,-72,24,11.6],
   [-46,-77,28,8],[-24,-83,24,5.6],[-4,-89,28,2.4],[14,-89,27,1.3],
   [33,-96,30,.76],[37.48,-98,30,.4],[40.18,-100,30,.28],
   [45.53,-106,28,.16],[50.5,-110,28,.13],[53.6,-112,26,.07],[57,-112,25,.03]
 ];
 // Clip the actual coarse triangles, not merely the vertices that happen
 // to fall in the precinct. An outside high vertex must never pull a slope
 // across a landing or railing. Raw coast survives beyond the retaining toe.
 const cut=[-54.39,22.415,-63.38,27.47],W=sea+.037;
 function slice(poly,axis,v,side) {
   const r=[];
   for(let i=0;i<poly.length;i++){
     const a=poly[i],b=poly[(i+1)%poly.length],d=(a[axis]-v)*side,e=(b[axis]-v)*side;
     if(d>=0)r.push(a);
     if((d>0&&e<0)||(d<0&&e>0)){
       const t=d/(d-e),c=a.map((n,j)=>n+(b[j]-n)*t);c[axis]=v;r.push(c);
     }
   }
   return r;
 }
 const topFaces=[],rim=new Map();
 // One indexed skin joins the triangles at their actual clipped edges.
 // Averaged surface normals remove the checkerboard of faceted green wedges.
 const vertices=[],indices=[],byPoint=new Map();
 const coastIndex=p=>{
   const key=p.map(x=>Math.round(x*100000)).join(',');
   if(!byPoint.has(key)){byPoint.set(key,vertices.length/3);vertices.push(...p);}
   return byPoint.get(key);
 };
 const clip=[[0,cut[0],-1,cut[2],cut[3]],[0,cut[1],1,cut[2],cut[3]],
  [2,cut[2],-1,cut[0],cut[1]],[2,cut[3],1,cut[0],cut[1]]];
 const sectionsEnds=[[2,sections[0][0],1,-Infinity,Infinity],[2,sections.at(-1)[0],-1,-Infinity,Infinity]];
 // Upward surface faces are the only source used to place plants. At
 // overlaps use the higher, actually seen coast surface, not one height
 // equation independent of the mesh's current low/high tessellation.
 function surface(a,b,c,tint){
   const u=b[0]-a[0],v=b[2]-a[2],s=c[0]-a[0],t=c[2]-a[2],D=u*t-v*s;
   if(Math.abs(D)<1e-8)return;
   topFaces.push({a,b,c,u,v,s,t,D,minX:Math.min(a[0],b[0],c[0]),maxX:Math.max(a[0],b[0],c[0]),
     minZ:Math.min(a[2],b[2],c[2]),maxZ:Math.max(a[2],b[2],c[2])});
   indices.push(coastIndex(a),coastIndex(b),coastIndex(c));
 }
 function recordRim(a,b,boundaries){
   const key=p=>p.map(x=>Math.round(x*1e5)).join(',');
   if(Math.hypot(a[0]-b[0],a[2]-b[2])<.0001)return;
   for(const [axis,location,side,lo,hi] of boundaries){
     if(Math.abs(a[axis]-location)>1e-6||Math.abs(b[axis]-location)>1e-6)continue;
     const other=2-axis;
     if(Math.min(a[other],b[other])<lo-1e-6||Math.max(a[other],b[other])>hi+1e-6)continue;
     const id=[key(a),key(b)].sort().join(';');
     if(!rim.has(id))rim.set(id,{a,b,axis,side,location});
   }
 }
 const gradeDepth=27.4;
 const gradedRows=[0,1.27,2.74,4.53,6.77,9.21,11.87,14.61,17.1,20.17,23.5,26.2,gradeDepth];
 const edgeX=[cut[0],cut[0]+2.9,cut[0]+6.6,-40,-30,-20,-10,0,10,cut[1]-6.6,cut[1]-2.9,cut[1]];
 const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
 function redress(p){
   const [x,y,z]=p,d=Math.max(0,cut[2]-z);
   const shoulder=smooth((x-cut[0])/6.6)*smooth((cut[1]-x)/6.6);
   // No tall wall at the rear rail: its clipped inner edge becomes a low,
   // gently irregular shoulder. Rise back into the wooded hill in layers.
   const toe=.72+.47*Math.sin(x*.151+.61)+.31*Math.sin(x*.366-.92);
   const ramp=1-smooth(d/gradeDepth);
   return [x,y-(y-Math.min(y,toe))*shoulder*ramp,z];
 }
 function clippedFace(poly,c,grade=false) {
   if(poly.length<3)return;
   // Keep the coarse grass below the south plaza and the service lane.
   const face=grade?poly.map(redress):poly.map(p=>p[2]>=27.47&&p[0]>=-58&&p[0]<27
     ?[p[0],Math.min(p[1],-.138),p[2]]:p);
   portCuts(face,slice,faces=>{
     for(let j=2;j<faces.length;j++)surface(faces[0],faces[j-1],faces[j],c);
     for(let j=0;j<faces.length;j++)recordRim(faces[j],faces[(j+1)%faces.length],[...clip,...sectionsEnds]);
   });
 }
 function emitCoast(poly,c){
   if(poly.length<3)return;
   if(!poly.some(p=>p[2]<cut[2]&&p[2]>cut[2]-gradeDepth&&p[0]>=cut[0]&&p[0]<=cut[1])){
     // A coarse cell can cover the grade band without containing a vertex.
     const x=poly.map(p=>p[0]),z=poly.map(p=>p[2]);
     if(Math.max(...x)<=cut[0]||Math.min(...x)>=cut[1]||Math.max(...z)<=cut[2]-gradeDepth||Math.min(...z)>=cut[2]){
       clippedFace(poly,c);return;
     }
   }
   const west=slice(poly,0,cut[0],-1),east=slice(poly,0,cut[1],1);
   const inside=slice(slice(poly,0,cut[0],1),0,cut[1],-1);
   clippedFace(west,c);clippedFace(east,c);
   clippedFace(slice(inside,2,cut[2]-gradeDepth,-1),c);
   clippedFace(slice(inside,2,cut[2],1),c);
   const band=slice(slice(inside,2,cut[2],-1),2,cut[2]-gradeDepth,1);
   for(let j=0;j<gradedRows.length-1;j++){
     const strip=slice(slice(band,2,cut[2]-gradedRows[j],-1),2,cut[2]-gradedRows[j+1],1);
     if(strip.length<3)continue;
     for(let i=0;i<edgeX.length-1;i++)
       clippedFace(slice(slice(strip,0,edgeX[i],1),0,edgeX[i+1],-1),c,true);
   }
 }
 function outside(poly,c){
   for(const [axis,edge,side] of clip){
     emitCoast(slice(poly,axis,edge,side),c);
     poly=slice(poly,axis,edge,-side);
     if(poly.length<3)break;
   }
 }
 for(let j=1;j<sections.length;j++){
  const [z0,left,right,h0]=sections[j-1],[z1,L,R,h1]=sections[j];
  for(let i=0;i<17;i++){
   const a=i/17,b=(i+1)/17;
   function p(z,x1,x2,v,h){
     const x=x1+(x2-x1)*v,gap=Math.max(0,Math.min(1,(Math.min(x+22,21-x)+7)/7)),t=Math.sin(Math.PI*v);
     let y=h*t**.66 + (Math.sin(x*.313)+Math.sin(z*.318+x*.16))*.67;
     if(x>21&&z>-30&&z<5)y=Math.min(y,-1.12-.78 * Math.sin(gap+.12)+.14*x%1);
     // Tuck the old bank under the lane and the new continuous beach.
     if(z>=37.48)y=Math.min(y,-.164);
     if(z>=50.5)y=Math.min(y,-.236-(z-50.5)*.425);
     if(v===0||v===1)y=Math.min(z>=50.5?y:W,W);
     return [x,y,z];
   }
   const A=p(z0,left,right,a,h0),B=p(z0,left,right,b,h0),C=p(z1,L,R,b,h1),D=p(z1,L,R,a,h1);
   const c=i>0&&i<16?grass[(i+j)%5]:levels[(j+2*i)%5];
   outside([A,D,C],c);outside([A,C,B],c);
  }
 }
 // The side hill has one real cove immediately around the boat display.
 // Its original elevation/layout is retained. Close the exposed edges
 // below that land, not the open water in the middle.
 const east=(x,z)=>{
   const u=(x-21.92)/48.81,v=(z+27.1)/60.29;
   const c=Math.max(0,1.02-v*v),dip=Math.exp(-Math.pow((z+7.13)/(6.8+Math.max(0,x-22.04)*.067),4));
   const h=-1.667+13.88*c*Math.sin(Math.PI*Math.min(1,Math.max(0,u)))**.68
     *(1.0-1.22*dip) +
     (Math.sin(x*.55)*Math.cos(.292*z))*.59*c*Math.sin(Math.PI*Math.min(1,Math.max(0,u)));
   const rim=smooth((31-z)/8.6)*smooth((z+89)/7.1);
   return berthSilt(x,W+(h-W)*rim,z,sea);
 };
 const mesh=low?18:29,steps=low?44:62;
 const eastEdges=[[0,22,1,-89,31],[0,71.42,-1,-89,31],[2,-89,1,22,71.42],[2,31,-1,22,71.42]];
 for(let j=0;j<steps;j++)for(let i=0;i<mesh;i++){
   const x=22+49.42*i/mesh,u=22+49.42*(i+1)/mesh;
   const z=-89+120*j/steps,o=-89+120*(j+1)/steps;
   const A=[x,east(x,z),z],B=[u,east(u,z),z],C=[u,east(u,o),o],D=[x,east(x,o),o];
   const tint=grass[(j+3*i)%grass.length];
   for(const face of [[A,D,C],[A,C,B]])portCuts(face,slice,faces=>{
     for(let n=2;n<faces.length;n++)surface(faces[0],faces[n-1],faces[n],tint);
     if(i===0||i===mesh-1||j===0||j===steps-1)
       for(let n=0;n<faces.length;n++)recordRim(faces[n],faces[(n+1)%faces.length],eastEdges);
   });
 }
 const landGeo=new T.BufferGeometry();
 landGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 landGeo.setIndex(indices);landGeo.computeVertexNormals();
 const normal=landGeo.attributes.normal,colors=[];
 const lichen=new T.Color(0x7d855f),stone=new T.Color(0x797b72),deep=new T.Color(0x4d684f),p=new T.Color();
 for(let i=0;i<normal.count;i++){
   const x=vertices[i*3],y=vertices[i*3+1],z=vertices[i*3+2];
   const tuft=Math.sin(x*.42+z*.27+Math.sin(z*.37))*.5+.5;
   const fleck=Math.cos(z*.81-x*.53)*.5+.5;
   const vein=Math.sin(x*.7-z*.29+Math.sin(y*1.1+x*.16))*.5+.5;
   const crag=smooth((.83-normal.getY(i))/.45)*(.38+.62*vein);
   p.copy(deep).lerp(lichen,.27+.41*tuft+.11*fleck).lerp(stone,crag*.76)
     .multiplyScalar(.88+.12*fleck+.13*smooth((y-sea)/2.5));
   colors.push(p.r,p.g,p.b);
 }
 landGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 // Tiled soil/lichen grain derives both albedo and tangent normal from the
 // same hand-built height field. This is not a photograph or a geometry bake.
 const N=low?64:128,heights=new Float32Array(N*N);
 const albedo=new Uint8Array(4*N*N),normals=new Uint8Array(4*N*N),uv=[];
 const gray=(i,j)=>{const n=Math.sin((i%N)*12.9898+(j%N)*78.233)*43758.5453;return n-Math.floor(n)};
 // Wrap the interpolation lattice itself, including the shared seam.
 function soil(u,v,n){
   const x=u*n,z=v*n,i=Math.floor(x),j=Math.floor(z),s=smooth(x-i),t=smooth(z-j);
   const row=y=>gray(i%n,y%n)*(1-s)+gray((i+1)%n,y%n)*s;
   return row(j)*(1-t)+row(j+1)*t;
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const u=i/N,v=j/N,d=j*N+i,g=gray(i,j);
   const lichen=soil(u,v,4),grit=soil(u,v,21),patch=soil(u,v,9);
   const tint=.46*lichen+.33*patch+.21*grit;
   heights[d]=.34*tint+.23*grit+.23*g+.2*Math.pow(g,6);
   albedo[d*4]=215+22*tint+12*g;
   albedo[d*4+1]=213+28*tint+9*g;
   albedo[d*4+2]=209+23*tint+14*g;albedo[d*4+3]=255;
 }
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   const d=(j*N+i)*4,read=(x,z)=>heights[((z+N)%N)*N+(x+N)%N];
   const x=(read(i-1,j)-read(i+1,j))*1.26,z=(read(i,j-1)-read(i,j+1))*1.26,length=Math.hypot(x,z,1);
   normals[d]=127.5*(x/length+1);normals[d+1]=127.5*(z/length+1);
   normals[d+2]=127.5*(1/length+1);normals[d+3]=255;
 }
 for(let i=0;i<normal.count;i++)uv.push(vertices[i*3]/4.9,vertices[i*3+2]/4.9);
 landGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const surfaceMap=bytes=>{
   const tex=new T.DataTexture(bytes,N,N);
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
   tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;
   tex.anisotropy=low?1:4;tex.needsUpdate=true;return tex;
 };
 const map=surfaceMap(albedo);map.colorSpace=T.SRGBColorSpace;
 const skin=new T.Mesh(landGeo,new T.MeshStandardMaterial({vertexColors:true,roughness:.96,
   map,normalMap:surfaceMap(normals),normalScale:new T.Vector2(.24,.24)}));
 skin.name='湄洲岛 · 连续地形地表';k.group.add(skin);
 const anchorY=(x,z)=>{
   let height=NaN;
   for(const {a,b,c,u,v,s,t,D,minX,maxX,minZ,maxZ} of topFaces){
     if(x<minX-1e-6||x>maxX+1e-6||z<minZ-1e-6||z>maxZ+1e-6)continue;
     const X=x-a[0],Z=z-a[2],p=(X*t-Z*s)/D,q=(u*Z-v*X)/D;
     if(p>=-1e-6&&q>=-1e-6&&p+q<=1.000001){
       const y=a[1]+p*(b[1]-a[1])+q*(c[1]-a[1]);
       height=Number.isFinite(height)?Math.max(y,height):y;
     }
   }
   return height;
 };
 const roots=[],sink=[],rock=[0x557752,0x637764,0x646e63,0x687569];
 const capSamples=[];
 // At the rear court the peninsula was cut away for the paving, but its
 // elevated exposed edge was open (“arch” from below). Take each actual
 // clipped rim back down to bedrock; layer pivots lie outside the rail and
 // never extend top elevations, the skyline, or the navigable bounds.
 for(const {a,b,axis,side,location} of rim.values()){
   if(Math.max(a[1],b[1])<=sea+.045)continue;
   const foot=sea-.44,nearCourt=clip.some(c=>c[0]===axis&&c[1]===location),rear=axis===2&&location===cut[2],bands=rear?[0,.48,1]:[0,.18,.54,1];
   const level=(p,t)=>{
     const q=[...p];
     const height=Math.max(0,p[1]-foot);
     q[1]=p[1]-height*t;
     q[axis]+=side*Math.min(rear?.131:nearCourt?.365:1.04,height*.18)*t;
     return q;
   };
   for(let j=0;j<bands.length-1;j++){
     const l=bands[j],h=bands[j+1];
     quad(level(a,l),level(b,l),level(b,h),level(a,h),rock[(j+(Math.floor((a[0]+b[0]+a[2]+b[2])*.27)&1))%rock.length]);
   }
   capSamples.push({a,b,foot,axis,side,location});
 }
 function makeTree(x,z,scale,origin){
   const y=anchorY(x,z),r=.193*scale;
   const near=[[x,z],[x-r,z],[x+r,z],[x,z-r],[x,z+r]].map(([X,Z])=>anchorY(X,Z));
   if(near.some(e=>!Number.isFinite(e))||Math.min(...near)<=sea+.12){
     // CoastKit tree uses exactly three seeded samples per branch. Keep
     // downstream architecture/random placements identical when a floating
     // tree is removed, without emitting a buried copy of its geometry.
     for(let n=(low?5:8)*3;n>0;n--)rnd();
     sink.push({x,z,origin});return;
   }
   const root=Math.min(y-.15,Math.min(...near)-.097);
   tree(x,root,z,scale,true);
   roots.push({x,z,root,y,edge:Math.min(...near),origin});
 }
 for(let i=0;i<(low?55:88);i++){
  const z=-91+rnd()*121,x=rnd()*.7>.3?-28-rnd()*43:14+rnd()*15;
  // Radius-inclusive setback, not only a test of the centre.
  if(x+4.49>cut[0]&&x-4.49<cut[1]&&z+4.52>cut[2]&&z-4.52<cut[3])continue;
  if(x>21&&z>-34&&z<6)continue;
  // The old hand-guessed elevation consumed one sample on these outcomes.
  if(z<-10)rnd();
  if(z<-52||x<-55)makeTree(x,z,.776+rnd()*.988,'coarse');
  else{
   const rx=2.24+rnd()*2,ry=.8+rnd(),rz=2.32+rnd()*2,y=anchorY(x,z);
   if(Number.isFinite(y)&&y>sea+.08){
    if(z<cut[2]){
     // Small patches tucked into the slope are not giant leaves crossing
     // a valley in midair. Each lobe gets its own ground sample.
     for(const [u,v] of [[-.31,-.17],[.13,.14],[.31,-.12]]){
      const U=x+rx*u,V=z+rz*v,h=anchorY(U,V);
      if(Number.isFinite(h)&&h>sea+.08)orb(U,h-ry*.177,V,rx*.36,ry*.51,rz*.33,grass[(i+(u>0?1:0))%5],7,4);
     }
    }else if(!(z+rz>26.4&&x+rx> -5.6&&x-rx<34.41))orb(x,y+ry*.08,z,rx,ry,rz,grass[i%5],7,4);
   }
  }
 }
 // 01-020: interlocking coastal woodland frames the open court and
 // breaks the bare silhouette. Sample the same triangles that are rendered,
 // then inset each canopy by its full radius outside the playable precinct.
 const daub=[0x4b7250,0x507844,0x60884e,0x3e6449,0x5d805b,0x668349,0x75915e];
 for(let i=0;i<(low?25:47);i++){
   const j=i%3,k=Math.floor(i/3),q=k*.61+j*.39;
   const x=j===0?-60.12-2.27*Math.sin(q*2.7):j===1?-71.49-2.13*Math.cos(q*2.48):-64.26+k*3.42;
   const z=j===2?-71.08-2.81*Math.sin(q*2.8):-60.11+k*5.18+(j===0?2.29:0);
   const y=anchorY(x,z),r=1.19+.44*(1+Math.sin(k*2.91+j));
   if(!Number.isFinite(y)||y<.47||x+r+1.31>cut[0]&&x-r-1.31<cut[1]&&z+r+1.38>cut[2]&&z-r-1.38<cut[3])continue;
   if(j===2){
    // The stems of the woodland clusters were intentionally sparse, but
    // against the close rear slope the loose spherical crowns read as
    // floating. Here use low coastal scrub embedded in its local slope.
    for(let f=0;f<(low?2:3);f++){
     const a=f*2.399+q,u=x+Math.cos(a)*r*.60,v=z+Math.sin(a)*r*.61,h=anchorY(u,v);
     if(Number.isFinite(h)&&h>.25)orb(u,h-.165*r,v,r*(.51+.04*f),r*(.32+.045*f),r*.53,
       daub[(f+i*3)%daub.length],low?6:7,4);
    }
    continue;
   }
   const stem=.72+.31*Math.cos(q*3.29),n=low?3:4;
   {
    const edge=Math.min(y,anchorY(x-.107,z),anchorY(x+.107,z),anchorY(x,z-.107),anchorY(x,z+.107));
    const root=Number.isFinite(edge)?edge-.103:y-.23;
    rod([x,root,z],[x+.28,y+stem+1.31,z+.19],.105,0x594938,5,.065);
    roots.push({x,z,root,y,edge:Number.isFinite(edge)?edge:y,origin:'woodland'});
   }
   for(let f=0;f<n;f++){
     const a=f*2.399+q,y0=y+stem+(.86+f*.23)*r;
     orb(x+Math.cos(a)*r*.58,y0,z+Math.sin(a)*r*.61,r*(.83+.064*f),r*(.64+.07*(i%3)),r*.88,
       daub[(f+i*3)%daub.length],low?6:7,4);
   }
 }
 // Clumps spill down the upper headland. Independent samples leave the
 // precinct's seeded vegetation sequence and all walking surfaces intact.
 for(let i=0;i<(low?56:105);i++){
   const x=-56+65*gray(i,23),z=cut[2]-4-32*gray(i,39);
   const r=1.06+1.67*gray(i,17);
   for(let j=0;j<(low?2:3);j++){
     const a=i*2.41+j*2.09,u=x+.69*r*Math.cos(a),v=z+.64*r*Math.sin(a),y=anchorY(u,v);
     if(!(y>sea+1.04)||v+r>cut[2]-.6)continue;
     const size=r*(.63+.29*gray(i,27+j));
     orb(u,y-.16*size,v,size,.67*size,.89*size,daub[(i*5+j)%daub.length],low?6:7,4);
   }
 }
 // Pale weathered intrusions in the wooded rear hill in 01-020. They
 // are decorative silhouettes, not surveyed rocks or added trail obstacles.
 for(let i=0;i<8;i++){
   const z=-70.24-.57*(i%3),x=-55.76+i*1.39,y=anchorY(x,z);
   if(y>0)orb(x,y-.15,z,.84+.11*(i%4),.64+.16*(i%3),1.31,levels[(i+2)%levels.length],7,4);
 }
 for(let i=0;i<(low?33:61);i++){
   const x=25.3+rnd()*35.69,z=-83.11+rnd()*106.7,y=east(x,z);
   if(y<.28||(x<36&&z>-17&&z<5))continue;
   makeTree(x,z,.783+rnd()*.991,'east');
   const rx=x+.418,rz=z+.887,h=anchorY(rx,rz);
   if(i%5===0&&Number.isFinite(h)&&h>sea+.06)orb(rx,h-.16,rz,1.846,.937,1.641,levels[i%5],7,4);
 }
 function coastRoad(x,z){
   const riverDeck=2.84-Math.max(0,Math.abs(z+7.13)-9)*.403;
   return Math.max(east(x,z)+.081,riverDeck);
 }
 let px=61.841,pz=-88;
 for(let i=1;i<=43;i++){
  const z=-88+i*2.445,x=61.7+2.69*Math.sin(i*.22)+2.29*Math.sin(i*.093);
  const a=[px-.81,coastRoad(px-.81,pz),pz],b=[px+.81,coastRoad(px+.81,pz),pz],
        c=[x+.81,coastRoad(x+.81,z),z],d=[x-.81,coastRoad(x-.81,z),z];
  quad(a,d,c,b,0x797c71);
  for(const s of [-1,1]){
    rod(s<0?a:b,s<0?d:c,.033,0xadb0a4,4,.033,false);
    if(Math.abs(z+7.13)<13.6)rod([x+s*.833,c[1],z],[x+s*.833,c[1]+.73,z],.081,0x918e85,5);
   }
   if(Math.abs(z+7.13)<12.8){
     for(const s of [-1,1])rod([px+s*.83,a[1]+.73,pz],[x+s*.83,c[1]+.73,z],.069,0xa9a59a,5);
     if(i%4===0)box(x,(c[1]+sea)/2,z,1.02,c[1]-sea,.779,0x8c9288);
   }
  px=x;pz=z;
 }
 // Finish the hill trail on dry ground instead of sending a thin strip
 // down the steep slope into the berth. Recess the buttress into the hill.
 const top=coastRoad(px,pz)+.083;
 rod([px,top-2.18,pz],[px,top,pz],1.77,0x858273,14,1.62);
 for(let j=0;j<=8;j++){
  const a=-2.05+j*.5125;
  const at=(b,h)=>[px+1.524*Math.sin(b),top+h,pz+1.524*Math.cos(b)];
  rod(at(a,0),at(a,.91),.077,0x736c5a,6);
  if(j>0)for(const h of [.4,.8])rod(at(a,h),at(a-.5125,h),.048,0xbbaa87,5);
 }
 for(let i=0;i<28;i++){
   const x=34+i*1.266,z=24.476+1.41*Math.sin(i*.79)+.67*Math.cos(i*3.25),y=anchorY(x,z);
   if(!Number.isFinite(y))continue;
   const s=.79+.361*Math.sin(i*2.977)+.201*Math.cos(i*1.87);
   orb(x,y-.29,z,s*1.84,s*(.83+.17*Math.cos(i)),1.5*s,levels[(i+2)%5],7,4);
   const u=x-.61,v=z-1.24,h=anchorY(u,v);
   if(Number.isFinite(h)&&h>sea+.93&&i%4!==1)
    orb(u,h-.31,v,s*(1.31+.143*(i%4)),s*(.91+.224*Math.sin(i)),1.03*s,daub[i%7],7,4);
 }
 // Faceted granite at the east waterline. Leave the live mast and boat
 // demonstration in open water; no invented boulders through its hull.
 for(let i=0;i<67;i++){
  const z=-76+i*1.76,y=sea-.33;
  const x=70.9+1.93*Math.sin(i*.428)+rnd()*4.41;
  if(z>-20&&z<5)continue;
  const r=.8+rnd()*1.55;
  orb(x,y,z,r*(1+rnd()*.5),.64+rnd()*1.23,r*.76,levels[i%5],6,4);
 }
 // The broad paved area outside the courts and the west-side settlement
 // replace the V5 sheer south and west sea boundaries.
 box(-15.89,-.675,33.58,82.11,1.215,12.91,0x8e836d);
 for(let j=0;j<6;j++)for(let i=0;i<26;i++){
  const x=-55.4+3.16*i,z=28.21+j*2.15;
  paving(x,-.041,z,3.126,2.119,(i+j)%3?0xb5ab96:0xbdb4a2);
 }
 // The lane surface and supporting wall are one solid run in meizhou-beach.
 for(let i=-16;i<=15;i++)flat(i*2.5-15,.016,42.94,.974,.074,0xbfb8ab);
 for(const [x,z,r] of [[-60.16,7.3,1.24],[-60.19,21.7,1.18],[-54.14,36.4,.99],[-47.7,46.6,.68],[-38.8,47,.65],[-29.6,45,.65],[-20,47,.78],[-10,47,.78],[.1,47.8,.88]]){
   local(x,0,z,(-.2+rnd()*.21),()=>{
     const h=3.51*r,w=7.44*r,d=5.87*r;
     box(0,h/2,0,w,h,d,rnd()>.5?0xc2b0a1:0xd9ccb8);
     panel('brick',0,h*.652,d/2+.011,w,h*.66,w/2.5,2,0xb08a7a);
     for(const s of [-1,1]){
       finishQuad('greyTile',[-w*.53,h+.19,s*d*.56],[w*.53,h+.19,s*d*.56],[w*.53,h+1.26*r,0],[-w*.53,h+1.26*r,0],w/1.53,d/4,0,0,0x9c9387);
       if(s>0)rod([-w*.54,h+1.28*r,0],[w*.54,h+1.28*r,0],.09*r,0x6b615b,6);
       tri([s*w*.498,h,d*.5],[s*w*.498,h,-d*.5],[s*w*.498,h+1.28*r,0],0xcdbaa4);
     }
     if(z>=45)laneHouse(k,w,h,d,r);
     else for(const t of [-1,0,1])box(t*w*.249,h*.65,d/2+.03,.87*r,1.123*r,.08,0x626963);
   });
 }
 // Optional diagnostics in the isolated QA build only; no runtime
 // public route, visibility or gameplay API is added.
 if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__)
  k.group.userData.maZuTerrainQA={roots,sink,capSamples,topFaces:topFaces.length,shore:[anchorY(29.42,-7.65),sea]};
 return {anchorY,makeTree};
}

// The rear faces the temple and the deep porch opens to the boardwalk.
// Both elevations follow the lot's local axes and the same roof width.
function laneHouse(k,w,h,d,r){
 const {box,local,rod,panel,lantern,finishQuad,detailLow:low}=k;
 const wood=0x76402e,oak=0x96684a,trim=0xd5bd91;
 box(0,-.135,0,w+.22,.29,d+.28,0x9d9382);
 box(0,.173*r,0,w+.096,.352*r,d+.077,0x887e72);
 for(const s of [-1,1]){
   const front=s>0;
   local(0,0,d*.5*s,front?0:Math.PI,()=>{
     if(!front)panel('brick',0,h*.538,.012,w-.079,h*.668,w/2.5,1.96,0xb58978);
     box(0,h-.082,.079,w+.33,.17,.167,wood);
     box(0,.515*r,.084,w,.087,.162,trim);
     box(0,.05,.31,w+.32,.102,front?1.73:.96,0xafa08b);
     box(0,1.38*r,.067,1.423*r,2.74*r,.096,trim);
     for(const a of [-1,1]){
       box(a*.302*r,1.34*r,.133,.598*r,2.57*r,.077,wood);
       box(a*.302*r,1.83*r,.18,.478*r,.98*r,.024,0x314a45);
       box(a*.078*r,1.21*r,.186,.065,.055,.065,0xc6934c);
       const x=w*a*.304;
       box(x,h*.478,.052,w*.223,r*1.716,.102,trim);
       box(x,h*.478,.111,w*.192,r*1.52,.065,front?0x244040:0x38484b);
       box(x,h*.478,.172,w*.205,r*.097,.073,wood);
       for(const j of [-1,0,1])box(x+j*w*.049,h*.478,.169,.043,r*1.54,.055,wood);
       box(x,h*.231,.116,w*.246,.097,.26,0xd3bca1);
       box(a*w*.47,h*.495,.072,.133,h,.17,oak);
     }
     if(!front)return;
     const e=h-.219,extent=.936;
     finishQuad('greyTile',[-w*.537,e-.256,extent],[w*.537,e-.256,extent],
       [w*.537,e,.042],[-w*.537,e,.042],w/1.38,.52,0,0,0x7a8885);
     box(0,e-.281,extent-.04,w*1.073,.137,.136,wood);
     for(let i=-3;i<=3;i++){
       const x=w*i*.15;
       rod([x,e-.358,extent+.05],[x,e-.078,.026],.072,oak,low?4:6,.072,false);
     }
     for(const a of [-1,1]){
       box(a*w*.465,(e-.25)*.5,extent-.088,.134,e-.25,.138,wood);
       box(a*w*.465,.194,extent-.088,.23,.264,.226,0x938c80);
       lantern(a*w*.262,e-.571,extent-.076,.49,0xca3319);
     }
   });
   local(s*w*.5,0,0,s*Math.PI*.5,()=>{
     panel('brick',0,h*.501,.015,d-.02,h*.67,d/2.5,1.88,0xb69278);
     box(0,h-.02,.033,d+.18,.161,.13,trim);
     box(0,h*.531,.07,d*.29,h*.38,.098,trim);
     box(0,h*.531,.135,d*.25,h*.31,.052,0x364540);
     for(const j of [-1,0,1])box(j*.32*r,h*.531,.169,.05,h*.31,.038,wood);
     for(const t of [-1,1])rod([0,h+1.248*r,.063],[t*d*.53,h+.096,.063],.096,oak,6);
   });
 }
}
