// Southern hall, in front of the existing screens. The fan poles, tall
// porcelain and tripartite red and gilt surround follow the paired views
// listed in mazuHallFigures. All decoration sits on the existing altar.
const tau=2*Math.PI,red=0xa93323,wine=0x652d24,honey=0xbb7536,gold=0xe5a842,
 cream=0xffdf8d,jade=0x3f8368,teal=0x2a5d59,ink=0x362d2b;
export function shrineBack(k,main){
 const {box,orb,rod,low}=k;
 const w=main?2.24:2.163,top=main?6.093:5.319,plinth=1.07;
 const h=top-plinth,mid=(top+plinth)/2,z=-1.264;
 box(0,mid,z,w*2,h,.134,main?0xba7941:0x713127);
 box(0,mid,z+.081,w*2-.52,h-.23,.055,main?0xd29d59:0xad6d3c);
 for(let j=0;j<9;j++)box((j-4)*.43,mid,z+.129,.014,h-.31,.023,main?honey:0x93502b);
 function flower(x,y,z,r){
  for(let n=0;n<6;n++){
   const a=n*tau/6,dx=Math.cos(a),dy=Math.sin(a);
   rod([x+dx*r*.074,y+dy*r*.074,z],[x+dx*r,y+dy*r,z],r*.27,cream,5,r*.105,false);
  }
  orb(x,y,z+.019,r*.39,r*.39,.035,honey,6,4);
 }
 for(const s of [-1,1]){
  const x=s*(w-.146);
  for(const [dx,d,c] of [[0,.256,wine],[.127,.025,gold],[-.127,.025,gold]]){
   box(x+dx,mid,-.307,d,h,.24,c);
  }
  for(let i=0;i<8;i++){
   const y=plinth+(i+.5)*h/8;
   box(x,y,-.183,.189,h/8-.102,.028,ink);
   box(x,y,-.157,.149,h/8-.137,.036,honey);
   flower(x,y,-.108,.102);
   for(const t of [-1,1])orb(x,y+t*.15,-.108,.037,.067,.031,cream,6,4);
  }
  box(x,top-.136,-.302,.328,.261,1.83,wine);
  box(x,top-.247,-.269,.365,.057,1.936,gold);
  for(const y of [top-.313,top-.432,plinth+.072]){
   box(x,y,-.287,.395,.085,.429,red);
   box(x,y,-.045,.327,.068,.069,gold);
  }
 }
 box(0,top,-.291,w*2+.12,.38,.341,red);
 for(const y of [top-.188,top+.188]){
  box(0,y,-.176,w*2+.263,.067,.356,wine);
  box(0,y,.008,w*2+.235,.032,.023,gold);
 }
 box(0,top,-.109,w*2-.125,.258,.044,ink);
 for(let i=-8;i<=8;i++){
  const x=i*.237;
  if(!low||i%2===0)flower(x,top,-.057,.096);
  else box(x,top,-.071,.108,.109,.063,honey);
 }
 // Round fans stand behind and slightly above each shoulder, inclining
 // inward. Build each border as a thin ring, keeping the two discs distinct.
 const base=main?4.66:3.643,size=main?1.071:.847;
 for(const s of [-1,1]){
  const centre=s*(main?1.154:1.022),slope=.254;
  const p=(u,v,d)=>[centre+size*s*(u-v*slope),base+size*(v+u*slope),-.91+d];
  rod(p(0,-(base-plinth)/size,0),p(0,.15,0),.04,red,7,.039,false);
  for(const [r,c] of [[1,teal],[.94,jade],[.83,gold],[.777,honey],[.735,gold]]){
   const d=(1-r)*.121+.05;
   for(let j=0;j<36;j++){
    const edge=(i)=>{
     const a=tau*i/36,q=r*(r>=.94?1+.055*Math.cos(a*18):1);
     return p(.428*Math.cos(a)*q,.543*Math.sin(a)*q,d);
    };
    k.tri(p(0,0,d),edge(j),edge(j+1),c);
   }
  }
  const [fx,fy,fz]=p(0,.116,.099);
  orb(fx,fy,fz,.123*size,.124*size,.035,s<0?0xffefbc:red,12,6);
  for(let i=-2;i<=2;i++){
   const u=i*.065;
   const [x,y,z]=p(u,-.169-(i%2)*.026,.093);
   orb(x,y,z,.074*size,.057*size,.028,cream,8,4);
  }
  // Gilt clouds trail off behind the fan.
  for(let i=0;i<3;i++){
   const y=base+.767-1.244*i,at=j=>[s*(.241+j*.125),y+.083*Math.sin(.639*j+i),-1.049];
   for(let j=0;j<13;j++)rod(at(j),at(j+1),.044,i===0?cream:gold,5,.042,false);
  }
 }
}
export function altarVessels({rod,orb,box,low}){
 const glaze=0xe2f3ec,blue=0x376a9b,azure=0x7bafc7;
 for(const s of [-1,1]){
  const x=2.55*s,z=-1.966;
  const lathe=[[1.113,.199],[1.164,.204],[1.201,.165],[1.457,.267],[1.523,.245],
   [1.692,.19],[1.811,.126],[2.082,.104],[2.19,.183],[2.224,.188]];
  for(let j=1;j<lathe.length;j++){
   const [y0,a]=lathe[j-1],[y1,b]=lathe[j];
   rod([x,y0,z],[x,y1,z],a,[1,4,9].includes(j)?blue:glaze,low?12:21,b);
  }
  for(const j of [2,5,6,7]){
   const [y,r]=lathe[j];
   rod([x,y-.021,z],[x,y+.017,z],r+.012,j===7?blue:azure,low?12:19);
  }
  for(let i=-4;i<=4;i++){
   const a=i*.331;
   for(const j of [0,1]){
    const r=j?.123:.233;
    orb(x+r*Math.sin(a),j?1.942:1.368,z+r*Math.cos(a),.025,j?.052:.041,.021,i%2?azure:blue,6,3);
   }
  }
  // Raised plates with three alternating rows of fruit.
  for(const j of [0,1]){
   const X=(.862+j*.578)*s,Z=-1.611+j*.078;
   rod([X,1.118,Z],[X,1.213,Z],.129,gold,10,.245);
   rod([X,1.205,Z],[X,1.242,Z],.227,red,14,.281);
   for(let r=0;r<3;r++){
    const count=[6,4,1][r],radius=[.163,.111,0][r];
    for(let i=0;i<count;i++){
     const a=tau*(i+r*.33)/count;
     orb(X+radius*Math.cos(a),1.307+r*.117,Z+radius*Math.sin(a),.084,.082,.083,
      j?0xe89924:0xda6446,low?6:9,5);
    }
   }
  }
 }
 box(0,.889,-.991,5.762,.041,.043,gold);
}
