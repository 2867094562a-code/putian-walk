"""Walkable shore, sand actions, seated view and links to the aerial relief."""
import os,math
os.environ['PT_COAST']='1'
from v31_common import *
phone='touch' in sys.argv
release='release' in sys.argv
out=OUT/('beach-release' if release else 'beach')/('touch' if phone else 'desktop')
out.mkdir(exist_ok=True,parents=True)
with sync_playwright() as pw:
 b=launch(pw)
 p=page(b,390 if phone else 1280,844 if phone else 800,phone,'economy' if phone else 'fine',reduce='motion' not in sys.argv)
 p.set_default_timeout(24000)
 track_gpu(p)
 ev=p.evaluate
 go=lambda q:tap(p,q,phone)
 wait=p.wait_for_function
 def jump(key):
  go('#journeyButton');go('[data-jr-key="'+key+'"]');wait("!document.querySelector('#journeyPanel').open")
  p.wait_for_timeout(480)
 def snap(name,ms=310):
  p.wait_for_timeout(ms)
  p.screenshot(path=out/(name+'.jpg'),quality=95)
  print(name,ev("()=>{let {pos,interaction,drawCalls,triangles,seat}=__putianQA();return {pos,interaction,seat,drawCalls,triangles,...window.__putianBeachProof?.()}}"),flush=True)
 def sand():
  wait("__putianQA().interaction==='莲池澳玩沙'")
  for i,label in enumerate(['铲一堆沙','扣出沙塔','围起城墙','插旗点贝','引浪冲沙']):
   assert label in p.locator('#interact').inner_text(),p.locator('#interact').inner_text()
   if phone:go('#interact')
   else:p.keyboard.press('e')
   snap('sand-'+str(i+1),850 if i!=4 else 1370)
   if not release:assert ev("__putianBeachProof().stage")==min(i+1,4)
  wait("document.querySelector('#interact').innerText.includes('铲一堆沙')")
  snap('tide')
 def raw(name,position,look,second=118):
  uri=ev("params=>__putianAnchorProof(params)",{'position':position,'look':look,'second':second})
  assert uri;write_picture(out/(name+'.jpg'),uri)
 try:
  load(p,qa=not release);routes(p,phone);visit(p,'mazu',phone)
  go('#journeyButton');snap('journal')
  go('[data-jr-key=island]');go('#islandTour nav [data-island=beach]');go('#islandTour [data-island=travel]')
  snap('first')
  sand()
  jump('lounge');snap('lounge')
  wait("(__putianQA().interaction||'').includes('看海')")
  go('#interact')
  wait("__putianQA().seat==='mazu-shore'&&!__putianQA().motion")
  snap('sea',570)
  go('#interact');wait("!__putianQA().seat")
  jump('promenade');snap('promenade')
  if not phone:
   p.keyboard.down('w');p.wait_for_timeout(2200);p.keyboard.up('w')
   snap('ramp')
  jump('temple');snap('temple');jump('station');snap('pier')
  check(p)
  if not release:
   for view,pos,look in [('overview',[35,39,119],[-12,3,41]),('reverse',[-4,4.4,89],[2,2,46]),('harbour',[42,6,33],[-12,1,59]),('pier-view',[61,21,61],[29,0,41]),('hill',[62,18,32],[55,0,12]),('landing',[45,1.35,35],[61,1,20]),('gate',[10.45,1.72,31],[10.45,1.2,69]),('gate2',[10.45,1.87,50],[10.45,.45,75]),('walk',[-5,1.86,55],[-44,1.32,54.9]),('bay',[10.45,1.44,61.4],[6,.65,87]),('rock',[-36,.68,75],[-59,2,90]),('night',[5.32,1.82,54.43],[-21,1.72,58]),('dusk',[6.4,1.13,68.15],[0,.83,76.9])]:
    raw(view,pos,look,456 if view=='night' else 347 if view=='dusk' else 118)
  check(p);print('OK',flush=True)
 except Exception:
  print(p.issues,flush=True);p.screenshot(path=out/'issue.jpg');raise
 finally:b.close()
