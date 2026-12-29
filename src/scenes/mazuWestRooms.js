// First-floor architecture exhibits for the digital walk. The four named
// exteriors and the climb are retained. The teaching models and room
// layouts describe the graphics here, without implying on-site access.
const PI=Math.PI, tau=2*PI;
const red=0x9b3e32,ink=0x2a5149,bead=0xcfa25b,walnut=0x713a2c,
      dark=0x4e3026,cream=0xe2ceb0,floorStone=0xc1b59d;

export const westHalls=[
 {name:'天后宫',x:-47.9,z:-20,y:5.6,rot:PI/2,width:9.39,h:4.528,levels:1,
  outside:[-44,-20],inside:[-48,-20],topic:'单檐',hint:'三间并列，檐线相连',
  text:'这里是以天后宫外檐为题的数字展厅。面前的木样用四根前柱排出三间，试着从柱子之间的空隙数过去。沿着屋面向下看，瓦片在檐口收为一线。回到门外，站在廊柱间看对面太子殿，再比较两座屋顶下方的阴影。'},
 {name:'太子殿',x:-28.36,z:-20,y:5.6,rot:-PI/2,width:8.62,h:4.287,levels:2,
  outside:[-32,-20],inside:[-28,-20],topic:'双檐',hint:'上檐收进，下檐外挑',
  text:'这间数字展厅把太子殿的双檐缩成桌上的木样。从侧面看，上层屋面收得窄，下层屋面伸得远，两道檐影之间露出短柱。回到外廊，可以操作双檐模型把它们逐层分开。再走到平台另一边，对照天后宫的一道长檐。'}
];
export const westTowers=[
 {name:'朝天阁',x:-46.38,z:-36.86,y:8.8,rot:PI/4,n:8,r:2.97,door:1,
  outside:[-44.13,-34.61],inside:[-46.38,-36.86],topic:'八角',hint:'八根角柱围成一圈',
  text:'朝天阁首层的数字展厅用一座小木架展示八角平面。从靠近门口的两根角柱开始，沿着铜色边框绕行一周，就能数出八条边。抬头看屋内的梁在墙角处怎样转向。出门后走到两阁之间，从斜侧看檐角在天空里排成的折线。'},
 {name:'升天楼',x:-29.62,z:-36.86,y:8.8,rot:-PI/3,n:6,r:2.784,door:5,
  outside:[-32.11,-35.42],inside:[-29.62,-36.86],topic:'六角',hint:'六条斜梁收向中心',
  text:'升天楼的首层设为六角数字展厅。沿着展台上的浅色屋架从檐边向上看，六条斜梁从六个角收向中心。和朝天阁的八角模型相比，这里的相邻两柱隔得更开。走出展厅，沿着台地向西轴石阶望去，两种轮廓可以放在一起比较。'}
];
const rooms=[...westHalls,...westTowers];
const describe=p=>({id:'west-'+p.name,title:p.name+' · '+p.topic+'数字展厅'});
export const westDoors=()=>rooms.map(p=>({...describe(p),outside:[...p.outside],inside:[...p.inside]}));
const threshold=p=>p.n?p.r*.705*Math.cos(PI/p.n):p.width*.605*.21;
const hallFloor=.036,towerFloor=.062;
export const westZones=rooms.map(p=>{
 const d=threshold(p)-.15;
 // Stay inside the diagonal portal. A full axis-aligned bounding box
 // announces the exhibition before the player has passed its jambs.
 const side=p.n?(p.n===8?d*Math.SQRT1_2:d*.87):p.width*.5-.16;
 const rear=p.n?side:p.width*.605*.5-.16,entry=p.n?side:d;
 const ext=[p.x-(p.rot>0?rear:entry),p.x+(p.rot>0?entry:rear),p.z-side,p.z+side];
 return {...describe(p),text:p.text,bounds:[...ext,p.y-.02,p.y+.16]};
});

