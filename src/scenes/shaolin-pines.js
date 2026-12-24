// Local near-tree meshes for the stone approach. Seedless instance transforms
// keep scene placement and physical bounds identical at both quality levels.
export function shaolinPines(T,K){
 const transforms=[],mat=new T.MeshStandardMaterial({roughness:.91});
 const dummy=new T.Object3D(),col=new T.Color();
 const palette=[0x335343,0x3f6246,0x486b49,0x51744a,0x547858];
 function tree(x,y,z,h,solid=true){
  const phi=Math.sin(x*.619+z*.395)*Math.PI;
  const P=(a,b,r,dy)=>[x+Math.cos(a)*r,y+h*dy,z+Math.sin(a)*r];
  const base=[x,y-.03,z],fork=P(phi,0,h*.038,.63),tip=P(phi+.72,0,h*.061,.937);
  K.beam(base,fork,h*.035,0x584738);
  K.beam(fork,tip,h*.017,0x594838);
  const N=K.low?6:11;
  for(let i=0;i<N;i++){
   const q=i/(N-1),a=phi+i*2.399,r=h*(.145-.097*q),depth=.51+.45*q;
   const loc=P(a,0,r,depth);
   const radius=h*(.108-.033*q);
   const joint=P(phi,0,h*.024,Math.max(.41,depth-.128));
   K.beam(joint,[loc[0],loc[1]-.040*h,loc[2]],h*(.013-.007*q),0x5e4c39);
   transforms.push([loc,radius,a,palette[Math.min(4,Math.floor(q*4+i%2))]]);
  }
  transforms.push([tip,.064*h,phi,palette[3]]);
  if(solid)K.block(x,z,h*.115,h*.115);
 }
 function finish(){
  if(!transforms.length)return;
  const g=new T.IcosahedronGeometry(1,K.low?1:2),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const wobble=1+.072*Math.cos(x*19+z*12)*Math.sin(y*9-x*5)+.043*Math.cos(y*17+z*13);
   p.setXYZ(i,x*wobble,y*wobble,z*wobble);
  }
  g.computeVertexNormals();
  const mesh=new T.InstancedMesh(g,mat,transforms.length);
  mesh.name='九莲山 / 近景松针团簇';
  transforms.forEach(([pos,r,a,c],i)=>{
   dummy.position.fromArray(pos);dummy.scale.set(r*1.08,r*.48,r*.89);
   dummy.rotation.set(.152*Math.cos(a),-a,.112*Math.sin(a));dummy.updateMatrix();
   mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,col.set(c));
  });
  mesh.computeBoundingSphere();K.group.add(mesh);
 }
 return {tree,finish};
}

