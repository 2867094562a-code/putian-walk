// Voluntary place notes, not an itinerary, achievement or claim of survey accuracy.
// Coordinates are anchors in the game and come from already walkable viewpoints.
const N=(id,title,text,x,z)=>Object.freeze({id,title,text,point:Object.freeze([x,z])});
export const visitNotes=Object.freeze({
 mazu:Object.freeze([
  N('meizhou-west-axis','西轴沿山而上','西轴的牌坊、石阶、门楼和上层塔楼随山势渐次展开。在栏内回望，更容易看出各层台地的高差。',-38,21.79),
  N('meizhou-hall','南轴天后殿','到了殿前，可从台基、柱列和檐角读出殿堂层次；再到两侧看放大样件，找出柱身浅雕和檐下开间。',0,-3.3),
  N('meizhou-coast','廊下看海与屋架','沿临海长廊看柱、梁和瓦顶怎样叠在一起，再拆看展台上的缩尺屋架。',0,-32)
 ]),
 xinghua:Object.freeze([
  N('xinghua-rice','米粉铺 · 筛箩和晾架','对照筛箩里的米粉干和窗边挂着的细丝，走到展台前，试着把三个步骤排好。','整理米粉干',null),
  N('xinghua-riddle','荔枝铺 · 竹篮灯谜','沿店铺左侧走到里面的竹篮。先认一认红壳、果肉与果核，再来猜灯谜。','猜荔枝灯谜',null),
  N('xinghua-books','书铺 · 实景图册','从书铺门口往里走，在陈列前翻看古谯楼夜景、莆仙戏剧照和城隍庙旧照。','翻阅实景图册',null),
  N('xinghua-clay-view','县巷泥塑','兴化府的县巷有非遗泥塑展示。在展台对照素坯、造型和衣纹，留意同一处转角抹平前后的明暗。','泥塑做样',null)
 ]),
 guanghua:Object.freeze([
  N('guanghua-stone-tower','释迦文佛塔','八角石塔的层檐逐层收分。绕塔观察，石门、龛像和凸出的仿木石件在光下有不同深浅。','gh-tower-court',null),
  N('guanghua-stone-detail','石刻的刀痕与侧光','在石构展室点亮侧灯，看石工样块的刻痕如何显出。到塔边再从斜面看浅浮雕。','拉出三种石工样块',null)
 ]),
 shaolin:Object.freeze([
  N('shaolin-mountain-gates','石牌坊与山门','坡下的石牌坊和上方红墙山门是不同位置。穿过山门再看正殿的台基，便能读出院落的前后关系。','sl-entrance-divider',null)
 ]),
 jiulihu:Object.freeze([
  N('jiuli-falls','珠帘、玉箸与白龙潭','珠帘漈和玉箸漈由两侧落入白龙潭。站在看台栏内，比较两股水的厚薄与崖面的进深。',2.16,.96),
  N('jiuli-old-path','霞客古道与游记','霞客古道连着湖谷，拾阶而上的山水取意于《游九鲤湖日记》。展开亭旁新绘画卷，找一找临水的小亭与远处瀑布。',7,41.08)
 ]),
 mulan:Object.freeze([
  N('mulan-weir-aprons','上下游与护坦','陂墩分开水口，水越过低阶，陂下两片护坦向下游铺开。沿栏内的条石道即可看清。',.08,-9.12),
  N('mulan-weir-base','水下的陂基','拉开剖面样件，看松木桩、碎石和交错条石怎样叠放，再到旁边抬起闸板追一段水路。',15.95,24.03),
  N('mulan-gravity','从河渠到田间','木兰陂为灌区引水。在缩尺沙盘上挑一条出水支沟，沿地势落差追到最先进水的田块。',-21.415,21.915)
 ])
});
const index=new Map(Object.entries(visitNotes).flatMap(([scene,points])=>points.map(note=>[note.id,{...note,scene}])));
export const readVisitNote=id=>index.get(id);
export function visitAnchor(note,scene){
 if(!note||!scene)return null;
 const [a,z]=note.point;
 if(Number.isFinite(a)&&Number.isFinite(z)){
  const y=scene.ground?.(a,z);return Number.isFinite(y)?[a,y,z]:null;
 }
 const item=scene.stations?.find(p=>p.id===a)||scene.interactions?.find(p=>p.id===a||p.title===a);
 const p=item?.position;
 if(!p||!p.every(Number.isFinite))return null;
 const y=scene.ground?.(p[0],p[2]);
 return Number.isFinite(y)?[p[0],y,p[2]]:null;
}
