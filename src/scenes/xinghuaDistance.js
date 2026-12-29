// Context outside the walking bounds. All faces join the existing street
// batch. No added lights, text, colliders or dependence on the shop seed.
export function outerStreets(k,low){
 const {flat,box,quad,tri,rod,orb}=k;
 let seed=37423;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=tones=>tones[Math.floor(rand()*tones.length)];
 const masonry=[0xa89683,0xb9a593,0xbcb3a5,0xc4b89f,0xcca68c,0xb4b1a3];
 const leaves=[0x557049,0x506e54,0x6d825c,0x668352,0x798856];
 function grove(x,z,h){
   const r=1.34,hue=pick(leaves);
   rod([x,-.07,z],[x,h*.93,z],.16,0x6c5141,5,.11,false);
   orb(x,h*.88,z,r*1.51,r*.98,r*1.29,hue,6,3);
   if(!low)orb(x+.71,h,z-.83,r*1.3,r*.92,r*1.27,hue,5,3);
 }
 function building(x,z,w,d,h,tiles=false){
   const wall=pick(masonry),front=z>40?-1:1;
   box(x,h*.5-.09,z,w,h+.18,d,wall);
   if(tiles){
     const top=h+1.55,left=x-w*.52,right=x+w*.52;
     for(const s of [-1,1]){
       const f=z+s*d*.59,side=x+s*w/2;
       tri([side,h,z-d*.5],[side,top,z],[side,h,z+d*.5],wall);
       quad([left,top,z],[right,top,z],[right,h,f],[left,h,f],s===1?0x6c6860:0x575b5b);
     }
     box(x,top,z,w*1.07,.17,.18,0x494b4b);
   }else{
     box(x,h+.08,z,w+.31,.21,d+.37,0x847e70);
     box(x+w*.21,h+.57,z-.98,w*.28,1.04,d*.36,0x999389);
   }
   const f=z+front*(d*.5+.06),side=x-Math.sign(x)*(w*.5+.051);
   const levels=Math.max(1,Math.floor((h-.7)/2.6));
   const pane=pick([0x777977,0x616e6d,0x606560,0x62594c]);
   for(let i=0;i<levels;i++){
     const y=h-1.1-i*2.62;
     for(const s of [-1,1]){
       const a=x+s*w*.25,l=a-w*.146,r=a+w*.146;
       quad([l,y,f],[r,y,f],[r,y-.89,f],[l,y-.89,f],pane);
     }
     if(!low)quad([side,y,z-d*.32],[side,y,z+d*.32],[side,y-.86,z+d*.32],[side,y-.86,z-d*.32],pane);
   }
 }
 flat(0,-.074,-9,260,250,0x9d927d);
 // Extend the existing asphalt beyond the side shops. The strip begins
 // exactly at the old mesh edge. The pavements meet the old curbs at ±47.3.
 for(const side of [-1,1]){
   const start=49.12+7.019*4+7.035*.5;
   flat(side*(start+126)*.5,-.004,38.967,126-start,9.82,0x5c5b59);
   const extent=126-47.3,mid=side*(47.3+extent*.5);
   flat(mid,.055,33.683,extent,4.86,0xb3a89b);
   flat(mid,.055,43.084,extent,2.93,0xb2a698);
   for(const z of [36.112,41.611])box(mid,.018,z,extent,.117,.24,0xaaa399);
   for(let x=50.56;x<121;x+=3.06)flat(x*side,.014,38.886,1.63,.081,0xc5ac5c);
   for(let i=0;i<9;i++)grove(side*(49.73+7.7*i),i%2?42.85:34.3,3.86+rand()*1.75);
   for(let i=0;i<3;i++){
     const x=(87.02+12.4*i)*side;
     for(const z of [26,50])building(x,z,10.7,8,8+rand()*10);
   }
   for(let i=0;i<5;i++){
     const x=(40.5+i*13.3)*side;
     building(x,61+rand()*1.5,10.7,8,6+rand()*7,i%3===1);
     if(i>1)building(x,9,9.6,11.3,10+rand()*14);
   }
 }
 // A lower tiled row behind the stage, broken by lanes and backed by
 // apartment roofs. Preserve the theatre silhouette over the inner court.
 flat(0,.001,-47.85,194,3.7,0x988f7f);
 for(let row=0;row<3;row++){
   const z=-55.35-row*14.8;
   for(let j=-6;j<=6;j++){
     const x=j*11.7+row*2.65+.93*rand();
     if((j+row+9)%7!==0){
       const h=4+rand()*3.76+row*(3.23+rand()*5.3);
       building(x,z+rand()*1.85,8.7+rand()*2,7.4,h,!row);
     }
     if(!row||j%2===0)grove(x-5.21,z+5.14,5.1+rand()*2.8);
   }
 }
 for(const s of [-1,1])for(let i=0;i<6;i++){
   building(s*(44+rand()*1.3),-43+i*5.5,7.96,4.97,4.9+rand()*3.4,true);
   grove(s*(38.2+.75*rand()),-40+i*5.57,4.71+1.4*rand());
 }
}
