// Miniature interpretive exhibits in the two existing side halls. The ink
// diagrams are drawn locally, without photographs or external font requests.
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const paper='#ead9b9',ink='#234f4b',seal='#a4492e',cloth='#193e4c';
const serif='"Kaiti SC","KaiTi","STKaiti","Songti SC","SimSun",serif';
const poses=['开场','静立','收场'];
function group(T,parent,x,y,z){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g;
}
function solid(T,color,metalness=0){
 return new T.MeshStandardMaterial({color,metalness,roughness:.8-.43*metalness});
}
function mesh(T,parent,geometry,mat,x,y,z){
 const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);parent.add(m);return m;
}
function box(T,p,m,x,y,z,w,h,d,r=0){
 return mesh(T,p,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z);
}
function paint(T,w,h,background,draw){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const c=canvas.getContext('2d');
 c.fillStyle=background;c.fillRect(0,0,w,h);
 // Subtle paper flecks and warp threads are stable on returning to the hall.
 let seed=715;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<w*h*.029;i++){
  c.fillStyle=i%2?'rgba(255,240,207,.095)':'rgba(63,32,18,.061)';
  c.fillRect(rnd()*w,rnd()*h,1+rnd()*9,1+rnd()*1.8);
 }
 const text=(s,x,y,size,color=ink)=>{
  c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px '+serif;
  c.fillStyle=color;c.fillText(s,x,y);
 };
 draw(c,text,w,h);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 return new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0x88745b,emissiveIntensity:.55,roughness:.86});
}
function print(T,g,mat,x,y,z,w,h,face='front'){
 const p=mesh(T,g,new T.PlaneGeometry(w,h),mat,x,y,z);
 if(face==='top')p.rotation.x=-Math.PI*.5;
 if(face==='back'){p.rotation.x=Math.PI*.5;p.rotation.z=Math.PI;}
 return p;
}
function border(c,w,h,p,t,col){
 c.strokeStyle=col;c.lineWidth=t;c.strokeRect(p,p,w-2*p,h-2*p);
}
function rosette(c,x,y,r,color,n=8){
 c.save();c.translate(x,y);c.fillStyle=color;
 for(let j=0;j<n;j++){
  c.rotate(2*Math.PI/n);
  c.beginPath();c.moveTo(0,-.18*r);c.bezierCurveTo(-.26*r,-.46*r,-.21*r,-.75*r,0,-r);
  c.bezierCurveTo(.24*r,-.79*r,.27*r,-.42*r,0,-.18*r);c.fill();
 }
 c.beginPath();c.arc(0,0,.145*r,0,Math.PI*2);c.fill();c.restore();
}
function stoneMark(c,j,x,y,r,col){
 c.save();c.translate(x,y);c.strokeStyle=col;c.lineCap='round';c.lineWidth=r*.078;
 if(j===2)rosette(c,0,0,r,col);
 else for(let i=-2;i<3;i++){
  const b=i*r*.34;
  c.beginPath();c.moveTo(-r*.8,b+(j?0:r*.26));
  c.lineTo(-r*.19,b+(j?0:Math.sin(i*1.2)*r*.15));
  c.lineTo(r*.8,b-(j?0:r*.3));c.stroke();
 }
 c.restore();
}
export function samples(T,g){
 const wood=solid(T,0x65351f),trim=solid(T,0x955c3d),dark=solid(T,0x35231b);
 const brass=solid(T,0xc99955,.42),base=solid(T,0x765740);
 const stone=[solid(T,0x998b78),solid(T,0xc3b498),solid(T,0xb8a48b)];
 const back=group(T,g,0,.029,-.425);
 box(T,g,wood,0,.025,.02,1.53,.05,1.054,.019);
 box(T,g,dark,0,.052,.025,1.413,.009,.952);
 // Hollow drawer box. Its interior clears the highest stone chip by 27 mm.
 box(T,g,wood,0,.168,-.468,1.457,.246,.068,.012);
 for(const sign of [-1,1]){
  box(T,g,trim,sign*.686,.17,-.227,.088,.24,.463,.01);
  box(T,g,brass,sign*.631,.059,.246,.017,.007,.535);
 }
 box(T,g,trim,0,.304,-.238,1.507,.046,.564,.017);
 box(T,g,brass,0,.286,.039,1.413,.009,.01);
 // Instructions remain legible with the drawer shut or open.
 box(T,back,wood,0,.438,0,1.363,.351,.063,.019);
 const board=paint(T,1024,256,cloth,(c,text,w,h)=>{
  border(c,w,h,10,3,'#d7ae70');border(c,w,h,18,1,'#d7ae70');
  for(const [i,label] of ['粗痕','修平','留纹'].entries()){
   const x=214+i*298;
   stoneMark(c,i,x,84,47,'#ebcb8a');
   text(label,x,174,60,paper);
   if(i<2){c.fillStyle='#c6a971';c.fillRect(x+148,62,2,126);}
  }
 });
 print(T,back,board,0,.438,.033,1.289,.317);
 const drawer=group(T,g,0,.081,-.203);
 box(T,drawer,wood,0,.005,0,1.236,.046,.42,.006);
 box(T,drawer,dark,0,.03,0,1.203,.004,.391);
 box(T,drawer,trim,0,.091,.224,1.253,.207,.052,.009);
 box(T,drawer,wood,0,.092,.254,1.141,.148,.012,.005);
 for(const sign of [-1,1]){
  box(T,drawer,brass,sign*.11,.102,.277,.046,.089,.054,.01);
  box(T,drawer,brass,sign*.532,.092,.265,.018,.107,.008);
 }
 box(T,drawer,brass,0,.102,.303,.258,.029,.024,.01);
 for(let j=0;j<3;j++){
  const x=(j-1)*.387;
  box(T,drawer,stone[j],x,.085,-.006,.34,.103,.326,.021);
  const chip=paint(T,256,256,['#988d7b','#c7bca9','#b6a48f'][j],(c)=>{
   for(let i=0;i<4200;i++){
    const r=(Math.sin(i*12.31)+1)*64,t=(Math.sin(i*17.1)+1)*64;
    c.fillStyle=i%4?'#63584035':'#fffce04f';c.fillRect((r*51.3)%256,(t*77.22)%256,1+i%4,1+i%3);
   }
   if(j===2)border(c,256,256,9,5,'#766453');
   stoneMark(c,j,130,130,97,'#eee1c1');stoneMark(c,j,127,127,97,'#615649');
  });
  print(T,drawer,chip,x,.137,-.006,.313,.304,'top');
 }
 const caption=paint(T,512,144,cloth,(c,text,w,h)=>{
  border(c,w,h,7,4,'#caa06a');text('石 作 三 样',256,76,72,paper);
 });
 print(T,g,caption,0,.059,.341,.628,.176,'top');
 return f=>{drawer.position.z=-.203+.465*Math.min(1,f);};
}
// A sequence of three human silhouettes, taken from the original static
// exhibition concept. The sketches are deliberately non-instructional.
function posture(c,i,x,y,u,pigment){
 c.save();c.translate(x,y);c.scale(u,u);c.fillStyle=c.strokeStyle=pigment;
 c.lineCap='round';c.lineJoin='round';
 const dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();};
 const stroke=(w,...pts)=>{c.lineWidth=w;c.beginPath();for(const [x,y] of pts)c.lineTo(x,y);c.stroke();};
 dot(0,-67,13);stroke(12,[0,-60],[0,-43]);
 for(const s of [-1,1]){
  const elbow=[s*[34,48,24][i],[-22,-29,-17][i]],hand=[s*[12,54,19][i],[-13,-2,10][i]];
  stroke(14,[s*13,-45],elbow);stroke(10,elbow,hand);dot(hand[0],hand[1],6);
  stroke(18,[s*9,6],[s*19,35],[s*23,66]);stroke(9,[s*24,70],[s*33,70]);
 }
 c.beginPath();for(const [x,y] of [[-21,-48],[0,-53],[21,-48],[15,-14],[22,12],[-22,12],[-15,-14]])c.lineTo(x,y);
 c.fill();c.strokeStyle='#dfc18a';stroke(3,[-14,-45],[8,-23],[11,-12]);stroke(4,[-16,-9],[16,-9]);
 c.restore();
}
export function booklet(T,g){
 const wood=solid(T,0x613721),darkWood=solid(T,0x3e251c),leaf=solid(T,0xd7bc8e),gilt=solid(T,0xc99d56,.37);
 const clothEdge=solid(T,0x183c42),thread=solid(T,0xdeba79);
 box(T,g,wood,0,.049,.024,1.662,.097,.991,.022);
 box(T,g,darkWood,0,.104,.026,1.582,.018,.916,.012);
 // A low display rail and three ink studies behind the pages.
 box(T,g,wood,0,.155,-.375,1.536,.111,.117,.01);
 const panels=[];
 for(let i=0;i<3;i++){
  const board=group(T,g,(i-1)*.475,.188,-.374);
  board.rotation.x=-.105;
  box(T,board,wood,0,.24,-.011,.451,.502,.057,.009);
  const frame=box(T,board,gilt,0,.241,.018,.418,.469,.008);
  const art=paint(T,352,412,paper,(c,text,w,h)=>{
   border(c,w,h,13,2,'#bb9861');
   c.fillStyle='#dcbe86';c.beginPath();c.arc(176,161,97,0,Math.PI*2);c.fill();
   posture(c,i,176,174,1.37,ink);
   text(poses[i],176,340,59,ink);
   c.fillStyle=seal;c.fillRect(268,330,23,23);
  });
  print(T,board,art,0,.242,.024,.388,.445);
  panels.push({board,frame});
 }
 const bed=group(T,g,0,.123,.119);
 box(T,bed,clothEdge,0,.002,0,1.411,.022,.645,.009);
 const preface=paint(T,512,448,paper,(c,text,w,h)=>{
  border(c,w,h,18,3,'#b69960');border(c,w,h,26,1,'#b69960');
  rosette(c,256,116,52,seal);
  text('南 少 林',256,224,68,ink);text('静 姿 图 册',256,310,54,ink);
 });
 print(T,bed,preface,-.35,.014,0,.668,.608,'top');
 const end=paint(T,512,448,cloth,(c,text,w,h)=>{
  border(c,w,h,17,3,'#c9a56a');text('第 三 页',256,126,41,'#deb070');text('收场',256,261,103,paper);
 });
 print(T,bed,end,.35,.014,0,.668,.608,'top');
 const leaves=[];
 for(let i=0;i<3;i++){
  const flip=group(T,bed,0,.03,0);
  box(T,flip,leaf,.349,0,0,.677,.009,.601,.003);
  const face=paint(T,512,448,i===0?cloth:paper,(c,text,w,h)=>{
   border(c,w,h,16,4,'#b79461');
   if(i===0){
    c.fillStyle='#f3dab0';c.fillRect(327,42,114,344);
    Array.from('静姿图册').forEach((t,j)=>text(t,384,93+j*79,71,ink));
    rosette(c,177,221,91,'#bd965d');return;
   }
   text('第 '+['一','二'][i-1]+' 页',256,126,41,seal);
   text(poses[i-1],256,261,103,ink);
  });
  const reverse=paint(T,512,448,paper,(c,text,w,h)=>{
    border(c,w,h,18,2,'#bb9862');posture(c,i,221,230,2.04,ink);
    text(poses[i][0],400,164,62,seal);text(poses[i][1],400,240,62,seal);
  });
  print(T,flip,face,.349,.005,0,.674,.597,'top');
  print(T,flip,reverse,.349,-.005,0,.674,.597,'back');
  leaves.push(flip);
 }
 for(const z of [-.261,-.105,.105,.261]){
  const stitch=mesh(T,bed,new T.TorusGeometry(.04,.004,5,18),thread,0,.025,z);
  stitch.scale.y=.85;
 }
 return(f,s)=>{
  const index=Math.max(0,s-1);
  leaves.forEach((page,i)=>{
   const a=Math.max(0,Math.min(1,f-i));
   const turn=a*a*(3-2*a);
   // Positive Z sweeps the right leaf above the table. Reverse the stack
   // order when it settles on the left and keep the two print faces apart.
   page.rotation.z=Math.PI*turn;
   page.position.y=.023+.013*((2-i)*(1-turn)+i*turn)+.013*Math.sin(turn*Math.PI);
   panels[i].frame.material=s&&i===index?gilt:wood;
   panels[i].board.position.y=.188+(s&&i===index?.039:0);
  });
 };
}
