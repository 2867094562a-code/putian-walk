// Granite portrait of the Meizhou hilltop figure, carved in one surface.
// Low-angle reference and diadem detail https://www.sohu.com/a/194150312_291951
// The lip seam, both lids and brow are part of the same manifold as the
// cheek. This keeps the gaze stable as the visitor goes under the figure.
const g=(x,r)=>Math.exp(-((x/r)**2));
const limit=x=>Math.min(1,Math.max(0,x));
const soften=x=>{x=limit(x);return x*x*(3-2*x)};

export function interpolate(rows,t){
   const a=limit(t)*(rows.length-1),i=Math.min(rows.length-2,Math.floor(a)),u=a-i;
   const p=rows[Math.max(0,i-1)],q=rows[i],r=rows[i+1],s=rows[Math.min(rows.length-1,i+2)];
   return q.map((v,j)=>v+.5*u*((r[j]-p[j])+u*(2*p[j]-5*v+4*r[j]-s[j]+u*(3*v-3*r[j]+s[j]-p[j]))));
 }

// Local metres, +Y up and +Z towards the steps. Maintain the crown seat
// at Y=11.80 and overlap the neck inside the lower jaw. The face has a
// broad zygomatic arc above a rounded, receding chin, seen from below.
// Compare https://www.mazuorigin.com/en/global-mazu and the low angle
// https://www.145758.com/?a=index&aid=2211&c=View&m=home .
const contour=[
 [.029,.078,.365],[.247,.339,.39],[.394,.447,.398],[.501,.527,.365],
 [.589,.59,.321],[.651,.648,.273],[.701,.697,.234],[.739,.732,.205],
 [.763,.752,.186],[.777,.769,.168],[.78,.783,.156],[.776,.792,.149],
 [.769,.799,.143],[.758,.791,.14],[.741,.786,.131],[.73,.78,.121],
 [.714,.763,.099],[.661,.724,.105],[.53,.633,.092],[.33,.486,.061],[.06,.127,.055]
];
// Allocate samples to the front half of the face, with denser rows at
// the lip line, base of the nose, lid margins and brows.
const longitudes=[0,.112,.202,.304,.407,.512,.618,.749,.978,1.506,2.305,Math.PI].map(a=>[a]);
const latitudes=[0,.066,.126,.18,.214,.236,.252,.27,.305,.339,.356,.38,
 .427,.47,.492,.51,.528,.549,.573,.597,.621,.684,.76,.856,1].map(a=>[a]);
