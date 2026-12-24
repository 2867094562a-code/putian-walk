// Article evidence + Baidu street-view findings are used to reconstruct
// recognizable frontage, never as redistributable images or shop identities.
const asphalt=0x5c5b59,bone=0xb6aca2,wood=0x664a36;
export function wenxianStreet(k,low){
 const {local,box,block,flat,tri,quad,orb,rod,paving,plaque,panel,tree,rnd}=k;
 function twin(i,n,w,x){const cell=w/n;return [x+w*(i/n-.5),cell]}
 function surface(x,z,w,d,y,square=false){
   const ni=Math.ceil(w/1.82),nj=Math.ceil(d/1.61);
   for(let j=0;j<nj;j++)for(let i=0;i<ni;i++){
    const u=x+w*((i+.5)/ni-.5),v=z+d*((j+.5)/nj-.5);
    const approach=square&&Math.abs(u)<2.79,lip=square&&(j===0||j===nj-1);
    const colors=approach?[0xc8bca9,0xc5b6a2,0xcbbda9,0xbfb3a0]:
      lip?[0xb3a38f,0xb7a58f,0xb2a28f,0xaf9f8c]:[0xb8aca0,0xb3aa9f,0xbfb5ac,0xb7ada1];
    const edge=square&&j%2?twin(i,ni,w,x):[u,w/ni];
    if(square&&j%2&&i===0){
      const cell=w/ni;
      paving(x-w/2+cell/4,y,v,cell/2-.015,d/nj-.013,colors[(i+2*j)%4]);
      paving(x+w/2-cell/4,y,v,cell/2-.015,d/nj-.013,colors[(i+2*j+1)%4]);
    }else paving(edge[0],y,v,edge[1]-.015,d/nj-.013,colors[(i+2*j)%4]);

   }
 }
 surface(0,33.648,94.6,4.924,.061,true);
 surface(0,45.31,94.6,7.44,.061);
 surface(0,20.72,38.2,3.682,.024);
 for(const z of [36.112,41.611]){
   box(0,.024,z,94.6,.105,.271,0xa1988f);
   // Asphalt meets a low, continuous stone curb and an understated gutter,
   // not an elevated ornamental platform or a fictional crosswalk.
   const astride=z<40?1:-1;
   flat(0,.011,z+astride*.215,94.6,.109,0x494945);
   for(const x of [-19.45,-6.8,6.65,19.58]){
     flat(x,.014,z+astride*.215,.552,.092,0x494c49);
     for(let i=0;i<6;i++)flat(x+(i-2.5)*.084,.018,z+astride*.215,.024,.077,0x77776b);
   }
   for(let i=-33;i<=33;i++)box(i*1.41,.039,z+.032,1.376,.093,.21,0xc0b7ad);
 }
 flat(0,.004,38.867,98.61,5.49,asphalt);
 for(let i=0;i<32;i++)flat(-47.5+i*3.06,.008,38.886,1.63,.081,0xc5ac5c);
 // Low white road divider from the observed view; breaks to the east and
 // west permit circulation. There is intentionally no invented zebra here.
 for(const s of [-1,1])for(let i=0;i<14;i++){
   const x=s*(4.344+i*2.087),z=38.889;
   // Leave a flush painted centre line beside the two actual curb bays,
   // rather than a low metal barrier inside the mirror/body swept width.
   if(i>=1&&i<=6)continue;
   box(x,.282,z,.044,.552,.047,0xcecec6);
   for(const y of [.221,.493])rod([x-.056,y,z],[x+s*1.99,y,z],.021,0xd4d5ca,5,.021,false);
   if(x>-17&&x<17)block(x+s*.966,z,2.053,.128,.554);
 }
 // Continuous hedge and marker beside the historic doorway, not in it.
 for(const s of [-1,1]){
   const x=s*10.489,z=32.019;
   box(x,.149,z,14.052,.239,.707,0xb4a994);box(x,.287,z,13.984,.052,.654,0x5f5746);
   block(x,z,14.052,.817,.76);
   for(let j=0;j<(low?22:34);j++){
     const n=low?22:34,xx=x+14.103*((j+.5)/n-.5),h=.483+.07*Math.sin(j*1.7);
     orb(xx,h,z,.303+.02*(j%3),.274,.303,(j%2?0x566949:0x5b734d),7,4);
   }
 }
 const markerX=3.977;
 box(markerX,.144,31.972,1.055,.287,.592,0xa89b8c);
 box(markerX,.69,31.972,.803,.948,.286,0x817872);
 panel('granite',markerX,.681,32.126,.797,.941,.45,.61,0xbcb2a8);
 box(markerX,1.182,31.972,.885,.061,.329,0x9b9285);
 plaque('古谯楼',markerX,.765,32.161,.541,.249,'#e3cfb4','#5b5149');
 block(markerX,31.975,1.07,.6,1.25);
 const buildingTints=[0xc3b7a5,0xa8a99e,0xb6a08b,0xbab4aa,0xb1a093,0xada396];
 const glass=[0x49585d,0x6d7f80,0x686f70,0x535e5b];
 const palettes=[0x685645,0x405e60,0x5a4a4b,0x707575,0x6e5143,0x4c5a59];
 function shopBay(start,z,w,h,d,idx,yaw){
  local(start,0,z,yaw,()=>{
   const base=buildingTints[idx%6],style=idx%3,c=palettes[idx%6];
   box(0,(h+3.173)*.5,0,w,h-3.173,d,base);
   box(0,1.58,-d*.137,w,3.16,d*.724,base);
   for(const p of [-1,1])box(p*(w*.5-.089),1.586,d*.33,.179,3.154,d*.34,base);
   box(0,h+.089,0,w+.123,.175,d+.123,0x938a7e);
   // Unlabelled street-front shops, with continuous setbacks, framed large
   // panes and roughed-in lighting; no identifiable logos or duplicate types.
   const f=d*.5;
   box(0,.534,f+.019,w-.065,.283,.277,bone);
   for(const s of [-1,1])box(s*(w*.5-.14),1.632,f+.057,.154,2.346,.294,wood);
   box(0,1.609,f-.087,w-.587,2.097,.049,0x495956);
   const count=style===0?2:style===1?4:3;
   for(let i=0;i<count;i++){
     const p=(i+.5-count/2)*(w-.639)/count;
     const v=(w-.804)/count;
     box(p,1.449,f+.129,v,1.521,.04,glass[(i+idx)%glass.length]);
     box(p,1.466,f+.164,v*.93,1.331,.012,idx%4===0?0x64716a:0x758680);
     box(p-v*.441,1.466,f+.224,.03,1.53,.036,0x5e625a);
     box(p,1.38,f+.179,v*.745,.033,.066,c);
     if((i+idx)%3!==1){
       for(let j=0;j<3;j++)box(p+v*.239*(j-1),1.522-.039*(j%2),f+.173,v*.15,.219+.067*((i+j)%3),.029,[0xb4926c,0xa9aea1,0x827c6b][(idx+j)%3]);
     }
     box(p,1.11,f+.248,(w-.804)/count,.092,.047,0xada69a);
     box(p,2.075,f+.247,(w-.814)/count,.048,.045,0x8f9a95);
     if((i+idx)%3===0)box(p,1.617,f+.248,(w-.873)/count,.229,.04,0xc6ad8d);
   }
   for(const s of [-1,1])box(s*(w*.5-.129),1.476,f+.236,.106,2.435,.119,0xb5ab9e);
   box(0,2.883,f+.264,w-.137,.54,.291,c);
   box(0,2.663,f+.415,w-.138,.052,.054,0xb9ac94);
   const awn=style!==0?.889:.419;
   quad([-w*.47,2.77,f+.325],[w*.47,2.77,f+.325],[w*.47,2.523,f+awn],[-w*.47,2.523,f+awn],c);
   box(0,2.486,f+awn,w*.945,.073,.048,c);
   for(let i=0;i<Math.floor((h-2.42)/2.531);i++){
     const y=4.142+i*2.493;
     box(0,y-.92,f+.066,w-.081,.087,.211,base);
     for(const a of [-1,1]){
       const u=a*w*.233;
       box(u,y,f+.039,w*.403,1.482,.143,0x7d7770);
       box(u,y+.02,f+.126,w*.356,1.223,.049,glass[(i+idx)%glass.length]);
       for(let j=-1;j<=1;j++)box(u+j*w*.091,y,f+.162,.027,1.234,.033,0xb2aca0);
       if((i+idx)%3===0)box(u,y-.522,f+.22,w*.393,.144,.247,0xb3ada4);
     }
   }
   if(idx%4===0){
     box(w*.373,h+.607,0,.783,1.197,2.12,0x958d83);
     box(w*.373,h+1.236,0,.903,.134,2.211,0xbabaad);
   }
   block(0,0,w+.122,d+.31,h);
  });
 }
 // Exact private storefront identities and traffic are deliberately not
 // reproduced. Bay widths and height steps are hand-authored.
 let left=-48.89;
 const bays=[4.578,5.625,4.813,6.057,4.621,4.119,5.28,5.764,4.248,4.971,5.862,4.839,6.168,5.183,4.392,6.211,5.249,5.192,5.753];
 for(let i=0;i<bays.length;i++){
   const w=bays[i],x=left+w/2,h=[11.2,8.9,13.2,11.9,8.27,8.14,10.94][i%7]+(i<3?2.36:0);
   // Three bays give way to the recessed City God Temple entrance.
   if(i<8||i>10)shopBay(x,52.377,w-.053,h,4.684+(i%4)*.067,i,Math.PI);
   left+=w;
 }
 for(const s of [-1,1])for(let i=0;i<4;i++){
   const x=s*(22.182+i*5.187),z=28.102+i*.071;
   shopBay(x,z,5.139,8.41+(i%3)*1.792,4.286,i+4*(s>0?1:0),0);
 }
 // Extend the curb-side pavement back to the shop fronts on both sides.
 for(const s of [-1,1])for(let i=0;i<23;i++){
  const start=s<0?8.034:7.046,span=(47.3-start)/23;
  paving(s*(start+span*(i+.5)),.061,49.537,span-.016,1.006,bone);
 }
 // Low relief intersections beyond virtual playable ends avoid looking
 // into emptiness when facing east/west down the road.
 for(const s of [-1,1])for(let i=0;i<5;i++){
   const x=s*(49.12+7.019*i);
   flat(x,-.004,38.967,7.035,9.82,asphalt);
   shopBay(x,46.914,6.97,7.48+((i+1)%3)*2.1,4.672,i+s+2,Math.PI);
   shopBay(x,28.024,6.97,6.81+((i+2)%3)*3.17,6.858,i+s+3,0);
 }
 for(const [x,z,r] of [[-13.72,45.23,.91],[-9.15,44.92,.88],[10.23,44.93,.84],[17.74,45.31,1.076]]){
   box(x,.067,z,.883,.09,.897,0x8b7b63);
   tree(x,.105,z,r);
   block(x,z,.49,.5,2.69);
 }
 return (x,z)=>((z>31.2&&z<36.25)||(z>41.48&&z<49.01))?.061:0;
}
