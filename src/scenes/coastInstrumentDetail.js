import * as T from 'three';
import hero from '../materials/assets/xinghua-gong-profile.json' with {type:'json'};
const tau=Math.PI*2;
/** Turn musician-grade rounded outlines into original 3D exhibit shells.
 * Units and fixtures preserve the original models; not a measured replica.
 */
function grid(rows,n,point,index,uv){
 const p=[],t=[],idx=[];
 for(let j=0;j<rows;j++)for(let i=0;i<=n;i++){
  const a=i/n;p.push(...point(j,a));t.push(...uv(j,a));
  if(j<rows-1&&i<n){const ii=j*(n+1)+i;idx.push(...index(ii,ii+n+1));}
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
 geo.setAttribute('uv',new T.Float32BufferAttribute(t,2));
 geo.setIndex(idx);geo.computeVertexNormals();
 // Close the duplicate UV seam in the actual shading normals.
 const normals=geo.getAttribute('normal'),a=new T.Vector3(),b=new T.Vector3();
 for(let j=0;j<rows;j++){
  const h=j*(n+1),f=h+n;
  a.fromBufferAttribute(normals,h);b.fromBufferAttribute(normals,f);a.add(b).normalize();
  normals.setXYZ(h,a.x,a.y,a.z);normals.setXYZ(f,a.x,a.y,a.z);
 }
 return geo;
}
function bakedHeroGong(k,x,y,z,r){
 // Match the exact Cycles low receiver in normalized units. UV seam
 // vertices are duplicated for rendering, but share the same authored normal.
 const pos=[],norm=[],uv=[],ix=[],N=hero.sides,atlas=hero.atlas,P=hero.lowRows.map(i=>hero.profile[i]);
 for(const [region,start,end] of [['back',0,atlas.backEnd],['rim',atlas.backEnd,atlas.frontStart],['front',atlas.frontStart,P.length-1]]){
  const first=pos.length/3,ring=region==='back'?atlas.backEnd:atlas.frontStart;
  for(let j=start;j<=end;j++){
   const [q,d]=P[j],before=P[Math.max(0,j-1)],next=P[Math.min(j+1,P.length-1)];
   const dr=next[0]-before[0],dz=(next[1]-before[1])*hero.thickness,L=Math.hypot(dr,dz)||1;
   for(let i=0;i<=N;i++){
    const a=tau*i/N,C=Math.cos(a),S=Math.sin(a);
    pos.push(x+r*q*C,y+r*q*S,z+r*(d+hero.offsetZ)*hero.thickness);
    norm.push(dz*C/L,dz*S/L,-dr/L);
    if(region==='rim'){
     const [a,b,c,d]=atlas.rimUV;uv.push(a+(c-a)*i/N,b+(d-b)*(j-start)/(end-start));
    }else{
     const [U,V]=atlas[region+'Center'],Q=atlas.discRadius*q/P[ring][0];
     uv.push(U+Q*C,V+Q*S);
    }
    if(j<end&&i<N){
     const u=first+(j-start)*(N+1)+i,v=u+N+1;
     ix.push(u,u+1,v+1,u,v+1,v);
    }
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 k.detail('gongHeroBronze',g,0xd7a051,.87);
}
export function gongPlate(k,x,y,z,r,low,mini=false){
 if(!mini&&Math.abs(r-.442)<1e-5)return bakedHeroGong(k,x,y,z,r);
 // Profile advances from the rear face, around the rolled outer hem, to
 // the gently raised strike area. No stacked cylinders or blank gold disc.
 const shape=[[.00017,-.41],[.18,-.411],[.39,-.285],[.62,-.231],[.83,-.18],[.958,-.155],
  [.989,-.135],[1,-.101],[.999,-.061],[.986,-.031],[.949,-.013],[.896,.003],
  [.785,.026],[.647,.051],[.534,.067],[.435,.101],[.365,.143],[.295,.218],
  [.231,.247],[.141,.249],[.00017,.247]];
 const small=mini||r<.2,depth=mini?.54:.92;
 const selectors=small&&low?[0,3,5,7,9,11,14,17,18,20]:small||low?[0,2,4,5,7,8,10,12,14,16,17,19,20]:null;
 const P=selectors?selectors.map(i=>shape[i]):shape,verts=low?(small?14:22):(small?22:36);
 const g=grid(P.length,verts,(j,a)=>{
  const t=a*tau,[u,d]=P[j],disk=r*u;
  const hand=u*(1-u)*((Math.sin(t*7)+.62*Math.cos(t*11))*r*.017);
  return [x+disk*Math.cos(t),y+disk*Math.sin(t),z+(d+.061)*depth*r+hand];
 },(i,j)=>[i,i+1,j+1,i,j+1,j],(j,a)=>{
  const u=P[j][0],t=a*tau;
  return [.51+.5*u*Math.cos(t),.51+.5*u*Math.sin(t)+.0001*j];
 });
 k.detail('bronze',g,0xd7a051,.87);
}
export function craftBevelBox(k,x,y,z,w,h,d,r,kind,tint,vertical=false){
 const cap=Math.min(r,w*.24,h*.24,d*.24),a=w*.5-cap,b=h*.5-cap;
 const q=new T.Shape();q.moveTo(-a,-b);q.lineTo(a,-b);q.lineTo(a,b);q.lineTo(-a,b);q.closePath();
 const g=new T.ExtrudeGeometry(q,{depth:d-2*cap,bevelEnabled:true,bevelThickness:cap,bevelSize:cap,bevelSegments:k.detailLow?1:2,steps:1,curveSegments:2});
 g.translate(x,y,z-d*.5+cap);
 const p=g.getAttribute('position'),uv=g.getAttribute('uv');
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)-x,v=p.getY(i)-y,l=p.getZ(i)-z;
  uv.setXY(i,vertical?v*.89+l*.20:u*.52+l*.21,(vertical?u*3.1:l*1.72+v*4.4)+u*.037);
 }
 k.detail(kind,g,tint,.96);
}
export function musicBenchTop(k,x,y,z,w,h,d){
 craftBevelBox(k,x,y,z,w,h,d,.023,'timber',0x9b6240);
}
export function musicBenchFeetShadow(k,x,z,w,d){
 // Shadow is limited to the four actual feet and at the floor plane; not
 // a dark-mask shortcut for intersections, or a full room color filter.
 for(const s of [-1,1])for(const t of [-1,1])
  k.detailShadow(x+s*(w*.5-.115),.0168,z+t*d*.357,.149,.111,.21);
}
export function luteBody(k,s,outline,part){
 // Piecewise rounded outline, first expanding across the wooden soundboard
 // and then shrinking onto the concave rear ribs. Use the same outline and
 // fit around the existing frets, bridge and peg box without relocating them.
 const close=new T.CatmullRomCurve3(outline.map(([x,y])=>new T.Vector3(x,y,0)),true,'centripetal');
 const n=k.detailLow?32:50;
 if(part!=='back'){
  const pos=[],uv=[],ix=[],N=n;
  const centerY=.158;
  for(let j=0;j<4;j++)for(let i=0;i<=N;i++){
   const c=close.getPoint(i/N),r=[.002,.58,.94,1][j],x=c.x*r,y=centerY+(c.y-centerY)*r;
   const z=.059+(.011*Math.cos(.5*Math.PI*r))*Math.pow(Math.max(0,1-Math.max(0,y-.126)*1.17),1.2);
   pos.push(x*s,y*s,z*s);uv.push(y*1.28+.17,x*3.21+.53);
   if(j<3&&i<N){const a=j*(N+1)+i,b=a+N+1;ix.push(a,b+1,a+1,a,b,b+1);}
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
  // Outline orientation comes from the outline points; face always points
  // out toward the bridge and strings at positive Z.
  const norm=geo.getAttribute('normal');
  if(norm.getZ(N+3)<0){for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];geo.setIndex(ix);geo.computeVertexNormals();}
  k.detail('soundboard',geo,0xe7bd85,.97);
 }
 if(part!=='front'){
  const rings=[[.003,-.153],[.24,-.151],[.52,-.126],[.73,-.091],[.875,-.045],[.968,.006],[1,.051],[.995,.062]];
  const g=grid(rings.length,n,(j,t)=>{
   const v=close.getPoint(t),[r,z]=rings[j],y=.23+(v.y-.23)*(.941+.059*r);
   const thickness=Math.max(.31,1-Math.max(0,y-.11)*.79);
   const rib=Math.sin(tau*(t*9+.03*Math.sin(tau*t)))*.0019*r;
   return [s*v.x*r,s*y,s*(z<.006?z*thickness+rib:z)];
  },(a,b)=>[a,b+1,a+1,a,b,b+1],(j,t)=>{
   const o=close.getPoint(t),r=rings[j][0];return [o.y*1.32+.25,o.x*r*4.03+.49];
  });
  const a=g.getAttribute('normal');if(a.getZ(n+5)>0){
   const ix=Array.from(g.index.array);for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];
   g.setIndex(ix);g.computeVertexNormals();
  }
  k.detail('timber',g,0x905837,.94);
 }
}

export function musicFloor(k,w,d){
 // Stagger the physical hardwood strips. The thin chamfer exposes their
 // top edges in sidelight, while the joints open to the dark sub-floor.
 // Keep the existing floor plane at .015 and every door/collider unchanged.
 const count=k.detailLow?9:11,ww=w/count;
 for(let i=0;i<count;i++){
  const x=(i+.5-count/2)*ww;let z=-d*.5+.003,j=0;
  while(z<d*.5-.006){
   const end=d*.5-.003,endCandidate=z+1.79+.283*Math.sin(9.4*i+2.7*j)+(j===0?(i%4-.9)*.376:0);
   const z2=end-endCandidate<.1?end:endCandidate,length=z2-z;
   const tone=[0xc4a283,0xbb9774,0xc0a284,0xc6aa8a,0xb99776][(i*3+j)%5];
   const p=[],t=[],ind=[];
   const b=.0032,v=.0011;
   const sides=[[-1,-1],[1,-1],[1,1],[-1,1]];
   for(const top of [false,true])for(const [sx,sz] of sides){
    const u=sx*(ww*.5-.0045-(top?b:0)),a=sz*(length*.5-.003-(top?b:0));
    p.push(x+u,top?.015:.015-v,(z+z2)*.5+a);t.push((z+z2)*.5*.67+a*.67+j*.043,u*1.52+i*.163);
   }
   for(let s=0;s<4;s++){const a=s,b=(s+1)%4;ind.push(a,b,b+4,a,b+4,a+4);}
   ind.push(4,6,5,4,7,6);
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(t,2));
   geo.setIndex(ind);geo.computeVertexNormals();
   k.detail('timber',geo,tone,.98);
   z=z2;j++;
  }
 }
}
