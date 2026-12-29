import * as T from 'three';

// Batch repeated meshes by geometry and finish. Only fixed-prop groups should be baked.
export function kit(root,{tints=false,sides=18,crownDetail=1}={}) {
  const shapes = {
    block:new T.BoxGeometry(),
    rod:new T.CylinderGeometry(.5,.5,1,sides),
    crown:new T.IcosahedronGeometry(.5,crownDetail),
    cone:new T.CylinderGeometry(.09,.5,1,8)
  };
  const finishes = new Map(), batches = new Map();
  let seatTag;
  function mesh(shape, color, x,y,z, w,h,d, rx=0,ry=0,rz=0) {
    // Only numeric colours with the identical standard finish can share a
    // tint stream. Preserve custom glass, lights and independent moving parts.
    const tint=tints&&typeof color==='number',finish=tint?0xffffff:color;
    if (!finishes.has(finish)) finishes.set(finish,finish?.isMaterial?finish:new T.MeshStandardMaterial({color:finish,roughness:.78}));
    const key=shape+':'+finishes.get(finish).id;
    if (!batches.has(key)) batches.set(key,{shape,material:finishes.get(finish),items:[],tags:[],colors:tint?[]:null});
    if(tint)batches.get(key).colors.push(color);
    const q=new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz));
    batches.get(key).items.push(new T.Matrix4().compose(new T.Vector3(x,y,z),q,new T.Vector3(w,h,d)));
    batches.get(key).tags.push(seatTag);
  }
  return {
    b:(...a)=>mesh('block',...a), r:(...a)=>mesh('rod',...a), tree:(...a)=>mesh('crown',...a), cone:(...a)=>mesh('cone',...a),
    seatTag:id=>{seatTag=id},
    bake(){
      for(const {shape,material,items,tags,colors} of batches.values()){
        const m=new T.InstancedMesh(shapes[shape],material,items.length);
        items.forEach((a,i)=>m.setMatrixAt(i,a));
        if(colors){const c=new T.Color();colors.forEach((v,i)=>m.setColorAt(i,c.setHex(v)));}
        if(tags.some(id=>id!==undefined))m.userData.seatIds=tags;
        root.add(m);
      }
      batches.clear();
    }
  };
}

export function label(root,txt,x,y,z,w,h,angle=0,ink='#fff4d7',bg='#153933',font='sans-serif') {
  const canvas=document.createElement('canvas');
  canvas.width=Math.min(1024,Math.round(120*w/h));canvas.height=120;
  const c=canvas.getContext('2d');
  c.fillStyle=bg;c.fillRect(0,0,canvas.width,120);
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';
  c.font='bold 82px "Microsoft YaHei","Noto Sans CJK SC",'+font;
  c.fillText(txt,canvas.width/2,60,canvas.width*.94);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const plane=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}));
  plane.position.set(x,y,z);plane.rotation.y=angle;root.add(plane);
  return plane;
}
export function dispose(root){
  const gone=new Set();
  const drop=o=>{if(o&&!gone.has(o)){gone.add(o);o.dispose?.()}};
  root.traverse(o=>{
    if(o.isInstancedMesh)drop(o);
    drop(o.geometry);
    for(const m of [o.material].flat())if(m){drop(m.map);drop(m)}
  });
  root.removeFromParent();
}

// Compact static children while preserving the transform of their moving parent.
export function batchBoxes(parent){
  const byMaterial=new Map();
  for(const o of parent.children){
    if(!o.isMesh||o.geometry.type!=='BoxGeometry'||o.isInstancedMesh)continue;
    if(!byMaterial.has(o.material))byMaterial.set(o.material,[]);
    byMaterial.get(o.material).push(o);
  }
  for(const [mat,objects] of byMaterial){
    if(objects.length<3)continue;
    const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,objects.length);
    if(objects.some(o=>o.userData.seatId!==undefined))mesh.userData.seatIds=objects.map(o=>o.userData.seatId);
    objects.forEach((o,i)=>{
      const {width,height,depth}=o.geometry.parameters;
      o.updateMatrix();
      mesh.setMatrixAt(i,o.matrix.clone().scale(new T.Vector3(width,height,depth)));
      parent.remove(o);o.geometry.dispose();
    });
    parent.add(mesh);
  }
}
