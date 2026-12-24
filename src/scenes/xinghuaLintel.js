// One set of component dimensions for the street lintel, worktop and inspection rig.
// The paired posts have square tenons. The lower rail of the beam leaves two sockets.
export function drawFrame(box,X,Y,Z,k=1){
 const p=(id,x,y,z,w,h,d,c)=>box(X+x*k,Y+y*k,Z+z*k,w*k,h*k,d*k,c,id);
 const beam=0xa46339,edge=0x6e3520,post=0xa5492f,stone=0x938473,green=0x355651;
 for(const s of [-1,1]){
  const x=.36*s;
  p(-1,x,.025,0,.208,.05,.22,stone);
  p(0,x,.231,0,.119,.362,.126,post);
  p(0,x,.389,0,.156,.046,.159,edge);
  p(0,x,.435,0,.065,.046,.065,0xe1a060);
  p(1,.432*s,.436,0,.07,.048,.153,beam);
  for(const z of [-.056,.056])p(1,x,.436,z,.075,.048,.041,beam);
 }
 p(1,0,.436,0,.646,.048,.153,beam);
 p(1,0,.494,0,.934,.068,.153,beam);
 p(1,0,.491,.078,.812,.021,.008,0xe6b975);
 p(2,0,.545,0,1.065,.034,.352,edge);
 for(let i=-3;i<=3;i++)p(2,0,.571+(3-Math.abs(i))*.021,i*.045,1.13-Math.abs(i)*.012,.028,.049,green);
 for(let i=-8;i<=8;i++)p(2,i*.062,.578,.153,.03,.031,.059,0x617973);
 p(2,0,.664,0,1.124,.036,.052,0x304843);
}
