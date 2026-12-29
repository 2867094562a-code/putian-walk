import {interpolate} from './mazuStonePortrait.js';

const pi=Math.PI;
const bell=(x,c,r)=>Math.exp(-(((x-c)/r)**2));

// A moulding on a parametrised cloth or stone surface. Trace its centre
// and return both edges into the underlying relief. Tangents are measured
// in the approximate metre scale of the pattern, not in screen pixels.
export function moulding(patch,low,at,w,h){
 return function ridge(path,r,d,tint,steps=24){
  const points=Array.isArray(path)&&path.map(([x,y,s=1])=>[x,y,s]);
  const curve=points?t=>interpolate(points,t):path;
  let centre,du,dv;
  patch(low?3:5,low?Math.max(7,Math.ceil(steps*.62)):steps,(u,t)=>{
   if(!u){
    centre=curve(t);
    const a=curve(Math.max(0,t-.003)),b=curve(Math.min(1,t+.003));
    const angle=Math.atan2((b[1]-a[1])*h,(b[0]-a[0])*w);
    du=-Math.sin(angle)/w;dv=Math.cos(angle)/h;
   }
   const [x,y,scale=1]=centre,v=2*u-1;
   const [X,Y,Z]=at(x+v*du*r*scale,y+v*dv*r*scale);
   const z=.5+.5*Math.cos(v*pi);
   return [X,Y,Z-.008+(d+.008)*z*scale,.72+.31*z];
  },tint);
 };
}

// The mantle follows the natural shoulder line. The high, slightly curved
// neck opening and the lower scallop come from the low-angle photo at
// https://www.145758.com/?a=index&aid=2211&c=View&m=home
export function stoneMantle({patch,section,orb,low,stone,pale,lit}){
 section([[9.797,1.037,.87,0,.02],[9.976,.922,.829,0,.04],
  [10.067,.763,.716,0,.061],[10.096,.706,.664,0,.069],
  [10.17,.643,.626,0,.064],[10.285,.608,.606,0,.046],
  [10.501,.604,.593,0,.035],[10.71,.559,.55,0,.038]],pale,low?48:88,20,
  ([x,y,z],a,t)=>{
   const recess=bell(t,.439,.038),inlay=bell(t,.298,.106);
   const scale=1+.012*inlay*Math.sin(24*a)-.017*recess;
   return [x*scale,y+.036*Math.sin(a)**2,z*scale,
    .986-.23*recess-.26*bell(t,.75,.219)-.112*inlay*(1-Math.cos(24*a))];
  });
 // A second ridge along the bottom enters the sleeve, then turns up over
 // the shoulder. Avoid a planar collar or a heavy straight shadow line.
 function cape(a,t){
  const w=Math.abs(a),s=a*a;
  const x=a*(.906+1.046*Math.sin(Math.min(1,t)*pi*.5)**.713);
  const seam=.028*bell(t,.063,.022)+.026*bell(t,.846,.025)+.03*bell(t,.974,.019);
  const scallop=.147*bell(w,.435,.132)+.092*bell(w,.709,.109);
  const y=10.004-1.429*t+t*(.45*s+.147*w**6+.092*w-.074*bell(w,0,.071))+.26*scallop*t;
  const z=.871+.528*(1-(1-t)**2)-(.342+.056*t)*s-.611*w**8+seam;
  const shade=.982-.123*bell(t,.887,.023)-.151*bell(t,.943,.019)-.117*bell(t,.14,.054);
  return [x,y,z,shade];
 }
 patch(low?51:86,low?32:46,(u,t)=>cape(2*u-1,t),pale);
 const ridge=moulding(patch,low,cape,1.746,1.429);
 for(const s of [-1,1]){
  patch(low?8:13,26,(u,t)=>{
   const [x,y,z]=cape(s,t),v=s<0?1-u:u;
   return [x-s*(1.1*v-.059*Math.sin(pi*v)),y-.78*v,z-1.16*v+.048*Math.sin(pi*3*v),
    .93-.24*v-.13*bell(v,.118,.051)];
  },stone);
  // Three tips of the cloud on each half, turning in toward the medallion.
  ridge([[0,.597,.37],[s*.076,.636],[s*.14,.722],[s*.274,.727],
   [s*.374,.689],[s*.433,.633],[s*.471,.691],[s*.575,.697],
   [s*.674,.669],[s*.718,.588],[s*.831,.581],[s*.901,.458,.24]],.034,.029,pale,63);
  ridge([[s*.061,.767,.29],[s*.18,.787],[s*.302,.752],[s*.42,.695],
   [s*.483,.733],[s*.575,.735],[s*.646,.701],[s*.683,.643,.54]],.022,.019,lit,43);
  ridge([[s*.503,.603,.28],[s*.58,.561],[s*.69,.567],[s*.815,.489],
   [s*.857,.394],[s*.806,.363],[s*.759,.419],[s*.792,.435,.25]],.026,.025,pale,36);
 }
 // A short fluted hem reaches down to the narrow panels above the wrist.
 patch(low?78:152,11,(u,t)=>{
  const a=u*2-1,[x,y,z]=cape(a,1);
  const flute=Math.cos(pi*76*u),ridge=.5+.5*flute;
  const width=(.579-.185*a*a)*t;
  return [x*(1-.163*t),y-width,z-.153*t-.038+.02*flute,
   .741+.23*ridge+.023*t-.136*bell(t,0,.22)];
 },stone);
 patch(low?46:88,5,(u,t)=>{
  const [x,y,z]=cape(u*2-1,1);
  return [x*(1-.129*t),y-.112*t,z-.147*t,.73];
 },stone);
 // The pectoral has a high line of beads and a lower one with drops of
 // graduated length. Mount them directly to the chest curvature.
 const chest=(a,layer)=>.199+.154*layer+(.091+.062*layer)*(1-a*a)-.049*bell(a,0,.105);
 for(let row=0;row<2;row++){
  ridge(t=>{
   const a=(2*t-1)*.878;
   return [a,chest(a,row)];
  },.034,.041,stone,38);
  const n=row?16:13;
  for(let i=-n;i<=n;i++){
   const a=i/n*.862;
   const [x,y,z]=cape(a,chest(a,row));
   orb(x,y,z+.04,.05,.049,.046,lit,7,5);
   if(row&&i%4===0&&Math.abs(i)<15){
    const count=i===0?4:Math.abs(i)===4?3:2;
    for(let j=1;j<=count;j++){
     const [X,Y,Z]=cape(a,chest(a,row)+.046*j);
     orb(X,Y,Z+.044,.044,.048,.045,j===count?lit:pale,7,5);
    }
   }
  }
 }
}
