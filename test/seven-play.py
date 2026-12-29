"""Black-box offline run of 七日莆田. Only exercise the visible UI.
--resume N resumes a checkpoint exported by this test, never a release hook.
"""
import argparse,hashlib,os,math
os.environ['PT_FIELD']='1'
from v31_common import *
parser=argparse.ArgumentParser()
parser.add_argument('tag')
parser.add_argument('--qa',action='store_true')
parser.add_argument('--layouts',action='store_true',help='also measure the visible controls in portrait and landscape')
parser.add_argument('--audit-gpu',action='store_true')
parser.add_argument('--stall-press',action='store_true',help='suspend RAF while holding and verify elapsed input still counts')
parser.add_argument('--phone',action='store_true')
parser.add_argument('--real-time',action='store_true')
parser.add_argument('--resume',type=int)
parser.add_argument('--end',type=int,default=45)
parser.add_argument('--size',nargs=2,type=int)
parser.add_argument('--root',type=Path)
a=parser.parse_args()
file=(a.root or ROOT/('quality/field-proof' if a.qa else 'dist/field'))/'index.html'
out=OUT/'seven'/a.tag;out.mkdir(exist_ok=True,parents=True)
width,height=a.size or ((390,844) if a.phone else (1366,768))
KEY='putian.new-year.1'
endpoints=[9,16,22,29,37,43,45]
stats={'phone':a.phone,'size':[width,height],'sha256':hashlib.sha256(file.read_bytes()).hexdigest(),'steps':[]}
if a.resume and (out/'log.json').exists():
 stats['steps']=[s for s in json.loads((out/'log.json').read_text('utf8'))['steps'] if s['n']<a.resume]
sizes=[(320,568),(568,320),(844,390),(375,667),(390,844),(768,1024),(1024,768),(1093,615),(width,height)]
def check_modes(name):
 if not a.layouts:return
 rows=[]
 shots=out/'layouts';shots.mkdir(exist_ok=True)
 for w,h in sizes:
  p.set_viewport_size(dict(width=w,height=h))
  p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
  row=p.evaluate("""()=>{
   const bad=[],seen=[],cover=document.body.dataset.phase==='province';
   const all=[...document.querySelectorAll(cover?'#sevenEnter,#enter':'#backProvince,#sevenPassport,.route,#sevenFinished button')];
   for(const b of all){
    const rect=b.getBoundingClientRect(),title=b.dataset.scene||b.id||b.innerText;
    const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
    if(!b.offsetWidth)continue;
    if(rect.left<-.6||rect.right>innerWidth+.6||rect.bottom>innerHeight+.6||rect.top<-.6)bad.push(['outside',title,rect.left|0,rect.bottom|0]);
    if(b.scrollWidth-b.clientWidth>3)bad.push(['scroll',title,b.scrollWidth-b.clientWidth]);
    const hit=document.elementFromPoint(x,y);
    if(!b.contains(hit))bad.push(['covered',title,hit?.id||hit?.className]);
    else seen.push(title);
   }
   return {bad,seen};
  }""")
  row['size']=[w,h];rows.append(row)
  if row['bad'] or w in [320,568,390,844]:p.screenshot(path=shots/f'{name}-{w}x{h}.jpg',quality=88)
  if row['bad']:print('MODES',name,w,h,row['bad'][:5],flush=True)
 stats.setdefault('layouts',{})[name]=rows
