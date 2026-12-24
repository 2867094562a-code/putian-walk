import {paifangCrown} from './templeV15.js';
// Original geometry from field-photo readings. Source/context: docs/v6-temple-survey.md.
// The reconstruction is schematic where the reference views do not reveal geometry.
export function shaolinApproach(T,K,base,atlas=null){
  const {group,ashlar,box,beam,stone,block,roof,shade,plaque,pavement,quad,low}=K;
  const gray=0x9b9e91,cream=0xc6c7b8,frame=0x686b60,shadow=0x7f8479;
  for(const s of [-1,1]){
    for(const x of [2.78,7.17]){
      const z=24.04,h=x>3?4.16:4.7;
      ashlar(s*x,.376,z,.953,.755,1.116,gray);
      ashlar(s*x,.727,z,1.081,.213,1.186,cream);
      ashlar(s*x,.889,z,.839,.147,.893,shadow);
      if(atlas)atlas.block('pier',s*x,1+h*.5,z,.475,h,.521,cream);
      else ashlar(s*x,1+h*.5,z,.475,h,.521,cream);
      for(const d of [-1,1])ashlar(s*x+d*.164,1+h*.5,z+.267,.039,h-.092,.041,0xc0c3b9);
      for(const y of [1.46,4.707])ashlar(s*x,y,z,.551,.097,.603,gray);
      ashlar(s*x,.955+h,z,.69,.15,.726,cream);
      stone(s*x,1.155+h,z,.255,.30,.253,0xb6b8aa);
      shade(s*x-.6,0,z-.2,.817,1.023,.39);
      block(s*x,z,1.09,1.2);
    }
    const xx=s*4.979;
    box(xx,4.59,24.04,4.493,.49,.569,cream);
    box(xx,4.263,24.04,4.21,.163,.404,gray);
    box(xx,4.99,24.04,4.79,.179,.823,0x737f75);
    for(let i=0;i<6;i++){
      const X=xx+(i-2.5)*.703,y=4.626,z=24.36,w=.584,h=.297;
      ashlar(X,y,z,w,h,.054,shadow);
      if(atlas)atlas.quad('lintel',[[X-w/2,y-h/2,z+.029],[X+w/2,y-h/2,z+.029],
        [X+w/2,y+h/2,z+.029],[X-w/2,y+h/2,z+.029]],cream);
    }
    for(let i=0;i<8;i++){
      const a=i/8,b=(i+1)/8;
      const at=t=>[s*(2.76+4.41*t),5.155+.119*Math.cos(t*Math.PI*2),24.38];
      beam(at(a),at(b),.051,gray,true);
    }
  }
  for(const [y,w,h,c] of [[4.62,5.51,.205,shadow],[4.855,5.77,.269,cream],[5.426,5.75,.28,gray],[5.657,5.93,.185,cream],[5.799,6.17,.102,shadow]])ashlar(0,y,24.04,w,h,.859,c);
  plaque('南少林寺',0,5.119,24.491,3.319,.448);
  // The documented stone paifang is three steps of roof, supported by four
  // old posts. The red inner mountain gate is not moved or borrowed here.
  paifangCrown(K,24.04,atlas);
  // Twin sunken lotus basins and a stone walk leave the mountain axis unobstructed.
  for(const s of [-1,1]){
    const x=s*5.96,Z=-3.78,w=4.08,l=7.21;
    ashlar(x,base+.238,Z,w,.476,l,0xaab3a4);
    ashlar(x,base+.45,Z,w+.22,.15,l+.22,0xc7c8b7);
    box(x,base+.534,Z,w-.38,.044,l-.38,0x4c7565);
    block(x,Z,w+.18,l+.18);
    for(const z of [Z-l*.5,Z+l*.5])ashlar(x,base+.563,z,w+.225,.132,.216,cream);
    for(const x1 of [x-w*.5,x+w*.5])ashlar(x1,base+.563,Z,.217,.132,l,cream);
    for(let i=0;i<10;i++){
      const X=x+Math.sin(i*2.39)*(1.02+i*.068),P=Z+Math.cos(i*2.39)*(1.45+i*.151);
      K.cyl(X,base+.571,P,.347,.035,i%2?0x5e7938:0x728a43,.347,10);
      if(i%3===0)for(let j=0;j<5;j++)stone(X+.081*Math.sin(j*1.257),base+.673,P+.081*Math.cos(j*1.257),.086,.103,.071,0xf4cbc1);
    }
  }
}
export function reformPaving(T,K,H,entry,back,isMountain){
  const Kfloor=isMountain?[0x868a85,0x878d87,0x8c9185,0x95978b,0x808982]:[0x978e83,0x898178,0xa09689,0x958c80,0x9a9287];
  K.pavement(0,H+.051,(entry+back)/2,26.61,18.18,isMountain?12:19,isMountain?14:17,Kfloor);
  // Individual modest rectangular kneeling cushions replace repeated huge cylinders.
  const padGeo=new T.BoxGeometry(1,1,1,4,2,4);
  const a=padGeo.attributes.position;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),y=a.getY(i),z=a.getZ(i);
    const inner=[x,y,z].map((p,k)=>T.MathUtils.clamp(p,-(k===1?.165:.375),k===1?.165:.375));
    const dx=x-inner[0],dy=y-inner[1],dz=z-inner[2],d=Math.hypot(dx,dy,dz);
    const w=d>0?.125/d:0;
    a.setXYZ(i,inner[0]+dx*w,inner[1]+dy*w,inner[2]+dz*w);
  }
  padGeo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({roughness:.97,color:0xffffff});
  const base=isMountain?0x985434:0x661d23;
  const pads=isMountain?[[-3.38,9.104],[0,9.104],[3.38,9.104],[-1.55,5.23],[1.55,5.23]]:[[-3.38,9.104],[0,9.104],[3.38,9.104]];
  const mesh=new T.InstancedMesh(padGeo,mat,pads.length);
  for(const [i,[x,d]] of pads.entries()){
    const z=entry-d;
    const c=isMountain?1.16:.955;
    mesh.setMatrixAt(i,new T.Matrix4().makeScale(.84*c,.349,.665*c).setPosition(x,H+.153,z));
    mesh.setColorAt(i,new T.Color(base));
    K.box(x,H+.25,z,.738*c,.013,.559*c,isMountain?0xbd9b62:0xac6c48);
    K.shade(x+.067,H+.051,z,.497,.412,.28);
  }
  mesh.name='殿堂 / 蒲团';K.group.add(mesh);
  return pads.map(([x,d])=>[x,H,entry-d]);
}
