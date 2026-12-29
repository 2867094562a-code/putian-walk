// Photo data stays in photo-plaques.js. These questions refer to a visible
// feature, a local source or an archived photograph, never to invented routes.
const extraReading={
 mazu:[
  ['湄洲岛 · 沙滩与海蚀岩','九宝澜的黄金沙滩向海边缓缓倾斜。再往岛南下山村，鹅尾的花岗岩经年受海浪侵蚀，留下洞穴和狭窄的岩隙。沿着“飞戟洞”和“海门”这两个名字，想一想浪从哪里穿过。',[['文旅部 · 湄洲岛','https://sjfw.mct.gov.cn/site/dataservice/culdetails?curId=10&id=34922'],['福建省文旅厅 · 鹅尾','https://wlt.fujian.gov.cn/zwgk/ztzl/fjsjplyc/ptsmzdxsc/201908/t20190808_5294395.htm']]]
 ],
 xinghua:[
  ['兴化府 · 燕尾脊下的红砖厝','在巷口退后几步，沿着屋顶中间那条线往两头看。正脊末端向上挑起，像燕尾分开。走近红砖墙，换个角度找门框上的石雕与屋檐下的木雕。',[['福建日报 · 莆田红砖厝','https://www.fjdaily.com/app/content/2022-03/09/content_1350670.html'],['福建省住建厅 · 兴化府老街','https://zjt.fj.gov.cn/xxgk/gzdt/sxdt/202612/t20261223_7271548.htm']]],
  ['仙游 · 一张椅子上的手艺','一张木椅也能从两处看。先看椅腿和横档如何用榫卯接合，再到椅背上找顺着木纹刻出的花叶。回到老街的木雕间，还可以把圆雕转到背面，看看正面的花纹怎样绕过侧边。',[['中国非遗网 · 仙游古典家具制作技艺','https://www.ihchina.cn/project_details/14351.html']]],
  ['东海镇 · 灯龙绕村','长板托起灯笼，一板接一板连成长长的灯龙。元宵夜，队伍沿着村路前行，到了开阔处再一圈圈盘起。从高处看，才能看到整条龙的走向。',[['莆田元宵 · 十里圈灯','https://www.fjgdwl.com/putian/xwzx/qydj/22483.shtml']]],
  ['黄石镇 · 九鲤灯舞','在黄石镇沟边村，灯也是舞具。演员把鱼形灯举在手中，配合脚步与队形，让鱼群从人群上方游过。看看龙、鳌、鲤、鲫等不同的灯形，能认出几种？',[['莆田史志网 · 九鲤灯舞','https://pt.fjdsfzw.org.cn/2022-07-05/content_116392.html']]],
  ['新度镇 · 锦墩村的打砂花','莆田各地的元宵有各自的看点。东海镇的板灯能连成长队，锦墩村的打砂花则在一瞬间照亮夜色。打开报道里的照片，看看亮点是怎样向四周散开的。',[['东南网 · 锦墩村元宵现场','https://pt.fjsen.com/xw/2024-01/26/content_31508878.htm']]]
 ],
 jiulihu:[
  ['仙游 · 枫林村的郑宅茶','离开九鲤湖的山水，再看仙游县另一处山谷。园庄镇枫林村春茶开采，鲜叶从茶篓送到制茶人手上。先晒软茶青，再摇动叶片，接着杀青、揉捻，最后烘干。',[['东南网 · 访郑宅茶制茶人','https://pt.fjsen.com/xw/2026-05/13/content_32184619.htm']],'tea']
 ],
 shaolin:[
  ['山外看山 · 壶山致雨','南少林在九莲山。若把目光移到兴化平原上的壶公山，雨后山顶常有云雾。旧时的莆田二十四景里，这一景有个名字，叫“壶山致雨”。',[['中国新闻网 · 莆田二十四景','https://www.chinanews.com/qxcz/2012/04-09/3803440.shtml'],['闽南网 · 壶公山','https://www.mnw.cn/news/pt/1402556.html']]]
 ],
 mulan:[
  ['从古陂到跨海大桥','木兰陂用一排石墩分开水流。在另一处水面上，福厦高铁湄洲湾跨海大桥用两座双柱式矮塔和斜拉索托起桥面。对照古陂与长桥，看看石墩与拉索怎样把力传向地基。',[['国家铁路局 · 湄洲湾跨海大桥','https://www.nra.gov.cn/xwzx/tpsp/tpxx/202204/t20220405_285676.shtml']]]
 ]
};
const stories={
 mazu:{
  title:'沿着西轴数角',
  text:'越过圣旨门，先在天后宫和太子殿之间看两边的檐口，再沿石阶登高。朝天阁与升天楼各有三层，平面却不一样。',
  quiz:'从檐角看，哪座楼阁有八个角？',choices:['升天楼','朝天阁'],answer:1,
  note:'朝天阁八角，升天楼六角。抬头看最下一层檐口，数起来最清楚。'
 },
 xinghua:{
  title:'城中另有一座楼 · 哲理钟楼',
  text:'古谯楼之外，城里还有一栋名为映雪楼的四层红砖楼。平顶上立着小亭，亭里悬着报时的铜钟。1926 年 2 月，陈国柱在钟楼宿舍召集五名学生，成立中共莆田党团混合支部。',
  sources:[['莆田史志网 · 建筑沿革','https://pt.fjdsfzw.org.cn/2020-07-01/content_94004.html'],['旧址照片与史料','https://pt.fjdsfzw.org.cn/2024-02-20/content_136953.html']],
  quiz:'钟楼宿舍里的这场会议发生在哪一年？',choices:['1916 年','1926 年','1936 年'],answer:1,
  note:'1926 年 2 月。想看这座楼的模样，可以点开旧址照片。'
 },
 guanghua:{
  title:'从塔门走到石龛',
  text:'沿塔基走一圈，先找首层两道相对的塔门。再抬头看第二层，四道门与四座石龛相间，合起来正好八面。',
  quiz:'释迦文佛塔一共有几层？',choices:['三层','五层','七层'],answer:1,
  note:'五层八角。塔身上的立柱、斗拱和层檐都是观察仿木石构的线索。'
 },
 jiulihu:{
  title:'黑白照片里的九鲤湖',
  text:'把图册里的旧照与眼前的山谷对照，先沿着水面找岩岸，再看白色水线从哪里落下。老照片刊在《我们的家乡——福建》里。',
  quiz:'这张档案照片是哪一年刊出的？',choices:['1941 年','1978 年','2012 年'],answer:0,
  note:'1941 年 5 月，照片刊在这本书的第 23 页。'
 },
 mulan:{
  title:'木兰溪上的三次接力',
  text:'北宋时，钱四娘、林从世先后尝试筑陂，李宏接续治水。到 1083 年，木兰陂建成。站在堰边看上游平缓的水面，再去下游看水流如何越过石阶。',
  sources:[['福建省人民政府 · 木兰溪治理','https://www.fj.gov.cn/zwgk/ztzl/sxzygwzxsgzx/sdjj/lsjj/202410/t20241023_6552221.htm']],
  quiz:'木兰陂在哪个朝代建成？',choices:['唐代','北宋','明代'],answer:1,
  note:'北宋元丰六年，也就是公元 1083 年。'
 },
 shaolin:{
  title:'长阶两头的门',
  text:'站在九莲山的长阶下，先看坡下的石牌坊，再看坡上的红墙山门。往前走几步，观察两座门的屋檐怎样分开。',
  quiz:'沿着中轴从坡下往上走，先经过哪一处？',choices:['石牌坊','红墙山门','大雄宝殿'],answer:0,
  note:'先经过石牌坊。进山门后，还能沿中轴走向正殿。'
 }
};
function link(make,parent,text,url){
 const a=make('a','',text,parent);
 a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
}
export function fieldStory({scene,body,make,action,listen}){
 const item=stories[scene.id];if(!item)return;
 const row=make('article','jr-story','',body);
 make('small','','山海拾遗',row);
 make('h3','',item.title,row);
 make('p','',item.text,row);
 const refs=make('div','jr-sources','',row);
 listen(refs,item.text,'story');
 for(const [name,url] of item.sources??[])link(make,refs,name+' ↗',url);
 question({make,action},row,item);
 const further=extraReading[scene.id]??[];
 if(further.length)make('h3','jr-beyond','沿途延读',body);
 for(const [i,[heading,description,sources,exercise]] of further.entries()){
  const more=make('details','jr-west jr-more','',body);
  make('summary','',heading,more);
  make('p','',description,more);
  const links=make('div','jr-sources','',more);
  listen(links,description,'more-'+i);
  for(const [name,url] of sources)link(make,links,name+' ↗',url);
  if(exercise==='tea'){
   const game=make('section','jr-question jr-tea','',more);
   make('strong','','鲜叶入篓之后，按顺序点选五道工序。',game);
   orderSteps({make,action},game,['萎凋','摇青','杀青','揉捻','烘焙'],'第一步，先让鲜叶失去一部分水分。','春茶的香气在烘焙中慢慢显出来。');
  }
 }
}
function question({make,action},parent,{quiz,choices,answer,note}){
 const section=make('section','jr-question','',parent);
 make('strong','',quiz,section);
 const row=make('div','jr-note-actions','',section);
 const status=make('p','','',section);status.setAttribute('role','status');
 choices.forEach((value,i)=>{
  const b=action(row,value,()=>{
   for(const child of row.children)child.removeAttribute('aria-pressed');
   b.setAttribute('aria-pressed','true');
   status.textContent=i===answer?'答对了。'+note:'再想一想，答案就在这一站。';
   section.dataset.solved=String(i===answer);
  },'jr-choice');
 });
}
export function photoShelf({scene,body,make,action,getPhotos}){
 const images=getPhotos(scene.id);
 if(!images.length)return;
 const view=make('div','jr-gallery','',body);
 const photo=make('img','','',view);
 const details=make('div','jr-caption','',view);
 const notes=make('div','jr-photo-credit','',body);
 if(images.length>1){
  const row=make('div','jr-gallery-nav','',view);
  action(row,'‹',()=>show(index-1),'jr-page').setAttribute('aria-label','上一张照片');
  action(row,'›',()=>show(index+1),'jr-page').setAttribute('aria-label','下一张照片');
 }
 let index=0;
 function show(i){
  index=(i+images.length)%images.length;
  const img=images[index];photo.src=img.image;photo.alt=img.title;
  details.textContent=img.title+(images.length>1?'　'+(index+1)+' / '+images.length:'');
  notes.replaceChildren();
  make('p','',img.hint,notes);
  const credit=make('div','jr-sources','',notes);
  make('span','',[img.author,img.date].filter(Boolean).join(' · '),credit);
  link(make,credit,'照片来源 ↗',img.source);
  if(img.licenseUrl)link(make,credit,img.license+' ↗',img.licenseUrl);
  else make('span','',img.license,credit);
  make('small','',img.changes??'缩放后转为 WebP。',notes);
 }
 show(0);
}
export function oldTown({body,make,action},shop){
 const rice=shop==='米粉';
 const row=make('article','jr-story jr-snack','',body);
 make('small','','兴化府 · 街巷小店',row);
 make('h3','',rice?'晾架上的米粉干':'竹篮里的荔枝',row);
 const steps=rice?['成形','晾晒','收束']:['剥壳','尝果肉','留果核'];
 orderSteps({make,action},row,steps,rice?'看窗边的晾架和桌上的筛箩。米粉从湿软的细丝到扎成一束，要先经过哪一步？':'挑一颗红果，试着从外向里认识它。',rice?'晒干的米粉扎成一束，方便带走。':'果肉清甜，果核留在小碟里。');
 if(!rice)question({make,action},row,{quiz:'老街灯谜 · 身披红袍，内藏白玉，白玉中间有颗核。',choices:['龙眼','荔枝','枇杷'],answer:1,note:'荔枝的红壳裹着雪白的果肉。'});
}
function orderSteps({make,action},row,steps,prompt,finish){
 const help=make('p','',prompt,row);
 const actions=make('div','jr-note-actions','',row);help.setAttribute('role','status');
 let progress=0;
 const again=action(row,'再试一次',()=>{
  progress=0;again.hidden=true;help.textContent=prompt;
  for(const b of actions.children)b.disabled=false;
 });
 again.hidden=true;
 const order=steps.length===5?[3,1,4,0,2]:[1,2,0];
 for(const i of order){
  const text=steps[i];
  const button=action(actions,text,()=>{
   if(text!==steps[progress]){help.textContent='下一步试试「'+steps[progress]+'」。';return}
   button.disabled=true;progress++;
   if(progress===steps.length){
    help.textContent=steps.join(' → ')+'。'+finish;
    again.hidden=false;
   }else help.textContent='已完成 '+progress+' / '+steps.length+'　'+steps.slice(0,progress).join(' → ');
  });
 }
}
