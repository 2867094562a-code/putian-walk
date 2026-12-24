import * as T from 'three';
import {kit,label} from './kit.js';
import {stops} from './journey-routes.js';

const pi=Math.PI;
// Road is in vehicle-space: -X = curb, +Z = travel direction.
// A contiguous, deterministic set of streets, so no teleporting shops at a loop boundary.
export function createStreet(step) {
  const root=new T.Group();
  const {b,r,tree,cone,bake}=kit(root);
  const trip=step.seconds*7.25, end=trip+80;
  const hill=step.view.startsWith('mountain')||step.view==='temple-road';
  const coast=step.view==='coast-in', country=step.view.startsWith('country');
  const brick=0xad5c3c, chalk=0xe1d6b7, tile=0x334644, gray=0x718383, wood=0x714332;
  const pine=0x2a634f, jade=0x508155, fern=0x86a759;
  const lenses=new T.MeshStandardMaterial({color:0xe1d6b7,roughness:.56,emissive:0xffcf92,emissiveIntensity:0});
  const poles=[[],[]],pools=poles.map(()=>[0,1].map(()=>{
    const lamp=new T.PointLight(0xffdbac,0,13.5,2);
    root.add(lamp);return lamp;
  }));
  let dark=0;
  let seed=step.view.split('').reduce((a,c)=>a+c.charCodeAt(0),1);
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  b(0x546363,3,-.11,trip/2,8.9,.22,end+80);
  b(0xa0a56f,0,-.45,trip/2,190,.42,end+80);
  b(0xc6bba4,-4,.064,trip/2,5.14,.128,end+80);
  b(0xc6bba4,10,.064,trip/2,5.14,.128,end+80);
  b(0xf4f0d6,-1.13,.011,trip/2,.102,.015,end+80);
  b(0xf4f0d6,7.18,.011,trip/2,.102,.015,end+80);
  b(0xf4d895,3.04,.012,trip/2,.109,.018,end+80);
  for(let z=-60;z<end;z+=6){
    b(0xf4f0d6,1.518,.012,z,.084,.018,2.66);
    b(0xf4f0d6,4.62,.012,z,.084,.018,2.66);
    for(const x of [-4,10])b(gray,x,.13,z,5,.006,.021);
  }
  for(let z=-56;z<end;z+=30)if(Math.abs(z)>8&&Math.abs(z-trip)>8)for(let j=0;j<13;j++)b(0xf4f0d6,-1+j*.66,.015,z,.287,.017,2.5);
  const names=['兴化米粉','莆仙小吃','荔城书坊','木艺','红团','卤面','线面','南山茶室'];
  function house(s,z,w,f,old) {
    const x=s<0?-10.52:16.4;
    const h=3.12*f;
    b(old?brick:chalk,x,h/2,z,7.98,h,w-.096);
    b(wood,x-4.021*s,1.21,z,.13,2.43,w*.89);
    const n=Math.max(2,Math.round(w/2.01));
    for(let j=0;j<n;j++){
      const zz=z-w/2+(j+.5)*w/n;
      b(tile,x-4.097*s,1.34,zz,.087,2.17,w/n-.21);
      b(0x80a6a0,x-4.146*s,1.452,zz,.037,1.67,w/n-.4);
      for(let k=1;k<f;k++){
        b(tile,x-4.003*s,k*3.12+1.42,zz,.087,1.851,1.383);
        b(0x80a6a0,x-4.061*s,k*3.12+1.42,zz,.062,1.641,1.212);
        b(chalk,x-4.113*s,k*3.12+1.42,zz,.057,1.701,.055);
      }
    }
    if(old) {
      for(const t of [-1,1]){
        b(tile,x+t*2.013,h+.671,z,4.42,.201,w+.26,0,0,-t*.314);
        for (const edge of [-1,1])b(tile,x+t*4.37,h+.243,z+edge*(w/2-.07),.92,.134,.217,0,0,t*.48);
      }
      b(tile,x,h+1.37,z,.281,.27,w+.316);
      for(const edge of [-1,1]){
        b(wood,x-4.347*s,1.56,z+edge*w*.44,.194,3.12,.194);
        tree(0xc0442c,x-4.622*s,2.4,z+edge*w*.361,.429,.524,.429);
        r(0xf3b242,x-4.622*s,2.403,z+edge*w*.361,.078,.842,.078);
      }
    }else b(chalk,x,h+.056,z,8.58,.22,w-.12);
    b(tile,x-4.19*s,3.048,z,1.57,.199,w-.08);
    if(z>-14&&z<trip+30)label(root,names[Math.floor(rand()*names.length)],x-4.331*s,2.681,z,Math.min(2.633,w*.51),.51,-s*pi/2,'#ffe2aa',old?'#693925':'#1a5046');
  }
  function shadeTree(x,z,scale=1){
    // Keep every lobe on the same side as its trunk, even when the wider
    // foliage of a large tree would spill into the travel lane. The parked
    // silhouette also clears the canopy throughout the end zones.
    const west=x<3,canopy=[];
    let reach=0;
    for(let j=0;j<5;j++){
      const a=j*2.4,dx=Math.sin(a)*.849*scale,dz=Math.cos(a)*.87*scale;
      const w=(2.89+rand())*scale,h=(1.801+rand()*.8)*scale,d=3.1*scale;
      const radius=.5*(Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*d);
      reach=Math.max(reach,radius+(west?dx:-dx));
      canopy.push({color:[jade,pine,fern,jade,pine][j],a,dx,dz,w,h,d,y:(3.081+j*.28)*scale});
    }
    const saferX=west?Math.min(-1.93-reach,x):Math.max(8.02+reach,x);
    r(wood,saferX,1.63*scale,z,.236,3.12*scale,.236);
    for(const {color,a,dx,dz,w,h,d,y} of canopy)
      tree(color,saferX+dx,y,z+dz,w,h,d,0,a,0);
    b(0x747c61,saferX,.14,z,1.122,.023,1.19);
  }
  for(const s of [-1,1]){
    const near=s===-1?-2.6:8.44;
    for(let z=-40;z<end;z+=8.25){
      if(Math.abs(z-3)<9||Math.abs(z-trip)<7)continue;
      shadeTree(near,z,.86+rand()*.52);
      if(rand()>.48){
        r(gray,near,3.15,z+3,.101,6.3,.101);
        b(gray,near-s*.75,6.23,z+3,1.57,.089,.081);
        b(lenses,near-s*1.36,6.12,z+3,.745,.157,.243);
        poles[s<0?0:1].push([near-s*1.36,6.02,z+3]);
      }
    }
    for(let z=-56;z<end;z+=8){
      const lake=step.view==='old-town-nanhu'&&z>trip*.56;
      const beach=coast&&s<0&&z<trip*.5;
      if(!lake&&!beach&&(!hill&&(!country||rand()>.51)||rand()>.78)){
        const old=hill||country||step.view==='old-town-nanhu'||rand()>.65;
        house(s,z,8,old?2:3+Math.floor(rand()*3),old);
      }else {
        const tx=s<0?-7.15:13.13;
        shadeTree(tx,z,1.12+rand());
        b(0x809871,tx,.16,z,1.12,.39,7.98);
        if(lake||beach)b(0x5aa2af,tx+s*13,.028,z,24.9,.041,8);
        else {
          tree(jade,tx+s*10,2.56,z,16,11,19);tree(fern,tx+s*4,1.16,z,4.7,5.442,7.61);
        }
      }
      tree(pine,s*(37+rand()*13),2,z,39,13+rand()*26,46);
    }
  }
  if(step.view==='old-town-nanhu') {
    // A distant octagonal, five-storey silhouette for the approach to Nanshan.
    const x=-20,z=trip+3;
    tree(pine,x,0,z,16,7,17);
    for(let i=0;i<5;i++){
      const w=5.64-.49*i;
      r(chalk,x,4.58+i*2.221,z,w*.68,2.18,w*.68);
      for(let j=0;j<8;j++){
        const a=j*pi/4;
        b(tile,x+w*.34*Math.sin(a),4.42+i*2.221,z+w*.34*Math.cos(a),.412,.937,.111,0,a,0);
      }
      cone(gray,x,5.88+i*2.221,z,w,.846,w);
    }
    cone(gray,x,15.88,z,.855,3.41,.855);
  }
  if(coast&&step.from==='wenjia'){
    // A modest mainland terminal shelter. The entry aisle starts at z=2.15,
    // so the uprights and bench sit behind its tangent and cannot block it.
    const x=-4.62,z=.12;
    for(const zz of [-1.35,1.66]){
      r(0x466468,x-.66,1.47,zz,.098,2.68,.098);
      b(0x6e817c,x-.66,.173,zz,.22,.087,.24);
    }
    b(0x879a90,x-.66,1.152,z,.049,1.50,2.94);
    b(0x526d6c,x+.05,2.685,z,2.09,.112,3.35,0,0,-.07);
    b(0xdce0ce,x+.050,2.607,z,2.06,.035,3.32,0,0,-.07);
    b(0x335657,x+.054,2.487,1.704,2.03,.266,.092);
    label(root,'文甲码头',x+.054,2.488,1.756,1.88,.212,0,'#f7f2df','#335657');
    b(0x657673,x-.34,.474,z,.43,.068,2.48);
    for(const zz of [-.81,.71])b(0x526d6c,x-.37,.289,z+zz,.11,.30,.083);
  }
  for(const [name,z] of [[step.from,1.1],[step.to,trip-3.18]]){
    r(tile,-2.21,1.38,z,.113,2.61,.113);
    b(tile,-2.21,1.882,z,.161,1.28,1.341);
    for(const s of [-1,1]){
      label(root,stops[name].zh,-2.21+s*.087,2.16,z,1.26,.542,s*pi/2,'#fff9db','#205b4f');
      label(root,step.line+' 路',-2.21+s*.087,1.578,z,1.26,.549,s*pi/2,'#164746','#ede3c5');
    }
  }
  bake();
  function daylight(_horizon,night,camera){
    dark=night;
    lenses.emissiveIntensity=night*1.25;
    // Only the two lamps immediately ahead/behind on each side make real
    // light. The rest are instanced diffusers. No extra shadows on phones.
    const here=camera.position.z-root.position.z;
    // The 8.19 m selection fade ends before the 8.25 m pole spacing; shifting
    // an inactive pool to the next pole does not flash a road patch.
    for(const [i,side] of poles.entries()){
      const next=side.findIndex(q=>q[2]>=here),end=next<0?side.length:next;
      for(let j=0;j<2;j++){
        const light=pools[i][j],p=side[end-1+j],d=p?Math.abs(p[2]-here):Infinity;
        if(!p||d>=8.19||night<.002){light.intensity=0;continue;}
        light.position.fromArray(p);
        light.intensity=night*94*(1-T.MathUtils.smoothstep(d,4.6,8.19));
      }
    }
  }
  return {root,update(t,progress){root.position.z=-trip*progress},daylight,
    lighting:()=>({dark,pools:pools.flat().map(l=>l.intensity)})};
}
