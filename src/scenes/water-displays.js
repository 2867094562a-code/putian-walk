// Mobile-friendly local exhibits. The figures on the screens are our own
// illustrations, not rubbings made on the protected cliffs or facsimile art.
import {barrier} from './water-kit.js';
import {jiuliPaper,paperPainter} from '../jiuli-paper.js';

const clamp=x=>Math.max(0,Math.min(1,x));

export function installWaterExhibits(scene,displays){
  const frame=scene.update,night=scene.setNight;
  scene.interactions.push(...displays.actions);
  scene.hotspots.push(...displays.stories);
  scene.update=(dt,t=0)=>{frame(dt,t);displays.tick(dt,t)};
  scene.setNight=t=>{night?.(t);displays.night(t)};
  scene.setNight(0);
  return scene;
}

// This single rig drives several exhibits using instanced geometry and no
// extra point lights. It does not create per-frame textures or timers.
export function rig(T,k,low){
  const actions=[],stories=[],frames=[],dimmers=[];
  const pose=new T.Object3D();
  function batch(geometry,count,name,material=new T.MeshLambertMaterial()){
    const mesh=new T.InstancedMesh(geometry,material,count);
    mesh.name=name;k.group.add(mesh);
    return mesh;
  }
  function put(mesh,i,x,y,z,w,h,d,color,rx=0,ry=0,rz=0){
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(rx,ry,rz,'YXZ');
    pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
    if(color)mesh.setColorAt(i,new T.Color(color));
  }
  function lamps(points,outdoor=false){
    const glow=new T.MeshBasicMaterial({color:'#ffdd85'});
    const bulbs=batch(new T.CylinderGeometry(1,1,1,outdoor?4:10),points.length,'檐灯灯芯',glow);
    const spread=batch(new T.CircleGeometry(1,low?12:20),points.length,'铺地灯影',new T.ShaderMaterial({
      transparent:true,depthWrite:false,uniforms:{lux:{value:0}},
      vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:'varying vec2 v;uniform float lux;void main(){float a=1.-smoothstep(.0,.5,length(v));gl_FragColor=vec4(1.,.51,.15,lux*a*a);\n#include <colorspace_fragment>\n}'
    }));
    bulbs.userData.waterLamps=spread.userData.waterLamps=true;
    points.forEach(([x,y,z,px,py,pz],i)=>{
      const r=outdoor?.258:.264;
      put(bulbs,i,x,y,z,r,outdoor?.443:.458,r,null,0,outdoor?.785:0);
      put(spread,i,px,py+.011,pz,outdoor?1.09:2.73,outdoor?1.07:2.32,1,null,-Math.PI/2);
    });
    const from=new T.Color('#c58648'),to=new T.Color('#ffe8a5');
    dimmers.push(t=>{
      glow.color.lerpColors(from,to,t);
      spread.visible=t>.003;spread.material.uniforms.lux.value=.49*t;
    });
  }
  return {actions,stories,frames,dimmers,put,batch,lamps,
    tick(dt,t){for(const f of frames)f(dt,t);},night(t){for(const f of dimmers)f(t);}};
}

