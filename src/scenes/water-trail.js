// Jiulihu. The loop borrows the Xiake trail's viewing stops and hexagonal
// rest pavilion, not its surveyed route or the dimensions of any building.
import {trailApron} from './jiuli-trail-relief.js';
import {barrier} from './water-kit.js';

export function highTrail(T,k,low,colliders) {
  const {rng,pick,box,beam,add,tree,rock,sign,rail,group}=k;
  const deck=2.1,ground=(_,z)=>.15*Math.max(0,Math.min(14,Math.floor((z-22)*14/8)+1));
  const paving=['#949183','#a3947f','#998d75','#9b9e91','#b1a58d'];
  // Same tread boundaries as ground(); both sides return to the same boardwalk.
  function trail(x0,x1,z0,z1,nx,nz) {
    const w=(x1-x0)/nx,d=(z1-z0)/nz;
    for(let i=0;i<nz;i++){
      const z=z0+(i+.5)*d,y=ground(x0,z);
      box((x0+x1)/2,y-1.81,z,x1-x0,3.2,d,'#575d50');
      for(let j=0;j<nx;j++)
        add('stone',x0+(j+.5)*w,y-.11,z,w-.009,.22,d-.012,pick(paving),Math.PI*((i+j)%2));
    }
  }
  for(const [x0,x1] of [[-18,-13],[10,14]]){
    trail(x0,x1,22,30,3,14);trail(x0,x1,30,39,3,9);
    for(const x of [x0,x1]){
      for(let j=0;j<4;j++){
        const z=24+j*2,y=ground(x,z);
        add('grain',x,y+.45,z,.17,1.08,.17,'#65432e');
        add('stone',x,y+.04,z,.246,.37,.246,'#676e63');
        box(x,y+.97,z,.238,.115,.238,'#876a49');
        box(x,y+.79,z,.224,.036,.223,'#be965b');
      }
      for(const h of [.38,.935])beam([x,h,22],[x,deck+h,30],.113,'#956033',.115);
    }
  }
  trail(-18,14,39,44,24,5);trail(-7,3,30,39,8,9);
  const lip=[[-18,30],[-18,44],[14,44],[14,30]];
  const notch=[[-13,30],[-13,39],[-7,39],[-7,30],[3,30],[3,39],[10,39],[10,30]];
  for(const line of [lip,notch])for(let i=1;i<line.length;i++)rail(...line[i-1],...line[i],deck);
  // Drainage courses, lanterns and tea-green bamboo planted outside the path.
  for(const [x,z,r] of [[-10,34,1.15],[5.3,36,1.6],[6.7,32,1.25],[6.6,27,1.18],[-10,28,1.43],[-10,36,1.4]]) {
    rock(x,.85,z,r*1.65,1.8,r*1.61,'#757f60');
    for(let i=0;i<(low?4:8);i++){
      const a=i*2.39,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r,h=3.3+rng()*4;
      add('pole',px,.7+h*.5,pz,.075,h,.075,pick(['#6c873f','#596e31','#a19e4f']));
      for(let j=0;j<4;j++){
        const y=.86+h*(.48+j*.157);
        add('disc',px,y,pz,.089,.056,.089,'#516532');
        const b=a+j*1.6;
        add('rough',px+.42*Math.sin(b),y+.21,pz+.42*Math.cos(b),.31,.25,.93,pick(['#476840','#799233','#859c42']),b,-.24);
      }
    }
  }
  trailApron(T,k,low);
  for(let i=0;i<(low?14:23);i++){
    const x=-25+rng()*50,z=47+rng()*7;
    rock(x,1.43,z,2.2,1.59,2.54,pick(['#697260','#65794f','#596e41']));
    tree(x,1.24,z,1.4+rng());
  }
  for(const x of [-18.35,14.35])for(let z=25;z<=43;z+=6){
    const y=ground(x,z);
    box(x,y+.31,z,.29,1.83,.29,'#65553e');
    box(x,y+1.23,z,.36,.46,.36,'#f4c160');
    for(let i=0;i<4;i++)box(x+(i%2?.18:-.18),y+1.23,z+(i<2?.18:-.18),.037,.51,.037,'#6a4328');
    box(x,y+1.52,z,.56,.11,.56,'#49362d');
    box(x,y+1.61,z,.35,.08,.35,'#825234');
  }
  // Wayfinding is contemporary. All the labelled surfaces and rafters are
  // viewable from the trail itself; there is no invisible wall across either leg.
  for(const x of [-13.12,10.12]){
    add('grain',x,1.02,20.48,.14,2.01,.14,'#5b402a');
    box(x,2.19,20.45,2.28,.52,.11,'#664329');
    sign(x,2.19,20.385,2.16,.45,Math.PI,'霞客古道   ↑','#f8e9b9','#305648');
    colliders.push(barrier(x-.1,x+.1,20.35,20.55));
  }
  const cx=-2,cz=34.81;
  const point=(i,r,h)=>[cx+r*Math.cos(i*Math.PI/3),deck+h,cz+r*Math.sin(i*Math.PI/3)];
  // Curved tiled roof, six raised hip ridges, carved struts and an exposed
  // radial timber soffit. One double-sided indexed skin, six actual entrances.
  const verts=[],idx=[],tones=[];
  const uvPoint=(i,t,r,h)=>{
    const a=point(i,r,h),b=point(i+1,r,h);
    return [a[0]+(b[0]-a[0])*t,a[1]+.31*(r/4.44)**3*(2*t-1)**2,a[2]+(b[2]-a[2])*t];
  };
  const n=low?8:13;
  for(let i=0;i<6;i++){
    const [x,,z]=point(i,3.12,0);
    colliders.push(barrier(x-.29,x+.29,z-.29,z+.29));
    add('disc',x,deck+.11,z,.34,.22,.34,'#757c70');
    add('disc',x,deck+.276,z,.242,.15,.242,'#9b9b86');
    add('pole',x,deck+1.84,z,.178,3.1,.178,'#a24827');
    for(const h of [.39,2.94,3.24])add('disc',x,deck+h,z,.201,.068,.201,'#c38d44');
    box(x,deck+3.18,z,.54,.27,.54,'#994126',-i*Math.PI/3);
    box(x,deck+3.31,z,.81,.14,.53,'#bf6833',-i*Math.PI/3);
    const roof=[[.001,5.31],[1.49,4.35],[3.16,3.71],[4.43,3.55]];
    for(let k0=0;k0<roof.length-1;k0++){
      const [r,h]=roof[k0],[rn,hn]=roof[k0+1];
      for(let j=0;j<n;j++){
        const t=j/n,u=(j+1)/n,base=verts.length/3;
        const a=uvPoint(i,t,r,h),b=uvPoint(i,t,rn,hn);
        verts.push(...a,...b,...uvPoint(i,u,rn,hn),...uvPoint(i,u,r,h));
        idx.push(base,base+2,base+1,base,base+3,base+2);
        const c=new T.Color(j%2?'#405657':'#354c50');
        for(let v=0;v<4;v++)tones.push(c.r,c.g,c.b);
        if(k0>0&&(!low||j%2===0))beam(a,b,.055,'#627170',.069);
      }
      const a=uvPoint(i,0,r,h+.088),b=uvPoint(i,0,rn,hn+.088);
      beam(a,b,.153,'#a54721',.15);
    }
    for(const h of [3.15,3.43])beam(point(i,3.12,h),point(i+1,3.12,h),.235,h<3.2?'#386051':'#84442b',.18);
    beam(point(i,3.43,3.53),point(i,0,4.95),.157,'#6a3d24');
    beam(point(i,3.16,3.31),point(i,4.46,3.76),.198,'#9a5833');
    beam(point(i,4.13,3.83),point(i,4.91,4.19),.115,'#b35930');
    for(let j=0;j<5;j++)beam(uvPoint(i,j/5,4.38,3.47),uvPoint(i,(j+1)/5,4.38,3.47),.112,'#8e3d25',.129);
    for(const side of [-1,1])beam(point(i,3.12,2.69),uvPoint(i+(side<0?-1:0),side<0?.74:.26,3.12,3.12),.15,'#87512b');
  }
  const roof=new T.BufferGeometry();
  roof.setAttribute('position',new T.Float32BufferAttribute(verts,3));roof.setAttribute('color',new T.Float32BufferAttribute(tones,3));roof.setIndex(idx);roof.computeVertexNormals();
  group.add(new T.Mesh(roof,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true})));
  add('disc',cx,deck+5.33,cz,.41,.26,.41,'#833c29');
  add('round',cx,deck+5.66,cz,.231,.361,.231,'#c29346');
  // Hang the plaque forward of the green crossbeam. The brass cleats
  // overlap the timber at the top, clear of the lettering and the path.
  for(const side of [-1,1]){
    box(cx+side*.79,deck+3.07,cz+2.79,.095,.24,.24,'#915d36');
    box(cx+side*.79,deck+3.035,cz+2.91,.123,.087,.042,'#bd9156');
  }
  box(cx,deck+2.78,cz+2.86,2.15,.496,.13,'#6f3a24');
  sign(cx,deck+2.78,cz+2.94,2.01,.421,0,'六 角 亭','#f8e5ad','#37503b');
  // Bench pairs leave the centreline entirely open in both directions.
  for(const x of [cx-1.84,cx+1.84]){
    for(const s of [-1,1])add('stone',x,deck+.218,cz+s*.63,.42,.427,.25,'#837365');
    add('grain',x,deck+.49,cz,.56,.136,1.86,'#955f35');
    colliders.push({min:[x-.281,deck,cz-.932],max:[x+.281,deck+.56,cz+.932],
      seatId:x<cx?'jiuli-hex-west':'jiuli-hex-east'});
  }
  return ground;
}

