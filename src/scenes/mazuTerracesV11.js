/*
 * Visual calibration for the authored terrain. No collision dimensions or
 * walking heights are inferred from the source photographs.
 */
const granite=[0xc9c6b8,0xbcb9ae,0xc3c1b5,0xb2afa3,0xcecbbd];
export function coursedTread(k,x,y,z,width,depth,row,mark=true){
 const {box,flat,paving,finishQuad}=k;
 const cols=Math.max(2,Math.round(width/1.26)),step=width/cols;
 // Long, pale rectangular stones reveal each riser against the shaded face.
 // The stone and its weathering stay within millimetres of the same old tread.
 const cuts=[-width/2];
 for(let i=1;i<cols;i++)cuts.push(-width/2+i*step+(row%2?.14:-.12)*step);
 cuts.push(width/2);
 for(let i=0;i<cols;i++){
  const a=cuts[i]+x,b=cuts[i+1]+x,g=.018;
  const col=granite[(i*3+row*2)%granite.length];
  paving((a+b)/2,y+.0024,z-.004,b-a-g,depth-.021,col);
  const F=z+depth/2+.003;
  finishQuad('granite',[a+.009,y-.17,F],[b-.009,y-.17,F],[b-.009,y-.026,F],[a+.009,y-.026,F],(b-a)*.64,.15,i*.21,0,0xe7e4da);
 }
 const edge=z+depth/2-.023;
 box(x,y-.018,edge,width-.021,.039,.056,0xd4d0c0);
 // Clear both the plinth and the 2.4 mm stone surface at the projected shadow range.
 flat(x,y+.0058,edge-.072,width-.075,.021,0xa9a598);
 if(mark)for(const side of [-1,1])flat(x+side*2.33,y+.004,z,.173,depth-.026,0xa38c71);
}

export function retainingFace({box,local,panel,finishQuad},center,side,half,setback,a,b,bottom,top,low){
 const x=center+side*(half+setback-.014),span=a-b,rows=Math.max(2,Math.round((top-bottom)/.39));
 const at=(z,y)=>[x,y,z];
 const stones=[0xb8b3a5,0xb0ada3,0xc6c0b0,0xa6a59c,0xbbb9aa];
 // Joint direction and depth read at eye level. Intersect the façade itself,
 // never the transparent side outside the physical railing.
 local(x,(bottom+top)/2,(a+b)*.5,-side*Math.PI/2,()=>panel('granite',0,0,0,span-.10,top-bottom-.018,span*.41,(top-bottom)*1.27,0xa6a598));
 const reverse=side<0;
 for(let r=0;r<rows;r++){
  const y0=bottom+(top-bottom)*r/rows+.028,y1=bottom+(top-bottom)*(r+1)/rows-.032,pitch=low?2.19:1.55,j=r%2?pitch*.5:0;
  for(let col=0;col<=Math.ceil(span/pitch);col++){
   const L=Math.max(b+.07,b+col*pitch-j+.037),R=Math.min(a-.07,b+(col+1)*pitch-j-.036);
   if(R-L<.11)continue;
   const A=at(L,y0),B=at(R,y0),C=at(R,y1),D=at(L,y1);
   A[0]-=side*.0025;B[0]-=side*.0025;C[0]-=side*.0025;D[0]-=side*.0025;
   finishQuad('granite',...(reverse?[B,A,D,C]:[A,B,C,D]),(R-L)*.57,.44,col*.13,r*.07,stones[(r*5+col*3+side+6)%stones.length]);
  }
 }
 // The projected drip course is outside the stone rail and original collider.
 box(x+side*.021,top-.119,(a+b)*.5,.153,.104,span-.083,0x969586);
 box(x+side*.041,top-.039,(a+b)*.5,.177,.088,span-.082,0xd0cbb8);
}

export const mazuLandmarkStations=[
 {id:'mazu-south-hall',title:'南轴 · 天后殿正面',position:[0,1.65,11.5],look:[0,8.35,-12.1],status:'estimated',fov:70},
 {id:'mazu-west-rise',title:'西轴 · 圣旨门与台地',position:[-38,4.05,-4],look:[-38,9.1,-14.91],status:'estimated'},
 {id:'mazu-twin-towers',title:'高台 · 两座塔楼',position:[-38,7.25,-24.95],look:[-38,14.2,-37.4],status:'verified'},
 {id:'mazu-hall-joinery',title:'天后殿 · 檐内木构',position:[.28,4.65,-11.5],look:[0,6.45,-19.95],status:'interpretive'}
];
