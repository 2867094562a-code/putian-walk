// UV orientation is Blender tangent-space +Y, matching Three.js. The image
// data are linear, not sRGB. Start with a flat normal so first paint never
// depends on image decoding. Canvas lifetime is scoped to this scene.
let assets={};
// The entry point registers the built-in bitmaps. Headless geometry tools can
// import the scene builders directly without a bitmap module loader.
export function registerSurfaceAssets(data){assets={...data};}
const settings={
 brick:[.86,.42],granite:[.86,.37],wood:[.73,.27],
 redTile:[.57,.31],greyTile:[.68,.30],templeRoof:[.74,.55],rock:[.84,.46],wetRock:[.56,.36]
};
export function buildSurfaces(T,low) {
 const textures=new Map();
 function normal(kind){
   const key=kind==='wetRock'?'rock':kind;
   if(textures.has(key))return textures.get(key);
   if(!assets[key]||typeof document==='undefined')return null;
   // Small tier still keeps the normals that define masonry; skips older coast roof and wood reliefs.
   if(low&&['redTile','greyTile','wood'].includes(key))return null;
   const canvas=document.createElement('canvas');
   // Match the final resolution at the very first GL upload.
   canvas.width=canvas.height=low?128:256;
   const ctx=canvas.getContext('2d',{alpha:false});
   if(!ctx)return null;
   ctx.fillStyle='#8080ff';ctx.fillRect(0,0,canvas.width,canvas.height);
   const tex=new T.CanvasTexture(canvas);
   tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.colorSpace=T.NoColorSpace;tex.anisotropy=low?1:4;
   const image=new Image();
   let active=true;
   tex.addEventListener('dispose',()=>{active=false;});
   image.onload=()=>{
     if(!active)return;
     // Smaller GPU residency in the phone tier, while sharing one disk bitmap.
     ctx.drawImage(image,0,0,canvas.width,canvas.height);tex.needsUpdate=true;
     tex.userData.bakedSurface=key;
   };
   image.src=assets[key];textures.set(key,tex);
   return tex;
 }
 return function finish(kind,params={}){
   const n=normal(kind);
   if(!n)return new T.MeshLambertMaterial(params);
   const [roughness,amount]=settings[kind];
   return new T.MeshStandardMaterial({...params,roughness,metalness:0,normalMap:n,
       normalScale:new T.Vector2(amount*(low?.77:1),amount*(low?.77:1))});
 };
}
