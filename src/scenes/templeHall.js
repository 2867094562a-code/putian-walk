import {guanghuaHallCanopy} from './guanghuaHallCanopy.js';
import {shaolinShrine} from './shaolinShrine.js';
import { reformPaving } from './templeObserved.js';
import { altarCraft, leafProfile } from './templeRelief.js';
// An authored gallery-scale interpretation, not survey geometry. See docs/temple-fields.md.
// These figures are made from curved profiles, layered drapery and a relief lotus base.
// They remain entirely static, separate from the interactive educational exhibits.
function seatedGroup(T,K,y,z,lacquer) {
  const {group,low,beam,cyl,stone,box}=K, cache=new Map(), dummy=new T.Object3D();
  const gold=lacquer?0xe9ab4d:0xc19656,amber=lacquer?0xba732a:0x946435,pale=lacquer?0xf6cb72:0xd9ad71,deep=0x604026;
  function place(key,make,p,size,hex,rx=0,ry=0,rz=0){
    if(!cache.has(key))cache.set(key,{geo:make(),items:[]});
    dummy.position.fromArray(p);dummy.scale.fromArray(size);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
    cache.get(key).items.push([dummy.matrix.clone(),new T.Color(hex)]);
  }
  // The different details are built once and instanced across all three sculptures.
  for(const i of [-1,0,1]){
    const x=i*4.77,s=lacquer?(i===0?1.12:.945):(i===0?.955:.856),front=(a,b,c)=>[x+a*s,y+b*s,z+c*s];
    const oval=(a,b,c,w,h,d,m,tilt=0,roll=0)=>place('round',()=>new T.SphereGeometry(1,low?10:16,low?7:11),front(a,b,c),[w*s,h*s,d*s],m,tilt,0,roll);
    const profile=(name,rings,depth,hex)=>place(name,()=>new T.LatheGeometry(rings.map(p=>new T.Vector2(...p)),low?16:28),[x,y,z],[s,s,s*depth],hex);
    const rim=(a,b,c,r,d,m)=>place('rim',()=>new T.TorusGeometry(1,.039,low?4:7,low?28:40),front(a,b,c),[s*r,s*r,s*d],m);
    if(lacquer){
      // A reference inspired by the temple's vertical gold backing, not a scan of iconography.
      const orbit=(a,k=1)=>[Math.sin(a)*1.411*k*(.90+.103*Math.cos(a)),3.45+Math.cos(a)*2.726*k,-.922];
      const geo=new T.Shape();
      for(let j=0;j<=32;j++){
        const [u,v]=orbit(j/16*Math.PI);
        if(!j)geo.moveTo(u,v);else geo.lineTo(u,v);
      }
      place('reredos',()=>new T.ShapeGeometry(geo),[x,y,z-.997],[s,s,1],0x996733);
      for(const k of [.83,.915,.989])for(let j=0;j<36;j++){
        const a=j/18*Math.PI,b=(j+1)/18*Math.PI;
        beam(front(...orbit(a,k)),front(...orbit(b,k)),.033*s,k>.89?pale:amber);
      }
      for(let j=0;j<22;j++){
        const a=j/11*Math.PI,[u,v,d]=orbit(a,.935);
        place('sculptedBacking',()=>leafProfile(T,low),front(u,v,d+.023),[s*.092,s*.139,s*.052],j%2?gold:pale,0,0,-a);
      }
    }else{
      // The broad gallery backdrop reads as traditional timber and rows of small niches.
      // Plain inner medallions keep the more restrained stone-and-brick temple visually distinct.
      place('disc',()=>new T.CylinderGeometry(1,1,1,low?24:40),front(0,3.8,-.81),[1.48*s,.103,1.48*s],0x705238,Math.PI/2);
      rim(0,3.8,-.738,1.445,1.287,amber);rim(0,3.8,-.735,1.286,.592,gold);
    }
    for(const [h,r,th,m] of [[.102,1.87,.204,amber],[.239,1.78,.106,pale],[.39,1.63,.244,gold],[.575,1.73,.091,amber],[.689,1.64,.148,pale]]){
      cyl(...front(0,h,0),r*s,th*s,m,r*s,16,Math.PI/16);
    }
    // Alternating pointed inner and outer lotus petals are modelled on both sides.
    for(let n=0;n<20;n++){
      for(let j=0;j<2;j++){
        const a=(n+j*.5)*Math.PI/10,r=j?1.711:1.671;
        place('petal',()=>leafProfile(T,low),front(Math.sin(a)*r,j?.383:.51,Math.cos(a)*r),[.281*s,.237*s,.132*s],j?gold:pale,0,a);
      }
    }
    oval(0,1.012,0,1.527,.392,1.063,amber);
    for(const d of [-1,1]){
      oval(.717*d,1.27,.046,.99,.398,.863,gold,-.15,-.045*d);
      oval(d*.494,1.36,.571,.881,.234,.354,pale,-.044,d*.136);
    }
    profile('robes',[[0,1.19],[1.154,1.19],[1.056,1.55],[.918,1.99],[.879,2.38],[.971,2.841],[1.037,3.012],[.875,3.2],[.52,3.343],[.346,3.387],[0,3.39]],.675,gold);
    // Crossing, tapering folds of a draped garment.
    for(let j=0;j<4;j++){
      const ribbon=[[-.78,3.216,.367],[-.54,2.944-j*.157,.621],[-.176,2.716-j*.212,.686],[.242,2.604-j*.186,.638],[.765,2.553-j*.129,.415]];
      for(let k=1;k<ribbon.length;k++)beam(front(...ribbon[k-1]),front(...ribbon[k]),.029*s,j%2?amber:pale);
    }
    for(const d of [-1,1]){
      oval(d*.986,2.354,.104,.365,.893,.431,gold,.17,d*.168);
      oval(d*.779,1.799,.521,.792,.326,.398,amber,-.161,d*.212);
      oval(d*.65,1.91,.68,.622,.234,.263,gold,-.123,d*.118);
      oval(d*.203,1.863+d*.051,.834,.388,.125,.203,pale,-.06,d*.08);
      oval(d*.162,2.004,.787,.17,.052,.084,gold,-.14,d*.274);
    }
    // Fine robe hems, wrist creases and overlapping fingers are fixed geometry.
    for(const d of [-1,1]){
      for(let k=0;k<4;k++){
        place('digit',()=>new T.SphereGeometry(1,low?8:12,low?5:7),
          front(d*(.199+k*.008),1.846+d*.051+k*.034,1.005-k*.013),
          [s*(.226-k*.019),.023*s,.038*s],k%2?gold:pale,0,0,d*.055);
      }
      for(let j=0;j<3;j++){
        const at=t=>front(d*(.123+1.178*t),1.289-j*.097+.113*Math.cos(t*4.196),.951-.258*t*t+.029*Math.sin(j));
        for(let l=0;l<7;l++)beam(at(l/7),at((l+1)/7),.018*s,j===1?pale:amber);
      }
    }
    cyl(...front(0,3.407,0),.34*s,.485*s,gold,.34*s,14);
    profile('face',[[0,3.465],[.212,3.48],[.321,3.533],[.412,3.613],[.49,3.742],[.539,3.888],[.565,3.991],[.564,4.115],[.553,4.249],[.52,4.413],[.362,4.631],[0,4.708]],.967,pale);
    for(const d of [-1,1]){
      oval(d*.551,3.886,-.011,.092,.259,.155,gold,-.069,d*.082);
      oval(d*.574,3.692,.054,.072,.155,.091,pale,.023,d*.082);
      oval(d*.561,3.885,.114,.036,.13,.029,amber,-.072,d*.105);
      for(const h of [0,1]){
        const arch=t=>{
          const x=.071+t*(h?.281:.254);
          return front(d*x,h?4.066+.038*Math.sin(t*3.16)+.031*t:3.98-.018*Math.sin(t*3.19)+.017*t,Math.sqrt(.565**2-x*x)*.967+.009);
        };
        for(let n=0;n<6;n++)beam(arch(n/6),arch((n+1)/6),(h?.011:.008)*s,h?deep:0x855627);
      }
    }
    oval(0,3.944,.552,.055,.118,.053,gold,-.117);
    oval(0,3.85,.56,.081,.044,.058,gold);
    for(const d of [-1,1]){
      oval(d*.061,3.735,.476,.07,.012,.023,0x9d5428,0,d*.071);
      oval(d*.063,3.847,.531,.04,.021,.026,amber);
    }
    oval(0,3.712,.467,.083,.012,.019,0xc57844);
    oval(0,4.174,.556,.034,.034,.026,0xffefb5);
    const hair=lacquer?0x453123:0x293d42;
    oval(0,4.401,-.017,.568,.438,.552,hair);
    oval(0,4.82,-.065,.219,.209,.242,hair);
    for(let j=0;j<(low?2:4);j++){
      const r=[.525,.489,.414,.304][j],cnt=[11,10,9,7][j];
      for(let k=0;k<cnt;k++){
        const a=(k/(cnt-1)-.5)*Math.PI;
        stone(...front(Math.sin(a)*r,4.37+.117*j-.042*Math.cos(a),Math.cos(a)*r-.017),.078*s,.083*s,.081*s,hair,a);
      }
    }
  }
  const mat=new T.MeshStandardMaterial({roughness:lacquer?.46:.68,metalness:lacquer?.26:.108});
  const petalMaterial=new T.MeshStandardMaterial({roughness:.48,metalness:.27,side:T.DoubleSide});
  for(const [key,{geo,items}] of cache){
    const mesh=new T.InstancedMesh(geo,key==='petal'?petalMaterial:mat,items.length);
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c);});
    mesh.computeBoundingSphere();mesh.name='殿堂 / 静态造像 / '+key;group.add(mesh);
  }
}

