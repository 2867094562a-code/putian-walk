"""Build a portable comparison from the signed-off Playwright captures.
Run from the project after recording the matrices. Source images are copied byte for byte.
"""
import argparse
import ast
import base64
import hashlib
import json
import os
from pathlib import Path
import re
from zipfile import ZipFile,ZIP_DEFLATED,ZIP_STORED

BASE=Path(__file__).resolve().parents[1]
Q=BASE/'quality/coast'
REVIEW='V31.2_地图与六景核对.html'
ZIP='走进莆田_V31.2_海岛体验包.zip'
DOC='v31.2-地图与滨海体验.md'
GAME=BASE/'dist/coast/index.html'
SCENES={
 'mazu':('湄洲妈祖祖庙','court','从石阶望向殿前',
  '两排石栏把视线引向殿门。台阶旁增种树木，向外望能看到坡地民居的屋脊、门窗和檐灯。对照「山坡俯视」还能看到往海边走的方向。',
  '工程照片拍于 2012 年，取景在旧庙石阶。游戏浓缩了院落和两条轴线间的距离。',
  ['福建省政府 · 祖庙与两条轴线','https://www.fj.gov.cn/zwgk/ztzl/sxzygwzxsgzx/sdjj/wvjj/202401/t20240117_6381850.htm'],
  '石阶正面 山门与石阶 双阁间仰望 殿内神龛 殿前近景 山坡俯视 牌坊夜景 院落斜看 殿前亮灯 双阁夜景 殿前树影'),
 'xinghua':('兴化府历史文化街区','night','灯光沿着木窗和街巷展开',
  '古谯楼上层的窗格与檐口分开打光。挑檐下悬起暖色灯笼，近看能分辨福字和流苏。切到「巷内夜游」查看店铺门前成串的灯。',
  '首张照片是文献路的古谯楼夜景。也可切到城隍庙旧照和莆仙戏剧照。游戏压缩了街巷长度，调整了灯光和公交停靠位置。',
  ['莆田发布 · 古谯楼','https://www.peopleapp.com/rmharticle/30002251271'],
  '古谯楼正面 门洞内望 街巷日景 临窗外望 城楼近景 街区俯视 古谯楼夜景 城楼斜看 檐下亮灯 店铺亮灯 檐角与灯笼 巷内夜游'),
 'guanghua':('广化寺与释迦文佛塔','2','在塔下看五层出檐',
  '仰看塔角，五层出檐下补了向外伸出的石椽。明暗交替的细线让每层檐口更容易分辨。切换「塔院全景」观察塔身和院墙的比例。',
  '照片可核对石塔整体外形。佛龛、浮雕、经卷和庭院布局保留了简化处理。',
  ['福建省民族与宗教事务厅 · 广化寺','https://mzzjt.fujian.gov.cn/ztbd/fjlt/ltzyhd/201806/t20180605_3586307.htm'],
  '塔院全景 塔檐仰视 殿前香炉 经卷近景 石塔正面 塔院俯视 石塔夜景 侧看塔身 塔下亮灯 殿前夜景'),
 'jiulihu':('仙游九鲤湖','detail','从崖顶一直看到落水处',
  '主瀑和细瀑各有自己的水丝走向。岩壁增加分层裂隙和苔色，水花与水雾集中在瀑布落潭处。夜里水体跟随环境变暗。',
  '随附的 1941 年档案照片可查阅历史环境。现状请看东南网的现场图。游戏选择双瀑和栈桥，未逐段复建整条溪谷。',
  ['东南网 · 九鲤湖现场','https://xczx.fjsen.com/2025-01/24/content_31829814.htm'],
  '桥上观瀑 林间侧望 双瀑正面 临水栈桥 瀑布与岩壁 峡谷俯视 栈桥夜景 潭边抬头 栈桥灯火 双瀑夜景'),
 'mulan':('木兰陂','water','沿石墩看水流分汊',
  '逐孔调整溢流宽度和白沫边缘，保留能看见水色的间隙。沿陂顶望向远岸，树线和楼房高低错落。低水位时能看到更多石面。',
  '随附照片可核对横跨溪面的形态。29 孔节奏取自公开资料，演示中的水位和水流为视觉模拟。',
  ['福建省水利厅 · 木兰陂堰闸','https://slt.fujian.gov.cn/wzsy/mtjj/202608/t20260806_7196918.htm'],
  '岸边全景 远眺桥梁 陂顶通道 下游石滩 溢流近看 从上游俯视 岸灯夜景 石墩斜看 堤岸灯火 陂顶夜景 分孔水流'),
 'shaolin':('莆田南少林寺','1','看清山门的匾额和檐下结构',
  '入口补上蓝底金字横匾、檐下斗拱、瓦当和柱脚抱鼓石。站在门外能沿石阶看向里层殿门，夜间保留匾额与门洞的亮度差。',
  '随附实景照片拍摄的是大雄宝殿。核对外侧山门请看寺院资料，山林和殿宇间距按漫游尺度布置。',
  ['莆田南少林寺 · 寺院实景','https://www.zgnsls.com/company.html'],
  '山门匾额 正门石阶 殿前仰看 拳谱近看 山门全景 院落俯视 山门夜景 斜看山门 匾额亮灯 殿内灯光')
}
POSE_KEYS='1 2 3 4 detail sky night portrait lamp inside'.split()

