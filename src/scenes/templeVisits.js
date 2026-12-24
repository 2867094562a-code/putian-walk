import { addCraft } from './templeCraft.js';
import { guanghuaPool } from './guanghuaWater.js';
// Reversible interactions on interpretive objects, not on the monuments or statues.
export function templeVisits(T,K,mountain,base,shrine) {
  const {group,cyl,stone,beam,box,ashlar,pillar,timber,block,shade,tree,low}=K;
  const {H,end,back}=shrine;
  const interactions=[],motions=[];
  // One cheap emissive batch for small fixtures near the side of each terrace.
  const lightMaterial=new T.MeshBasicMaterial({color:0xb46943});
  const lanterns=[];
  function lamps(x,y,z){
    for(const s of [-1,1]){
      const X=x*s;
      ashlar(X,y+.167,z,.64,.333,.64,0xa59579);
      pillar(X,y+1.602,z,.088,2.911,0x6c3727);
      box(X,y+3.06,z,1.298,.082,.135,0x703421);
      beam([X,y+2.644,z],[X-s*.451,y+3.06,z],.05,0xbd8041,true);
      cyl(X-.531*s,y+2.879,z,.021,.365,0xbd8041);
      const q=X-.531*s;
      lanterns.push([q,y+2.267,z]);
      for(const d of [-1,1])cyl(q,y+2.267+d*.409,z,.207,.079,0xb88b41);
      cyl(q,y+1.673,z,.053,.359,0xad4327);
      shade(X-.12,y,z,.89,.73,.291);block(X,z,.701,.701);
      block(q,z,.48,.48);
    }
  }
  if(mountain){
    lamps(7.95,base,-11.72);
  } else {
    lamps(12.23,0,-22.85);
  }
  lamps(6.11,H,shrine.porch-.751);
  const bulbs=new T.InstancedMesh(new T.SphereGeometry(1,12,8),lightMaterial,lanterns.length);
  const glowMat=new T.MeshBasicMaterial({color:0xffae38,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});
  const glow=new T.InstancedMesh(bulbs.geometry,glowMat,lanterns.length);
  lanterns.forEach(([x,y,z],i)=>{
    bulbs.setMatrixAt(i,new T.Matrix4().makeScale(.335,.441,.333).setPosition(x,y,z));
    glow.setMatrixAt(i,new T.Matrix4().makeScale(.47,.538,.47).setPosition(x,y,z));
  });
  group.add(bulbs,glow);
  const warm=new T.Color(0xffdf74),off=new T.Color(0xa34b2c);
  let night=0;
  function paint(){
    lightMaterial.color.copy(off).lerp(warm,.69*night);
    glowMat.opacity=(mountain?.253:.127)*night;
  }
  paint();

  if(!mountain){
    // Interactive architectural maquette: the actual tower stays intact.
    const X=9.62,Z=-10.64;
    ashlar(X,.318,Z,2.42,.633,2.42,0x907f65);box(X,.705,Z,2.52,.164,2.52,0x653d26);
    shade(X-.29,0,Z,2.27,1.892);block(X,Z,2.56,2.56);
    const levels=[];
    const mat=new T.MeshLambertMaterial({color:0xd9c699});
    const trim=new T.MeshLambertMaterial({color:0x47726b});
    const geo=new T.CylinderGeometry(1,1,.374,8,1,false,Math.PI/8);
    const cap=new T.CylinderGeometry(.63,1,.132,8,1,false,Math.PI/8);
    const recess=new T.BoxGeometry(.222,.214,.027);
    const bronze=new T.MeshLambertMaterial({color:0x9f7432});
    for(let i=0;i<5;i++){
      const layer=new T.Group();
      const p=new T.Mesh(geo,mat),eave=new T.Mesh(cap,trim);
      const r=.777-i*.085;
      p.scale.x=p.scale.z=r;eave.scale.x=eave.scale.z=1.018-i*.085;eave.position.y=.225;
      const panels=new T.InstancedMesh(recess,bronze,8);
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,b=r*Math.cos(Math.PI/8);
        panels.setMatrixAt(j,new T.Matrix4().makeRotationY(a).setPosition(Math.sin(a)*b,-.029,Math.cos(a)*b));
      }
      layer.add(panels);
      if(i===4){
        const finial=new T.Mesh(new T.LatheGeometry([[0,.29],[.21,.29],[.21,.38],[.13,.448],[.18,.525],[.09,.596],[0,.8]].map(p=>new T.Vector2(...p)),12),bronze);
        layer.add(finial);
      }
      layer.add(p,eave);layer.position.set(X,.977+i*.472,Z);group.add(layer);levels.push(layer);
    }
    let apart=false,f=0;
    interactions.push({position:[8.92,1.65,-8.71],title:'石塔分层模型',radius:4.29,
      hint:'从塔左侧绕到背面，靠近木台上的五层小塔。',label:()=>apart?'合拢塔檐模型':'分解塔檐模型',
      activate(){apart=!apart;return apart?'五层模型向上分开，可以看清每层塔身和挑檐。':'模型已合拢。';}});
    motions.push(dt=>{
      const goal=Number(apart);if(Math.abs(f-goal)<.0008)return;
      f=T.MathUtils.damp(f,goal,4.29,dt);
      levels.forEach((g,i)=>{g.position.y=.977+i*(.472+f*.391);g.rotation.y=f*i*.175;});
    });
  } else {
    // Freestanding drum exhibit to one side of the court; no sound recording.
    const X=-5.03,Z=27.03,level=0;
    shade(X,level,Z,1.763,1.14,.42);
    block(X,Z,2.49,1.58);
    for(const s of [-1,1]){
      ashlar(X+s*1.012,.088,Z,.368,.181,1.38,0xaaa297);
      box(X+s*1.012,level+.976,Z,.16,1.928,.229,0x633425);
      box(X+s*1.012,level+.124,Z,.252,.237,1.452,0x633425);
      beam([X+s*.982,level+1.36,Z],[X+s*.982,level+.132,Z+.691],.056,0x844531,true);
    }
    box(X,level+.411,Z,2.111,.176,.173,0xba7845);
    const drum=new T.Group();drum.position.set(X,level+1.55,Z);group.add(drum);
    const drumShell=new T.Mesh(new T.CylinderGeometry(.829,.829,.981,28),new T.MeshStandardMaterial({color:0xb13722,roughness:.7}));
    drumShell.rotation.x=Math.PI/2;drum.add(drumShell);
    const disk=new T.Mesh(new T.CylinderGeometry(.755,.755,.093,28),new T.MeshLambertMaterial({color:0xe6bf80}));
    disk.rotation.x=Math.PI/2;disk.position.z=.491;drum.add(disk);
    const pinMat=new T.MeshLambertMaterial({color:0xffc957});
    const pins=new T.InstancedMesh(new T.SphereGeometry(.041,6,4),pinMat,24);
    for(let i=0;i<24;i++)pins.setMatrixAt(i,new T.Matrix4().makeTranslation(Math.cos(i*Math.PI/12)*.792,Math.sin(i*Math.PI/12)*.792,.504));
    drum.add(pins);
    const ripple=new T.Mesh(new T.TorusGeometry(.627,.023,6,36),new T.MeshBasicMaterial({color:0xffefb5,transparent:true,depthWrite:false}));
    ripple.position.z=.548;ripple.visible=false;drum.add(ripple);
    const stick=new T.Group();stick.position.set(X+1.11,level+.942,Z+.891);group.add(stick);
    const shaft=new T.Mesh(new T.CylinderGeometry(.042,.042,1.361,9),new T.MeshLambertMaterial({color:0x703920}));
    shaft.position.x=-.643;shaft.rotation.z=Math.PI/2;stick.add(shaft);
    const head=new T.Mesh(new T.SphereGeometry(.141,10,8),new T.MeshLambertMaterial({color:0xcd5b32}));
    head.position.x=-1.24;stick.add(head);stick.rotation.z=-.49;stick.rotation.y=.62;
    let timer=2;
    interactions.push({position:[X,level+1.65,Z+1.78],target:[X,level+1.56,Z+.833],title:'牌坊侧鼓',audio:'drum',radius:2.13,
      hint:'走到牌坊左侧鼓架前，听一下鼓面余响。',label:'轻击一声',
      activate(){timer=0;return '听鼓槌离开鼓面后，低声怎样退去。';}});
    motions.push(dt=>{
      if(timer>=1.55)return;
      timer+=dt;
      const t=Math.max(0,timer-.146);
      stick.rotation.y=.62-.802*Math.max(0,1-Math.abs(timer-.146)/.146);
      drum.rotation.x=.111*Math.sin(33*t)*Math.exp(-4.3*t);
      ripple.visible=t>0&&t<.788;ripple.scale.setScalar(.129+Math.min(t/.788,1)*.988);
      ripple.material.opacity=Math.max(0,1-t/.788);
    });
  }
  // Rear cloister and two different outdoor study areas.
  for(const s of [-1,1]){
    for(let i=0;i<2;i++){
      const z=back-2.28-i*4.85,x=s*13.49;
      if(z<end+1.78)continue;
      ashlar(x,H+.187,z,3.8,.366,3.8,0x918b73);
      shade(x-.42,H,z-.62,3.87,3.908,.26);
      tree(x,H+.371,z,6+i*1.31,mountain,false);block(x,z,3.83,3.83);
    }
  }
  const studyZ=mountain?-54.77:-61.11;
  let pool=null;
  if(mountain){
    // A timber practice deck, with posts on the perimeter but an open centre.
    for(let j=0;j<21;j++)box(0,H+.019,studyZ+(.431*(j-10)),15.56,.038,.412,j%2?0xa56f47:0xb78351);
    for(const s of [-1,1])for(let i=-2;i<=2;i++){
      const x=7.44*s,z=studyZ+i*1.821;
      ashlar(x,H+.097,z,.59,.194,.54,0x9a9080);
      timber(x,H+.393,z,.119,.532,.118,0x785644);
      timber(x,H+.664,z,.207,.065,.208,0x9e7e5d);
      block(x,z,.60,.55,H,H+.71);
    }
    for(const s of [-1,1]){
      for(const y of [.237,.592])timber(s*7.44,H+y,studyZ,.105,.097,7.30,0x785644);
      block(s*7.44,studyZ,.12,7.30,H,H+.711);
    }
    for(const s of [-1,1])for(const x of [3.4,10.33])K.lantern(s*x,H,end+3.119,.866);
  } else {
    // The existing collision/lotus anchors stay on the same stone-rimmed ponds.
    pool=guanghuaPool(T,K,H,studyZ);
    for(const s of [-1,1]){
      const x=s*5.1;
      block(x,studyZ,5.919,6.75);
      for(let i=0;i<13;i++){
        const X=x+Math.sin(i*2.39)*(1+i*.086),Z=studyZ+Math.cos(i*2.39)*(1+i*.12);
        cyl(X,H+.388,Z,.342,.038,i%2?0x718943:0x93aa5b,.342,10);
        if(i%3===0)for(let k=0;k<6;k++)stone(X+.132*Math.cos(k*1.047),H+.494,Z+.132*Math.sin(k*1.047),.111,.093,.092,0xf6d0b4);
      }
    }
  }
  addCraft(T,K,mountain,base,shrine,interactions,motions);
  return {interactions,lanternSockets:lanterns,
    setNight(t){night=t;paint();shrine.setNight(t);pool?.paint(t);},
    update(dt,time,position,mode){pool?.tick(dt);for(const run of motions)run(dt,position,mode);}
  };
}
