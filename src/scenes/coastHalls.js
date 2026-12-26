import {historicRoof} from './coastRoofV6.js';
import {mazuShaftAssembly} from './coastBakedArchitectureV18.js';
import {regalia} from './coastCarving.js';
// Meizhou's South-axis hall, reinterpreted at a reduced scale for this walk.
// The interior is OPEN geometry, not an image pasted onto the outside of a solid.
// Attribution and deliberate simplifications: docs/coast-v4.md.
const red=0xad3022,gold=0xe6a447,deep=0x5d2924,marble=0xddd5bb,slate=0x4d635e,viridian=0x27625e;

// A small original, seated, clothed court sculpture. Elliptical sections form the
// hems and shoulders, with separate crown, hanging bead strands, collar and sash.
function sculpture(k,x,y,z,scale,main,robe) {
 const {local,orb,rod,quad,box,low}=k;
 local(x,y,z,0,()=>{
  const s=scale,p=(u,h,v)=>[u*s,h*s,v*s],ball=(u,h,v,a,b,c,col,n=8,m=5)=>orb(...p(u,h,v),a*s,b*s,c*s,col,n,m);
  const bar=(a,b,r,c,q=r,n=6)=>rod(p(...a),p(...b),s*r,c,n,s*q,false);
  const slab=(u,h,v,a,b,c,col)=>box(...p(u,h,v),a*s,b*s,c*s,col);
  const skin=0xf5c684,hair=0x362622,shade=0x7d2c22,accent=0xf7cf70;
  function garment(bands,n=low?14:22){
   const at=([Y,U,V,A],i)=>{const a=i*Math.PI*2/n;return p(U*Math.cos(a),Y,A+V*Math.sin(a))};
   for(let j=1;j<bands.length;j++)for(let i=0;i<n;i++){
    const a=bands[j-1],b=bands[j];
    quad(at(a,i),at(b,i),at(b,i+1),at(a,i+1),b[4]);
   }
  }
  slab(0,.29,-.16,2.4,.51,1.34,shade);
  slab(0,1.42,-.75,2,.28+2.25,.25,shade);
  for(const t of [-1,1]){
   slab(t*.977,1.44,-.667,.144,2.53,.145,accent);
   ball(t*.977,2.795,-.666,.126,.184,.123,gold);
   slab(t*1.11,1.16,-.064,.194,.176,1.39,gold);
   slab(t*1.09,.812,.532,.147,.805,.15,shade);
  }
  // Layered hem folds forward over the knees, with a central brocade band.
  garment([[.06,1.04,.84,.27],[.14,1.074,.89,.26,gold],[.23,1.06,.87,.27,accent],[.94,.979,.806,.222,robe],[1.12,.87,.748,.179,robe],[1.29,.697,.488,-.01,robe],[1.86,.751,.505,-.016,robe],[2.16,.862,.479,-.036,robe],[2.325,.435,.387,-.024,gold],[2.4,.27,.25,-.011,accent]]);
  garment([[2.29,.23,.23,0],[2.53,.224,.24,.016,skin]]);
  for(const t of [-1,1]){
   bar([t*.68,2.04,-.006],[t*.753,1.371,.296],.293,robe,.365,10);
   ball(t*.73,1.412,.258,.36,.33,.396,robe);
   bar([t*.75,1.396,.38],[t*.303,1.485,.669],.355,robe,.256,10);
   bar([t*.393,1.468,.628],[t*.281,1.498,.693],.268,gold,.24,10);
   ball(t*.149,1.48,.736,.245,.102,.127,skin);
   bar([t*.537,2.23,.312],[0,1.824,.556],.066,gold);
   bar([t*.43,2.27,.361],[0,1.957,.52],.026,accent);
   for(let j=0;j<4;j++){
    const X=t*(.22+j*.201);
    bar([X,.176,.262+.895*Math.sqrt(1-X*X/1.125)],[X*.887,.939,.221+.81*Math.sqrt(1-X*X*.82)],.018,gold);
   }
   bar([t*.313,.155,1.124],[t*.194,1.058,.998],.043,accent);
  }
  if(main){
   bar([0,1.345,.821],[0,1.986,.69],.094,0xffdb94,.102,5);
   ball(0,2.00,.69,.106,.08,.105,accent);
  }
  for(const [h,v,r] of [[.59,1.105,.195],[1.005,1.028,.116],[1.74,.511,.094]]){
   ball(0,h,v,r,r,.048,gold);
   ball(0,h,v+.04,r*.68,r*.68,.03,viridian);
   ball(0,h,v+.062,r*.33,r*.33,.018,accent);
  }
  ball(0,2.933,-.141,.522,.588,.437,hair,16,10);
  ball(0,2.817,.063,.462,.538,.401,skin,low?18:26,low?12:17);
  for(const t of [-1,1]){
   ball(t*.442,2.775,.021,.061,.126,.067,skin);
   ball(t*.462,2.993,-.056,.058,.228,.072,hair);
   bar([t*.465,2.71,.045],[t*.486,2.46,.06],.018,accent);
   ball(t*.488,2.44,.061,.049,.093,.042,gold);
   for(const [h,d,r] of [[2.924,.061,.017],[2.83,-.016,.013]]){
    bar([t*.084,h,.46],[t*.199,h+d,.43],r,hair);
    bar([t*.199,h+d,.43],[t*.29,h+d+.015,.378],r,hair,.008);
   }
  }
  ball(0,2.75,.452,.047,.093,.051,0xeab776);
  ball(0,2.608,.44,.093,.024,.016,shade);
  ball(0,2.953,.461,.019,.027,.014,red);
  // Raised headdress. The compressed seated silhouette is intentionally non-photoreal.
  for(const [h,r,c] of [[3.197,.511,gold],[3.29,.476,red],[3.387,.461,accent],[3.489,.407,gold]])
   rod(p(0,h-.049,-.03),p(0,h+.062,-.03),r*s,c,14,(r-.02)*s);
  for(let i=-3;i<=3;i++){
   const h=3.463+.07*(3-Math.abs(i)),v=.417-i*i*.026;
   bar([i*.137,3.282,v],[i*.168,h,v],.049,accent);
   ball(i*.168,h,v,.083,.101,.07,accent);
   ball(i*.168,h,v+.064,.048,.057,.032,i%2?0xa82b23:0x266b59);
  }
  if(main){
   slab(0,3.783,.041,1.41,.1,1.11,gold);
   slab(0,3.844,.041,1.454,.06,1.15,0x972d20);
   slab(0,3.88,.041,1.472,.03,1.17,accent);
  }
  for(const t of [-1,1]){
   for(let i=0;i<(main?4:2);i++){
    const v=.241-i*.169,u=t*(main?.637:.515),top=main?3.762:3.328,end=2.363+i*.083;
    bar([u,top,v],[u,end,v],.012,accent);
    for(let j=0;j<6;j++)ball(u,end+(top-end)*j/6,v,.029,.041,.028,j%2?accent:0xb53e26,5,3);
   }
   if(!main)ball(t*.51,3.28,-.141,.216,.135,.186,gold);
  }
  regalia({ball,bar,slab,main,low});
 });
}
function hallRoof(k){
 const {low,box,panel,local,rod,orb,quad}=k;
 const lowerY=6.83,upperY=10.14;
 historicRoof(k,low,{y:lowerY,w:37.9,d:22.3,h:1.75,skirt:true,rich:true,tileRelief:true});
 box(0,8.876,-.13,27.61,2.38,12.76,0xe5d3b7);
 // The reddish roof skin is separate from closely spaced dark brackets
 // under the deep verandah. Keep the central sign sightlines entirely clear.
 for(const side of [-1,1])for(let i=-9;i<=9;i++){
   const x=i*1.91;if(!i||Math.abs(i)===1)continue;
   const z=8.91*side;
   box(x,6.389,z,.209,.514,1.79,0x62322a);
   for(const [w,y,h,d] of [[.556,6.21,.212,.694],[.817,6.372,.164,.922],[1.043,6.527,.129,1.119]]){
     box(x,y,z+.114*side,w,h,d,0x7d3b30);
     box(x,y+.06,z+.236*side,w*.85,.044,d*.9,0xc0ad94);
   }
   for(const edge of [-1,1]){
     rod([x+edge*.045,6.225,z+.541*side],[x+edge*.463,6.556,z+.761*side],.047,0xae8b64,5,.029,false);
     if(!low)orb(x+edge*.425,6.557,z+.671*side,.087,.063,.078,0x5a3830,6,3);
   }
 }
 for(const sign of [-1,1])local(0,0,sign*6.267,sign<0?Math.PI:0,()=>{
  for(let j=-10;j<=10;j++){
   const x=j*1.282;
   box(x,9.133,.19,.207,1.718,.237,0x743228);
   box(x,9.871,.355,.513,.176,.535,0x75382e);
   box(x,9.68,.37,.756,.152,.656,0x873f31);
   box(x,9.418,.397,.482,.149,.52,0xa05039);
   if(!low)box(x,9.29,.53,.231,.089,.311,0xc17a52);
  }
  box(0,8.31,.062,27.68,.238,.333,0x794133);
  box(0,9.927,.138,27.81,.223,.65,0x633125);
  panel('granite',0,8.868,.229,27.49,.847,13.21,1,0xeedbc0);
 });
 // The publicly documented upper facade also carries its own smaller
 // vertical hall tablet. This digital inscription uses type, not a tracing.
 // Mount the small vertical tablet at the outward upper bracket line,
 // so the lower eave/large inscription no longer masks it from the court.
 for(const x of [-.241,.241]){
   rod([x,9.41,6.55],[x,9.408,8.431],.042,0x64382b,6);
   rod([x,8.628,6.632],[x,9.401,8.392],.037,0x725240,6);
 }
 k.box(0,9.015,8.425,.735,1.46,.16,0x91673d);
 k.box(0,9.015,8.519,.631,1.361,.027,0x442d28);
 if(k.THREE&&typeof document!=='undefined'){
   const T=k.THREE,c=document.createElement('canvas');c.width=128;c.height=272;
   const q=c.getContext('2d');
   if(q){
     q.fillStyle='#412d27';q.fillRect(0,0,128,272);
     q.strokeStyle='#e2aa66';q.lineWidth=2;q.strokeRect(4,4,120,264);q.strokeRect(10,11,108,250);
     q.fillStyle='#f6d69d';q.textAlign='center';q.textBaseline='middle';
     q.font='600 64px "STKaiti","KaiTi","Noto Serif CJK SC",serif';
     for(const [i,g] of [...'天后宮'].entries())q.fillText(g,64,62+i*74);
     const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
     const tab=new T.Mesh(new T.PlaneGeometry(.631,1.361),new T.MeshBasicMaterial({map:tex}));
     tab.position.set(0,12.015,-6.464);tab.name='天后宫 · 上檐竖匾';k.group.add(tab);
   }
 }
 historicRoof(k,low,{y:upperY,w:33.24,d:18.91,h:4.13,rich:true,tileRelief:true});
 // Four existing stone columns; same base/cap and safe blocker.
 // The shafts now receive the sculpted granite from the real V18 bake.
 const positions=[];
 for(const side of [-1,1])for(const w of [1.71,5.61]){
  const x=side*w,z=7.83;
  box(x,.119,z,.65,.232,.649,0xa39e8b);
  rod([x,.212,z],[x,.367,z],.314,0xb3aa94,10,.243);
  rod([x,6.278,z],[x,6.401,z],.281,0xbcb19a,9,.291);
  for(let j=0;j<2;j++)rod([x,.38+.101*j,z],[x,.421+.101*j,z],.283-j*.017,0xd0c3ac,10,.27-j*.017);
  positions.push([x,z,side*(w>3?.44:.12)]);
  k.block(x,z,.647,.647,6.56);
 }
 if(!mazuShaftAssembly(k,positions,3,-15))for(const [x,z] of positions)
  rod([x,.367,z],[x,6.402,z],.237,0xb2aa96,low?12:18,.211);

}
export function assemblyHall(k) {
 const {box,rod,orb,panel,plaque,paving,flat,local,block,lantern,column,low}=k;
 // Local origin is the centre of the raised floor. World centre (0, 3, -15).
 // Seven bays; the central portal and two flanking leaves open into the same hall.
 const side=13.12,back=-7.02;
 box(0,3.65,back,26.35,7.3,.32,red);block(0,back,26.35,.35,8);
 for(const s of [-1,1]){
  box(s*side,3.65,-.99,.32,7.3,12.37,red);block(s*side,-.99,.34,12.37,8);
  local(s*(side+.167),0,-1.01,s*Math.PI/2,()=>{
   panel('brick',0,3.46,0,12.22,6.79,6,3.45);
   panel('granite',0,.47,.02,12.27,.91,6,.45);
   for(let j=-2;j<=2;j++){
    panel('wood',j*2.35,3.59,.05,1.91,3.48,1.77,1.4);
    panel('lattice',j*2.35,3.74,.073,1.6,2.84,1.75,3.1);
   }
  });
  local(s*(side-.172),0,-1,-s*Math.PI/2,()=>{
   panel('wood',0,3.63,0,12.12,7.25,8,2);
   for(let j=-2;j<=2;j++){
    const xx=j*2.41;
    panel('lattice',xx,4.77,.035,1.96,2.67,2.27,3.2);
    panel('cloud',xx,1.94,.053,2.04,1.78,1,1);
   }
   panel('cloud',0,3.139,.062,12.11,.45,10,1);
  });
 }
 local(0,0,back-.166,Math.PI,()=>{
  panel('brick',0,3.65,0,26.19,7.1,13.2,3.47);
  for(let j=-3;j<=3;j++)panel('lattice',j*3.64,3.53,.02,2.68,3.47,2.37,3.1);
  panel('granite',0,.447,.021,26.3,.87,13,.44);
 });
 for(let i=-3;i<=3;i++){
  const px=i*3.72,open=i===0||Math.abs(i)===2;
  box(px,5.63,5.12,3.72,3.53,.234,red);
  panel('lattice',px,5.46,5.25,3.3,2.36,3.53,2.21);
  panel('cloud',px,4.115,5.276,3.48,.32,4,1);
  if(open){
   for(const s of [-1,1]){
    const x=px+s*1.663;
    box(x,1.955,5.12,.388,3.91,.37,deep);block(x,5.12,.4,.39);
    box(x,1.961,5.33,.224,3.859,.07,red);
    local(px+s*1.39,0,4.426,-s*Math.PI/2,()=>{
     box(0,1.875,0,1.53,3.75,.123,deep);block(0,0,1.54,.145);
     panel('wood',0,1.87,.073,1.431,3.58,1,2);
     for(const y of [.34,1.38,2.37,3.48])box(0,y,.102,1.49,.082,.04,gold);
     orb(-s*.532,1.315,.17,.081,.083,.07,gold);
    });
   }
  }else{
   box(px,1.96,5.1,3.73,3.92,.309,deep);block(px,5.1,3.73,.34);
   panel('wood',px,1.94,5.264,3.4,3.8,2.8,2);
   panel('cloud',px,.7,5.274,3.33,.93,3,1);
   panel('lattice',px,2.46,5.276,3.31,2.32,3.41,2.3);
   for(let j=-4;j<=4;j++)box(px+j*.34,2.48,5.305,.055,2.36,.06,0xdf9553);
   panel('lattice',px,2.34,4.936,3.21,2.67,3,2);
  }
 }
 for(let i=-3.5;i<=3.5;i++){
  const x=i*3.72;
  if(Math.abs(i)>2){
   rod([x,.16,7.24],[x,6.64,7.24],.246,0xc5b6a1,11,.221);
   box(x,.136,7.24,.736,.271,.74,0xa29d87);
   box(x,6.43,7.24,.584,.302,.634,deep);
   block(x,7.24,.78,.79);
  }else if(Math.abs(i)===1.5){
   // Inner timber pillars remain behind the carved pair at the outer eave.
   column(x,0,6.46,6.56,.239,true);block(x,6.46,.78,.78);
  }
  else if(Math.abs(i)===.5){
   // The inner pair defines the central bay without entering the three
   // door lanes. Align with the capitals at the front eave.
   column(x,0,7.24,6.56,.22,true);block(x,7.24,.69,.70);
  }
  if(Math.abs(i)>1)column(x,0,-1.97,6.56,.279),block(x,-1.97,.91,.91);
  box(x,6.77,-.32,.414,.64,17.92,deep);
 }
 for(let i=-3;i<=3;i++)if(i!==0)lantern(i*3.72,5.07,7.36,1.87);
 box(0,6.79,7.27,30.74,1.04,.91,red);
 panel('cloud',0,6.73,7.738,30.62,.781,23,1);
 // The inscription sits on the face of the gate beam. Clamps are
 // physically attached to the lintel and the letter plane is ahead of the
 // foremost carved pillars. This is not a floating name tag.
 const plaqueY=6.035,plaqueZ=8.656,plaqueW=4.61,plaqueH=1.24;
 for(const x of [-1.17,1.17]){
   box(x,6.506,8.141,.123,.149,.987,0x723829);
   box(x,6.592,8.566,.143,.371,.181,0xab7241);
   rod([x,6.495,7.752],[x,6.724,8.586],.067,0x8e5c38,6,.044);
   orb(x,6.70,8.667,.083,.061,.041,0xe3bd79,7,5);
 }
 plaque('敕封天后宫',0,plaqueY,plaqueZ,plaqueW,plaqueH,'#ffe7a4','#382d27');
 // Overhead caisson grid is visible looking up. Warm floor and framed processional carpet.
 for(let z=-6;z<6;z+=2.76){
  box(0,6.68,z,26.5,.51,.28,red);
  panel('cloud',0,6.68,z+.15,26.32,.397,18,1);
 }
 // 01-085 is a material/craft reference, not a confirmed view inside
 // this particular hall. Borrow the stacked dark beams, inset gilt trim
 // and small pendant joinery without importing its shrine or inscriptions.
 const walnut=0x45302a,brown=0x593b2e,gild=0xa58351,pale=0xd9b678,tint=0x586153;
 const soffitFront=-2.83,soffitBack=-5.85;
 for(let i=-5;i<=5;i++){
   const x=i*1.119;
   box(x,6.134,(soffitFront+soffitBack)*.5,.117,.274,soffitFront-soffitBack,walnut);
   if(i<5)box(x+.56,6.238,(soffitFront+soffitBack)*.5,1.041,.083,soffitFront-soffitBack,0x392923);
 }
 for(let i=0;i<4;i++){
   const z=soffitFront-i*1.004,dz=.215;
   box(0,6.006,z,11.44,.201,dz,walnut);
   box(0,5.922,z+.111,11.45,.045,.093,gild);
   panel('cloud',0,6.033,z+.112,11.25,.134,12.7,.67,0x8c774d);
   for(let j=-5;j<=5;j++){
     const x=j*1.119;
     box(x,5.842,z,.653,.103,.313,brown);
     box(x,5.756,z,.448,.081,.327,walnut);
     box(x,5.723,z+.178,.355,.043,.076,gild);
     if((i+j)%2===0&&Math.abs(j)>=1){
       rod([x,5.733,z],[x,5.569,z],.031,0x967144,5,.034,false);
       orb(x,5.518,z,.068,.087,.068,pale,low?5:7,3);
     }
     if(!low&&j<5){
       const knot=(t,dx)=>[x+.562+dx*.53*Math.sin(t*Math.PI),5.961-.12*Math.sin(t*Math.PI),z+.118];
       for(const dx of [-1,1])for(let u=0;u<3;u++)
         rod(knot(u/3,dx),knot((u+1)/3,dx),.02,u===1?tint:gild,4,.015,false);
     }
   }
 }
 // Walk-in bay: settle the eye from bright stone into the dark
 // timber rhythm under the 7-bay hall. This restrained bracket sample
 // adapts verified craft/finish, not an asserted reconstruction of a ceiling.
 const bracketRed=0x6e3d31,bracketTop=0x9a6f45,woodSeam=0x3f3028;
 for(const z of [-1.025,1.73,4.48]){
   box(0,6.42,z,11.02,.405,.328,walnut);
   box(0,6.139,z,10.94,.188,.243,bracketRed);
   box(0,6.031,z+.13,10.88,.059,.074,bracketTop);
   for(let i=-4;i<=4;i++){
     const x=i*1.196;
     box(x,5.984,z,.172,.349,.32,bracketRed);
     for(const [w,y,d,c] of [[.339,5.946,.389,walnut],[.499,6.077,.383,brown],[.657,6.214,.427,bracketRed]]){
       box(x,y,z,w,.087,d,c);
       box(x,y-.029,z+.219,w*.94,.034,.048,bracketTop);
     }
     for(const side of [-1,1]){
       const u=x+side*.24;
       rod([x,5.853,z+.148],[u,6.114,z+.227],.029,woodSeam,5,.021,false);
       orb(u,6.114,z+.228,.044,.043,.033,0x9d764d,6,3);
     }
   }
 }
 // The annexed altar arch is a decorated surround only. No added doors,
 // walls or floor; the model figures and ritual stations remain V7 assets.
 for(const side of [-1,1]){
   const x=side*2.756,z=-3.375;
   box(x,5.436,z,.448,.789,.276,walnut);
   box(x,5.385,z+.157,.438,.098,.061,gild);
   box(x,5.328,z+.177,.334,.048,.067,tint);
   for(let i=0;i<4;i++){
     const h=5.443+i*.096,U=side*(2.76-.122*i);
     box(U,h,z+.04,.514+i*.121,.074,.318,brown);
     box(U,h+.034,z+.207,.483+i*.119,.029,.054,gild);
   }
 }
 for(let i=-10;i<10;i++)for(let j=-6;j<=3;j++)
  paving((i+.5)*1.3,.016,(j+.5)*1.21,1.294,1.198,(i+j)%2?0x9e7752:0xb78a5e);
 flat(0,.021,2.029,3.52,6.17,0x8e291c);
 for(const s of [-1,1])for(const x of [1.587,1.685])flat(s*x,.025,2.029,.026,6.17,0xf1ba65);
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const x=s*(2.15+i*3.6);
  lantern(x,4.95,1.55,1.26);rod([x,5.64,1.55],[x,7.18,1.55],.024,gold,5);
 }
 // The central seated Mazu is flanked only by the two women named in the temple guide.
 // The actual side shrines contain more figures; this small interpretation omits them.
 panel('wood',0,3.46,-6.84,25.9,6.81,10.2,3);
 for(let i=-4;i<=4;i++)panel('cloud',i*2.842,6.11,-6.779,2.78,.728,2,1);
 for(const s of [-1,1])for(let i=0;i<14;i++){
  const x=s*(7.571+i*.344);
  if(!i)box(s*9.811,2.931,-6.638,5.39,4.96,.28,0x60271c);
  for(let j=0;j<11;j++){
   const y=.891+j*.399;
   if(!low||j%2===0)orb(x,y,-6.412,.118,.14,.074,j%2?0xf9df93:0xffae4d,5,3);
  }
 }
 for(let j=-1;j<=1;j++){
  const main=!j,x=j*4.82,z=main?-4.21:-4.7,a=main?1.19:.837;
  local(x,0,z,0,()=>{
   for(const [y,w,h,d,c] of [[.21,4.52,.42,3.54,deep],[.486,4.68,.161,3.61,gold],[.74,4.3,.38,3.28,red],[.98,4.37,.135,3.34,gold]])box(0,y,0,w,h,d,c);
   block(0,0,4.65,3.62,6);
   panel('cloud',0,.746,1.659,4.23,.346,6,1);
   const h=main?3.88:3.11,r=main?2.16:1.75;
   rod([0,h,-1.33],[0,h,-1.25],r,0xad6d32,36);
   rod([0,h,-1.24],[0,h,-1.21],r*.95,0x80362a,36);
   for(let i=0;i<32;i++){
    const t=i*Math.PI/16,u=Math.sin(t),v=Math.cos(t);
    rod([u*r*.64,h+v*r*.64,-1.2],[u*r*.912,h+v*r*.912,-1.2],.051,gold,4,.026,false);
   }
   sculpture(k,0,1.056,.016,a,main,main?0xc13623:j<0?0x497769:0xb44a2c);
   if(!main)plaque(j<0?'陈靖姑':'钱四娘',0,1.042,1.81,1.19,.37);
  });
 }
 box(0,.99,-1.63,5.83,.24,1.216,deep);block(0,-1.63,5.88,1.34,2);
 panel('cloud',0,.912,-1.012,5.71,.186,6,1);
 for(const t of [-1,1]){
  for(const n of [-1,1])box(t*2.55,.47,-1.661+n*.411,.145,.94,.145,deep);
  rod([t*2.36,1.111,-1.644],[t*2.36,1.618,-1.644],.208,gold,10,.149);
  rod([t*2.36,1.612,-1.644],[t*2.36,2.223,-1.644],.125,0xd83722,10);
  orb(t*2.36,2.308,-1.644,.049,.13,.049,0xffdc77);
  for(let i=0;i<4;i++)orb(t*1.38+.211*(i%2),1.229+Math.floor(i/3)*.131,-1.54+.161*(i%3),.121,.122,.121,0xd27628);
 }
 orb(0,1.36,-1.674,.44,.287,.346,0x99753f,13,6);
 rod([0,1.568,-1.674],[0,1.623,-1.674],.417,gold,14);
 for(const t of [-1,0,1])rod([t*.04,1.616,-1.677],[t*.104,2.016,-1.677],.019,red,4);
 hallRoof(k);
}
