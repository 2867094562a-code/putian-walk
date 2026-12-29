import {interpolate} from './mazuStonePortrait.js';

// The foot of the robe meets an uneven rock ledge. The ledge and all
// reliefs share a perimeter so they also read from the sides of the stairs.
// Proportions and lower curls after https://www.china8m.com/34098.html
export function stoneWaves({patch,low,stone,pale,shadow}){
 const tau=2*Math.PI,sin=Math.sin,cos=Math.cos;
 const rim=[
  [0,3.624,3.132,0],[.103,3.628,3.139,.008],[.264,3.573,3.037,.015],
  [.491,3.511,2.977,.041],[.698,3.41,2.915,.082],[.946,3.327,2.839,.123],
  [1.124,3.271,2.831,.157],[1.282,3.219,2.736,.212],[1.399,3.02,2.53,.254],
  [1.473,2.618,2.213,.279],[1.492,.01,.01,.218]
 ];
 const base=(a,t,depth=0)=>{
  const [h,rx,rz,dx]=interpolate(rim,t);
  const fall=sin(Math.PI*t);
  const chisel=.067*sin(a*9+2*t)+.042*sin(17*a-1.2*t)+.04*sin(23*a+2.5*t);
  const cleft=(.5+.5*sin(14*a+sin(7*a)+.87*t))**5;
  const out=depth+(.263+.92*fall)*(chisel-.241*cleft);
  const y=h+fall*(.118*cos(a*7+1.4*t)+.076*sin(a*17-2*t)+.033*sin(a*31));
  return [dx+(rx+out)*sin(a),y,(rz+out)*cos(a),
   .884+.107*t+.34*chisel-.178*cleft];
 };
 const n=low?88:144;
 patch(n,low?13:21,(u,t)=>base(u*tau,t),stone,true);
 // Uneven cut blocks break the silhouette between the hem and the wave
 // crests. Keep their lower portions embedded within the main ledge.
 const rocks=17;
 for(let j=0;j<rocks;j++){
  const mid=tau*(j+.45)/rocks;
  const tilt=sin(j*17.926),start=.21+.063*cos(19*j),height=.584+.062*tilt;
  patch(low?7:11,low?8:12,(u,t)=>{
   const e=2*u-1;
   const a=mid+(e+.229*(t-.5)*tilt)*(.197+.027*cos(12.47*j));
   const v=start+t*height+.042*e*tilt+.018*sin(19*a+2*t);
   const side=Math.min(1,(1-Math.abs(e))*3.87);
   const ridge=Math.min(1,t*3.7,4.8*(1-t));
   const r=side*ridge*(.119+.061*sin(13*a)+.028*cos(33*a+4*t))-.032;
   const [x,y,z]=base(a,v,r);
   return [x,y,z,.746+.158*side+.061*tilt+.043*sin(a*27+t)];
  },j%4?stone:pale);
 }
 // Stone striations run up the backs of the waves. The carved returns are
 // progressively shorter, with a shadow along the bottom of each curl.
 const count=12;
 const crests=[
  [[-.91,.026,.24],[-.522,.173,.898],[-.17,.383,1.16],[.012,.622,1.17],
   [.325,.747,1],[.646,.69,.91],[.624,.532,.83],[.399,.471,.714],[.272,.535,.425],[.31,.583,.084]],
  [[-.51,.019,.235],[-.063,.199,.92],[.174,.32,1],[.499,.349,.829],
   [.798,.449,.716],[.892,.632,.381],[.831,.736,.086]],
  [[-.069,.016,.233],[.24,.143,.986],[.528,.241,.942],[.844,.286,.517],[1.021,.384,.083]],
  [[-.957,.164,.119],[-.637,.342,.56],[-.492,.573,1],[-.297,.763,.582],[-.045,.808,.132]]
 ];
 for(let i=0;i<count;i++){
  const angle=(i+.091*sin(2.172*i)+.249)*tau/count;
  const slope=(i===3||i===7||i===11?-1:1)*Math.PI/count;
  const rise=.914+.1*sin(i*3.977+.917);
  for(let j=0;j<crests.length;j++){
   if(i>3&&i<9&&j>=(low?1:3))break;
   const path=crests[j];
   const half=j===0?.167:j===1?.111:.091;
   const bump=j===0?.336:j===1?.235:.173;
   const m=j===0?(low?23:39):(low?11:19);
   let centre,nx,ny;
   patch(low?6:10,m,(u,t)=>{
    if(!u){
     centre=interpolate(path,t);
     const a=interpolate(path,t-.006),b=interpolate(path,t+.006);
     const theta=Math.atan2(b[1]-a[1],(b[0]-a[0])*.442);
     nx=-sin(theta);ny=cos(theta)*.462;
    }
    const [x,y,w]=centre,r=2*u-1,q=r*half*w;
    const a=angle+slope*(x+nx*q),v=Math.max(.001,rise*(y+ny*q));
    const roll=Math.pow(Math.max(0,sin(Math.PI*u)),.766);
    const flute=.5+.5*cos(3*tau*u+.8*t);
    const f=roll*(.821-.222*flute+.147*r);
    const [X,Y,Z]=base(a,v,(f*w+.143)*bump-.056);
    return [X,Y,Z,.714+.251*roll+.114*r-.076*flute];
   },j===0?pale:stone);
  }
 }
 // A low dark return at pavement level, below the tips of the waves.
 patch(n,3,(u,t)=>{
  const a=u*tau;
  return [3.655*sin(a),.029+.094*t,3.167*cos(a),.89+.107*t];
 },shadow,true);
}
