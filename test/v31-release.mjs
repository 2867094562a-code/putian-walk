import {createHash} from 'node:crypto';
import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {request} from 'node:http';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const base=resolve(process.argv[2]??'.');
const frozen=JSON.parse(readFileSync(new URL('./v303-frozen.json',import.meta.url),'utf8'));
const rel=(p,d=base)=>resolve(d,p);
const s=(p,d=base)=>readFileSync(rel(p,d),'utf8'),hash=x=>createHash('sha256').update(x).digest('hex'),sum=(p,d=base)=>hash(readFileSync(rel(p,d)));
const check=(message,result)=>{console.log(JSON.stringify({message,result}))};
const html=s('dist/index.html');
const original=JSON.parse(s('release-v303-reference.json')).onlineReleaseReference;
assert.equal(sum('dist/v30.3/index.html'),original.index,'archived release');
assert.equal(sum('room-server.mjs'),original.backend,'original signaling backend');
for(const [f,expected] of Object.entries(frozen)){
 const buf=readFileSync(rel(f));
 assert.equal(hash(f.endsWith('.js')?buf.toString('utf8').replaceAll('\r\n','\n'):buf),expected,f);
}
check('verified original HTML, room service, audio and route sources',true);
const mp3=readdirSync(rel('src/audio/v28')).filter(f=>f.endsWith('.mp3')).map(f=>'src/audio/v28/'+f);
assert.equal(mp3.length,8);for(const f of mp3){assert(frozen[f]);const key=readFileSync(rel(f)).toString('base64');assert(html.indexOf(key)>0&&html.indexOf(key)===html.lastIndexOf(key),'expected exactly one copy of '+f)}
check('8 original MP3 byte-identical and included once',Object.fromEntries(mp3.map(f=>[f,sum(f)])));
const cases=['__putianGpuBakeProof','__putianLandmarkProof','__putianBgmWalkPose','__ptReliefQA','__putianTransitStreetProof','__putianTransitStreetPose','__putianTransitProof','__putianAnchorProof','__putianTourFrame','__putianLightQA','__putianJiuliPaperProof','__putianWorkbenchPose','__putianMusicProof','module pending','/*STYLE*/','/*SCRIPT*/','jumpStatus'];
const leaked=cases.filter(x=>html.includes(x)); assert.deepEqual(leaked,[]);check('no test entrypoints leaked',cases);
assert(!/<script[^>]+src=|<link[^>]+rel=["']stylesheet|file:\/\/\//i.test(html),'no external bundle files or paths');
const defensive=/不代表|不意味着|不作为|未代表|不等于实|不代替|不等同|并非真实|不复原|非真实|虚拟体验|暂未开放|暂未完成|占位图|占位符|暂未上线|待完善|待核实|内容待补|敬请期待|施工中|演示用途|仅供参考|请以实物|请以实际|无法复原|不替代|暂无内容|暂无数据|待更新|待补充|仅用于演示|仅为演示|示意而非|不对应|不还原|模拟体验|并非实际|不构成|未获授权|仅供学习|核心玩法/g;
const unesc=html.replace(/\\u([0-9a-fA-F]{4})/g,(_,hex)=>String.fromCodePoint(parseInt(hex,16)));
const findings=Array.from(unesc.matchAll(defensive)).map(m=>unesc.slice(m.index-20,m.index+m[0].length+20));check('player-copy-check',findings);assert.deepEqual(findings,[]);
assert.equal(html.match(/<!--PUTIAN_ICP_FOOTER-->/g)?.length,1);assert(html.includes('<meta name="build-version" content="31.0">'));
const {linkedJourneys}=await import(pathToFileURL(rel('src/journey-routes.js')));
const stations=linkedJourneys.map(x=>[x.from,x.to,...x.steps.filter(s=>s.kind!=='walk').map(s=>s.line)]);assert.deepEqual(stations,[['mazu','xinghua','忠湄轮渡','361'],['xinghua','guanghua','55'],['guanghua','jiulihu','K699'],['jiulihu','mulan','155'],['mulan','shaolin','90']]);check('active route order',stations);
const {createRoomServer}=await import(pathToFileURL(rel('room-server.mjs')));
const sv=createRoomServer({publicOrigin:'https://putian.jayke0919.top'});
try{
 await new Promise(resolve=>sv.listen(0,'127.0.0.1',resolve));
 const response=await new Promise((resolve,reject)=>{
 const req=request({host:'127.0.0.1',port:sv.address().port,path:'/',headers:{'Host':'putian.jayke0919.top','x-forwarded-proto':'https','x-real-ip':'127.0.0.1'}},res=>{const bytes=[];res.on('data',d=>bytes.push(d));res.on('end',()=>resolve({status:res.statusCode,body:Buffer.concat(bytes)}));}); req.on('error',reject);req.end()});
 const footer='<footer class="site-icp"><a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">闽ICP备2023017518号</a></footer>';
 assert.equal(response.status,200);assert.equal(hash(response.body),hash(html.replace('<!--PUTIAN_ICP_FOOTER-->',footer)));assert.equal((response.body.toString().match(/闽ICP备2023017518号/g)||[]).length,1);assert(/\.site-icp\s*\{/.test(html));
 check('loopback only: ICP and expected live body, not a public deployment',{distSHA:hash(html),len:Buffer.byteLength(html),withICPSHA:hash(response.body),proxiedBytes:response.body.length});
} finally {sv.closeAllConnections?.();sv.close();}
