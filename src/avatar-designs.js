// Original low-poly playable tourists. Local metres, forward -Z; no downloaded textures.
// Seven articulated meshes per avatar keep performance predictable in co-op.
export const AVATAR_CHOICES=Object.freeze([
 {id:'meizhou',name:'湄洲女',detail:'帆船髻与海蓝大襟，宽裤上红下黑。'},
 {id:'puxian',name:'莆仙戏小生',detail:'赭红戏衣与白水袖，手持折扇的原创小生形象。'},
 {id:'shiyin',name:'十音八乐乐手',detail:'青绿节庆衣，背带斜挎一把南琶。'},
 {id:'mulan',name:'木兰陂护陂人',detail:'竹笠、围布与竹篮，取材自临水巡护的想象。'},
 {id:'shaolin',name:'南少林习武者',detail:'短襟练功服、束带与裹腿，以空手装束呈现。'}
].map(Object.freeze));
export const DEFAULT_AVATAR_ID='meizhou';
const ids=new Set(AVATAR_CHOICES.map(a=>a.id));
export const normalizeAvatarId=id=>ids.has(id)?id:DEFAULT_AVATAR_ID;

const tones={
 meizhou:{top:0x266489,low:0x18415c,hem:0x3e91ad,accent:0xe49961,collar:0x163951,thigh:0xb83f44,shin:0x252f35,shoe:0x202c32,skin:0xe4b18e,hair:0x2d2726,bodyX:1.04,bodyZ:.78,headX:.955,arm:.226},
 puxian:{top:0x9b3449,low:0x722e43,hem:0xe9a456,accent:0xf8d18c,collar:0xffe6ce,thigh:0x853248,shin:0x55334c,shoe:0x292831,skin:0xefbfae,hair:0x362b2d,bodyX:1.06,bodyZ:.74,headX:.948,arm:.237},
 shiyin:{top:0x2e7966,low:0x246855,hem:0x76ad88,accent:0xeec26c,collar:0xf8d7a1,thigh:0x284944,shin:0x283a3e,shoe:0x252f31,skin:0xcd976e,hair:0x2a292c,bodyX:1.075,bodyZ:.80,headX:1.01,arm:.243},
 mulan:{top:0xa5804c,low:0x806039,hem:0xc2a66c,accent:0x849087,collar:0x666652,thigh:0x4c6a6b,shin:0x416267,shoe:0x2a3d3b,skin:0xc8916c,hair:0x342d24,bodyX:1.03,bodyZ:.81,headX:1.06,arm:.231},
 shaolin:{top:0xa49074,low:0x84745f,hem:0xc6b898,accent:0x803844,collar:0x605141,thigh:0x5c5145,shin:0x544e42,shoe:0x342c28,skin:0xd9a27c,hair:0x3c3128,bodyX:1.18,bodyZ:.85,headX:1.065,arm:.258}
};

