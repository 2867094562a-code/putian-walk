import * as T from 'three';
import {shoreline} from './shoreline.js';

// Draw in the reference's frame. Counteract the oblique camera on the Z axis.
// The second pair in each row is the centre of a displaced, clickable model.
export const pitch=.90;
export const toAtlas=([u,v])=>[(u-614)/27,(v-529)/(27*pitch)];
export const stops={
 mazu:    [[725,829],[863,872]],
 xinghua: [[606,459],[855,537]],
 guanghua:[[577,470],[449,382]],
 jiulihu: [[413,432],[203,462]],
 mulan:   [[566,491],[356,688]],
 shaolin: [[635,395],[688,309]]
};
export const siteOf=id=>toAtlas(stops[id][1]);
export const home=toAtlas([606,459]);

// A shared edge is painted once. The colour blocks communicate relative
// location in a travel illustration. They are not administrative survey data.
const west=[[440,136],[447,190],[442,214],[460,236],[458,245],[493,254],[489,269],[520,265],[521,300]];
const valley=[[521,300],[528,332],[522,341],[492,346],[480,320],[459,324],[436,345],[438,359],[454,372],[441,386],[428,435],[417,444],[425,465],[439,460],[451,469],[444,509],[448,540],[458,555],[445,567],[465,591],[465,599],[488,603],[485,636],[523,678]];
const north=[[521,300],[537,297],[541,305],[561,306],[564,314],[550,328],[549,357],[567,357]];
const east=[[567,357],[579,343],[600,350],[613,329],[634,329],[634,369],[652,391],[655,410],[646,420],[655,433],[649,455],[670,464],[670,480],[700,473],[707,491],[748,516]];
const town=[[567,357],[573,376],[568,385],[589,393],[607,409],[613,431],[602,438],[600,467],[617,485],[605,492],[602,483],[594,497],[584,497],[575,526],[563,538],[571,558],[591,555],[598,571],[619,575],[620,596]];
const south=[[620,596],[636,609],[634,635],[625,643],[631,659]];
const coast=[[620,596],[623,585],[632,583],[626,572],[637,566],[642,548],[651,546],[661,553],[685,551],[705,572],[730,578],[758,608],[759,618],[768,613],[805,613],[830,575]];
const borders=[west,valley,north,east,town,south,coast];
const districts=[
 // Xianyou, Hanjiang, Chengxiang, Licheng. Xiuyu + islands form the base.
 ['#fbebba','#e8c581',[[0,0],...west,...valley,[236,847],[0,850]]],
 ['#f6c5a2','#df9686',[[355,0],[1000,0],[1010,511],...east.slice().reverse(),...north.slice().reverse(),...west.slice().reverse()]],
 ['#bce1d6','#81bcb9',[...valley.slice().reverse(),...north,...town,...south,[548,674]]],
 ['#f2a791','#d87365',[...town.slice().reverse(),...east,[750,528],[790,542],...coast.slice().reverse()]]
];
export const titles=[
 ['仙游县',267,272,34],['涵江区',551,193,31],['城厢区',535,575,29],
 ['荔城区',682,517,28],['秀屿区',770,653,31],['南日岛',1068,797,28],['湄洲岛',600,883,28]
];
function pen(points,close=false){
 const p=new Path2D();p.moveTo(...points[0]);for(let j=1;j<points.length;j++)p.lineTo(...points[j]);
 if(close)p.closePath();return p;
}
function drawAtlas(low){
 const canvas=document.createElement('canvas'),ratio=low?1.25:2;
 canvas.width=1280*ratio;canvas.height=1024*ratio;
 const c=canvas.getContext('2d');
 c.scale(ratio,ratio);c.lineJoin=c.lineCap='round';
 const stroke=(path,color,width,dash=[])=>{
  c.strokeStyle=color;c.lineWidth=width;c.setLineDash(dash);c.stroke(path);c.setLineDash([]);
 };
 const dot=(x,y,r,fill)=>{
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
 };
 const wash=(p,a,b,x,y,h)=>{
  const g=c.createLinearGradient(x,y,x+85,y+h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fill(p);
 };
 const write=(name,x,y,size,color='#244e46',spacing=.06)=>{
  c.save();c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px "Songti SC",SimSun,serif';
  c.lineWidth=size*.14;c.strokeStyle='rgba(255,248,222,.80)';c.fillStyle=color;
  [...name].forEach((ch,i)=>{const u=x+(i-(name.length-1)/2)*size*(1+spacing);c.strokeText(ch,u,y);c.fillText(ch,u,y)});
  c.restore();
 };
 const cut=new Path2D();
 for(const ring of shoreline)cut.addPath(pen(ring,true));
 // Soft edge and a pale cut line. The area beyond the cut remains transparent.
 c.save();c.shadowColor='#2856468a';c.shadowBlur=18*ratio;c.shadowOffsetY=11*ratio;
 c.fillStyle='#518c7d';c.fill(cut);c.restore();
 stroke(cut,'#fffbe1',6);
 c.save();c.clip(cut);
 wash(cut,'#f7c8b4','#d98673',698,507,420);
 for(const [a,b,points] of districts){
  const ys=points.map(p=>p[1]);wash(pen(points,true),a,b,points[0][0],Math.min(...ys),Math.max(...ys)-Math.min(...ys));
 }
 let seed=2915;
 function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 // Low-contrast print grain and hand-inked ridges stay behind the legible names.
 for(const [x,y,w,h] of [[223,214,135,61],[293,352,174,88],[149,417,73,111],[498,225,102,45],[648,262,114,101],[361,654,82,91],[535,393,73,65],[754,607,154,74],[1069,700,95,60]]){
  c.save();c.translate(x,y);c.rotate(-.43);
  const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'#6b8b505e');g.addColorStop(1,'#65794400');
  c.fillStyle=g;c.fillRect(-w,-w,w*2,w*2);
  for(let k=1;k<=7;k++){
   const p=new Path2D();
   for(let j=0;j<=72;j++){
    const a=j/72*2*Math.PI,r=k/7*(1+.096*Math.sin(a*5+.32*k)+.036*Math.cos(a*9-.21*k));
    p.lineTo(w*r*Math.cos(a),h*r*Math.sin(a));
   }
   stroke(p,'#fff6ce6b',1.45);
  }c.restore();
 }
 for(let k=0;k<(low?6000:19500);k++){
  c.fillStyle=k%2?'rgba(122,82,45,.081)':'rgba(255,253,198,.27)';
  c.fillRect(1170*rnd(),965*rnd(),1+rnd()*1.8,1.3);
 }
 for(const edge of borders){
  const b=pen(edge);stroke(b,'#9c71433b',6.6);stroke(b,'#fff6d7',3.5,[6,6]);
 }
 // Mulan Creek reaches Xinghua Bay to the east of the old city.
 const river=new Path2D('M115 334 C171 317 167 399 202 414 S209 516 261 539 S321 527 370 569 S427 563 470 558 Q505 548 522 530 T566 491 C618 511 642 468 658 468 S706 454 750 462');
 stroke(river,'#fff4cf',12);stroke(river,'#549eaa',7.7);stroke(river,'#a7dad6',2.7);
 stroke(new Path2D('M287 204 Q274 262 250 299 T215 398 Q214 409 202 414 M558 222 Q603 242 560 269 T602 334 Q686 379 771 361'),'#528d937c',3.7);
 stroke(cut,'#fff3ca',5.4);c.restore();
 stroke(cut,'#96613b92',1.95);
 // A small compass and swifts, drawn on the sheet, away from the touch targets.
 c.save();c.translate(1019,202);
 for(const radius of [32,37]){
  const circ=new Path2D();circ.arc(0,0,radius,0,Math.PI*2);stroke(circ,'#336459a4',1.5);
 }
 for(let i=0;i<4;i++){
  const h=i%2?35:45;
  c.fillStyle=i===0?'#a33e26':'#316259';c.fill(pen([[0,-h],[-8,0],[0,0]],true));c.fillStyle='#fdf1c8';c.fill(pen([[0,-h],[8,0],[0,0]],true));c.rotate(Math.PI/2);
 }
 dot(0,0,4.5,'#b87c3f');write('北',0,-65,24);c.restore();
 for(const [x,y,s] of [[812,212,1],[858,177,.68],[846,239,.52],[236,769,.55],[195,755,.85]]){
  c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.24);c.fillStyle='#365d50';
  c.fill(new Path2D('M-26 -8 Q-3 -6 0 3 Q7 -9 26 -9 Q6 -2 0 11 Q-10 0 -26 -8'));c.restore();
 }
 for(const [a,b] of Object.values(stops)){
  const p=pen([a,b]);stroke(p,'#fff6db',5.6);stroke(p,'#693a25',2.45);
  dot(...a,8.2,'#fff7d7');dot(...a,5.8,'#a13d23');dot(...a,1.85,'#ffedc0');
  dot(b[0]+2,b[1]+7,41,'#54331626');
 }
 stroke(pen([[725,797],[720,807],[721,816],[725,829]]),'#fff9ce',4.2,[3.3,5.6]);
 dot(725,797,4,'#ffeec0');
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
 return map;
}

