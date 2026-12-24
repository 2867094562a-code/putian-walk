// Nine-carp Lake and Mulan riverbanks: layered rock, not foliage geometry.
// The finished rock is inset inside its old faceted convex hull. The piece's
// position, seeded rotation and walkable collision data don't move.
export function reliefRock(T) {
 const old=new T.IcosahedronGeometry(1,0),oldP=old.attributes.position;
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),u=new T.Vector3(),v=new T.Vector3();
 const planes=[];
 for(let i=0;i<oldP.count;i+=3){
  a.fromBufferAttribute(oldP,i);b.fromBufferAttribute(oldP,i+1);c.fromBufferAttribute(oldP,i+2);
  const n=new T.Vector3().crossVectors(u.subVectors(b,a),v.subVectors(c,a)).normalize();
  if(n.dot(a)<0)n.negate();
  planes.push([n,n.dot(a)]);
 }
 old.dispose();
 const geo=new T.IcosahedronGeometry(1,1);
 const p=geo.attributes.position;
 const keys=[],smooth=new Map(),rgb=[];
 for(let i=0;i<p.count;i++){
  a.fromBufferAttribute(p,i).normalize();
  const {x,y,z}=a,key=[x,y,z].map(q=>Math.round(q*1e5)).join('/');
  keys.push(key);
  let max=Infinity;
  for(const [n,d] of planes){const f=n.dot(a);if(f>0)max=Math.min(max,d/f);}
  const layers=(y+.21*x-.095*z)*10.8+.24*Math.sin(4.7*x+5.2*z);
  const seam=Math.pow(.5+.5*Math.cos(layers*Math.PI),11);
  const chip=.5+.5*Math.sin(6.09*x+2.4*y+4.72*z)*Math.sin(5.13*z-3.01*y);
  const radius=max*(.982-.052*chip-.021*seam);
  p.setXYZ(i,x*radius,y*radius,z*radius);
  const stain=(.5+.5*Math.sin(3.8*x-2.4*z)*Math.cos(4.1*y+2*z));
  const l=.995-.115*seam-.083*stain;
  rgb.push(l+.015*stain,l,l-.029*stain);
 }
 geo.computeVertexNormals();
 const norm=geo.attributes.normal;
 // Icosahedron UV seams are intentionally duplicated; join their normals
 // without merging UVs, so the ridges aren't divided into triangle patches.
 keys.forEach((key,i)=>{
  a.fromBufferAttribute(norm,i);
  if(!smooth.has(key))smooth.set(key,a.clone());else smooth.get(key).add(a);
 });
 for(const n of smooth.values())n.normalize();
 keys.forEach((key,i)=>{const n=smooth.get(key);norm.setXYZ(i,n.x,n.y,n.z);});
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.computeBoundingBox();geo.computeBoundingSphere();
 return geo;
}