def read(file):
 return json.loads(Path(file).read_text('utf8'))

def build_data():
 files=[]
 def media(file):
  f=Path(file).resolve()
  assert f.is_file() and f.suffix in ('.jpg','.webp') and f.is_relative_to(BASE),f
  if f not in files:files.append(f)
  return files.index(f)
 def pics(folder,entries):
  result=[]
  for row in entries:
   key,label,*flags=row
   result.append(dict(img=media(Q/folder/(key+'.jpg')),label=label,tall='tall' in flags))
  return result
 earlier=Q/'scenery/earlier'
 final=Q/'scenery/final'
 cameras=read(earlier/'views.json')
 assert cameras==read(final/'views.json') and set(cameras)==set(SCENES),'viewpoint mismatch'
 data={'count':0,'airCount':0,'waterCount':0,'scenes':[],'screens':[],'sections':[]}
 air=Q/'framing'
 captures={v:read(air/v/'views.json') for v in ('earlier','final','final-low','final-high')}
 qa_hash=hashlib.sha256((BASE/'quality/anchor-proof/index.html').read_bytes()).hexdigest()
 for tag,folder in [('final',final),('earlier',earlier)]:
  record=read(folder/'source.json')
  assert record==dict(sha256=captures[tag]['file'],size=[1280,800],low=False),(tag,record)
 assert captures['earlier']['file']!=qa_hash
 for tag,scene in captures.items():
  assert (scene['time'],scene['size'],scene['low'])==(127,[1200,540],False),tag
  if tag!='earlier':assert scene['file']==qa_hash,tag
 for tag,expected in [('final-low',(-36,-36)),('final-high',(40,90))]:
  level=captures[tag]['stage']
  assert (level['upperOffset'],level['lowerOffset'])==expected
 def airborne(sid,step,water=False):
  a,b=('final-low','final-high') if water else ('earlier','final')
  left,right=[captures[t]['sites'][sid][str(step)] for t in (a,b)]
  for key in ['position','direction']:
   assert len(left[key])==len(right[key])==3
   assert max(abs(x-y) for x,y in zip(left[key],right[key]))<1e-6,(sid,step,key)
  fname=f'{sid}-{step:02d}.jpg'
  data['waterCount' if water else 'airCount']+=1
  title=('水位变化' if water else '空中导览')+f' · {step}%'
  return dict(label=title,before=media(air/a/fname),after=media(air/b/fname),air=True,water=water)
 photos=BASE/'src/photos'
 attribution=read(photos/'attribution-heritage.json')
 plaques=(BASE/'src/photo-plaques.js').read_text('utf8')
 def credited(key):
  if key in attribution:source=attribution[key]
  else:
   row=next(i for i in plaques.splitlines() if i.strip().startswith(key+':{title:'))
   source=dict(re.findall(r"(title|author|source|license|licenseUrl|changes):'([^']+)'",row))
  photo={k:source[k] for k in ('title','author','license','licenseUrl','source','changes')}
  files_by_key={'jiulihu':'jiulihu-1941','xinghuaChenghuang':'xinghua-chenghuang','guanghuaHall':'guanghua-hall'}
  photo['image']=media(photos/(files_by_key.get(key,key)+'.webp'))
  return photo
 for sid,(name,first,heading,story,limit,ref,labels) in SCENES.items():
  extra={'xinghua':['xinghuaChenghuang','puxian'],'guanghua':['guanghuaHall']}.get(sid,[])
  references=[credited(k) for k in [sid]+extra]
  keys=POSE_KEYS+{'mazu':['court'],'xinghua':['oblique','lane'],'mulan':['water']}.get(sid,[])
  assert set(keys)==set(cameras[sid]) and len(keys)==len(labels.split()),sid
  names=dict(zip(keys,labels.split()))
  views=[]
  for k in [first]+[v for v in keys if v!=first]:
   jpg=f'{sid}-{k}.jpg'
   views.append(dict(label=names[k],before=media(earlier/jpg),after=media(final/jpg)))
  data['count']+=len(views)
  base=len(views)
  views.extend(airborne(sid,n) for n in [4,9,15,22,29,38,46,55,63,70,79,87,94])
  if sid=='mulan':views.extend(airborne(sid,n,True) for n in [9,15,22,29,38,46,55,70,87])
  data['scenes'].append(dict(id=sid,name=name,heading=heading,story=story,limit=limit,ref=ref,photos=references,views=views,base=base))
 assert (data['count'],data['airCount'],data['waterCount'])==(64,78,9)
 outline=(BASE/'src/map/shoreline.js').read_text('utf8').split('export const shoreline=',1)[1].split(';')[0]
 rings=ast.literal_eval(outline)
 assert len(rings)==10 and all(len(r)>=3 for r in rings)
 data['path']=''.join('M'+'L'.join(str(x)+','+str(y) for x,y in r)+'Z' for r in rings)
 m=Q/'atlas-final'
 for profile in ('atlas-final','atlas-mouse'):
  report=read(Q/profile/'map.json')
  assert len(report)==12 and not any(report.values()),(profile,report)
 for mode,states,chairs in [('desktop',30,6),('touch',37,16)]:
  route=read(Q/'route-offline'/mode/'checks.json')
  assert not route['errors'] and len(route['states'])==states,mode
  assert all(not (s['error'] or s['lost']) for s in route['states'].values())
  seats=read(Q/'seats'/mode/'checks.json')
  assert len(seats)==chairs and all(row['targets'] for row in seats),mode
  island=Q/'island-release'/mode
  layout=read(island/'layout.json')
  assert all(not (v['bad'] or v['extra']) and v['visible']==5 for v in layout.values()),mode
  repeated=read(island/'resources.json')
  assert len(repeated)==6 and all(state==repeated[0] for state in repeated),mode
  trip=read(Q/'ferry'/mode/'tour.json')
  assert trip['sea-deck']['ferry']['area']=='stern' and trip['wenjia']['phase']=='port-walk'
 data['map']=dict(label='六景选单',before=media(BASE/'quality/next/before-map/map-1280-800.jpg'),after=media(m/'map-1280-800.jpg'),
  cover=media(m/'cover-1280-800.jpg'),strip=pics('atlas-final',[
   ('map-1920-1080','桌面全屏 · 1920 × 1080'),('map-768-1024','平板竖屏 · 768 × 1024','tall'),('map-390-844','手机竖屏 · 390 × 844','tall'),('map-568-320','小屏横向 · 568 × 320')]))
 stats=data['stats']={'configs':0,'day':0,'night':0,'air':0}
 profiles=[
  ('native','本机 Chrome'),('hand','模拟手机'),('short','模拟小屏'),('tablet','模拟平板'),
  ('full','桌面 Chrome'),('edge','桌面 Edge'),('laptop','笔记本窗口'),('wide','超宽窗口'),('light','轻量画质')]
 digest=hashlib.sha256(GAME.read_bytes()).hexdigest()
 data['digest']=digest
 for mode,desc in profiles:
  folder=Q/'display/r34'/mode
  config=read(folder/'checks.json')
  assert not config['issues'] and len(config['released'])==6 and config['profile']==mode,mode
  assert config['digest']==digest,(mode,'Please recheck this window with the current build')
  if mode=='native':
   for sid in SCENES:
    pose=config['framing'][sid]
    assert pose['entered']==pose['day']==pose['night']==pose['reset'],(sid,pose)
  if mode=='hand':data['mobile']=len(data['screens'])
  for w,h in config['viewports']:
   name=desc+f' · {w} × {h}'
   stats['configs']+=1
   views={}
   for sid in SCENES:
    tag=f'{sid}-{w}x{h}'
    info=config['walks'][tag]
    flight=config['flight'][tag]
    assert .152<=flight['progress']<.19 and flight['initial']['paused'] and flight['toggled']['paused'],(tag,flight)
    assert flight['initial']['visible']!=flight['toggled']['visible'],(tag,flight)
    assert info['mode']=='walk' and not (info['bad'] or info['error'] or info['lost']) and info['scene']==sid,tag
    a,b,dpr=info['viewport']
    assert [a,b]==[w,h]
    surface=info['surface']
    reading=('细节' if info['render']['profile']=='fine' else '轻量')+'画质 · 画布 %d × %d 像素'%tuple(surface)
    item={'day':media(folder/(tag+'.jpg')),'reading':reading}
    stats['day']+=1
    for key,record in [('night','night'),('air','aerial')]:
     if tag in config.get(record,[]):
      item[key]=media(folder/(tag+'-'+key+'.jpg'))
      stats[key]+=1
    views[sid]=item
   env={'native':'本机 %d × %d 屏幕'%tuple(config['screen'][:2]),'edge':'Edge 窗口模拟','tablet':'Chrome 触控模拟','short':'Chrome 触控模拟','hand':'Chrome 触控模拟'}.get(mode,'Chrome 窗口模拟')
   reading='%s · 版本 %s · 像素比 %s'%(env,config['browser'].split('.')[0],dpr)
   data['screens'].append(dict(name=name,w=w,h=h,reading=reading,views=views))
 assert stats=={'configs':18,'day':108,'night':108,'air':108},stats
 park=('福建省林业局 · 海洋公园','https://lyj.fujian.gov.cn/bmsjk/hygy/202012/t20201209_5479235.htm')
 beach=('东南网 · 莲池澳海岸','https://pt.fjsen.com/xw/2021-01/04/content_30599956_0.htm')
 def section(name,heading,story,notes,limit,refs,entries):
  data['sections'].append(dict(name=name,heading=heading,story=story,notes=notes,limit=limit,refs=refs,pics=entries))
 section('全岛鸟瞰','从北岸看向岛南','从妈祖祖庙进入「手记」，选择「全岛鸟瞰」。在同一张立体地形上，沿海岸看五个点位。',[
  '拖动旋转，滚轮或双指缩放。也可使用方向键和画面的加减按钮。点「全岛」回到起始角度。',
  '点宫下码头、妈祖祖庙或莲池澳，可切回地面漫游。',
  '鹅尾山和九宝澜可拉近看海岸，选择「从海上看」切换到低角度。'],
  '海岸来自 2021 年地表覆盖数据，地形采用 Copernicus GLO-30。高度为便于阅读做了放大，建筑和小路为示意。点击「地形来源」可看署名。',[
   park,('ESA WorldCover 2021','https://doi.org/10.5281/zenodo.7254221'),
   ('Copernicus DEM','https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM')],
  pics('island-release/desktop',[('pano-1280','湄洲岛全景'),('orbit','旋转看岛形'),('pier','宫下码头'),('temple','妈祖祖庙'),('beach','东岸莲池澳'),('gold-sea','从海上看九宝澜'),('south-sea','从海上看鹅尾山'),('sources','地形资料')]))
 section('栈道与海滩','沿着木栈道下到潮线','从祖庙前的海岸入口沿缓坡向下，或用手记直接到达。沿栈道可以看海、走入沙滩，晚上还可以看路灯。',[
  '在祖庙打开「手记」，点「滨海栈道」向沙滩走。',
  '走近遮阳伞下的座椅，或从手记选择「坐下看海」。转动视角看海面和渔船，点「起身」返回。',
  '切到夜间查看栏杆灯、树影和村屋。用「回祖庙」回到起点。'],
  '海滩取材于东岸莲池澳，岸线和道路缩短了步行距离。村屋、座椅和风筝为场景布置。',[beach,park],
  pics('beach/desktop',[('overview','从空中看弧形沙岸'),('pier-view','从码头到祖庙'),('harbour','沿海堤回望村道'),('gate','祖庙一侧入口'),('gate2','沿坡下至沙滩'),('walk','栈道与民居'),('reverse','从海边回望')])+
  pics('beach-release/desktop',[('promenade','缓坡通向沙滩'),('lounge','遮阳伞下的座椅'),('sea','坐下看海')])+pics('beach/desktop',[('night','夜间栈道')]))
 section('堆沙堡','从一铲湿沙到一座城堡','点手记里的「玩沙子」，跟随屏幕下方的动作提示继续，海浪冲过后可以重新开始。',[
  '先铲沙、扣出沙塔，再围起城墙。',
  '插旗点贝以后，沙堡会保留，方便绕着它看。',
  '点「引浪冲沙」，等待海水退去，重新堆下一座。'],
  '桌面细节画质使用法线和视差表现沙粒，轻量画质减少了采样。在手机竖屏里，靠近时镜头会留出更多距离。',[beach],
  pics('beach-release/desktop',[('first','沙铲和小桶'),('sand-1','铲一堆沙'),('sand-2','扣出沙塔'),('sand-3','围起城墙'),('sand-4','插旗点贝'),('sand-5','引浪冲沙'),('tide','潮水退去')])+pics('beach-release/touch',[('sand-4','手机竖屏看沙堡','tall')]))
 section('忠湄轮渡','上二楼，在航程里看海','从祖庙的手记点「去码头」，再点互动登上忠湄轮渡。可自己走船尾侧梯，或点「二楼餐厅」自动带路。',[
  '点「靠窗入座」再打开「海味点餐」，可选莆田卤面、莆田红团或冰镇荔枝。点「尝一口」品尝三次，可以再点一份。',
  '入座后可以出发。点「看窗外」转向海面，或起身选「观景甲板」。点「下一楼」返回客舱。',
  '靠岸后从文甲码头下船，走到站台换乘 361 路。'],
  '二楼餐厅、菜品和舷窗所见为游戏创作。请勿用这里的路线、运营方式或设施安排规划现实出行。',[],
  pics('ferry/desktop',[('entrance','一楼客舱'),('stairs','沿船尾侧梯上楼'),('cafe','二楼餐厅'),('menu','海味点餐'),('noodles','莆田卤面'),('after-two','品尝两口'),('cake','莆田红团'),('lychee','冰镇荔枝'),('sea-window','从餐桌看海'),('sea-deck','到甲板看海'),('return','下楼回客舱'),('wenjia','抵达文甲码头')])+pics('seats/touch',[('boarding-390x844','手机竖屏选座','tall')])+pics('journey-repeat',[('touch-transfer','文甲换乘 361 路','tall')]))
 section('横竖屏','把屏幕转过来','对照在同一段游程里切换横、竖屏后的画面。可放大检查菜单、互动按钮和视野。',[
  '触控模拟包含手机横竖屏、平板和紧凑窗口。点下面的缩略图查看不同状态。',
  '触屏拖动右侧转向，移动用左侧摇杆。点屏幕上的文字按钮互动。',
  '小屏导览默认显示标题。点「展开解说」读全文，或先暂停，再慢慢看。',
  '从上方「屏幕对照」切换六个景区和不同窗口。'],
  '这些是本机 Chrome 按不同窗口大小渲染的画面。手机实际性能、刘海和浏览器工具栏高度会随设备变化。',[],
  pics('route-offline/touch',[(key+'-'+size,label+' · '+size.replace('x',' × '),('tall' if size=='320x568' else 'wide')) for key,label in [('coast','海岸入口'),('castle','沙堡'),('sea','坐下看海'),('diner','二楼餐厅'),('menu','点餐菜单'),('table','靠窗用餐'),('stern','甲板')] for size in ['320x568','568x320']])+
  pics('display/r34/short',[('mazu-568x320-air','横屏收起解说'),('mazu-568x320-toggle','横屏展开解说'),('mazu-320x568-air','竖屏收起解说','tall'),('mazu-320x568-toggle','竖屏展开解说','tall')]))
 return data,files