def layouts(n):
 if not a.layouts:return
 metrics=[]
 shots=out/'layouts';shots.mkdir(exist_ok=True)
 for w,h in sizes:
  p.set_viewport_size({'width':w,'height':h})
  p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
  row=p.evaluate("""()=>{
   const q=document.querySelector('#seven'),panel=q.querySelector('.q-panel'),top=q.querySelector('.q-top');
   const region=q.querySelector('.q-overlay[hidden]')?panel:q.querySelector('.q-overlay');
   const clip=region.getBoundingClientRect(),bad=[];
   for(const b of q.querySelectorAll('button,input,a')){
    if(!b.offsetWidth||b.closest('[inert]')||!b.checkVisibility({checkVisibilityCSS:true}))continue;
    const rect=b.getBoundingClientRect(),title=b.dataset.act||b.dataset.go||b.innerText;
    const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
    if(rect.left<-.6||rect.right>innerWidth+.6)bad.push(['outside',title,rect.left|0,rect.right|0]);
    if(b.scrollWidth-b.clientWidth>3)bad.push(['scroll',title,b.scrollWidth-b.clientWidth]);
    if(region.contains(b)&&(y<clip.top||y>clip.bottom))continue;
    const hit=document.elementFromPoint(x,y);
    if(!b.disabled&&!b.contains(hit))bad.push(['covered',title,hit?.className?.baseVal||hit?.className]);
   }
   if(region===panel&&panel.offsetHeight&&clip.top+.2<top.getBoundingClientRect().bottom)bad.push(['header']);
   if(region.scrollWidth-region.clientWidth>2)bad.push(['overflow',region.scrollWidth-region.clientWidth]);
   return {bad,overflowY:region.scrollHeight-region.clientHeight};
  }""")
  row['size']=[w,h];metrics.append(row)
  if row['bad'] or n in (1,4,13,15,27,34,35,37,42,43,44,45,'book') and w in (320,568,844):
   p.screenshot(path=shots/f'{n}-{w}x{h}.jpg',quality=87)
  if row['bad']:print('LAYOUT',n,w,h,row['bad'][:3],flush=True)
 stats.setdefault('layouts',{})[str(n)]=metrics
 p.wait_for_timeout(110)
def mark(n):
 if isinstance(n,str):p.wait_for_timeout(355)
 p.screenshot(path=out/(str(n)+'.jpg'),quality=89)
def get():
 return p.evaluate('key=>JSON.parse(localStorage.getItem(key))',KEY)
def click(s):
 tap(p,s,a.phone)
def nav(key):
 click(f'#seven button[data-go="{key}"]:not([inert] *):visible'+(':not(.q-route-day)' if key in ('play','resume') else ''))
def loc(key):
 return f'#seven [data-act="{key}"]'
def hit(key):
 click(loc(key))
def hits(*keys):
 for key in keys:hit(key)
def done():
 hit('ok')
def wait(s,ms=13800):
 p.wait_for_selector(s,timeout=ms)
def active(n):
 wait(f'#seven[data-view="task"][data-step="{n}"] .q-task',30000)
def finish(n):
 wait(f'#seven[data-view=result][data-step="{n}"] [data-go="next"]')
def press_at(x,y):
 if a.phone:cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
 else:p.mouse.move(x,y);p.mouse.down()
def move_to(x,y):
 if a.phone:cdp.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':y}]})
 else:p.mouse.move(x,y)
def release():
 if a.phone:cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
 else:p.mouse.up()
def xy(s,x=.5,y=.5):
 l=p.locator(s).first;l.scroll_into_view_if_needed();r=l.bounding_box()
 return r['x']+x*r['width'],r['y']+y*r['height']
def hold(key,ms,keyboard=False):
 pos=xy(loc(key))
 if keyboard:p.focus(loc(key))
 if a.stall_press:
  p.evaluate("""()=>{
   const raf=window.requestAnimationFrame.bind(window),queue=[];
   window.requestAnimationFrame=cb=>queue.push(cb);
   window.framesOn=()=>{window.requestAnimationFrame=raf;queue.forEach(cb=>raf(cb));delete window.framesOn;return queue.length};
  }""")
 try:
  if keyboard:p.keyboard.down("Space")
  else:press_at(*pos)
  p.wait_for_timeout(ms)
  if keyboard:p.keyboard.up("Space")
  else:release()
 finally:
  if a.stall_press:
   assert p.evaluate('framesOn()')>0
   stats.setdefault('holds',[]).append([key,ms,'keyboard' if keyboard else 'touch' if a.phone else 'mouse'])
def drag(start,end,pause=0):
 press_at(*start)
 if pause:p.wait_for_timeout(pause)
 for i in range(1,9):
  move_to(*[start[k]+(end[k]-start[k])*i/8 for k in (0,1)])
 release()
def slider(fraction,index=0):
 item=p.locator('#seven input[type=range]').nth(index);item.scroll_into_view_if_needed()
 rect=item.bounding_box()
 x,y=rect['x']+rect['width']*fraction,rect['y']+rect['height']/2
 if a.phone:p.touchscreen.tap(x,y)
 else:p.mouse.click(x,y)