export function buildTravelerModel(T,{id=DEFAULT_AVATAR_ID,color}={}){
 id=normalizeAvatarId(id);
 const c=tones[id],s=Object.fromEntries(Object.keys(tones).map(k=>[k,id===k]));
 const body=new T.Group();body.name='旅伴/'+id;body.userData.avatarId=id;
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:0});
 const primitives={orb:new T.SphereGeometry(1,14,9),tiny:new T.SphereGeometry(1,9,6),box:new T.BoxGeometry(1,1,1)};
 const pivot=new T.Object3D(),up=new T.Vector3(0,1,0),point=new T.Vector3(),normal=new T.Vector3(),normalMat=new T.Matrix3(),temp=new T.Matrix4(),ink=new T.Color(),C=new T.Color(),qu=new T.Quaternion(),line=new T.Vector3();
 const twopi=Math.PI*2;
 // Build each limb and its props as a single vertex-colored batch. Props move
 // with their parent joint, and no small details become extra draw calls.
 function pack(out={p:[],n:[],c:[]},parent=new T.Matrix4()){
  function add(g,pos=[0,0,0],scale=[1,1,1],hex=0xffffff,rotation=[0,0,0],stripe=0){
   pivot.position.fromArray(pos);pivot.scale.fromArray(scale);
   if(rotation.isQuaternion)pivot.quaternion.copy(rotation);else pivot.rotation.set(...rotation);
   pivot.updateMatrix();temp.multiplyMatrices(parent,pivot.matrix);normalMat.getNormalMatrix(temp);
   const p=g.attributes.position,n=g.attributes.normal,index=g.index;
   ink.set(hex);
   const step=index?index.count:p.count;
   for(let i=0;i<step;i++){
    const j=index?index.getX(i):i;
    const shade=stripe?1+stripe*Math.min(.8,Math.max(-.55,p.getY(j))):1;
    point.fromBufferAttribute(p,j).applyMatrix4(temp);
    normal.fromBufferAttribute(n,j).applyMatrix3(normalMat).normalize();
    C.copy(ink).multiplyScalar(shade);
    out.p.push(point.x,point.y,point.z);out.n.push(normal.x,normal.y,normal.z);out.c.push(C.r,C.g,C.b);
   }
  }
  const orb=(x,y,z,rx,ry,rz,hex,small=false,rot=[0,0,0])=>add(small?primitives.tiny:primitives.orb,[x,y,z],[rx,ry,rz],hex,rot);
  const box=(x,y,z,w,h,d,hex,rot=[0,0,0])=>add(primitives.box,[x,y,z],[w,h,d],hex,rot);
  function lathe(profile,pos,scale,hex,segments=16,rotation=[0,0,0]){
   const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),segments);add(g,pos,scale,hex,rotation,.035);g.dispose();
  }
  function rod(a,b,r,hex,rTop=r,sides=7){
   const A=new T.Vector3(...a),B=new T.Vector3(...b);
   line.subVectors(B,A);const len=line.length();
   if(len<.00005)return;
   qu.setFromUnitVectors(up,line.divideScalar(len));
   const g=new T.CylinderGeometry(rTop,r,len,sides);
   add(g,A.lerp(B,.5).toArray(),[1,1,1],hex,qu);g.dispose();
  }
  function curve(path,r,hex,sides=5,div=Math.max(5,path.length*2)){
   if(path.length===2){rod(path[0],path[1],r,hex,r,sides);return;}
   const g=new T.TubeGeometry(new T.CatmullRomCurve3(path.map(q=>new T.Vector3(...q))),div,r,sides,false);
   add(g,[0,0,0],[1,1,1],hex);g.dispose();
  }
  function hoop(rx,rz,y,x,z,r,hex,segments=22){
   const path=[];for(let i=0;i<=segments;i++){const a=i/segments*twopi;path.push([x+rx*Math.cos(a),y,z+rz*Math.sin(a)]);}
   curve(path,r,hex,5,segments);
  }
  // Slim ribbon in an x-y plane. Reverse copies keep the small hand accessory solid.
  function ribbon(points,width,hex,f=0){
   const strip=[],ix=[];
   for(let j=0;j<points.length;j++){
    const p=points[j],q=points[Math.min(points.length-1,j+1)],v=points[Math.max(0,j-1)];
    const L=Math.hypot(q[0]-v[0],q[1]-v[1])||1,t=j/(points.length-1);
    const w=Array.isArray(width)?width[j]:width;
    for(const a of [-1,1])strip.push(p[0]+a*w*(q[1]-v[1])/L,p[1]-a*w*(q[0]-v[0])/L,p[2]+a*f*t);
    if(j+1<points.length){const b=j*2;ix.push(b,b+2,b+1,b+1,b+2,b+3);}
   }
   // Independent back vertices keep face normals from cancelling (sleeves,
   // collars and fan ribs all share the avatar's single opaque material).
   const n=strip.length/3,back=[];
   for(let j=0;j<ix.length;j+=3)back.push(n+ix[j],n+ix[j+2],n+ix[j+1]);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute([...strip,...strip],3));g.setIndex([...ix,...back]);g.computeVertexNormals();
   add(g,[0,0,0],[1,1,1],hex);g.dispose();
  }
  function inFrame(pos,rot,fn){
   const Q=new T.Quaternion().setFromEuler(new T.Euler(...rot));
   const transform=parent.clone().multiply(new T.Matrix4().compose(new T.Vector3(...pos),Q,new T.Vector3(1,1,1)));
   fn(pack(out,transform));
  }
  function finish(group){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(out.p,3));
   g.setAttribute('normal',new T.Float32BufferAttribute(out.n,3));
   g.setAttribute('color',new T.Float32BufferAttribute(out.c,3));g.computeBoundingSphere();
   const m=new T.Mesh(g,material);m.name=group.name+'/网格';group.add(m);return m;
  }
  return {orb,box,lathe,rod,curve,hoop,ribbon,inFrame,finish};
 }
 const B=pack(),red=0xe76358,clothGold=0xeeb36f;
 const hairY=s.mulan?1.507:s.shaolin?1.59:1.578;
 const headY=s.puxian?1.488:1.475;
 const dx=c.headX,dz=s.mulan?.964:.92,headR=.1635;
 B.lathe([[0,1.278],[.072,1.278],[.074,1.345],[.081,1.393],[0,1.393]],[0,0,0],[1,1,.843],c.skin,12);
 B.lathe([[0,.64],[.203,.64],[.224,.665],[.221,.701],[.193,.797],[.195,.91],[.242,1.08],[.239,1.162],[.191,1.218],[.104,1.277],[.086,1.286],[0,1.286]],
  [0,0,0],[c.bodyX,1,c.bodyZ],c.top,20);
 B.lathe([[0,.65],[.205,.65],[.224,.671],[.225,.698],[.220,.727],[0,.727]],[0,0,0],[c.bodyX+.013,1,c.bodyZ+.015],c.low,20);
 B.hoop(.219*c.bodyX,.223*c.bodyZ,.685,0,0,.006,c.hem);
 // Full cheeks / jaw distinct from the top of the head, not a featureless sphere.
 B.orb(0,headY,-.004,headR*dx,.194,headR*dz,c.skin);
 B.orb(0,headY-.074,-.028,.105*dx,.118,.123,c.skin);
 for(const side of [-1,1]){
  B.orb(side*.149*dx,headY-.024,.008,.036,.053,.031,c.skin,true);
  B.orb(side*.166*dx,headY-.026,-.012,.013,.024,.014,0xbc825f,true);
  const x=side*.062*dx;
  B.orb(x,headY+.016,-.143,.029,.012,.014,s.puxian?0xffeadb:0xf2e5cf,true,[0,side*.26,side*.09]);
  B.orb(x,headY+.017,-.155,.0108,.0102,.007,0x332622,true);
  B.orb(x-.0025,headY+.0203,-.1603,.0036,.0036,.0023,0xfff1de,true);
  B.curve([[x-side*.024,headY+.053,-.145],[x,headY+.060,-.153],[x+side*.025,headY+.053,-.145]],.0057,c.hair);
  if(s.puxian||s.meizhou) B.orb(side*.106*dx,headY-.028,-.119,.024,.012,.007,s.puxian?0xe59182:0xd79379,true);
 }
 B.orb(0,headY-.013,-.156,.027,.035,.027,c.skin,true);
 B.curve([[-.030,headY-.068,-.144],[0,headY-.074,-.154],[.029,headY-.067,-.144]],.0048,s.puxian?0x99566a:0x9a5d4c,5,5);
 B.lathe([[0,hairY-.081],[.158*dx,hairY-.081],[.169*dx,hairY-.047],[.169*dx,hairY],[.142*dx,hairY+.048],[.096*dx,hairY+.080],[0,hairY+.095]],
  [0,0,.032],[1,1,.88],c.hair,18);
 if(s.meizhou||s.puxian){
  B.orb(.13*dx,headY+.061,-.053,.040,.072,.054,c.hair,true,[0,.36,.25]);
  B.orb(-.132*dx,headY+.059,-.049,.039,.071,.053,c.hair,true,[0,-.34,-.24]);
 }
 // Tiny badge can use the assigned peer tint; character palettes never get overwritten.
 const identity=Number.isFinite(color)?color:c.accent;
 B.orb(.105,.858,-.152,.012,.012,.008,identity,true);
 const collar=[[.083,1.26,-.087],[.052,1.214,-.157],[-.016,1.15,-.207],[-.11,1.072,-.190],[-.145,.995,-.176]];
 B.ribbon(collar,s.shaolin?.026:.020,c.collar,.003);
 const crossing=[[-.081,1.26,-.095],[-.056,1.209,-.160],[-.011,1.153,-.212]];
 B.ribbon(crossing,.024,c.collar);
 B.curve([[.159,.73,-.125],[.115,.755,-.164],[.047,.762,-.184],[-.024,.762,-.188],[-.114,.753,-.169],[-.171,.728,-.115]],.005,c.hem);
 const knotColors=[0xe99c65,0xe68860,0xe88870];
 if(s.meizhou){
  // The head reads as the symmetrical wind-filled sail from side/back, not a cap.
  B.orb(0,1.669,.041,.093,.092,.121,c.hair,false,[.28,0,0]);
  B.orb(0,1.623,.176,.067,.137,.102,c.hair,false,[-.352,0,0]);
  B.orb(0,1.694,.148,.060,.076,.114,0x3c2b26,true,[-.46,0,0]);
  for(const a of [-1,1]){
   B.curve([[.048*a,1.742,.074],[.077*a,1.683,.103],[.058*a,1.637,.168],[.032*a,1.672,.235]],.009,red);
   B.curve([[.116*a,1.61,.059],[.086*a,1.633,.131],[.064*a,1.608,.187],[.04*a,1.642,.244]],.0058,0xc0ad9a);
   B.orb(.112*a,1.613,.063,.021,.022,.016,0xd7cbb0,true);
  }
  B.rod([-.152,1.661,.143],[.146,1.663,.143],.0078,0xc8bdd0);
  B.orb(-.148,1.668,.144,.016,.024,.016,0xdacfbb,true);
  for(let i=0;i<4;i++){const y=1.106-i*.037;B.orb(-.082-i*.021,y,-.194+i*.009,.019,.008,.007,clothGold,true);}
  for(let i=0;i<3;i++){
   const x=-.099+i*.049;
   B.curve([[x-.019,.733,-.171],[x-.012,.758,-.183],[x,.754,-.184],[x+.014,.772,-.186],[x+.023,.745,-.18]],.005,knotColors[i]);
  }
 }
 if(s.puxian){
  // Folded scholar's theatrical hat, distinctly horizontal flanking tabs.
  B.lathe([[0,1.588],[.174,1.588],[.181,1.622],[.162,1.704],[.149,1.738],[.109,1.773],[0,1.78]],
   [0,0,.015],[1,1,.83],0x38303c,16);
  B.hoop(.172,.145,1.624,0,.015,.008,0xe2a85c);
  for(const a of [-1,1]){
   B.orb(a*.212,1.68,.041,.146,.043,.039,0x49343d,false,[0,-a*.18,a*.13]);
   B.curve([[a*.125,1.654,.021],[a*.229,1.646,.016],[a*.331,1.685,.018]],.007,clothGold,6,8);
  }
  B.orb(0,1.701,-.113,.047,.049,.015,0x985068,true);
  B.orb(0,1.701,-.13,.027,.024,.012,0xf2b876,true);
  B.lathe([[0,.731],[.216,.731],[.233,.741],[.228,.758],[.22,.776],[0,.776]],[0,0,0],[c.bodyX,1,c.bodyZ],0xe9bd82,20);
  B.curve([[-.021,.856,-.157],[.002,.883,-.162],[.019,.855,-.167],[.004,.827,-.174],[-.021,.856,-.157]],.008,0xefa870);
  for(const a of [-1,1])B.curve([[a*.027,.821,-.169],[a*.078,.859,-.161],[a*.11,.858,-.153],[a*.135,.88,-.149]],.008,0xeac6a0);
 }
 if(s.shiyin){
  // Slender softer cap and lute. The sculpted front, back, neck, frets and peg
  // silhouettes remain legible as a pear-bodied plucked instrument from a distance.
  B.orb(0,1.617,.046,.169,.065,.158,0x3d4743);
  B.box(0,1.586,-.059,.234,.021,.209,0x566a5d,[.095,.0,.08]);
  B.curve([[.176,1.15,-.095],[.091,1.069,-.204],[-.034,.96,-.207],[-.139,.861,-.157]],.019,0xd6b276);
  B.curve([[.165,1.173,.096],[.107,1.119,.174],[.046,1.046,.191],[-.054,.967,.183],[-.132,.875,.158]],.017,0x93aa81);
  B.inFrame([.116,.909,-.216],[0,-.19,.53],P=>{
   const g=[[0,-.22],[.074,-.211],[.129,-.174],[.16,-.107],[.159,-.041],[.137,.034],[.093,.103],[.051,.169],[.034,.210],[0,.21]];
   P.lathe(g,[0,0,.014],[1,1,.325],0x72442c,18);
   P.lathe(g,[0,0,-.014],[.972,1,.197],0xd5a363,18);
   P.box(0,.288,-.003,.064,.276,.055,0x8e5734,[.025,0,0]);
   P.orb(0,.436,.009,.05,.058,.032,0x704831,true,[.15,0,0]);
   P.box(0,-.120,-.050,.111,.022,.013,0x89532f);
   for(let j=0;j<4;j++){
    const x=(j-1.5)*.0102;
    P.curve([[x,-.116,-.061],[x,.061,-.053],[x,.227,-.036],[x,.416,-.030]],.0018,0xffdf9a,4,8);
    const sign=j%2?1:-1,y=.358+j*.026;
    P.rod([0,y,.001],[sign*.054,y,.006],.006,0x715235);
    P.orb(sign*.052,y,.007,.015,.010,.013,0x8d6743,true);
   }
   for(let j=0;j<8;j++){
    const y=.035+j*.034;
    P.box(0,y,-.043+Math.max(0,y-.09)*.036,y<.091?.109:.067,.006,.007,0xa17443);
   }
   for(const a of [-1,1])P.orb(a*.060,-.058,-.060,.013,.022,.004,0x95623f,true,[0,0,.24*a]);
  });
 }
 if(s.mulan){
  // Fine bamboo stitches sit above a solid conical hat; the weave is sculpted.
  B.inFrame([0,1.58,.031],[.025,0,-.09],H=>{
   const crown=[[0,.202],[.026,.200],[.083,.187],[.188,.120],[.292,.05],[.374,.031]];
   const roofAt=r=>{
    const j=crown.findIndex(a=>a[0]>=r),l=crown[Math.max(0,j-1)],q=crown[j];
    return j<1?crown[0][1]:T.MathUtils.lerp(l[1],q[1],(r-l[0])/(q[0]-l[0]));
   };
   H.lathe([[0,-.011],[.306,-.011],[.375,.008],...crown.slice().reverse()],
    [0,0,0],[1,1,.92],0xc79a5b,30);
   for(let j=0;j<8;j++){
    const r=.052+j*.044;
    H.hoop(r,r*.92,roofAt(r)+.0023,0,0,.003,j%2?0xa58048:0xe5bc77,20);
   }
   for(let j=0;j<16;j++){
    const a=j/16*twopi,ct=Math.cos(a),st=Math.sin(a);
    H.curve([.058,.083,.188,.292,.357].map(r=>[r*ct,roofAt(r)+.0026,.92*r*st]),.0028,j%2?0xe0b675:0xb28b52,4,5);
   }
  });
  B.curve([[-.157,1.592,-.021],[-.154,1.449,-.094],[-.073,1.386,-.122],[.051,1.362,-.115],[.147,1.419,-.098],[.155,1.57,-.013]],.009,0x7d6948);
  B.ribbon([[-.144,1.092,-.164],[-.106,.958,-.18],[.028,.835,-.19],[.138,.766,-.151]],.018,0x526862);
  B.box(.099,.765,-.157,.19,.155,.029,0x768986,[0,.195,-.074]);
  B.box(.102,.834,-.171,.2,.031,.04,0xa4a697,[0,.18,-.07]);
  // Low side/back basket, wattle strips and handle; pelvis attachment avoids
  // floor collision during a step and hand clipping while sitting.
  B.inFrame([.241,.721,.195],[.15,-.25,-.16],P=>{
   P.lathe([[0,-.14],[.098,-.14],[.112,-.123],[.137,-.087],[.149,-.038],[.154,.092],[.164,.106],[.158,.128],[.145,.131],[.139,.112],[.138,.066],[.114,-.065],[.091,-.099],[0,-.099]],
    [0,0,0],[1,1,.83],0xa57542,18);
   for(let i=0;i<8;i++){const r=.113+.007*i;P.hoop(r,r*.827,-.111+i*.031,0,0,.0056,i%2?0xc99b61:0x765132,16);}
   for(let j=0;j<14;j++){
    const a=twopi*j/14,ct=Math.cos(a),st=Math.sin(a);
    P.curve([[.116*ct,-.109,.096*st],[.142*ct,-.016,.12*st],[.157*ct,.104,.129*st]],.0042,0xdfb580,5,6);
   }
   P.curve([[-.147,.091,0],[-.091,.232,0],[0,.261,0],[.095,.222,0],[.147,.089,0]],.013,0xc89960,6,13);
  });
 }
 if(s.shaolin){
  B.orb(0,1.595,.044,.166,.077,.155,c.hair);
  B.hoop(.172,.152,1.593,0,.025,.013,0x796457);
  B.curve([[-.158,1.585,.096],[-.171,1.545,.151],[-.168,1.525,.216]],.016,0x796457);
  B.curve([[-.158,1.584,.098],[-.139,1.54,.18],[-.126,1.475,.208]],.012,0x796457);
  B.lathe([[0,.774],[.251,.774],[.253,.794],[.247,.83],[.243,.844],[0,.844]],[0,0,0],[1,1,.848],0x823f42,20);
  B.orb(-.142,.807,-.158,.056,.042,.034,0x9b514d,true,[0,.143,.29]);
  B.ribbon([[-.142,.808,-.177],[-.191,.777,-.195],[-.199,.698,-.167]],[.015,.027,.034],0x9c5c53);
  B.ribbon([[-.129,.804,-.175],[-.153,.732,-.197],[-.133,.674,-.166]],[.023,.022,.029],0x7b393c);
  for(let i=0;i<3;i++)B.orb(-.091-i*.023,1.096-i*.037,-.19+i*.008,.018,.010,.008,0x685544,true);
 }
 B.finish(body);

 const arms=[],legs=[],shins=[];
 for(const a of [-1,1]){
  const arm=new T.Group(),leg=new T.Group(),shin=new T.Group();
  arm.name=a<0?'左臂':'右臂';leg.name=a<0?'左腿':'右腿';shin.name=a<0?'左小腿':'右小腿';
  arm.position.set(c.arm*a,1.18,0);leg.position.set((s.puxian?.109:s.shaolin?.106:.095)*a,.71,0);shin.position.set(0,-.304,0);
  const A=pack(),L=pack(),S=pack();
  const trim=s.meizhou?.102:s.puxian?.127:s.shiyin?.092:s.mulan?.102:.105;
  const left=a<0,shoulder=.018*a;
  if(s.shaolin){
   A.lathe([[0,-.168],[.082,-.168],[.093,-.126],[.101,-.067],[.100,.010],[.073,.052],[0,.067]],
    [shoulder,0,0],[1,1,.91],c.top,17,[0,0,.18*a]);
   A.lathe([[0,-.161],[.088,-.161],[.095,-.158],[.096,-.131],[.092,-.120],[0,-.120]],
    [.039*a,0,0],[1,1,.89],c.hem,17,[0,0,.08*a]);
   A.orb(.064*a,-.234,-.007,.064,.117,.059,c.skin,false,[0,0,.18*a]);
  }else{
   A.lathe([[0,-.328],[trim*.90,-.328],[trim*.94,-.301],[trim*.79,-.245],[trim*.79,-.165],[trim*.93,-.079],[trim*.93,-.015],[trim*.76,.043],[trim*.42,.071],[0,.078]],
    [shoulder,0,0],[1,1,.89],c.low,18,[0,0,.17*a]);
   A.lathe([[0,-.296],[trim*.972,-.296],[trim*.972,-.278],[trim*.90,-.248],[0,-.248]],
    [.059*a,0,.003],[1,1,.89],c.hem,18,[0,0,.038*a]);
  }
  A.orb(.075*a,-.349,-.006,.052,.070,.045,c.skin,false,[0,0,.16*a]);
  A.orb(.047*a,-.344,-.025,.020,.030,.023,c.skin,true);
  const wide=s.meizhou?.103:s.puxian?.112:s.mulan?.087:s.shaolin?.097:.082;
  const knee=s.meizhou?.102:s.puxian?.091:s.mulan?.086:s.shaolin?.089:.077;
  L.lathe([[0,-.305],[knee*1.065,-.305],[knee*1.064,-.282],[wide,-.15],[wide,.005],[wide*.92,.081],[0,.081]],
   [0,0,0],[1,1,1.02],c.thigh,16);
  S.orb(0,-.025,0,knee*.86,.062,knee*.87,c.shin);
  S.lathe([[0,-.302],[knee*.786,-.302],[knee*.856,-.266],[knee*.87,-.104],[knee*.93,-.027],[knee*.86,.021],[0,.025]],
   [0,0,0],[1,1,1.03],c.shin,17);
  const shoew=s.mulan?.100:s.puxian?.086:.091,zDepth=s.shaolin?.131:s.mulan?.139:.142;
  S.orb(0,-.34,-.059,shoew,.054,zDepth,c.shoe,false,[0,.047*a,0]);
  S.orb(0,-.373,-.052,shoew+.004,.028,zDepth+.005,0x383330,false,[0,.04*a,0]);
  S.orb(0,-.318,-.034,.077,.061,.084,c.shoe,false);
  if(s.meizhou){
   L.hoop(wide*.998,wide*.93,-.245,0,0,.0057,0xd06c68,17);
   S.hoop(knee*.81,knee*.84,-.260,0,0,.007,0xc24555,18);
   S.curve([[-.064,-.332,-.11],[0,-.322,-.157],[.061,-.333,-.13]],.005,0xaa684b,6,10);
   A.hoop(trim*.934,trim*.818,-.291,.053*a,0,.009,0x539cb3,17);
  }
  if(s.puxian){
   // Long white fold lies with each arm independently (no rigid floating sleeve).
   A.lathe([[0,-.505],[.052,-.495],[.062,-.457],[.084,-.400],[.098,-.343],[.100,-.305],[0,-.299]],
    [.080*a,0,.026],[1.02,1,.79],0xf7e4d7,18,[0,0,.120*a]);
   for(let j=0;j<4;j++)A.curve([[(.059+j*.008)*a,-.309,.065],[(.066+j*.011)*a,-.376,.093],[(.084+j*.008)*a,-.456,.089]],.004,0xc8adb0);
   L.hoop(wide*.924,wide*.938,-.187,0,0,.006,0xd19670,17);
   if(left) A.inFrame([-.111,-.374,-.115],[.12,.06,.65],P=>{
    const span=[-.94,-.72,-.49,-.25,0,.25,.49,.72,.94],R=.234;
    const q=(t,r,z)=>[Math.sin(t)*r,.014+Math.cos(t)*r,z];
    for(let i=0;i+1<span.length;i++){
     const x=span[i],y=span[i+1],col=i%2?0xe7d2a9:0xeec69a;
     P.ribbon([q((x+y)/2,.023,0),q((x+y)/2,.099,0),q((x+y)/2,.178,0),q((x+y)/2,R,0)],[.005,.014,.025,.030],col,.014*(i%2?1:-1));
    }
    for(let j=0;j<span.length;j++)P.rod([0,.007,-.009],q(span[j],R-.007,-.005),.0035,j===0||j===span.length-1?0x8d573c:0xb78a60,undefined,5);
    P.curve(span.map(t=>q(t,R,-.005)),.0052,0x977150,6,14);
    P.curve(span.map(t=>q(t,R*.70,-.008)),.0032,0x9c6352,5,14);
    P.orb(0,.011,-.014,.016,.014,.011,0x9c6e43,true);
   });
  }
  if(s.shiyin){
   A.curve([[.051*a,-.139,-.075],[.063*a,-.194,-.090],[.061*a,-.246,-.086]],.006,c.accent);
   A.hoop(trim*.965,trim*.885,-.278,.050*a,.005,.006,c.accent);
   S.hoop(knee*.82,knee*.86,-.265,0,0,.007,0x688d80,17);
  }
  if(s.mulan){
   A.orb(.075*a,-.278,-.007,.086,.051,.080,0xc6a06a,false,[.1,0,.18*a]);
   for(const y of [-.192,-.221,-.248])A.hoop(.084,.071,y,.060*a,0,.004,0x84633e,15);
   for(let j=0;j<3;j++)S.hoop(knee*.83,knee*.82,-.269+.018*j,0,0,.005,0x849285,17);
  }
  if(s.shaolin){
   A.lathe([[0,-.309],[.086,-.309],[.093,-.299],[.095,-.232],[.089,-.208],[0,-.208]],[.064*a,0,0],[1,1,.85],0x8c514a,15);
   for(let j=0;j<3;j++)A.hoop(.090,.076,-.294+j*.026,.062*a,0,.0058,0xddb994,14);
   S.lathe([[0,-.300],[.072,-.300],[.080,-.256],[.083,-.163],[.09,-.10],[0,-.10]],[0,0,0],[1,1,.91],0xc4b698,17);
   for(let j=0;j<5;j++)S.hoop(.079+j*.0015,.076+j*.0015,-.285+j*.039,0,0,.0045,j%2?0xe2cbab:0x928670,15);
  }
  A.finish(arm);L.finish(leg);S.finish(shin);
  leg.add(shin);body.add(arm,leg);arms.push(arm);legs.push(leg);shins.push(shin);
 }
 Object.values(primitives).forEach(g=>g.dispose());
 return {body,arms,legs,shins};
}
