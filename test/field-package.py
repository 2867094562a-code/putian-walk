"""Build a portable V31.3 review and archive from tested, attributed files.

Only offline game renders and the nine credited project pictures are embedded.
Web photos and the VJshi previews are external bibliography entries.
"""
from pathlib import Path
from field_angles import summit_pose
import argparse,base64,hashlib,json,re,subprocess,html
from zipfile import ZipFile,ZIP_DEFLATED
BASE=Path(__file__).resolve().parents[1]
Q=BASE/'quality/field'
GAME=BASE/'dist/field/index.html'
REVIEW='V31.3_实景与航拍核对.html'
ZIP='走进莆田_V31.3_七日闯关与六景自由行.zip'
DOC='v31.3-六景与七日闯关.md'
SOURCES='六景实拍与航拍索引.md'
FOLK='七日莆田-民俗依据.md'
NOTICE=['THIRD_PARTY_NOTICE.md','src/map/island-credits.js','src/photos/attribution-heritage.json','src/photo-plaques.js','src/heritage-media.js']
def read(path):return json.loads(path.read_text('utf-8-sig'))
def digest(data):return hashlib.sha256(data).hexdigest()
def sha(path):return digest(path.read_bytes())
def compact(data):return json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c')
def make_reference(sites):
 text=['# 六景实拍与航拍索引','',
  '本次按六景区分实拍照片、公开航拍预览和游戏内截图。照片和影片的外链需联网打开，时间取自公开预览，按秒取整。若页面内容更新，时间可能偏移。','',
  '照片请在原出处查看。对照页内“项目照片”沿用工程中有署名及使用说明的九张照片。其余图像来自本地 Three.js 渲染。','',
  '湄洲岛的山顶石雕和天后殿内的彩绘坐像分别比对。两者都保留饱满的颧颊、渐窄的下颌和弧形下巴。石雕的冠服、如意、长袍和波浪底座参考正面全身照，眉眼参考低机位特写。坐像参考殿内照片的凤冠、日月扇和冠服。','']
 for s in sites:
  text+=['## '+s['name'],'',s['copy'],'',s['limit'],'',' · '.join(f'[{label}]({url})' for label,url in s['links']),'',
   '| VJ师网公开预览 | 参考时间 | 观察位置 |','| --- | --- | --- |']
  for num,t,what in s['film']:
   text.append(f'| [影片 {num}](https://www.vjshi.com/watch/{num}.html) | {t} | {what} |')
  text.append('')
 return '\n'.join(text)

