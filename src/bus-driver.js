import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export const driverCrown=Object.freeze([.735,1.775,4.070]);

// Original, non-interactive driver. Coordinates are in the common bus cabin,
// +X for the driver's left-hand driving position when looking forward (+Z).
export function createBusDriver(line){
 const parts=[], temp=new T.Matrix4(), up=new T.Vector3(0,1,0);
 const shirt=line==='K699'?0x4c6f7d:line==='90'?0x70858a:0x6b95ab;
 const shade=line==='K699'?0x405c69:line==='90'?0x596c71:0x587b8e;
 const stitch=line==='K699'?0x75909a:line==='90'?0x92a3a3:0x8db0c1;
 const pants=0x303b42,pale=0xbf896f,shadow=0xa77360,hair=0x292626;
 function add(g,color,pos,size=[1,1,1],rot=new T.Quaternion()){
  const h=g.index?g.toNonIndexed():g;
  temp.compose(new T.Vector3(...pos),rot,new T.Vector3(...size));h.applyMatrix4(temp);
  const c=new T.Color(color),buf=new Float32Array(h.attributes.position.count*3);
  for(let i=0;i<buf.length;i+=3){buf[i]=c.r;buf[i+1]=c.g;buf[i+2]=c.b}
  h.setAttribute('color',new T.BufferAttribute(buf,3));parts.push(h);
  if(h!==g)g.dispose();
 }
 const oval=(c,p,s,lon=12,lat=8)=>add(new T.SphereGeometry(1,lon,lat),c,p,s);
 function limb(color,a,b,r0,r1){
  const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p);
  add(new T.CylinderGeometry(r1,r0,v.length(),10,1),color,p.clone().addScaledVector(v,.5).toArray(),[1,1,1],
   new T.Quaternion().setFromUnitVectors(up,v.normalize()));
 }
 const x=.735,z=4.022, pt=(dx,y,dz)=>[x+dx,y,z+dz];
 oval(pants,pt(0,.938,0),[.183,.10,.15]);
 oval(shirt,pt(0,1.19,.015),[.173,.262,.113]);
 oval(shirt,pt(0,1.359,.022),[.203,.113,.101]);
 limb(pale,pt(0,1.38,.03),pt(0,1.554,.06),.053,.052);
 // Shirt placket, folded pointed collar and two fine garment seams.
 limb(shade,pt(0,1.035,.117),pt(0,1.411,.122),.006,.006);
 for(const f of [-1,1]){
  limb(stitch,pt(f*.052,1.442,.094),pt(f*.034,1.382,.126),.021,.012);
  limb(shade,pt(f*.113,1.035,.095),pt(f*.142,1.296,.071),.004,.005);
  limb(shade,pt(f*.074,1.47,.031),pt(f*.120,1.433,.005),.011,.018);
 }
 for(const y of [1.08,1.179,1.28,1.354])oval(stitch,pt(0,y,.126),[.006,.006,.003]);
 oval(pale,pt(0,1.641,.066),[.091,.121,.092],20,12);
 oval(shadow,pt(0,1.602,.082),[.071,.063,.067]);
 oval(pale,pt(0,1.620,.095),[.077,.081,.067]);
 const cap=new T.SphereGeometry(1,24,10,0,Math.PI*2,0,Math.PI*.48);
 add(cap,hair,pt(0,1.644,.048),[.096,.131,.099]);
 oval(hair,pt(0,1.663,.015),[.090,.081,.063]);
 for(let i=-2;i<=2;i++){
  const u=i*.022;
  limb(0x38312f,pt(u,1.763,.067),pt(u+.021,1.731,.111),.0019,.0012);
 }
 limb(0x342e2b,pt(-.059,1.725,.117),pt(-.025,1.756,.112),.0028,.0019);
 oval(pale,pt(0,1.646,.155),[.016,.025,.017]);
 oval(0x825349,pt(0,1.594,.154),[.024,.003,.003]);
 oval(0x996958,pt(0,1.587,.152),[.015,.005,.004]);
 for(const s of [-1,1]){
  oval(pale,pt(s*.088,1.632,.071),[.014,.024,.017]);
  oval(0xe6dace,pt(s*.032,1.665,.147),[.016,.006,.008]);
  oval(shadow,pt(s*.091,1.633,.081),[.004,.013,.006]);
  oval(0x292226,pt(s*.032,1.665,.153),[.009,.008,.004]);
  oval(hair,pt(s*.032,1.682,.148),[.019,.003,.006]);
  limb(shadow,pt(s*.016,1.671,.147),pt(s*.049,1.670,.148),.002,.002);
  const hip=pt(s*.096,.909,.044),knee=pt(s*.125,.844,.294),ankle=pt(s*.116,.423,.37);
  limb(pants,hip,knee,.079,.067);oval(pants,knee,[.073,.074,.071]);limb(pants,knee,ankle,.065,.045);
  oval(0x20282d,pt(s*.116,.387,.43),[.052,.051,.116]);
  const shoulder=pt(s*.157,1.365,.038),elbow=pt(s*.198,1.234,.25);
  const hx=.721+s*.173,hy=1.29+.203*.514*.52,hz=4.569+.203*.862*.52;
  const wrist=[hx+s*.009,hy-.015,hz-.054];
  oval(shirt,shoulder,[.069,.076,.069]);
  limb(shirt,shoulder,elbow,.066,.046);
  oval(shirt,elbow,[.046,.046,.047]);
  limb(pale,elbow,wrist,.044,.029);
  const e=new T.Vector3(...elbow),w=new T.Vector3(...wrist);
  limb(shade,e.clone().lerp(w,.18).toArray(),e.clone().lerp(w,.36).toArray(),.049,.043);
  limb(stitch,e.clone().lerp(w,.35).toArray(),e.clone().lerp(w,.39).toArray(),.043,.041);
  oval(pale,[hx,hy+.005,hz],[.031,.032,.041]);
  for(let j=0;j<4;j++){
   const a=hy-.014+j*.011,knuckle=[hx+s*(.028-j*.0017),a+.006,hz+.018],tip=[hx+s*.005,a-.002,hz+.036];
   limb(j<2?pale:0xb47e64,[hx+s*.020,a,hz+.004],knuckle,.0084,.0078);
   limb(pale,knuckle,tip,.0078,.0067);
  }
  limb(pale,[hx-s*.025,hy+.007,hz+.006],[hx-s*.034,hy+.022,hz+.029],.011,.008);
  if(s>0)limb(0x30383b,e.clone().lerp(w,.89).toArray(),e.clone().lerp(w,.94).toArray(),.033,.033);
 }
 limb(shade,pt(.054,1.244,.113),pt(.122,1.244,.098),.005,.004);
 limb(stitch,pt(.057,1.295,.115),pt(.119,1.295,.105),.003,.003);
 oval(0xbcc8c9,pt(.077,1.317,.121),[.027,.012,.004]);
 oval(0x527381,pt(.064,1.316,.125),[.006,.006,.002]);
 const g=mergeGeometries(parts);parts.forEach(p=>p.dispose());
 const driver=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.81}));
 driver.name='bus-driver';
 driver.userData.decoration=true;
 return driver;
}
