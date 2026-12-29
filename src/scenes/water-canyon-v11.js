import {cliffGarden} from './jiuli-cliff-garden.js';
import {brookW,brookX,brookY} from './jiuli-aerial-terrain.js';
import {cascade,impact} from './jiuli-flow-material.js';
import {batchSurface} from './water-form.js';

import {falls as CANYON_FALLS,landing} from './jiuli-anchors.js';
export {CANYON_FALLS};
const floor=-1.24,lerp=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
function roller(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);}

export function canyonRelief(T,k,low){
  const rand=roller(508731),faces=[],fractures=[],edges=[];
  // Two stepped rock faces plus an oblique, heavily vegetated spur between
  // them. Offsets in Z carry onto the floor: not two decals on one facade.
  const west=[
    [-34,-10.9,27.7],[-26,-13.7,27.7],[-19.3,-17.28,24.8],[-13.2,-19.42,24.31],
    [-8.35,-18.54,23.37],[-5.66,-17.12,21.74],[-3.23,-17.08,20.78],[-.71,-17.38,21.23],
    [1.32,-18.79,22.58],[3.07,-22.1,24.59],[4.32,-25.5,26.8],[5.91,-29.89,28.02],
  ];
  const east=[
    [5.91,-29.89,28.02],[6.79,-32.72,26.89],[8.46,-32.46,24.66],[9.78,-33.5,25.79],
    [11.53,-31.37,27.53],[13.17,-27.1,29.3],[15.8,-23.53,30.42],[19.4,-20.4,28.34],
    [20.0,-15.99,26.51],[20.8,-9.41,26.91],[21.8,-5.2,27.87],
  ];
  // The rainy reference shows dark damp cleavages under the lighter dry
  // rock. Colour transitions follow separate wet traces rather than panel edges.
  const colors=['#827566','#91806e','#766b62','#897769','#686960','#716960','#857969','#67635a'];
  function shelf(x,z,h,i,t){
    const faceA=Math.sin(i*1.78)*.42+Math.sin(i*.68)*.56, line=t*h;
    let offset=(1-t)*.18+Math.sin(t*8.15+i*.74)*.34+faceA;
    offset+=.55*Math.exp(-((t-.36-(i%3)*.035)**2)/.007)+.49*Math.exp(-((t-.79+.034*Math.sin(i))**2)/.017);
    offset+=.31*Math.sin(i*2.39+t*11.9)*Math.sin(t*Math.PI)+.28*Math.sin(i*.89+t*29.1)*t;
    offset+=Math.pow(t,6)*(.35*Math.sin(i*1.83)+.39*Math.sin(i*.49));
    // Three unequal fractured shelves add real parallax behind the
    // selected-to-active fine wash. Stay moored to the original lip.
    const inset=Math.sin(t*Math.PI)*(1-.32*Math.sin(i*.29));
    offset+=inset*(.22*Math.sin(t*23.63+i*.23)+.132*Math.sin(t*41.7-i*.49));
    let shift=.51*Math.sin(t*3.1+i*.462)*t*(1-t);
    // Keep lips clear of the actual drops. Continually exposed dry relief
    // remains out to either side, with a damp crease where water has passed.
    if((x>-5.9&&x<-.65)||(x>6.77&&x<9.91)){
      offset*=.22;shift*=.23;
    }
    const lip=(x>-5.9&&x<-.65)||(x>6.77&&x<9.91) ? .075 : .24;
    return [x+shift,lerp(floor-.56,h,t)+.46*Math.sin(i+line*.168)*t*(1-t)+lip*Math.pow(t,5)*Math.sin(i*1.56),z+offset];
  }
  let sharedMeridian;
  for(const [side,data] of [west,east].entries()){
    const n=(data.length-1)*(low?2:4),m=low?12:29;
    const columns=Array.from({length:n+1},(_,i)=>{
      const u=i/n*(data.length-1),q=Math.min(Math.floor(u),data.length-2),t=u-q;
      const p=data[q].map((x,d)=>lerp(x,data[q+1][d],t));
      return Array.from({length:m+1},(_,j)=>shelf(...p,i+side*7,j/m));
    });
    // A shelf's wiggle depends on its index. Share the entire meridian,
    // not only the top guide point, or two intended rock faces expose a seam.
    if(side===0)sharedMeridian=columns.at(-1);
    else columns[0]=sharedMeridian;
    if(side===0){
      // Return the western outcrop beyond the authored canyon wall. Retain
      // the exact shared edge and carry its layers backward into the hills;
      // low faces no longer expose the far plane beneath the upright rock.
      const span=low?13:24,westLedge=[];
      westLedge.push(columns[0]);
      for(let s=1;s<=span;s++){
        const run=s*53/span,k0=(1-Math.exp(-run*.16));
        westLedge.push(columns[0].map(([x,y,z],j)=>{
          const t=j/m;
          const uplift=4.35*Math.sin(run*.073)+2.82*Math.sin(run*.161);
          const rib=k0*(.78*Math.sin(j*.94+run*.54)+1.12*Math.sin(run*.61-j*.29));
          return [x-run,y+t*uplift+.5*Math.sin(Math.PI*t)*rib,
            z-run*.048+k0*(1.19*Math.sin(run*.158)+1.1*Math.cos(t*4.11+run*.068))+.34*rib];
        }));
      }
      for(let s=0;s<span;s++)for(let j=0;j<m;j++){
        const a=westLedge[s][j],b=westLedge[s+1][j],c=westLedge[s][j+1],d=westLedge[s+1][j+1];
        const v=new T.Color(colors[(Math.floor(j/3)+Math.floor(s/2))%colors.length]);
        v.multiplyScalar(.82+.16*(j/m)+.08*Math.sin(s*.49+j*.23));
        faces.push([b,a,d,c,v.getHex(),(s+j)%2===0]);
      }
    }
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=columns[i][j],b=columns[i+1][j],c=columns[i][j+1],d=columns[i+1][j+1];
      const xs=(a[0]+b[0]+c[0]+d[0])*.25, h=(j+.5)/m;
      const moreWet=Math.max(Math.exp(-((xs+3.89+.65*h)**2)/7.6),.89*Math.exp(-((xs-8.05-.35*h)**2)/2.75));
      const thinSeeps=Math.max(0,Math.sin(i*.51+Math.sin(j*.29+i*.21)*.28))**5;
      const tone=new T.Color(colors[(Math.floor(i*.42)*3+(j%7===1?2:0)+side)%colors.length]);
      tone.lerp(new T.Color('#3e4b46'),(.41+.17*Math.cos(j*.46))*moreWet);
      const shade=.94+.09*Math.sin(i*.51+j*.23)-.2*moreWet*(h*.62+.4)-.28*thinSeeps;
      tone.multiplyScalar(shade);
      faces.push([a,b,c,d,tone.getHex(),(i+j)%2===0]);
      const besideWater=!((a[0]>-6.6&&a[0]<-.66)||(a[0]>6.45&&a[0]<9.85));
      if(i%3===0&&j>=m*.16&&j<m*.88&&besideWater){
        const edge=(q,p,t)=>[lerp(q[0],p[0],t),lerp(q[1],p[1],t),lerp(q[2],p[2],t)+.015];
        const e=.12+.055*Math.sin(j),w0=.022+.029*(.5+.5*Math.sin(i+j));
        fractures.push([edge(a,b,e),edge(a,b,e+w0),edge(c,d,e),edge(c,d,e+w0),'#4f4b42']);
      }
    }
    for(let i=side?1:0;i<=n;i++)edges.push(columns[i][m]);
    for(let i=0;i<n;i++){
      const [x,y,z]=columns[i][m],[X,Y,Z]=columns[i+1][m];
      if((x>-6.7&&X<-.45)||(x>6.6&&X<9.92))continue;
      rand();rand();
      const count=low?2:3;
      for(let q=0;q<count;q++){
        const s=lerp(x,X,rand()),d=lerp(z,Z,rand()),h=lerp(y,Y,rand()),r=.77+rand()*1.34;
        k.add(q%3===2?'round':'rough',s,h+rand()*.9,d-.18-rand()*3.05,r,r*.75,r*.95,
          ['#577e48','#4f7043','#668951','#3b6338','#759152'][Math.floor(rand()*5)],rand()*6.28);
      }
      if(i%4===0){rand();for(let j=0;j<2+2*(low?3:5);j++)k.rng();}
    }
  }
  // Sample the triangles of the finished cliff instead of attaching
  // suspended, round boulders to approximate shelf positions.
  const cliff=batchSurface(T,k.group,'珠帘崖壁 · 石槽与深侧谷',faces,{land:'ravine',low});
  cliffGarden(T,k.group,cliff,low);
  const roots=[];
  for(const [cx,cy] of [[2.26,3.8],[3.57,6.99],[2.45,12.39],[4.25,15.09],[4.98,19.5],[3.49,23.9]]){
    for(let i=0;i<(low?5:11);i++){
      const x=cx+1.57*(rand()-.5),y=cy+.18*Math.sin(x*7)+rand()*.23;
      const hit=new T.Raycaster(new T.Vector3(x,y,0),new T.Vector3(0,0,-1)).intersectObject(cliff,false)[0];
      if(!hit)continue;
      const z=hit.point.z;
      k.add('rough',x,y,z,.34,.112,.31,'#4e5443',.32);
      for(let j=0;j<4;j++){
        const dx=(j-1.5)*.148,dy=.27+rand()*.59;
        roots.push([[x-.04,y,z+.06],[x+.04,y,z+.06],[x+dx,y+dy*.14,z+.26],[x+dx+.072,y+dy*.14,z+.26],'#627c43']);
        roots.push([[x+dx,y+dy*.14,z+.26],[x+dx+.072,y+dy*.14,z+.26],[x+dx*1.52,y-dy*.58,z+.47],null,j%2?'#496738':'#799245']);
      }
    }
  }
  batchSurface(T,k.group,'岩隙蕨丛',roots);
  // Longitudinal shelves at the base connect the backdrop to the dark pool.
  for(let i=0;i<(low?14:23);i++){
    const a=rand(),x=-10.64-a*7.9,z=-9.5-a*5.15,h=-.45+5.1*rand();
    k.add('rough',x,h,z,2.1+1.31*rand(),.59+1.64*rand(),1.53+rand()*2.2,colors[i%colors.length],.59+rand()*.88);
    if(i%3===0)k.add('round',x,h+.29,z,1.36,.63,1.22,'#697c46',rand()*6.28);
  }
  for(const [d,spread] of [[CANYON_FALLS.main,1],[CANYON_FALLS.side,.69]]){
    const lips=[
      [-1.04,-.09,.34,1.24,.59,.78],[-.68,.04,.16,.89,.45,.69],
      [.83,-.09,.17,1.04,.60,.82],[1.35,-.32,.41,1.33,.75,1.13],
      [-1.52,-.65,.21,1.32,.81,1.11],[.31,.1,-.33,1.23,.52,.67],
    ];
    for(const [dx,dy,dz,w,h,l] of lips){
      const x=d.x+dx*d.w*.76,y=d.h+dy,z=d.z+dz-.14;
      k.add('rough',x,y,z,w*spread,h*spread,l*spread,'#4e5246',dx*.8,dx*.14,.12);
      if(Math.abs(dx)>.65) k.add('round',x,y+h*.51,z-.16,w*.56,.22,h*.57,'#465b39',dx+.63);
    }
  }
  batchSurface(T,k.group,'峡壁纵向节理',fractures,{land:'ravine',low});
  return edges;
}

