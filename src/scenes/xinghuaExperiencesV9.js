import {scentState} from './xinghuaScent.js';
import {shelf} from './xinghuaSamples.js';
import {drawFrame} from './xinghuaLintel.js';
import {musicBenchTop,musicBenchFeetShadow} from './coastInstrumentDetail.js';
import {gongPlate,craftBevelBox} from './coastInstrumentDetail.js';
import {kit} from './coastKit.js';

const amber=0xe7b56f,wood=0x9d6949,dark=0x594034,paper=0xffe6af,stone=0x97918a,green=0x507765,rust=0xa35042,tau=2*Math.PI;
const WORKBENCHES={
 书铺:['lane','book','翻图谱'],莆阳书房:['lane','scroll','展长卷'],莆仙戏:['lane','crown','移灯转冠'],
 米粉:['lane','rice','摊丝提筛'],荔枝:['lane','weigh','称果装篮'],纸伞:['lane','paste','糊纸绘花'],香铺:['lane','scent','折纸束香'],
 玉雕:['craft','jade','雕刻玉坯'],泥塑:['craft','clay','上手捏泥'],刻木:['lane','rubbing','试刀拓纹'],茶寮:['lane','tea','提壶斟茶'],古建构件:['lane','join','拆装柱梁'],
 木雕:['craft','wood','雕一件圆雕'],听戏:['music','percussion','上手敲鼓'],
 十音八乐:['lane','duet','拨弦 · 敲锣'],云锣:['lane','bells','两面听辨']
};
const invitation={
 米粉:['筛上摊米粉','进米粉铺一直走，在内间看筛面。'],
 刻木:['木纹试拓','在刻木铺里绕过试刀工作台，走到内间。'],
 茶寮:['备水间斟茶','进茶寮绕过圆桌，去后边备水间看小茶盏。'],
 莆仙戏:['冠饰光影','绕过能展袖的衣架，从左边向内走。'],
 荔枝:['荔枝分拣秤','从连枝荔枝旁走到后面的秤盘。'],
 书铺:['书铺翻图谱','从书铺门直走，内间摊着一本图谱。'],
 纸伞:['撑骨与糊纸','绕过能收拢的样伞，看看内间那把半成品。'],
 古建构件:['古建构件拆装','看一眼门楣，再到里面拆开同式的柱梁。'],
 泥塑:['泥塑做样','沿泥塑铺的中间过道到里侧，工作台上有一团泥坯。'],
 香铺:['包一束成品香','进香铺后间，看包装台。'],
 听戏:['戏台侧翼打节拍','从听戏铺门看台，沿观众席右侧走到舞台侧翼。'],
 玉雕:['切磨玉料','沿玉雕铺中间过道走到雕刻台前，转动玉坯看纹路。'],
 木雕:['雕一件圆雕','走进木雕间，面向左边的展台。'],
 十音八乐:['分辨同台乐器','进门先沿中间通道往前，试听台贴右侧墙，面向过道。'],
 云锣:['云锣高低音','进右侧云锣铺，往里看一排大小不同的锣。'],
 莆阳书房:['莆阳书房翻卷','从古谯楼后东阶登楼，入书房后沿右边走到摊开的长卷前。']
};

