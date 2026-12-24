// One session-local geometry per craft; only the sculptor owns persistent strokes.
const works=new Map();
export const jadeSample=()=>works.get("jade");
export function showWork(kind,geo){
 const previous=works.get(kind);if(previous)previous.dispose();
 // Marching cubes allocates a reusable maximum buffer. The untouched tail
 // includes stale vertices from previous cuts and must not affect the plinth.
 if(!geo.index&&Number.isFinite(geo.drawRange.count)){
   const {start,count}=geo.drawRange,copy=new geo.constructor();
   for(const [name,a] of Object.entries(geo.attributes)){
     const first=start*a.itemSize;
     copy.setAttribute(name,new a.constructor(a.array.slice(first,first+count*a.itemSize),a.itemSize,a.normalized))
   }
   works.set(kind,copy);
 }else works.set(kind,geo.clone())
}
export function shelf(T,root,original,x,y,z,yaw,kind){
 let current,sample;
 return ()=>{
  const geom=works.get(kind);if(!geom)return;original.visible=false;if(current===geom)return;
  current=geom;
  if(!sample){
   const material=new T.MeshStandardMaterial({vertexColors:!!geom.getAttribute('color'),roughness:kind==='jade'?.31:.8,metalness:0});
   sample=new T.Mesh(geom.clone(),material);root.add(sample);sample.name='案上小样 · '+kind;
  }else{sample.geometry.dispose();sample.geometry=geom.clone()}
  sample.geometry.computeBoundingBox();const box=sample.geometry.boundingBox,mid=box.getCenter(new T.Vector3()),size=box.getSize(new T.Vector3());
  const ratio=.61/Math.max(.01,size.x,size.y,size.z);
  sample.geometry.translate(-mid.x,-box.min.y,-mid.z);sample.position.set(x,y+.002,z);sample.scale.setScalar(ratio);sample.rotation.y=yaw+.28;
 };
}
