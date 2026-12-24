// Scene-local UV receivers for the V18 temple sculpt atlases. Through
// Cycles from original high meshes; see art/bake-temples-v18.py.
// Runtime material is intentionally decoupled from the shared gallery kit.
import ghColor from '../materials/assets/guanghua-temple-v18-albedo.webp';
import ghRough from '../materials/assets/guanghua-temple-v18-roughness.webp';
import ghNormal from '../materials/assets/guanghua-temple-v18-normal.webp';
import slColor from '../materials/assets/shaolin-temple-v18-albedo.webp';
import slRough from '../materials/assets/shaolin-temple-v18-roughness.webp';
import slNormal from '../materials/assets/shaolin-temple-v18-normal.webp';

const edge=.027;
const assets={
 guanghua:{id:'guanghua-pagoda-v18',maps:[ghColor,ghRough,ghNormal],keys:['stone','relief','roof','base']},
 shaolin:{id:'shaolin-paifang-v18',maps:[slColor,slRough,slNormal],keys:['pier','lintel','roof','step']},
};
const uv=[[0,0],[1,0],[1,1],[0,1]];
export function bakedTemple(T,group,low,site){
 const {id,maps,keys}=assets[site];
 const pos=[],coords=[],colors=[],color=new T.Color(),sourceCounts=Object.create(null);
 function quad(chart,points,tone,tex=uv,flip=false){
  const n=keys.indexOf(chart);
  if(n<0)throw new Error('Unallocated temple bake chart: '+chart);
  sourceCounts[chart]=(sourceCounts[chart]??0)+2;
  color.set(tone);
  for(const k of flip?[0,3,2,0,2,1]:[0,1,2,0,2,3]){
   pos.push(...points[k]);colors.push(color.r,color.g,color.b);
   const p=tex[k];
   coords.push((n%2+edge+(1-2*edge)*p[0])*.5,(Math.floor(n/2)+edge+(1-2*edge)*p[1])*.5);
  }
 }
 // Replaces the original cuboid, including edge/back faces, without a second
 // visible plane, changed extents, a new object-space origin or a collider.
 function block(chart,x,y,z,w,h,d,tone){
  const x0=x-w/2,x1=x+w/2,y0=y-h/2,y1=y+h/2,z0=z-d/2,z1=z+d/2;
  const [A,B,C,D,E,F,G,H]=[
   [x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],
   [x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],
  ];
  for(const face of [[A,B,C,D],[F,E,H,G],[E,A,D,H],[B,F,G,C],[D,C,G,H],[E,F,B,A]])quad(chart,face,tone);
 }
 function texture(url,index) {
  if(typeof document==='undefined'||typeof Image==='undefined')return null;
  const canvas=document.createElement('canvas');
  // Immutable texture allocation must match the post-decode atlas.
  canvas.width=canvas.height=low?320:640;
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)return null;
  ctx.fillStyle=['#eeeeee','#e5e5e5','#8080ff'][index];
  ctx.fillRect(0,0,canvas.width,canvas.height);
  const texture=new T.CanvasTexture(canvas);
  texture.name=id+[' / albedo',' / roughness',' / tangent +Y normal'][index];
  texture.colorSpace=index===0?T.SRGBColorSpace:T.NoColorSpace;
  texture.anisotropy=low?2:6;
  texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;
  let alive=true;
  texture.addEventListener('dispose',()=>{alive=false});
  const image=new Image();
  image.onload=()=>{
   if(!alive||!image.naturalWidth)return;
   ctx.drawImage(image,0,0,canvas.width,canvas.height);
   texture.userData.ready=true;
   if(index===2)texture.userData.bakedSurface=id;
   texture.needsUpdate=true;
  };
  image.src=url;
  return texture;
 }
 function finish(){
  if(!pos.length)return;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(coords,2));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
  // Normal scale accounts for receivers used on differently sized individual
  // masonry courses. Surface microdetail remains visible in both quality tiers.
  const [map,roughnessMap,normalMap]=maps.map(texture);
  const qa=typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__;
  const testFlat=qa&&typeof __TEMPLE_NORMAL_DISABLE__!=='undefined'&&__TEMPLE_NORMAL_DISABLE__;
  const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
   map,roughnessMap,normalMap:testFlat?null:normalMap,roughness:1,metalness:0,
   normalScale:new T.Vector2(low?.87:1,low?.87:1)});
  m.name=id+' / projected baked atlas';
  m.userData.bakedSurface=id;
  const mesh=new T.Mesh(g,m);
  mesh.name=id;mesh.userData.bakedSurface=id;
  mesh.userData.sourceCharts={...sourceCounts};
  mesh.receiveShadow=true;group.add(mesh);
  if(qa&&typeof window!=='undefined'){
   window.__putianTempleBakeProof=()=>({id,charts:{...sourceCounts},normal:testFlat?'disabled for A/B':m.normalMap?.userData.ready===true,
    maps:[map,roughnessMap,normalMap].map(t=>[t?.userData.ready===true,t?.image.width??0,t?.colorSpace])});
  }
  return mesh;
 }
 return {quad,block,finish};
}