def relative(source,parent):
 return Path(os.path.relpath(source,parent)).as_posix()

def photo_paths(data,files):
 """Keep the archive usable even when browsing pictures outside the HTML."""
 paths={}
 def put_name(i,*parts):
  safe=[re.sub(r'[^\w一-龥×-]+','-',x).strip('-')[:42] for x in parts]
  paths.setdefault(i,'photos/'+'/'.join(safe)+files[i].suffix)
 atlas=data['map']
 for key,name in [('before','01-改前'),('after','02-改后'),('cover','03-封面')]:
  put_name(atlas[key],'01-地图',name)
 for i,pic in enumerate(atlas['strip'],4):
  put_name(pic['img'],'01-地图',f"{i:02d}-"+pic['label'])
 for index,scene in enumerate(data['scenes'],1):
  name=f"{index:02d}-"+scene['name']
  for i,pic in enumerate(scene['photos'],1):
   put_name(pic['image'],'05-实景与历史照片',name,f"{i:02d}-"+pic['title'])
  for i,pair in enumerate(scene['views'],1):
   label=f"{i:02d}-"+pair['label'].replace('%','')
   old,new=('低水位','高水位') if pair.get('water') else ('改前','改后')
   put_name(pair['before'],'02-机位对照',name,label+'-'+old)
   put_name(pair['after'],'02-机位对照',name,label+'-'+new)
  for i,screen in enumerate(data['screens'],1):
   view=screen['views'][scene['id']]
   for key,desc in [('day','白天'),('night','夜景'),('air','导览')]:
    put_name(view[key],'03-显示环境',name,f"{i:02d}-"+screen['name']+'-'+desc)
 for i,section in enumerate(data['sections'],1):
  for j,pic in enumerate(section['pics'],1):
   put_name(pic['img'],'04-海岛与轮渡',f"{i:02d}-"+section['name'],f"{j:02d}-"+pic['label'])
 assert len(paths)==len(files)==len(set(path.casefold() for path in paths.values()))
 return [paths[i] for i in range(len(files))]

