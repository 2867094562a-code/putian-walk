import {takeScent} from './xinghuaScent.js';
import {createUmbrella} from '../umbrella-rig.js';
import {actor} from './xinghuaStageV21.js';
import {cluster} from './coastMarket.js';
import {kit} from './coastKit.js';

// Distinct authored fit-outs in the twelve street bays. These aren't claimed
// to be measured layouts of particular businesses. One central entrance strip
// and at least one observation spot per room remain unoccupied.
const W=0x744a36,D=0x4e342e,L=0xc49262,IV=0xe7d8b8,OL=0x567769,TE=0x326c67,RED=0xa44939,Y=0xd2a05d,S=0x9a8d7a,TAU=Math.PI*2;
export const interiors=['米粉','刻木','茶寮','莆仙戏','荔枝','书铺','纸伞','古建构件','泥塑','香铺','听戏','玉雕'];
export function rooms(k,T,low){
 const {orb,rod,box,block,quad,tri,panel,plaque,flat,local,group}=k;
 const interactions=[],seats=[],guides=[],movers=[],allRooms=[];
 const scale=low?.71:1;
 const round=(x,y,z,rx,ry,rz,c,n=10)=>orb(x,y,z,rx,ry,rz,c,n,6);
 const sR=(x,Y1,z,Y2,r,c,rr=r,n=12)=>rod([x,Y1,z],[x,Y2,z],r,c,n,rr);
 const title=(v,u,y,z,n=1.2,c='#3a4b40')=>{
   if(z<-2.18){
     // The old back wall is now an open second room. Use suspended,
     // physically attached exhibit signs rather than hovering text.
     box(u,y,z-.025,n+.045,.33,.057,W);
     for(const a of [-1,1])rod([u+a*n*.37,y+.157,z-.025],[u+a*n*.37,3.243,z-.025],.013,D,5);
   }
   plaque(v,u,y,z,n,.30,'#f1dab0',c);
 };
 const range=(n,f)=>{for(let i=0;i<n;i++)f(i)};
 function counter(x,z,w,d,y=.9,c=W){
   box(x,y-.04,z,w,.083,d,c);
   for(const a of [-1,1])for(const b of [-1,1])box(x+a*(w*.5-.07),y*.48,z+b*(d*.5-.056),.096,y*.96,.094,D);
   block(x,z,w,d,y+.065);
 }
 function rail(x,z,w,d,h,kind){
   box(x,.09,z,w,.176,d,W);
   for(const p of [-1,1])box(x+p*(w*.5-.033),h*.5,z,.067,h,d,D);
   for(const y of [.365,h*.455,h*.738,h])box(x,y,z,w,.074,d,kind);
   box(x,h*.5,z-d*.46,w-.042,h,.037,D);
   block(x,z,w+.023,d+.027,h+.026);
 }
 function jar(x,y,z,r,c){
   round(x,y+r*.8,z,r,r*.79,r,c);
   sR(x,y+r*1.41,z,y+r*1.627,r*.62,c,r*.57,10);
   sR(x,y+r*1.61,z,y+r*1.692,r*.697,0xd1a576,r*.704,10);
 }
 function book(x,y,z,w,h,d,c){
   box(x,y,z,w,h,d,c);
   box(x,y-.002,z+d*.52,w*.917,h*.868,.033,IV);
   box(x-w*.45,y,z+d*.58,.017,h*.803,.014,0x927c61);
 }
 function printBook(x,y,z,w=.75){
   for(const s of [-1,1]){
    const a=()=>[x,y-.005,z-.22],b=()=>[x+s*w*.5,y+.055,z-.202];
    quad(a(),b(),[b()[0],b()[1],z+.207],[x,y-.005,z+.225],0xc09a65);
    quad([x,y+.008,z-.213],[b()[0]*.987+x*.013,b()[1]+.014,z-.193],[b()[0]*.987+x*.013,b()[1]+.014,z+.193],[x,y+.008,z+.214],0xf0dfbb);
    for(let i=0;i<5;i++){
      const n=(i+.94)/6,u=x+s*n*w*.48;
      for(let j=0;j<4;j++)box(u,y+.02+.05*n,z-.139+j*.065,.028,.009,.038-(j%3)*.008,0x987758);
    }
   }
 }
 function smallBowl(x,y,z,r,c=IV){
   sR(x,y,z,y+.039,r*.48,c,r*.59,9);
   sR(x,y+.039,z,y+.123,r*.59,c,r,12);
   sR(x,y+.115,z,y+.127,r*.88,0xb09269,r*.91,12);
 }
 function basket(x,y,z,r,c=L){
   sR(x,y,z,y+.262*r,r*.74,c,r,12);
   for(const h of [.043,.157,.239])sR(x,y+h*r,z,y+(h+.032)*r,r*(.75+h),Y,r*(.76+h),12);
   for(let i=0;i<12;i++){
     const a=i/12*TAU;
     rod([x+.723*r*Math.cos(a),y+.02,z+.723*r*Math.sin(a)],[x+r*Math.cos(a),y+.223*r,z+r*Math.sin(a)],r*.02,0xad814d,4);
   }
 }
 function pegboard(x,z,w,h,y,c){
   box(x,y,z,w,h,.078,W);
   panel('wood',x,y,z+.041,w-.032,h-.019,w/2,h,c);
   for(const a of [-1,1]){
     const u=x+a*(w*.5-.087);box(u,(y-h*.5)/2,z,.088,y-h*.5,.13,D);
     box(u,.146,z,.149,.29,.298,W);block(u,z,.149,.298,y+.14);
   }
 }
 function tool(x,y,z,len,c=0xa49788,dir=0){
   const f=d=>[x+Math.sin(dir)*d,y,z+Math.cos(dir)*d];
   rod(f(0),f(.607*len),.039,0x826149,6,.037);
   rod(f(.58*len),f(len),.023,c,5,.008);
 }
 function chair(x,z,lookX,lookZ,c=W,arms=false){
   const yaw=Math.atan2(lookX-x,lookZ-z);
   local(x,0,z,yaw,()=>{
     box(0,.468,0,.487,.07,.45,c);
     for(const a of [-1,1])for(const b of [-1,1])box(a*.191,.22,b*.167,.066,.44,.067,D);
     for(const a of [-1,1]){
       box(a*.201,.716,-.201,.055,.514,.049,c);
       if(arms)box(a*.226,.693,0,.059,.051,.445,c);
     }
     box(0,.956,-.195,.479,.102,.071,c);
     box(0,.722,-.191,.337,.349,.054,c);
     panel('lattice',0,.727,-.16,.325,.31,.42,.49,0xceb294);
     block(0,0,.485,.474,1.04);
   });
 }
 function createObject(seed,world,surf,angle,fn){
   const a=kit(T,low,seed);fn(a);const g=a.finish().group;
   g.position.set(world[0],surf,world[1]);g.rotation.y=angle;group.add(g);return g;
 }
 function fill(caption,{to,yaw,Dp=5,stageRecess=0,opera}){
   const toY=(x,y,z)=>{const a=to(x,z);return [a[0],y,a[1]]};
   const front=Dp/2;let player;
   let stand=[0,1.0],lens=[0,-1.7],hand='';
   const line=(name,at,toPoint,words,activate)=>{
     interactions.push({title:name,position:toY(at[0],1.65,at[1]),target:toY(toPoint[0],1.44,toPoint[1]),radius:words.radius??1.07,hint:words.hint,label:words.label,activate});
   };
   const sit=(id,x,z,lx,lz,px,pz,c=W,a=false)=>{
     chair(x,z,lx,lz,c,a);
     const world=to(x,z),dest=to(lx,lz);
     const ids=['tea-front','tea-side','book-window','opera-left','opera-right','opera-back'];
     const seatId='xinghua-'+ids[seats.length];
     seats.push({id:seatId,title:id,activity:({茶寮:'tea',书铺:'book',听戏:'watch'})[caption],
       model:player?{at:toY(0,1.09,-1.57-stageRecess),fov:a?48:41,portraitFov:62,
        perform(t){this.time=Math.round(t*100);player.pose(t)},end(){player.pose(0);this.time=0}}:undefined,position:toY(x,.505,z),yaw:Math.atan2(world[0]-dest[0],world[1]-dest[1]),entry:to(px,pz),radius:1.55});
   };
   // Frames, floors, frontage and display tags aren't interchangeable
   // furniture: this lookup is used only to add a documentary note.
   const notes={
    米粉:'靠窗晾架与桌面筛箩展出米粉干成形、晾晒和收束三种状态。',
    刻木:'沿长案看未雕木坯、夹具、刻刀与纹样。试刀板边角已磨圆，木纹与刻线可对照看。',
    茶寮:'茶桌留有坐位，后侧是茶柜和备水区。',
    莆仙戏:'戏服与头饰分开陈列，可以近看冠饰和衣袖的轮廓。',
    荔枝:'筐里是有果梗的整果；竹篮里可以挑出一颗剥开。展台一侧留出绕行空间。',
    书铺:'书架沿墙排开，窗边留了阅读座。走近桌案翻开图谱，能看清屋脊、门洞和窗花的线条。',
    纸伞:'比较伞骨、未完全糊好的伞面和成品。近处样件可展开。',
    古建构件:'进后间看一组柱、梁和屋盖。抬起屋盖，再顺着梁头往下看，能看出重量怎样落到立柱上。',
    泥塑:'从泥团、木架坯到捏出衣纹。三种状态按顺序摆，近处案上有塑刀。',
    香铺:'货架里是成品香束，窄柜和藤纸包装用来分装。柜上放着可拿起来看的样签。',
    听戏:'观众面对小戏台，左侧有锣位、右侧有曲本与出入后台的门边。和戏服铺是两种用途。',
    玉雕:'透光台可对照未开料的原石、打磨样和成品。灯只在展柜局部发亮。'
   };
   if(caption==='米粉'){
     // Hanging rice strands span the drying tray behind the sorting counter.
     for(const z of [-1.908,-.89])for(const x of [-2.91,-.966])box(x,1.193,z,.087,2.38,.092,D);
     for(const x of [-2.91,-.966])box(x,2.329,-1.401,.092,.081,1.244,W);
     for(let j=0;j<4;j++){
       const z=-1.944+j*.344;
       rod([-3.001,2.228,z],[-.867,2.228,z],.032,L,6);
       for(let i=0;i<Math.floor(32*scale);i++){
         const x=-2.804+i*1.692/(Math.floor(32*scale)-1),a=.13*Math.sin(i*.68+j*.8);
         const l=.722-.106*Math.sin(i*1.8);
         rod([x,2.227,z],[x+a*.073,2.202-l,z+.129+a*.051],.012,0xf0dda7,4,.008,false);
         rod([x,2.228,z],[x+a*.077,2.174-l,z-.114+a*.051],.010,0xdfc79a,4,.008,false);
       }
     }
     block(-1.938,-1.384,2.056,1.21,2.38);
     counter(1.829,-.751,1.936,1.191,1.014,L);
     for(const [x,z,r] of [[1.87,-.612,.414],[2.219,-1.054,.256]])basket(x,1.016,z,r);
     for(let i=0;i<9;i++){
       const x=1.744+Math.sin(i*2.35)*.253,z=-.579+Math.cos(i*2.35)*.221;
       rod([x-.132,1.092,z+.131],[x+.22,1.122,z-.187],.031,0xe3cd9a,4,.027,false);
     }
     title('米粉 · 晾晒与收束',-.509,2.62,-2.36,1.71);
     flat(-1.87,.019,-1.4,2.486,1.66,0xbd9070);
     stand=[0, .34];lens=[-1.785,-1.493];
   }
   if(caption==='刻木'){
     // A raw long blank, clamp dogs and rows of cuts, rather than a retail table.
     counter(1.991,-.453,2.28,.938,.968,W);
     box(1.866,1.087,-.488,1.765,.267,.452,0xb87b4a);
     for(const t of [-1,1]){
       box(1.995+t*.863,1.151,-.488,.14,.471,.545,0x51483e);
       rod([1.995+t*.863,1.287,-.744],[1.995+t*.863,1.287,-.165],.048,0x877b68,7);
     }
     for(let j=0;j<17;j++){
       const x=1.163+j*.082,z=-.551+.093*Math.sin(j*.633);
       round(x,1.217,z,.047,.014,.134,0x9b5932,6);
       if(j%2===0)tri([x-.01,.021,z+.954],[x+.079,.021,z+1.052],[x+.006,.021,z+1.112],0xc29762);
     }
     pegboard(1.745,-2.357,2.567,.63,1.838,0xc0ad8e);
     for(let i=0;i<9;i++)tool(.774+i*.235,1.963,-2.25,.214+(i%3)*.035,S,Math.PI*.5);
     counter(-1.831,-1.515,1.891,.834,.873,L);
     block(-1.831,-1.69,1.67,.33,.906);
     const [wx,wz]=to(-1.851,-1.463);
     const g=createObject(8317,[wx,wz],1.061,yaw,c=>{
       c.box(0,0,0,1.119,.076,.541,0xab7247);
       for(let j=0;j<9;j++){
         const q=j*.118-.47;
         c.box(q,.043,.041,.046,.014,.257,0xe0b476);
         c.rod([q,-.043,-.208],[q+.103,-.042,-.067],.017,0x683f31,5);
       }
     });
     for(const dx of [-.41,.41])box(-1.851+dx,.949,-1.463,.075,.152,.26,D);
     g.rotation.x=.104;
     line('雕刻纹样翻板',[-.7,-.81],[-1.85,-1.463],{label:'选木样 · 试刀',hint:'入刻木铺，靠近左后边的纹样案。'},()=>{});
     interactions.at(-1).workbench=['lane','rubbing'];
     title('试刀纹样',-1.8,1.551,-2.36,.98);
     stand=[0,.5];lens=[1.8,-.52];
   }
   if(caption==='茶寮'){
     // A low round tea table, unoccupied serving bench and sit direction.
     sR(-1.858,.005,-.59,.138,.356,D,.303);
     sR(-1.858,.12,-.59,.685,.129,D,.123);
     sR(-1.858,.681,-.59,.775,.719,W,.733);
     block(-1.858,-.59,1.446,1.447,.815);
     for(const [x,z] of [[-1.622,-.282],[-1.545,-.88],[-2.25,-.53]])smallBowl(x,.774,z,.081,0xd7e0c3);
     jar(-1.943,.772,-.612,.164,0x8c4c36);
     rod([-1.851,.969,-.605],[-1.724,.984,-.582],.04,0x824b34,7,.025);
     rail(2.023,-1.947,1.795,.768,1.639,0x97644b);
     for(let i=0;i<5;i++){
       jar(1.361+i*.328,.388,-1.827,.112+(i%2)*.027,0x747750);
       if(i%2!==0)smallBowl(1.361+i*.328,1.231,-1.827,.192,0xaab092);
     }
     counter(2.093,-.584,1.319,.71,.876,0x866049);
     jar(2.048,.875,-.602,.246,0x6a6d61);
     title('茶 · 备水',2.021,2.243,-2.353,1.11);
     flat(-1.81,.019,-.235,2.59,2.86,0x7d695b);
     sit('茶寮 · 桌前座',-.64,.3,-1.735,-.415,.108,-.127,0x8a6a4f,true);
     // The front tea table leaves a broad central approach. Move the
     // second chair out of the trapped pocket into the now walkable tea room.
     sit('茶寮 · 后厅侧座',-1.355,-3.115,-.080,-3.126,-.578,-3.111,0x9a745a);
     counter(-2.351,-3.145,.751,.751,.681,0x9b7854);
     smallBowl(-2.382,.688,-3.147,.111,0xb6b8a2);
     stand=[0,.77];lens=[-1.78,-.59];
   }
   if(caption==='莆仙戏'){
     // The existing larger interactive dress occupies the rear wall's centre.
     // A backstage rack and separate trestle table hold headpieces and textiles.
     // The front wardrobe and the old trestle left only a shoulder-width
     // turn. Set the trestle behind the transition posts, along the side
     // wall, so the center opens again before the rear headpiece table.
     const x=-2.56,z=-3.61;
     counter(x,z,1.281,.709,.996,D);
     for(let q=0;q<2;q++){
       const a=x+.46*(q?1:-1);
       sR(a,.992,z,1.485,.084,0xd0a76e,.091);
       round(a,1.582,z,.248,.18,.229,q?0x2d5a5e:0x9c3d36,14);
       for(let i=0;i<7;i++){
         const u=(i-3)*.069,h=1.73+.025*(3-Math.abs(i));
         orb(a+u,h,z+.159,.039,.037,.04,Y,6,4);
       }
       for(const s of [-1,1])rod([a+s*.182,1.529,z],[a+s*.26,1.152,z+.06],.024,0xefbf81,6);
     }
     const v=2.49,p=-.537;
     for(const u of [-.57,.57])box(v+u,1.321,p,.071,2.642,.07,D);
     box(v,2.591,p,1.348,.073,.085,W);block(v,p,1.38,.434,2.58);
     for(let i=0;i<5;i++){
       const u=v+(i-2)*.217,c=[0x9f4338,0x3e7167,0xca9a69,0x794435,0x567985][i];
       box(u,1.783,p+.036,.205,1.503,.045,c);
       for(let j=0;j<3;j++)box(u,1.071+.132*j,p+.066,.173,.027,.02,Y);
     }
     title('戏服后台 · 冠与彩衣',-.34,2.885,-2.36,1.89);
     stand=[0,.81];lens=[0,-1.399];
   }
   if(caption==='荔枝'){
     // The central counter holds two small baskets; keep the sides open.
     counter(2.358,.289,1.409,.69,.923,0xad8a62);
     flat(2.357,.924,.328,1.075,.513,0xd2be96);
     basket(-2.405,-.014,-1.296,.699);
     basket(-2.5,-.049,-.434,.575,Y);
     basket(2.45,.926,.205,.384,Y);
     block(-2.445,-.831,1.521,1.81,1.21);
     cluster(k,-2.405,.288,-1.296,.12,low);cluster(k,-2.5,.183,-.434,.113,low);
     cluster(k,2.439,1.062,.204,.113,low);
     for(let j=0;j<3;j++){
       box(-2.639,.21+j*.414,1.432,1.005,.397,.618,0x846745);
       panel('wood',-2.639,.21+j*.414,1.746,.974,.368,1,.41,0xb2946d);
       box(-2.639,.288+j*.414,1.765,.302,.061,.041,0xe1c48b);
     }
     block(-2.639,1.432,1.038,.652,1.246);
     title('成串 · 周转筐',-2.441,1.774,-2.351,1.2);
     stand=[0,.68];lens=[0,-1.399];
   }
   if(caption==='书铺'){
     // Books are placed in perpendicular low/high banks, leaving an actual
     // reading seat beside the front window rather than filling the doorway.
     rail(-1.816,-1.981,2.597,.652,2.321,W);
     for(const [j,h] of [.416,1.09,1.757].entries())for(let i=0;i<12;i++){
       const x=-2.936+i*.194+.033*Math.sin(i*j*3),H=.192+.068*(i%4);
       book(x,h+H/2,-1.979,.151,H,.239,[RED,OL,0xb18a57,IV,0x586776][(i+j)%5]);
     }
     counter(2.39,.656,1.048,1.291,.942,0xb48b61);
     printBook(2.371,.946,.548,.794);
     box(2.661,1.002,1.105,.368,.053,.273,RED);
     rail(2.488,-1.923,1.315,.438,1.13,0xa57d58);
     for(let j=0;j<6;j++)book(2.04+j*.173,.514,-1.835,.117,.253+(j%3)*.047,.212,[0x658571,0x9f7560,0x797861][j%3]);
     sit('书铺 · 临窗阅读',1.112,.68,2.378,.657,1.112,-.023,0xa16f4a);
     // Mount on the room side of the window, not on the masonry's outside.
     local(2.321,0,2.351,Math.PI,()=>title('临窗读席',0,1.947,0,1.038));
     stand=[0,.72];lens=[-1.89,-1.96];
   }
   if(caption==='纸伞'){
     function canopy(draw,r,openness,c,partial=false){
       const n=low?14:22,drop=(1-openness)*.682;
       for(let j=0;j<n;j++){
         const a=j*TAU/n,b=(j+1)*TAU/n;
         const e=t=>[r*openness*Math.cos(t),-drop-.235,r*openness*Math.sin(t)];
         function at(t){return [e(t)[0]*.63,e(t)[1]*.365,e(t)[2]*.63]}
         if(!partial||j<n*.41){
           draw.tri([0,.086,0],at(a),at(b),c);
           draw.quad(at(a),e(a),e(b),at(b),j%3===0?0xc1aa83:c);
         }
         draw.rod([0,.083,0],at(a),.019,Y,5,.013,false);
         draw.rod(at(a),e(a),.015,0x96673f,5,.009,false);
         draw.rod([0,-.294,0],at(a),.019,IV,4,.013,false);
       }
     }
     local(-2.218,1.473,-1.873,0,()=>{
       canopy(k,.699,.982,0xe7d2a4,true);
       rod([0,-1.459,0],[0,.198,0],.028,W,6);
     });
     local(2.003,2.079,-1.063,.414,()=>{
       canopy(k,.834,.94,0x99715b);
       rod([0,-1.38,0],[0,.213,0],.036,W,7);
     });
     block(-2.218,-1.873,1.385,1.19,1.662);
     block(2.003,-1.063,1.468,1.55,2.4);
     counter(-1.967,.763,1.495,.753,.916,0x9b694c);
     for(const z of [.476,.639,.765])tool(-2.431,.944,z,.766,S,1.57);
     title('伞骨 · 糊纸',-1.433,2.558,-2.36,1.26);
     const [wx,wz]=to(-.124,-1.626);
     const rig=createUmbrella(T,low);rig.group.position.set(wx,1.751,wz);rig.group.rotation.y=yaw;group.add(rig.group);
     rod([-.124,.083,-1.626],[-.124,.826,-1.626],.039,W,7);
     sR(-.124,0,-1.626,.31,.334,S,.194);
     block(-.124,-1.626,.707,.702,2.216);
     const umbrella={value:.08,target:.08,snapshot:()=>rig.snapshot()};
     movers.push(f=>{umbrella.value+=(umbrella.target-umbrella.value)*f;rig.set(umbrella.value);});
     line('纸伞开合样件',[0,-.617],[-.124,-1.172],{label:()=>'推拉伞套',hint:'靠近中央伞架，推拉滑套。'},()=>({umbrella}));
     stand=[0,.73];lens=[-.124,-1.626];
   }
   if(caption==='古建构件'){
     counter(1.87,-1.441,1.931,.945,1.002,L);
     for(let i=0;i<5;i++){
       const x=1.173+i*.363;
       box(x,1.07,-1.526,.29,.12,.537,[0xd3c0a3,0xba825d,0x6d6f62,0x775548,0xaf9385][i]);
       if(i%2===0)box(x,1.149,-1.576,.25,.036,.479,[0xaf8f68,0x878a79,0xd1c4a6][i/2]);
     }
     counter(-2.152,.375,1.58,.714,1.053,0x99917d);
     printBook(-2.144,1.06,.40,.828);
     box(-1.923,1.09,.61,.606,.047,.155,0xc0ad8e);
     pegboard(-1.799,-2.341,2.716,1.556,1.845,0xc8b38f);
     for(let i=0;i<7;i++){
       const y=1.489+i*.127;
       box(-1.792,y,-2.261,1.982-.236*(i%3),.015,.026,0xc1a981);
     }
     title('古建构件 · 柱梁屋盖',-.316,2.681,-2.287,1.771);
     stand=[0,.41];lens=[1.83,-1.441];
   }
   if(caption==='泥塑'){
     counter(-2.064,-.238,1.944,1.027,.864,0xb08359);
     box(-2.046,.863,-.29,1.619,.082,.808,0xcfbb97);
     for(let i=0;i<13;i++){
       const x=-2.614+i*.094;
       orb(x,.922+.014*Math.sin(i),-.216+.41*Math.sin(i*1.73),.061,.014,.042,0x9a6d55,5,3);
     }
     orb(-2.028,.989,-.335,.414,.157,.289,0x947461,11,6);
     tool(-1.576,.899,-.037,.518,S,2.11);tool(-2.327,.902,.114,.455,L,1.57);
     rail(1.827,-1.969,2.313,.751,2.338,0x8b6a51);
     for(const [j,h] of [.414,1.129,1.781].entries())for(let i=0;i<4;i++){
       const x=.982+i*.548,z=-1.827,c=j===0?0x997c67:j===1?0xc39676:[0x946557,OL,0xd7b67c,0x8b9486][i];
       box(x,h,z,.375,.047,.397,0xba976a);
       if(j===0)orb(x,h+.124,z,.149,.107,.145,c,7,5);
       else{
         sR(x,h+.028,z,h+.234,.139,c,.131,9);
         round(x,h+.289,z,.119,.133,.105,c);
         for(const s of [-1,1])rod([x+s*.083,h+.228,z],[x+s*.165,h+.086,z+.023],.054,c,6,.059);
         if(j===2)box(x,h+.071,z+.121,.125,.043,.019,0xe1b572);
       }
     }
     title('泥料  ·  塑形  ·  衣纹',1.814,2.678,-2.362,2.05);
     stand=[0,.41];lens=[1.827,-1.97];
   }
   if(caption==='香铺'){
     // Long paper-wrapped bundles and drawers, with no flame or altar objects.
     function pack(x,y,z,n,c){
       box(x,y,z,.382,.083,n,c);
       for(const q of [-1,1])box(x,y+.019,z+q*n*.299,.39,.093,.027,RED);
       box(x,y+.057,z,.214,.022,.126,IV);
     }
     rail(-1.812,-1.973,2.541,.711,2.242,0x926548);
     for(let r=0;r<3;r++)for(let j=0;j<4;j++)pack(-2.727+j*.6,.457+r*.646,-1.891,.39+.056*((j+2*r)%4),[0xbd9161,0xd0b077,0x91694c][(r+j)%3]);
     counter(2.122,-1.158,1.899,.793,.899,0xba986d);
     box(2.122,.389,-1.251,1.783,.782,.543,D);
     for(let j=0;j<2;j++)for(let i=0;i<3;i++){
       const x=1.586+i*.534,y=.387+j*.34;
       box(x,y,-.934,.497,.279,.166,0x996949);
       box(x,y,-.833,.132,.066,.047,0xceac77);
     }
     const [wx,wz]=to(2.122,-.899);
     const drawer=createObject(2662,[wx,wz],.386,yaw,b=>{
       b.box(0,0,.022,.493,.234,.073,0xa77753);
       b.box(0,.01,-.177,.462,.038,.328,D);
       b.box(0,.016,.079,.119,.07,.057,0xcaa776);
       for(let i=0;i<4;i++)b.rod([-.14+i*.089,.073,-.348],[-.14+i*.089,.073,-.084],.015,0x9f7d52,6);
     });
     let out=false;const away=new T.Vector3(Math.sin(yaw),0,Math.cos(yaw));
     movers.push(f=>{
       drawer.position.x+=(wx+away.x*(out?.341:0)-drawer.position.x)*f;
       drawer.position.z+=(wz+away.z*(out?.341:0)-drawer.position.z)*f;
     });
     title('纸包与香束',-.571,2.634,-2.363,1.82);
     line('成品香抽屉',[.88,-.309],[2.12,-.899],{label:()=>out?'推回抽屉':'拉出香束样品',hint:'香铺前厅，右后方有抽屉和包装案。'},()=>{
       out=!out;if(out)takeScent();return out?'取好一束香，到里间折纸扎绳。':'抽屉已经归位。';
     });
     stand=[.25,.78];lens=[-1.81,-1.97];
   }
   if(caption==='听戏'){
     // Local +Z = street side. Stage faces the audience, through a real
     // rectangular sightline. Never mirror full instrument counters.
     local(0,0,-stageRecess,0,()=>{
     box(0,.197,-1.677,4.33,.388,1.498,0x997451);
     block(0,-1.677,4.35,1.531,4.1);
     box(0,.193,-.918,4.295,.137,.057,D);
     box(-1.996,1.418,-2.289,.591,2.714,.116,0x995143);
     box(1.862,1.44,-2.337,.672,2.763,.093,0x7d4b37);
     box(0,2.711,-1.061,4.317,.121,.156,W);
     for(const s of [-1,1]){
       box(s*2.142,1.483,-1.06,.118,2.578,.156,D);
       for(let j=0;j<7;j++){
         const x=s*(2.101-.071*j),c=j%2?0xa24538:0x9b4239;
         box(x,1.741,-1.104,.081,1.871,.141,c);
         box(x,.829,-1.034,.083,.086,.092,Y);
       }
     }
     for(const [x,z] of [[-.93,-1.84],[.91,-1.84]]){
       box(x,.533,z,.219,.292,.286,W);box(x,.693,z,.344,.039,.339,D);
     }
     box(-1.653,1.233,-1.88,.813,.07,.07,W);
     for(const s of [-1,1])rod([-1.653+s*.394,.39,-1.88],[-1.653+s*.394,1.234,-1.88],.039,W,7);
     rod([-1.654,.873,-1.899],[-1.654,.873,-1.855],.341,Y,18);
     orb(-1.654,.874,-1.823,.112,.112,.068,0xa77b35,10,5);
     box(1.786,.915,-1.495,.687,.064,.427,W);printBook(1.786,.949,-1.50,.533);
     title('小戏台',.064,2.351,-2.323,1.031);
     });
     flat(-.2,.018,.636,3.713,2.461,0x9d7663);
     player=actor(T,low);const actorStand=new T.Group();
     actorStand.name='听戏铺 · 小台';actorStand.position.fromArray(toY(0,.398,-1.57-stageRecess));actorStand.rotation.y=yaw;actorStand.scale.setScalar(.796);
     actorStand.add(player.body);group.add(actorStand);
     if(opera){
      const z=-.91-stageRecess;
      rod([0,2.691,z],[0,2.555,z],.018,D,5);
      opera.add('听戏铺 · 小台面光',toY(0,2.52,z),toY(0,1.12,-1.61-stageRecess),
       {day:8,power:low?11:15,range:4.35,angle:.66,body:.085,color:0xffdfbd});
      rod([.56,3.36,.84],[.56,2.863,.84],.019,D,5);
      opera.add('听戏铺 · 观众走道灯',toY(.56,2.824,.84),toY(.16,.01,.21),
       {day:5.5,power:low?14:17,range:5.15,angle:.69,body:.1});
     }
     sit('听戏 · 前排左座',-1.526,.7,-.713,-1.42-stageRecess,-1.257,-.092,0x967255);
     sit('听戏 · 前排右座',1.317,.628,1.029,-1.553-stageRecess,1.179,-.175,0x967255);
     sit('听戏 · 后排靠边',2.441,1.512,.93,-1.548-stageRecess,2.076,.838,0x967255);
     stand=[0,.48];lens=[0,-1.6-stageRecess];
   }
   if(caption==='玉雕'){
     // Cabinet surface matches a pale transmitted light rather than
     // another dark table. Rough and polished forms use different shapes.
     const x=1.792,z=-1.18;
     counter(x,z,2.303,1.06,.953,0x796d5c);
     box(x,.954,z,2.178,.057,.949,0xc9e0ca);
     for(const [i,p] of [-.786,-.009,.754].entries()){
       const v=x+p,a=[0x69746c,0x81b193,0xb2cfaa][i];
       if(i===2){
         sR(v,.982,z,1.089,.172,W,.151);
         for(let j=0;j<20;j++){
           const a0=j/20*TAU,a1=(j+1)/20*TAU;
           const c=t=>[v+.159*Math.cos(t),1.299+.157*Math.sin(t),z];
           rod(c(a0),c(a1),.027,a,7,.027,false);
         }
       }else{
         orb(v,1.122,z,.255,.14,.208,a,i===0?6:13,i===0?4:6);
         orb(v- .056,1.177,z+.039,.118,.074,.092,i===0?0x486454:0x9dcaaa,i===0?6:12,4);
       }
     }
     const [wx,wz]=to(x,z);
     const g=new T.Mesh(new T.PlaneGeometry(2.163,.923),new T.MeshBasicMaterial({color:0xb3ffd1,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));
     g.position.set(wx,.986,wz);g.rotation.set(-Math.PI/2,0,yaw);group.add(g);let on=true;
     movers.push(f=>g.material.opacity+=((on?.57:0)-g.material.opacity)*f);
     counter(-2.174,-.568,1.463,.894,.888,S);
     box(-2.313,.992,-.556,.713,.196,.411,0x8c8f7e);
     rod([-2.36,1.095,-.481],[-2.176,1.095,-.485],.136,0x7d7866,12,.134);
     tool(-1.806,.912,-.515,.461,0x4e5e58,1.62);
     title('原石  ·  抛磨  ·  成品',1.699,2.367,-2.348,1.886);
     line('玉石透光展台',[.751,-.261],[1.792,-1.18],{label:()=>'移灯看玉',hint:'从玉雕铺进门，靠近右后方浅色展柜。'},()=>{
       on=!on;return on?'灯只照亮展柜，从左到右比较粗料、抛磨件和成品。':'局部展台灯已关。';
     });
     interactions.at(-1).workbench=['lane','lamp'];stand=[0,.44];lens=[1.792,-1.18];
   }
   // The peel workbench already occupies the middle of the lychee shop.
   // Keep the riddle at the side baskets so both activities remain reachable.
   const reading={米粉:'整理米粉干',荔枝:'猜荔枝灯谜',书铺:'翻阅实景图册'}[caption];
   if(reading){
    const spot=caption==='荔枝'?[-1.14,-.82]:caption==='书铺'?[-.68,.41]:stand;
    line(reading,spot,spot,{
     label:reading,hint:caption==='荔枝'?'走到荔枝铺左后方的竹篮旁。':'走进'+caption+'铺，在陈列前互动。',radius:1.16
    },()=>({journal:caption}));
   }
   if(!notes[caption])throw Error('Missing shop layout '+caption);
   const id=caption;
   hand=notes[caption];guides.push({title:caption+' · 工坊布置',text:hand,position:toY(stand[0],1.65,stand[1])});
   allRooms.push({id,outside:to(0,front+.661),doorway:to(0,front),inside:to(stand[0],stand[1]),view:to(lens[0],lens[1]),notes:hand});
 }
 const update=dt=>{const f=1-Math.exp(-4.3*dt);for(const move of movers)move(f);};
 return {fill,interactions,guides,seats,allRooms,update};
}
