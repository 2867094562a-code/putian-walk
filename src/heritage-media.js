// Only consented recordings for this distribution belong in this manifest.
// Candidate URLs and temporary previews are maintained outside of the app.
import m0 from './audio/v28/mazu.mp3';
import m1 from './audio/v28/xinghua.mp3';
import m2 from './audio/v28/guanghua.mp3';
import m3 from './audio/v28/jiulihu.mp3';
import m4 from './audio/v28/mulan.mp3';
import m5 from './audio/v28/shaolin.mp3';
import m6 from './audio/v28/bus.mp3';
import m7 from './audio/v28/ferry.mp3';
const rights={status:'cleared',evidence:'Original score; Karoryfer and VCSL individual CC0 recordings',publicGame:true,redistribution:true,label:'CC0 采样'};
const clearedMedia=[{...{"id": "v28-mazu", "kind": "scene", "title": "潮过山门", "credit": "原创新作 · Karoryfer / VCSL 实录单音", "mix": 0.69, "scene": "mazu"},media:m0,rights},
{...{"id": "v28-xinghua", "kind": "scene", "title": "巷口三板", "credit": "原创新作 · Karoryfer / VCSL 实录单音", "mix": 0.83, "scene": "xinghua"},media:m1,rights},
{...{"id": "v28-guanghua", "kind": "scene", "title": "石塔疏钟", "credit": "原创新作 · Karoryfer / VCSL 实录单音", "mix": 0.51, "scene": "guanghua"},media:m2,rights},
{...{"id": "v28-jiulihu", "kind": "scene", "title": "双瀑回声", "credit": "原创新作 · Karoryfer / VCSL 实录单音", "mix": 0.46, "scene": "jiulihu"},media:m3,rights},
{...{"id": "v28-mulan", "kind": "scene", "title": "陂上巡水", "credit": "原创新作 · Karoryfer / VCSL 实录单音", "mix": 0.61, "scene": "mulan"},media:m4,rights},
{...{"id": "v28-shaolin", "kind": "scene", "title": "山门起止", "credit": "原创新作 · Karoryfer / VCSL 实录单音", "mix": 0.73, "scene": "shaolin"},media:m5,rights},
{...{"id": "v28-bus", "kind": "bus", "title": "车窗掠过", "credit": "原创新作 · Karoryfer / VCSL 实录单音", "mix": 1.0, "line": "*"},media:m6,rights},{id:'v29-ferry',kind:'ferry',title:'渡向文甲',credit:'原创新作 · Karoryfer / VCSL 实录单音',mix:.55,media:m7,rights}];
const ids=['mazu','xinghua','guanghua','jiulihu','mulan','shaolin'];
export function buildMediaCatalog(items){
 let ferry=null;
 const backdrop={},bus={},juke=[],clips=[],rejected=[],seen=new Set(),tracks={};
 for(const m of items){
  const p=m?.rights;
  if(!m||!m.id||!m.title||!m.credit||!m.media||!p?.evidence||p.status!=='cleared'||p.publicGame!==true||p.redistribution!==true||p.repostProhibited||seen.has(m.id)){
   rejected.push(m?.id??'missing');continue;
  }
  const video=m.kind==='opera';
  const route=m.kind==='bus'&&/^(?:\*|[A-Z]?\d{1,4})$/.test(String(m.line??'*'))?String(m.line??'*'):null;
  const target = m.kind==='ferry'&&!ferry?'ferry':route&&!bus[route] ? 'bus' : m.kind==='scene'&&ids.includes(m.scene)&&!backdrop[m.scene] ? 'scene' : m.kind==='library' ? 'library' : video ? 'opera' : null;
  const validFile=video?/^data:video\/(?:mp4|webm);base64,/.test(m.media)||/^\.\/media\/[\w.-]+\.(?:mp4|webm)$/.test(m.media):/^data:audio\/(?:mpeg|mp3|ogg|wav|wave);base64,/.test(m.media)||/^\.\/media\/[\w.-]+\.(?:mp3|ogg|wav)$/.test(m.media);
  if(!target||!validFile){rejected.push(m.id);continue;}
  const entry=Object.freeze({id:m.id,title:m.title,credit:m.credit,media:m.media,mix:Number.isFinite(m.mix)?Math.max(.22,Math.min(1,m.mix)):1,license:p.label||'已获授权'});
  seen.add(m.id);
  if(target==='bus')bus[route]=entry;
  if(target==='ferry')ferry=entry;
  if(target==='scene')backdrop[m.scene]=entry;
  if(target==='library')juke.push(entry);
  if(target==='opera')clips.push(entry);
  if(!video)tracks[entry.id]=entry.media;
 }
 return Object.freeze({backdrop:Object.freeze(backdrop),bus:Object.freeze(bus),ferry,juke:Object.freeze(juke),clips:Object.freeze(clips),tracks:Object.freeze(tracks),rejected:Object.freeze(rejected)});
}
export const mediaCatalog=buildMediaCatalog(clearedMedia);
export function exhibitZone(site,pos){
 if(site!=='xinghua'||!pos||pos.y<.8||pos.y>2.42||Math.abs(pos.x)>8)return null;
 if(Math.abs(pos.x)<3.45&&pos.z<=-19.6&&pos.z>=-25.15)return 'library';
 if(pos.z<=-26.52&&pos.z>=-36.9)return 'opera';
 return null;
}

// Platform playback links are deliberately separate from the distributable
// manifest. Opening one does not copy, fetch, embed or autoplay on this site.
export const platformReferences=Object.freeze({
 library:Object.freeze([
  {title:'月上海棠',credit:'闽龙十音八乐团 · 抖音',url:'https://www.douyin.com/video/7379427108252159267'},
  {title:'采莲歌',credit:'溪尾安民社现场 · 抖音',url:'https://www.douyin.com/video/7521246459188038966'},
  {title:'普天乐',credit:'蔡天赐、沈团 · 哔哩哔哩',url:'https://www.bilibili.com/video/BV1pM4m1y7P7/'},
  {title:'北台桩',credit:'莆仙伬胡独奏 · 抖音',url:'https://www.douyin.com/video/7403610628662824232'},
  {title:'乡愁',credit:'文枕琴演奏 · 哔哩哔哩',url:'https://www.bilibili.com/video/BV1pz4y1i73u/'}
 ]),
 opera:Object.freeze([
  {title:'踏伞行',credit:'黄艳艳、吴清华 · 央视网',url:'https://tv.cctv.com/2026/06/02/VIDE6BU1PB9MnkSDYY6a5CBj260602.shtml'}
 ])
});
