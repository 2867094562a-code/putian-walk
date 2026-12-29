import * as T from 'three';
import {kit} from './kit.js';

// Each skerry is defined by a centre, a conservative waterline envelope,
// and a crest. Tests compare every envelope with the entire ferry path.
export const skerries=[
 [-219,45,53,44,13],[-238,143,73,64,16],[-205,267,46,60,22],
 [-161,357,58,46,9],[-55,414,67,37,12],[27,393,45,41,17],[117,353,48,42,10],
 [173,264,55,49,17],[148,166,30,36,8],[192,106,53,34,12],
 [125,38,37,31,8],[187,-42,58,49,22],[66,-134,69,45,14],[-111,-85,48,49,17],
 [-135,-7,27,31,5],[-146,47,34,29,6]
];
export const moorings=[
 [-42,16,.49,1.11],[42,-6,-.82,1.24],[86,45,.45,.8],[126,109,.64,1.05],[119,206,.17,.83],
 [2,203,-.41,1.17],[.5,157,.5,.72],[-125,309,.76,.85],[50,329,.21,1.09],[-21,256,.51,.7]
];
export function buildBay(parent){
 const group=new T.Group();group.name='湾内帆影与海岸';parent.add(group);
 const k=kit(group,{tints:true}),{b,r,tree,cone}=k;
 const positions=[],colors=[],indices=[],c=new T.Color();
 let seed=623;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 for(const [j,[x,z,rx,rz,h]] of skerries.entries()){
  const n=32,rows=7,start=positions.length/3;
  for(let i=0;i<=rows;i++){
   const t=i/rows;
   for(let s=0;s<n;s++){
    const a=s/n*Math.PI*2;
    const f=(.84+.071*Math.sin(3*a+j)+.054*Math.cos(7*a+j*.5)+.032*Math.sin(a*11))*(1-t);
    const X=x+rx*(Math.cos(a)*f+.08*t),Z=z+rz*(Math.sin(a)*f-.08*t);
    const H=h*Math.sin(t*1.53)**1.15*(1+(1-t)*(.19*Math.sin(4*a)+.28*Math.cos(3*a-j*.32)))-.54;
    positions.push(X,H,Z);
    c.setHex([0x868675,0x96917b,0x66805b,0x527954,0x3e6b50,0x306453,0x41735c,0x4c745b][i]).multiplyScalar(.87+.25*rand());colors.push(c.r,c.g,c.b);
    if(i<rows){
     const a0=start+i*n+s,a1=start+i*n+(s+1)%n;
     indices.push(a0,a0+n,a1,a1,a0+n,a1+n);
    }
    if(i===1||i>2&&i<rows-1){
     const size=i===1?1.87+rand()*2.28:1.67+rand()*3;
     tree(i===1?(s%2?0x918c78:0xb3a388):(s%2?0x365d45:0x326752),X,H,Z,size*1.29,size*(i===1?.74:.9),size,.04,a);
    }
   }
  }
  if(j===8||j===3||j===14){
   const X=x+rx*.08,Z=z-rz*.08;
   r(0xf1e3c6,X,h+.4,Z,4.3,2.63,4.3);
   for(let i=0;i<5;i++)r(i%2?0xf3e8d4:0xbf442c,X,h+2.1+1.66*i,Z,3.24-i*.21,1.68,3.24-i*.21);
   r(0x343f42,X,h+9.57,Z,3.31,.42,3.31);r(0xffd885,X,h+10.51,Z,1.85,1.49,1.85);
   cone(0xb44932,X,h+11.74,Z,2.97,1.07,2.97);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 group.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.96,flatShading:true,side:T.DoubleSide})));
 for(const [i,[x,z,a,s]] of moorings.entries()){
  const base=i%2?0x215875:0x315d5e,paint=i%3?0xfff2ca:0xeeab59;
  const B=(color,u,y,v,w,H,D,rx=0,rz=0)=>b(color,x+s*(u*Math.cos(a)+v*Math.sin(a)),s*y,z+s*(v*Math.cos(a)-u*Math.sin(a)),w*s,H*s,D*s,rx,a,rz);
  B(base,0,.378,0,2.54,.864,6.88);B(0xc85239,0,.187,0,2.585,.214,6.939);
  B(paint,0,.925,0,2.62,.21,6.99);
  for(const side of [-1,1]){
   B(base,0,.585,side*3.57,1.81,.72,1.01,-side*.26);
   B(paint,0,1,side*3.57,1.91,.15,1.08,-side*.23);
  }
  B(0xf3e6ce,0,1.71,-.98,2.05,1.47,2.55);B(0x344c55,0,1.987,-.98,2.086,.54,2.572);
  B(paint,0,2.572,-.98,2.38,.172,2.84);B(0x63503c,0,3.79,1.05,.082,5.79,.086);
  B(0xc64228,0,6.42,.54,.056,.55,1.08);B(0xf8e2be,0,5.67,.98,1.72,.081,.08);
  for(let j=0;j<4;j++)B(0xf4ac54,-1.327,.76,-2.42+j*1.36,.21,.471,.36);
 }
 k.bake();
 // Wings and turns are relative to this moving flock, independent of the ferry.
 const birds=new T.Group();group.add(birds);
 const wings=kit(birds,{tints:true});
 for(let j=0;j<12;j++){
  const x=rand()*17,y=rand()*4,z=rand()*12;
  for(const s of [-1,1])wings.b(0xf5f0df,x+s*.36,y+.09,z,.82,.081,.201,0,.19*s,s*(.21+Math.sin(j)*.24));
 }
 wings.bake();
 return t=>{birds.position.set(16+32*Math.cos(t*.158),10+Math.sin(t*.81),231+38*Math.sin(t*.158));birds.rotation.y=-t*.158};
}
