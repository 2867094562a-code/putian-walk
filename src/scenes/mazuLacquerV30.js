import bakedNormal from '../materials/assets/mazu-wood-column-v30-n.png';

// Original relief, Cycles selected-to-active 69,120 → 48 faces. Imported as
// linear tangent normals; no facade photo or historic carving is inferred.
export function mazuLacquer(T,group,low){
 const normalMap=typeof document==='undefined'?null:new T.TextureLoader().load(bakedNormal);
 if(normalMap){normalMap.userData.bakedSurface='mazu-lacquer-wood-v30';normalMap.anisotropy=low?1:4;}
 const material=new T.MeshStandardMaterial({color:0xac4434,roughness:.59,metalness:.015,normalMap,
  normalScale:new T.Vector2(.60,.60)});
 return (x,y,z,h,r)=>{
  const shaft=new T.Mesh(new T.CylinderGeometry(r*.93,r,h,low?24:48,1,true),material);
  shaft.name='天后殿檐柱 · 朱漆木纹';shaft.position.set(x,y+h*.5,z);
  group.add(shaft);
 };
}
