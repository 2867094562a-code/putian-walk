import {sandSurface} from './meizhouSand.js';

export const seaLevel=-1.65;
export const beachGate=[8.43,12.47];
export const gateX=(beachGate[0]+beachGate[1])*.5;
export const playX=gateX;
export const loungeX=1.38;
export const ramps=[-42,-16,gateX];
export const beachStart=50.5;
export const coastNotes=[
 {id:'mazu-lianchi',place:'湄洲岛 · 莲池澳',title:'莲池澳的潮痕',bounds:[-52,21,37.37,90,-2,2],
  text:'莲池澳在湄洲岛东岸。走下木栈道，先看看脚下的沙。近水的那一带颜色深，浪花退去后，沙面上留下一道弯弯的湿痕。沿着潮线走几步，回头看看自己的脚印，靠近海水的那些最先消失。蓝桶边可以堆一座带旗子的小沙堡。想歇一会儿，走到遮阳伞下的木椅旁坐下，看远处的船慢慢驶过海面。'},
 {id:'mazu-gongxia',place:'湄洲岛 · 宫下码头',title:'宫下码头的船影',bounds:[21.41,49,28.7,39,-1,2],
  text:'宫下码头是许多游客踏上湄洲岛的第一站。站在栈桥上，一边是往来文甲的轮渡，一边是山坡上的庙宇与村庄。沿石路往回走，在莲池澳路牌处转入栈道，就能走到沙滩。再度上船时，不妨沿船尾的扶梯上二楼。靠窗找个位置坐下，看看身后的码头怎样渐渐缩成海岸上的一小点。'}
];
const mix=(a,b,t)=>a+(b-a)*t;
const sat=t=>Math.min(1,Math.max(0,t));
const smooth=x=>{const t=sat(x);return t*t*(3-2*t)};
export const shore=x=>78.55+8.7*Math.min(1.2,((x+18)/43)**2)+.69*Math.sin(.152*x)+.32*Math.cos(.318*x);
export const playZ=shore(playX)-9.8;
export const loungeZ=shore(loungeX)-11.39;
export function sandY(x,z){
 const d=shore(x)-z;
 const t=(z-beachStart)/(shore(x)-beachStart);
 const a=.03*Math.sin(x*1.7+z*.83)+.033*Math.sin(.71*x-z*.79)+.079*Math.cos(.41*x+z*.338);
 const clear=Math.min(Math.abs(x-playX),Math.abs(x-loungeX),Math.abs(x+27.5));
 const side=smooth((x-23)/10)+smooth((-62-x)/19);
 return seaLevel+1.544*(1-t)+(.23*Math.sin(t*Math.PI)+a*smooth(9*t)*smooth(d/4)*smooth((clear-1.44)/3.46))
  -2.24*side;
}
export const rampY=(x,z)=>mix(.215,sandY(x,z)+.016,sat((z-56.34)/5.12));
export function coastFloor(x,z){
 if(z>=37.31&&z<53.24&&Math.abs(x-gateX)<=1.65)return .072+.143*sat((z-37.36)/15.88);
 if(z>=53.24&&z<=56.34&&x>=-48.36&&x<=16.62)return .215;
 if(z>56.34&&z<=61.46&&ramps.some(u=>Math.abs(x-u)<1.42))return rampY(x,z);
 if(z>56.34&&z<=shore(x)-.34&&x>=-51.56&&x<=19.62)return sandY(x,z);
 return NaN;
}
export function coastSound(x,z){
 if(z<=37.31)return null;
 return z<=56.34||z<=61.46&&ramps.some(u=>Math.abs(x-u)<1.42)?'wood':'earth';
}
export const beachStopNodes=()=>[
 {id:'sand',name:'玩沙子',portraitBack:1.55,position:[playX,sandY(playX,playZ-2.56)+1.65,playZ-2.56],look:[playX,sandY(playX,playZ)+.49,playZ]},
 {id:'lounge',name:'坐下看海',position:[loungeX,sandY(loungeX,loungeZ+.94)+1.65,loungeZ+.94],look:[loungeX,sandY(loungeX,loungeZ)+.68,loungeZ]},
 {id:'promenade',name:'滨海栈道',position:[gateX,1.865,54.38],look:[3,-.45,78]},
 {id:'temple',name:'回祖庙',position:[0,1.65,24.1],look:[0,5.35,-7.2]}
];