def data_for(args,source):
 refs=[];keys={}
 def picture(path):
  p=path.resolve()
  assert p.is_relative_to(Q) or p.is_relative_to(BASE/'src/photos'),p
  assert p.is_file() and p.suffix in ('.jpg','.webp','.png') and p.stat().st_size>3500,p
  if p not in keys:keys[p]=len(refs);refs.append(p)
  return keys[p]
 def photo(key):
  images=BASE/'src/photos'
  credits=read(images/'attribution-heritage.json')
  if key in credits:row=credits[key]
  else:
   code=(BASE/'src/photo-plaques.js').read_text('utf8')
   line=next(x for x in code.splitlines() if x.strip().startswith(key+':{title:'))
   row=dict(re.findall(r"(title|author|source|license|licenseUrl|changes|date):'([^']+)'",line))
  image={k:row[k] for k in ('title','author','source','license','licenseUrl','changes')}
  image['date']=row.get('date','')
  stem={'jiulihu':'jiulihu-1941','xinghuaChenghuang':'xinghua-chenghuang','guanghuaHall':'guanghua-hall'}.get(key,key)
  image['image']=picture(images/(stem+'.webp'))
  return image
 qa=sha(BASE/'quality/field-proof/index.html')
 previous=sha(BASE/'quality/anchor-proof/index.html')
 assert qa!=previous
 ground=Q/'pairs';sky=Q/'framing'
 images={t:read(ground/t/'views.json') for t in ['earlier','final','face0','previous','round49']}
 frames={t:read(sky/t/'views.json') for t in ['earlier','final']}
 scene_ids=[s['id'] for s in source]
 assert len(set(scene_ids))==6 and len({num for s in source for num,*rest in s['film']})==14
 for group,exp in [('earlier',previous),('final',qa)]:
  front,air=images[group],frames[group]
  assert set(front['sites'])==set(air['sites'])==set(scene_ids)
  assert front['file']==air['file']
  if not args.draft or group=='earlier':assert exp==front['file'],group
  assert (air['time'],air['size'],air['low'])==(127,[1200,540],False)
  assert (front['size'],front['tier'])==([1280,800],'fine')
  for sid in scene_ids:
   assert list(front['sites'][sid])==list(images['earlier']['sites'][sid])
   for angle,row in front['sites'][sid].items():
    pose=images['earlier']['sites'][sid][angle]['pose']
    if group=='final':pose=summit_pose(sid,angle,pose)
    assert row['pose']==pose,(sid,angle)
    assert row['sha']==sha(ground/group/f'{sid}-{angle}.jpg')
 def pair(sid,key,label,before='earlier'):
  a,b=[images[v]['sites'][sid][key] for v in (before,'final')]
  assert summit_pose(sid,key,a['pose'])==b['pose'],(sid,key)
  path=ground/before/f'{sid}-{key}.jpg'
  assert sha(path)==a['sha']
  return dict(label=label,key=key,before=picture(path),after=picture(ground/'final'/path.name),
    oldPose=a['pose'],pose=b['pose'],same=a['pose']==b['pose'],
    old={'face0':'早期造型','round49':'上轮','previous':'旧彩绘','earlier':'V31.2'}[before],new='V31.3')
 def aerial(sid,step,label):
  a,b=[frames[v]['sites'][sid][str(step)] for v in ('earlier','final')]
  same=all(len(a[k])==len(b[k])==3 and max(abs(x-y) for x,y in zip(a[k],b[k]))<1e-6 for k in ('position','direction'))
  l,r=[picture(sky/v/f'{sid}-{step:02d}.jpg') for v in ('earlier','final')]
  return dict(label=label,key=step,before=l,after=r,same=same,progress=step,
   old='V31.2',new='V31.3')

 data={'figures':[],'sites':[],'days':[],'captures':[],'game':sha(GAME),'proof':qa}
 for title,sourceKey,focus,angles,note in [
  ('山顶石像','face0','summit',[('portraitStone','正面'),('referenceLow','斜仰'),('carvingStone','侧面'),('faceBelow','仰看'),
    ('face','冠服'),('hands','双手'),('faceNight','夜间'),('stone','全貌')],
   '两颊向下收成圆弧。斜仰时看眉弓、上眼睑与鼻翼的转折，再看垂珠和肩侧的如意。全貌保留原机位，便于比较头身比例、长袖、袍摆和脚下的石浪。'),
  ('殿内坐像','earlier','altar',[('hallQueen','正面'),('hallCarving','侧面'),('hallGaze','斜看'),('hallLamp','夜间'),('hallAltar','全貌')],
   '这轮保留殿内造型。与早期彩绘相比，坐像的眉梢落笔轻，眼睑微垂，唇色集中在中央。再看耳旁的金色坠饰、背后的日月扇与胸前的玉笏。')]:
  ref=source[0]['links']
  prior='round49' if focus=='summit' else 'previous'
  data['figures'].append(dict(title=title,body=note,id=focus,source=images[sourceKey]['file'],
   previous=images[prior]['file'],
   views=[pair('mazu',a,b,prior) for a,b in angles],
   early=[pair('mazu',a,b,sourceKey) for a,b in angles if a in images[sourceKey]['sites']['mazu']],
   links=[ref[i] for i in ([11,0,8,9,1,2] if focus=='summit' else [10,3,4,5])]))
 for s in source:
  sid=s['id']
  extra={'xinghua':['xinghuaChenghuang','puxian'],'guanghua':['guanghuaHall']}.get(sid,[])
  card={**s,'photos':[photo(k) for k in [sid]+extra],
   'views':[pair(sid,*spec) for spec in s['views']],
   'air':[aerial(sid,*spec) for spec in s['air']]}
  if sid=='mulan':
   water=Q/'levels/fine'
   levels=read(water/'levels.json')
   assert all(r['settled'] for r in levels)
   assert {(r['upperOffset'],r['lowerOffset']) for r in levels}=={(-36,-36),(-36,90),(40,-36),(40,90)}
   card['water']=[dict(label=label,before=picture(water/('bothlow-'+name+'.jpg')),after=picture(water/('bothhigh-'+name+'.jpg')),
    same=True,key=name,old='上下游低水位',new='上下游高水位') for name,label in [('sluice','分水墩'),('low','近水'),('upriver','上游'),('water','越陂水流')]]
  data['sites'].append(card)
 code="import {days,tasks} from './src/seven/catalog.js';console.log(JSON.stringify([days,tasks]));"
 days,tasks=json.loads(subprocess.check_output(['node','--input-type=module','-e',code],cwd=BASE))
 def play(key):
  path=Q/'seven'/key;log=read(path/'log.json')
  if not args.draft:assert log['sha256']==data['game'],key
  assert all(log.get(k) is True for k in ['replay','free','oldAlbum','souvenir']),key
  assert [t['number'] for t in tasks]==[r['n'] for r in log['steps']]==list(range(1,46))
  for t,row in zip(tasks,log['steps']):assert t['title']==row['title'],(t['title'],row['title'])
  return path
 desktop=play(args.desktop)
 phone=play(args.phone)
 for d,featured in zip(days,[1,14,18,27,37,42,44],strict=True):
  levels=[]
  for j in range(d['start'],d['end']+1):
   t=tasks[j-1]
   levels.append(dict(number=j,title=t['title'],place=t['place'],intro=t['intro'],reward=t['reward'],
    phone=picture(phone/f'{j}.jpg'),desktop=picture(desktop/f'{j}.jpg')))
  assert featured in range(d['start'],d['end']+1)
  data['days'].append(dict(**d,levels=levels,featured=featured))
 for shot,label in [('home','开场'),('book','七日路引'),('ticket-1','除夕日票'),('see-summit','山顶石像'),('see-altar','殿内坐像'),('free','通关'),('souvenir','年货单')]:
  data['captures'].append(dict(label=label,phone=picture(phone/(shot+'.jpg')),desktop=picture(desktop/(shot+'.jpg'))))
 data['receipt']=picture(phone/'receipt.png')
 for key,folder in [('desktop',args.lens),('phone',args.lens_phone)]:
  p=Q/'lens'/folder
  report=read(p/'result.json')
  if not args.draft:assert report['file']==data['game']
  for item in data['figures']:
   item[key]=[picture(p/(item['id']+part+'.jpg')) for part in ['2','Side','1','0']]
 data['entry']=picture(Q/'lens'/args.lens_phone/'book.jpg')
 data['imageCount']=len(refs)
 return data,refs

