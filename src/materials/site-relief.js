import {dataMaps} from './v31/index.js';
import {installRelief} from './relief-shader.js';

// Maximum height in metres, cavity contrast, distance at which parallax
// disappears, and an optional multiplier on a stock generic normal.
const profiles={
 brick:[.014,.36,15,1.58],granite:[.012,.31,15,1.56],
 tile:[.024,.22,17,1.44],templeRoof:[.023,.19,17,1.11],
 wood:[.006,.23,13,1.42],rock:[.014,.26,16,1.28],
 stone:[.011,.74,15],plaster:[.007,.51,14],
 column:[.022,.21,15],lacquer:[.003,.12,10],
 arch:[.009,.17,14],ashlar:[.013,.30,15],
 gate:[.005,.13,12],plinth:[.009,.19,12],tower:[.012,.19,15],paifang:[.011,.18,15],
 wetwalk:[.007,.23,13],weir:[.013,.29,16],bank:[.014,.24,16],
 mulanCut:[.010,.24,15],slate:[.051,.18,32],ravine:[.032,.26,22]
};
const names={
 mazuDragonColumn:'column',xinghuaVoussoirs:'arch',xinghuaBarrelAshlar:'ashlar',
 'mazu-lacquer-wood-v30':'lacquer','guanghua-gate-granite':'gate','shaolin-plinth-v30':'plinth',
 'guanghua-pagoda-v18':'tower','shaolin-paifang-v18':'paifang',
 'jiuli-slate':'slate',redTile:'tile',greyTile:'tile',wetRock:'rock'
};
function identify(mesh,m){
 if(m.userData.bakedWaterFamily){
   const key=m.userData.bakedWaterFamily;
   return names[key]||key;
 }
 if(mesh.name==='古谯门 · 暗红灰浆面')return 'plaster';
 if(mesh.name==='细部 · paving'||mesh.name==='court/cutstone'||mesh.name==='courtyard/paving')return 'stone';
 const id=m.userData.bakedSurface||m.normalMap?.userData.plannedBake||
   m.normalMap?.userData.bakedSurface||m.userData.surfaceKind;
 return names[id]||id;
}
const monitor=typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__?{created:0,disposed:0,failed:0}:null;
function fieldTexture(T,key,record){
 const [uri,w,h,mean,packed,clamped]=dataMaps[key];
 const data=new Uint8Array(w*h*(packed?4:1));
 if(packed){
   const pixel=new Uint8Array([128,128,Math.round(mean*255),255]);
   new Uint32Array(data.buffer).fill(new Uint32Array(pixel.buffer)[0]);
 }else data.fill(Math.round(255*mean));
 // The first render can beat image decoding. Allocate immutable WebGL
 // storage at final size, then upload into the existing typed array.
 const tex=new T.DataTexture(data,w,h,packed?T.RGBAFormat:T.RedFormat);
 const activations=[];
 tex.name='V31 / '+key+(packed?' / tangent XY + height':' / height');
 tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=true;
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.wrapS=tex.wrapT=clamped?T.ClampToEdgeWrapping:T.RepeatWrapping;
 tex.anisotropy=packed?4:1;tex.needsUpdate=true;
 const image=new Image();
 let live=true;
 if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__)monitor.created++;
 tex.addEventListener('dispose',()=>{
   if(!live)return;
   live=false;image.onload=image.onerror=null;activations.length=0;
   if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__){monitor.disposed++;record.status='disposed';}
 });
 function failed(){
   if(!live)return;
   if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__){monitor.failed++;record.status='failed';}
 }
 image.onerror=failed;
 image.onload=()=>{
   if(!live)return;
   if(image.naturalWidth!==w||image.naturalHeight!==h)return failed();
   const canvas=document.createElement('canvas');
   canvas.width=w;canvas.height=h;
   const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
   if(!ctx)return failed();
   ctx.drawImage(image,0,0);
   const pixels=ctx.getImageData(0,0,w,h).data,row=w*4;
   // DataTexture starts at the bottom. Flip rows once, leave +Y untouched.
   for(let y=0;y<h;y++){
     const dst=(h-y-1)*w;
     if(packed)data.set(pixels.subarray(y*row,(y+1)*row),dst*4);
     else for(let x=0;x<w;x++)data[dst+x]=pixels[row*y+x*4];
   }
   tex.userData.heightSource=key;
   for(const {params,depth} of activations)params.value.x=depth;
   activations.length=0;
   if(packed)tex.userData.bakedSurface='v31-'+key;
   tex.needsUpdate=true;
   image.onload=image.onerror=null;
   if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__)record.status='ready';
 };
 image.src=uri;
 return {field:tex,activations};
}