def trace(n):
 svg='#seven .q-ink svg'
 for i in range(5 if n==4 else 3):
  if a.phone and i==0:
   hit('assist');continue
  p.locator(svg).scroll_into_view_if_needed()
  pts=p.locator('.q-guide').nth(i).evaluate("""path=>{
   const len=path.getTotalLength(),m=path.getScreenCTM(),k=Math.ceil(len/11);
   return Array.from({length:k+1},(_,i)=>{const v=path.getPointAtLength(len*i/k).matrixTransform(m);return [v.x,v.y]});
  }""")
  press_at(*pts[0])
  for pt in pts[1:]:move_to(*pt)
  release()
 done()
def take(n):
 active(n)
 p.wait_for_timeout(280 if n==1 or n-1 in [4,9,12,16,19,22,25,29,33,37,40,43] else 125)
 row=p.evaluate("""()=>{
   const q=document.getElementById('seven'),card=q.querySelector('.q-panel'),header=q.querySelector('.q-top');
   const rect=card.getBoundingClientRect();
   return {title:q.querySelector('h2').textContent,top:Math.round(rect.top),topOverlap:Math.ceil(header.getBoundingClientRect().bottom-rect.top),
    scrollY:card.scrollHeight-card.clientHeight,scrollX:card.scrollWidth-card.clientWidth,
    geo:window.__putianQA().geometry,calls:window.__putianQA().drawCalls,triangles:window.__putianQA().triangles};
  }""")
 row['n']=n
 assert row['scrollX']<=2 and row['topOverlap']<2,row
 layouts(n)
 mark(n)
 if a.audit_gpu:row['resources']=p.evaluate('retained()')
 print(n,row['title'],row['scrollY'],row['calls'],flush=True)
 return row
