// Alternate sculpture group for South Shaolin only. The temple's photographic
// reference supports tall gold backings, rich metal drapery and a red-brown
// surrounding screen. Poses are interpretive; no statue is individually identified.
export function shaolinShrine(T,K,Y,Z){
 const {low,group,cyl,stone,beam,box,timber}=K;
 const gold=new T.MeshStandardMaterial({roughness:.43,metalness:.31,side:T.DoubleSide});
 const bronze=new T.MeshStandardMaterial({roughness:.56,metalness:.26,side:T.DoubleSide});
 const units=new Map(),d=new T.Object3D();
 const ball=new T.SphereGeometry(1,low?12:19,low?8:12);
 const twist=(rings,n)=>new T.LatheGeometry(rings.map(p=>new T.Vector2(p[0],p[1])),n);
 const torso=twist([[0,1.173],[1.16,1.246],[1.023,1.562],[.858,1.852],[.765,2.214],[.831,2.738],[.943,3.051],[.748,3.281],[.41,3.434],[0,3.45]],low?18:32);
 const face=twist([[0,3.61],[.219,3.62],[.315,3.69],[.452,3.85],[.51,4.049],[.514,4.263],[.471,4.449],[.378,4.621],[.183,4.744],[0,4.77]],low?18:32);
 const pedestal=twist([[0,0],[1.715,0],[1.712,.082],[1.526,.116],[1.456,.2],[1.498,.307],[1.644,.405],[1.692,.499],[1.563,.551],[1.425,.632],[1.47,.701],[0,.712]],16);
 function item(name,geo,p,sz,hex,rx=0,ry=0,rz=0){
  if(!units.has(name))units.set(name,{geo,list:[]});
  d.position.fromArray(p);d.scale.fromArray(sz);d.rotation.set(rx,ry,rz);d.updateMatrix();
  units.get(name).list.push([d.matrix.clone(),new T.Color(hex)]);
 }
 for(const i of [-1,0,1]){
  const x=i*4.77,s=i===0?1.12:i<0?.928:.957;
  const front=(a,b,c)=>[x+a*s,Y+b*s,Z+c*s];
  const curve=(a,b,c)=>[a,b,c];
  const round=(a,b,c,w,h,e,v,rx=0,rz=0)=>item('soft',ball,front(a,b,c),[w*s,h*s,e*s],v,rx,0,rz);
  item('pedestal',pedestal,front(0,0,0),[s,s,s],0xb8833d);
  for(const [a,b] of [[.118,1.652],[.288,1.512],[.532,1.661],[.691,1.48]])
   cyl(...front(0,a,0),s*b,s*.039,0xe8c177,s*b,16);
  for(let n=0;n<24;n++){
   const a=n*Math.PI/12,r=1.583;
   stone(...front(r*Math.sin(a),.462,r*Math.cos(a)),.141*s,.229*s,.131*s,n%2?0xedd180:0xa8722f,a);
  }
  const silhouette=new T.Shape();
  const loop=(a,k=1)=>{
   const top=(Math.cos(a)+1)*.5,w=(.951+.233*(1-top))*Math.sin(a)**1;
   return [1.731*w*k,3.252+(Math.cos(a)*2.617+(Math.max(0,Math.cos(a))**4)*.24)*k,-1.067];
  };
  for(let j=0;j<=38;j++){
   const [u,v]=loop(j/19*Math.PI);
   j?silhouette.lineTo(u,v):silhouette.moveTo(u,v);
  }
  item('foliate',new T.ShapeGeometry(silhouette),front(0,0,-1.168),[s,s,s],0x92633b);
  for(const k of [.819,.884,.937,1]){
   const n=low?26:44;
   for(let j=0;j<n;j++){
    const a=loop(2*Math.PI*j/n,k),b=loop(2*Math.PI*(j+1)/n,k);
    beam(front(...a),front(...b),s*(k>.9?.041:.022),k>.9?0xe1b663:0xa47744);
   }
  }
  for(let j=0;j<(low?22:34);j++){
   const a=j*(Math.PI*2)/(low?22:34);
   const p=loop(a,.919);p[2]=-.993;
   const q=loop(a+.073,.968);q[2]=-.997;
   beam(front(...p),front(...q),.031*s,0xf0cd88);
   stone(...front(...q),.048*s,.089*s,.042*s,0xd1a262,a);
  }
  round(0,.965,0,1.454,.321,1.086,0xc18942);
  for(const d of [-1,1]){
   round(d*.668,1.182,.096,.932,.366,.861,0xd59d56,-.119,d*.014);
   round(d*.489,1.325,.587,.712,.201,.365,0xe6b26d,-.104,d*.11);
   const top=[d*.906,2.943,.091],joint=[d*.994,2.068,.417];
   const final=i===0&&d>0?[.433,1.914,.948]:i===1&&d<0?[-.362,2.141,.963]:[d*.433,1.764,.979];
   beam(front(...top),front(...joint),.26*s,0xc68a44);
   round(d*.989,2.166,.275,.267,.778,.338,0xd6a056,-.125,d*.122);
   round((joint[0]+final[0])*.5,(joint[1]+final[1])*.5,(joint[2]+final[2])*.5,.515,.245,.31,0xc89046,-.19,d*.065);
   round(final[0],final[1],final[2],.235,.098,.142,0xefbf76,-.15,d*.072);
   for(let f=0;f<3;f++)round(final[0]-d*f*.04,final[1]-.041+f*.02,final[2]+.086,.096,.022,.045,0xe8ba73,-.12,d*.18);
  }
  item('robe',torso,front(0,0,0),[s,s,s*.71],0xd4a164);
  // One broad fabric band with true curvature in tangent and depth (depressed seams).
  for(let k=0;k<6;k++){
   const at=t=>{
    const x=(-.876+1.723*t)*(i===0?1:.961);
    const y=3.116-.88*t-k*.119*Math.sin(t*2.813);
    const z=.392+.398*Math.sin(Math.PI*t)-.06*(1-t)*Math.sin(t*6.28);
    return front(x,y,z);
   };
   const n=low?10:17;
   for(let j=0;j<n;j++)beam(at(j/n),at((j+1)/n),(.014+(k%2)*.012)*s,k%2?0xe5b572:0xaf7634);
  }
  cyl(...front(0,3.492,0),.274*s,.434*s,0xb47d39,.289*s,14);
  item('face',face,front(0,0,0),[s,s,s*.932],0xe9bc7a);
  round(0,4.478,-.047,.521,.375,.511,0x3e3228);
  round(0,4.831,-.034,.186,.181,.212,0x43332a);
  for(let j=0;j<3;j++){
   const n=j===2?9:13,b=.49-j*.059;
   for(let k=0;k<n;k++){
    const a=k/(n-1)*Math.PI*1.29-2.025;
    round(Math.sin(a)*b,4.505+j*.12,Math.cos(a)*b-.061,.052,.059,.055,0x47372d);
   }
  }
  for(const d of [-1,1]){
   round(d*.514,4.011,-.011,.092,.271,.131,0xd7a762,-.10,.087*d);
   round(d*.555,3.819,.026,.057,.168,.075,0xe4b978);
   for(let j=0;j<6;j++){
    const arch=(t,h)=>front(d*(.064+.266*t),h+(t*.017)+(h>4.1?.032:-.021)*Math.sin(t*Math.PI),.433+.045*Math.cos(t*2.11));
    beam(arch(j/6,4.149),arch((j+1)/6,4.149),.009*s,0x634827);
    beam(arch(j/6,4.067),arch((j+1)/6,4.067),.0064*s,0x755632);
   }
  }
  round(0,4.079,.488,.052,.117,.077,0xe6b773,-.10);
  round(0,3.981,.521,.084,.046,.054,0xd8a871);
  round(0,3.865,.418,.109,.016,.03,0x9b6946);
  round(0,4.267,.482,.033,.036,.027,0xe7bc8d);
 }
 for(const [name,{geo,list}] of units){
  const m=new T.InstancedMesh(geo,name==='foliate'?bronze:gold,list.length);
  for(const [[v,c],i] of list.map((a,i)=>[a,i])){m.setMatrixAt(i,v);m.setColorAt(i,c);}
  m.name='殿堂 / 静态造像 / '+name;
  group.add(m);
 }
}