export function canyonWater(T,k,low){
  const drops=[],mains=[],sides=[],banks=[],rand=roller(57913);
  function plume(d,side) {
    // Side fall retains two visible threads after it bends across the ledges.
    const C=low?14:26,R=low?28:52;
    const part=side?sides:mains;
    const shape=(i,j,branch=0)=>{
      const u=i/C,v=j/R;
      if(side&&j<-9){
        const z=-42.5+(j+9)*.85;
        return [brookX(z)+(u-.5)*brookW(z),brookY(z),z,u,-2.35+(j+9)*.17];
      }
      if(j<0){
        const t=-j/9,[x,y,z]=shape(i,0);
        // Main channel comes from the upper lake, lateral tributary from
        // the higher ravine. The zero row is shared with the falling sheet.
        return [lerp(x,(side?8.92:-2.37)+(u-.5)*(side?2.44:4.28),t),
          lerp(y,side?25.81:21.03,t)+.052*Math.sin(Math.PI*t),
          lerp(z,side?-42.5:-21.07,t),u,-t*(side?2.35:1.26)];
      }
      const fan=side?1.02-.31*ease(.05,.29,v)+.14*ease(.63,1,v)
        :1.11-.24*ease(.015,.29,v)+.62*ease(.32,.98,v);
      const w=d.w*fan*(1-.052*Math.sin(Math.PI*v));
      // A small initial downward velocity and a strong horizontal component
      // give the near plume a visible arc. Its silhouette broadens into spray.
      const g=side?.02:.0031;
      const flight=(Math.sqrt(v+g)-Math.sqrt(g))/(Math.sqrt(1+g)-Math.sqrt(g));
      const wetStep=branch<0?ease(.32,.44,v):ease(.49,.58,v);
      const bend=d.step*(.25*ease(.09,.25,v)+.75*wetStep);
      const edge=Math.pow(Math.abs(u-.5)*2,2);
      const bendX=edge*(.159*Math.sin(v*24.4+u*16.4)+.097*Math.sin(v*67.3+u*10.4))*(.36+.64*v);
      const rim=.16*Math.sin(u*22.6)-.2*Math.sin(u*6.3+1.94);
      const flutes=Math.sin(u*(side?35.6:29.4)+v*5.1)*(.13+.12*v)+.056*Math.sin(u*43.9+v*24.2);
      // Two threads peel apart continuously below the lip. The shared
      // centre vertex forks into distinct edges and reaches two wet feet.
      const fork=branch*ease(.044,.205,v)*(.35+.24*Math.sin(5.3*v)+.58*wetStep);
      const kick=branch<0?-.57*ease(.374,.518,v)*(1-ease(.52,.93,v)):0;
      const arc=d.dx*flight+(side?0:.51*Math.sin(Math.PI*flight));
      return [d.x+(u-.5)*w+arc+bendX+fork+kick,
       d.h-(d.h-floor+.12)*v+rim*Math.pow(1-v,5)+.043*Math.sin(v*14.1+u*26.),
       d.z+d.run*flight+bend+flutes,u,v];
    };
    for(let j=side?-29:-9;j<0;j++){
      for(let i=0;i<C;i++)part.push([shape(i,j),shape(i+1,j),shape(i,j+1),shape(i+1,j+1),'#76b5b1']);
      for(const i of [0,C]){
        const edge=q=>{
          const [x,y,z]=shape(i,q),sgn=i?1:-1;
          const r=side?.93+.31*Math.sin(q*.79+i):.61, r2=side?4.7+.68*Math.sin(q*.64+i):2.6;
          const shoulder=side?.63+.2*Math.sin(q*.73+i):.42+.15*Math.sin(q);
          return [[x-.054*sgn,y-.13,z],[x+r*sgn,y+shoulder,z],
            [x+sgn*r2,y+(side?-.97+.65*Math.sin(q*.49):.92),z-.34],
            [x+sgn*(r2+.74),y-5.6,z-.31]];

        };
        const a=edge(j),b=edge(j+1);
        for(let n=0;n<3;n++)banks.push([a[n],b[n],a[n+1],b[n+1],['#515f55','#696b56','#535850'][n]]);
      }
    }
    for(let i=0;i<C;i++)for(let j=0;j<R;j++){
      const v=j/R,u=(i+.5)/C;
      const branch=side?(i<C/2?-1:1):0;
      const a=shape(i,j,branch),b=shape(i+1,j,branch),c=shape(i,j+1,branch),e=shape(i+1,j+1,branch);
      const flare=Math.sin(u*29+v*4.8)*.5+Math.sin(u*49-v*1.4)*.24;
      const base=new T.Color(side?'#919f9b':'#c6d9d4');
      const wet=new T.Color(side?'#bfccc7':'#dce7df');
      base.lerp(wet,lerp(.10,.82,(1+flare)/2)*(side?.81:1));
      base.multiplyScalar((u<.12||u>.88)?.86+.23*v:.90+.10*v);
      part.push([a,b,c,e,base.getHex(),i%4===0]);
      if(i%3===0&&j%6===0&&v>.14){
        const p=shape(i+.42,j,branch).slice(0,3),q=shape(i+.65,Math.min(R,j+3.5),branch).slice(0,3);
        p[2]+=.049;q[2]+=.052;
        drops.push([p,q,(side?.023:.037)*(rand()+.53),.24+.25*rand()]);
      }
    }
    const [footX,footZ]=landing(d);
    if(side){
      // A projecting shelf under the left thread and a smaller one just
      // below the right thread interrupt the long fall at different heights.
      for(const [x,y,z,w,h,l] of [[7.03,14.08,-31.71,1.52,1.26,2.17],[6.74,11.49,-31.11,1.388,.896,2.097],[9.35,10.48,-31.8,1.16,1.381,2.855]]){
        k.add('bedrock',x,y,z,w,h,l,'#373d39',.104,-.194,-.13);
        k.add('rough',x+.14,y+h*.45,z-.025,w*.97,h*.473,l*.928,'#525545',.064,.141,-.041);
      }
    }
    // Keep the historic placement seed stream while taking the blocky
    // static white disks and spheres out of the impact footprint.
    const n=low?10:21;
    for(let i=0;i<n;i++){
      for(let j=0;j<6+(i%4===0?3:0);j++)rand();
    }
    for(let i=0;i<4*(low?67:152);i++)k.rng();
    return [footX,footZ];
  }
  const mainFoot=plume(CANYON_FALLS.main,false),sideFoot=plume(CANYON_FALLS.side,true);
  batchSurface(T,k.group,'双瀑槽岸 · 变坡岩唇',banks,{land:'ravine',low});
  const a=cascade(T,k.group,'珠帘漈 · 近处宽瀑与冲击缘',mains,false);
  const b=cascade(T,k.group,'玉箸漈 · 深槽分流',sides,true);
  const aImpact=impact(T,k.group,'珠帘漈',mainFoot,{side:false,low,y:-1.23,rng:roller(396122)});
  const bImpact=impact(T,k.group,'玉箸漈',sideFoot,{side:true,low,y:-1.23,rng:roller(648291)});
  k.flow(drops);
  return {mainFoot,sideFoot,tick(t){a(t);b(t);aImpact.tick(t);bImpact.tick(t);},
   setNight(t){aImpact.setNight(t);bImpact.setNight(t);}};
}