def page(data,files,path,embed=False,portable=False):
 contents=(BASE/'test/coast-review.html').read_text('utf8')
 images=''
 if embed:
  images='\n'.join('<script type="application/octet-stream" data-format="%s" id="img%d">%s</script>'%(
     ('jpeg' if f.suffix=='.jpg' else 'webp'),i,base64.b64encode(f.read_bytes()).decode('ascii')) for i,f in enumerate(files))
  urls=[]
 elif portable:
  urls=photo_paths(data,files)
 else:
  urls=[relative(f,path.parent) for f in files]
 raw=json.dumps(dict(data,files=urls),ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
 game='index.html' if portable else relative(GAME,path.parent)
 html=contents.replace('/*GAME*/',game).replace('/*DATA*/',raw+';').replace('<!--PICTURES-->',images)
 assert 'file:///' not in html and 'wechat_files' not in html and 'C:/Users/' not in html and 'E:/' not in html
 return html.encode('utf8')

def put(dest,block):
 dest.parent.mkdir(parents=True,exist_ok=True)
 if not dest.is_file() or dest.read_bytes()!=block:
  draft=dest.with_name(dest.name+'.part')
  draft.write_bytes(block)
  draft.replace(dest)

def main():
 opt=argparse.ArgumentParser()
 opt.add_argument('--zip',action='store_true')
 opt.add_argument('--embed',action='store_true',help='Embed the full matrix in a separate HTML for single-file viewing.')
 args=opt.parse_args()
 data,files=build_data()
 print('cameras',data['count'],'aerial',data['airCount'],'river levels',data['waterCount'],'screens',data['stats'],'pictures',len(files),'bytes',sum(f.stat().st_size for f in files))
 local=Q/'全屏幕与机位.html'
 put(local,page(data,files,local))
 if args.embed:put(BASE/REVIEW,page(data,files,BASE/REVIEW,embed=True))
 if args.zip:bundle(data,files)

def bundle(data,files):
 """Only allow explicit distributable files and named captures, never the QA environment."""
 package=BASE/ZIP
 draft=Q/(ZIP+'.part')
 manifest={}
 def add(name,block):
  assert name not in manifest and not name.startswith('/') and '..' not in name
  manifest[name]=hashlib.sha256(block).hexdigest()
  z.writestr(name,block,compress_type=ZIP_STORED if name.endswith(('.jpg','.webp')) else ZIP_DEFLATED)
 readme="""走进莆田 · V31.2 地图与滨海漫游
请先完整解压本文件夹，再用支持 WebGL 2 的现代浏览器打开 index.html。
单人游览和画面对照都可离线使用。查看外部资料需要联网。
打开 V31.2_地图与六景核对.html 查看六景、地图和屏幕对照。请把 photos 文件夹与核对页放在一起。
只想单独试玩，可以把 index.html 复制出去。
两张 JPG 总览图可直接查看。六景横竖屏中，左边为本机浏览器，右边为模拟手机。
photos 按地图、机位、显示环境、海岛与轮渡、实景照片分类。请保留原文件名和文件夹。

第一次游览
1. 点展开六景，进入湄洲妈祖祖庙。打开手记，选全岛鸟瞰。
2. 点莲池澳，进入沙滩堆沙堡。手记还可以带你到海边座椅和栈道。
3. 在手记点去码头，靠近后点互动登船。选二楼餐厅、靠窗入座、海味点餐。
4. 航行时看窗外或到观景甲板。文甲码头下船后可换乘公交继续游览。
5. 按问号查看按键和画质。电脑用 WASD 行走、鼠标转向、E 互动，触屏用左侧摇杆和右侧滑动。

本地测试版。地貌经过简化和高度放大，岛上开放部分步行区域。轮渡餐厅为游戏创作。
请勿用于现实导航、交通班次查询或判断船舶设施。详见随附说明和资料目录。
"""
 with ZipFile(draft,'w') as z:
  add('先读我.txt',readme.encode('utf-8-sig'))
  add('index.html',GAME.read_bytes())
  add(REVIEW,page(data,files,BASE/REVIEW,portable=True))
  for name in ('地图与滨海.jpg','六景横竖屏.jpg'):add(name,(Q/name).read_bytes())
  for name,f in zip(photo_paths(data,files),files,strict=True):add(name,f.read_bytes())
  note=(BASE/'docs'/DOC).read_text('utf8')
  note=note.replace('../dist/coast/index.html','index.html').replace('本机核对页 `quality/coast/全屏幕与机位.html`',f'[查看地图、六景和各屏幕画面]({REVIEW})')
  note=note.split('## 开发与复测')[0]
  add(DOC,note.encode('utf8'))
  for name in ('THIRD_PARTY_NOTICE.md','src/map/island-credits.js','src/photos/attribution-heritage.json','src/photo-plaques.js','src/heritage-media.js'):
   add('资料/'+name,(BASE/name).read_bytes())
  add('资料/Three.js-LICENSE.txt',(BASE/'node_modules/three/LICENSE').read_bytes())
  add('SHA256SUMS.txt',''.join(f'{v}  {k}\n' for k,v in manifest.items()).encode('utf8'))
 with ZipFile(draft) as z:
  assert z.testzip() is None
  assert set(z.namelist())==set(manifest)
  for k,v in manifest.items():assert hashlib.sha256(z.read(k)).hexdigest()==v,k
 draft.replace(package)
 print(package.name,len(manifest),'files, bytes',package.stat().st_size,'game',manifest['index.html'])
 print('Archive sha256',hashlib.sha256(package.read_bytes()).hexdigest())
if __name__=='__main__':main()