// Same parameterisation for the shore mesh, the breaking waves and the
// walk sampler. A dry safety margin follows the curved waterline.
export function beachSurface(T,root,low){
 const surfTime={value:0},night={value:0},wash={value:0},origin={value:playX};
 const cols=low?116:204;
 for(const surf of [false,true]){
  const positions=[],indices=[],colors=[],uv=[];
  const rows=surf?18:low?48:78;
  for(let i=0;i<=cols;i++){
   const x=mix(-83,34,i/cols),line=shore(x);
   for(let j=0;j<=rows;j++){
    const t=j/rows,z=surf?line-15.4+27.6*t:mix(beachStart,line+5,t);
    const height=sandY(x,z),d=line-z;
    if(surf){
     positions.push(x,Math.max(height,seaLevel)+.036,z);
     uv.push(x,d);
    }else{
     positions.push(x,height,z);uv.push(x/2.4,-z/2.4);
     const wet=smooth((6.67-d+.65*Math.sin(.46*x)+.59*Math.sin(.17*x))/4.43);
     const dust=.016*Math.cos(.87*x+.21*z)+.013*Math.sin(.46*z-x*.36);
     colors.push(1-.47*wet+dust,.996-.45*wet+dust,.963-.38*wet+dust);
    }
    if(j<rows&&i<cols){
     const a=i*(rows+1)+j,b=a+rows+1;
     indices.push(a,a+1,b,b,a+1,b+1);
    }
   }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  if(!surf){
   geometry.computeVertexNormals();
   geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   const sand=new T.Mesh(geometry,sandSurface(T,{low}));
   sand.name='莲池澳 · 干沙与潮痕';sand.receiveShadow=true;root.add(sand);continue;
  }
  const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{surfTime,night,wash,origin},
   vertexShader:`varying vec2 shore;
   void main(){shore=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 shore;uniform float surfTime,night,wash,origin;
   void main(){
    float t=surfTime,x=shore.x,d=shore.y;
    float edge=smoothstep(-61.,-52.,x)*(1.-smoothstep(22.,30.,x));
    float slosh=.61*sin(.37*x+.9*t)+.22*sin(.83*x-.44*t)+.15*sin(x*2.81+t*.55);
    float extra=wash*10.92*(1.-smoothstep(.83,4.9,abs(x-origin)));
    float swash=1.72+1.31*sin(t*1.36+x*.079)+.57*slosh+extra;
    float width=swash-d;
    if(width<-.04||edge<.02)discard;
    float a=sin(4.42*d-2.23*t+1.17*sin(x*2.72+t*.81));
    float b=sin(7.28*d+x*2.23+1.05*sin(x*10.21+d*2.36+t));
    float lacy=sin(9.5*x+2.32*sin(5.38*d+t)+t)+a*.86+.55*b;
    float foam=(1.-smoothstep(.12,1.28,width))*(.44+.56*smoothstep(-.82,.56,lacy));
    foam+=.65*(1.-smoothstep(.02,.24,abs(width-.115+.057*b)));
    float curl=sin(d*1.37-t*2.23+slosh);
    float breaking=smoothstep(.56,.99,curl)*smoothstep(-.3,1.13,lacy+.36)*smoothstep(1.,3.1,width);
    foam+=.64*breaking;
    vec3 tint=mix(vec3(.085,.486,.469),vec3(.36,.77,.67),.7+.16*a+.12*b);
    vec3 col=mix(tint,vec3(.97,.99,.96),clamp(foam,0.,1.));
    col*=mix(vec3(1.),vec3(.098,.173,.25),night);
    float wet=smoothstep(-.043,.11,width)*smoothstep(-12.18,-4.,d);
    gl_FragColor=vec4(col,edge*wet*min(.97,(d>0.?.46:.32)+.66*foam));
    #include <colorspace_fragment>
   }`
  });
  const foam=new T.Mesh(geometry,material);foam.name='莲池澳 · 潮汐碎浪';foam.renderOrder=2;root.add(foam);
 }
 return {update(t,volume){surfTime.value=t;wash.value=volume},night(v){night.value=v}};
}
