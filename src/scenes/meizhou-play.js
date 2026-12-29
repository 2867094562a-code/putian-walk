import {kit} from '../kit.js';
import {playX,playZ,sandY,shore} from './meizhou-shore.js';

export const sandSteps=['铲一堆沙','扣出沙塔','围起城墙','插旗点贝','引浪冲沙'];
const captions=['把湿沙堆实，在周围挖一圈浅沟。','扣好小桶，轻轻提起，沙塔立住了。','沿着沟边把四座角楼连起来。','让贝壳守住城门，听听海风吹过小旗。','潮水漫过城墙，沙滩又平了。'];
const golden=0xd29b5a,dry=0xedc485,light=0xffdb9a,wet=0xac7442,brick=0xdd6236;
const TAU=2*Math.PI;
function seaStar(k,x,y,z,s,col=0xee6638,yaw=0){
 for(let i=0;i<5;i++){
  const a=TAU*i/5+yaw;
  k.tree(col,x+Math.sin(a)*s*.414,y,z+Math.cos(a)*s*.414,s*.48,.28*s,s*1.26,0,a);
  k.tree(0xffc86d,x+Math.sin(a)*s*.39,y+s*.136,z+Math.cos(a)*s*.39,s*.123,s*.068,s*.133);
 }
 k.tree(col,x,y,z,.81*s,.47*s,.81*s);
}
function shell(k,x,y,z,s,yaw){
 for(let i=-3;i<=3;i++){
  const a=yaw+i*.309;
  k.tree(i%2?0xffd3a0:0xfff1c8,x+Math.sin(a)*s*.415,y,z+Math.cos(a)*s*.415,s*.346,s*.34,s,0,a);
 }
}
export function sandGarden(T,group,colliders){
 const root=new T.Group(),y=sandY(playX,playZ);root.position.set(playX,y,playZ);
 root.name='莲池澳 · 沙堡工坊';group.add(root);
 const levels=[],tools=kit(root,{tints:true});
 const tower=(k,x,z,h,r)=>{
  k.r(wet,x,.115,z,r*2.36,.202,r*2.36);
  k.r(golden,x,h*.49,z,r*2,h*.92,r*2);
  k.r(dry,x,h-.104,z,r*2.22,.167,r*2.22);
  k.r(light,x,h-.037,z,r*2.3,.045,r*2.3);
  for(let i=0;i<9;i++){
   const a=i*TAU/9;
   k.b(dry,x+r*Math.sin(a)*.907,h+.028,z+r*Math.cos(a)*.907,r*.39,.123,r*.362,0,a);
  }
  for(let i=0;i<5;i++){
   const a=TAU*i/5;
   k.b(0x80532e,x+r*Math.sin(a),h*.57,z+r*Math.cos(a),r*.256,.146,.03,0,a);
  }
 };
 for(let i=0;i<4;i++){
  const part=new T.Group();part.visible=false;root.add(part);
  const k=kit(part,{tints:true});
  if(!i){
   k.tree(golden,0,.006,0,2.41,.41,1.995);
   for(let j=0;j<41;j++){
    const a=j/41*TAU;
    k.tree(j%4?0xd5a267:0xcf9c5b,1.114*Math.sin(a),.016+.054*Math.cos(a),.87*Math.cos(a),.312,.134,.332);
   }
  }else if(i===1){
   tower(k,0,.216,1.164,.323);
   for(let j=-1;j<=1;j++)k.b(j===0?wet:dry,j*.117,.316,-.15,.108,.297,.163);
  }else if(i===2){
   for(const a of [-1,1]){
    for(const b of [-1,1])tower(k,a*.74,b*.511,.678,.196);
    k.b(dry,a*.74,.254,0,.214,.46,.978);
    k.b(golden,a*.462,.274,-.515,.591,.394,.163);
    for(let j=0;j<5;j++)k.b(light,a*.74,.504,-.41+j*.204,.184,.087,.112);
    for(let j=0;j<3;j++)k.b(dry,a*(.236+j*.166),.516,-.515,.105,.107,.155);
   }
   k.b(dry,0,.278,.54,1.31,.416,.184);
   k.b(dry,0,.448,-.515,.446,.129,.158);
   k.b(0x6f4329,0,.287,-.506,.326,.228,.06);
  }else{
   k.r(0x715033,0,1.399,.218,.026,.694,.026);
   k.tree(0xffc15b,0,1.757,.218,.076,.076,.076);
   for(const side of [-1,1])for(let j=0;j<5;j++)shell(k,side*(.221+j*.072),.341,-.593,.055,j*.213);
   seaStar(k,.321,.19,-.79,.143);
   seaStar(k,-.47,.17,-.747,.099,0xcc6241,.43);
   for(const x of [-.741,.741]){
    k.cone(0xca632c,x,.865,.516,.532,.403,.532);
    k.tree(0xffc65b,x,1.093,.516,.078,.092,.078);
   }
  }
  k.bake();levels.push(part);
 }
 // Bucket with an open rim, curved handle and spade, set into the sand.
 const bx=-1.398,bz=-.235,by=sandY(playX+bx,playZ+bz)-y;
 tools.r(0x217f92,bx,by+.215,bz,.435,.419,.435);
 tools.r(0x154d60,bx,by+.43,bz,.4,.016,.4);
 for(const h of [.04,.255,.426])tools.r(h>.41?0xffc850:0xf8e2b2,bx,by+h,bz,.462,.035,.462);
 tools.r(wet,bx,by+.447,bz,.421,.01,.421);
 for(let i=0;i<16;i++){
  const a=(i+.5)*Math.PI/16;
  tools.b(0xffb736,bx+.248*Math.cos(a),by+.35+.26*Math.sin(a),bz,.058,.025,.023,0,0,a+Math.PI/2);
 }
 tools.b(brick,1.24,.135,-.55,.232,.268,.051,.09,.28,-.29);
 tools.b(0xffbd54,1.301,.437,-.55,.055,.474,.052,0,0,-.197);
 tools.b(0xf18034,1.342,.687,-.55,.209,.076,.071,0,0,-.197);
 for(let j=0;j<6;j++){
  const x=.96+.114*j,z=-1.16+.078*j;
  shell(tools,x,sandY(playX+x,playZ+z)-y+.014,z,.064,j*.84);
 }
 seaStar(tools,-1.064,sandY(playX-1.064,playZ-.89)-y+.023,-.89,.142);
 tools.bake();
 const cloth=new T.PlaneGeometry(.45,.24,9,3);cloth.translate(.225,0,0);
 const attr=cloth.attributes.position,rest=attr.array.slice();
 const flag=new T.Mesh(cloth,new T.MeshStandardMaterial({color:0xdf4425,roughness:.9,side:T.DoubleSide}));
 flag.position.set(0,1.588,.216);levels[3].add(flag);
 const base={min:[playX-1.53,y-.17,playZ-.84],max:[playX+1.414,y+1.583,playZ+.78],blockSight:false};
 colliders.push(base);
 let stage=0,age=0,surf=0;
 const action={title:'莲池澳玩沙',dynamicLabel:true,label:()=>surf>0?'潮水漫上来啦':sandSteps[stage],
  position:[playX,sandY(playX,playZ-2.56)+1.65,playZ-2.56],
  target:[playX,y+.49,playZ],radius:2.46,sightSelf:base,
  hint:'从祖庙南庭走向码头，沿莲池澳路标上木栈道，走到海边的小蓝桶旁。',
  activate(){
   if(surf>0)return '等这一道浪退去，沙滩就平了。';
   const message=captions[stage];age=0;
   if(stage===4)surf=.001;
   else {const part=levels[stage++];part.visible=true;part.scale.y=.01}
   return {message,sandFocus:[playX,y+.56,playZ]};
  }};
 return {action,phase:()=>({stage,washing:surf>0}),
  update(dt,t){
   age+=dt;
   if(stage>0&&age<=.65&&!surf){
    const a=Math.min(1,age/.36);levels[stage-1].scale.y=Math.max(.01,1-(1-a)**3);
   }
   if(stage===4)for(let i=0;i<attr.count;i++){
    const u=rest[i*3]/.45;
    attr.setZ(i,Math.sin(t*4.8-u*5)*.063*u);
    attr.setY(i,rest[i*3+1]*(1-u*.52)+.039*Math.sin(t*3.4-u*3)*u);
    attr.needsUpdate=true;
   }
   if(surf>0){
    surf=Math.min(1,surf+dt/2.9);
    const k=1-Math.min(1,Math.max(0,(surf-.33)/.24))**1.1;
    for(const part of levels){part.scale.y=Math.max(.001,k);part.visible=k>.012}
    if(surf===1){stage=0;surf=0;return 0}
    return Math.sin(Math.PI*surf);
   }
   return 0;
  }
 };
}

