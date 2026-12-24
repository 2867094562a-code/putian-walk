// Relief masters. Coordinates are in units of the end-grain radius;
// the distance to each ridge drives the depth of the actual cut.
export const motifs = '古谯楼 石拱门 红砖花窗 莆仙戏台 油纸伞 南琶 云锣 丹皮鼓 轧筝 莆仙戏角色小像 湄洲帆船 天后殿屋脊 释迦文佛塔 南少林山门 九鲤湖双瀑 木兰陂闸墩 荔枝串 文旦柚 龙眼枝 兴化米粉篓'.split(' ');
const {abs:A,hypot:H,sin:S,cos:C,max,min}=Math;
const sat=x=>max(0,min(1,x));
export function relief(n,x,y){
 const X=A(x),Y=A(y),r=H(x,y);
 let h=.085*sat(1-A(r-.86)/.038);
 function line(x1,y1,x2,y2,w=.04,z=.16){
   const u=x2-x1,v=y2-y1,t=sat(((x-x1)*u+(y-y1)*v)/(u*u+v*v||1));
   h=max(h,z*sat(1.35-H(x-x1-u*t,y-y1-v*t)/w));
 }
 function oval(cx,cy,a,b,z=.17){h=max(h,z*Math.sqrt(sat(1-((x-cx)/a)**2-((y-cy)/b)**2)))}
 function rect(cx,cy,a,b,z=.12){h=max(h,z*sat(1+min(a-A(x-cx),b-A(y-cy))*22))}
 function roof(c,a){
  const v=c+.115*(X/a)**3;
  if(X<a)rect(0,v+.11*(1-X/a),a,.075,.22);
  line(-a,c+.13,0,c+.24,.04,.15);line(0,c+.24,a,c+.13,.04,.15);
 }
 function post(a,t,b,w=.046){line(-a,t,-a,b,w);line(a,t,a,b,w)}
 switch(n){
  case 0: rect(0,-.35,.57,.17);if(H(x,min(0,.35+y)+max(0,.35+y))<.136||y<-.35&&X<.136)h=0;
   post(.45,-.17,.28);post(.22,-.17,.28);roof(.18,.63);roof(.39,.45);rect(0,.03,.143,.08,.21);break;
  case 1: if(y>-.54&&y<.46&&X<.56)h=max(h,.17*sat((y>-.16?H(x,y+.16):X)*24-7));if(y>-.16)h=max(h,.24*sat(1-A(H(x,y+.16)-.39)/.065));post(.39,-.16,-.54,.07);break;
  case 2: if(r<.69)h=max(h,.14*sat(1.5-2.55*min(A(S(12*(x+y))),A(S(12*(x-y)))))); h=max(h,.22*sat(1-A(r-.69)/.045));break;
  case 3: roof(.27,.71);post(.54,-.43,.26,.075);rect(0,-.46,.6,.08);for(let i=0;i<3;i++)post(.36+i*.052,.24,-.25-i*.052,.035);oval(0,.11,.22,.075);break;
  case 4: if(X<.72&&y>.084&&y<.56-X**1.7*.81)h=.12;
   for(let i=-3;i<=3;i++)line(0,.57,i*.236,.08,.025,.18);
   line(0,.64,0,-.51);line(0,-.51,.14,-.51);break;
  case 5: oval(0,-.26,.32,.42);oval(0,-.06,.21,.41);rect(0,.39,.067,.28);line(0,.62,-.11,.69);for(let i=-1;i<=1;i++)line(i*.065,-.41,i*.047,.57,.02,.235);rect(0,-.41,.15,.041,.25);break;
  case 6: post(.48,.5,-.52);line(-.57,.54,.57,.54);for(let i=0;i<10;i++)oval(i===0?0:((i-1)%3-1)*.295,.386-Math.ceil(i/3)*.26,.124,.116,.212);break;
  case 7: rect(0,-.04,.47,.18);oval(0,.15,.49,.143,.23);post(.32,-.21,-.57);line(-.43,.58,.18,.14,.033,.26);line(.43,.58,-.18,.14,.033,.26);break;
  case 8: rect(0,0,.69,.22,.1);for(let i=-3;i<=3;i++)line(-.64,i*.066,.64,i*.066,.019,.17);line(-.29,.58,.31,-.44,.042,.24);post(.49,-.24,-.36);break;
  case 9: oval(0,.18,.226,.25,.235);oval(0,-.31,.3,.36);for(let i=-2;i<=2;i++)oval(i*.16,.59-i*i*.048,.107,.11);line(-.48,-.41,-.18,-.08,.11);line(.48,-.41,.18,-.08,.11);if(H(X-.086,y-.196)<.036)h=.06;break;
  case 10: if(y<-.16&&y>-.41&&X<.72+(y+.16)*.97)h=.15;
   line(-.08,-.21,-.08,.69);if(y>-.074&&y<.58&&x>-.02&&x<(.63-y)*.87)h=.21-.12*x;
   line(-.12,.52,-.54,-.09);line(-.54,-.09,-.13,-.09);break;
  case 11: if(X<.74)rect(0,-.27+.42*(X/.74)**4,.74,.085,.22);
   for(let s of [-1,1]){line(s*.18,-.24,s*.45,.32);line(s*.45,.32,s*.24,.17);oval(s*.45,.36,.103,.09)}oval(0,.07,.14,.15);break;
  case 12: for(let i=0;i<5;i++){rect(0,-.51+i*.235,.264-i*.024,.12);roof(-.47+i*.235,.41-.037*i)}line(0,.51,0,.76);break;
  case 13: post(.52,.19,-.38,.07);post(.227,.37,-.53,.066);roof(.35,.43);roof(.058,.71);rect(0,.217,.17,.085,.248);break;
  case 14: for(let s of [-1,1]){oval(.44*s,.13,.26,.425,.106);for(let k=0;k<4;k++)line((.17+.044*k)*s,.42-.1*s,(.073+.077*k)*s,-.43,.026,.203)}
   oval(0,-.45,.59,.12);break;
  case 15: line(-.7,.16,.7,.16,.077);for(let i=-2;i<=2;i++){rect(i*.271,-.034,.066,.39);oval(i*.271,.334,.069,.073)}for(let i=0;i<2;i++)line(-.45,-.49-.11*i,.45,-.49-.11*i,.035);break;
  case 16: line(0,.62,.1,.07);oval(.21,.46,.28,.094);oval(-.235,.38,.24,.11);
   for(const [a,b] of [[-.22,.06],[.19,.082],[0,-.24],[.3,-.319],[-.31,-.338]])oval(a,b,.221,.23,.20+.026*C(x*68)*C(y*54));break;
  case 17: oval(0,-.171,.488,.48,.244);oval(0,.123,.348,.335,.203);line(0,.36,.089,.6);oval(.255,.531,.24,.088);break;
  case 18: line(-.54,.475,.57,-.144);line(-.156,.249,-.23,-.35);oval(-.35,.51,.277,.112);oval(.18,.272,.267,.09);for(let i=0;i<7;i++)oval(-.39+(i%4)*.261,-.085-.261*Math.floor(i/4)+.09*C(i),.132,.136,.204);break;
  case 19: if(y<.04&&y>-.45&&X<.605+.395*y)h=.137+.032*C(64*y)*S(64*x);
   for(let i=0;i<7;i++)oval((i-3)*.136,.068,.133,.38-.026*A(i-3),.181+.035*S(75*x+y*2));
   rect(0,.055,.638,.047,.244);break;
 }
 return h;
}
