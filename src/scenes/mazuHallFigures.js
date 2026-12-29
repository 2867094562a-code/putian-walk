import {lacquerMap,pigmentUV} from './mazuPigment.js';
import {sectionSweep} from './mazuStoneHands.js';
import {carvePortrait,interpolate,closePortrait} from './mazuStonePortrait.js';

// Separate interpretation of the seated figure and attendants in the south
// hall. Front and side views: https://www.sohu.com/a/690156408_115776
// https://bj.crntt.com/doc/7_0_106776117_1.html . Use the same carved oval
// as the summit with smaller proportions and pigment on the surface itself.
const bell=(x,r)=>Math.exp(-((x/r)**2));

export function hallPortraits({THREE:T,low,group,toWorld}){
 const vertices=[],colors=[],triangles=[],uv=[];
 const lacquer=new T.Color(0xfff3e6),rouge=new T.Color(0xff9985),earth=new T.Color(0xba755d);
 const tint=new T.Color();
 function paint(p,h,cheeks){
  uv.push(...pigmentUV(p,h));
  if(p==null)return lacquer;
  tint.copy(lacquer).lerp(rouge,cheeks*.297+.034*bell(h+.48,.22));
  tint.lerp(earth,.102*bell(p-.335,.202)*bell(h-.064,.052)+.165*bell(p-.137,.066)*bell(h+.161,.166));
  return tint;
 }
 function figure(s,main){
  const i0=vertices.length/3;
  // A slight forward inclination lets the eyelids read from the floor.
  const angle=main?.094:.075,cos=Math.cos(angle),sin=Math.sin(angle);
  const w=main?.428:.435,v=main?.434:.445;
  carvePortrait((n,m,sample)=>{
   for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
    const [x,y,z,gain,p,offset,cheeks]=sample(i/n,j/m);
    const h=(y-11.239)*v,d=(z-.14)*.46;
    const position=toWorld(s*x*w*(1-.064*bell(h-.287,.131)),s*(2.874+h*cos-d*sin),s*(.022+d*cos+h*sin));
    vertices.push(...position);
    const light=(.18+.82*gain)*(1.07+.142*bell(x,.47)+.101*bell(h-.105,.141)
     -.26*bell(h-.311,.079)-.134*bell(h+.466,.056));
    const c=paint(p,offset,cheeks);
    colors.push(c.r*light,c.g*light,c.b*light);
    if(j===m)continue;
    const a=i0+j*n+i,b=i0+j*n+(i+1)%n;
    triangles.push(a,b,b+n,a,b+n,a+n);
   }
   closePortrait(triangles,i0,n,m);
  },low,0,true,main);
  relief(s,main);
 }
 function relief(s,main){
  // The fingers overlap in front of the tablet. Each is a tapered curved
  // section with the same material and indirect light as the head.
  function patch(n,m,sample,hex){
   const start=vertices.length/3,c=new T.Color(hex);
   for(let j=0;j<=m;j++)for(let i=0;i<n;i++){
    const [x,y,z,f=1]=sample(i/n,j/m);
    vertices.push(...toWorld(x*s,y*s,z*s));
    colors.push(c.r*f,c.g*f,c.b*f);
    uv.push(1,1);
    if(j===m)continue;
    const a=start+j*n+i,b=start+j*n+(i+1)%n;
    triangles.push(a,b,b+n,a,b+n,a+n);
   }
  }
  const sweep=sectionSweep(T,patch,interpolate,low),up=[0,1,0],across=[1,0,0];
  const silk=main?0xffedc8:0xffda81,skin=0xffdfae;
  for(const t of [-1,1]){
   const y=t>0?1.819:1.969;
   function bend(rows,axis,c,n,m){
    sweep(rows.map(([x,...rest])=>[t*x,...rest]),axis,c,n,m);
   }
   // Continuous cuff and hanging fold. The cuff either meets the wrist or
   // curves back into itself, so the former open tube cannot show through.
   bend([[.438,1.74,.54,.227,.237],[.354,1.814,.629,.239,.243],
     [.325,1.847,.681,.237,.208],[.302,1.863,.709,.213,.176],
     [.279,y,.728,.137,.141],[.25,y,.743,.096,.087]],up,silk,21,16);
   bend([[.331,1.925,.735,.071,.037],[.316,1.815,.806,.112,.073],
     [.32,1.61,.813,.119,.085],[.318,1.378,.847,.124,.064],
     [.335,1.29,.87,.106,.035],[.345,1.27,.871,.017,.005]],across,silk,17,18);
   // A narrow raised piping on either side of the white sleeve.
   for(const q of [-1,1]){
    const x=.32+q*.083;
    bend([[x,1.79,.855,.011,.01],[x,1.59,.878,.011,.01],[x,1.395,.896,.011,.009],[x+.02,1.311,.891,.009,.007]],across,0xd6ab6c,7,11);
   }
   bend([[.352,y-.042,.604,.072,.063],[.28,y-.022,.695,.098,.082],
     [.217,y,.755,.097,.079],[.147,y+.009,.797,.087,.065],
     [.089,y+.012,.821,.075,.051],[.061,y+.017,.817,.021,.008]],up,skin,19,17);
   for(let i=0;i<4;i++){
    const v=y+.065-.036*i,z=.855-.008*(i-1.45)**2,tip=-.063+(.054*((i-.8)/2.24)**2);
    bend([[.169,v-.008,.794,.023,.026],[.112,v,.829,.024,.031],
     [.038,v+.008,z,.022,.027],[tip+.007,v+.013,z-.009,.019,.023],
     [tip-.019,v+.009,z-.038,.015,.016],[tip-.022,v+.004,z-.054,.004,.003]],up,skin,11,14);
   }
   bend([[.218,y+.038,.776,.05,.039],[.179,y+.076,.749,.042,.047],
    [.126,y+.104,.715,.035,.037],[.081,y+.086,.705,.026,.027],
    [.069,y+.081,.693,.005,.005]],up,skin,14,13);
  }
 }
 function finish(){
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(triangles);geom.computeVertexNormals();geom.computeBoundingSphere();
  // Baked diffuse bounce from the left portal. The roof otherwise makes
  // small variations in the modelling vanish in ambient light.
  const normal=geom.getAttribute('normal'),tints=geom.getAttribute('color');
  for(let i=0;i<normal.count;i++){
   const a=-.363*normal.getX(i)+.593*normal.getY(i)+.718*normal.getZ(i);
   const l=.763+.488*Math.max(-.215,a);
   tints.setXYZ(i,tints.getX(i)*l,tints.getY(i)*l,tints.getZ(i)*(.09+.91*l));
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,map:lacquerMap(T,low),roughness:.86,metalness:.006});
  const faces=new T.Mesh(geom,material);
  faces.name='天后殿 · 彩塑';group.add(faces);
 }
 return {figure,finish};
}