// A stepped forecourt rises across the whole site so that walking up the central
// or lateral flights never calls for a teleport, and both side aisles remain usable.
export function templeHall(T,K,base,start,isMountain) {
  const {box,ashlar,pillar,timber,shade,block,beam,stone,roof,pavement,cyl,low,plaque}=K;
  const steps=isMountain?17:4,rise=isMountain?.159:.145,run=isMountain?.411:.449,H=base+steps*rise;
  const porch=start-steps*run,entry=porch-3.66,back=entry-18,altar=back+3.86,mid=entry-9;
  const end=isMountain?-65:-68;
  const color=isMountain?0x6e362d:0x6b4738,paint=isMountain?0xc4bda9:0xba8972;
  const trim=isMountain?0x4b5851:0x6a654e,wood=isMountain?0x4d3025:0x55382e,gold=0xb9985a,lit=0xffe6aa;
  const span=40.8, e=H+(isMountain?8.64:5.54);
  const ground=z=>base+Math.min(steps,Math.max(0,Math.ceil((start-z)/run)))*rise;
  const tiles=isMountain?[0xa5aaa0,0xb3b6ac,0xadada1,0xa0a69e,0xb9baac]:[0xa49d90,0xa6a194,0xb4a89e,0xad9d90,0xb1a79d];
  for(let i=0;i<steps;i++){
    const z=start-(i+.5)*run,h=rise*(i+1);
    box(0,base+h/2-.025,z,span,h+.039,run,0x8c8370);
    for(let j=-6;j<=6;j++)ashlar(j*span/13,base+h-.042,z,span/13-.019,.084,run-.013,tiles[(j+6+i)%5]);
  }
  for(const x of (isMountain?[-12.5,-5.7,5.7,12.5]:[-12.5,12.5])){
    block(x,(porch+start)/2,.48,start-porch+.59);
    for(const z of [start+.066,(porch+start)*.5,porch-.066]){
      const y=ground(z);
      ashlar(x,y+.617,z,.28,1.23,.28,0xbcb29a);
      ashlar(x,y+.137,z,.475,.29,.475,0x9b947e);
      ashlar(x,y+1.24,z,.42,.115,.42,0xe5d5ad);
      stone(x,y+1.424,z,.145,.2,.145,0xe0cfa6);
    }
    for(const d of [.49,1.021])beam([x,base+d,start],[x,H+d,porch],.083,0xcbbfa4,true);
  }
  const len=porch-end;
  box(0,(H-.19)/2,(porch+end)/2,span,H+.09,len,isMountain?0x92978b:0x988b7e);
  pavement(0,H,(porch+end)/2,span,len,21,Math.round(len/1.82),tiles);
  for(const s of [-1,1]){
    box(s*19.86,H+1.88,(end+start)/2,.71,5.1,start-end,paint);
    if(isMountain){
      // The cream wall starts at H-.67. Its front 7 m cross the lower stair
      // treads; join it to the lower court with a genuinely closed ashlar
      // retaining base, contained wholly within the existing wall collision.
      const toe=start+.033, heel=porch-.091, top=H-.641, floor=base-.083;
      ashlar(s*19.86,(top+floor)/2,(toe+heel)/2,.699,top-floor,toe-heel,0x646960);
      const n=7, dy=(top-floor)/n;
      const tones=[0x999c92,0xa0a297,0x8e958b,0x9ca094,0x969b8f];
      for(let j=0;j<n;j++){
        let edge=toe;
        for(let i=0;edge>heel+.015;i++){
          const next=Math.max(heel,edge-(i===0&&j%2?.54:1.074));
          ashlar(s*19.86,floor+dy*(j+.5),(edge+next)/2,.728,dy-.012,edge-next-.012,tones[(i+2*j)%5]);
          edge=next;
        }
      }
      ashlar(s*19.86,top-.084,(toe+heel)/2,.730,.163,toe-heel,0xaeb0a3);
    }
    box(s*19.86,H+4.49,(end+start)/2,1.41,.2,start-end,0x364c4b);
    box(s*19.86,H+4.69,(end+start)/2,.64,.21,start-end,0x566960);
    block(s*19.86,(end+start)/2,.73,start-end);
    for(let j=0;j<7;j++){
      const z=porch-2-j*(len-4)/6;
      box(s*19.47,H+2.03,z,.128,1.84,2.54,wood);
      for(let k=-2;k<=2;k++)box(s*19.36,H+2.03,z+k*.44,.104,1.86,.098,0xeabf76);
    }
  }
  box(0,H+1.92,end+.06,40.5,3.84,.61,paint);
  box(0,H+3.85,end+.06,40.5,.23,1.25,0x395451);
  block(0,end+.06,40.5,.62);
  // Overhead beams, recessed coffer, decorated ceiling and uninterrupted floor.
  const cushions=reformPaving(T,K,H,entry,back,isMountain).map(position=>({position,altar:[Math.abs(position[0])>3?Math.sign(position[0])*4.77:0,H+4.31,altar]}));
  const ceiling=e+(isMountain?-.394:.281);
  timber(0,ceiling+.214,mid,27,.31,18.11,wood);
  for(let i=-4;i<=4;i++){
    if(isMountain||i!==0)timber(i*3.1,ceiling,mid,.234,.321,18.2,0x4e2c22);
    else for(const [z0,z1] of [[-9.10,-4.16],[1.64,9.10]])
      timber(0,ceiling,mid+(z0+z1)/2,.234,.321,z1-z0,0x4e2c22);
  }
  for(let i=-3;i<=3;i++){
    const z=mid+i*2.731;
    if(isMountain||Math.abs(z-mid+1.26)>2.68)timber(0,ceiling-.196,z,26.63,.18,.176,0x793f2c);
    else for(const sign of [-1,1])timber(sign*8.007,ceiling-.196,z,10.616,.18,.176,0x793f2c);
  }
  for(let j=0;j<(isMountain?4:0);j++){
    const r=(isMountain?3:2.1)-j*.472;
    cyl(0,ceiling-.423-j*.175,mid,r,.182,j%2?gold:trim,r,8,Math.PI/8);
  }
  if(isMountain)cyl(0,ceiling-1.071,mid,1.347,.151,0xcebb8b,1.347,20);
  else guanghuaHallCanopy(K,ceiling,mid);
  // One continuous stepped altar and a low rope on separate bronze stands.
  // Lower, finer foreground saves the usual kneeling sightline from the V5 fence.
  const railZ=altar+2.9;
  block(0,altar-.21,16.3,6.37);
  box(0,H+.386,altar,15.92,.771,4.37,wood);
  const AltarFace=isMountain?0x713a2a:0x552f2c;
  box(0,H+.428,altar+2.18,15.93,.634,.14,AltarFace);
  for(const yy of [.121,.714,.799])box(0,H+yy,altar,16.10,.057,4.53,0xab844b);
  for(let i=-9;i<=9;i++){
    const x=i*.835;
    ashlar(x,H+.427,altar+2.271,.751,.409,.037,isMountain?0x75462c:0x896347);
    const vp=(x,y)=>[x,H+y,altar+2.293];
    for(const d of [-1,1]){
      beam(vp(x-.285,.422),vp(x,.422+d*.132),.015,gold,true);
      beam(vp(x+.285,.422),vp(x,.422+d*.132),.015,gold,true);
    }
  }
  for(const s of [-1,1])for(const x of [2.77,7.88]){
    const xx=s*x;
    cyl(xx,H+.06,railZ,.175,.113,0x76513a,.142,12);
    cyl(xx,H+.335,railZ,.041,.593,0xa58250,.041,12);
    cyl(xx,H+.650,railZ,.084,.085,0xbc9559,.064,14);
  }
  for(const [a,b] of [[-7.88,-2.77],[-2.77,2.77],[2.77,7.88]]){
    const R=t=>[a+(b-a)*t,H+.614-.119*Math.sin(Math.PI*t),railZ];
    for(let i=0;i<10;i++)beam(R(i/10),R((i+1)/10),.011,isMountain?0x82483a:0x7a503a);
  }
  if(isMountain)shaolinShrine(T,K,H+.863,altar);
  else seatedGroup(T,K,H+.863,altar,false);
  timber(0,H+4.29,back,26.55,8.58,.44,isMountain?0x493227:0x55392c);
  block(0,back,26.65,.47);
  if(!isMountain)for(const s of [-1,1]){
    // The carved cabinet shelves project from the rear wall. Their
    // visible frontage, including the lamp rims, is solid to the visitor.
    block(s*9.893,back+.484,5.846,.554,H+1.105,H+6.37);
  }
  for(const s of [-1,1]){
    // The two existing carved tall stands reach the same footing and
    // collision as their visible widest moulding, not a ghost prop.
    ashlar(s*8.331,H+.196,altar-.739,.542,.404,.565,0x8f7b68);
    block(s*8.331,altar-.739,.572,.598,H-.027,H+7.883);
  }
  for(let j=-8;j<=8;j++){
    const x=j*1.522;
    box(x,H+4.19,back+.245,1.434,7.36,.114,j%2?0x57382b:0x4d382a);
    box(x+.741,H+4.19,back+.367,.032,7.39,.065,isMountain?0x795b3b:0x916b36);
    if(isMountain||Math.abs(j)<5)continue;
    for(let row=0;row<5;row++){
      const y=H+1.6+row*1.009;
      box(x,y,back+.326,1.18,.81,.132,0x3e2e23);
      box(x,y-.391,back+.505,1.253,.111,.276,gold);
      cyl(x,y-.309,back+.497,.247,.101,0x94662b,.247,10);
      stone(x,y-.188,back+.497,.203,.13,.166,0xb68947);
      stone(x,y+.009,back+.484,.16,.177,.125,0xc09651);
      stone(x,y+.197,back+.473,.086,.093,.092,0xcfad67);
    }
  }
  // Wall bays flank three unobstructed doorways. Side entrances form a through-loop.
  for(const s of [-1,1]){
    for(const [x,w] of [[4.254,4.04],[11.17,4.51]]){
      const Hwall=isMountain?8.44:5.65;
      if(isMountain)timber(s*x,H+Hwall*.5,entry,w,Hwall,.45,wood);
      else {
        ashlar(s*x,H+Hwall*.5,entry,w,Hwall,.473,paint);
        for(let l=0;l<(low?13:24);l++){
          const yy=H+.411+l*(Hwall-.38)/(low?13:24);
          ashlar(s*x,yy,entry+.241,w,.022,.015,0x9a7262);
        }
        ashlar(s*x,H+.498,entry,w,.998,.611,0x867f70);
      }
      block(s*x,entry,w,.48);
      for(const side of [-1,1]){
        if(!isMountain){
          if(x<7)stoneWindow(s*x,H+2.523,entry+side*.274,w*.642,side);
          else{
            const z=entry+side*.269;
            ashlar(s*x,H+2.453,z,2.067,1.56,.123,0x848271);
            ashlar(s*x,H+2.453,z+side*.071,1.779,1.34,.067,0x3e4037);
            for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
              const a=s*x+i*.579,b=H+2.453+j*.395;
              for(const d of [-1,1]){
                beam([a-.263,b,z+side*.117],[a,b+d*.194,z+side*.117],.021,0xb6b29a,true);
                beam([a+.263,b,z+side*.117],[a,b+d*.194,z+side*.117],.021,0xb6b29a,true);
              }
            }
          }
          continue;
        }
        ashlar(s*x,H+.345,entry+side*.263,w-.13,.641,.096,0x9b9182);
        timber(s*x,H+3.5,entry+side*.253,w-.32,3.9,.066,0x776457);
        box(s*x,H+3.48,entry+side*.298,w-.42,3.68,.024,0x413732);
        timber(s*x,H+3.83,entry+side*.326,w-.40,.073,.057,0x6c5341);
        for(let i=-4;i<=4;i++)box(s*x+i*(w-.61)/9,H+3.48,entry+side*.359,.083,3.96,.102,0x714333);
        for(const y of [1.61,2.014,4.961,5.442])box(s*x,H+y,entry+side*.351,w-.29,.111,.145,color);
      }
    }
    for(const t of [2.26,6.2,8.96,12.99]){
      for(const z of [entry+1.44,entry-.061]){
        const h=isMountain?8.02:5.34;
        pillar(t*s,H+h*.5,z,.232,h,color);block(t*s,z,.566,.566);
        cyl(t*s,H+.295,z,.385,.59,0xbaaa8b);
        for(const y of [.592,h-.88,h-.49])cyl(t*s,H+y,z,.282,.113,isMountain?0x937045:0x817767);
      }
      const y=isMountain?7.61:4.91;
      box(t*s,H+y,entry+1.61,1.44,.213,1.21,trim);
      box(t*s,H+y+.30,entry+1.76,1.92,.3,1.52,wood);
    }
    for(const z of [entry-4.1,entry-10.83,entry-15.91]){
      pillar(s*9.39,H+4.12,z,.256,8.24,color);
      block(s*9.39,z,.652,.652);
      cyl(s*9.39,H+.281,z,.391,.563,0xb49775);
      box(s*9.39,H+7.64,z,1.66,.35,.92,trim);
      shade(s*9.39,H+.051,z,1.062,.971);
    }
    // Side portals centred at 6.5 m from the front wall.
    for(const [offset,w] of [[2.34,4.68],[13.17,9.66]]){
      const z=entry-offset;
      timber(13.13*s,H+4.254,z,.392,8.507,w,wood);
      block(13.13*s,z,.423,w);
      for(let i=0;i<(offset<5?2:4);i++){
        const p=z+w/2-1.15-i*2.342;
        box(s*13.13,H+3.824,p,.49,4.45,2.075,isMountain?0x4a3e32:0xffd285);
        if(isMountain){
          timber(s*13.13,H+1.617,p,.622,.115,2.167,0x7c6b54);
          timber(s*13.13,H+6.055,p,.616,.116,2.155,0x6e5446);
        }
        for(let j=-2;j<=2;j++)box(s*13.13,H+3.824,p+j*.4,.603,4.49,.082,color);
        for(const yy of [2.285,4.043,5.341])box(s*13.13,H+yy,p,.691,.091,2.13,color);
      }
    }
    box(s*13.13,H+6.721,entry-6.49,.551,3.661,3.781,wood);
    for(const z of [entry-4.5,entry-8.46]){
      pillar(s*13.13,H+3.36,z,.231,6.72,color);
      block(s*13.13,z,.497,.497);
    }
    // Folded door leaves and jambs, kept out of the three clear openings.
    for(const j of [2.298,6.093,9.046]){
      timber(s*j,H+2.81,entry-.711,.192,5.61,1.532,color);
      block(s*j,entry-.711,.213,1.532);
      for(const h of [.912,3.022,4.827])box(s*j,H+h,entry-.711,.257,.153,1.542,gold);
    }
    // Suspension lanterns, round cushions and guardian rails.
    for(const z of [entry+1.56,entry-3.02,entry-8.31,entry-13.82]){
      const x=s*(z>entry?5.66:6.37),dd=isMountain?0:1.75;
      cyl(x,H+6.654-dd,z,.033,2.93,wood);
      // Ribbed shades and night emissive inserts are built together in altarCraft.
      for(const t of [-1,1])cyl(x,H+5.253-dd+t*.468,z,.437,.116,gold,.437,10);
      cyl(x,H+4.542-dd,z,.043,.363,color);
    }
  }
  function stoneWindow(x,y,z,w,side){
    const mat=new T.MeshStandardMaterial({color:0x282e2a,roughness:.89});
    const disc=new T.Mesh(new T.CircleGeometry(w*.346,low?20:32),mat);
    disc.position.set(x,y,z+side*.056);disc.rotation.y=side<0?Math.PI:0;K.group.add(disc);
    const rim=new T.Mesh(new T.TorusGeometry(w*.365,.093,8,low?24:40),
      new T.MeshStandardMaterial({color:0x878a82,roughness:.91}));
    rim.position.set(x,y,z+side*.064);K.group.add(rim);
    ashlar(x,y-1.354,z,w*1.263,.224,.251,0x98998b);
    ashlar(x,y+1.306,z,w*1.268,.308,.275,0x979487);
    for(const d of [-1,1])ashlar(x+d*w*.572,y,z,.335,2.662,.214,0x9e9a8b);
    for(let i=-4;i<=4;i++){
      const u=i*w*.066;
      const h=2*Math.sqrt((w*.337)**2-u*u);
      box(x+u,y,z+side*.079,.026,h,.055,0x74776d);
    }
  }
  const capH=isMountain?7.06:4.96;
  timber(0,H+capH,entry,26.8,isMountain?3.04:1.19,.512,wood);
  for(const h of (isMountain?[5.593,7.397,8.153]:[4.604,5.119,5.483]))box(0,H+h,entry+.52,26.85,.092,.225,isMountain?0x967344:0x974f40);
  box(0,H+(isMountain?7.7:5.3),entry+.301,26.74,.396,.423,trim);
  // South Shaolin architectural massing follows the temple exterior photo:
  // grey roofs with three visible bands behind a long near porch.
  if(isMountain){
    roof(0,e-1.57,entry+1.89,37.68,8.69,1.68,0x515952,0x5c342c,0xb5ab91);
    // Dense small dark brackets supporting the outer eave, as seen from the lower stair.
    for(let i=-16;i<=16;i++){
      const x=i*1.065,z=entry+5.641,y=e-1.509;
      timber(x,y-.22,z,.27,.15,1.58,0x3f3028);
      timber(x,y-.001,z+.151,.41,.175,.99,0x765143);
      timber(x,y+.175,z+.254,.53,.157,.735,0x593e34);
      beam([x,y-.414,z-.508],[x,y+.196,z+.736],.094,0x503b31,true);
      if(!low)cyl(x,y+.269,z+.484,.087,.092,0xb7aa89,.087,8);
    }
    roof(0,e+3.25,mid,30.62,21.94,3.54,0x4c554d,0x59372d,0xb8ae96);
    box(0,e+5.52,mid,23.72,4.87,11.43,0x8b8880);
    for(let i=-5;i<=5;i++){
      box(i*2.08,e+6.921,mid+5.778,1.86,1.053,.124,0x39362f);
      for(const r of [-1,1])box(i*2.08+.41*r,e+6.89,mid+5.854,.05,1.13,.085,0x77705a);
    }
    roof(0,e+7.92,mid,26.25,14.45,3.183,0x555e53,0x5e3a32,0xc4bda6);
    // Additional sloped end caps follow the three documented flying eave lines.
    for(const [y,z,w,d,r] of [[e-1.57,entry+1.89,37.68,8.69,1.68],[e+3.25,mid,30.62,21.94,3.54],[e+7.92,mid,26.25,14.45,3.183]]){
      for(const sx of [-1,1])for(const sz of [-1,1]){
        const p=[sx*w*.5,y+.235*r,z+sz*d*.5];
        const q=[p[0]+sx*.25,p[1]+.091,p[2]+sz*.106];
        const v=[q[0]+sx*.18,q[1]+.136,q[2]+sz*.07];
        const u=[v[0]+sx*.077,v[1]+.14,v[2]+sz*.037];
        beam(p,q,.065,0xae9a7c);beam(q,v,.053,0x8b6e52);beam(v,u,.038,0xbda68a);
      }
    }
    timber(0,e+2.195,mid+7.64,23.741,1.829,3.4,0x584339);
    for(let i=-5;i<=5;i++)timber(i*2.19,e+2.235,mid+9.37,1.904,.678,.169,0x807d70);
    plaque('大雄宝殿',0,e+2.44,mid+9.558,4.96,.79);
  }else{
    // Guanghua's lower brick court, ochre red-tile sweeps and grey round windows.
    roof(0,e,mid,31.89,22.94,2.673,0x9d6754,0x774c3e,0x9a8a6e,true);
    // Keep solid soffit strips outside the hall; the separate interior ceiling
    // above now leaves the bracketed canopy visible from the floor.
    for(const d of [-1,1]){
      timber(d*14.25,e-.065,mid,1.56,.16,22.25,0x614033);
      timber(0,e-.065,mid+d*10.092,27.07,.16,2.075,0x614033);
    }
    box(0,e+1.951,mid,23.2,2.71,10.64,0x775045);
    roof(0,e+3.126,mid,25.79,14.67,2.49,0xa27059,0x75493a,0xac9f87);
    plaque('大雄宝殿',0,e+2.28,mid+5.398,4.88,.89);
    for(const s of [-1,1]){
      box(s*16.61,H+1.961,entry-.22,6.33,3.92,.57,paint);
      box(s*16.61,H+3.96,entry-.22,6.46,.214,.79,0x8a6151);
      block(s*16.61,entry-.22,6.34,.58);
      // The tree canopy is part of the forecourt silhouette, not a blocking wall.
      K.tree(s*15.3,H,entry+2.49,s<0?10.16:8.31,false,false);
      ashlar(s*15.3,H+.174,entry+2.49,2.04,.348,2.12,0x8a8d7e);
      block(s*15.3,entry+2.49,2.07,2.14);
    }
  }
  return {H,entry,back,altar,cushions,end,porch,ground,setNight:altarCraft(T,K,H,altar,entry,isMountain)};
}