export function sandTracks(T,root,low){
 const count=low?14:28;
 const geo=new T.CircleGeometry(1,10);geo.rotateX(-Math.PI*.5);
 const mat=new T.MeshBasicMaterial({color:0x80582e,transparent:true,opacity:.34,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const dots=new T.InstancedMesh(geo,mat,count*2);dots.frustumCulled=false;dots.name='潮痕 · 沙上脚印';
 root.add(dots);
 const obj=new T.Object3D(),steps=[],last=new T.Vector2(0,0);let n=0;
 dots.count=0;
 return (dt,cam,mode)=>{
  const {x,z}=cam,dx=x-last.x,dz=z-last.y,dist=Math.hypot(dx,dz);
  if(mode!=='walk'||z<61.83||x< -51||x>20||z>shore(x)-.33||dist>1.64)last.set(x,z);
  else if(dist>.558&&Math.abs(cam.y-sandY(x,z)-1.65)<.097){
   last.set(x,z);const s=++n%2?1:-1;
   const u=x+s*dz/dist*.098,v=z-s*dx/dist*.098;
   if(Math.hypot(x-playX,z-playZ)>1.36)steps.push({x:u,z:v,a:Math.atan2(dx,dz)+s*.056,fade:shore(u)-v<3.03?2.63:11,age:0});
  }
  while(steps.length>count)steps.shift();
  let j=0;
  for(let i=steps.length-1;i>=0;i--){
   const p=steps[i],k=Math.min(1,3*(1-(p.age+=dt)/p.fade));
   if(k<=0){steps.splice(i,1);continue}
   for(const s of [-1,1]){
    const u=p.x+s*.068*Math.sin(p.a),v=p.z+s*.068*Math.cos(p.a);
    obj.position.set(u,sandY(u,v)+.012,v);obj.scale.set((s>0?.062:.049)*k,1,.067*k);
    obj.rotation.set(.053,p.a,0);obj.updateMatrix();dots.setMatrixAt(j++,obj.matrix);
   }
  }
  if(dots.count||j){dots.count=j;dots.instanceMatrix.needsUpdate=true}
 };
}
