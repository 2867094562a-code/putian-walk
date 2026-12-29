import {interpolate} from './mazuStonePortrait.js';

// Front ornament and nine draped strings seen over the brow from the steps.
// https://www.sohu.com/a/194150312_291951
export function stoneCrown({patch,section,orb,blossom,low,stone,pale,lit,shadow}){
 const tau=Math.PI*2;
 const crown=[[11.843,.834,.824,0,.033],[11.941,.878,.88,0,.015],[12.122,.91,.891,0,.008],
  [12.327,.954,.929,0,-.006],[12.573,.919,.819,0,-.077],[13.16,.895,.743,0,-.132],
  [13.741,.79,.754,0,-.164],[14.039,.688,.665,0,-.137],[14.207,.186,.188,0,-.102]];
 const band=section(crown,stone,low?48:80,30,([a,b,c],u)=>[a,b,c,.87+.026*Math.cos(11*u)]);
 // Taper the base toward each temple. Follow this edge for both bead rows.
 const hairline=a=>11.914-.481*Math.min(1.12,Math.abs(a)/1.394)+.023*Math.cos(8*a);
 function rim(a,t){
  const h=hairline(a),r=.843+.128*t;
  return [r*Math.sin(a),h+(12.39-h)*t,.062+r*Math.cos(a)-.052*t,
   .76+.115*t-.146*Math.exp(-(((t-.17)/.16)**2))];
 }
 patch(low?60:92,14,(u,t)=>rim((u-.5)*Math.PI*1.122,t),stone);

 // Convex ribbon in cylindrical coordinates. The rising and returning
 // parts of each scroll are a single continuous, tapered cross-section.
 function leaf(s,knots,m,tint=pale){
  let path,dx,dy;
  patch(low?7:11,low?Math.max(9,m-6):m,(u,t)=>{
   if(!u){
    path=interpolate(knots,t);
    const p=interpolate(knots,t-.003),q=interpolate(knots,t+.003);
    const angle=Math.atan2(q[1]-p[1],q[0]-p[0]);
    dx=-Math.sin(angle);dy=Math.cos(angle);
   }
   const [a,h,r,w,d]=path,l=tau*u*s,v=w*Math.cos(l),out=Math.sin(l);
   const x=a+v*dx,R=r+d*out;
   return [s*R*Math.sin(x),h+v*dy,.032+R*Math.cos(x),.85+.19*out];
  },tint,true);
 }
 for(const s of [-1,1]){
  for(let pass=0;pass<2;pass++){
   for(let i=1;i<=25;i++){
    const a=s*(i-.38*pass)*.068;
    const [x,y,z]=rim(a,0);
    orb(x+.022*Math.sin(a),y+.062*pass,z+.022*Math.cos(a),.037,.039,.039,pass?pale:lit);
   }
  }
  // The main stem splits into a broad leaf, a turned tip and a tight volute.
  leaf(s,[[.074,12.14,1.012,.014,.024],[.261,12.126,1.002,.045,.065],
   [.468,12.103,.988,.061,.069],[.663,12.045,.975,.063,.059],[.859,11.895,.953,.054,.064],
   [1.08,11.732,.923,.061,.07],[1.386,11.686,.891,.024,.039]],27);
  leaf(s,[[.174,12.051,1.001,.023,.043],[.284,12.051,1.018,.056,.061],
   [.403,11.975,1.008,.074,.074],[.559,11.932,.984,.066,.061],
   [.611,11.977,.978,.05,.048],[.587,12.026,.998,.025,.042],[.549,12.005,1.016,.01,.019]],23,lit);
  leaf(s,[[.076,12.18,1.011,.032,.049],[.233,12.27,1.023,.064,.061],
   [.414,12.347,.994,.057,.073],[.52,12.309,.981,.059,.068],
   [.497,12.225,.978,.045,.056],[.428,12.22,1,.034,.068],[.433,12.267,1.018,.013,.033]],24);
  // Upturned side leaf, with a rolled edge and raised vein.
  leaf(s,[[.687,11.964,.961,.022,.026],[.959,12.006,.991,.087,.067],
   [1.161,12.222,.985,.148,.094],[1.417,12.45,.973,.131,.073],[1.61,12.515,.954,.018,.028]],22);
  leaf(s,[[.777,11.951,.978,.013,.021],[.99,12.029,1.059,.023,.028],
   [1.206,12.281,1.061,.025,.03],[1.477,12.455,1.015,.011,.024]],16,lit);
  leaf(s,[[.881,11.875,.931,.023,.043],[1.108,11.971,1.007,.056,.072],
   [1.374,12.156,1.044,.048,.05],[1.693,12.404,.949,.021,.053]],18);
  blossom(.526*s,11.824,.807,.565,.574*s);
  orb(.869*s,11.722,.454,.13,.143,.122,pale,13,8);
 }
 blossom(0,12.111,1.062,1.038);
 orb(0,11.951,1.009,.042,.096,.056,stone,11,6);
 orb(0,11.863,.991,.061,.072,.071,pale,12,9);
 orb(0,11.786,.966,.032,.039,.04,lit,9,6);
 orb(0,12.355,.985,.119,.105,.091,pale,11,7);
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){
  const a=(i+.5)*tau/8+j*.146;
  const [x,y,z]=band(a,.486+j*.117);
  orb(x*1.048,y,z*1.066,.192,.225,.191,pale,low?9:14,9);
 }

 // A bevelled slab and a gently concave screen. The beads are joined
 // through a narrow core, so there is no flat shelf across the bottom.
 function slab(x,y,z,w,h,d,bevel,tint){
  const profile=[[.002,.0,.73],[.918,.0,.731],[.974,.018,.73],[1,bevel,.973],
   [1,1-bevel,1],[.978,.981,1.07],[.925,1,1.05],[.002,1,1]];
  const rect=v=>Math.sign(v)*Math.abs(v)**.164;
  patch(low?32:52,7,(u,t)=>{
   const [r,a,g]=profile[Math.round(t*7)];
   return [x+w*r*rect(Math.sin(u*tau)),y+h*a,z+d*r*rect(Math.cos(u*tau)),g];
  },tint,true,true);
 }
 slab(0,14.056,.084,.569,.129,.962,.19,pale);
 slab(0,14.1615,.099,.627,.187,.986,.193,stone);
 slab(0,12.463,.682,.537,1.64,.318,.021,shadow);
 for(let i=-4;i<=4;i++){
  const offset=i*.122;
  // One indexed surface per string. Compress the stone beads at contact.
  const m=low?60:90;
  patch(low?7:10,m,(u,t)=>{
   const f=t*10,a=Math.PI*(f-Math.floor(f)-.5);
   const r=.061*Math.sqrt(1-.68*Math.sin(a)**2);
   return [offset+r*Math.sin(tau*u),12.427+1.669*t,1.032+r*Math.cos(tau*u)-.092*offset*offset,
    .692+.286*Math.cos(a)+.053*Math.cos(tau*u)];
  },pale,true,true);
 }
}
