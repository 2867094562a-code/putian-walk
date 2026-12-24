const dark=0x5c4235,wood=0x8c6347,light=0xb88e62,tile=0x8b8172,ivory=0xe6cf9e,red=0x9c5847,green=0x4c7467,trim=0xcdab7e;
const layout={
 米粉:['收束 · 称量',0],刻木:['试刀与拓纹',2],茶寮:['备水间',1],莆仙戏:['整理与上装',0],
 荔枝:['果篮与分拣',0],书铺:['版刻与藏书',1],纸伞:['撑骨与晾纸',1],古建构件:['柱梁拆装',0],
 泥塑:['泥坯分段架',2],香铺:['包装与收存',1],听戏:['舞台侧翼',2],玉雕:['原石与材样',2]
};
// These deeper display spaces are original exhibit designs, not measurements
// of shops on the real street. Floor, walls and props have authored metre sizes.
export function rearShop(k,caption,D,W,low){
 const {box,block,plaque,local,rod,orb,panel,flat}=k, [title,style]=layout[caption];
 box(0,3.239,0,W-.27,.129,.19,wood);
 for(const s of [-1,1]){
   const u=s*(W/2-(caption==='听戏'?.215:.514));
   box(u,1.495,0,.24,2.978,.258,wood);box(u,.146,0,.349,.292,.387,tile);
   block(u,0,.355,.393,3);
 }
 const bz=-D/2+.24,d=(D-5),z=bz+.56;
 // Threshold at the original wall line, not a blocking raised door sill.
 flat(0,.026,0,W-.31,.139,0xb19874);
 for(const a of [-1,1])flat(a*(W/2-.38),.022,bz*.5-.906,.332,-bz-1.812,tile);
 box(0,2.737,bz+.01,3.052,.423,.087,wood);
 panel('cloud',0,2.729,bz+.062,2.98,.394,4,1,style===2?0xb9a892:0xcbba9c);
 plaque(title,0,2.743,bz+.071,2.38,.329,'#ffe8c9','#453e36');
 function bench(x,v,w,h,g,c=wood){
   box(x,h-.044,v,w,.088,g,c);
   for(const a of [-1,1])for(const b of [-1,1])
     box(x+a*(w*.5-.084),(h-.08)/2,v+b*(g*.5-.063),.11,h-.08,.103,dark);
   block(x,v,w+.036,g+.034,h+.045);
 }
 function racks(x,v,W,h){
   for(const s of [-1,1])box(x+s*(W/2-.049),h/2,v,.093,h,.52,dark);
   for(const y of [.24,h*.494,h*.747,h])box(x,y,v,W,.059,.572,wood);
   box(x,h/2,v-.235,W,h,.071,light);block(x,v,W+.03,.61,h+.04);
 }
 const tool=(x,y,v,w=.43,c=tile)=>{
   rod([x,y,v-.11],[x+w*.61,y,v+.05],.028,dark,7);
   rod([x+w*.58,y,v+.047],[x+w,y,v+.12],.02,c,6,.007);
 };
 const mat=(x,v,w,d,c)=>flat(x,.022,v,w,d,c);
 const bundle=(x,y,v,l,r,c)=>{rod([x-l/2,y,v],[x+l/2,y,v],r,c,8);for(const s of [-1,1])rod([x+s*l*.27-.019,y,v],[x+s*l*.27+.019,y,v],r+.013,ivory,8);};
 const basket=(x,y,v,r,c)=>{
   rod([x,y,v],[x,y+.24,v],r*.686,c,12,r);
   for(const h of [.031,.112,.232])rod([x,y+h,v],[x,y+h+.027,v],r*(.73+h),trim,12);
   for(let j=0;j<12;j++){const a=j*Math.PI/6;rod([x+r*.7*Math.cos(a),y,v+r*.7*Math.sin(a)],[x+r*Math.cos(a),y+.24,v+r*Math.sin(a)],.015,style===2?wood:light,4);}
 };
 if(caption==='米粉'){
   bench(-1.88,z,2.21,.83,.75);
   for(let i=0;i<5;i++)bundle(-2.554+(i%2)*.924,.859+Math.floor(i/2)*.07,z+.21-i*.112,.641,.047,ivory);
   basket(1.89,0,z+.46,.465,light);block(1.89,z+.46,.93,.93,.32);
   box(2.24,1.02,bz+.025,1.52,1.273,.156,wood);
   for(let i=0;i<7;i++)rod([1.62,1.535-i*.142,bz+.15],[2.872,1.535-i*.142,bz+.15],.026,ivory,6);
 }else if(caption==='刻木'){
   bench(-2.067,z,1.89,.92,.78);
   for(let i=0;i<6;i++)tool(-2.553+i*.17,.945,z-.19+(i%3)*.153,.203);
   racks(2.21,bz+.44,1.76,1.93);
   for(let i=0;i<7;i++)box(1.527+i*.219,.391+(i%2)*.087,bz+.44,.159,.322+(i%2)*.166,.444,i%2?0xb78654:0xa27252);
 }else if(caption==='茶寮'){
   const v=z+.89;
   bench(2.208,v,1.655,.89,.81);
   for(let i=0;i<4;i++){const x=1.69+i*.322;orb(x,.997,v,.143,.112,.137,green,12,6);rod([x,1.06,v],[x,1.1,v],.081,light,10);}
   racks(-2.232,bz+.38,1.911,1.779);
   for(let i=0;i<6;i++)orb(-2.907+i*.252,1.023,bz+.40,.101,.139,.091,i%2?green:0x9f6f52,9,5);
   mat(0,-d*.61,2.94,d*.41,0xa28365);
 }else if(caption==='莆仙戏'){
   const z1=z+.20;
   for(const u of [-2.982,-1.558])box(u,1.224,z1,.12,2.448,.12,dark);
   box(-2.26,2.402,z1,1.639,.094,.103,dark);block(-2.28,z1,1.672,.56,2.46);
   for(let i=0;i<5;i++){const u=-2.804+i*.268;box(u,1.56,z1+.048,.229,1.532,.052,i%2?green:red);for(let y of [1.01,1.111])box(u,y,z1+.082,.216,.043,.018,trim);}
   bench(2.11,bz+.54,1.871,.81,.76);
   for(let i=0;i<4;i++)box(1.9+(i%2)*.394,.846+i*.075,bz+.59,.517,.077,.467,i%2?0xb96648:trim);
 }else if(caption==='荔枝'){
   for(const [x,v,r] of [[-2.54,z-.11,.47],[-1.71,z+.24,.35],[2.10,z+.13,.53],[2.63,z+1.01,.36]]){
      basket(x,.009,v,r,wood);block(x,v,r*2,r*2,.414);
      for(let i=0;i<(low?9:16);i++){const a=i*2.39,b=.71*r*Math.sqrt(i/17);orb(x+b*Math.cos(a),.272+(i%3)*.036,v+b*Math.sin(a),.049,.057,.046,i%2?0xa64e3c:0xc57151,7,5);}
   }
   bench(2.09,bz+.34,1.69,.75,.66);
   box(2.10,.818,bz+.327,.892,.135,.515,trim);
 }else if(caption==='书铺'||caption==='古建构件'){
   const isBook=caption==='书铺';
   racks(-2.103,bz+.41,2.421,2.138);
   bench(2.052,z+.44,1.837,.895,.799,isBook?wood:0x8c8d75);
   for(const [j,Y] of [.286,1.116,1.648].entries())for(let i=0;i<9;i++){
     const x=-3.066+i*.241,H=.164+.052*(i%4);
     box(x,Y+H/2,bz+.49,.171,H,.225,[light,green,red,tile][(i+j)%4]);
     box(x,Y+H/2,bz+.614,.118,.043,.014,ivory);
   }
   for(let i=0;i<3;i++)box(1.972+i*.238,.928+i*.019,z+.53,.594,.044,.451,i%2?ivory:trim);
   if(!isBook)for(let i=0;i<3;i++)box(1.619+.333*i,1.03,z+.139,.268,.127,.37,[trim,red,green][i]);
 }else if(caption==='纸伞'){
   // Cutaway canopy, edge-on paper shelves, bamboo ribs separately stored.
   const u=-2.135,v=z+.43;
   bench(2.178,bz+.43,1.94,.858,.71);
   for(let i=0;i<5;i++)box(1.775+i*.23,.893+i*.031,bz+.46,.57,.047,.497,ivory);
   rod([u,0,v],[u,2.46,v],.044,wood,7);block(u,v,.45,.45,2.48);
   for(let i=0;i<13;i++){
     const a=i*Math.PI/6.5,r=1.09;
     const point=[u+r*Math.cos(a),1.813,v+r*Math.sin(a)];
     rod([u,2.374,v],point,.024,trim,5);rod([u,1.645,v],point,.018,light,5);
     if(i<5) k.tri([u,2.374,v],point,[u+r*Math.cos(a+Math.PI/6.5),1.813,v+r*Math.sin(a+Math.PI/6.5)],ivory);
   }
 }else if(caption==='泥塑'||caption==='玉雕'){
   const jade=caption==='玉雕';
   racks(2.024,bz+.46,2.231,2.044);
   bench(-2.113,z+.38,1.983,.871,.854);
   for(let j=0;j<2;j++)for(let i=0;i<6;i++){
      const x=1.105+i*.362,y=.31+j*.779,c=(jade?[0x657668,0x8c9e8a,0xacbfaa]:[0xa0836e,0xb29070,0xb79a80])[(i+j)%3];
      box(x,y,bz+.521,.247,.038,.37,trim);orb(x,y+.122,bz+.52,.124,.104+(i%3)*.034,.137,c,7,5);
   }
   for(let i=0;i<4;i++)tool(-2.653+i*.238,.904,z+.29+(i%2)*.25,.236);
   orb(-1.511,.992,z+.425,.221,.111,.184,jade?green:0xaa896e,9,5);
 }else if(caption==='香铺'){
   racks(-2.169,bz+.437,1.883,1.953);
   bench(2.108,z+.5,1.838,.832,.774,0xb28e66);
   for(let j=0;j<3;j++)for(let i=0;i<3;i++)bundle(-2.516+i*.405,.298+j*.586,bz+.433,.365,.039,0xb49571);
   for(let i=0;i<4;i++)box(1.858+i*.17,.867+i*.031,z+.5,.492,.043,.364,i%2?ivory:light);
 }else{
   // Visitors can approach and read from the side gallery; the stage is solid.
   bench(-2.895,z+.65,.642,.827,1.326);
   for(let i=0;i<3;i++)box(-2.88,.859+i*.063,z+.56,.441,.061,.502,ivory);
   // Open right-side backstage access to the V9 illustrative percussion bench.
 }
 const detours={
   莆仙戏:[[-1.714,1.501],[-1.714,-2.602],[0,-2.602]],
   荔枝:[[-1.40,.675],[-1.20,-2.425]],
   纸伞:[[.65,.435],[.65,-3.165]],
   听戏:[[2.80,-.94]]
 };
 const deep=caption==='听戏'?[2.958,-1.943]:[0,Math.min(bz+.79,-1.54)];
 return {deep,style,side:detours[caption]??null};
}