// Share the exact meridians of the eyelids, brows and lips between the
// sculpt and the painted finish. p is the unsigned distance from the axis.
export function portraitCurves(p){
 const along=limit((p-.083)/.57);
 const arch=Math.sin(Math.PI*along);
 const brow=.184+.06*arch-.031*along;
 const taper=soften((p-.073)/.091)*soften((.662-p)/.216);
 const s=limit((p-.132)/.422),sin=Math.sin(Math.PI*s);
 const rim=soften((p-.119)/.055)*soften((.596-p)/.087);
 const line=.004+.014*s;
 const upper=line+.026*sin+.001*Math.sin(s*2*Math.PI);
 const lower=line-.022*sin;
 const mouth=-.417+.013*(p/.223)**2+.006*g(p-.058,.053);
 return {brow,taper,sin,rim,line,upper,lower,mouth};
}
export function portraitResolution(low,paint,main=true){
 if(!paint)return low?[144,120]:[204,178];
 if(main)return low?[94,82]:[138,126];
 return low?[68,62]:[90,86];
}
// A standing carved figure is mostly seen from the steps. Let the upper
// lid shelter a recessed slit, and let the cheek turn into the mouth rather
// than drawing a smile onto its surface. These cuts do not affect the hall.
function summitFace(x,y,z,cos,p,h,face){
 const cheeks=g(p-.407,.246)*g(h+.159,.242);
 let relief=.079*cheeks+.056*g(p,.31)*g(h+.411,.207);
 relief+=.069*g(p,.278)*g(h+.648,.163)+.024*g(p-.567,.208)*g(h+.009,.416);
 let shade=1-.097*g(p-.577,.22)*g(h-.22,.26);
 const a=limit((p-.071)/.567),arch=Math.sin(Math.PI*a);
 const bow=h-(.16+.077*arch+.014*a);
 const tail=soften((p-.068)/.091)*soften((.639-p)/.186);
 relief+=.039*g(p-.296,.313)*g(h-.203,.146);
 relief+=tail*(.036*g(bow-.014,.07)+.016*g(bow-.002,.014)-.012*g(bow+.015,.019));
 shade-=tail*(.225*g(bow+.013,.019)+.055*g(bow+.04,.05));

 // Short inner corner, arched upper lid and a fine turned-up outer corner.
 const t=limit((p-.132)/.424),sin=Math.sin(Math.PI*t);
 const rim=soften((p-.103)/.064)*soften((.557-p)/.074);
 const line=.003+.025*t;
 const top=h-(line+.048*sin+.005*Math.sin(2*Math.PI*t));
 const bottom=h-(line-.006*sin);
 const opening=rim*soften((bottom+.011)/.022)*soften((.012-top)/.022);
 const pupil=soften((.058-Math.hypot(p-.322,h-line-.031))/.029);
 relief+=.056*g(p-.326,.19)*g(h-.071,.084)-.026*g(p-.302,.226)*g(h-.113,.133);
 relief+=rim*(.034*g(top-.025,.033)+.008*g(top-.009,.012)-.003*g(top-.082,.02)+.006*g(bottom+.023,.024));
 relief-=opening*(.014-.007*pupil);
 shade-=.068*g(p-.326,.194)*g(h-.035,.095);
 shade-=rim*(.218*g(top+.006,.015)+.063*g(bottom,.014))+opening*(.148+.329*pupil);

 // A narrow ridge spreads into the tip and two low planes at the nostrils.
 const ridge=.109*g(p,.121)*g(h+.052,.291)+.046*g(p,.086)*g(h+.139,.159);
 const bulb=.09*g(p,.101)*g(h+.218,.083)+.022*g(p,.052)*g(h+.264,.054);
 const wing=.061*g(p-.118,.059)*g(h+.213,.058);
 const cut=g(p-.099,.037)*g(h+.253+.144*(p-.105),.016);
 const groove=g(p-.17-.011*g(h+.229,.037),.017)*g(h+.236,.052);
 relief+=ridge+bulb+wing-.018*cut-.011*groove;
 relief+=.012*g(p,.052)*g(h+.291,.05)+.008*g(p-.051,.04)*g(h+.316,.059);
 shade-=.435*cut+.136*groove+.036*g(p-.123,.062)*g(h+.248,.031);

 // Three planes meet at the lip line. Drop both peaks into the hollow
 // beside the mouth. A short return under the lower lip catches the light.
 const w=soften((.214-p)/.107),q=limit(p/.224);
 const seam=h-(-.425+.008*q*q+.0032*g(p-.068,.044));
 const peak=.028+.004*g(p-.063,.04)-.019*q*q;
 const upper=(.042+.005*g(p-.069,.051))*g(seam-peak,.029);
 const lower=.051*g(seam+.039-.026*q*q,.04);
 relief+=w*(upper-.012*g(seam,.014))+lower*soften((.182-p)/.121);
 relief-=.011*g(p,.164)*g(seam+.097,.035)+.012*g(p-.18,.041)*g(seam,.042);
 shade-=.598*g(seam,.014)*soften((.211-p)/.05)+.148*w*g(seam-.023,.029);
 shade-=.144*g(p-.179,.033)*g(seam,.031)+.12*g(p,.136)*g(seam+.096,.024);
 const bounce=.776*g(p,.079)*g(h+.27,.058)+.134*g(p,.166)*g(seam+.06,.046);
 const turn=.81+.19*soften((cos-.09)/.51);
 return [x,y,z+face*relief,turn+(shade-1+bounce)*face];
}
export function carvePortrait(patch,low,pale,paint=false,main=true){
 const [n,m]=portraitResolution(low,paint,main);
 patch(n,m,(u,t)=>{
  const theta=(u<=.5?1:-1)*interpolate(longitudes,2*Math.min(u,1-u))[0];
  const v=interpolate(latitudes,t)[0];
  const y=10.153+2.163*v,[r,d,z]=interpolate(contour,v);
  const cos=Math.cos(theta),x=r*Math.sin(theta),p=Math.abs(x)/.934;
  const h=(y-11.239)/(y<11.239?1.16:1);
  // Lift the underside of the jaw towards the ear. Behind it, the head
  // curls back into the neck, keeping the silhouette continuous in profile.
  const jaw=.068*g(y-10.153,.206)+.098*g(y-10.46,.292)*soften((p-.232)/.542);
  const f=z+d*cos;
  const rise=paint?jaw:jaw+.032*g(y-10.24,.21)*(1-cos);
  if(cos<=.09)return [x,y+rise,f,.81];
  const face=soften((cos-.09)/.61);
  if(!paint)return summitFace(x,y+rise,f,cos,p,h,face);
  let shade=1;
  const cheeks=g(p-.444,.252)*g(h+.164,.257);
  let relief=.069*cheeks+.052*g(p,.392)*g(h+.416,.237);
  relief+=.063*g(p,.284)*g(h+.647,.147);
  relief+=.022*g(p-.567,.208)*g(h+.009,.416);
  // The temple falls away beyond the cheekbone. The arch grows out of
  // the bridge of the nose and tapers to a fine tail above the outer lid.
  const {brow,taper,rim,line,upper,lower,mouth}=portraitCurves(p);
  const bow=h-brow;
  relief+=.031*g(p-.312,.304)*g(h-.21,.15);
  relief+=taper*(.011*g(bow,.066));
  shade-=taper*(.03*g(bow,.024));
  // A continuous almond cut with a sheltered pupil. The tail leaves
  // the lower lid first so no long black ring appears in an upshot.
  const top=h-upper,bottom=h-lower;
  const eye=soften((bottom+.009)/.018)*soften((.01-top)/.017)*rim;
  const gaze=soften((.058-Math.hypot(p-.334,h-line-.015))/.027);
  relief-=.017*g(p-.33,.229)*g(h-.095,.117);
  relief+=.038*g(p-.34,.175)*g(h-.044,.091);
  relief+=rim*(.013*g(top-.022,.031)-.005*g(top-.075,.023)+.006*g(bottom+.023,.023));
  relief-=eye*(.01-.009*gaze);
  shade-=.066*g(p-.338,.196)*g(h-.003,.065);
  shade-=.34*rim*(.266*g(top+.004,.012)+.054*g(bottom,.011));
  shade-=eye*.042;
  // The tip, wing and columella turn separately. Bounce from the collar
  // falls between the two shallow nostrils, avoiding one broad dark spot.
  const bridge=.093*g(p,.132)*g(h+.044,.295)+.044*g(p,.086)*g(h+.148,.201);
  const bulb=.062*g(p,.101)*g(h+.209,.095)+.025*g(p,.053)*g(h+.254,.061);
  const wing=.055*g(p-.127,.062)*g(h+.206,.063);
  const nostril=g(p-.102,.04)*g(h+.244+.138*(p-.1),.015);
  const groove=g(p-.168-.014*g(h+.208,.043),.017)*g(h+.222,.045);
  relief+=.846*(bridge+bulb+wing-.012*nostril-.008*groove);
  shade-=.2*nostril+.059*groove;
  relief+=.009*g(p,.056)*g(h+.267,.103)+.007*g(p-.044,.034)*g(h+.324,.073);
  // A relaxed mouth, slightly fuller in the centre with very soft corners.
  const fade=soften((.239-p)/.126);
  const seam=h-mouth;
  const body=fade*(.031*g(seam-.025,.038)+.042*g(seam+.037,.047)-.011*g(seam,.014));
  relief+=.64*body-.009*g(p,.162)*g(seam+.113,.044);
  relief-=.007*g(p-.21,.044)*g(seam,.043);
  shade-=.167*g(seam,.012)*soften((.224-p)/.048)+.028*fade*g(seam,.068);
  const turn=.81+.19*soften((cos-.09)/.51);
  const bounce=.404*g(p,.093)*g(h+.267,.054)+.091*g(p,.187)*g(h+.485,.05);
  const gain=turn+(shade-1+bounce)*face;
  return [x,y+jaw,f+face*relief,gain,p,h,cheeks];
 },pale,true,true);
}

