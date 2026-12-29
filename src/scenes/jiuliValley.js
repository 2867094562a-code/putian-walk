// Seen across the upper lake in the overhead pass (20218172, 00:18–00:35).
// Only visible roof groups and retaining walls are interpreted. These are
// not signed as specific temples or connected as measured walking routes.
import {batchSurface} from './water-form.js';
import {jiuliRoadX} from '../jiuli-road.js';
const houses=[
  // centre, rising bench, plan width and depth, eave height, angle
  [-37.86,-62.7,22.12,11.3,3.6,2.54,.985],
  [-43.15,-64.9,25.006,13.19,5.82,3.291,.958],
  [-46.6,-53.5,26.34,12.74,5.924,3.23,.764],
  [-45.7,-70.9,28.84,10.98,6.36,3.61,.459],
  [-34.34,-75.2,22.37,9.98,4.278,3.691,.631],
  [-38.72,-83.6,26.57,11.81,6.192,3.93,.288],
  [-46.9,-93.19,29.72,16.7,7.26,3.93,.298],
];
export function onBench(x,z){
  if(x>-25||z>-49)return false;
  return houses.some(([X,Z,,w,d,,a])=>{
    const dx=x-X,dz=z-Z;
    return Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<w*.5+1.662&&Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<d*.5+1.81;
  });
}
export function jiuliValley(T,k,low){
  const {add,box,beam,group}=k;
  let seed=70413;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const tiles=[],palette=['#b44929','#bd542f','#b9492b','#ac3f20','#c06037'];
  function roof(x,y,z,w,d,h,rot){
    const cs=Math.cos(rot),sn=Math.sin(rot);
    const at=(u,v,t)=>[x+cs*u*w*.5*(1-.25*t)+sn*v*d*.5*(1-t),
      y+h*t**1.53+.56*Math.abs(u)**4*(1-.41*t),z-sn*u*w*.5*(1-.25*t)+cs*v*d*.5*(1-t)];
    for(const s of [-1,1]){
      const N=low?8:16;
      for(let j=0;j<N;j++)for(let l=0;l<3;l++){
        const a=2*j/N-1,b=2*(j+1)/N-1,c=l/3,v=(l+1)/3;
        const L=at(a,s,c),R=at(b,s,c),top=at(a,s,v),q=at(b,s,v);
        tiles.push([L,R,top,q,palette[(j+l*4)%5]]);
        if(l===0)beam(L,R,.143,'#842919');
        if(j===0)beam(L,top,.161,'#d77942');
        if(j===N-1)beam(R,q,.161,'#d77942');
        if(!low&&j%2===0)beam(L,top,.026,'#d3683e');
        if(s>0&&l===2)beam(top,q,.184,'#dc8253');
      }
      const top=at(s,1,1);
      beam(top,[top[0]+s*.484*cs,top[1]+.47,top[2]-s*.484*sn],.162,'#c66b41');
      tiles.push([at(s,1,0),at(s,-1,0),top,null,'#93412a']);
    }
  }
  for(const [i,[x,z,Y,w,d,h,rot]] of houses.entries()){
    const p=(u,v,y)=>[x+Math.cos(rot)*u+Math.sin(rot)*v,y,z-Math.sin(rot)*u+Math.cos(rot)*v];
    const wall=(u,v,y,a,b,c,t)=>box(...p(u,v,y),a,b,c,t,rot);
    wall(0,.08,(Y+15)*.5,w+1.912,Y-15,d+1.477,'#796e57');
    wall(0,.13,Y-.102,w+2.006,.31,d+1.672,'#c2b99f');
    wall(0,-.139,Y+h*.5,w,h,d-.38,i<4?'#782a1b':'#d8cebe');
    for(let j=-3;j<=3;j++){
      const u=j*w*.144;
      wall(u,d*.5-.11,Y+h*.55,w*.117,h*.62,.206,'#39241b');
      wall(u-.072*w,d*.5+.12,Y+h*.5,.127,h,.163,'#d14425');
      wall(u,d*.5+.343,Y+.43,.068,.84,.071,'#e4d5c0');
    }
    wall(0,d*.5+.343,Y+.815,w+.257,.139,.133,'#ddcfbf');
    roof(x,Y+h,z,w+1.665,d+1.711,h*.379,rot);
    // Exposed benches turn into rock and tree clumps at either end.
    for(const side of [-1,1]){
      const u=(w*.5+.57)*side;
      for(let j=0;j<5;j++){
        const v=(j-2)*d*.262;
        add('bedrock',...p(u+.33*side,v,Y-2.08),2.16,2.463,2.31,'#746f5f',rot+j*.43);
        add('pole',...p(u,v,Y+1.183),.126,3.273,.126,'#413727',rot);
        add('round',...p(u+.132*j*side,v,Y+2.731+.703*Math.sin(j)),1.681,1.87,1.811,
          ['#294e37','#3a643b','#547238'][j%3],rot+j);
      }
    }
    for(let j=0;j<7;j++)add('bedrock',...p((j-3)*w*.158,d*.5+.721,Y-2.487+.52*Math.sin(j*5.23)),1.965,2.344,1.612,'#797460',rot+j*.47);
  }
  batchSurface(T,group,'谷口红瓦 · 临水台地',tiles);
  // Partially submerged block fields. The sloping wet lip catches light
  // above the plunge pool, with dark fractures extending below water level.
  for(const [x,y,z,w,h,d,r] of [
    [-3.68,-.571,-4.5,2.676,1.973,2.376,.763],
    [-1.31,-.814,-5.815,1.449,1.244,1.942,.531],
    [5.933,-.586,-5.352,2.063,1.853,1.373,-.415],
    [9.177,-.392,-6.432,2.512,1.387,2.522,.241],
    [10.91,-.312,-13.34,2.871,1.327,1.732,-.623],
    [12.74,.541,-15.83,2.761,2.172,2.66,.124],
    [-6.452,.117,-10.55,3.012,2.678,2.617,.458],
    [-9.39,20.93,-50.48,2.03,.89,1.261,.738],
    [-14.19,20.72,-46.64,3.951,1.229,4.427,.278],
    [3.99,20.412,-51.33,5.621,1.638,4.043,.513],
    [.44,20.61,-45.17,3.932,1.187,3.79,.618]
  ]){
    const tone=y>10?'#8d806d':'#45493f';
    add('bedrock',x,y,z,w,h,d,tone,r,.146,-.189);
    add('bedrock',x+w*.19,y+h*.361,z+.12,w*.779,h*.493,d*.829,y>10?'#a79c81':'#636556',r,.112,-.156);
    for(let j=0;j<(low?3:7);j++){
      const a=random()*6.283,l=.36+random()*.674;
      add('rough',x+Math.sin(a)*w,y-h*.22,z+Math.cos(a)*d,l,l*.762,l*.791,tone,a);
    }
  }
  // The retaining slope between the road and the gorge runs only to
  // the footpath. Leave the actual station, bus shoulder and road intact.
  const soil=[],colours=['#365f3f','#46683b','#3c663b','#577545','#627f43','#527734'];
  const rows=low?22:38,cols=low?7:13;
  const field=[];
  for(let j=0;j<=rows;j++){
    const t=j/rows,z=-33+40.11*t;
    const limit=jiuliRoadX(z)-6.275;
    const start=13.272+2.78*Math.sin(Math.PI*t)+1.15*Math.cos(z*.267);
    const row=[];
    for(let i=0;i<=cols;i++){
      const u=i/cols,x=start+u*(limit-start);
      const bank=Math.max(0,Math.sin(Math.PI*u))**.761;
      const h=bank*(15.8+5.37*Math.cos(t*7.33)+1.588*Math.sin(u*19.6+t*13.6)+1.448*Math.sin(z*.72))*(1-t**7);
      const y=-1.047+h;
      row.push([x,y,z]);
      if(i>0&&j>0)soil.push([field[j-1][i-1],field[j-1][i],row[i-1],row[i],j%4?'#435d36':'#435838']);
      if(y<.6||i===0||i===cols||z>4.508||random()<.141)continue;
      const rad=Math.min((1.27+random()*1.519)*(low?1.19:1),limit+.081-x);
      add('round',x,y+.116,z,rad,rad*.944,rad,colours[Math.floor(random()*6)],random()*6.28);
      if(!low&&random()>.52)add('rough',x-.43,y+rad*.582,z-.29,rad*.712,rad*.621,rad*.754,colours[Math.floor(random()*5)+1],random()*6.28);
    }
    field.push(row);
  }
  batchSurface(T,group,'潭东侧山脊 · 道路内缘',soil,{land:'bank',low});
}
