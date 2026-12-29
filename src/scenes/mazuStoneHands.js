// The lower palm supports the end of the ruyi. The other hand rests over
// it, wrist at centre and fingers turning gently toward the visitor's left.
// Reference angles https://www.sohu.com/a/512891116_121123525 and the
// frontal approach at 00:30 on https://www.vjshi.com/watch/29410609.html
export function sculptHands({T,patch,interpolate,low,stone,pale,lit}){
 const loft=sectionSweep(T,patch,interpolate,low);
 // Raise the fingers resting on the shaft. Offset only the two palms,
 // preserving the shared heights where their wrists enter the sleeves.
 let lower=true;
 const sweep=(rows,axis,...opts)=>loft(rows.map(([x,y,z,a,b])=>
  [x,y+(lower?-.077:.082)*Math.min(1,Math.max(0,(z-1.359)/.405)),z,a,b]),axis,...opts);
 const horizontal=[1,0,0],up=[0,1,0];
 // Palm up with the curled tips of four fingers visible below the shaft.
 sweep([[-1.246,7.313,1.355,.166,.183],[-1.081,7.284,1.604,.197,.229],
  [-.903,7.225,1.751,.164,.254],[-.812,7.222,1.851,.117,.226],[-.766,7.252,1.925,.013,.024]],up,pale);
 for(let i=0;i<4;i++){
  const x=-1.071+.128*i,y=7.386+.041*Math.sin(i*1.1),z=1.932+.024*Math.sin(i*1.45);
  sweep([[x-.026,7.232,1.659,.065,.114],[x-.015,7.166,1.788,.087,.088],
   [x+.021,7.214,z,.078,.073],[x+.024,7.335,z+.051,.073,.068],
   [x+.015,y,z+.024,.052,.054],[x+.014,y+.026,z,.006,.007]],horizontal,pale,11,15);
 }
 sweep([[-1.197,7.368,1.652,.12,.128],[-1.197,7.437,1.77,.114,.104],
  [-1.102,7.471,1.841,.08,.092],[-1.011,7.46,1.87,.01,.01]],up,pale,14);
 // A tablet with a double scroll and a tapered point. Tilt the relief
 // towards the visitor so the returning tips read from the terrace too.
 loft([[-.826,7.032,1.801,.018,.021],[-.859,7.18,1.806,.114,.079],
  [-.97,7.71,1.805,.133,.083],[-1.218,8.62,1.641,.146,.086],
  [-1.363,9.313,1.434,.169,.113],[-1.411,9.632,1.375,.205,.146]],horizontal,stone,22,29);
 for(const q of [-1,1])loft([[-.927+.086*q,7.72,1.841,.018,.02],[-1.048+.096*q,8.128,1.817,.017,.022],
  [-1.216+.111*q,8.62,1.7,.017,.025],[-1.359+.137*q,9.313,1.492,.023,.03],
  [-1.411+.138*q,9.568,1.476,.018,.023]],horizontal,lit,9,21);
 const edge=[[0,.217],[-.119,.264],[-.251,.267],[-.404,.211],[-.456,.086],
  [-.432,-.018],[-.306,-.147],[-.089,-.316],[0,-.356],[.089,-.316],
  [.306,-.147],[.432,-.018],[.456,.086],[.404,.211],[.251,.267],[.119,.264]];
 const onHead=(x,y,z)=>[-1.42+x,9.67+y-.069*x,1.426+z+.168*x+.155*y];
 const lips=[[.001,-.225,.756],[.624,-.192,.812],[.947,-.092,.842],
  [1,.014,.923],[.991,.081,1],[.919,.112,1.024],[.84,.114,1],
  [.806,.079,.698],[.704,.088,.94],[.443,.098,1],[.001,.089,.916]];
 patch(low?48:80,low?13:24,(u,t)=>{
  const r=u*edge.length,i=Math.floor(r);
  const pts=Array.from({length:4},(_,j)=>edge[(i+j+edge.length-1)%edge.length]);
  const [x,y]=interpolate(pts,(1+r-i)/3),[k,z,gain]=interpolate(lips,t);
  return [...onHead(k*x,k*y,z),gain];
 },pale,true);
 for(const s of [-1,1]){
  const curl=[[0,-.183,.013],[.124,-.119,.022],[.248,-.022,.026],
   [.31,.085,.031],[.237,.166,.034],[.118,.153,.031],[.074,.094,.029],
   [.115,.044,.029],[.217,.053,.022],[.198,.094,.011]];
  loft(curl.map(([x,y,r])=>[...onHead(s*x,y,.107),r,r]),[0,0,1],lit,10,35);
 }
 lower=false;
 // Overlapping upper hand. Fingers sit side by side, back of palm facing up.
 sweep([[-.006,7.648,1.39,.222,.241],[-.243,7.655,1.559,.19,.228],
  [-.44,7.621,1.719,.174,.234],[-.682,7.613,1.872,.145,.238],[-.916,7.591,1.902,.064,.186],
  [-.959,7.576,1.909,.01,.03]],up,pale);
 for(let i=0;i<4;i++){
  const z=1.786+i*.107,x=-1.183+.14*(i/3)**3,h=7.636-.025*i;
  sweep([[-.46,h-.015,1.713+i*.034,.04,.025],[-.61,h-.017,1.753+i*.063,.094,.069],[-.742,h+.049,z-.044,.092,.076],
   [-.922,h+.021,z+.012,.085,.073],[x+.008,h-.057,z+.019,.066,.056],
   [x-.048,h-.114,z+.008,.008,.008]],up,pale,13,16);
 }
 sweep([[-.412,7.598,1.743,.046,.048],[-.537,7.499,1.907,.096,.092],
  [-.677,7.463,1.982,.082,.08],[-.773,7.451,1.987,.061,.064],[-.8,7.453,1.975,.013,.016]],up,stone);
}

export function sectionSweep(T,patch,interpolate,low){
 const tau=2*Math.PI;
 // Interpolate complete profiles, including the two radii. One axis is
 // projected onto the moving cross-section, so fingers keep their knuckle
 // width through the bend and taper to a rounded fingertip.
 function sweep(rows,axis,tint,count=18,steps=17){
  const origin=new T.Vector3(),d=new T.Vector3(),r=new T.Vector3(),b=new T.Vector3(),unit=new T.Vector3(...axis);
  let breadth,depth;
  patch(low?Math.max(7,count>>1):count,low?Math.max(8,steps>>1):steps,(u,t)=>{
   if(!u){
    const row=interpolate(rows,t);
    origin.fromArray(row);breadth=row[3];depth=row[4];
    d.fromArray(interpolate(rows,Math.min(1,t+.002)));
    r.fromArray(interpolate(rows,Math.max(0,t-.002)));d.sub(r).normalize();
    b.crossVectors(d,unit).normalize();r.crossVectors(b,d).normalize();
   }
   const a=Math.cos(u*tau)*breadth,v=Math.sin(u*tau)*depth;
   return [origin.x+r.x*a+b.x*v,origin.y+r.y*a+b.y*v,origin.z+r.z*a+b.z*v,1];
  },tint,true);
 }
 return sweep;
}
