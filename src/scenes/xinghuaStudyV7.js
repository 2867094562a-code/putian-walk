// The reading use is documented; no source verifies the present staircase
// flight position, private desks or shelving. The east-walk model is marked
// as a virtual guided route, not a wayfinding map of the real tower.
export function studyWalk(k,T,low,base){
 const {box,block,flat,rod,panel,plaque,paving,local}=k;
 const z0=10.638,z1=22.54,N=28,r=(z1-z0)/N,x=7.146,w=1.055,Y=5.65;
 const z2=30.82,edge=2.616,end=18.236,stone=0xaf9e91,timber=0x6a4838,teal=0x416661;
 const seats=[],guides=[],doors=[];
 for(let i=0;i<N;i++){
   const h=Y*(i+1)/N,z=z0+(i+.5)*r;
   // Flush stone nosing: separate adjacent top pieces, not two faces at
   // the exact same height, which shimmered as you approached a tread.
   const trim=.052,band=.066;
   box(x,(h-band)/2,z,w*2,h-band,r,stone);
   box(x,h-band/2,z+trim/2,w*2,band,r-trim,stone);
   box(x,h-band/2,z-r/2+trim/2,w*2,band,trim,0xd4c0aa);
   if(h>.225)block(x,z,w*2,r,h-.225);
   if(i%3===0)for(const s of [-1,1])box(x+s*(w+.026),h+.38,z,.104,.78,.104,0x89796a);
 }
 for(const s of [-1,1]){
   const X=x+s*(w+.051);
   rod([X,.846,z0],[X,Y+.868,z1],.049,0x745741,7);
   rod([X,.293,z0],[X,Y+.527,z1],.034,0xd3c5aa,6);
   // Continuous side collider follows the tier range. The road can still pass
   // underneath the virtual east wing only along the real main arch.
   for(let i=0;i<N;i++){
     const h=Y*i/N,z=z0+(i+.5)*r;
     block(X,z,.151,r+.012,.89,h);
   }
 }
 // Stair and terrace guards share the end posts. Deduplicate the four
 // terrace corners as well; two coincident stone posts used to shimmer.
 const posts=new Set(),upperEdge=.868;
 function guardPost(x,z){
   const key=x.toFixed(4)+':'+z.toFixed(4);
   if(posts.has(key))return;
   posts.add(key);
   box(x,Y+.526,z,.112,1.051,.109,0xd5c8b5);
 }
 function fence(u,z,d,along){
   const steps=Math.ceil(d/1.26);
   for(let j=0;j<=steps;j++){
     const t=d*j/steps;
     guardPost(u+(along?t:0),z+(along?0:t));
   }
   for(const a of [.128,.527,upperEdge])rod([u,Y+a,z],[u+(along?d:0),Y+a,z+(along?0:d)],a>.8?.065:.043,a>.8?0x795b44:0xd9cfba,6);
   // The street-side lattice belongs here at the full-height safety
   // guard, not on a second line inside the walking strip.
   if(along&&(z===z1||z===z2)){
     const n=Math.max(2,Math.ceil(d/.365));
     for(let i=0;i<n;i++){
       const w=d/n,x=u+(i+.5)*w,K=[[x-w*.46,Y+.326,z],[x,Y+.512,z],[x+w*.46,Y+.326,z],[x,Y+.146,z]];
       for(let j=0;j<4;j++)rod(K[j],K[(j+1)%4],.018,0xd9cfba,5);
     }
   }
   block(u+(along?d/2:0),z+(along?0:d/2),along?d:.123,along?.133:d,1.05,Y);
 }
 const stairWest=x-w-.051,stairEast=x+w+.051;
 for(const v of [edge,end])fence(v,z1,z2-z1,false);
 fence(edge,z2,end-edge,true);
 fence(edge,z1,stairWest-edge,true);
 fence(stairEast,z1,end-stairEast,true);
 // The stone platform cap terminates at the doorway threshold. It isn't
 // an overlaid level that shares x/z with the actual ground-floor passage.
 for(let i=0;i<14;i++)for(let j=0;j<2;j++)
   paving(edge+(i+.5)*(end-edge)/14,Y+.009,z1+(j+.5)*.906,(end-edge)/14-.021,.887,(i+j)%3?0xc0ad99:0xc9b7a3);
 box(7.031,Y+.013,24.405,1.876,.044,.391,0xc6b69b);
 block(7.031,24.405,1.876,.391,.036,Y);
 // Closed north frontage has its own wall collision: don't advertise a
 // second exit into an enclosed replica bay. This way visitors can freely
 // walk the public east gallery and return via the one clearly signed door.
 // Inner west privacy boundary and East window; the former wall has a
 // single north-facing opened bay centred x≈7.0 that lines up to the stair.
 // Close each timber partition up into the underside of the eave. The
 // former east closure stopped at y=9.007 and left an unframed daylight
 // slot. Stop at the real front/back wall faces; the actual south-side
 // street window and front door belong to the tower and stay untouched.
 const stopAtRoof=9.819,lower=Y-.012,closure=stopAtRoof-lower;
 for(const [u,z,thick,span] of [[2.777,26.723,.17,4.712],[16.76,26.723,.171,4.712]]){
   box(u,(stopAtRoof+lower)*.5,z,thick,closure,span,timber);
   block(u,z,thick,span,closure,lower);
   for(const side of [-1,1]){
     box(u+side*thick*.61,9.137,z,.057,.129,span-.08,0x7f5b46);
     box(u+side*thick*.58,9.687,z,.037,.054,span-.07,0x785641);
   }
 }
 // The main hall's face bays stop at x=15.82. Close the two narrow
 // corner returns into this partition instead of leaving a vertical
 // exterior slit at the north and south room corners.
 for(const z of [24.4085,29.0315]){
   const x0=15.806,x1=16.844,u=(x0+x1)*.5;
   box(u,(stopAtRoof+lower)*.5,z,x1-x0,closure,.168,timber);
   block(u,z,x1-x0,.168,closure,lower);
   box(x0+.018,Y+1.773,z,.075,3.492,.194,0x75533f);
 }
 // Finish the usable east return in the same stone as the entry landing.
 // The thin surface masks the seam between the platform and flush wing cap.
 for(let j=0;j<8;j++){
   const start=24.355,depth=(z2-start)/8;
   paving(17.542,Y+.012,start+(j+.5)*depth,1.239,depth-.017,j%3===0?0xc0ad99:0xc9b7a3);
 }
 // Continue the east paving across the street-facing walk and join
 // its flush turn; the part on the closed side is not extended.
 const southStart=29.135,eastPavingStart=16.9225;
 for(let i=0;i<12;i++)for(let j=0;j<2;j++){
   const width=(eastPavingStart-edge)/12,depth=(z2-southStart)/2;
   paving(edge+(i+.5)*width,Y+.012,southStart+(j+.5)*depth,width-.021,depth-.017,(i+j)%3?0xc0ad99:0xc9b7a3);
 }
 for(let i=0;i<11;i++)flat(9.753,Y+.011,24.53+(i+.5)*.406,13.728,.392,i%2?0xa57d5a:0xb38a67);
 flat(9.103,Y+.017,26.813,7.372,2.211,0x7d6859);
 for(const u of [5.052,8.969,12.598,15.148]){
   // No extra pole at the centre or on the door jamb. Every added upright
   // has its own real footprint, independent of the doors and furniture.
   rod([u,Y+.011,24.90],[u,Y+3.682,24.90],.112,0x825c40,low?7:10,.091);
   box(u,Y+.116,24.90,.353,.229,.353,0xaba18d);
   block(u,24.90,.355,.355,.236,Y);block(u,24.90,.22,.22,3.508,Y+.22);
 }
 box(10.075,Y+3.522,24.90,10.38,.215,.181,timber);
 // Longitudinal purlins and lightly visible beam overhang above the viewer.
 // Public photo shows a timber upper interior; these spans are interpretive.
 for(const u of [4.1,7.04,9.98,12.92,15.13]){
   box(u,Y+3.65,26.6,.19,.168,4.41,0x795b43);
   for(const z of [25.08,26.83,28.22])box(u,Y+3.426,z,.361,.194,.199,0x925c45);
 }
 function books(x,z,w,h){
   box(x,Y+h/2,z-.228,w,h,.074,timber);
   for(const q of [-1,1])box(x+q*w*.474,Y+h/2,z,.085,h,.49,timber);
   for(const a of [.16,.65,1.148,h])box(x,Y+a,z,w,.049,.46,0x99765a);
   for(const [j,g] of [.703,1.199].entries())for(let i=0;i<Math.floor(w/.177);i++){
     const u=x-w/2+.11+i*.177,H=.166+(i%4)*.059;
     box(u,Y+g+H/2,z,.127,H,.283,[0xc08b56,0x6b8c7c,0xa3654c,0xa69277,0x7f876e][(i+j)%5]);
   }
   block(x,z,w,.503,h+.027,Y);
 }
 books(4.397,28.426,2.602,1.827);
 books(14.842,28.516,2.451,1.77);
 books(15.731,24.959,1.08,1.59);
 function table(x,z,w,d){
   box(x,Y+.826,z,w,.079,d,0xbf966a);
   for(const p of [-1,1])for(const q of [-1,1])box(x+p*(w/2-.078),Y+.389,z+q*(d/2-.062),.106,.788,.089,timber);
   block(x,z,w+.018,d+.019,.887,Y);
 }
 table(9.242,27.756,2.07,1.013);
 box(9.33,Y+.89,27.58,.521,.063,.333,0xc0aa81);
 box(9.33,Y+.921,27.597,.501,.041,.354,0xe1ceb2);
 for(let j=0;j<5;j++)box(9.344,Y+.944,27.509+.041*j,.322-.017*j,.012,.017,0x9c8668);
 for(const [i,x] of [.68,-.68].entries()){
   const u=9.19+x,z=26.489;
   box(u,Y+.457,z,.479,.077,.466,timber);
   for(const v of [-1,1])for(const q of [-1,1])box(u+v*.185,Y+.226,z+q*.17,.054,.456,.063,timber);
   box(u,Y+.823,z-.231,.447,.371,.078,timber);
   block(u,z,.498,.539,1.039,Y);
   const seatId='xinghua-upper-'+(i+1);
   seats.push({id:seatId,title:'莆阳书房 · 阅读座 '+(i+1),position:[u,Y+.496,z],yaw:Math.PI,entry:[u,25.734],radius:1.55});
 }
 titleRoom();
 function titleRoom(){
   local(x-2.013,0,10.177,Math.PI,()=>{
     box(0,.728,0,.108,1.457,.114,timber);
     box(0,.121,0,.443,.242,.309,stone);
     plaque('阅读展厅 ↑',0,1.434,.048,1.268,.372,'#edd5a9','#345456');
     block(0,0,.465,.33,1.65);
   });
   local(7.034,0,24.172,Math.PI,()=>plaque('莆阳书房 · 阅读展厅',0,Y+2.806,0,2.34,.432,'#eed5af','#3e5b55'));
   // The inward-facing copy must clear the north enclosure and its purlin.
   // Hang it between two columns on the room side of the upper frontage.
   for(const u of [10.18,11.56])rod([u,Y+3.48,24.91],[u,Y+2.752,25.089],.018,0x74533d,6);
   plaque('莆阳书房 · 阅读展厅',10.87,Y+2.729,25.089,2.18,.43,'#eed5af','#3e5b55');
   // Virtual-reference disclosure remains on the portal nameplates and room guide.

 }
 guides.push({position:[x,1.65,10.362],title:'古谯楼 · 书房路线',text:'古谯楼二层开放的莆阳书房具有阅读、文化展示等功能。从东侧楼梯上楼，穿过门洞就到书房。'});
 guides.push({position:[7.034,Y+1.65,25.22],title:'莆阳书房 · 阅读展厅',text:'从东阶上楼进门，先看木柱、窗棂和书架。靠窗坐下，翻开桌上的卷页，再从窗边回望文献路。'});
 doors.push({id:'xinghua-study-upstairs',title:'莆阳书房 · 阅读展厅东门',outside:[7.026,23.267],inside:[7.026,25.317]});
 const ground=(u,v)=>{
   if(v>=z1&&v<=z2&&u>=edge&&u<=end)return Y;
   if(v>=z0&&v<z1&&Math.abs(u-x)<=w)return Math.min(Y,(Math.floor((v-z0)/r)+1)*Y/N);
   return base(u,v);
 };
 // Wide indirect daylight from the entry and low-intensity local lights
 // over the circulation and reading surfaces, not a flashlight following
 // the camera. Each visible lamp is mounted to a purlin or a real ceiling.
 const lights=[];
 for(const [u,z,a,day,night] of [[7.07,26.01,2.77,12.5,8],[11.68,27.09,2.68,9.1,10.4]]){
   const y=Y+a;
   box(u,Y+3.57,z,.191,.116,.186,0x765c49);
   rod([u,y+.124,z],[u,Y+3.56,z],.022,0x584837,6);
   rod([u,y+.038,z],[u,y+.148,z],.194,0xa96d42,12,.075);
   const bulb=new T.Mesh(new T.SphereGeometry(.138,low?10:16,6),new T.MeshBasicMaterial({color:0xffe6ae,toneMapped:false}));
   bulb.position.set(u,y,z);bulb.scale.y=.572;bulb.name='书房 · 乳玻璃灯罩';k.group.add(bulb);
   const light=new T.PointLight(0xffdfb5,day,5.63,2);
   light.position.set(u,y-.156,z);light.name='书房 · 阅读暖光';k.group.add(light);
   lights.push({light,day,night});
 }
 return {ground,seats,guides,doors,setNight:t=>{for(const {light,day,night} of lights)light.intensity=day+night*t}};
}
