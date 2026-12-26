// Periodic non-photographic stone grain and lime plaster.
const {floor,abs}=Math;
const sat=x=>Math.min(1,Math.max(0,x));
const smooth=x=>x*x*(3-2*x);
const ramp=(a,b,x)=>smooth(sat((x-a)/(b-a)));
const mix=(a,b,k)=>a+(b-a)*k;
const fract=a=>a-floor(a),wrap=(i,n)=>i-n*floor(i/n);
function hash(x,y,s){
 let k=Math.imul(x,73856093)^Math.imul(y,19349663)^Math.imul(s,83492791);
 k=Math.imul(k^(k>>>16),0x7feb352d);k=Math.imul(k^(k>>>15),0x846ca68b);
 return ((k^(k>>>16))>>>0)/4294967296;
}
function noise(x,y,n,seed=1,m=n){
 const s=fract(x)*n,t=fract(y)*m,i=floor(s),j=floor(t),a=smooth(s-i),b=smooth(t-j);
 const k=(i+1)%n,l=(j+1)%m;
 return mix(mix(hash(i,j,seed),hash(k,j,seed),a),mix(hash(i,l,seed),hash(k,l,seed),a),b);
}
function bond(x){return abs(fract(x+.5)-.5)}
function natural(x,y,g,l){
 const a=noise(x,y,7,6)-.5,b=noise(x,y,21,4)-.5;
 const u=x+.026*l+.016*b+.034*a+.003*g;
 const v=y+.054*a+.011*b+.002*g;
 const joint=bond(noise(u,v,7,57,4)*1.83+.18);
 const chip=ramp(.72,.9,noise(u,v,96,3)+.21*g);
 const quartz=ramp(.78,.94,noise(u,v,104,61));
 const fleck=ramp(.82,.95,noise(x,y,117,80));
 return .658+.14*a+.11*b+.14*l+.26*g+.08*quartz-.18*chip-.195*fleck-.068*(1-ramp(.005,.023,joint));
}
function coat(x,y,g,l){
 // Lime plaster shows a few shallow, overlapping trowel strokes.
 const s=noise(x+.007*g,y+.009*l,9,42,36);
 return .612+.2*g+.11*l+.113*(s-.5)-.209*ramp(.74,.98,noise(x,y,77,17));
}
function field(key,x,y){
 const grain=.37*noise(x,y,49,5)+.38*noise(x,y,97,6)+.25*noise(x,y,143,13)-.5;
 const cloud=.67*noise(x,y,9,74)+.33*noise(x,y,17,89)-.5;
 return key==='plaster'?coat(x,y,grain,cloud):natural(x,y,grain,cloud);
}
const byte=s=>Math.round(sat(s)*255);
export function procedural(key,n,scale){
 const normal=Buffer.alloc(n*n*3),height=Buffer.alloc(n*n);
 const h=new Float32Array(n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const at=j*n+i;
  const v=sat(field(key,(i+.5)/n,1-(j+.5)/n));
  h[at]=v;height[at]=byte(v);
 }
 const sample=(i,j)=>h[wrap(i,n)+n*wrap(j,n)];
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const dx=(sample(i-1,j)-sample(i+1,j))*.5*n*scale;
  const dy=(sample(i,j+1)-sample(i,j-1))*.5*n*scale;
  const inv=.5/Math.hypot(dx,dy,1);
  const at=j*n+i;
  normal[at*3]=byte(dx*inv+.5);
  normal[at*3+1]=byte(dy*inv+.5);
  normal[at*3+2]=byte(inv+.5);
 }
 return {normal,height};
}