// Mirror the existing 2*n-sided tower platform. The additional hall
// paving and the polygon inlay are centimetres above the courtyard.
export function westFloor(x,z,y){
 if(z< -40||z> -14)return y;
 for(const p of rooms){
   const a=x-p.x,b=z-p.z;
   if(p.n){
     if(Math.abs(b)>p.r+.02||Math.abs(a)>p.r+.02)continue;
     const angle=Math.atan2(a,b),radius=Math.hypot(a,b);
     const apothem=n=>radius*Math.cos(angle-Math.round(angle/tau*n)*tau/n);
     if(apothem(p.n)<=threshold(p))return p.y+towerFloor;
     const side=PI/p.n;
     if(radius*Math.cos(angle-(Math.floor(angle/side)+.5)*side)<=(p.r+.015)*Math.cos(.5*side))return p.y+.054;
   }else if(Math.abs(b)<=p.width*.5){
     const t=p.rot>0?a:-a;
     if(t>=-p.width*.605*.5&&t<=threshold(p)+.14)return p.y+hallFloor;
   }
 }
 return y;
}

// Eight painted labels share one atlas and one draw call. Register panels
// while emitting the timber backing so each label faces the central aisle.
function signs(k,T,low){
 const faces=[];
 function plaque(p,x,y,z,w,h,inside){
   k.box(x,y,z,w+.058,h+.058,.068,bead);
   k.box(x,y,z+.032,w+.022,h+.022,.044,ink);
   faces.push({p,x,y,z:z+.057,w,h,inside});
 }
 function finish(){
   if(typeof document==='undefined'||!faces.length)return;
   const canvas=document.createElement('canvas'),s=low?256:512;
   canvas.width=2*s;canvas.height=2*s;
   const g=canvas.getContext('2d');if(!g)return;
   const coords=[],uv=[];
   for(const [i,{p,x,y,z,w,h,inside}] of faces.entries()){
     const left=i%2*s,top=(i>>1)*s/2,bw=512,bh=512*h/w;
     g.save();g.translate(left,top);g.scale(s/512,s/512);
     g.fillStyle=inside?'#173f3e':'#642f25';g.fillRect(0,0,512,256);
     g.lineWidth=3;g.strokeStyle='#bd8c51';g.strokeRect(5,5,bw-10,bh-10);
     // Keep both lines in the field of a 390 × 844 window at the
     // designated viewing point. Decorative end pieces can crop safely.
     const lineWidth=inside?386:bw-36;
     if(inside){
       for(const x of [36,bw-36]){
         g.save();g.translate(x,bh*.5);g.rotate(PI/4);
         g.strokeRect(-11,-11,22,22);g.fillStyle='#d7b36c';g.fillRect(-5,-5,10,10);
         g.restore();
       }
     }
     g.textAlign='center';g.textBaseline='middle';
     g.fillStyle='#ffe8b2';g.font='bold '+Math.floor(Math.min(72,bh*(inside?.41:.62)))+'px "KaiTi","Noto Serif CJK SC",serif';
     g.fillText(inside?p.name+' · '+p.topic:p.topic+'数字展厅',bw/2,bh*(inside?.35:.53),lineWidth);
     if(inside){
       g.font=Math.floor(Math.min(43,bh*.235))+'px "Microsoft YaHei",sans-serif';
       g.fillStyle='#eadfc6';g.fillText(p.hint,bw/2,.75*bh,lineWidth);
     }
     g.restore();
     for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
       const a=x+(u-.5)*w;
       coords.push(p.x+a*Math.cos(p.rot)+z*Math.sin(p.rot),p.y+y+(v-.5)*h,p.z+z*Math.cos(p.rot)-a*Math.sin(p.rot));
       uv.push((left+(2+508*u)*s/512)/canvas.width,1-(top+(2+(bh-4)*(1-v))*s/512)/canvas.height);
     }
   }
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=low?1:4;
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({map,toneMapped:false}));
   mesh.name='西轴数字展厅 · 四门额与四展签';k.group.add(mesh);
 }
 return {plaque,finish};
}

