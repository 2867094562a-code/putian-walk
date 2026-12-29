"""Run the public ferry UI in offline Chromium, with QA telemetry for walk/seat checks."""
import os,math
os.environ['PT_COAST']='1'
from v31_common import *
phone='touch' in sys.argv
tag='touch' if phone else 'desktop'
out=OUT/(sys.argv[sys.argv.index('--out')+1] if '--out' in sys.argv else 'ferry')/tag
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=launch(pw)
 p=page(b,390 if phone else 1280,844 if phone else 800,phone,'economy' if phone else 'fine')
 p.set_default_timeout(26000)
 ev=p.evaluate
 wait=p.wait_for_function
 go=lambda s:tap(p,s,phone)
 ctrl=lambda key:go('#ptJourney22 [data-t='+key+']')
 tr=lambda:ev('__putianTransitProof()')
 shots={}
 def snap(name):
  p.wait_for_timeout(170)
  pos=tr()
  shots[name]={k:pos.get(k) for k in ['phase','seatId','ferry','progress','player','worldStage','draws']}
  print(name,pos['phase'],pos.get('ferry'),pos['draws'],flush=True)
  p.screenshot(path=out/(name+'.jpg'),quality=94)
  save(out/'tour.json',shots)
 def state(name):wait('name=>__putianTransitProof().phase===name',arg=name,timeout=40000)
 def walk(name):
  wait("name=>{let f=__putianTransitProof().ferry;return f?.area===name&&!f.walking}",arg=name)
  assert not tr()['seated']
  if name!='lower':assert abs(tr()['player']['h']-4.19)<.01
 def verify_ui():
  checks=ev("""()=>{const d=document.querySelector('#ptJourney22');return [...d.querySelectorAll('.tExcursion button,.tButtons button,.tViews button,.tTopActions button')].filter(b=>b.offsetWidth).flatMap(b=>{
   const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   return r.top<0||r.left<0||r.right>innerWidth+.1||r.bottom>innerHeight+.1||!b.contains(document.elementFromPoint(x,y))?[b.dataset.t]:[]
  })}""")
  assert not checks,checks
 def course(name,finish=True):
  if not p.locator('.tCafeMenu').is_visible():ctrl('menu')
  if name=='noodles':snap('menu')
  go('[data-dish="'+name+'"]')
  snap(name)
  assert tr()['ferry']['dish']==name
  if not finish:return
  for i in range(3):
   ctrl('eat');wait('()=>!__putianTransitProof().ferry.busy')
   assert tr()['ferry']['bites']==i+1
   if name=='noodles' and i==1:snap('after-two')
  ctrl('clear-table')
 try:
  if '--file' in sys.argv:
   p.goto(Path(sys.argv[sys.argv.index('--file')+1]).resolve().as_uri());phase(p,'province')
  else:load(p,qa=True)
  routes(p,phone);visit(p,'mazu',phone)
  go('#journeyButton');go('[data-jr-key=station]')
  wait("(__putianQA().interaction||'').includes('忠湄轮渡')")
  go('#interact');state('cabin');verify_ui()
  snap('entrance')
  ctrl('cafe-up')
  # Stop on the visible step, not at a later paint on the landing.
  wait("""()=>{
   const r=__putianTransitProof();
   if(r.player.h<2.16||r.player.h>3.53)return false;
   const btn=document.querySelector('#ptJourney22 [data-t="stop-walk"]');
   const b=btn.getBoundingClientRect();
   if(!btn.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))return false;
   btn.click();return true;
  }""")
  assert tr()['ferry']['area']=='steps' and not tr()['ferry']['walking']
  snap('stairs')
  ctrl('cafe-up')
  walk('cafe');snap('cafe');verify_ui()
  ctrl('cafe-sit')
  assert tr()['seatId']>=20
  snap('view')
  if phone:
   for w,h in [(320,568),(568,320),(667,375),(390,844)]:
    p.set_viewport_size({'width':w,'height':h});snap('size-'+str(w));verify_ui()
  course('noodles');course('cake');course('lychee',False)
  before=tr()['player']
  ctrl('window');snap('port-window');ctrl('window')
  for k in ['yaw','pitch']:assert before[k]==tr()['player'][k]
  ctrl('seat');assert not tr()['ferry']['dish']
  ctrl('stern');walk('stern');snap('deck');verify_ui()
  ctrl('cafe-down');walk('lower');snap('return')
  ctrl('cafe-up');walk('cafe');ctrl('cafe-sit');ctrl('action');state('travel')
  wait("!document.querySelector('#ptJourney22 [data-t=action]').disabled")
  ctrl('window');snap('sea-window');ctrl('window')
  course('cake',False)
  ctrl('seat');ctrl('stern');walk('stern');snap('sea-deck');verify_ui()
  ctrl('cafe-up');walk('cafe');ctrl('cafe-sit')
  ctrl('action');state('arrived')
  snap('arrived');ctrl('action');state('port-walk')
  assert not tr()['seated']
  snap('wenjia');ctrl('action');state('station');assert not tr()['ferry']
  check(p);print('OK',tag,flush=True)
 except Exception:
  p.screenshot(path=out/'issue.jpg');print(p.issues,flush=True)
  try:print(tr(),flush=True)
  except Exception:pass
  raise
 finally:b.close()
