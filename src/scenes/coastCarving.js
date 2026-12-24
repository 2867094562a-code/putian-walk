// Original low-relief goldwork placed directly on the sculpted surfaces.
// 3D geometry, with no imported texture or re-use of a photographed likeness.
const honey=0xd89434,gold=0xf5c863,cream=0xffe7a5,blue=0x326e70,ruby=0x972d26;
export function regalia({bar,ball,slab,main,low}){
 const tau=2*Math.PI;
 // Rosettes, with single angular petals rather than alpha-masked decals.
 function blossom(x,h,z,r,c){
   for(let j=0;j<6;j++){
     const a=tau*j/6,u=Math.sin(a),v=Math.cos(a);
     bar([x+r*.21*u,h+r*.21*v,z],[x+r*u,h+r*v,z],r*.209,j%2?gold:cream,.01,4);
   }
   ball(x,h,z+.011,r*.326,r*.326,.026,c,6,3);
 }
 // A carved, ribbon-shaped armrest and two turned feet at either side.
 for(const s of [-1,1]){
   const x=s*1.092;
   for(const [h,r,c] of [[.444,.091,honey],[.586,.097,gold],[.675,.066,honey],[.93,.085,gold],[1.031,.109,cream]])
     bar([x,h-.04,.535],[x,h+.044,.535],r,c,r*.82,7);
   const tracery=j=>[x+s*.013*j,1.187+.009*j*j,.496+.089*j];
   for(let j=0;j<6;j++)bar(tracery(j),tracery(j+1),.101-j*.006,j<3?honey:gold,.096-j*.006,8);
   ball(...tracery(6),.077,.097,.083,cream);
   blossom(x,1.147,.662,.104,blue);
   // Subtle ribbons on the skirt, a vine on each sleeve and pearl cuffs.
   const border=i=>{
     const h=.313+i*.065,u=.392+.083*Math.sin(i*.736);
     return [s*u,h,.256+(.89-.061*i/10)*Math.sqrt(1-u*u)+.009];
   };
   for(let j=0;j<10;j++)bar(border(j),border(j+1),.012,gold,.013,4);
   blossom(...border(3),.092,ruby);
   blossom(...border(8),.079,blue);
   blossom(s*.687,.503,.921,.102,blue);
   blossom(s*.733,1.556,.726,.094,ruby);
   for(let i=0;i<5;i++){
     ball(s*(.299+.004*i),1.389+.047*i,.93-.008*(i-2)**2,.023,.024,.021,cream,5,3);
   }
   // A diagonal chain of stitched scallops from shoulder to collar.
   for(let i=0;i<8;i++){
     const u=.117+i*.063;
     ball(s*u,1.791+u*.739,.571-.477*u*u,.033,.031,.018,i%2?blue:cream,6,3);
   }
   for(let i=0;i<3;i++)bar([s*.051,1.428+.035*i,.858],[s*.227,1.428+.035*i,.849],.006,0xd99055,.006,4);
   // Painted brows and a soft cheek plane. The half-closed eyes are untouched.
   bar([s*.12,2.788,.455],[s*.239,2.786,.412],.006,0xcf8a50,.004,5);
   ball(s*.138,2.982,.441,.019,.016,.009,cream,5,3);
   ball(s*.476,2.622,.052,.044,.058,.043,blue,7,4);
   for(let j=0;j<3;j++)
     ball(s*.48,2.576-j*.058,.052,.024,.026,.023,cream,5,3);
 }
 // The crown's two tiers and strings finish above the eyes; the face is
 // always visible at the normal viewing angle from the companion carpet.
 if(main){
   slab(0,3.789,.61,1.44,.072,.054,blue);
   for(let i=-5;i<=5;i++){
     const x=.129*i,end=3.352-.173*(i/5)**2;
     bar([x,3.797,.636],[x,end,.636],.007,gold,.007,4);
     for(let j=0;j<6;j++){
       const y=3.788-(3.788-end)*j/5;
       ball(x,y,.637,.018,.024,.017,j===5?ruby:j%2?cream:gold,5,3);
     }
   }
   blossom(0,3.328,.511,.113,blue);
   // Radial inset relief on the front panel of the ceremonial robe.
   for(let i=0;i<12;i++){
     const a=i*tau/12;
     bar([.192*Math.cos(a),.59+.192*Math.sin(a),1.124],[.234*Math.cos(a),.59+.234*Math.sin(a),1.132],.019,gold,.008,5);
   }
 }else{
   for(const s of [-1,1])blossom(s*.457,3.293,.155,.137,ruby);
 }
 if(!low)for(let i=-10;i<=10;i++){
   const x=i*.076;
   ball(x,.176,.269+.899*Math.sqrt(1-(x/1.065)**2),.027,.023,.019,i%2?blue:ruby,5,3);
 }
}
