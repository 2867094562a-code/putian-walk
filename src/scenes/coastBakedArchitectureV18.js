// Scene-local receivers only. High meshes and official reference images
// never enter the game. Raster sources are original offline Cycles bakes.
import config from '../materials/assets/v18-coast/settings.json' with {type:'json'};
import {v18CoastBakes as assets} from '../materials/assets/v18-coast/baked-inline.js';

const IDs={column:'mazuDragonColumn',arch:'xinghuaVoussoirs',ashlar:'xinghuaBarrelAshlar'};
const TAU=Math.PI*2;
function decode(T,key,kind,low,repeating){
 const rgb=kind==='normal'?[128,128,255,255]:[235,231,222,255];
 const size=assets[key].receipt.size.map(n=>low?Math.round(n/2):n);
 const [w,h]=size,pending=typeof document!=='undefined';
 // WebGL2 texStorage is immutable; even a placeholder must allocate the
 // full receiver size in case the transition draws before Image.onload.
 const placeholder=new Uint8Array(pending?w*h*4:4);
 const word=(rgb[0]|rgb[1]<<8|rgb[2]<<16|rgb[3]<<24)>>>0;
 if(new Uint8Array(new Uint32Array([1]).buffer)[0]===1)new Uint32Array(placeholder.buffer).fill(word);
 else for(let i=0;i<placeholder.length;i+=4)placeholder.set(rgb,i);
 const texture=new T.DataTexture(placeholder,pending?w:1,pending?h:1,T.RGBAFormat);
 texture.name='V18 offline Cycles '+key+' '+kind;
 texture.wrapS=texture.wrapT=repeating?T.RepeatWrapping:T.ClampToEdgeWrapping;
 texture.magFilter=T.LinearFilter;texture.minFilter=T.LinearMipmapLinearFilter;texture.generateMipmaps=true;
 texture.colorSpace=kind==='normal'?T.NoColorSpace:T.SRGBColorSpace;
 texture.anisotropy=low?1:4;texture.needsUpdate=true;
 texture.userData.plannedBake=IDs[key];texture.userData.bakeSize=size;
 if(!pending)return texture;
 let active=true;texture.addEventListener('dispose',()=>{active=false});
 const image=new Image();
 image.onload=()=>{
   if(!active)return;
   const canvas=document.createElement('canvas'),[w,h]=size;
   canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});if(!ctx)return;
   ctx.drawImage(image,0,0,w,h);
   const from=ctx.getImageData(0,0,w,h).data,row=w*4,data=texture.image.data;
   // Original PNG is OpenGL +Y. DataTexture starts on the bottom row.
   for(let j=0;j<h;j++)data.set(from.subarray(j*row,(j+1)*row),(h-1-j)*row);
   texture.needsUpdate=true;
   texture.userData[kind==='normal'?'bakedSurface':'bakedAlbedo']=IDs[key];
   texture.userData.bakeSha256=assets[key].receipt.asset_hashes[kind];
 };
 image.src=assets[key][kind];return texture;
}
export function localArchitecturalBake(T,key,low,options={}){
 const repeat=key==='ashlar'||key==='column';
 return new T.MeshStandardMaterial({...options,
    map:decode(T,key,'albedo',low,repeat),
    normalMap:decode(T,key,'normal',low,repeat),
    normalScale:new T.Vector2(low?.89:1,low?.89:1),metalness:0,
    roughness:key==='column'?.77:key==='arch'?.86:.88});
}
export function mazuShaftAssembly(k,positions,originY,originZ){
 const T=k.THREE;
 if(!T)return false;
 const s=config.column,N=s.segments,M=s.rows,p=[],n=[],uv=[],ix=[];
 for(const [x,z,turn] of positions){
  const first=p.length/3,ny=(s.foot-s.head)/s.height,l=Math.hypot(ny,1);
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
   const h=j/M,a=i/N*TAU+turn,C=Math.cos(a),S=Math.sin(a),r=s.foot+(s.head-s.foot)*h;
   p.push(x+r*C,originY+.367+s.height*h,originZ+z-r*S);
   n.push(C/l,ny/l,-S/l);uv.push(i/N,h);
   if(j<M&&i<N){
    const u=first+j*(N+1)+i,v=u+N+1;
    ix.push(u,u+1,v+1,u,v+1,v);
   }
  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);
 const mesh=new T.Mesh(g,localArchitecturalBake(T,'column',k.low));
 mesh.name='天后殿 · 四根盘龙石柱（V18 烘焙）';mesh.receiveShadow=true;k.group.add(mesh);
 return true;
}
export function archiveArchFaces(push,depth,a,leg,r){
 const s=config.arch,L=2*leg+Math.PI*(a+r)*.5,w=leg/L,N=s.segments,J=s.legs;
 const cuts=[0,1,w,1-w];
 for(let i=1;i<J;i++){cuts.push(w*i/J,1-w+w*i/J);}
 for(let i=1;i<N;i++)cuts.push(w+(1-2*w)*i/N);
 cuts.sort((a,b)=>a-b);
 function point(u,v,side){
  const radius=a+(r-a)*v,z=side*depth;
  if(u<w)return [side*radius,u*L,z];
  if(u>1-w)return [-side*radius,(1-u)*L,z];
  const theta=Math.PI*(u-w)/(1-2*w);
  return [side*radius*Math.cos(theta),leg+radius*Math.sin(theta),z];
 }
 for(const side of [-1,1])for(let i=0;i<cuts.length-1;i++){
  const u=cuts[i],U=cuts[i+1];
  // +Z outward on the street; backside mirrors geometrically and flips the normal together.
  push('ring',point(u,1,side),point(U,1,side),point(U,0,side),point(u,0,side),
       0xf1eddf,[[u,1],[U,1],[U,0],[u,0]]);
 }
}
