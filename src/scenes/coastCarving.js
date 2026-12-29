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
   if(main){
    const sleeve=(t,a)=>{
     const r=.365-.092*t,c=Math.cos(a),v=Math.sin(a);
     return [s*(.697-.321*t+r*(.771*v+.271*c)),1.41+.388*t+r*(.638*v-.328*c),.332+.234*t+.904*r*c];
    };
    for(const t of [.27,.61,.699])for(let i=0;i<12;i++){
     const a=-.792+i*.156;
     bar(sleeve(t,a),sleeve(t,a+.156),t===.61?.022:.014,t===.61?blue:cream,.014,5);
    }
    for(let j=0;j<5;j++)blossom(...sleeve(.45,-.43+j*.326),.049,j%2?blue:ruby);
    // Curved bands on the two knees follow the elliptic hem, including the
    // small change in radius and depth just above the bottom gold band.
    const fold=(u,h)=>{
     const t=Math.max(0,Math.min(1,(h-.23)/.71)),rx=1.06-.081*t,d=.87-.064*t;
     return [u*s,h,.277-.048*t+d*Math.sqrt(Math.max(0,1-(u/rx)**2))];
    };
    for(const [off,c] of [[0,ruby],[.063,blue],[.121,cream]]){
     let prev;
     for(let i=0;i<=16;i++){
      const u=.255+.041*i,h=.246+off+.228*Math.sin(i*.215);
      const p=fold(u,h);if(prev)bar(prev,p,.025,c,.022,5);prev=p;
     }
    }
    for(const [u,h] of [[.588,.768],[.823,.655],[.333,.692]]){
     const p=fold(u,h);ball(...p,.093,.1,.033,honey,low?7:10,5);
     blossom(p[0],h,p[2]+.036,.092,ruby);
    }
   }else blossom(s*.632,1.55,.692,.083,ruby);
   for(let i=0;i<5;i++){
     ball(s*(.313+.004*i),1.421+.06*i,.902-.008*(i-2)**2,.018,.019,.017,cream,5,3);
   }
   // A diagonal chain of stitched scallops from shoulder to collar.
   for(let i=0;i<7;i++){
     const u=.06+i*.066;
     ball(s*u,1.976+u*.548,.577-.67*u*u,.028,.03,.023,i%2?blue:cream,6,3);
   }
 }
 // The crown's two tiers and strings finish above the eyes; the face is
 // always visible at the normal viewing angle from the companion carpet.
 if(main){
   slab(0,3.799,.573,1.177,.055,.034,blue);
   for(let i=-5;i<=5;i++){
     const x=.103*i,end=3.36-.147*(i/5)**2;
     bar([x,3.797,.589],[x,end,.589],.007,gold,.007,4);
     for(let j=0;j<6;j++){
       const y=3.788-(3.788-end)*j/5;
       ball(x,y,.59,.018,.024,.017,j===5?ruby:j%2?cream:gold,5,3);
     }
   }
   blossom(0,3.341,.464,.097,blue);
   // Belt and two tassels down the centre panel.
   for(const s of [-1,1]){
    const tail=[[.162,1.246,.623],[.169,1.097,.959],[.204,.941,1.027],[.19,.649,1.094],[.221,.241,1.144]];
    const points=tail.map(([x,y,z])=>[s*x,y,z]);
    for(let i=1;i<points.length;i++)bar(points[i-1],points[i],.035,ruby,.029);
    ball(...points[2],.047,.059,.038,cream);
    ball(...points[4],.043,.086,.041,honey);
   }
   // Radial inset relief on the front panel of the ceremonial robe.
   for(let i=0;i<12;i++){
     const a=i*tau/12;
     bar([.192*Math.cos(a),.59+.192*Math.sin(a),1.124],[.234*Math.cos(a),.59+.234*Math.sin(a),1.132],.019,gold,.008,5);
   }
 }else{
   for(const s of [-1,1])blossom(s*.418,3.31,.147,.105,ruby);
 }
 if(!low)for(let i=-10;i<=10;i++){
   const x=i*.076;
   ball(x,.176,.269+.899*Math.sqrt(1-(x/1.065)**2),.027,.023,.019,i%2?blue:ruby,5,3);
 }
}
