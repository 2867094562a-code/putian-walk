import {PLAQUE_WIDTH,planPlaques,frontVisibility} from './plaque-placement.js';
import {templePhoto} from './scenes/xinghuaTempleV21.js';
import heritage from './photos/attribution-heritage.json';
import mazu from './photos/mazu.webp';
import xinghua from './photos/xinghua.webp';
import guanghua from './photos/guanghua.webp';
import puxian from './photos/puxian.webp';
import mulan from './photos/mulan.webp';
import shaolin from './photos/shaolin.webp';
import xinghuaChenghuang from './photos/xinghua-chenghuang.webp';
import guanghuaHall from './photos/guanghua-hall.webp';
import jiulihu from './photos/jiulihu-1941.webp';
const images={mazu,xinghua,guanghua,puxian,mulan,shaolin,xinghuaChenghuang,guanghuaHall,jiulihu};
const photo={
 ...heritage,
 mulan:{title:'木兰陂 · 横跨木兰溪的古陂',author:'Fanglongzong',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',source:'https://commons.wikimedia.org/wiki/File:Putian_Mulan_Bei_20150314-01.jpg',changes:'等比缩小、去除元数据并转换为 WebP。'},
 shaolin:{title:'莆田南少林寺 · 大雄宝殿',author:'陸天冷',date:'2017-11-02',license:'CC BY 2.5',licenseUrl:'https://creativecommons.org/licenses/by/2.5/',source:'https://commons.wikimedia.org/wiki/File:Mahavira_Hall,_South_Shaolin_Monastery.jpg',changes:'等比缩小、去除元数据并转换为 WebP。'},
 xinghuaChenghuang:{title:'兴化府城隍庙 · 2012 年旧照',author:'Zhangzhugang',date:'2012-03-02',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',source:'https://commons.wikimedia.org/wiki/File:Putian_Xinghua_Fu_Chenghuang_Miao_20120302-1.jpg',changes:'等比缩小、去除元数据并转换为 WebP。'},
 guanghuaHall:{title:'南山广化寺 · 天王殿（兜率天宫）',author:'Zhangzhugang',date:'2012-03-02',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/',source:'https://commons.wikimedia.org/wiki/File:Putian_Guanghua_Si_20120302-01.jpg',changes:'等比缩小、去除元数据并转换为 WebP。'},
 jiulihu:{title:'九鲤湖 · 1941 年档案照片',author:'摄影者未署名',date:'1941-05 初刊',archive:true,license:'中国大陆公有领域',licenseUrl:'https://commons.wikimedia.org/wiki/Template:PD-China',source:'https://commons.wikimedia.org/wiki/File:NLC416-13jh007631-63287_我們的家鄉—福建.pdf',changes:'图刊于福建省政府教育厅《我们的家乡——福建》初版第 23 页。取自中国国家图书馆馆藏扫描，裁出原照片并转为 WebP。'}
};
const points={
 mazu:[{key:'mazu',x:3.47,z:24.06,hint:'用真实石阶与牌坊对照这里的登山入口。'}],
 xinghua:[
  {key:'xinghua',x:5.75,z:35.1,hint:'文献路看古谯楼：石台中门在下，九间木楼在上。'},
  {key:'puxian',x:-2.3,z:-27.8,hint:'《春草闯堂》剧照，看看幕前的人物站位、戏衣和身段。'},
  {key:'xinghuaChenghuang',...templePhoto,hint:'这张门面照片拍于 2012 年。对照门前的石狮、圆窗和左右低檐。'}],
 guanghua:[{key:'guanghua',x:6.2,z:12,hint:'对照五层八角石塔的开门、挑檐和轮廓。'},{key:'guanghuaHall',x:-4.5,z:-26,yaw:0,alternates:[{x:-5.68,z:-25.32,yaw:0},{x:-5.6,z:-23.1,yaw:Math.PI/2},{x:-6.15,z:-24.2,yaw:0}],hint:'这是 2012 年的天王殿。留意檐下的「兜率天宫」匾和两侧圆窗。游戏里的展殿合并了几处院落。'}],
 jiulihu:[{key:'jiulihu',x:8.95,z:8.38,hint:'从 1941 年刊载的黑白档案里，看看当年的九鲤湖岩壁和水面。'}],
 mulan:[{key:'mulan',x:17,z:11.75,yaw:Math.PI,hint:'对照古陂的石墩、堰体和木兰溪。'}],
 shaolin:[{key:'shaolin',x:4.7,z:28.2,hint:'对照大雄宝殿正面和院落视角。'}],
};
// Protected main paths are deliberately sparse. Individual scene builders can
// supply additional local entrances or replace the display pocket per key.
export function scenePhotos(id){
 return (points[id]??[]).map(({key,hint})=>({...photo[key],image:images[key],hint}));
}
const mainCorridors={
 mazu:[[[0,24],[0,2],.70],[[-36.6,22],[-7,22],.62]],
 xinghua:[[[0,48],[0,11],.67],[[0,10],[0,-25],.64]],
 guanghua:[[[0,28],[0,-37],.62]],
 shaolin:[[[0,31],[0,7],.67],[[0,6],[0,-29],.65]],
};
// Physical boards carry just the bilingual caption. The interactive
// photograph retains the author, original, license, date and edit notice.
const captions={
 mazu:'Stone Steps at Meizhou Mazu Temple',xinghua:'Guqiao Tower on Wenxian Road at Night',
 guanghua:'Shijiawen Pagoda at Guanghua Temple',puxian:'Puxian Opera: Chuncao Enters the Court',
 mulan:'Mulan Weir across Mulan Creek',shaolin:'Main Hall of Putian Southern Shaolin Temple',
 xinghuaChenghuang:'Xinghua Prefecture City God Temple · Archive photo, 2012',
 guanghuaHall:'Guanghua Temple · Hall of the Heavenly Kings, 2012',jiulihu:'Jiuli Lake · Archival Photograph, 1941'
};
function cardTexture(T,key){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=512;c.height=320;
 const q=c.getContext('2d'),texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;
 const row=photo[key];
 function paint(im){
  q.fillStyle='#eee6d3';q.fillRect(0,0,512,320);
  const x=8,y=8,w=496,h=245;
  q.fillStyle='#d9cdb5';q.fillRect(x,y,w,h);
  if(im){
   const f=Math.min(w/im.naturalWidth,h/im.naturalHeight),a=im.naturalWidth*f,b=im.naturalHeight*f;
   q.drawImage(im,x+(w-a)/2,y+(h-b)/2,a,b);
  }else{
   q.textAlign='center';q.textBaseline='middle';q.font='24px sans-serif';q.fillStyle='#587063';q.fillText('照片加载中',256,130);
  }
  q.textBaseline='middle';q.textAlign='left';q.fillStyle='#203b34';q.font='700 25px sans-serif';q.fillText(row.title,15,272,477);
  q.fillStyle='#526055';q.font='18px sans-serif';q.fillText(captions[key],15,300,477);
  texture.needsUpdate=true;
 }
 paint(null);
 if(images[key]){const im=new Image();im.onload=()=>paint(im);im.src=images[key];}
 return texture;
}
function makeBoard(T,avatar,entry){
 const {key,anchor,foot,yaw,hint}=entry;
 const post=new T.Group();post.position.fromArray(anchor);post.rotation.y=yaw;post.name='实景对照牌 · '+photo[key].title;
 const frameMat=new T.MeshStandardMaterial({color:0x735136,roughness:.83});
 const face=new T.MeshBasicMaterial({map:cardTexture(T,key),side:T.FrontSide,color:0xffffff});
 const move=(g,m,a,b,c)=>{
  const o=new T.Mesh(g,m);o.position.set(a,b,c);post.add(o);
 };
 move(new T.BoxGeometry(PLAQUE_WIDTH,.807,.074),frameMat,0,1.235,0);
 move(new T.PlaneGeometry(PLAQUE_WIDTH-.065,.754),face,0,1.235,.04);
 for(const t of [-1,1])move(new T.BoxGeometry(.091,1.34,.13),frameMat,t*.482,.657,-.054);
 avatar.group.add(post);
 const row={...photo[key],image:images[key]??null,site:key};
 const p=[foot[0],foot[1]+1.65,foot[2]];
 const target=[anchor[0]+Math.sin(yaw)*.143,anchor[1]+1.235,anchor[2]+Math.cos(yaw)*.143];
 // A diagonal frame's rectangular physics envelope overlaps its own face
 // in projection. Only this action ignores that one box for its sight test.
 return {position:p,target,sightSelf:entry.box,title:row.title,radius:1.55,hint,
  visibleFrom:frontVisibility(entry),label:'放大实景照片',photo:row,activate:()=>({photo:row})};
}

export function addPlaques(T,avatar,id){
 const custom=avatar.photoPockets??{};
 const entries=(points[id]??[]).map(d=>({...d,...custom[d.key]}));
 const routes=[...(mainCorridors[id]??[]),...(avatar.photoKeepClear??[])];
 const {placements,audit}=planPlaques(avatar,entries,routes);
 const boards=placements.map(d=>makeBoard(T,avatar,d));
 avatar.colliders=[...(avatar.colliders??[]),...placements.map(p=>p.box)];
 avatar.interactions=[...(avatar.interactions??[]),...boards];
 avatar.photoBoards=boards;
 avatar.photoAudit=audit;
 return avatar;
}
export function photoPanel(onClose){
 const $=s=>document.querySelector(s),dialog=$('#photoDialog');
 const image=$('#photoImage'),title=$('#photoTitle'),credits=$('#photoCredit'),source=$('#photoSource'),license=$('#photoLicense');
 const close=()=>{if(!dialog.open)return;dialog.classList.add('closing');setTimeout(()=>{if(dialog.open)dialog.close()},174)};
 $('#photoClose').onclick=close;
 dialog.oncancel=e=>{e.preventDefault();close()};
 dialog.onclick=e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()}};
 dialog.onclose=()=>{dialog.classList.remove('closing');onClose()};
 return {open:()=>dialog.open,show(item){
  if(dialog.open)return;
  title.textContent=item.title;image.hidden=!item.image;
  if(item.image){image.src=item.image;image.alt=item.title;}else image.removeAttribute('src');
  credits.textContent=item.image?(item.archive?item.author:'摄影：'+item.author)+(item.date?' · '+item.date:'')+' · '+item.license+'。'+(item.changes??'缩小并转为 WebP。'):item.notice;
  source.href=item.source;license.hidden=!item.licenseUrl;
  if(item.licenseUrl){license.href=item.licenseUrl;license.textContent=item.license;}
  dialog.showModal();
 }};
}