// Run once after the scene-specific bakes and before the lighting rig.
// Scene lifetime owns the maps, including simultaneous transit previews.
// No cache retains a group or a renderer across visits.
export function attachSiteRelief(T,group,site,low){
 if(typeof document==='undefined'||!group||group.userData.v31Relief)return;
 group.userData.v31Relief=true;
 let entries,debug,controls;
 if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__){
   entries={};debug={value:0};controls=[];
   window.__ptReliefQA=(view=0,enabled=true)=>{
     debug.value=view;
     for(const {params,depth,record} of controls)params.value.x=enabled&&record.status==='ready'?depth:0;
     return {site,low,entries,monitor};
   };
 }
 // Retain the lightweight stock V30 textures. No new lookup, image
 // decode, shader hook or additional draw call on the mobile tier.
 if(low)return;
 const maps=new Map(),seen=new Map(),obsolete=new Set();
 group.traverse(o=>{
   if(!o.isMesh||o.userData.waterSpecular||Array.isArray(o.material))return;
   const old=o.material;
   if(!old||old.transparent)return;
   if(seen.has(old)){o.material=seen.get(old);return;}
   const key=identify(o,old);
   if(!Object.prototype.hasOwnProperty.call(profiles,key))return;
   const [,width,height,mean,packed,clamped]=dataMaps[key];
   const water=!!old.userData.bakedWaterFamily;
   if(!water&&!o.geometry.attributes.uv)return;
   if(!packed&&(!old.normalMap||old.normalScale?.x===0))return;
   let m=old;
   if(!m.isMeshStandardMaterial){
     if(!packed||!m.isMeshLambertMaterial)return;
     m=new T.MeshStandardMaterial({color:old.color,map:old.map,vertexColors:old.vertexColors,
       roughness:key==='plaster'?.89:.81,side:old.side,flatShading:old.flatShading});
     m.name=old.name;m.userData={...old.userData};
     obsolete.add(old);o.material=m;
   }
   seen.set(old,m);
   const [depth,shade,fade,gain=1]=profiles[key];
   let record;
   if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__){
     const marker=205+Object.keys(profiles).indexOf(key);
     record=entries[key]??(entries[key]={width,height,marker,depth,status:'waiting',meshes:[]});
     record.meshes.push(o.name);
   }
   if(!maps.has(key))maps.set(key,fieldTexture(T,key,record));
   const {field,activations}=maps.get(key);
   if(packed){
     if(m.normalMap)obsolete.add(m.normalMap);
     m.normalMap=field;m.normalScale.setScalar(key==='stone'?.89:.67);
   }else if(gain!==1)m.normalScale.multiplyScalar(gain);
   // app.disposeGroup collects texture-valued material properties.
   m.heightFieldV31=field;
   m.userData.reliefKind=key;
   const params={value:new T.Vector4(0,mean,shade,fade)};
   activations.push({params,depth});
   const atlas=key==='tower'||key==='paifang';
   const edge=new T.Vector2(atlas?.5:clamped?1:0,atlas?.012:0);
   const layout=['wood','stone','plaster','slate'].includes(key)?key:'standard';
   const config={layout,packed,water,params,edge};
   if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__){
     config.debug=debug;config.marker=record.marker;
     controls.push({params,depth,record});
   }
   installRelief(T,m,field,config);
 });
 if(obsolete.size){
   group.traverse(o=>{
     const m=o.material;
     for(const item of Array.isArray(m)?m:[m]){
       obsolete.delete(item);obsolete.delete(item?.normalMap);
     }
   });
   for(const item of obsolete)item.dispose();
 }
}