// One canvas upload at load. The illustration uses layered ink ridges,
// a waterfall, a little trail and a six-sided pavilion, with seeded noise.
function art(T,low,print){
  if(typeof document==='undefined')return null;
  const cv=document.createElement('canvas'),s=low?.6:1;
  cv.width=960*s;cv.height=600*s;
  const g=cv.getContext('2d');if(!g)return null;
  g.scale(s,s);
  let seed=1753;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const line=(x,y,x2,y2,c,w=1)=>{
    g.beginPath();g.strokeStyle=c;g.lineWidth=w;g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();
  };
  const lettering=(x,y,str,size,tone)=>{
    g.font='bold '+size+'px "STKaiti","KaiTi","Noto Serif CJK SC",serif';
    g.textBaseline='middle';g.fillStyle=tone;g.fillText(str,x,y);
  };
  g.fillStyle='#efe2be';g.fillRect(0,0,960,600);
  if(print){
    // Worn ink and paper fibres are generated locally, not traced.
    g.fillStyle='#25343b';g.fillRect(50,46,860,508);
    for(let i=0;i<620;i++){
      const x=38+rnd()*884,y=42+rnd()*516;
      g.fillStyle='rgba(233,231,201,'+(.02+rnd()*.1)+')';
      g.beginPath();g.ellipse(x,y,1+rnd()*28,1+rnd()*19,rnd()*Math.PI,0,6.29);g.fill();
    }
    for(let i=0;i<4;i++){
      g.save();g.translate(82+i*201,288+rnd()*28);g.rotate(-.07+rnd()*.12);
      lettering(0,0,'九鲤飞瀑'[i],191,'#f1e7c8');g.restore();
    }
    lettering(90,494,'数 字 拓 印     /     题 名 释 读',27,'#ebdfc3');
    g.fillStyle='#ad3826';g.fillRect(782,421,85,84);
    lettering(788,465,'鲤',69,'#fff6d2');
    for(let i=0;i<8000;i++){
      g.fillStyle=rnd()>.48?'#e7daba88':'#1c323787';g.fillRect(50+rnd()*860,46+rnd()*508,rnd()*3,1+rnd()*2);
    }
  } else {
    const grad=g.createLinearGradient(0,0,0,600);
    grad.addColorStop(0,'#e1ddc2');grad.addColorStop(.51,'#f0e2bf');grad.addColorStop(1,'#93b7a3');
    g.fillStyle=grad;g.fillRect(0,0,960,600);
    g.fillStyle='#c9714d';g.beginPath();g.arc(341,133,57,0,6.29);g.fill();
    for(let layer=0;layer<5;layer++){
      const palette=['#a1af9a','#839c8d','#60867c','#467367','#285752'];
      for(let x=0;x<964;x+=3){
        const valley=Math.exp(-((x-552)**2)/30500);
        const y=160+layer*52+valley*143+94*Math.sin(x*.012+layer*.9)+31*Math.cos(.034*x+layer)+rnd()*10;
        const h=479+layer*19+Math.sin(.007*x)*17;
        line(x,y,x,h,palette[layer],3.7);
        if(rnd()<.42)line(x,y,x+12,y+27+rnd()*82,'#e5e3b333',2.4);
      }
    }
    for(let x=459;x<689;x+=3){
      const edge=205+.012*(x-566)**2+rnd()*14;
      line(x,edge,x+7,468+36*Math.sin(x*.036),'#3a655e',4);
      if(rnd()<.48)line(x,edge,x+3,edge+14+rnd()*63,'#7c9882',2);
    }
    for(let i=0;i<56;i++){
      const x=519+rnd()*97,y=214+12*Math.sin(x*.37),flow='#e7e9d8';
      line(x,y,x+4,497+rnd()*49,flow,rnd()*3.2);
      line(x+6,492,x+14+rnd()*31,510+rnd()*29,'#e4ece1a2',2);
    }
    for(let i=0;i<44;i++)line(470+rnd()*212,542+rnd()*29,594+rnd()*89,542+rnd()*29,'#ddedda85',1.8);
    for(let i=0;i<8;i++){
      const x=682+rnd()*191,z=125+rnd()*63;
      line(x-11,z-5,x,z,'#3f5747',2);line(x,z,x+9,z-8,'#3f5747',2);
    }
    for(const x of [154,181,212,239])line(x,372,x,432,'#492d20',6);
    for(let i=0;i<3;i++)line(127+i*5,436+i*6,271-i*5,436+i*6,'#ab9b7a',5);
    g.fillStyle='#883820';g.beginPath();g.moveTo(117,349);g.quadraticCurveTo(157,367,198,308);g.quadraticCurveTo(246,364,278,349);g.lineTo(239,375);g.lineTo(155,375);g.fill();
    line(141,372,253,372,'#cc9862',5);
    g.fillStyle='#efe6cdd9';g.fillRect(51,31,80,265);
    for(let j=0;j<4;j++)lettering(61,74+57*j,'霞客湖行'[j],56,'#243b36');
    g.fillStyle='#af3828';g.fillRect(77,263,27,25);
  }
  for(let i=0;i<(low?6400:20000);i++){
    g.fillStyle=rnd()>.5?'#fffbd033':'#71513d26';g.fillRect(960*rnd(),600*rnd(),1.1+rnd()*2,1.2);
  }
  g.strokeStyle='#bba274';g.lineWidth=7;g.strokeRect(9,9,942,582);
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  return map;
}

