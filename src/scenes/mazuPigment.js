import {portraitCurves} from './mazuStonePortrait.js';

// Painted wood, south hall. See https://www.china8m.com/30338.html .
// Carry fine brush strokes in a single mipmapped half-face. This keeps
// the ink aligned with the lids even on the economy mesh. UV (1,1) is a
// white margin shared by the hands and the back of the head.
const sat=x=>Math.min(1,Math.max(0,x));
const smooth=x=>{x=sat(x);return x*x*(3-2*x)};
const bell=(x,r)=>Math.exp(-((x/r)**2));
const width=.768,min=-.624,span=1.024;
export const pigmentUV=(p,h)=>p==null?[1,1]:[sat(p/width),sat((h-min)/span)];

function brushwork(side){
 const w=side*3,h=side*4,buf=new Uint8Array(w*h*4).fill(255);
 const umber=[64,43,40],ink=[53,32,30],wash=[188,134,117],iris=[64,40,32],rouge=[199,81,86];
 let at=0;
 function stroke(c,a){
  if(a<=0)return;
  a=sat(a);
  for(let k=0;k<3;k++)buf[at+k]+=Math.round((c[k]-buf[at+k])*a);
 }
 for(let i=0;i<w;i++){
  const p=(i+.5)*width/w;
  if(p>.678)break;
  const {brow,taper,rim,sin,line,upper,lower,mouth}=portraitCurves(p,true);
  for(let j=0;j<h;j++){
   const y=min+(j+.5)*span/h;
   at=4*(i+j*w);
   if(y>.13){
    const v=y-brow,tail=sat(1-(p-.302)/.36);
    const size=.0025+.0076*tail;
    stroke(umber,.16*taper*bell(v,size*1.98));
    stroke(umber,.856*smooth((p-.107)/.089)*smooth((.648-p)/.135)*smooth((size+.0035-Math.abs(v))/.006));
   }else if(y>-.117){
    const a=y-upper,b=y-lower;
    const lid=rim*smooth((b+.004)/.008)*smooth((.005-a)/.009);
    // A quiet lowered gaze. The same continuous ink wash tucks behind
    // both lids, without a separate glossy eyeball or white highlight.
    const r=Math.hypot(p-.333,y-line-.016);
    stroke(wash,.164*rim*bell(a-.024,.053));
    stroke(iris,.843*lid*smooth((.05-r)/.009));
    stroke(ink,.56*lid*smooth((.032-r)/.012));
    stroke(umber,.248*rim*sin*bell(a-.036,.005));
    stroke(umber,.21*rim*bell(b,.0052));
    const tip=smooth((p-.123)/.058)*smooth((.605-p)/.084);
    stroke(ink,.886*tip*bell(a-.001,.007+.002*sin));
   }else if(p<.234&&y<-.326){
    const u=p/.175,v=y-mouth;
    const top=(.027+.011*bell(p-.056,.038))*sat(1-u*u);
    const base=.044*sat(1-u**1.81),fade=smooth((.18-p)/.054);
    const mask=fade*smooth((top-v+.006)/.013)*smooth((base+v+.006)/.014);
    stroke(rouge,mask*(.942-.192*bell(v+.027,.011)));
    stroke([131,42,43],.527*fade*bell(v-.006,.018));
    stroke(umber,.65*smooth((.199-p)/.039)*bell(v,.0056));
   }
  }
 }
 return {w,h,buf};
}
// Reuse CPU pixels across scene changes. Each scene owns its own WebGL
// texture and disposes it with the other materials on exit.
const cache=new Map();
export function lacquerMap(T,low){
 const side=low?80:128;
 if(!cache.has(side))cache.set(side,brushwork(side));
 const {buf,w,h}=cache.get(side);
 const map=new T.DataTexture(buf,w,h);
 map.colorSpace=T.SRGBColorSpace;
 map.generateMipmaps=true;
 map.minFilter=T.LinearMipmapLinearFilter;
 map.magFilter=T.LinearFilter;
 map.needsUpdate=true;
 return map;
}
