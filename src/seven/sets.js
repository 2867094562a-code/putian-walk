import {kit} from '../scenes/coastKit.js';

const wood=0x63321f,red=0xb92e24,gold=0xe8ac4a,jade=0x235954,
 ivory=0xffedcd,tea=0x80432b,pine=0x25704d,ink=0x31212b;
const sides=[-1,1],tau=2*Math.PI;

// The house, the relatives and the platform are original story settings.
function paper(T,k,word,x,y,z,birthday){
 const cv=document.createElement('canvas');cv.width=128;cv.height=1024;
 const c=cv.getContext('2d');if(!c)return;
 c.fillStyle='#fff5df';c.fillRect(0,0,128,1024);
 c.fillStyle='#aa221a';c.fillRect(0,birthday?0:78,128,1024);
 c.strokeStyle='#f1b666';c.lineWidth=2;c.strokeRect(5,birthday?6:84,118,birthday?1012:934);
 c.fillStyle='#ffe3a1';c.textAlign='center';c.textBaseline='middle';c.font='bold 98px STKaiti,KaiTi,serif';
 [...word].forEach((ch,i)=>c.fillText(ch,64,140+i*134));
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
 const o=new T.Mesh(new T.PlaneGeometry(.27,2.16),new T.MeshLambertMaterial({map:tex}));
 o.position.set(x,y,z);k.group.add(o);
}
function doors(T,k,low){
 const leaves=sides.map(s=>{
  const leaf=kit(T,low,56),x=-s*.74;
  leaf.box(x,1.53,0,1.475,3.06,.134,wood);
  leaf.panel('wood',x,1.53,.068,1.455,3.04,1.7,2,0xe3b197);
  for(const y of [.14,1.28,2.93]){
   leaf.box(x,y,.085,1.45,.112,.064,tea);
   for(const offset of [-.58,0,.58])leaf.orb(x+offset,y,.118,.033,.032,.018,gold);
  }
  for(const t of sides)leaf.box(x+.644*t,1.55,.086,.1,2.74,.068,tea);
  leaf.panel('lattice',x,2.08,.08,1.184,1.42,2,3);
  leaf.box(x,2.06,.103,.053,1.39,.037,wood);
  leaf.box(x,2.06,.103,1.15,.053,.037,wood);
  const handle=x-s*.46;
  leaf.orb(handle,1.276,.133,.1,.1,.036,gold);
  for(let i=0;i<16;i++){
   const at=a=>[handle+.071*Math.sin(a*tau/16),1.192+.085*Math.cos(a*tau/16),.194];
   leaf.rod(at(i),at(i+1),.013,gold);
  }
  const mesh=leaf.finish().group;mesh.position.set(1.48*s,.021,-2.53);k.group.add(mesh);return mesh;
 });
 return t=>leaves.forEach((leaf,i)=>leaf.rotation.y=sides[i]*(t-1)*1.22);
}
function moonWindow(k,birthday){
 const R=1.27,cy=1.92,Z=-2.64,N=64;
 function pt(i,r,z=Z){
  const a=i*tau/N;
  return [r*Math.sin(a),cy+r*Math.cos(a),z];
 }
 const edge=i=>pt(i,1.58/Math.max(Math.abs(Math.cos(i*tau/N)),Math.abs(Math.sin(i*tau/N))));
 for(let i=0;i<N;i++){
  k.quad(pt(i,R),pt(i+1,R),edge(i+1),edge(i),ivory);
  k.rod(pt(i,R,Z+.048),pt(i+1,R,Z+.048),.084,wood,8);
  k.rod(pt(i,R-.084,Z+.081),pt(i+1,R-.084,Z+.081),.014,gold,6);
  for(const s of sides)if(i%4===0){
   k.rod(pt(i,R*.88,Z+.05),pt(i+2*s,R*.94,Z+.05),.017,tea,5);
  }
 }
 for(const s of sides)for(const m of [0,1]){
  const a=1-.17*m,b=Math.sqrt(1.22**2-a*a);
  k.rod([s*a,cy-b,Z],[s*a,cy+b,Z],.025,wood);
  k.rod([-b,cy+s*a,Z],[b,cy+s*a,Z],.025,wood);
 }
 k.box(0,.17,Z,3.18,.34,.16,tea);
 k.box(0,3.91,Z,3.18,.82,.16,ivory);
 if(birthday){
  k.local(0,1.94,Z+.1,0,()=>{
   k.orb(0,0,0,.77,.77,.05,gold,32,7);
   k.orb(0,0,.024,.735,.735,.052,red,32,7);
   for(let j=0;j<8;j++)k.orb(.623*Math.cos(j*tau/8),.623*Math.sin(j*tau/8),.069,.049,.049,.022,gold);
   k.plaque('寿',0,0,.12,.78,.78,'#ffdf89','#af211b');
  });
 }
}
function vase(k,x,z,y){
 k.detailShadow(x,y+.004,z,.22,.22,.6);
 k.orb(x,y+.205,z,.18,.207,.18,0x367473,15,8);
 k.rod([x,y+.29,z],[x,y+.488,z],.123,jade,16,.066);
 k.rod([x,y+.472,z],[x,y+.513,z],.09,gold,16,.108);
 for(let i=0;i<6;i++){
  const a=i*2.4,x1=x+Math.cos(a)*(.3+.3*k.rnd()),z1=z+Math.sin(a)*.28,h=y+.75+.57*k.rnd();
  k.rod([x,y+.494,z],[x1,h,z1],.012,wood,5,.005);
  for(let j=2;j<6;j++){
   const t=j*.2,xx=x*(1-t)+x1*t,zz=z*(1-t)+z1*t,yy=(y+.494)*(1-t)+h*t;
   k.orb(xx+.034,yy,zz,.06,.024,.03,pine);
   if(j>2){
    for(let l=0;l<5;l++)k.orb(xx+Math.cos(l*tau/5)*.038,yy+Math.sin(l*tau/5)*.038,zz,.031,.034,.031,i%2?0xcc4136:0xf39676);
    k.orb(xx,yy,zz+.016,.02,.02,.02,gold);
   }
  }
 }
}
function feast(k,variant){
 const hall=variant==='hall',round=variant==='reunion',birthday=variant==='birthday';
 const z=hall?-.34:-.69,w=round?1.33:1.56,h=.923;
 k.detailShadow(0,.021,z,w*1.51,1.5,.72);
 if(round){
  for(const [y,r,c] of [[.73,w-.09,wood],[.83,w+.01,red],[.87,w+.02,gold],[.902,w,0xb83922]])
   k.rod([0,y-.035,z],[0,y+.021,z],r,c,36);
  k.rod([0,.89,z],[0,h+.005,z],.84,0xd8904b,36);
  k.rod([0,h+.006,z],[0,h+.01,z],.825,tea,36);
 }else{
  k.box(0,.842,z,w*2,.16,1.41,wood);
  k.box(0,.88,z,2*w+.014,.023,1.43,gold);
  k.finishQuad('wood',[-w,h,z+.705],[w,h,z+.705],[w,h,z-.705],[-w,h,z-.705],2,1);
  k.box(0,h+.012,z,.79,.022,1.42,hall?jade:red);k.box(0,.71,z+.711,.79,.432,.032,hall?jade:red);
  k.panel('cloud',0,.595,z+.73,.782,.164,1,1);
 }
 for(const s of sides)for(const t of sides){
  const x=s*(round?.67:w-.18),a=z+t*.5;
  k.box(x,.39,a,.135,.79,.135,wood);
  k.box(x,.62,a,.157,.032,.157,gold);
  k.box(x,.167,z,.081,.065,1.08,wood);
 }
 const Y=h+.034;
 function dish(x,d,s,i){
  k.detailShadow(x,Y,d,s*1.14,s*1.18,.58);
  k.rod([x,Y,d],[x,Y+.07,d],s*.6,0x68afa2,18,s);
  k.rod([x,Y+.068,d],[x,Y+.085,d],s,ivory,18,s);
  if(i===0||i===2)for(let l=0;l<7;l++){
   const a=l*tau/6,b=l===6?0:s*.607,u=x+b*Math.cos(a),v=d+b*Math.sin(a);
   if(i===0){
    k.rod([u,Y+.087,v],[u,Y+.139,v],.071,0xd53e37,12,.076);
    for(let j=0;j<5;j++)k.orb(u+.034*Math.cos(j*tau/5),Y+.142,v+.034*Math.sin(j*tau/5),.022,.006,.013,0xff8672);
   }else{
    k.orb(u,Y+.155,v,.08,.074,.079,0xf68523,10,5);
    k.orb(u+.024,Y+.229,v,.045,.01,.023,pine);
   }
  }else{
   for(let j=0;j<28;j++){
    const a=k.rnd()*tau,r=k.rnd()*s*.78;
    k.orb(x+r*Math.cos(a),Y+.154-.06*r/s,d+r*Math.sin(a),.058,.027,.046,
     (i===1?[ivory,0xe3b36a,0x5e8529]:[0x95512d,0xc05428,0x63ac41])[j%3]);
   }
  }
 }
 if(hall){
  for(const s of sides){
   const x=s*.94;
   k.rod([x,Y,z],[x,Y+.146,z],.12,0xa6793c,14,.06);
   k.rod([x,Y+.146,z],[x,Y+.54,z],.05,red,12);
   k.orb(x,Y+.583,z,.023,.055,.023,0xffd965);
   k.box(s*.536,Y+.095,z+.13,.32,.153,.42,0xeac397);
   k.box(s*.536,Y+.17,z+.13,.34,.034,.439,jade);
  }
  dish(0,z,.315,2);
 }else if(round){
  for(let i=0;i<4;i++)dish(.46*Math.cos(i*tau/4),z+.46*Math.sin(i*tau/4),.263,i);
  for(let i=0;i<7;i++)k.local(0,0,z,i*tau/7,()=>{
   k.rod([0,Y,1.087],[0,Y+.115,1.087],.064,ivory,15,.136);
   k.rod([0,Y+.099,1.087],[0,Y+.109,1.087],.136,jade,15);
   for(const j of [0,.034])k.rod([.196+j,Y+.006,.864],[.196+j,Y+.015,1.22],.01,ink,6);
   k.rod([0,.038,1.69],[0,.515,1.69],.216,tea,10,.184);
   k.rod([0,.512,1.69],[0,.586,1.69],.29,red,14);
  });
 }else{
  dish(-.671,z+.16,.29,0);dish(.615,z+.164,.31,birthday?2:1);dish(.015,z-.177,.306,birthday?1:3);
  vase(k,-1.22,z-.27,Y);
  for(const dz of [-.26,.08]){
   k.rod([1.146,Y,z+dz],[1.146,Y+.154,z+dz],.086,ivory,14,.133);
   k.rod([1.146,Y+.14,z+dz],[1.146,Y+.15,z+dz],.132,jade,14);
  }
 }
}
function house(T,k,site,low){
 const birthday=site==='birthday',hall=site==='hall',reunion=site==='reunion';
 const {box,rod,plaque,panel,paving}=k;
 paving(0,0,0,13,12,0xe1bd97);
 box(0,4.68,0,12,.22,12,0x412222);
 for(let i=-7;i<=7;i++){
  box(i*.68,4.48,0,.127,.16,9.5,tea);
  if(i%3===0)box(0,4.27,i*.61,10,.284,.246,wood);
 }
 for(const s of sides){
  const x=1.788*s;
  box(3.312*s,2.15,-2.78,3.45,4.31,.24,ivory);
  panel('brick',3.312*s,2.12,-2.635,3.45,4.22,1.33,1.42);
  for(const z of [-2.47,1.97]){
   const r=z<0?1.77:3.94;
   rod([s*r,0,z],[s*r,4.32,z],.186,z<0?red:wood,14);
   for(const [y,c] of [[.235,0x84776a],[3.15,gold],[3.71,gold],[3.99,tea]]){
    rod([s*r,y-.055,z],[s*r,y+.051,z],.211,c,14);
   }
   box(s*r,.108,z,.48,.21,.48,0xa59983);
  }
  box(3.26*s,1.84,-2.55,2.21,2.63,.194,wood);
  panel('lattice',3.26*s,2.074,-2.447,2.036,1.851,3,3);
  panel('wood',3.26*s,.871,-2.447,2.036,.543,3,1);
  for(const i of [-1,0,1])box(3.26*s+i*.51,2.077,-2.4,.064,1.87,.066,tea);
  for(const y of [1.147,2.98])box(3.26*s,y,-2.364,2.281,.091,.163,tea);
  box(x,1.76,-2.265,.316,2.57,.102,wood);
  if(!hall)paper(T,k,birthday?(s>0?'福如东海长流水':'寿比南山不老松'):(s>0?'一帆风顺年年好':'万事如意步步高'),x,1.78,-2.203,birthday);
  for(const j of [0,1])k.lantern((2.332+j*1.14)*s,3.196+j*.048,-1.917+j*1.628,hall?.831:1.22,hall?0xcb7733:red);
  k.local(4.51*s,0,.38,-s*Math.PI/2,()=>{
   box(0,2.13,0,6.3,4.33,.16,ivory);
   panel('brick',0,1.62,.097,6,3.215,2,1.18);
   for(const xx of [-1.39,1.39]){
    panel('lattice',xx,2.04,.151,2.225,1.937,4,3);
    for(const y of [1.088,3.027])box(xx,y,.195,2.37,.103,.161,tea);
   }
  });
  box(s*3.325,.813,-1.789,1.332,.146,.655,wood);
  for(const a of [-1,1])for(const b of [-1,1])box(s*3.325+.537*a,.416,-1.789+.23*b,.102,.833,.102,wood);
  vase(k,s*3.4,-1.789,.897);
 }
 box(0,3.706,-2.4,9.4,.783,.246,wood);
 panel('cloud',0,3.69,-2.26,9.08,.448,12,1);
 for(const y of [3.321,4.06])box(0,y,-2.184,9.32,.035,.048,gold);
 plaque(hall?'慎终追远':birthday?'福寿安康':reunion?'阖家团圆':'福满门庭',0,3.681,-2.116,2.39,.57,'#ffdf96',birthday?'#a72b23':'#183e37');
 box(0,1.192,-12,26,2.375,.557,0xebe1c6);
 k.roof(0,2.29,-12,24,1.282,.53,false);
 k.tree(-1.93,0,-7.19,1.2,true);k.tree(2.47,0,-10.2,1.37);
 k.tree(.81,0,-9.86,.66,true);k.paving(0,-.04,-7.2,20,12);
 for(let i=0;i<18;i++){
  const x=k.rnd()*4-2,z=k.rnd()*-1.45-5.37;
  k.orb(x,.018,z,.1+k.rnd()*.26,.162,.209,0x568140);
 }
 let setDoor;
 if(hall)setDoor=doors(T,k,low);else moonWindow(k,birthday);
 feast(k,site);return {setDoor};
}
function station(k){
 const {box,rod,plaque,orb}=k,board=0x10394b,frame=0x9cb4b9;
 k.paving(0,0,1,26,8,0xeee4d9);
 for(let i=-10;i<11;i++){
  box(i*1.2,.001,-1.81,1.191,.026,.302,0xe6b847);
  for(const z of [-1.916,-1.84,-1.76,-1.684])box(i*1.2,.027,z,1.186,.01,.026,0xf7cc6e);
  box(i*1.2,5.82,-.58,1.191,.27,9.75,0xa6c4d0);
  box(i*1.2,5.631,-.58,.061,.21,9.8,0xe2e7e4);
  if(i%3===0)box(i*1.2,5.452,.71,.175,.176,7.15,ivory);
 }
 for(let i=-2;i<=2;i++){
  const x=i*5.96-2.97;
  box(x,2.67,-.795,.448,5.34,.48,0xd8e3df);
  box(x,.528,-.795,.513,1.056,.54,frame);
  for(const s of sides)rod([x,4.2,-.795],[x+s*2.73,5.31,-.795],.11,frame,6);
  box(x,5.319,-.795,5.98,.22,.32,0x9aadb3);
 }
 for(const i of [-1,1])rod([i*1.066,3.665,-.826],[i*1.066,5.55,-.826],.025,board,6);
 plaque('莆田站',0,3.36,-.826,2.58,.764,'#effefe','#15384c');
 plaque('出发  →',3.91,3.41,-.811,1.66,.441,'#f9e098','#15384c');
 const clockX=-2.97;
 orb(clockX,3.206,-.437,.456,.456,.086,board,24,18);
 orb(clockX,3.206,-.409,.418,.418,.101,ivory,24,18);
 for(let i=0;i<12;i++){
  const at=r=>[clockX+r*Math.cos(i*tau/12),3.206+r*Math.sin(i*tau/12),-.304];
  rod(at(.322),at(.378),.015,board,5);
 }
 rod([clockX,3.206,-.301],[clockX-.167,3.334,-.301],.022,board,7);
 rod([clockX,3.206,-.301],[clockX+.244,3.362,-.301],.013,red,7);
 for(let i=-4;i<5;i++){
  const x=i*3.57;
  box(x,1.067,-4.966,3.57,3.51,2.912,0xf4f5ed);
  box(x,1.4,-3.497,3.57,1.063,.038,0x243d55);
  box(x,.591,-3.465,3.57,.113,.042,0x235787);
  box(x,.499,-3.465,3.57,.045,.042,0xb23223);
  box(x,2.785,-4.881,3.57,.31,2.39,0xb7cccd);
  for(const s of sides){
   const cx=x+s*.884;
   box(cx,1.424,-3.464,1.401,.808,.073,0x34556b);
   box(cx,1.678,-3.413,1.282,.066,.031,0x749aaa);
   box(cx,1.286,-3.421,.024,.555,.021,0x648394);
  }
  if(Math.abs(i)===1){
   box(x,1.231,-3.376,1.21,2.717,.102,0x83989e);
   box(x,1.223,-3.308,1.115,2.622,.064,0xe3e6df);
   box(x,1.694,-3.25,.56,.93,.072,board);
   box(x+.404,.982,-3.224,.054,.381,.039,ink);
  }
 }
 for(const s of sides)for(let i=0;i<3;i++){
  const x=(1.689+i*.636)*s,z=1.447;
  k.detailShadow(x,.025,z,.64,.688,.51);
  box(x,.441,z,.581,.097,.532,jade);
  box(x,.761,z-.242,.573,.531,.08,jade);
  box(x,.22,z,.076,.432,.115,board);box(x,.036,z,.443,.052,.23,board);
  box(x-.315,.638,z,.05,.031,.48,frame);
 }
 for(let i=-9;i<=9;i++)orb(i*4.21,-1,-24-k.rnd()*8,8,4+k.rnd()*7,5,0x54847a,9,6);
 return {};
}
export function buildSet(T,scene,site,low){
 const k=kit(T,low,8231),platform=site==='station';
 const extras=platform?station(k):house(T,k,site,low);
 const ambient=new T.HemisphereLight(0xfff4da,0xe7ac7a,1.66),
       key=new T.DirectionalLight(0xffe4bd,1.7),lamp=new T.PointLight(0xffb158,6,8,1.5);
 key.position.set(4,7,3.6);lamp.position.set(.36,2.81,1.14);
 scene.background=new T.Color(0xb0ddd9);scene.fog=new T.Fog(0xcce1da,10,43);
 scene.add(ambient,key,lamp);
 const {group}=k.finish();
 return {group,...extras,setTime(sec){
  const night=sec>364,goldHour=sec>299;
  scene.background.setHex(night?0x192947:goldHour?0xffcca0:0xbde8ef);
  scene.fog.color.copy(scene.background);
  ambient.intensity=platform?1.91:night?.73:1.52;
  key.intensity=night?.43:goldHour?.94:1.47;key.color.setHex(night?0x8aafff:goldHour?0xffad6d:0xffedc1);
  lamp.intensity=platform?0:night?11:goldHour?7:2;
 }};
}