// Compact curved headdresses. Pearl strands frame the temples without
// drawing lines across the eyes from the approach to the offering table.
export function headdress({ball,bar,slab,main,low,skin}){
 const gold=0xdea442,cream=0xffda83,red=0xb53721,jade=0x288377,hair=0x392724;
 const pearl=0xffefce;
 ball(0,2.91,-.174,.377,.478,.34,hair,low?15:25,12);
 for(const s of [-1,1]){
  ball(s*.32,2.813,.005,.037,.087,.045,skin,low?9:14,7);
  ball(s*.313,3.038,.076,.062,.239,.135,hair,low?12:18,12);
  // Fine gold pendants, following the dark hair down past the lobe.
  bar([s*.333,2.79,.043],[s*.352,2.55,.06],.005,gold,.004);
  ball(s*.337,2.782,.059,.026,.027,.023,gold,10,6);
  ball(s*.337,2.782,.077,.016,.017,.013,pearl,9,6);
  for(let i=0;i<5;i++){
   const w=i===2?.016:.009;
   ball(s*(.339+i*.002),2.749-i*.021,.06,w,.011,w,i%2?cream:gold,7,4);
  }
  bar([s*.348,2.672,.058],[s*.35,2.606,.06],.008,cream,.023,9);
  ball(s*.35,2.61,.06,.024,.028,.023,gold,low?9:13,7);
  ball(s*.351,2.609,.078,.013,.018,.011,cream,8,5);
  ball(s*.352,2.564,.06,.011,.024,.011,pearl,8,5);
 }
 for(const [h,r,c] of [[3.178,.395,gold],[3.215,.409,red],[3.261,.42,cream],[3.308,.438,jade],[3.371,.416,gold],[3.454,.37,red],[3.519,.32,gold]]){
  bar([0,h-.042,-.009],[0,h+.034,-.009],r,c,r-.009,low?27:42);
 }
 for(let i=-4;i<=4;i++){
  const a=i*.343,x=Math.sin(a),z=Math.cos(a);
  const h=3.413+.144*(1-Math.abs(i)/4);
  bar([x*.4,3.256,z*.4],[x*.478,h,z*.437],.032,cream,.023);
  ball(x*.472,h,z*.431,.063,.077,.056,gold,low?7:10,6);
  ball(x*.516,h,z*.472,.039,.048,.029,i%2?red:jade,low?7:11,6);
  for(const y of [3.187,3.281])ball(x*.411,y,z*.411,.022,.027,.023,y>3.2?pearl:gold,6,4);
 }
 for(const s of [-1,1]){
  const end=main?2.923:2.83,top=main?3.78:3.314;
  for(let i=0;i<(main?3:2);i++){
   const u=s*((main?.477:.443)+.026*i),z=.168-i*.152,bottom=end+.064*i;
   bar([u,top,z],[u,bottom,z],.005,gold,.005,4);
   for(let j=0;j<=8;j++){
    const y=bottom+(top-bottom)*j/8;
    ball(u,y,z,.016,j?.018:.031,.016,!j?red:j%3?cream:pearl,6,4);
   }
  }
  if(!main)ball(s*.405,3.313,-.116,.159,.103,.164,gold);
 }
 if(main){
  // Small inlaid flowers in the curved band, with a pearl fringe. Keep
  // all drops above the hairline so they cannot mask the brows below.
  for(let i=-5;i<=5;i++){
   const angle=i*.257,ux=Math.sin(angle),uz=Math.cos(angle);
   const at=(r,dx,y)=>[ux*r+uz*dx,y,uz*r-ux*dx-.009];
   for(let j=0;j<5;j++){
    const a=j*2*Math.PI/5;
    bar(at(.438,0,3.308),at(.443,.042*Math.sin(a),3.308+.043*Math.cos(a)),.014,cream,.006,5);
   }
   ball(...at(.452,0,3.308),.017,.018,.016,i%2?red:pearl,7,4);
  }
  for(let i=-12;i<=12;i++){
   const a=i*.112;
   ball(.406*Math.sin(a),3.152,.406*Math.cos(a)-.008,.014,.014,.014,i%3?cream:pearl,7,4);
  }
  bar([0,3.512,-.027],[0,3.741,-.027],.322,0xb2692d,.282,16);
  for(const [y,w,d,h,c] of [[3.762,1.135,1.064,.061,gold],[3.818,1.178,1.099,.06,0xa13422],[3.862,1.192,1.118,.033,cream]]){
   slab(0,y,.021,w,h,d,c);
  }
  bar([0,3.875,.021],[0,3.975,.021],.588,0xa14122,.408,8);
  bar([0,3.972,.021],[0,4.021,.021],.437,gold,.317,8);
  for(let i=-4;i<=4;i++){
   const x=.115*i;
   ball(x,3.819,.579,.022,.022,.016,cream,6,4);
  }
 }
}
