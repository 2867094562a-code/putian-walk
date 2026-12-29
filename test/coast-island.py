"""Verify the shared-renderer island panorama on desktop and short touch screens."""
import os
os.environ['PT_COAST']='1'
from v31_common import *
phone='touch' in sys.argv
out=OUT/('island-release' if 'release' in sys.argv else 'island')/('touch' if phone else 'desktop')
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=launch(pw);p=page(b,390 if phone else 1280,844 if phone else 800,phone,'economy' if phone else 'fine')
 p.set_default_timeout(12000)
 track_gpu(p)
 go=lambda q:tap(p,q,phone)
 ev=p.evaluate
 def cmd(t):go('#islandTour [data-island='+t+']')
 def show():
  go('#journeyButton');go('[data-jr-key=island]')
  p.wait_for_selector('#islandTour[open]')
 def snap(name):
  p.wait_for_timeout(450)
  p.screenshot(path=out/(name+'.jpg'),quality=94)
 try:
  load(p,qa='release' not in sys.argv);routes(p,phone);visit(p,'mazu',phone)
  # Keep the same solar/shadow material variants throughout the sequence.
  go('#dayClock');go('[data-sun="127"]')
  p.wait_for_function('__putianQA().lighting.fixed&&__putianQA().lighting.seconds===127')
  def frames(n=6):
   ev("""n=>new Promise(done=>{
      function onFrame(){if(--n>0)requestAnimationFrame(onFrame);else done()}
      requestAnimationFrame(onFrame)
    })""",n)
  frames(10);show()
  print('open',flush=True)
  results={}
  for w,h in ([(320,568),(568,320),(667,375),(390,844)] if phone else [(1024,768),(768,1024),(1280,800)]):
   p.set_viewport_size({'width':w,'height':h})
   snap('pano-'+str(w))
   data=ev("""()=>{const c=document.querySelector('.ivCard'),m=document.querySelector('#islandTour');
    let bad=[...m.querySelectorAll('button')].filter(b=>b.offsetWidth).flatMap(b=>{
     const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
     return r.top<0||r.left<0||r.right>innerWidth+.1||r.bottom>innerHeight+.1||!b.contains(document.elementFromPoint(x,y))?[b.textContent]:[]
    });
    return {bad,visible:[...m.querySelectorAll('.ivPin')].filter(b=>b.offsetWidth).length,extra:c.scrollHeight-c.clientHeight}}""")
   results[w]=data;print(w,data,flush=True)
  cmd('credits');snap('sources');cmd('dismiss')
  for spot in ['pier','temple','beach','gold','south']:
   go('#islandTour nav [data-island='+spot+']')
   assert p.locator('#islandTour [data-island=travel]').is_visible()==(spot not in ['gold','south'])
   snap(spot)
   if spot in ['gold','south']:
    cmd('seaward');snap(spot+'-sea')
    assert p.locator('#islandTour [data-island=seaward]').get_attribute('aria-pressed')=='true'
    cmd('seaward')
    assert p.locator('#islandTour [data-island=seaward]').get_attribute('aria-pressed')=='false'
  cmd('reset')
  x,y=(178,332) if phone else (400,420)
  before=ev("document.querySelector('.ivCompass').style.transform")
  p.mouse.move(x,y);p.mouse.down();p.mouse.move(x+143,y-74,steps=12);p.mouse.up();cmd('plus');snap('orbit')
  after=ev("document.querySelector('.ivCompass').style.transform")
  assert before!=after,(before,after)
  cmd('back')
  frames(8)
  readings=[ev('retained()')]
  print('closed',readings[0],flush=True)
  for _ in range(5):
   show();frames(4);cmd('back');frames(7)
   q=ev('retained()');readings.append(q)
   print('closed',q,flush=True)
  save(out/'resources.json',readings)
  assert all(v==readings[0] for v in readings[1:]),readings
  show();go('#islandTour nav [data-island=pier]');cmd('travel')
  p.wait_for_function("(__putianQA().interaction||'').includes('忠湄轮渡')")
  snap('port')
  check(p)
  save(out/'layout.json',results)
  assert all(not r['bad'] and r['visible']==5 for r in results.values()),results
 finally:
  print('errors',p.issues)
  b.close()
