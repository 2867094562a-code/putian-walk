// 原创比例模型；航线/高速客船：https://jtyst.fj.gov.cn/mzwgk/gzdt/gsgg/202003/t20200312_5214912.htm
// 双体船型参考（天妃10号）：https://m.mnw.cn/news/pt/851945.html
// 不是任何单船的测绘。无外部贴图、航司标识或媒体素材。
import * as T from 'three';
import {batchBoxes,label} from './kit.js';
import {installCafe} from './ferry-cafe.js';
// Keep the next seat both within reach and inside the narrow portrait camera.
export const saloonZ=-4.69;
export function createFerry(step,{cabinLights=false}={}){
 const root=new T.Group(),vessel=new T.Group(),wake=new T.Group(),windows=[];
 root.add(vessel,wake);
 const m=(color,roughness=.7,opt={})=>new T.MeshStandardMaterial({color,roughness,...opt});
 const ivory=m(0xf4f2ed,.45),navy=m(0x194456,.38),stripe=m(0x238896,.37),keel=m(0x833b2b),deckMat=m(0x7c9394,.95),carpet=m(0x546969,.99),seat=m(0x356280,.8),cushion=m(0x72a1b6),metal=m(0xa9bec1,.37,{metalness:.45}),rubber=m(0x242d30,.97),orange=m(0xec7540),glass=m(0xaad3da,.14,{transparent:true,opacity:.085,depthWrite:false,side:T.DoubleSide}),bridgeGlass=m(0x203e4c,.24),light=m(0xffe8bc,.38,{emissive:0xffcc82,emissiveIntensity:.7});
 const box=(g,mat,x,y,z,w,h,d)=>{let o=new T.Mesh(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);g.add(o);return o};
 const tube=(g,mat,a,b,r)=>{const p=new T.Vector3(...a),q=new T.Vector3(...b),d=q.clone().sub(p);let o=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),8),mat);o.position.copy(p).lerp(q,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());g.add(o)};
 function hull(cx){
  // Chine loft: true negative-waterline section and raised, fine-entry bows.
  const zs=[-10.75,-9.5,-5,3,7.5,10,11.25],bw=[.82,1.1,1.19,1.17,.91,.48,.045],y0=[-.63,-.86,-1.05,-1,-.71,-.12,.68];
  const vertices=[],groups=[[],[],[]],index=[],geom=new T.BufferGeometry();
  for(let i=0;i<zs.length;i++){
   const y=y0[i],z=zs[i],w=bw[i],top=i===6?1.24:1.18;
   for(const [px,py] of [[-1,top],[-.96,.08+y*.06],[-.64,y*.6],[0,y],[.64,y*.6],[.96,.08+y*.06],[1,top]])vertices.push(cx+w*px,py,z);
  }
  for(let i=0;i<zs.length-1;i++)for(let j=0;j<7;j++){
   let a=i*7+j,b=i*7+(j+1)%7;
   groups[j===0||j===5?1:j>=1&&j<=4?2:0].push(a,b,b+7,a,b+7,a+7);
  }
  for(const end of [0,zs.length-1])for(let j=1;j<6;j++){const k=end*7;groups[0].push(k,k+(end?j+1:j),k+(end?j:j+1))}
  for(const [i,g] of groups.entries()){geom.addGroup(index.length,g.length,i);index.push(...g)}
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geom.setIndex(index);geom.computeVertexNormals();
  const model=new T.Mesh(geom,[ivory,navy,keel]); // loft surfaces face both ways for camera under waterline
  for(const mat of model.material)mat.side=T.DoubleSide;
  vessel.add(model);
 }
 for(const x of [-2.15,2.15])hull(x);
 const y=1.35,deck={minX:-3.2,maxX:3.2,minZ:-10,maxZ:5.5,y};
 box(vessel,ivory,0,1.05,-.8,6.66,.42,19.4);
 box(vessel,deckMat,0,1.26,-.8,6.64,.18,19.35);
 box(vessel,carpet,0,y+.012,0,6.08,.024,12);
 box(vessel,ivory,0,3.97,.4,6.58,.21,13.8);
 box(vessel,stripe,0,4.1,.6,6.5,.11,13.6);
 for(const s of [-1,1]){
  const x=s*3.12;
  box(vessel,ivory,x,1.73,.1,.20,.74,12.74);
  box(vessel,ivory,x,3.72,.1,.2,.42,12.74);
  box(vessel,stripe,s*3.25,1.69,.1,.044,.21,12.86);
  for(let z=-5.8;z<=6;z+=1.48){
   box(vessel,navy,x,2.79,z,.21,1.4,.09);
   if(z<5.5){
     box(vessel,glass,x,2.79,z+.74,.052,1.35,1.39);
     windows.push({x,lo:z+.07,hi:z+1.41,deckIndex:0});
   }
  }
  if(s===-1)for(const py of [1.85,2.27])tube(vessel,metal,[s*3.07,py,-10.1],[s*3.07,py,-6.32],.029);
  for(let z=(s===1?-6.284:-10);z<-6;z+=.95)tube(vessel,metal,[s*3.07,y,z],[s*3.07,2.28,z],.032);
  box(vessel,ivory,s*1.95,2.62,-6.24,2.33,2.62,.14);
  box(vessel,glass,s*1.94,3.0,-6.32,1.73,.77,.04);
  box(vessel,orange,s*2.72,6.74,-2.7,.54,.5,2.75);
  box(vessel,rubber,s*3.34,1.05,-1.3,.18,.23,17.7);
  box(vessel,light,s*1.1,3.84,.15,.12,.05,10.9);
 }
 // Give the lower saloon a visible central aisle and a framed route sign.
 // These share the hull's materials, including the under-seat metalwork.
 box(vessel,ivory,0,2.64,6.58,6.28,2.58,.18);
 box(vessel,navy,0,y+.026,0,1.54,.008,11.95);
 box(vessel,navy,0,1.87,6.474,6.05,.94,.03);
 box(vessel,stripe,0,2.37,6.463,6.05,.09,.032);
 box(vessel,navy,0,3.183,6.46,2.71,.626,.048);
 for(const s of [-1,1]){
  box(vessel,metal,0,3.183+s*.263,6.428,2.61,.031,.024);
  box(vessel,metal,s*1.306,3.183,6.428,.032,.562,.024);
  const x=2.23*s;
  box(vessel,navy,x,3.071,6.461,1.04,1.06,.053);
  box(vessel,cushion,x,3.071,6.417,.959,.978,.044);
  for(let k=0;k<8;k++)box(vessel,bridgeGlass,x,2.686+k*.111,6.386,.872,.06,.041).rotation.x=.21;
  box(vessel,stripe,s*.669,y+.032,0,.049,.005,11.94);
  box(vessel,metal,s*.62,y+.032,0,.011,.005,11.94);
  box(vessel,stripe,s*2.999,1.955,.04,.041,.129,12.34);
  box(vessel,metal,s*2.993,2.111,.04,.07,.042,12.34);
  box(vessel,navy,s*1.097,3.846,.15,.251,.036,11.26);
  box(vessel,metal,s*1.86,3.624,.04,.039,.041,11.24);
  for(let i=-2;i<=2;i++){
   box(vessel,metal,s*1.86,3.746,i*2.46,.036,.211,.036);
   box(vessel,ivory,s*2.343,3.73,i*2.46,1.27,.156,.054);
  }
 }
 for(let k=-5;k<=5;k++)box(vessel,deckMat,0,3.861,k*1.07,1.904,.014,.019);
 for(let k=-2;k<=2;k++){
  box(vessel,metal,0,3.84,k*2.23,1.01,.031,.336);
  box(vessel,light,0,3.815,k*2.23,.927,.033,.267);
 }
 box(vessel,bridgeGlass,0,3.04,6.69,5.85,1.25,.13);
 box(vessel,ivory,0,4.66,4.9,4.52,1.03,3.12);
 box(vessel,bridgeGlass,0,4.76,6.47,4.24,.65,.1);
 box(vessel,ivory,0,5.2,4.99,4.68,.16,3.33);
 tube(vessel,metal,[0,5.28,4.63],[0,6.68,4.42],.045);
 tube(vessel,metal,[-.68,6.28,4.46],[.68,6.28,4.46],.036);
 box(vessel,ivory,0,6.38,4.46,1.22,.14,.22);
 const seats=[],banquette=m(0x245b57,.81),headrest=m(0xe0b675,.69);
 function seatsOn(y,deckIndex,zs,columns){for(const z of zs)for(const x of columns){
  const id=seats.length;
  const piece=(...parts)=>{const mesh=box(vessel,...parts);mesh.userData.seatId=id;return mesh};
  seats.push({x,deckIndex,y:y+.48,z,pickY:y+.9,pickZ:z-.34});
  piece(metal,x,y+.2,z,.09,.4,.34);
  piece(deckIndex?banquette:seat,x,y+.46,z,.8,.16,.8);
  const back=piece(deckIndex?banquette:seat,x,y+.88,z-.34,.8,.83,.13);back.rotation.x=.07;
  piece(deckIndex?headrest:cushion,x,y+1.12,z-.26,.67,.24,.045);
  for(const s of [-1,1]){
   piece(rubber,x+s*.42,y+.66,z,.05,.055,.64);
   if(!deckIndex)piece(metal,x+s*.41,y+.55,z+.16,.028,.18,.048);
  }
  if(!deckIndex){
   piece(stripe,x,y+1.108,z-.440,.662,.034,.024);
   piece(metal,x,y+1.258,z-.437,.47,.033,.043);
   for(const s of [-1,1])piece(metal,x+s*.22,y+1.224,z-.425,.03,.076,.044);
   piece(navy,x,y+.025,z,.522,.024,.391);
  }
 }}
 seatsOn(y,0,[-4,-2,0,2,4],[-2.36,-1.42,1.42,2.36]);
 const upperY=4.19;
 seatsOn(upperY,1,[-4.35,-2.3,-.25,1.8],[-1.76,1.76]);
 const ramp=new T.Group();vessel.add(ramp);
 box(ramp,deckMat,0,y-.06,-11.95,1.86,.12,3.84);
 for(let i=0;i<15;i++)box(ramp,metal,0,y+.004,-10.22-i*.25,1.72,.008,.025);
 for(const s of [-1,1]){
  tube(ramp,metal,[s*.94,y+.81,-13.86],[s*.94,y+.81,-10],.03);
  for(const z of [-13.82,-11.95,-10.05])tube(ramp,metal,[s*.94,y,z],[s*.94,y+.81,z],.028);
 }
 // Visitor reference: https://s3.xchuxing.com/xchuxing/article/2025/02/18/3bb8b202502182135093323.jpg
 // A second passenger saloon sits above the open lower promenade. The narrow
 // staircase connects the two public levels. The forward bridge is crew only.
 box(vessel,ivory,-.382,4.018,-7.68,5.84,.201,2.346);
 box(vessel,stripe,-.382,4.131,-7.68,5.874,.117,2.346);
 box(vessel,carpet,0,4.144,-1.52,5.78,.09,9.12);
 box(vessel,ivory,0,5.237,3.04,5.78,2.09,.15);
 for(const side of [-1,1]){
  box(vessel,ivory,side*2.893,4.514,-1.52,.10,.65,9.115);
  box(vessel,ivory,side*2.893,6.063,-1.52,.10,.40,9.115);
  box(vessel,light,side*1.3,6.191,-1.46,.12,.041,8.62);
  for(let j=0;j<7;j++)box(vessel,ivory,side*2.893,5.411,-6.04+j*1.437,.093,1.34,.12);
  box(vessel,ivory,side*1.95,5.257,-6.057,2.02,2.15,.14);
 }
 box(vessel,deckMat,2.93,4.145,-6.55,1.077,.09,.764);
 box(vessel,deckMat,0,4.153,-7.1,5.34,.09,2.112);
 for(const zz of [-8.16,-6.956])box(vessel,ivory,2.631,4.74,zz,.045,1.05,.065);
 tube(vessel,ivory,[2.631,5.25,-8.16],[2.631,5.25,-6.967],.044);
 for(const h of [4.57,5.14])tube(vessel,ivory,[-3.12,h,-8.71],[-3.12,h,-6.08],.034);
 label(vessel,'二层 · 海景餐厅',0,6.05,-6.152,1.88,.245,Math.PI,'#ffe1ab','#124441');
 label(vessel,"二楼餐厅  →",1.69,2.28,-9.97,1.12,.22,Math.PI,"#f8f4dc","#20526b");
 box(vessel,ivory,0,6.315,-1.662,6.48,.191,12.521);
 box(vessel,stripe,0,6.426,-1.663,6.531,.086,12.59);
 for(const side of [-1,1]){
  for(let n=0;n<6;n++){
    const z=-5.359+n*1.437;
    box(vessel,glass,side*2.901,5.48,z,.046,1.27,1.30);
    windows.push({x:side*2.901,lo:z-.62,hi:z+.62,deckIndex:1});
    box(vessel,metal,side*2.945,4.858,z,.035,.056,1.438);
  }
  for(let n=0;n<4;n++)box(vessel,ivory,(side===1?2.424:-3.078),2.712,-8.43+n*.668,.076,2.559,.073);
  for(const z of [-7.86,-6.128]){
    box(vessel,ivory,(side===1?2.426:-3.121),5.241,z,.081,2.117,.074);
  }
  if(side===1)for(let i=0;i<4;i++){
    box(vessel,ivory,-.343,4.416+i*.166,-8.713,5.61,.042,.036);
  }
  for(const x of [1.351,2.379])box(vessel,bridgeGlass,side*x,5.322,-6.105,.917,1.057,.076);
  box(vessel,stripe,side*1.977,2.028,-6.332,2.214,.227,.06);
  box(vessel,navy,side*1.964,3.061,-6.338,1.779,.887,.041);
  box(vessel,bridgeGlass,side*1.964,3.061,-6.373,1.691,.769,.051);
  box(vessel,navy,side*1.964,3.061,-6.41,.048,.776,.022);
  for(let i=0;i<3;i++)box(vessel,ivory,side*(.716+.863*i),4.714,-8.707,.043,.863,.042);
  const lifering=(x,y,z)=>{
    const ring=new T.Mesh(new T.TorusGeometry(.327,.073,10,34),orange);
    ring.position.set(x,y,z);vessel.add(ring);
    for(let n=0;n<4;n++){
      const p=new T.Mesh(new T.TorusGeometry(.327,.075,10,7,.305),ivory);
      p.rotation.z=.603+n*Math.PI*.5;p.position.set(x,y,z);vessel.add(p);
    }
  };
  lifering(side*2.028,4.707,-8.802);
  lifering(side*2.255,2.376,-6.462);
  for(let i=0;i<6;i++){
    const crate=box(vessel,ivory,side*2.465,6.656,-6.433+i*1.566,.93,.348,1.337);
    for(const d of [-.392,.392])box(vessel,metal,side*2.465,6.661,crate.position.z+d,.944,.358,.045);
  }
 }
 box(vessel,ivory,3.049,4.08,-6.489,.931,.153,.497);
 for(let i=0;i<13;i++){
  box(vessel,deckMat,3.055,1.420+i*.227,-9.949+i*.26,.846,.083,.26);
 }
 for(const x of [2.621,3.47]){
  tube(vessel,ivory,[x,2.438,-9.856],[x,5.056,-6.703],.038);
  tube(vessel,ivory,[x,1.456,-9.856],[x,4.08,-6.703],.055);
  for(let i=0;i<4;i++)tube(vessel,ivory,[x,1.451+i*.871,-9.856+i*1.049],[x,2.444+i*.871,-9.856+i*1.049],.032);
 }
 box(vessel,ivory,0,3.702,-6.294,1.723,.423,.191);
 label(vessel,'忠 湄 轮 渡',0,3.706,-6.395,1.611,.391,Math.PI,'#235782','#f5f6f0');
 label(vessel,step?.from==='mazuPier'?'湄洲岛  →  文甲':'文甲  →  湄洲岛',0,3.183,6.416,2.544,.482,Math.PI,'#fff4c2','#152f45');
 for(const side of [-1,1]){
  box(vessel,navy,side*1.986,2.785,6.481,1.018,1.136,.056);
  box(vessel,bridgeGlass,side*1.986,2.782,6.44,.904,1.026,.047);
  box(vessel,metal,side*.797,1.381,0,.054,.009,11.672);
  for(const z of [-4,-2,0,2,4]){
   for(const x of [1.42,2.36]){
    box(vessel,cushion,side*x,2.379,z-.398,.662,.419,.067);
    box(vessel,ivory,side*x,2.649,z-.276,.526,.128,.166);
    box(vessel,navy,side*x,2.138,z-.417,.551,.203,.052);
    box(vessel,metal,side*x,2.24,z-.423,.568,.03,.048);
   }
  }
 }
 if(cabinLights)for(const [y,z,power] of [[3.6,-.5,5.3],[5.95,-1.2,4.25]]){
  const spill=new T.PointLight(0xffe2bf,power,4.75,2);
  spill.position.set(0,y,z);spill.name='客舱顶灯';vessel.add(spill);
 }
 const cafe=installCafe(vessel,upperY,seats,cabinLights);
 batchBoxes(vessel);batchBoxes(ramp);
 const pixels=new Uint8Array(32*32*4);
 for(let j=0;j<32;j++)for(let i=0;i<32;i++){
  const x=(i-15.5)/15.5,z=(j-15.5)/15.5,k=(j*32+i)*4;
  const speckle=.65+.35*Math.sin(i*12.13+j*9.52);
  pixels.set([255,255,255,Math.round(255*Math.max(0,1-x*x-z*z)**1.65*speckle)],k);
 }
 const foamTex=new T.DataTexture(pixels,32,32);foamTex.minFilter=T.LinearFilter;foamTex.magFilter=T.LinearFilter;foamTex.needsUpdate=true;
 const net=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({color:0xd9f8f8,map:foamTex,transparent:true,opacity:.52,depthWrite:false,side:T.DoubleSide}),112);net.frustumCulled=false;wake.add(net);
 const o=new T.Object3D();
 function update(t,moving=false,speed=1){
  const v=moving?T.MathUtils.clamp(speed,0,1):0;
  vessel.position.y=moving?Math.sin(t*.88)*.09*v:0;
  vessel.rotation.z=Math.sin(t*.75+.8)*.022*v;
  vessel.rotation.x=Math.sin(t*1.05)*.013*v;
  wake.visible=v>.015;
  if(!wake.visible)return;
  for(let i=0;i<net.count;i++){
   const age=((i*.61803399+t*(.38+v*.22))%1),s=i%2?1:-1;
   const spread=2.15+(i%3===0?2.2:7.6)*age;
   o.position.set(s*spread+Math.sin(i*66.8+t)*(.14+age*.6),.06+Math.cos(i*5+t*2)*.018,-10.65-age*26);
   o.rotation.set(-Math.PI/2,0,s*.27+Math.sin(i*11)*.22);
   const fade=Math.sin(Math.PI*age)**.58*Math.min(1,v*2);
   o.scale.set((.35+i%9*.075+age*.63)*fade,(.75+i%5*.18)*fade,1);o.updateMatrix();net.setMatrixAt(i,o.matrix);
  }
  net.instanceMatrix.needsUpdate=true;
 }
 let open=true;
 const stairX=3.055,stairBottom=-10.079,stairTop=-6.69,lowerCross=-9.94,upperCross=-6.42;
 function surface(x,z,previous=y){
  const stair=Math.abs(x-stairX)<.385&&z>=stairBottom&&z<=upperCross;
  const slope=y+(upperY-y)*T.MathUtils.clamp((z-stairBottom)/(stairTop-stairBottom),0,1);
  if(stair&&Math.abs(previous-slope)<.42)return slope;
  if(previous>upperY-.35){
   if(z>=-8.45&&z<=2.82&&((z<=-6.06&&x> -3.17&&x<2.54)||
      (z>=-6.21&&z< -5.1&&Math.abs(x)<.89)||(z>=-5.1&&z<=2.82&&Math.abs(x)<1.08)||
      (z>=-6.67&&z<=-6.15&&x>=2.54&&x<3.42)))return upperY;
   return null;
  }
  if(previous>y+.24)return null;
  if(z<-10)return open&&z>=-13.8&&Math.abs(x)<.78?y:null;
  if(z<=-6.67)return x> -2.82 && x<(z< -9.55?2.87:2.19)?y:null;
  if(z<-6.08)return Math.abs(x)<.96?y:null;
  if(z<=5.5&&Math.abs(x)<2.99&&(z<=-4.48||z>=4.48||Math.abs(x)<=.87))return y;
  return null;
 }
 // Keep the automatic walk on exactly the same flight of steps as manual walking.
 function deckPath(x,z,h,dest){
  const goUp=dest!=='down',path=[];
  // At the very bottom of the stair the height still equals the lower deck.
  // Go up the stair axis before turning, even if the player stopped there.
  const onStairs=Math.abs(x-stairX)<.385&&z<=upperCross&&z>=stairBottom;
  const upstairs=h>=upperY-.35;
  if(onStairs)path.push([stairX,z]);
  if(goUp){
   if(onStairs)path.push([stairX,upperCross]);
   else if(!upstairs){
    if(z<-10)path.push([0,lowerCross]);
    else if(x>2.16&&z< -6.67)path.push([x,lowerCross]);
    else path.push([0,z],[0,lowerCross]);
    path.push([stairX,lowerCross],[stairX,upperCross]);
   }else path.push([0,z]);
   path.push([0,upperCross]);
   if(dest==='stern')path.push([-1.26,upperCross],[-1.26,-7.97]);
   else path.push([0,-3.17]);
  }else{
   if(upstairs&&!onStairs)path.push([0,z],[0,upperCross],[stairX,upperCross]);
   if(upstairs||onStairs)path.push([stairX,lowerCross],[0,lowerCross]);
   else if(x>2.16&&z< -6.67)path.push([x,lowerCross],[0,lowerCross]);
   else path.push([0,z]);
   path.push([0,saloonZ]);
  }
  return path;
 }
 function exitPath(x,z,h){
  const path=[];
  if(h>y+.12&&x>2.64&&z<upperCross){
    path.push([stairX,z,0]);
  }else if(h>y+.12){
    path.push([0,z,0],[0,upperCross,0],[stairX,upperCross,0]);
  }
  if(h>y+.12)path.push([stairX,lowerCross,0],[0,lowerCross,0]);
  else if(x>2.16&&z< -6.67)path.push([x,lowerCross,0],[0,lowerCross,0]);
  else if(z>=-10)path.push([0,z,0]);
  path.push([0,-13.736,0]);return path;
 }
 return {root,vessel,deck,upperY,seats,windows,cafe,deckPath,entry:new T.Vector3(0,y,-10),boarding:new T.Vector3(0,y,-13.76),update,
  surface,exitPath,canWalk(x,z,h){return surface(x,z,h)!==null},setGangway(next,fraction=next?1:0){
    open=!!next;ramp.visible=fraction>.01;
    const hinged=1.04*(1-fraction);
    ramp.rotation.x=hinged;
    ramp.position.y=y*(1-Math.cos(hinged))-10*Math.sin(hinged);
    ramp.position.z=-10+10*Math.cos(hinged)-y*Math.sin(hinged);
  }};
}
