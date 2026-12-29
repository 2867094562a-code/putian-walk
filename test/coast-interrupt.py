"""Interrupt a ferry excursion and disembark from two different levels."""
import os
os.environ['PT_COAST']='1'
from v31_common import *
phone='touch' in sys.argv
out=OUT/'ferry'/('touch' if phone else 'desktop')/'interrupt'
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=launch(pw)
 p=page(b,390 if phone else 1280,844 if phone else 800,phone,'economy' if phone else 'fine')
 p.set_default_timeout(38500)
 ev=p.evaluate
 go=lambda s:tap(p,s,phone)
 ctrl=lambda k:go('#ptJourney22 [data-t='+k+']')
 tr=lambda:ev('__putianTransitProof()')
 def wait(q):p.wait_for_function('()=>{const ride=window.__putianTransitProof?.();return '+q+'}')
 def phase_is(s):wait("ride?.phase==='"+s+"'")
 trace={}
 def mark(name):
  q=tr();trace[name]={k:q.get(k) for k in ('phase','player','seatId','ferry')}
  save(out/'states.json',trace)
  p.screenshot(path=out/(name+'.jpg'),quality=86)
  print(name,q['phase'],q['player']['h'],q.get('seatId'),flush=True)
 def aboard():
  wait("(__putianQA().interaction||'').includes('忠湄轮渡')")
  go('#interact');phase_is('cabin')
  assert not tr()['seated'] and not tr()['ferry']['dish']
 def sit():
  ctrl('cafe-up')
  wait("ride.ferry.area==='cafe'&&!ride.ferry.walking")
  ctrl('cafe-sit')
  wait("ride.seated&&ride.seatId>=20")
 try:
  load(p,qa=True);routes(p,phone);visit(p,'mazu',phone)
  go('#journeyButton');go('[data-jr-key=station]')
  aboard();sit();mark('seated')
  ctrl('menu')
  p.wait_for_selector('.tCafeMenu[open]')
  if phone:ctrl('menu-close')
  else:p.keyboard.press('Escape')
  p.wait_for_selector('.tCafeMenu[open]',state='hidden')
  phase_is('cabin')
  assert tr()['seatId']==trace['seated']['seatId']
  ctrl('menu');go('[data-dish="noodles"]');ctrl('eat')
  ctrl('leave')
  p.wait_for_selector('#ptJourney22[open]',state='hidden')
  phase(p,'walk')
  assert not ev("document.querySelector('#play')?.inert")
  print('return via origin ramp OK',flush=True)
  aboard()
  ctrl('cafe-up');wait('ride.player.h>1.72&&ride.player.h<3.96')
  ctrl('stop-walk');wait('!ride.ferry.walking')
  mark('halt')
  assert tr()['ferry']['area']=='steps'
  sit();mark('reboarded')
  ctrl('action');phase_is('travel')
  wait("!document.querySelector('#ptJourney22 [data-t=action]').disabled")
  ctrl('seat');ctrl('cafe-down')
  # Act in the same animation frame. A transport delay across the browser
  # protocol can otherwise consume the entire short flight of stairs.
  mid=p.wait_for_function("""()=>{
    const r=__putianTransitProof(),b=document.querySelector('#ptJourney22 [data-t=action]');
    if(r.player.h>=3.68||r.player.h<1.92||r.ferry.walking!=='down'||!b.offsetWidth||b.disabled)return false;
    const {x,y,width,height}=b.getBoundingClientRect();
    if(!b.contains(document.elementFromPoint(x+width/2,y+height/2)))return false;
    b.click();
    return {h:r.player.h,phase:__putianTransitProof().phase};
   }""").json_value()
  assert mid['phase']=='docking',mid
  trace['skip']=mid
  phase_is('arrived');mark('arrived-on-stairs')
  q=tr();assert not q['seated'] and not q['ferry']['walking']
  assert 1.39<q['player']['h']<4.18 and abs(q['player']['h']-mid['h'])<.001,(mid,q['player'])
  ctrl('action');phase_is('port-walk')
  mark('land')
  q=tr()
  assert abs(q['player']['h']-1.35)<.001 and q['player']['z']<=-13.70
  ctrl('action');phase_is('station')
  assert not tr()['ferry']
  check(p)
  print('PASS mobile' if phone else 'PASS desktop',flush=True)
 except Exception:
  p.screenshot(path=out/'issue.jpg')
  print(p.issues)
  try: print('last',str(tr())[:600],flush=True)
  except Exception: pass
  raise
 finally:b.close()
