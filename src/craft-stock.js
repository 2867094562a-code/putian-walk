import * as T from 'three';
import {relief} from './craft-reliefs.js';
const {PI,abs,sin,cos,hypot,atan2,max,min}=Math;
const clamp=(n,l,h)=>max(l,min(n,h)),tau=2*PI;
const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
export const figureSteps=['团泥','拉坯成衣','接颈','安头','盘发','扎髻','压左袖','压右袖','接左手','接右手','捏左耳','捏右耳','捻衣领','合襟','压出裙摆'];
export function subject(kind,economy=false){
 const jade=kind==='jade',wood=kind==='wood',clay=kind==='clay';
 const flow={step:0,motif:0,angle:0,ore:0};
 const base=[],dirs=[],ix=[],limits=[],parts=[],uv=[];
 // Closed surfaces with shared seam and pole vertices. Clay additions
 // stay independent so even the small ears can be shaped individually.
 function shell(n,m,fn){
  let first=base.length/3,part=limits.length;
  for(let j=0;j<=m;j++)for(let i=0;i<(j===0||j===m?1:n);i++){
   const t=j*PI/m,a=i*tau/n,r=sin(t),u=r*cos(a),v=r*sin(a),w=cos(t);
   const [x,y,z,dx,dy,dz]=fn(u,v,w,a,t),d=hypot(dx,dy,dz)||1;
   base.push(x,y,z);dirs.push(dx/d,dy/d,dz/d);parts.push(part);uv.push(u,v,w);
  }
  const end=base.length/3-1;
  for(let i=0;i<n;i++){
    let a=first+1+i,b=first+1+(i+1)%n;
    ix.push(first,a,b);
    for(let j=0;j<m-2;j++){ix.push(a,a+n,b,b,a+n,b+n);a+=n;b+=n}
    ix.push(a,end,b);
  }
  limits.push({count:ix.length,stop:end+1});
 }
 if(!clay){
  shell(wood?(economy?136:216):(economy?108:152),wood?(economy?96:152):(economy?80:112),(x,y,z,a,t)=>{
    const r=sin(t),bark=.032*sin(5*a+t)+.029*cos(3*a-2*t)+.015*sin(27*a+t*2);
    if(wood){
      // Flattened endgrain, cambium ridge and irregular axial bend.
      const k=1+bark*r**8+.021*sin(t*4),s=Math.sign(z)*(.48*(1-(1-abs(z))**6)+.084*abs(z));
      return [x*k+.031*z,y*k*1.035+.031*z,s,x*r**7,y*r**7,z];
    }
    const k=1+.06*sin(7*y-3*x+2*z)+.033*cos(17*x+z*6)*sin(12*y);
    return [.89*x*k,1.046*y*k,.81*z*k,x,y,z];
  });
 }else{
  // An angled bodice, oval cheeks, eye sockets, lips, folds & rolled edges.
  function lump(x,y,z,a,b,c,tilt=0,n=32,m=20,form=null){
   shell(economy?Math.round(n*.78):n,economy?Math.round(m*.79):m,(u,v,w)=>{
    // Map sphere poles to the Y axis; local front is -v.
    let X=u,Y=w,Z=-v;
    if(form)[X,Y,Z]=form(u,w,-v);
    return [x+a*X*cos(tilt)-b*Y*sin(tilt),y+b*Y*cos(tilt)+a*X*sin(tilt),z+c*Z,
     u*cos(tilt)-w*sin(tilt),w*cos(tilt)+u*sin(tilt),-v];
   });
  }
  lump(0,-.43,0,.449,.681,.33,0,80,55,(x,y,z)=>{
   const r=(1-.39*y+.16*cos(5*y+1))*(1+.053*sin(12*atan2(x,z)+2*y));
   return [x*r,max(-.93,y),z*r];
  });
  lump(0,.227,.005,.125,.236,.137);
  lump(0,.511,.046,.325,.348,.306,-.075,100,74,(x,y,z)=>{
    const u=abs(x),g=(a,b,r,s)=>Math.exp(-(((u-a)/r)**2+((y-b)/s)**2));
    const face=.206*g(0,-.115,.105,.199)-.067*g(.353,.047,.188,.101)
      +.065*g(.362,.199-.1*u,.24,.074)+.107*g(.356,-.204,.238,.205)
      +.058*g(0,-.441,.228,.064)-.066*g(0,-.402+.61*u*u,.245,.032)-.064*g(.352,.038+u*.111,.222,.031);
    return [x*(1+.176*y),y,z+face*ease(z*2)];
  });
  lump(0,.715,-.046,.344,.247,.326,-.04,54,36,(u,w,v)=>[u,w+.16*cos(u*6)*v,v+.028*sin(27*u)*v]);
  lump(-.067,.942,-.091,.186,.159,.176,.24,48,32,(u,w,v)=>[u,w,v*(1+.052*cos(21*w))]);
  for(let s of [-1,1])lump(.311*s,-.099,.071,.154,.369,.179,.465*s,40,32,(u,w,v)=>[u*(1-.26*w),w,v*(1-.26*w+.036*cos(18*w))]);
  for(let s of [-1,1])lump(.39*s,-.352,.204,.107,.145,.118,-s*.54);
  for(let s of [-1,1])lump(.304*s,.45,.036,.071,.084,.057,-.27*s,32,22,(x,y,z)=>[x,y,z-.47*ease(z)*(1-y*y)]);
  for(let s of [-1,1])lump(.08*s,.037,.177,.05,.23,.055,s*-.68,26,22,(u,w,v)=>[u,w,v-1.68*w]);
  lump(0,-.958,0,.492,.124,.36,0,62,24,(u,w,v)=>[u*(1+.044*cos(17*v)),w,v*(1+.047*sin(22*u))]);
 }
 const geo=new T.BufferGeometry(),positions=Float32Array.from(base),colors=new Float32Array(base.length);
 const deltas=new Float32Array(parts.length),polish=jade?new Float32Array(parts.length):null;
 const jadeOptics=jade?new Float32Array(parts.length*2):null;
 geo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
 geo.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));geo.setIndex(ix);
 if(jade){
  geo.setAttribute('workbenchPolish',new T.BufferAttribute(polish,1).setUsage(T.DynamicDrawUsage));
  geo.setAttribute('workbenchJade',new T.BufferAttribute(jadeOptics,2).setUsage(T.DynamicDrawUsage));
 }
 geo.boundingSphere=new T.Sphere(new T.Vector3(),2.1);
 const reliefZ=new Float32Array(parts.length);
 let target=-1,stop=parts.length;
 function redraw(){
  const {step,motif,angle,ore}=flow;
  const plane=Math.tan(angle*PI/180),color=new T.Color(),temp=new T.Color();
  const visible=limits[clay?max(0,step-1):0];stop=visible.stop;geo.setDrawRange(0,visible.count);
  if(wood&&motif!==target){
    target=motif;for(let i=0;i<parts.length;i++)reliefZ[i]=relief(motif,uv[i*3],uv[i*3+1]);
  }
  for(let i=0;i<stop;i++){
   const k=3*i,d=deltas[i],u=uv[k],v=uv[k+1],w=uv[k+2],r=hypot(u,v);
   let x=base[k],y=base[k+1],z=base[k+2];
   if(wood){
    const a=atan2(u,v),q=(a+tau)%tau/tau;
    const reveal=step===14?1:ease((step/14-q)*55)*ease(q*55);
    const side=ease(w*4),open=side*reveal;
    const vein=.036*sin(r*97+2*sin(6*a)+u*4)+.014*sin(162*r+v*12);
    z-=open*max(0,z-.022-reliefZ[i]);
    const bark=.123+.046*cos(a*34+w*3)+.032*sin(a*17+w);
    color.setRGB(1.31*bark,.64*bark,.27*bark);
    const l=.27+vein+.033*reveal+.99*reliefZ[i]*open;
    color.lerp(temp.setRGB(l,l*.54,l*.214),max(ease((abs(w)-.115)*3.2),ease(-d*34)));
   }else if(jade){
    const cut=.299+plane*x;
    const fresh=step>0&&z>=cut;
    if(step>0)z=min(z,cut);
    const ground=step>=2?ease((step-1)/3):0;
    x+=(.805*u-x)*ground;y+=(.938*v-y)*ground;
    z+=(w>=0?min(.299+plane*x,.405*w)-z:.357*w-z)*ground;
    const vein=(.5+.5*sin(9*x+5*y+3*sin(y*4+z)))**16;
    const t=.47+.15*vein+.073*sin(7*x+4*y)+.029*cos(21*z+33*y)+.1*polish[i]+d*.92;
    const skin=.142+.058*sin(u*49+y*22)*cos(v*55)+.029*cos(17*u-5*w);
    color.setRGB(skin,skin*.81,skin*.63);
    temp.setRGB(...(ore===1?[t*.95,t*.92,t*.703]:[t*.24,t*.76,t*.535]));
    color.lerp(temp,fresh?.79+.21*ground:ground);
    // Approximate the thickness along the shaped blank's principal axis.
    // Cutting reveals the flat face; grinding exposes the rest gradually.
    const curvedDepth=abs(w)*(.81*(1-ground)+.357*ground);
    const cutDepth=max(.035,min(.299+plane*x,curvedDepth));
    jadeOptics[i*2]=fresh?.92+.08*ground:ground;
    jadeOptics[i*2+1]=max(.045,curvedDepth+cutDepth+d);

   }else{
    if(step===0){x=.657*u+.029*v;y=.594*w;z=-.622*v}
    const noise=.022*sin(x*36+z*17)*cos(21*y)+.013*cos(91*x-44*y);
    const l=.395+noise+d*.3-(parts[i]===3||parts[i]===4?.103:0);
    color.setRGB(l,l*.368,l*.189);
   }
   positions[k]=x+dirs[k]*d;positions[k+1]=y+dirs[k+1]*d;positions[k+2]=z+dirs[k+2]*d;
   colors[k]=color.r;colors[k+1]=color.g;colors[k+2]=color.b;
  }
  geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;
  if(polish){
   geo.attributes.workbenchPolish.needsUpdate=true;
   geo.attributes.workbenchJade.needsUpdate=true;
  }
  geo.computeVertexNormals();
 }
 function brush(point,id,size,force){
  const r=size*({engrave:.38,carve:.38,gouge:.77,polish:1.17}[id]??.45),hits=[];
  let avg=0,weights=0;
  for(let i=0;i<stop;i++){
    const k=i*3,dx=positions[k]-point.x,dy=positions[k+1]-point.y,dz=positions[k+2]-point.z;
    if(abs(dx)>r||abs(dy)>r||abs(dz)>r)continue;
    const weight=ease(1-hypot(dx,dy,dz)/r);
    if(weight<.002)continue;
    hits.push(i,weight);avg+=weight*deltas[i];weights+=weight;
  }
  if(!hits.length)return false;
  avg/=weights;
  let changed=false;
  for(let j=0;j<hits.length;j+=2){
    const i=hits[j],v=deltas[i],power=force*hits[j+1];
    const lim=clay?(parts[i]===0?.213:parts[i]===2?.081:.046):wood?.13:.057;
    let n=id==='smooth'?v+(avg-v)*.75*power:v+power*({add:.023,scrape:-.022,polish:-.004,engrave:-.016,carve:-.023,gouge:-.017}[id]??0);
    n=clamp(n,-lim,clay?lim:0);
    if(abs(n-v)>1e-6){deltas[i]=n;changed=true}
    if(id==='polish'&&polish){const old=polish[i],p=clamp(old+power*.36,0,1);if(p>old){polish[i]=p;changed=true}}
  }
  return changed;
 }
 return {geo,deltas,polish,flow,redraw,brush};
}