// Close each end from its own boundary, with the underside facing -Y.
// These small caps are concealed inside the neck and the crown.
export function closePortrait(indices,first,n,m){
 const last=first+n*m;
 for(let i=1;i<n-1;i++){
  indices.push(first,first+i+1,first+i,last,last+i,last+i+1);
 }
}

// Fine neutral mineral flecks, fading to their average in distant mipmaps.
export function granite(T,geo,low){
 const pos=geo.getAttribute('position'),u=new Float32Array(pos.count*2);
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i);
  u[2*i]=(x-.522*Math.tanh(1.62*x)*(pos.getZ(i)-.512))/.924;
  u[2*i+1]=(pos.getY(i)+.239*pos.getZ(i))/.924;
 }
 geo.setAttribute('uv',new T.BufferAttribute(u,2));
 const size=low?192:384,buf=new Uint8Array(size*size*4);
 let seed=7892;
 const random=()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 for(let i=0;i<buf.length;i+=4){
  const r=random(),q=r<.083?163+random()*51:r>.72?255:222+random()*32;
  buf[i]=buf[i+1]=buf[i+2]=q;buf[i+3]=255;
 }
 const map=new T.DataTexture(buf,size,size);
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;
 map.wrapS=map.wrapT=T.RepeatWrapping;map.needsUpdate=true;
 return new T.MeshStandardMaterial({vertexColors:true,map,bumpMap:low?null:map,bumpScale:.0017,roughness:.966,side:T.DoubleSide,color:new T.Color(1.069,1.069,1.069)});
}
