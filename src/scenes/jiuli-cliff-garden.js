import {jiuliRockFace} from './jiuliRockFace.js';

// The cliff is a non-indexed triangle soup in both detail tiers. Grow from
// its real planes; the banks, route and ridge-tree seed stream are separate.
export function cliffGarden(T,parent,cliff,low){
 const stone=jiuliRockFace(T,cliff,low);
 let seed=943817;
 const rnd=()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
 const A=new T.Vector3(),B=A.clone(),C=A.clone(),N=A.clone(),P=A.clone();
 const side=A.clone(),up=A.clone(),axis=new T.Vector3(0,1,0);
 const points=cliff.geometry.getAttribute('position');
 const leaves=[],colors=[],indices=[];
 const tints=[0x42653d,0x385e37,0x567548,0x4c743c,0x6b8743,0x305940];
 const shade=new T.Color();

 // Local coordinates run along the ledge, up the wall and out from it.
 // A dark, irregular skirt closes the gap under each folded spray.
 function tuft(r){
   const color=tints[Math.floor(rnd()*tints.length)];
   shade.setHex(color).multiplyScalar(.75+.48*rnd());
   const width=(.99+.42*rnd())*r,height=(.49+.32*rnd())*r;
   const lean=(rnd()-.5)*.53;
   function vertex(u,v,d,tone){
     const x=u*width,y=(v+lean*u)*height,z=d*r;
     leaves.push(P.x+x*side.x+y*up.x+z*N.x,
                 P.y+x*side.y+y*up.y+z*N.y,
                 P.z+x*side.z+y*up.z+z*N.z);
     colors.push(Math.round(255*shade.r*tone),Math.round(255*shade.g*tone),Math.round(255*shade.b*tone));
     return colors.length/3-1;
   }
   const root=vertex(0,0,-.052,.23);
   const crown=vertex(.22*rnd()-.11,.19,.26+.16*rnd(),.83);
   const phase=6.28*rnd(),count=low?5:7;
   let last;
   for(let i=0;i<count;i++){
     const a=phase+(i+.44*rnd())*Math.PI*2/count;
     const x=Math.cos(a)*(.42+.47*rnd()),y=Math.sin(a)*(.44+.41*rnd());
     const rim=vertex(x,y,.09+.18*rnd(),.65+.51*y+.31*rnd());
     if(i)indices.push(crown,last,rim,root,rim,last);
     last=rim;
   }
   indices.push(crown,last,crown+1,root,crown+1,last);

   // Overlapping sprays vary in length and facing. Their midribs emerge
   // from the same heart; the low tier keeps the folded tips and silhouette.
   const shoots=low?3:6;
   for(let j=0;j<shoots;j++){
     const a=phase+(j+.98*rnd())*Math.PI*2/shoots;
     const dx=Math.cos(a),dy=Math.sin(a);
     const reach=.57+.72*rnd(),w=.19+.18*rnd();
     const x=dx*reach,y=dy*reach+.12;
     const rise=.31+.26*rnd(),tone=.95+.45*rnd()+.32*dy;
     const l=vertex(.62*x-dy*w,.58*y+dx*w+.19,rise-.092,tone*.78);
     const m=vertex(.62*x,.58*y+.19,rise,tone);
     const h=vertex(.62*x+dy*w,.58*y-dx*w+.19,rise-.11,tone*.94);
     const tip=vertex(x,y-.13*rnd(),rise*(.43+.44*rnd()),tone*1.18);
     indices.push(crown,m,l,l,m,tip,crown,h,m,m,h,tip);
   }
   // A few drooping tips divide into two rows of tapering leaflets.
   if(r<.46||rnd()>.27)return;
   const leanDown=(rnd()-.5)*.57,steps=low?3:5;
   let mid=crown;
   for(let i=1;i<=steps;i++){
     const t=i/steps;
     const x=leanDown*t+.092*Math.sin(4*t),y=.18-t*1.94;
     const d=.32+.34*Math.sin(2.4*t),w=.24*(1.21-.88*t);
     const next=vertex(x,y,d,1.1-.27*t);
     const l=vertex(x-w,y-.18,d-.079,1.61-.4*t);
     const h=vertex(x+w,y-.25,d-.11,1.39-.26*t);
     indices.push(mid,next,l,mid,h,next);
     mid=next;
   }
 }

 for(let i=0;i<points.count;i+=3){
   A.fromBufferAttribute(points,i);B.fromBufferAttribute(points,i+1);C.fromBufferAttribute(points,i+2);
   N.crossVectors(B.sub(A),C.sub(A));
   const area=N.length()*.5;if(area<.01)continue;
   N.normalize();if(N.z<0)N.negate();
   if(N.y<-.43||Math.abs(N.y)>.998)continue;
   side.crossVectors(axis,N).normalize();
   up.crossVectors(N,side);
   const picks=Math.min(11,Math.floor(area*(low?.87:1.93)+rnd()));
   for(let j=0;j<picks;j++){
     const u=Math.sqrt(rnd()),v=rnd();
     P.copy(A).addScaledVector(B,u*(1-v)).addScaledVector(C,u*v);
     const {x,y,z}=P;
     if(y<-.51||x< -24||x>20.45)continue;
     // Leave both waterfall sheets and the exposed wet lips clear.
     if(x> -5.84&&x<-.57||x>6.29&&x<10.42)continue;
     const rib=x>-.57&&x<6.29;
     const flank=Math.abs(x-2)>12||y<4.3;
     const colony=.42*Math.sin(.92*x+.27*y+.58*z)+.31*Math.sin(z*.64+.86*y)
       +.28*Math.cos(.71*x-.48*y)+.12*Math.sin(2.66*x+y*.57);
     const shelter=.42*Math.max(-.18,N.y)+.38*(stone.moisture(x,y,z)-.43);
     const band=Math.min(.21,Math.max(0,y-17)*.034);
     const probability=(rib?.84:flank?.13:.066)+.96*colony+shelter+band;
     if(rnd()>probability)continue;
     const r=(.26+.53*rnd()**1.4)*(low?1.49:1)*(rib?1.51:flank?1.16:.92);
     stone.root(x,y,z,r);
     tuft(r);
   }
 }
 const g=new T.BufferGeometry();
 g.setIndex(indices);
 g.setAttribute('position',new T.Float32BufferAttribute(leaves,3));
 g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true));
 g.computeVertexNormals();
 const m=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide});
 const shoots=new T.Mesh(g,m);
 shoots.name='双瀑山脊 · 岩缝灌木与垂蔓';parent.add(shoots);
}