export function buildWestRooms(k,T,low){
 const {local,box,block,panel,finishQuad,tri,quad,rod,lantern,paving,detailShadow}=k;
 const {plaque,finish}=signs(k,T,low);
 const beam=(a,b,r,c)=>rod(a,b,r,c,low?5:7,r,false);
 // Place the wood grain along a timber's longest axis.
 function timber(x,y,z,w,h,d){
   box(x,y,z,w,h,d,walnut);
   const l=x-w*.5,r=x+w*.5,t=y+h*.5,b=y-h*.5,v=z+d*.5+.002;
   if(w>h)finishQuad('wood',[l,t,v],[l,b,v],[r,b,v],[r,t,v],.21,w*.59,.024,0);
   else panel('wood',x,y,v,w,h,.21,h*.62);
 }
 function jambs(p,width,front,top,clearance,base){
   const tower=!!p.n,post=tower?.119:.18,depth=tower?.24:.35;
   const span=width-2*post;
   for(const side of [-1,1]){
     const x=side*(width-post)/2;
     timber(x,(clearance+base)/2,front,post,clearance-base,depth);
     block(x,front,post+.04,depth+.035,clearance);
     box(x,base+.106,front,post+.052,.212,depth+.032,cream);
     box(x,clearance-.083,front,post+.049,.115,depth+.04,bead);
     // Recessed reveals are visible while walking through the door.
     local(x-side*(post*.5+.002),base,front,-side*PI/2,()=>{
       panel('wood',0,(clearance-base)/2,0,depth,clearance-base,.212,1.47);
       box(depth*.38,(clearance-base)/2,.008,.024,clearance-base,.016,bead);
     });
   }
   timber(0,(top+clearance)/2,front,width,top-clearance,.245);
   if(!tower){
     panel('lattice',0,top-.46,front+.128,span-.09,.698,2.1,1.21);
     panel('cloud',0,top-.93,front+.135,span,.19,3,1);
   }
   plaque(p,0,clearance+(tower?.158:.29),front+.152,tower?span-.033:2.12,tower?.234:.418,false);
 }
 function stand(x,y,z,w,d,h,diagonal=false){
   const apron=.097;
   local(x,y,z,0,()=>{
     detailShadow(0,.003,0,w*.73,d*.83,.42);
     for(const i of [-1,1]){
       const u=i*(w*.5-.11);
       for(const j of [-1,1]){
         const v=j*(d*.5-.093);
         timber(u,h*.5,v,.088,h,.085);
         box(u,.063,v,.106,.126,.10,bead);
       }
       box(u,.21,0,.068,.072,d-.15,walnut);
     }
     box(0,.21,0,w-.186,.061,.066,walnut);
     timber(0,h-apron*.5,0,w-.069,apron,d-.079);
     box(0,h-.011,0,w,.024,d,bead);
     box(0,h+.022,0,w+.027,.044,d+.028,ink);
     // Subdivide diagonal cases so the conservative axis-aligned
     // bounds stop at the table edge, leaving the tower centre clear.
     const segments=diagonal?6:1;
     for(let i=0;i<segments;i++)block(w*((i+.5)/segments-.5),0,w/segments+.021,d+.04,h+.068);
   });
   return y+h+.044;
 }
 function sampleHall(p,z,y,w){
   local(0,y,z,0,()=>{
     for(let j=0;j<p.levels;j++){
       const f=j?.71:1,b=j?.294:0,h=j?.326:.28;
       for(let i=0;i<4;i++)for(const sign of [-1,1]){
         const u=(i/3-.5)*w*.8*f;
         const v=sign*.211*f;
         beam([u,b,v],[u,b+h,v],.027,red);
         if(!j)rod([u,0,v],[u,.044,v],.047,cream,6,.039);
         box(u,b+h-.047,v,.092,.033,.076,bead);
         if(!low)box(u,b+h-.025,v,.116,.018,.085,ink);
       }
       for(let i=0;i<4;i++){
         const u=(i/3-.5)*w*.8*f;
         box(u,b+h-.036,0,.046,.045,.44*f,bead);
       }
       for(const s of [-1,1]){
         box(0,b+h-.014,s*.211*f,w*.885*f,.049,.056,walnut);
         const a=w*.5*f,t=b+h-.013;
         const point=(u,v)=>[a*u,t+.145*v+.065*u**4*(1-v),s*.326*f*(1-v)];
         for(let i=0;i<6;i++){
           const l=i/3-1,r=(i+1)/3-1;
           finishQuad('greyTile',point(l,0),point(r,0),point(r,1),point(l,1),.36,.41,i*.36,0,0xb9cabf);
           beam(point(l,0),point(r,0),.019,bead);
         }
       }
       if(j+1===p.levels)beam([-w*f*.5,b+h+.13,0],[w*f*.5,b+h+.13,0],.027,red);
     }
   });
 }
 function sampleTower(p,z,y){
   const n=p.n,at=(i,h,r=.317)=>[r*Math.sin((i-.5)*tau/n),h,r*Math.cos((i-.5)*tau/n)];
   local(0,y,z,0,()=>{
     for(let i=0;i<n;i++){
       beam(at(i,0),at(i,.302),.022,n===8?red:cream);
       for(const h of [.025,.297])beam(at(i,h),at(i+1,h),.028,h>.2?ink:bead);
       beam(at(i,.298),[0,.518,0],.016,bead);
       if(!low)beam(at(i,.135),at(i+1,.135),.011,walnut);
     }
     rod([0,.484,0],[0,.589,0],.041,bead,8,.012);
   });
 }
 function hall(p){
   const W=p.width,D=W*.605,front=threshold(p),back=-D*.5,mid=(front+back)*.5;
   const bay=W/3,h=p.h,th=.19,depth=front-back;
   function wall(u,z,w,d){
     box(u,h/2,z,w,h,d,red);
     block(u,z,w+.025,d+.035,h);
   }
   wall(0,back+th/2,W,th);
   for(const side of [-1,1]){
     wall(side*(W-th)/2,mid,th,depth-2*th);
     wall(side*bay,front-th/2,bay,th);
     local(side*(W*.5-th),0,mid,-side*PI/2,()=>{
       panel('brick',0,2,.005,depth-.372,3.9,1.47,2.18,0xd8b6a2);
       panel('granite',0,.385,.016,depth-.38,.695,1.61,.41);
       timber(0,.818,.05,depth-.38,.135,.10);
       panel('lattice',0,2,.034,depth-.84,1.91,2.15,1.82);
       for(const i of [-1,0,1])timber(i*(depth-.82)*.5,2,.059,.103,2.02,.126);
       timber(0,3,.064,depth-.74,.129,.125);
     });
     local(side*bay,0,front-th-.011,PI,()=>{
       panel('wood',0,h*.5,0,bay-.03,h-.095,bay*.58,2.31);
       panel('lattice',0,h*.56,.021,bay-.35,h*.33,2.14,1.75);
     });
   }
   jambs(p,bay,front-.067,h,2.764,hallFloor);
   // Dark joints between slabs are backed by a continuous plinth. Existing
   // terrace stones and projected shadows are below its top face.
   box(0,.003,mid+.066,W,.054,depth+.132,0x816f5c);
   const dx=(W-.266)/9,dz=(depth+.029)/5;
   for(let i=0;i<9;i++)for(let j=0;j<5;j++){
     const u=(i-4)*dx,v=back+.112+(j+.5)*dz;
     paving(u,hallFloor,v,dx-.011,dz-.01,[floorStone,0xb9ab94,0xcbc0aa][(i*5+j*7)%3]);
   }
   // Timber-lined rear, stone base, a fitted upper deck, and crossbeams.
   const face=back+th;
   panel('wood',0,h/2,face+.008,W-.37,h-.09,W*.51,2.49,0xffefd9);
   panel('granite',0,.347,face+.024,W-.38,.628,W*.46,.49);
   box(0,h-.092,mid,W-.3,.185,depth-.29,dark);
   for(let i=0;i<7;i++){
     box((i-3)*(W-.38)/7,h-.209,mid,.121,.126,depth-.36,walnut);
   }
   for(const side of [-1,1]){
     const u=side*bay;
     timber(u,h*.496,face+.072,.162,h-.06,.166);
     panel('lattice',u,1.924,face+.163,bay*.624,1.964,2.13,2.25);
     for(const a of [-1,1])timber(u,1.924+a*.987,face+.15,bay*.705,.124,.155);
     const xx=u*.75,y=h-1.27;
     lantern(xx,y,mid,.84);
     beam([xx,y+.48,mid],[xx,h-.218,mid],.019,bead);
     box(side*bay*.5,h-.308,mid,.195,.254,depth-.279,0x843929);
   }
   timber(0,h-.339,mid,W-.38,.168,.209);
   timber(0,.721,face+.089,W-.38,.122,.102);
   panel('cloud',0,h-.619,face+.119,W-.392,.266,8,1);
   const z=back+.904;
   plaque(p,0,2.438,face+.067,p.levels===1?2.012:1.607,.623,true);
   const top=stand(0,hallFloor,z,2.22,.861,.977);
   sampleHall(p,z,top,1.874);
 }
 function tower(p){
   const n=p.n,r=p.r*.705,front=threshold(p),width=2*r*Math.sin(PI/n),roof=2.774;
   const point=(a,y,radius=r)=>[radius*Math.sin(a*tau/n),y,radius*Math.cos(a*tau/n)];
   for(let i=0;i<n;i++){
     const a=point(i-.5,roof),b=point(i+.5,roof);
     tri([0,roof,0],b,a,dark);
     tri([0,roof+.12,0],point(i-.5,roof+.12),point(i+.5,roof+.12),walnut);
     quad(a,b,point(i+.5,roof+.12),point(i-.5,roof+.12),red);
     beam(point(i-.5,roof-.021),[0,roof-.021,0],.055,walnut);
     // Fill the lower polygon with convex kites up to the inner walls.
     finishQuad('paving',[0,towerFloor,0],point(i-1,towerFloor,front),point(i-.5,towerFloor),
       point(i,towerFloor,front),1,1,0,0,i%2?floorStone:0xcbbea2);
     if(!i)continue;
     local(0,0,0,i*tau/n,()=>{
       const v=front-.073;
       box(0,(roof+.054)/2,v,width,roof-.054,.146,n===6?0xa44944:0x813a34);
       // Segmented collision follows the diagonal wall. One large AABB
       // cuts off the corners in both the exhibit and outer gallery.
       const count=Math.abs(Math.sin(2*(p.rot+i*tau/n)))<.001?1:6;
       for(let j=0;j<count;j++)block(width*((j+.5)/count-.5),v,width/count,.217,roof);
       local(0,0,front-.159,PI,()=>{
         panel('wood',0,roof*.5,0,width-.068,roof-.127,1.06,1.61,0xffedde);
         panel('granite',0,.278,.012,width-.09,.426,.86,.29);
         timber(0,.548,.017,width-.09,.102,.083);
         if(i!==n/2){
           panel('lattice',0,1.56,.027,width-.324,1.654,1.12,1.48);
           for(const side of [-1,1])timber(side*(width-.32)/2,1.562,.042,.071,1.745,.086);
           timber(0,2.398,.043,width-.23,.083,.116);
         }
       });
     });
   }
   box(0,.055,front+.18,width-.194,.012,.365,0xb0a897);
   jambs(p,width,front-.034,roof,2.451,towerFloor);
   box(0,2.924,front+.27,width+.09,.082,.125,walnut);
   for(const s of [-1,1]){
     lantern(s*(width*.5-.023),2.687,front+.27,.367);
     box(s*(width*.5-.023),2.91,front+.10,.092,.09,.43,walnut);
   }
   const z=-front+.705;
   plaque(p,0,1.989,-front+.207,n===8?1.275:1.174,.438,true);
   const top=stand(0,towerFloor,z,1.074,.771,.846,true);
   sampleTower(p,z,top);
   for(const s of [-1,1]){
     const x=s*(width*.5-.19);
     lantern(x,2.485,-front+.35,.438);
     k.fixtures[k.fixtures.length-1].indoor=true;
     beam([x,2.732,-front+.35],[x,roof,-front+.35],.018,bead);
   }
 }
 for(const p of rooms)local(p.x,p.y,p.z,p.rot,()=>p.n?tower(p):hall(p));
 finish();
}