export function drawSheet(group,low){
 const g=new T.PlaneGeometry(1280/27,1024/(27*pitch));
 g.rotateX(-Math.PI*.5);
 const [x,z]=toAtlas([640,512]);g.translate(x,0,z);
 const face=new T.Mesh(g,new T.MeshBasicMaterial({map:drawAtlas(low),transparent:true,depthWrite:false}));
 face.renderOrder=-1;group.add(face);
 // Folded coloured card edge. No hidden lids or overlapping extrusions.
 const sides=[],col=[];
 for(const loop of shoreline){
  const pts=loop.map(toAtlas);
  let y=-.016;
  for(const [d,body] of [[.105,0xffdf97],[.45,0x346d62],[.08,0x85ac88],[.38,0x214e4d]]){
   const c=new T.Color(body);
   for(let i=0;i<pts.length;i++){
    const [x,z]=pts[i],[u,v]=pts[(i+1)%pts.length],k=.86+.14*(x-u)/Math.hypot(u-x,v-z);
    sides.push(x,y,z,u,y,v,u,y-d,v,x,y,z,u,y-d,v,x,y-d,z);
    for(let j=0;j<6;j++)col.push(c.r*k,c.g*k,c.b*k);
   }y-=d;
  }
 }
 const edge=new T.BufferGeometry();
 edge.setAttribute('position',new T.Float32BufferAttribute(sides,3));edge.setAttribute('color',new T.Float32BufferAttribute(col,3));
 group.add(new T.Mesh(edge,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
}