export function craftStations(k,T,low){
 const interactions=[],guides=[],movers=[],audit=[];
 const {box,rod,flat,block,plaque}=k;
 let seed=1691;
 const round=(a,x,y,z,rx,ry,rz,c,n=10)=>a.orb(x,y,z,rx,ry,rz,c,n,low?4:6);
 const peg=(a,x,y,z,h,r,c,end=r,n=10)=>a.rod([x,y,z],[x,y+h,z],r,c,n,end);
 const mix=(a,b,t)=>a+(b-a)*t;
 function basket(a,x,y,z,r){
   peg(a,x,y,z,.18,r*.73,wood,r);
   for(const H of [.022,.097,.171])peg(a,x,y+H,z,.018,r*(.75+H*1.41),amber,r*(.75+H*1.41));
   for(let j=0;j<(low?7:12);j++){
     const ca=Math.cos(j*tau/(low?7:12)),sa=Math.sin(j*tau/(low?7:12));
     a.rod([x+r*.75*ca,y,z+r*.75*sa],[x+r*ca,y+.18,z+r*sa],.014,amber,5);
   }
 }
 function foldedPage(a,side,c,kind){
   a.box(side*.286,0,0,.544,.036,.404,c);
   if(kind==='print'){
    for(let i=0;i<5;i++)for(let j=0;j<3;j++)
      a.box(side*(.10+i*.092),.022,(j-1)*.081,.059-(i%3)*.008,.009,.021,0xaa7952);
   }else{
    for(let j=0;j<4;j++)a.box(side*(.08+j*.131),.028,0,.018,.012,.305,0x956746);
    a.rod([side*.055,.03,-.131],[side*.497,.03,.13],.017,green,5);
   }
 }
 function add(id,{u,v,lookU=u,lookV=v+.898,ground=0,to,yaw=0,turn=0,stationName}){
  const ct=Math.cos(turn),st=Math.sin(turn);
  const point=(x,z)=>to(u+x*ct+z*st,v+z*ct-x*st);
  const [defaultTitle,hint]=invitation[id],title=stationName??defaultTitle,at=turn?point(0,1.12):to(lookU,lookV),target=point(0,turn ? .415 : .402),center=point(0,0);
  const W=(id==='听戏'?1.123:1.55),d=.772,H=.915,Y=ground;
  const station=k.local;
  station(u,Y,v,turn,()=>{
   if(id==='十音八乐'){musicBenchTop(k,0,H-.044,0,W,.088,d);musicBenchFeetShadow(k,0,0,W,d);}
   else box(0,H-.044,0,W,.088,d,wood);
   for(const x of [-1,1])for(const z of [-1,1])box(x*(W*.5-.092),.449,z*(d*.5-.095),.084,.897,.086,dark);
   box(0,.698,.034,W-.11,.103,d-.182,0x754b39);
   block(0,0,W+.037,d+.017,H+.01);
   // Sight and prompts belong to the worktop; the label is not a trigger volume.
   if(id==='十音八乐'){
    // Behind the instruments and at the back edge: a low label facing the
    // central aisle, never projecting into the door or head-height route.
    plaque(nameFor(id),0,1.615,-.323,.76,.274,'#ffecbd','#36584c');
    for(const x of [-.302,.302])rod([x,H,-.341],[x,1.744,-.341],.024,dark,6);
   }else{
    plaque(nameFor(id),0,id==='云锣'||id==='莆仙戏'?2.069:1.724,-.358,Math.min(W,1.56),.324,'#ffecbd','#36584c');
    for(const a of [-1,1])rod([a*W*.34,H,-.341],[a*W*.34,id==='云锣'||id==='莆仙戏'?2.216:1.881,-.341],.025,dark,6);
   }
   flat(0,.024,.74,Math.min(W+.29,1.69),.497,0x998365);
  });
  const part=(x,h,z,draw)=>{
   const q=kit(T,low,seed+=211);draw(q);
   const p=q.finish().group,[U,V]=point(x,z);
   p.position.set(U,Y+h,V);p.rotation.y=yaw+turn;k.group.add(p);p.name=title;return p;
  };
  const n=2;let state=0,stages=n,drive,words,cue=null,progress=0,elapsed=5;
  let primary,model;
  const labels=[];
  // The workbench part remains collision-free above a solid, measured table.
  switch(id){
   case '米粉':{
    primary=part(0,H+.019,-.039,a=>{
     basket(a,0,0,0,.347);
     for(let i=0;i<(low?13:24);i++){
      const x=-.261+i*.52/((low?13:24)-1),r=Math.sqrt(Math.max(.003,.277**2-x*x));
      a.rod([x,.189,-r],[x+.013,.178,r],.013,i%3?paper:0xe9c897,5,.008,false);
     }
    });
    drive=(t)=>{primary.rotation.x=.63*t;primary.rotation.y=yaw+.19*t};
    labels.push('抬起筛箩','放回晾筛');words=['筛箩放平，米粉可以铺开晾','抬起晾筛：看细米粉如何并排摊开。'];break;
   }
   case '刻木':
   case '木雕':{
    const turn=id==='木雕';
    primary=part(0,H+(turn?.092:.054),0,a=>{
     if(turn){
      peg(a,0,-.091,0,.14,.319,wood,.291);
      for(let i=0;i<10;i++){
       const q=i*.293;
       a.rod([-.294,.04+q*.087,.02*Math.sin(i)],[.298,.062+q*.084,.019*Math.sin(i)],.094,i%2?wood:amber,7,.077);
      }
      round(a,0,.379,0,.29,.118,.181,0xb88555,11);
     } else {
      a.box(0,0,0,.764,.106,.477,wood);
      for(let i=0;i<4;i++)a.box(-.555+i*.006,-.049+i*.008,-.042,.258,.008,.38,paper);
      a.rod([.548,-.026,-.201],[.622,-.026,.055],.028,wood,8,.029);
      a.rod([.622,-.026,.055],[.654,-.039,.204],.018,stone,6,.011);
      round(a,-.52,.022,.028,.064,.041,.064,dark,10);
      for(let i=0;i<9;i++){
       const x=(i-4)*.078,y=.026;
       a.rod([x,y-.091,-.162],[x+.043,y-.088,.165],.012,amber,5,.012);
       a.rod([x,y+.027,-.13],[x+.021,y+.028,.146],.017,0x674331,5,.022);
      }
     }
    });
    drive=t=>turn?primary.rotation.y=yaw+t*2.28:primary.rotation.x=t*3.14;
    labels.push(turn?'转到背面':'翻看拓样',turn?'转回木雕':'还原木坯');
    words=turn?['木雕转回正面','看背面的刀路，与刚才的正面比较。']:['木坯回到原位。','翻看试刻纹样：一面保留刀痕，一面展示成形线条。'];break;
   }
   case '茶寮':{
    primary=part(-.225,H+.014,-.018,a=>{
     round(a,0,.127,0,.164,.141,.161,0x876044,11);
     peg(a,0,.247,0,.035,.092,amber,.091);
     a.rod([-.169,.13,0],[-.273,.176,0],.039,dark,7,.018);
     a.rod([.08,.14,0],[.294,.188,0],.057,wood,8,.029);
    });
    for(let i=0;i<3;i++)part(.172+i*.211,H+.003,.021,a=>{peg(a,0,0,0,.094,.067,paper,.094);peg(a,0,.094,0,.006,.084,0xaf956b);});
    drive=()=>{};labels.push('提壶斟茶');words=['斟一杯热茶。'];break;
   }
   case '莆仙戏':{
    primary=part(0,H+.052,-.07,a=>{
     peg(a,0,0,0,.409,.124,dark,.082);
     round(a,0,.55,0,.297,.2,.241,green,12);
     for(let i=0;i<7;i++){
      const x=(i-3)*.077,y=.723-.019*Math.abs(i-3);
      round(a,x,y,.177,.045,.039,.037,amber,7);
      if(i%2===0)a.rod([x,y,.176],[x,y-.318,.257],.013,paper,5);
     }
     round(a,0,.51,.239,.108,.073,.028,rust,9);
    });
    let angle=0;
    drive=()=>{primary.rotation.y=yaw+angle};
    const light=new T.PointLight(0xffdda4,0,1.71);light.visible=false;
    model={eye:[...at.slice(0,1),Y+1.52,at[1]],at:[center[0],Y+1.41,center[1]],fov:62,portraitFov:81,
     pose(a,l,t,x){angle=a;drive();if(!light.parent)k.group.add(light);
       const [X,Z]=point(.53*x,.34);light.position.set(X,Y+1.77,Z);light.visible=true;light.intensity=1.45},
     end(){light.removeFromParent();light.dispose()}
    };
    labels.push('转动看冠饰','转回戏冠');words=['戏冠回到正面。','侧转戏冠，看珠穗垂下的位置、帽沿的弧度和冠背轮廓。'];break;
   }
   case '荔枝':{
    part(-.358,H+.022,0,a=>basket(a,0,0,0,.239));part(.368,H+.022,0,a=>basket(a,0,0,0,.218));
    primary=part(0,H+.086,-.108,a=>{
      peg(a,0,0,0,.29,.066,dark,.054);
      a.rod([-.313,.236,0],[.313,.236,0],.028,amber,7);
      a.rod([-.248,.231,0],[-.248,.101,0],.013,wood,6);
      a.rod([.253,.231,0],[.253,.101,0],.013,wood,6);
    });
    const fruit=Array.from({length:low?4:7},(_,i)=>part(-.362+(i%3-1)*.075,H+.256+Math.floor(i/3)*.05,(i%2?.054:-.074),
     a=>round(a,0,0,0,.039,.043,.039,i%2?rust:0xd47e61,8)));
    const home=fruit.map(g=>g.position.clone());
    drive=t=>{
      primary.rotation.z=.294*t;
      fruit.forEach((g,i)=>{g.position.copy(home[i]);g.position.x+=Math.cos(yaw)*.679*t;g.position.z-=Math.sin(yaw)*.679*t;g.position.y+=Math.sin(Math.PI*t)*(.234+.008*i);});
    };
    labels.push('挑果并试称','把果子放回');words=['选果样品回到左边。','几颗荔枝分到另一篮，秤杆向装果的一侧偏转。这里只展示过程，不称实际重量。'];break;
   }
   case '书铺':
   case '莆阳书房':{
    part(-.013,H+.035,-.01,a=>{foldedPage(a,-1,paper,'print');foldedPage(a,1,paper,'line');});
    primary=part(.027,H+.082,-.009,a=>foldedPage(a,1,0xf5ddb7,'print'));
    const drawing=part(.012,H+.072,-.007,a=>foldedPage(a,1,0xf8dfb5,'line'));
    drive=(t)=>{primary.rotation.z=2.96*t;drawing.visible=t>.37};
    labels.push('翻到下一页','翻回上页');
    words=['翻回第一页，看排版和书脊。',id==='书铺'?'翻开图谱，露出简化建筑线稿。':'展开卷页，顺着线图找到古谯楼的券门和古街的转折。'];break;
   }
   case '纸伞':{
    const shell=part(0,H+.58,-.021,a=>{
     for(let j=0;j<(low?12:18);j++){
      const n=low?12:18,t=tau*j/n,q=tau*(j+1)/n;
      const at=p=>[.473*Math.cos(p),-.203,.473*Math.sin(p)];
      a.rod([0,.045,0],at(t),.018,wood,5,.009);
      if(j<n*.56)a.tri([0,.044,0],at(t),at(q),j%2?paper:0xe2c784);
     }
    });
    primary=shell;part(0,H-.03,-.021,a=>peg(a,0,0,0,.646,.029,wood,.02,6));
    // A separate bamboo-frame display. Opening it does not change any other exhibit.
    const ribBundle=part(-.477,H+.095,.158,a=>{
      for(let j=0;j<7;j++){
        const px=(j-3)*.035,py=(j%3)*.025;
        a.rod([px,py,-.269],[px+.035,py,.222],.013,j%2?0xb2844a:amber,6,.007);
      }
      a.rod([-.116,.021,-.088],[.104,.021,-.088],.019,green,5);
    });
    const ribHome=ribBundle.position.clone();
    drive=t=>{
      shell.scale.set(.56+.44*t,1.33-.33*t,.56+.44*t);shell.rotation.y=yaw+.31*t;
      ribBundle.position.copy(ribHome);ribBundle.position.y+=.21*t;
      ribBundle.position.x+=Math.cos(yaw)*.24*t;ribBundle.position.z-=Math.sin(yaw)*.24*t;
      ribBundle.rotation.x=-.57*t;
    };
    labels.push('展开竹骨样架','收起竹骨样架');words=['竹骨样架合拢。','竹骨样架展开，半张纸下可看见一根根伞骨。'];break;
   }
   case '古建构件':{
    primary=part(0,H+.003,.04,a=>drawFrame(a.box,0,0,0,.86));
    drive=()=>{};
    labels.push('拆装柱梁');words=['抬起屋盖，看横梁下的方榫。'];break;
   }
   case '泥塑':{
    stages=3;
    const forms=[rust,wood,green].map((c,i)=>part(0,H+.035,0,a=>{
     peg(a,0,0,0,.066,.226,stone,.186);
     if(!i){round(a,0,.209,0,.232,.203,.177,c,10);return}
     round(a,0,.272,0,.199,.221,.162,c,12);
     round(a,0,.562,0,.115,.126,.104,i===2?0xb6854f:c,12);
     for(const s of [-1,1])a.rod([s*.08,.411,.04],[s*.243,.224,.103],.063,c,7,.071);
     if(i===2){a.box(0,.182,.169,.225,.043,.036,amber);a.rod([-.153,.387,.128],[.158,.285,.145],.026,rust,7);}
    }));
    primary=forms[0];drive=(t)=>{for(let i=0;i<3;i++){forms[i].visible=i===state;forms[i].rotation.y=yaw+.47*t}};
    labels.push('上手捏泥');words=['拿起塑刀。'];break;
   }
   case '香铺':{
    part(0,H+.03,-.03,a=>{
     a.box(0,0,0,.85,.042,.551,0xd1ae83);
     for(let i=0;i<12;i++){
      const x=(i-5.5)*.045;a.rod([x,.082,-.196],[x,.082,.196],.014,i%4?wood:0xb18457,5);
     }
    });
    const wraps=[-1,1].map(s=>part(s*.302,H+.083,-.03,a=>a.box(s*.105,0,0,.23,.023,.55,paper)));
    const tie=part(0,H+.153,-.03,a=>{
      a.box(0,0,0,.546,.012,.036,0xa62d18);
      for(const r of [-1,1])a.rod([0,.005,0],[r*.087,.032,.071],.013,0xa62d18,6)
    });
    primary=wraps[0];drive=()=>{
      for(let i=0;i<2;i++){
       const amt=scentState.step>i+1?1:scentState.step===i+1?scentState.p:0;
       wraps[i].rotation.z=(i===0?-1:1)*2.95*amt;
       wraps[i].position.y=Y+H+.083+(.026+i*.027)*amt;
      }
      tie.visible=scentState.step===4
    };
    labels.push('合上包装纸','打开样包');words=['展开纸包，可以看到已制成的香条。','纸从两边合起，裹住成品香束。'];break;
   }
   case '云锣':{
    primary=part(0,H+.002,.05,a=>{
     for(const s of [-1,1])a.box(s*.459,.427,0,.037,.853,.058,dark);
     for(let j=0;j<=4;j++)a.box(0,.026+j*.222,0,j===4?.386:.956,.022,.05,wood);
     for(let j=0;j<4;j++)for(const i of j===3?[0]:[-1,0,1]){
      const x=i*.286,y=.134+j*.222,r=.091-j*.003;
      for(const s of [-1,1])a.rod([x+s*.045,y+r*.75,.012],[x+s*.078,y+.104,0],.004,amber,4);
      gongPlate(a,x,y,.015,r,low,true);
     }
    });
    drive=()=>{};labels.push('两面听辨');words=['从下排听起。'];break;
   }
   case '听戏':
   case '十音八乐':{
    const bells=id!=='听戏';
    const count=id==='十音八乐'?2:1;
    stages=count+1;
    const chimes=Array.from({length:count},(_,i)=>part((i-(count-1)*.5)*.369,H+.078,-.026,a=>{
      if(bells){
       // The test piece is raised 78 mm by its existing scene anchor.
       // Give that gap a physical plinth instead of visually floating over
       // the table; the moving group and its pose stay exactly as before.
       craftBevelBox(a,0,-.041,-.015,.279,.075,id==='十音八乐'&&i===0?.266:.194,.007,'timber',0x815938);
      }
      if(!bells){
       const r=.21;peg(a,0,.063,0,.244,r*.84,wood,r);peg(a,0,.303,0,.034,r,paper,r);
       for(let j=0;j<9;j++){const q=j*tau/9;peg(a,r*Math.cos(q),.233,r*Math.sin(q),.04,.018,amber)}
      }else if(id==='十音八乐'&&i===0){
       // Same four-string tabletop sample, with a timber back, a thinner
       // pale soundboard and darker hardwood where the strings attach.
       round(a,0,.117,0,.116,.081,.164,0x8e5732,low?12:18);
       craftBevelBox(a,0,.200,.003,.174,.035,.231,.008,'soundboard',0xd1a775);
       craftBevelBox(a,0,.223,.090,.107,.026,.032,.006,'timber',0x7d4a2d);
       a.rod([0,.148,-.094],[0,.292,-.365],.033,0x91603b,low?8:12);
       for(let j=0;j<4;j++){
        const s=j<2?-1:1,px=(j-1.5)*.021;
        a.rod([px,.235,.111],[(j-1.5)*.012,.298,-.344],.0035,paper,5);
        a.rod([s*.012,.292,-.313+j*.017],[s*.038,.292,-.313+j*.017],.0057,wood,5);
       }
      }else{
       const r=.105+i*.020;
       for(const s of [-1,1]){
        peg(a,s*.142,0,0,.409,.022,dark,.019,6);
        a.rod([s*r*.44,.232+r*.86,.014],[s*.066,.413,.003],.0042,0xbfac80,6);
       }
       craftBevelBox(a,0,.417,0,.337,.036,.041,.0045,'timber',0x9c6a45);
       gongPlate(a,0,.232,.012,r,low,true);
      }
    }));
    primary=part(.019,H+.332,.279,a=>{a.rod([.053,.026,-.058],[.053,-.013,-.254],.026,wood,6,.028);round(a,.053,-.014,-.263,.059,.052,.059,rust,10);});
    drive=(_t,e)=>{
     const p=state===0&&id!=='听戏'?0:Math.sin(e*10)*Math.exp(-3.9*e);
     primary.rotation.x=-p*.67;
     chimes.forEach((g,i)=>g.rotation.z=(i===state-1?p:0)*.152);
    };
    if(id==='听戏'){labels.push('敲一记鼓','再敲一记');words=['轻敲鼓面，听鼓声起落。','鼓槌落下，鼓声渐弱。'];cue=()=> 'drum'}
    else if(id==='云锣'){
     labels.push('试敲小锣','试敲中锣','试敲大锣','回到小锣');words=['回到静置状态，依次比较不同尺寸。','试敲小锣，听一声合成锣音。','中号锣片摇动，比较尺寸。','大号锣片摇动，听一听余音。'];cue=()=>state>0?'gong':null;
    }else{
     labels.push('试音：弦','试音：锣','结束试听');words=['两件道具归静。','听一声合成拨弦，和锣音区分。','锣响后，留意比拨弦更长的余音。'];cue=()=>state===1?'pipa':state===2?'gong':null;
    }
    break;
   }
   case '玉雕':{
    const q=part(0,H+.019,0,a=>a.box(0,0,0,.639,.044,.4,0xa9ceb3));
    primary=part(0,H+.212,-.014,a=>{
     peg(a,0,-.174,0,.073,.166,wood,.147);
     for(let i=0;i<18;i++){
      const p=i*tau/18,r=p+tau/18;
      const at=t=>[.153*Math.cos(t),.169+.148*Math.sin(t),0];
      a.rod(at(p),at(r),.03,i%3?0x8db292:0xb7d3ae,6,.029,false);
     }
    });
    drive=(t)=>{primary.rotation.y=yaw+1.31*t;q.scale.y=1+.168*t;};
    labels.push('转到侧光下','转回正面');words=['玉样正面朝前。','侧转后，边缘与正面的亮暗不同。'];break;
   }
   default:throw new Error('Missing craft '+id);
  }
  drive(0,0);
  const bench=WORKBENCHES[id];
  const spec={title,model,workbench:bench?.slice(0,2),position:[at[0],Y+1.65,at[1]],target:[target[0],Y+1.43,target[1]],radius:1.46,hint,
   label:()=>bench?.[2]??labels[state],
   activate(){
    state=(state+1)%stages;elapsed=0;
    const audio=cue?.();
    return audio?{message:words[state],audio}:words[state];
   }};
  movers.push(dt=>{elapsed+=dt;progress+=(Number(state!==0)-progress)*(1-Math.exp(-7.3*dt));drive(progress,elapsed)});
  if(bench?.[0]==='craft')movers.push(shelf(T,k.group,primary,center[0],Y+H,center[1],yaw+turn,bench[1]));
  interactions.push(spec);
  guides.push({position:spec.position,title:stationName??bench?.[2]??id,text:hint});
  audit.push({room:id,action:spec,center,Y,read:()=>[state,primary.rotation.x,primary.rotation.y,primary.rotation.z,primary.position.y,primary.scale.x]});
  return spec;
 }
 return {add,interactions,guides,audit,update(dt){for(const run of movers)run(dt)}};
}

function nameFor(id){
 return {米粉:'摊丝 · 晾晒',刻木:'试刀拓纹',茶寮:'提壶斟茶',莆仙戏:'戏冠轮廓',荔枝:'选果称重',书铺:'原创图谱',纸伞:'半成品',古建构件:'古建模型',泥塑:'泥坯塑形',香铺:'包装样品',听戏:'戏台节拍',玉雕:'玉坯雕刻',木雕:'圆雕',十音八乐:'弦与锣',云锣:'云锣试音',莆阳书房:'书房 · 展卷'}[id];
}