export function valleyDisplays(T,k,low,colliders,ground){
  const {box,add,beam,sign,pick,rng}=k;
  const spread=rig(T,k,low),{put,batch,frames,actions,stories,dimmers}=spread;
  const lights=[];
  for(const x of [-18.35,14.35])for(let z=25;z<=43;z+=6){
    const h=ground(x,z);
    lights.push([x,h+1.23,z,x<0?-17.34:13.33,h,z]);
  }
  spread.lamps(lights,true);
  // A pair of hands-on stops well clear of the stairway's walking line.
  for(const [x,y,z,print] of [[-6,0,12.48,true],[7,2.1,43.45,false]]){
    const tone=print?'#64432b':'#764728';
    colliders.push(barrier(x-1.85,x+1.85,z-.42,z+.27));
    for(const s of [-1,1]){
      add('stone',x+s*1.52,y+.154,z,.59,.31,.54,'#787d6b');
      add('grain',x+s*1.52,y+1.39,z,.157,2.63,.163,tone);
      for(const h of [.39,.53,2.44,2.67])box(x+s*1.52,y+h,z,.197,.064,.2,'#b68e4d');
      beam([x+s*1.48,y+2.25,z],[x+s*1.06,y+2.61,z],.086,'#8e5a36');
    }
    add('grain',x,y+2.654,z,3.54,.155,.31,'#774123');
    box(x,y+2.79,z,3.67,.128,.86,'#344942');
    for(let j=-10;j<=10;j++)box(x+j*.171,y+2.855,z,.053,.08,.91,'#5e6755');
    box(x,y+.58,z,3.11,.124,.25,'#6b4326');
    box(x,y+1.57,z,2.78,1.81,.132,'#283f39');
    add('grain',x,y+.64,z-.15,3.08,.059,.43,tone);
    sign(x,y+2.633,z-.166,2.43,.27,Math.PI,print?'九鲤飞瀑 · 数字拓印':'霞客湖行 · 山水长卷','#feefbf','#264939');
    if(print){
      add('stone',x,y+1.57,z-.101,2.62,1.64,.073,'#928879');
      sign(x,y+1.58,z-.146,2.44,.756,Math.PI,'九 鲤 飞 瀑','#2d3836','#8c8d7c');
      // Blank backing, ink-stone and dabber — clearly away from the cliff.
      for(let p=0;p<4;p++)box(x+.79,y+.682+p*.012,z-.257,.68,.01,.231,'#f8eaca');
      add('disc',x-.76,y+.685,z-.306,.182,.058,.131,'#344737');
      add('disc',x-.76,y+.712,z-.306,.119,.021,.086,'#1b2c2d');
      add('disc',x-.368,y+.697,z-.246,.078,.079,.075,'#ebe2bc');
      add('pole',x-.368,y+.811,z-.246,.03,.165,.03,'#a04c2f');
    }else{
      for(let j=0;j<6;j++)box(x,y+1.13+j*.183,z-.092,1.752-j*.095,.025,.024,'#5b7467');
      sign(x,y+1.56,z-.114,1.56,.54,Math.PI,'游九鲤湖日记','#ebcf8a','#28433c');
    }
    // The close-up tool and the real board use the same image and state.
    // Rubbing reveals the marks at the exact touched cells; the scroll
    // exposes its original vertical threads without scaling the painting.
    const original=art(T,low,print);
    const sheet=print&&original?.image?document.createElement('canvas'):original?.image;
    if(print&&sheet){sheet.width=original.image.width;sheet.height=original.image.height;}
    const texture=print&&sheet?new T.CanvasTexture(sheet):original;
    if(texture)texture.colorSpace=T.SRGBColorSpace;
    const clothmat=new T.MeshLambertMaterial({map:texture,color:'#fffbed',emissive:'#ffe4ad',emissiveMap:texture});
    const cloth=new T.Mesh(new T.PlaneGeometry(2.62,1.636),clothmat);
    cloth.name=print?'数字拓印 · 展纸':'霞客湖行 · 画帛';
    cloth.position.set(x,y+2.39,z-.158);cloth.rotation.y=Math.PI;k.group.add(cloth);
    const uv=cloth.geometry.getAttribute('uv');
    const roll=batch(new T.CylinderGeometry(1,1,1,low?10:16),7,'画轴 · 檀木黄铜');
    for(let i=0;i<7;i++){
      const side=i%2?1:-1,n=Math.ceil(i/2);
      const r=[.068,.081,.042,.054][n];
      put(roll,i,side*[0,1.327,1.41,1.469][n],0,0,r,[2.61,.045,.112,.041][n],r,['#dcbe88','#b58945','#74412a','#bb904c'][n],0,0,Math.PI/2);
    }
    roll.position.set(x,y+2.39,z-.215);
    dimmers.push(t=>{clothmat.emissiveIntensity=.1+t*.42;});
    let f=-1,goal=0,visited=false,nextPaint=false;
    const paper=jiuliPaper(print?'rubbing':'scroll',()=>{
      goal=print?1:paper.ratio();
      if(print){drawSheet();if(texture)texture.needsUpdate=true;nextPaint=true;}
    });
    const drawSheet=print?paperPainter(original?.image,sheet,paper):()=>{};
    if(print){drawSheet();original?.dispose();if(texture)texture.needsUpdate=true;}
    const work={paper,image:sheet};
    const set=value=>{
      const v=.013+.987*value;
      if(print){
        cloth.scale.y=v;cloth.position.y=y+2.39-.818*v;
        uv.setY(2,1-v);uv.setY(3,1-v);
        roll.position.y=y+2.39-1.636*v;roll.rotation.x=-v*Math.PI*4;
      }else{
        cloth.scale.x=v;cloth.position.set(x+1.31*(1-v),y+1.57,z-.158);
        uv.setX(1,v);uv.setX(3,v);
        roll.position.set(x+1.31-2.62*v,y+1.57,z-.215);roll.scale.setScalar(.66);roll.rotation.z=Math.PI/2;
      }
      uv.needsUpdate=true;
      f=value;
    };
    set(0);
    frames.push(dt=>{
      if(f===goal)return;
      const step=dt*(print?1.12:1.85);
      set(f<goal?Math.min(f+step,goal):Math.max(f-step,goal));
    });
    const position=[x,y+1.65,z-2.37];
    actions.push({id:print?'jiuli-digital-rubbing':'jiuli-travel-scroll',position,radius:3.64,title:print?'摩崖数字拓台':'霞客画轴',paperExhibit:true,
      hint:print?'面向瀑布左转，沿木栈道走到第一座小展架，转身面向石板。':'沿右边的石阶上山，向六角亭走时留意左手边的画轴。',
      label:()=>print?(nextPaint?'继续拓印':'滚印题字'):(visited?'续看长卷':'展开山水'),
      activate(){if(print)goal=1;else if(!visited)paper.spread(.09);visited=true;return {jiuliPaper:work};}
    });
    stories.push({position,title:print?'岩上有字':'霞客眼中的湖',text:print?'沿纸面轻扫拓包，看墨色沉进纸纹，没沾到墨的笔画留白。最后可以整纸滚印，或换一张白纸。':'徐霞客在 1620 年留下九鲤湖游记。展开画卷，先找层叠山色，再沿岸找到小亭和落潭的水。'});
  }
  // Crevices and flat shelves catch the light; damp ferns hang across
  // rock strata beside the pool. Reuse existing rock and leaf batches.
  const gorge=k.group.getObjectByName('珠帘崖壁 · 石槽与深侧谷');
  for(const side of [-1,1])for(let i=0;i<(low?9:17);i++){
    const x=side<0?-7.7-rng()*9.31:13.6+rng()*7.32;
    const y=.49+rng()*7.51,drift=rng()*.11;
    const wall=new T.Raycaster(new T.Vector3(x,y,0),new T.Vector3(0,0,-1)).intersectObject(gorge,false)[0];
    if(!wall)continue;
    // The leaf mesh starts at its stem. Embed all five roots inside a
    // short shelf centred on the true hit, facing out along this wall.
    const z=wall.point.z,n=wall.face.normal;
    const yaw=Math.atan2(n.x,n.z)+(n.z<0?Math.PI:0),sx=Math.sin(yaw),cz=Math.cos(yaw);
    const len=.24+rng()*.29;
    add('rough',x,y,z,len,.145,.19,pick(['#35423b','#404944','#43483f']),yaw,0,.16*Math.sin(i));
    for(let h=0;h<5;h++){
      const length=.32+rng()*.46,along=(h-2)*len*.19;
      add('leaf',x+along*cz+.058*sx,y+.026,z-along*sx+.058*cz,.183,.17,length,
        pick(['#51753d','#416736','#72914d']),yaw+(h-2)*.44+drift,.43+rng()*.69);
    }
  }
  return spread;
}
