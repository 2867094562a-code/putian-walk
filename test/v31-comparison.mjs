// Build a portable HTML review from the two sets of unedited WebGL captures.
// Optional E: references appear only as local links in this private review.
import fs from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const qa=resolve('quality/v31');
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const [before,after]=['before','after'].map(s=>read(resolve(qa,s,'manifest.json')));
const refs=fs.existsSync(resolve(qa,'refs.json'))?read(resolve(qa,'refs.json')):{};
const entries=[
 ['mazu','湄洲妈祖祖庙','妈祖祖庙','海岛宫阙',['01-055'],
  '把视线从石阶移到正脊。屋坡抬高后，成对的陶饰能从上檐后露出来。两侧花坛衔接石阶与台基，西轴石墙也补到了地面。',
  '照片用于辨认重檐、前廊和阶前开间。南轴与西轴按步行节奏缩短。',
  ['天后殿','圣旨门','双塔','檐内木构'],'portrait'],
 ['xinghua','兴化府历史文化街区','兴化府','府城街巷',['02-004','02-047'],
  '看红墙上缘的一排石栏，再看门洞上方的三段卦线。原先中断的栏杆已接到书房外廊。入夜后，檐下灯笼与石券分别受光。',
  '远照核对古谯楼的长宽关系，近照核对石券和题额。路面车辆仍为可乘坐的游戏接驳。',
  ['古谯楼','券洞','县巷','书房'],'1'],
 ['guanghua','广化寺 · 释迦文佛塔','广化寺','南山石塔',['03-027'],
  '从院口看五道石檐，再到塔角近看石龛、砖缝和托檐。石构展室的小柜可以拉开，粗痕、修平和留纹三种石样都在抽屉里。',
  '照片用于核对石塔轮廓和塔檐层次。展室的抽屉与说明牌为互动设计。',
  ['石塔全貌','塔角石龛','红砖殿面','石工展柜'],'1'],
 ['jiulihu','九鲤湖','九鲤湖','山林飞瀑',['04-031'],
  '两股瀑布之间的岩脊长出了沿坡垂落的植被。右侧水流沿崖面分成两支，水线在落差处才展开。站到横栈道上还能看见远近两层水幕。',
  '按双瀑之间的岩脊、主次水量与栈道视角作对照。山体起伏和水流按画面重建。',
  ['谷口','横栈道','近潭双瀑','岩滩'],'3'],
 ['mulan','木兰陂','木兰陂','溪上古陂',['05-056'],
  '顺着陂墩看，二十九道水流经过石阶后汇成连片白水。上游桥影随视角与水位变化。走到标尺旁抬高尾水，能看到低处石阶逐渐没入水中。',
  '核对细墩桥、圭头墩与下游护坦。河道跨度经过压缩，水位只反映场景内的相对变化。',
  ['陂岸','上游细桥','条石陂身','护坦'],'detail'],
 ['shaolin','莆田南少林寺','南少林寺','山门禅院',['06-071','06-088'],
  '石牌坊改为四柱三间，五道屋檐分出三层高低。从匾下看过去，山门、莲池和殿阶依次展开。东侧展厅的静姿图册可以沿书脊逐页翻动。',
  '用两张正面照核对牌坊轮廓、匾字顺序和出檐关系。图册为原创互动展项。',
  ['石牌坊','山门','正殿','静姿图册'],'detail']
];
const loadFrame=(phase,tag)=>'data:image/jpeg;base64,'+fs.readFileSync(resolve(qa,phase,tag+'.jpg')).toString('base64');
function pair(label,title,tag,second,pose){
 const url=s=>loadFrame(s,tag);
 return {label,title,tag,second,pose,before:url('before'),after:url('after')};
}
const data=entries.map(([id,name,short,kind,ids,notes,limit,labels,focus])=>{
 const a=before[id],b=after[id];
 assert.equal(b.stations.length,4);assert.deepEqual(a.stations,b.stations);
 assert.deepEqual(a.extra,b.extra);
 const photos=ids.map(key=>({key,src:refs[key]?pathToFileURL(refs[key]).href:''}));
 const shots=b.stations.map((s,j)=>pair(labels[j],s.title,id+'-'+(j+1),155,s.position));
 for(const [k,label,title] of [['detail','对照近景','实景特征近看'],['portrait','全景','整体轮廓'],['sky','俯瞰','空中看布局'],['night','夜色','暮色与灯光']]){
    const view=b.extra[k];
    shots.push(pair(label,title,id+'-'+k,view.second,view.position));
 }
 return {id,name,short,kind,photos,notes,limit,shots,focus:shots.findIndex(x=>x.tag===id+'-'+focus)};
});
const template=fs.readFileSync(new URL('./v31-compare-template.html',import.meta.url),'utf8');
const html=template.replace('/*REVIEW_DATA*/null',()=>JSON.stringify(data).replaceAll('<','\\u003c'));
const name='V31_六景核对.html';
fs.writeFileSync(name,html);
console.log(name,Buffer.byteLength(html),'bytes',data.reduce((n,x)=>n+x.shots.length,0),'pairs');
