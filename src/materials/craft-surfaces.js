import {xinghuaGongNormal} from './assets/xinghua-gong-normal-inline.js';
import bakeRecord from './assets/xinghua-gong-bake.json' with {type:'json'};
/** Small original procedural tangential normals for exhibit objects only. */
const palettes={
 bronze:{rough:.45,metal:.64,gain:2.1},
 timber:{rough:.67,metal:0,gain:.93},
 soundboard:{rough:.50,metal:0,gain:.68},
 porousStone:{rough:.91,metal:0,gain:.83}
};
const texScope=new WeakMap(),tau=Math.PI*2;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
// Quintic, periodic 2-D value noise avoids the tiled chequerboard pattern
// of crossed sine waves on the face of a hammered metal plate.
function weave(u,v,n,seed){
 const x=u*n,y=v*n,i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j;
 const t=f*f*f*(f*(f*6-15)+10),q=g*g*g*(g*(g*6-15)+10);
 const h=(a,b)=>{
  const X=(a%n+n)%n,Y=(b%n+n)%n;
  let k=Math.imul(X+719,374761393)^Math.imul(Y+seed*3,668265263);
  k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967296;
 };
 const l=h(i,j)*(1-t)+h(i+1,j)*t,r=h(i,j+1)*(1-t)+h(i+1,j+1)*t;
 return l*(1-q)+r*q-.5;
}
function maps(T,kind,low,gain){
 let scope=texScope.get(T);
 if(!scope){scope=new Map();texScope.set(T,scope);}
 const key=kind+'-'+low;
 if(scope.has(key))return scope.get(key);
 const n=low?64:96, normals=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4),tone=new Uint8Array(n*n*4);
 const field=(u,v)=>{
   if(kind==='bronze')return .49*weave(u,v,11,626)+.23*weave(u,v,23,163)+.094*weave(u,v,40,58);
   if(kind==='porousStone')return .47*weave(u,v,12,16)+.24*weave(u,v,25,263)+.12*weave(u,v,41,176);
   const shift=v+.021*weave(u,v,7,90)+.022*Math.cos(tau*u*2);
   return .41*Math.sin(tau*(shift*11+.07*Math.cos(tau*u*3)))+.19*Math.sin(tau*(shift*22+.12*Math.sin(tau*u*3)))+
    .11*Math.sin(tau*(shift*36+u*2))+.08*weave(u,v,21,140);
 };
 const step=1/n;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const u=x/n,v=y/n,h=field(u,v),p=(y*n+x)*4;
   const metalCloud=.52+.66*weave(u,v,5,630)+.35*weave(u,v,9,87);
   const dx=(field(u+step,v)-field(u-step,v))*gain*.29;
   const dy=(field(u,v+step)-field(u,v-step))*gain*.29;
   const l=Math.hypot(dx,dy,1);
   normals.set([Math.round(127.5*(1-dx/l)),Math.round(127.5*(1-dy/l)),Math.round(127.5*(1+1/l)),255],p);
   const variation=kind==='bronze'?Math.round(183+65*metalCloud+10*h):Math.round(220+21*h);
   rough.set([255,clamp(variation,150,255),255,255],p);
   const a=kind==='bronze'?Math.round(219+22*metalCloud+10*h):kind==='porousStone'?Math.round(225+20*h):Math.round(231+19*h);
   tone.set([clamp(a,196,255),clamp(a-(kind==='bronze'?4:1),192,255),clamp(a-(kind==='bronze'?11:3),187,255),255],p);
 }
 const make=(buf,srgb=false)=>{
   const tex=new T.DataTexture(buf,n,n,T.RGBAFormat);
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.magFilter=T.LinearFilter;
   tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;
   tex.anisotropy=low?1:4;tex.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;tex.needsUpdate=true;
   tex.name='V17 craft / '+kind;
   return tex;
 };
 const textures={normalMap:make(normals),roughnessMap:make(rough),map:make(tone,true)};
 scope.set(key,textures);return textures;
}
function bakedNormal(T,low){
 let scope=texScope.get(T);
 if(!scope){scope=new Map();texScope.set(T,scope);}
 const key='hero-gong-blender-'+low;
 if(scope.has(key))return scope.get(key);
 const n=low?128:256;
 const flat=new Uint8Array(n*n*4);
 for(let i=0;i<flat.length;i+=4){flat[i]=flat[i+1]=128;flat[i+2]=flat[i+3]=255;}
 const tx=new T.DataTexture(flat,n,n,T.RGBAFormat);
 tx.name='古锣 · Blender high-to-low normal';
 tx.colorSpace=T.NoColorSpace;tx.wrapS=tx.wrapT=T.ClampToEdgeWrapping;tx.generateMipmaps=true;
 tx.minFilter=T.LinearMipmapLinearFilter;tx.magFilter=T.LinearFilter;
 tx.anisotropy=low?1:4;tx.needsUpdate=true;
 tx.userData.bake={method:bakeRecord.method,sha256:bakeRecord.sha256,resolution:n,ready:false};
 if(typeof document!=='undefined'){
  let active=true;tx.addEventListener('dispose',()=>{active=false;scope.delete(key)});
  const im=new Image();
  im.onload=()=>{
   if(!active)return;
   const cn=document.createElement('canvas');cn.width=cn.height=n;
   const ctx=cn.getContext('2d',{alpha:false,willReadFrequently:true});if(!ctx)return;
   ctx.drawImage(im,0,0,n,n);
   const from=ctx.getImageData(0,0,n,n).data,row=n*4,data=new Uint8Array(n*row);
   // Blender's PNG stores top scanline first. DataTexture is uploaded with
   // flipY=false; reverse rows once, but retain the exported OpenGL +Y channel.
   for(let y=0;y<n;y++)data.set(from.subarray(y*row,(y+1)*row),(n-1-y)*row);
   flat.set(data);tx.userData.bake.ready=true;tx.userData.bakedSurface='xinghuaGong';tx.needsUpdate=true;
  };
  im.src=xinghuaGongNormal;
 }
 scope.set(key,tx);return tx;
}
export function craftSurface(T,kind,low){
 const hero=kind==='gongHeroBronze',material=hero?'bronze':kind;
 const a=palettes[material];if(!a)throw Error('unknown craft surface '+kind);
 const images={...maps(T,material,low,a.gain)};
 if(hero)images.normalMap=bakedNormal(T,low);
 const depth=hero?(low?.91:1):(low?.64:1);
 return new T.MeshStandardMaterial({...images,vertexColors:true,
   roughness:a.rough,metalness:a.metal,normalScale:new T.Vector2(depth,depth),side:T.FrontSide});
}