def page(data,refs,game,portable=False):
 template=(BASE/'test/field-review.html').read_text('utf-8')
 assert all(x in template for x in ('@@GAME@@','@@DATA@@','@@PICTURES@@'))
 def inline(i,file):
  if portable:return f'<script type="application/octet-stream" id="photo{i}">views/{i:03d}{file.suffix}</script>'
  ext=file.suffix.removeprefix('.').replace('jpg','jpeg')
  body=base64.b64encode(file.read_bytes()).decode('ascii')
  return f'<script type="application/octet-stream" id="photo{i}">data:image/{ext};base64,{body}</script>'
 code=template.replace('@@GAME@@',html.escape(game)).replace('@@DATA@@',compact(data))
 return code.replace('@@PICTURES@@','\n'.join(inline(i,file) for i,file in enumerate(refs))).encode('utf8')
def package(data,refs,reference,review):
 name=BASE/ZIP
 tmp=Q/'publish.partial.zip'
 manifest={}
 intro=f"""走进莆田  V31.3  ·  本地体验版

请先完整解压，包括 views 图片目录。使用 Chrome 或 Edge 打开 index.html。游戏和对照页可以离线使用。
若微信文件预览器只显示空白，请先保存文件，交给浏览器打开。

近看两尊妈祖像
自由模式 → 妈祖祖庙 → 手记 → 近看妈祖像
山顶石像先从台阶一侧略微仰看。上方切换山顶石像或殿内坐像，下方选择全貌、冠服或正面。按住画面拖动，双指或滚轮缩放。
按方向键转动，按 Home 回到正面，按 Esc 或“返回游览”回到原来的站位。

过一个莆田年
从首页七日闯关出发，沿着阿莆的路引，从除夕走到返程。每关完成时自动保存。
在初一的湄洲岛点“看景”，可切换观看两尊像，点“继续闯关”接上这一步。
第 45 关确认后自动转到自由模式。点击保存年货单，或在“我的路引”里翻日票、保存图片。
进度在原浏览器里。换文件路径、换设备、清除网站数据或离开隐私窗口可能丢失进度。
首页也保留直接进入自由模式的入口。电脑可用 WASD、鼠标和 E，手机用摇杆、拖动和互动按钮。

对照实景
打开 {REVIEW}，可对照改动前后、九张项目照片、航拍参考和 45 关的桌面与触屏模拟截图。
资料原网页和航拍原片需联网。位置、尺度、民俗体验及水位均有游戏化处理。
本包不提供多人服务器，请勿据此规划实际交通或景区通行路线。
"""
 def add(key,body):
  assert key not in manifest and not key.startswith('/') and '..' not in key.split('/')
  z.writestr(key,body,compress_type=ZIP_DEFLATED,compresslevel=6)
  manifest[key]=digest(body)
 with ZipFile(tmp,'w') as z:
  add('先读我.txt',intro.encode('utf-8-sig'))
  add('index.html',GAME.read_bytes())
  portable=page(data,refs,'index.html',portable=True)
  assert portable!=review and b'dist/field/index.html' not in portable
  add(REVIEW,portable)
  for i,file in enumerate(refs):add(f'views/{i:03d}{file.suffix}',file.read_bytes())
  note=(BASE/'docs'/DOC).read_text('utf8').split('## 开发与复测')[0]
  note=note.replace('../dist/field/index.html','index.html')
  note=note.replace('[下载游戏与核对页](https://github.com/2867094562a-code/putian-walk/releases/download/v31.3-preview/putian-walk-v31.3.zip)',f'[打开核对页]({REVIEW})')
  assert f']({REVIEW})' in note
  add(DOC,note.encode('utf8'))
  add(SOURCES,reference.encode('utf8'))
  add(FOLK,(BASE/'docs'/FOLK).read_bytes())
  for f in NOTICE:add('资料/'+f,(BASE/f).read_bytes())
  add('资料/Three.js-LICENSE.txt',(BASE/'node_modules/three/LICENSE').read_bytes())
  add('资料/画面对照索引.json',json.dumps(data,ensure_ascii=False,indent=1).encode('utf8'))
  add('SHA256SUMS.txt',''.join(f'{v}  {k}\n' for k,v in manifest.items()).encode('utf8'))
 with ZipFile(tmp) as z:
  assert z.testzip() is None
  assert set(z.namelist())==set(manifest)
  for k,v in manifest.items():assert digest(z.read(k))==v,k
 tmp.replace(name)
 print(name.name,len(manifest),'files',name.stat().st_size,'bytes')
 print('Archive sha256',sha(name))
def main():
 parser=argparse.ArgumentParser()
 parser.add_argument('--draft',action='store_true')
 parser.add_argument('--desktop',default='desktop65')
 parser.add_argument('--phone',default='phone65')
 parser.add_argument('--lens',default='desktop65')
 parser.add_argument('--lens-phone',default='phone65')
 args=parser.parse_args()
 source=read(BASE/'test/field-notes.json')
 lookup=make_reference(source)
 data,refs=data_for(args,source)
 print('Images',len(refs),'source bytes',sum(p.stat().st_size for p in refs))
 print('Game sha256',sha(GAME))
 review=page(data,refs,'dist/field/index.html')
 if args.draft:
  draft=Q/'draft.html'
  draft.write_bytes(review.replace(b'href="dist/field/index.html"',b'href="../../dist/field/index.html"'))
  print('Draft',draft);return
 (BASE/'docs'/SOURCES).write_text(lookup,'utf8')
 (BASE/REVIEW).write_bytes(review)
 package(data,refs,lookup,review)
 print('Review',REVIEW,len(review),'bytes')
if __name__=='__main__':main()
