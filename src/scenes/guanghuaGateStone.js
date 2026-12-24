// Original Cycles high-to-low stone bake, see art/bake_gate_stone.py.
import fineN from '../materials/assets/guanghua-gate-N-256.webp';
import fineA from '../materials/assets/guanghua-gate-AO-256.webp';
import ecoN from '../materials/assets/guanghua-gate-N-128.webp';
import ecoA from '../materials/assets/guanghua-gate-AO-128.webp';

export function guanghuaGateStone(T,K,posts){
  const {group,low}=K, span=3.62;
  const load=(urls,rgb,name)=>{
    let tex;
    if(typeof document!=='undefined'&&typeof Image!=='undefined'){
      const cv=document.createElement('canvas');cv.width=low?128:256;cv.height=low?256:512;
      const ctx=cv.getContext('2d',{alpha:false});
      ctx.fillStyle=rgb;ctx.fillRect(0,0,cv.width,cv.height);
      tex=new T.CanvasTexture(cv);
      const img=new Image();let alive=true;
      tex.addEventListener('dispose',()=>{alive=false});
      img.onload=()=>{if(alive){ctx.drawImage(img,0,0,cv.width,cv.height);tex.userData.ready=true;tex.needsUpdate=true}};
      img.src=low?urls[1]:urls[0];
    }else tex=new T.Texture();
    tex.colorSpace=T.NoColorSpace;tex.name=name;tex.anisotropy=low?2:4;
    return tex;
  };
  const normalMap=load([fineN,ecoN],'#8080ff','广化寺山门 / 花岗岩细凿法线');
  normalMap.userData.bakedSurface='guanghua-gate-granite';
  const aoMap=load([fineA,ecoA],'#ffffff','广化寺山门 / 花岗岩凿痕 AO');
  const testFlat=typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__
    &&typeof location!=='undefined'&&new URLSearchParams(location.search).has('ghGateFlat');
  const mat=new T.MeshStandardMaterial({color:0xb8b5a4,roughness:.91,metalness:0,normalMap,aoMap,
      aoMapIntensity:testFlat?0:.49,normalScale:new T.Vector2(testFlat?0:.67,testFlat?0:.67)});
  const geo=new T.BoxGeometry(1,1,1);
  // Explicit default UV for both tangent details and AO. Post, stone base,
  // chamfer strips and header are separate geometric pieces.
  const mesh=new T.InstancedMesh(geo,mat,posts.length),m=new T.Matrix4();
  mesh.name='南山广化寺 / 山门石柱';
  for(const [i,[x,y,z,w,d]] of posts.entries())
    mesh.setMatrixAt(i,m.makeScale(w,span,d).setPosition(x,y,z));
  mesh.computeBoundingSphere();group.add(mesh);
  if(typeof __ANCHOR_PROOF__!=='undefined'&&__ANCHOR_PROOF__&&typeof window!=='undefined'){
    window.__ghGateBake=()=>({normal:normalMap.userData.ready===true,ao:aoMap.userData.ready===true,
      normalSize:[normalMap.image?.width,normalMap.image?.height],testFlat});
  }
}
