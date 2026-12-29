import {kit} from './coastKit.js';

// A real span between the first pair of shop fronts. The hooked upper
// eye is fixed to the centre bar; only the cord and silk move below it.
export function marketLanterns(k,T,low){
 const metal=0x394540,gold=0xe4a33a,red=0xb92321,Y=3.596,Z=14.957;
 k.rod([-1.858,Y,Z],[1.858,Y,Z],.038,metal,7);
 for(const s of [-1,1]){
  const point=t=>[s*(1.83+9.145*t),Y+.684*t+.323*t*t,Z];
  for(let j=0;j<9;j++)k.rod(point(j/9),point((j+1)/9),.018,metal,5,.018,false);
  const [x,y,z]=point(1);
  k.box(x-s*.084,y,z,.255,.294,.18,metal);
  k.rod([x,y-.195,z],[x-s*.217,y-.025,z],.036,metal,5);
  k.rod([s*1.764,Y,Z],[s*1.85,Y,Z],.057,gold,8);
 }
 const body=new T.LatheGeometry([[.106,-.223],[.149,-.208],[.187,-.161],[.212,-.078],[.218,0],[.212,.078],[.187,.161],[.149,.208],[.106,.223]].map(v=>new T.Vector2(...v)),low?16:28);
 let map;
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;
  const g=canvas.getContext('2d');
  g.fillStyle='#c42b20';g.fillRect(0,0,768,256);
  for(let i=0;i<24;i++){
   g.fillStyle='#9e1c14';g.fillRect(i*32,0,2,256);
   g.fillStyle='#e14223';g.fillRect(i*32+2,0,2,256);
  }
  for(const y of [12,22,232,242]){g.fillStyle='#ffbf5e';g.fillRect(0,y,768,3)}
  g.textAlign='center';g.textBaseline='middle';g.font='bold 146px "KaiTi","STKaiti",serif';
  for(const x of [192,576]){
   g.fillStyle='#881711';g.fillText('福',x+3,134);
   g.fillStyle='#ffda7f';g.fillText('福',x,131);
  }
  map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 }
 const paints=[0,1].map(()=>new T.MeshStandardMaterial({
  color:map?0xffffff:0xc93322,map:map??null,emissive:0xfe814d,emissiveMap:map??null,
  roughness:.92,emissiveIntensity:0
 }));
 const trim=kit(T,low,1320);
 trim.rod([0,0,0],[0,-.231,0],.014,metal,6);
 for(const s of [-1,1]){
  trim.rod([0,-.45+s*.201,0],[0,-.45+s*.237,0],.13,gold,12);
  trim.rod([0,-.45+s*.237,0],[0,-.45+s*.263,0],.077,0x9e611a,10);
 }
 trim.rod([0,-.709,0],[0,-.826,0],.012,gold,5);
 for(const s of [-1,1]){
  trim.rod([0,-.736,0],[s*.057,-.791,0],.012,red,5);
  trim.rod([s*.057,-.791,0],[0,-.845,0],.012,red,5);
 }
 trim.orb(0,-.847,0,.031,.032,.031,gold,6,4);
 for(let j=-3;j<=3;j++){
  trim.rod([j*.003,-.866,0],[j*.014,-1.014+.006*Math.abs(j),j%2*.014],.006,red,4,.009,false);
 }
 const sample=trim.finish().group;
 const lights=[-2,-1,0,1,2].map(i=>{
  const lamp=sample.clone();
  lamp.name='街口红灯';lamp.position.set(.825*i,Y,Z);
  k.rod([.825*i,Y+.048,Z],[.825*i,Y-.048,Z],.054,gold,7);
  const silk=new T.Mesh(body,paints[Number(i===0)]);
  silk.name='金字红绢';silk.position.y=-.45;silk.rotation.y=-Math.PI/2;
  lamp.add(silk);k.group.add(lamp);return lamp;
 });
 return {lights,illuminate(t,a){
  paints[0].emissiveIntensity=1.03*t;
  paints[1].emissiveIntensity=(.23+.97*t)*(.7+.6*a);
 }};
}

// Each pane sits on a closed lattice face. The open study bay and its view
// out over Wenxian Road must remain transparent. Use one colour batch.
export function towerLights(T,group,windows,z0,low){
 const points=[],colours=[],c=new T.Color();
 function panel(a,b,d,e,colour,gain=1){
  c.setHex(colour).multiplyScalar(gain);
  for(const p of [a,b,d,a,d,e]){points.push(...p);colours.push(c.r,c.g,c.b)}
 }
 for(const [x,y,z,w,h,s,seed] of windows){
  const cols=low?7:11,rows=low?3:5;
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
   const a=x+w*((i+.095)/cols-.5),b=a+w*.81/cols;
   const u=y+h*((j+.105)/rows-.5),v=u+h*.79/rows;
   const variance=.57+.43*Math.sin(seed*1.34+.13*i+.43*j)**2;
   const frame=(i===Math.floor(cols/2))?.36:1;
   panel([a,u,z],[b,u,z],[b,v,z],[a,v,z],j>1?0xffb358:0xf0842c,variance*frame*(s===1?.188:.129)*(.17+.76*Math.sin(seed*1.762)**2));
  }
 }
 for(const [w,h,d,crown] of [[35.10,9.837,9.57,2.08],[30.48,13.33,8.42,2.63]]){
  const n=low?14:22;
  for(const s of [-1,1])for(let j=0;j<n;j++){
   const p=(i,off)=>{
    const u=i*2/n-1;
    return [u*w*.5,h+.1053*crown*Math.abs(u)**8+off,z0+s*(d*.5+.013)];
   };
   panel(p(j,-.145),p(j+1,-.145),p(j+1,-.085),p(j,-.085),0xffc171,.72);
  }
 }
 for(const side of [-1,1]){
  const z=z0+3.425*side;
  panel([-14.073,10.939,z],[14.073,10.939,z],[14.073,11.031,z],[-14.073,11.031,z],0xffbb61,.66);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3));
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({
  vertexColors:true,transparent:true,side:T.DoubleSide,opacity:0,depthWrite:false,blending:T.AdditiveBlending,forceSinglePass:true
 }));
 mesh.name='古谯楼 · 窗棂透光与檐口灯带';mesh.visible=false;group.add(mesh);
 return t=>{mesh.visible=t>.001;mesh.material.opacity=t*.87};
}