def solve(n):
 if n==1:
  drag(xy(loc('item0')),xy(loc('bin0')))
  assert '1 / 5' in p.locator(loc('bin0')).inner_text()
  hit('bin1')
  for i in range(4):
   hits('bin0','bin1')
   assert all(str(i+2)+' / 5' in p.locator(loc('bin'+k)).inner_text() for k in ('0','1')),(i,p.locator('.q-baskets').inner_text(),p.locator('.q-tip').inner_text())
  if a.phone:
   hits('bin0','item4','bin0')
  done()
 elif n in (2,8,31):
  if n==2:drag(xy(loc('piece0')),xy(loc('place0')))
  for i in range(int(n==2),{2:6,8:5,31:4}[n]):hit('piece'+str(i))
  done()
 elif n==3:
  hits('hue4','motif3','ok')
 elif n==4 or n==36:trace(n)
 elif n==5:
  slider(.43);done()
 elif n==6:
  hit('shape');hold('hold',1850);hits('shape','shape')
 elif n==7:
  # Let the gauge reach the middle of the green band. A second of
  # cooling is enough to lose a flip at the very edge on a busy GPU.
  hold('heat',1600)
  wait(loc('ok')+'.q-ripe')
  row['flipHeat']=p.locator('.q-track>i').evaluate("el=>parseFloat(el.style.width)")
  assert 53<=row['flipHeat']<=80,row['flipHeat']
  done()
 elif n in (9,12):
  p.evaluate("""()=>{
   window.heard=0;
   const cue=document.querySelector('.q-hear b');
   const watcher=new MutationObserver(()=>{if(/钟声|更鼓/.test(cue.textContent))heard++});
   watcher.observe(cue,{subtree:true,characterData:true,childList:true});
  }""")
  hit('listen');wait(loc('n3')+':enabled',25000)
  count=p.evaluate('window.heard');assert 3<=count<=5,count
  hit('n'+str(count))
 elif n in (10,11,14,39):
  if n==14:hit('light')
  if a.stall_press and n==10:
   hold('hold',210)
   assert '别急' in p.inner_text('.q-tip')
   assert len(get()['run']['scores'])==9
  hold('hold',{10:4080,11:3400,14:3340,39:5430}[n],a.stall_press and n==11 and not a.phone)
 elif n==13:
  for i in range(8):
   p.wait_for_timeout(320 if not a.real_time else 771)
   hit(['left','right'][i%2])
 elif n==15:click('.q-mini-lamp[aria-label="湖蓝 · 鲤鱼"]')
 elif n==16:
  wait(loc('level1')+':enabled')
  dy=p.evaluate("()=>{const pos=s=>document.querySelector(s).transform.baseVal.consolidate().matrix.f;return pos('.q-start-tide')-pos('.q-seawater')}")
  hit('level'+str(1 if abs(dy)<3 else 2 if dy>0 else 0))
 elif n==17:
  drag(xy('.q-door-way',.04),xy('.q-door-way',.96));done()
 elif n==18:hits('next','next','ok')
 elif n==19:
  if not a.real_time:done()
  else:wait('#seven[data-view=result]',21000)
 elif n==20:
  drag(xy('.q-lane',.5,.88),xy('.q-lane',.5,.17))
  # A touch tap immediately after the drag may be delivered on the next frame.
  # Wait for each step to advance or for the confirmed result before tapping again.
  for i in range(5):
   progress=p.evaluate("()=>document.querySelector('#seven .q-track>i')?.style.width")
   if progress is None:break
   hit('walk')
   p.wait_for_function("""previous=>document.querySelector('#seven').dataset.view==='result'||
    document.querySelector('#seven .q-track>i')?.style.width!==previous""",arg=progress,timeout=4000)
 elif n==21:
  for i in range(3):
   hit('door'+str(i));msg=p.locator('.q-tip').inner_text()
   hit('guess'+str(next(j for j,k in enumerate(['鞋底','金属','汤水']) if k in msg)))
 elif n==22:
  drag(xy(loc('gift0')),xy(loc('basket')));hits('gift1','gift2')
 elif n==23:
  if a.phone:
   for k,i in enumerate([0,2,4,1,3,5]):hits('item'+str(i),'bin'+str(k//3))
   assert p.locator(loc('ok')).is_disabled()
   hits('bin0','bin1','bin0','bin1')
  else:
   for i in [0,0,0,1,1,1]:hit('bin'+str(i))
  done()
 elif n==24:hit('line0')
 elif n==25:hits('plus0','plus0','plus0','plus1','plus1','ok','red','fruit')
 elif n==26:
  for i in range(7):
   wait(loc('step')+'.q-ripe');hit('step')
   if i<6:
    assert p.locator('#seven .q-pips .q-passed').count()==i+1
    assert not p.locator(loc('pick')).is_visible()
 elif n==27:
  for i in range(9):hit('fall'+str(i))
  done()
 elif n==28:
  hits('prepare0','prepare1','prepare2')
  if a.real_time:wait('#seven[data-view=result]',29000)
  else:hit('skip')
 elif n==29:hits('pick0','ok')
 elif n==30:
  drag(xy('.q-paper-door',.44,.3),xy('.q-paper-door',.44,.98),372);done()
 elif n==32:drag(xy(loc('place')),xy(loc('space')))
 elif n==33:
  for i in range(6):hit('who'+str(i))
  hits('ok','wish2')
 elif n in (34,38):
  if not a.real_time:hit('easy')
  hit('hit')
  for i in range(9 if n==34 else 4):
   p.wait_for_function("""()=>{const b=document.querySelector('.q-beat b');return !b||b.textContent.endsWith('！')}""",timeout=14000)
   if not p.locator(loc('hit')).count():break
   hit('hit');p.wait_for_timeout(398)
 elif n==35:
  for i in range(5):hit('paint'+str(i))
  done()
 elif n==37:
  for i in range(8):
   click('.q-plate.q-glow');p.wait_for_timeout(204)
  done()
 elif n==40:
  which=p.evaluate("""()=>[...document.querySelectorAll('.q-player')].findIndex(b=>b.querySelector('g[transform^="rotate(-48"]'))""")
  assert which>=0;hit('person'+str(which))
 elif n==41:
  for i in range(7):click('.q-current .q-dry')
 elif n==42:
  slider(.5);slider(.5,1);done()
 elif n==43:
  if a.phone:done()
  else:drag(xy(loc('orange')),xy('.q-receive'))
 elif n==44:hits('redCake','abalone','riceNoodles','thread','pomelo','loquat','ok')
 elif n==45:done()
 else:raise ValueError(n)

with sync_playwright() as pw:
 b=launch(pw);p=page(b,width,height,a.phone,'economy' if a.phone else 'fine',reduce=not a.real_time)
 if a.audit_gpu:track_gpu(p)
 p.set_default_timeout(32000)
 cdp=p.context.new_cdp_session(p)
 try:
  p.goto(file.resolve().as_uri());phase(p,'province')
  if a.resume:
   original=json.loads((out/f'save-{a.resume-1}.json').read_text('utf8'))
   p.evaluate('([k,v])=>localStorage.setItem(k,JSON.stringify(v))',[KEY,original]);p.reload();phase(p,'province')
  else:
   p.wait_for_timeout(580)
   mark('home');check_modes('home')
  if a.audit_gpu:stats['gpuBefore']=p.evaluate('retained()')
  click('#sevenEnter')
  phase(p,'seven')
  if not a.resume:
   mark('book');layouts('book');assert p.locator('.q-route-day:disabled').count()==6
   nav('about');mark('about');nav('map')
  nav('play')
  for n in range(a.resume or 1,a.end+1):
   row=take(n)
   if n==1:
    nav('mute');assert p.locator('#seven [data-go=mute]').get_attribute('aria-label')=='开启声音'
    if not a.phone:nav('mute')
    click('.q-nav[data-go=look]');p.wait_for_timeout(173);mark('watch');click('.q-look-hint [data-go=look]')
    nav('pause');mark('pause');nav('resume')
   if n==3:
    nav('map');assert p.locator('.q-route-day:disabled').count()==6
    click('.q-bag-link');assert p.locator('.q-bag-items>span').count()==2
    mark('bag');nav('map');nav('resume')
   if n==13:
    click('.q-nav[data-go=look]')
    for v in ['summit','altar']:
     nav(v);mark('see-'+v);assert p.locator('[data-go="'+v+'"]').get_attribute('aria-pressed')=='true'
    click('.q-look-hint [data-go=look]');active(n);assert len(get()['run']['scores'])==12
   solve(n)
   if n<45:
    finish(n)
    if n in endpoints or n in (3,13,14,15,30,35,44):mark(f'result-{n}')
   else:
    phase(p,'routes');wait('#sevenFinished');p.wait_for_timeout(474);mark('free');check_modes('free')
   check(p);db=get();run=db['run'];assert len(run["scores"])==n,(n,run)
   if n>=3:assert run['lamp']==19
   if n>=44:assert len(set(run['pack']))==6
   row.update(grade=run['scores'][-1]);save(out/f'save-{n}.json',db);stats['steps'].append(row);save(out/'log.json',stats)
   if n==a.end and a.end<45:break
   if n==9:
    nav('map');nav('day0');mark('ticket-1');nav('map');nav('leave');phase(p,'province')
    p.reload();phase(p,'province');assert get()['run']==run
    check_modes('resume')
    click('#sevenEnter');mark('resume');nav('play')
   elif n==29:
    nav('map');nav('day3');mark('ticket-4');nav('map');nav('resume');nav('next')
   elif n<45:nav('next')
  if a.end==45:
   assert db['album']==run
   click('#sevenFinished [data-album]')
   wait('.q-poster img');mark('souvenir')
   img=p.locator('.q-poster img')
   assert img.evaluate('img=>[img.naturalWidth,img.naturalHeight]')==[1080,1560]
   with p.expect_download() as att:click('.q-souvenir a')
   att.value.save_as(out/'receipt.png')
   assert (out/'receipt.png').stat().st_size>65000
   nav('map');mark('all');assert p.locator('.q-taken').count()==7
   nav('day6');mark('ticket-7');nav('map');nav('free');phase(p,'routes')
   check_modes('routes')
   if a.audit_gpu:stats['gpuRoutes']=p.evaluate('retained()')
   visit(p,'mazu',a.phone);mark('free-mazu');back(p,a.phone);phase(p,'routes')
   click('#sevenPassport');nav('again');nav('restart');active(1);assert get()['run']['scores']==[] and get()['album']==run
   nav('pause');nav('free');phase(p,'routes')
   click('#sevenPassport');nav('receipt');wait('.q-poster img')
   nav('map');nav('leave');phase(p,'routes');check(p)
   stats.update(free=True,replay=True,souvenir=True,oldAlbum=True)
   if a.audit_gpu:stats['gpuAfter']=p.evaluate('retained()')
  check(p);save(out/'log.json',stats)
  if a.layouts:
   errors={k:[v for v in rows if v['bad']] for k,rows in stats['layouts'].items() if any(v['bad'] for v in rows)}
   assert not errors,(len(errors),list(errors)[:7])
  print('PASS',a.tag,len(stats['steps']),'reported',flush=True)
 except Exception:
  print('DIAG',p.issues,p.remote,flush=True)
  print('LOCATION',p.evaluate("()=>[document.body.dataset.phase,document.getElementById('seven').dataset.view,document.querySelector('.q-tip')?.textContent]"),flush=True)
  mark('interrupted')
  raise
 finally:
  b.close()