// These are reversible viewer effects, not claims about the weather on site.
export function trailActions(T,scene) {
  const {group}=scene;
  const arc=new T.RingGeometry(5.81,6.85,72,8,0,Math.PI),vertex=arc.getAttribute('position');
  const palette=['#a37fcb','#8a97ed','#87c9e3','#74dfd1','#afe99c','#fcf593','#ffc883','#ff9b72','#ef7374'];
  const colors=[];
  for(let i=0;i<vertex.count;i++){
    const c=new T.Color(palette[Math.floor(i/73)]);
    colors.push(c.r,c.g,c.b);
  }
  arc.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const bow=new T.Mesh(arc,new T.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,vertexColors:true}));
  bow.name='水雾彩虹 · 观察效果';bow.position.set(2.5,-1.05,-10.65);bow.visible=false;group.add(bow);
  const bulb=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshBasicMaterial({color:'#8e321c'}),6);
  const rings=new T.InstancedMesh(new T.CylinderGeometry(.132,.126,.089,8),new T.MeshLambertMaterial({color:'#82502b'}),12);
  const pose=new T.Object3D();
  for(let i=0;i<6;i++) {
    const a=i*Math.PI/3;
    const x=-2+3.45*Math.cos(a),z=34.81+3.45*Math.sin(a);
    pose.position.set(x,5.08,z);pose.scale.set(.25,.33,.25);pose.updateMatrix();bulb.setMatrixAt(i,pose.matrix);
    pose.scale.setScalar(1);
    for(let n=0;n<2;n++){
      pose.position.set(x,5.08+(n-.5)*.62,z);pose.updateMatrix();rings.setMatrixAt(i*2+n,pose.matrix);
    }
  }
  // An unlit theatrical pool of warm light keeps the cost to one draw call
  // on either graphics profile. The stone floor and bench posts occlude it.
  const pools=new T.InstancedMesh(new T.CircleGeometry(1.51,20),new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{brightness:{value:0}},
    vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v; uniform float brightness;void main(){gl_FragColor=vec4(1.,.51,.091,brightness*(1.-smoothstep(0.,.5,length(v-.5))));\n#include <colorspace_fragment>\n}'
  }),6);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3;
    pose.rotation.x=-Math.PI*.5;pose.position.set(-2+3.45*Math.cos(a),2.108,34.81+3.45*Math.sin(a));
    pose.updateMatrix();pools.setMatrixAt(i,pose.matrix);
  }
  pools.visible=false;group.add(bulb,rings,pools);
  const dark=new T.Color('#99301b'),light=new T.Color('#ffda63');
  let show=false,lit=false,level=0;
  const frame=scene.update;
  scene.update=(dt,t)=>{
    frame(dt,t);
    bow.material.opacity=T.MathUtils.damp(bow.material.opacity,show?.68:0,5.8,dt);
    bow.visible=bow.material.opacity>.006;
    level=T.MathUtils.damp(level,lit?1:0,8,dt);
    bulb.material.color.lerpColors(dark,light,level);
    pools.visible=level>.005;pools.material.uniforms.brightness.value=level*.46;
  };
  scene.interactions=[
    {position:[4,1.65,10],title:'观瀑台',radius:8,label:()=>show?'收起彩虹':'观察水雾彩虹',
     activate(){show=!show;return show?'抬头找瀑布前的彩虹。阳光照进细小水滴，从合适的角度看，就能分出不同的颜色。':'彩虹已收起，继续观瀑。'}},
    {position:[-2,3.75,35.6],title:'古道六角亭',hint:'从观瀑台向右走到栈道尽头，右转上石阶，在山顶右转去六角亭。',radius:6,label:()=>lit?'熄灭檐灯':'点亮檐灯',
     activate(){lit=!lit;return lit?'檐下六盏灯亮了，留意脚边的光。':'亭灯已熄灭。'}}
  ];
  return scene;
}
