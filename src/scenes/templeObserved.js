import {paifangCrown} from './templeV15.js';
// Original geometry from field-photo readings. Source/context: docs/v6-temple-survey.md.
// The reconstruction is schematic where the reference views do not reveal geometry.
export function shaolinApproach(T,K,base,atlas=null){
  const {group,ashlar,box,beam,stone,block,roof,shade,plaque,pavement,quad,low}=K;
  const gray=0x9ca4a5,cream=0xd2d4cc,shadow=0x828980;
  // The paired stone drums flank the post inside its existing plinth.
  // Their broad faces look into the bays. Keep the footprint clear.
  const across=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI*.5);
  function drum(x,z){
    for(const side of [-1,1]){
      const Z=z+side*.387;
      ashlar(x,.231,Z,.876,.267,.461,0x495954);
      ashlar(x,.375,Z,.796,.083,.443,0x648084);
      for(const [h,r,width,depth] of [[.796,.405,.712,.23],[1.359,.228,.521,.207],[1.702,.146,.418,.134]]){
        const center=z+side*depth,segments=low?10:16;
        K.cyl(x,h,center,r,width,0x42646a,r,segments,across);
        for(const t of [-1,1]){
          K.cyl(x+t*(width*.5+.013),h,center,r*.884,.031,0x688788,r*.884,segments,across);
          if(!low)K.cyl(x+t*(width*.5+.034),h,center,r*.715,.018,0x507579,r*.715,segments,across);
        }
      }
    }
  }
  for(const s of [-1,1]){
    for(const x of [2.78,7.17]){
      const z=24.04,h=x>3?4.16:4.7;
      ashlar(s*x,.071,z,.963,.142,1.116,0x566464);
      ashlar(s*x,.567,z,.489,.892,.521,cream);
      drum(s*x,z);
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
  // Front view 06-071 / 06-088. In elevation each character appears
  // in reverse screen order so the inscription reads from right to left.
  plaque('寺林少南',0,5.52,24.49,4.33,1.19,{
    frame:0x373433,ground:0x1e2327,face:'#1a2124',letters:'#e9bc67',
    font:'bold 147px "KaiTi","STKaiti","FangSong",serif'
  });
  // Short intermediate lintels rise from the existing post caps. Keep the
  // side openings and all four original footings clear for the visitor.
  for(const s of [-1,1]){
    ashlar(s*2.78,5.884,24.04,.58,1.33,.68,cream);
    ashlar(s*3.63,5.377,24.04,.556,.788,.684,cream);
    ashlar(s*3.67,5.634,24.04,2.084,.312,.724,gray);
    ashlar(s*3.68,5.818,24.04,2.486,.172,.796,cream);
    ashlar(s*2.444,4.416,24.04,.637,.187,.619,cream);
    ashlar(s*2.577,4.229,24.04,.441,.2,.548,gray);
    // Cantilevered stone returns support the two lower wing lintels.
    for(let j=0;j<3;j++)for(const side of [-1,1]){
      const w=.262+.14*j;
      ashlar(s*(4.978+side*(1.933-w*.5)),3.901+j*.119,24.04,w,.129,.431,cream);
    }
  }
  ashlar(0,6.184,24.04,5.695,.772,.827,cream);
  ashlar(0,6.556,24.04,5.86,.16,.952,gray);
  for(let i=0;i<12;i++){
    const x=(i-5.5)*.452;
    ashlar(x,6.319+.082*((i-5.5)/5.5)**2,24.492,.349,.116,.175,0xb7b9a9);
  }
  paifangCrown(K,24.04,atlas);
  // Twin sunken lotus basins and a stone walk leave the mountain axis unobstructed.
  for(const s of [-1,1]){
    const x=s*5.96,Z=-3.192,w=4.08,l=5.97;
    ashlar(x,base+.238,Z,w,.476,l,0xaab3a4);
    ashlar(x,base+.45,Z,w+.22,.15,l+.22,0xc7c8b7);
    box(x,base+.534,Z,w-.38,.044,l-.38,0x4c7565);
    block(x,Z,w+.18,l+.18);
    for(const z of [Z-l*.5,Z+l*.5])ashlar(x,base+.563,z,w+.225,.132,.216,cream);
    for(const x1 of [x-w*.5,x+w*.5])ashlar(x1,base+.563,Z,.217,.132,l,cream);
    for(let i=0;i<10;i++){
      const X=x+Math.sin(i*2.39)*(1.02+i*.068),P=Z+Math.cos(i*2.39)*(1.23+i*.121);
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
