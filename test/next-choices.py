"""Offline browser integration checks for the V31.1 viewer and ride controls."""
import os,math
os.environ['PT_NEXT']='1'
from v31_common import *
phone='touch' in sys.argv
tag='touch' if phone else 'desktop'
out=OUT/'choices'/tag
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=launch(pw)
 p=page(b,390 if phone else 1280,844 if phone else 800,phone,'economy' if phone else 'fine')
 p.set_default_timeout(20000)
 ev=p.evaluate
 wait=p.wait_for_function
 go=lambda s:tap(p,s,phone)
 ctrl=lambda key:go('#ptJourney22 [data-t='+key+']')
 transit=lambda:ev('__putianTransitProof()')
 def snap(name):
  p.wait_for_timeout(120)
  p.screenshot(path=out/(name+'.jpg'),quality=94)
 def state(name):wait('name=>__putianTransitProof().phase===name',arg=name,timeout=40000)
 def check_view(line):
  state('cabin')
  pos=transit()
  assert pos['seated'] and str(pos['step']['line'])==line,(pos['phase'],pos['seated'],pos['step']['line'])
  assert p.locator('[data-t=window]').is_visible()
  yaw=pos['player']['yaw']
  ctrl('window')
  view=transit()['player']
  assert -math.sin(view['yaw'])*view['x']>0 and abs(abs(view['yaw'])-math.pi/2)<1.15,view
  assert p.locator('[data-t=window]').inner_text()=='回原视角'
  snap('window-'+line)
  ctrl('window')
  assert abs(transit()['player']['yaw']-yaw)<.001
  assert p.locator('[data-t=radio]').inner_text().endswith('字幕')
  ctrl('radio')
  assert p.locator('.tBroadcast').is_hidden() and '关闭' in p.locator('[data-t=radio]').inner_text()
  ctrl('radio')
  assert p.locator('.tBroadcast').is_visible() and '已静音' in p.locator('.tBroadcast').inner_text()
  assert p.locator('[data-t=radio]').inner_text().endswith('字幕')
  if phone:
   for w,h in [(320,568),(844,390),(390,844)]:
    p.set_viewport_size({'width':w,'height':h})
    snap('size-'+line+'-'+str(w))
    clash=ev("""()=>{const r=c=>document.querySelector('#ptJourney22 '+c).getBoundingClientRect();
      const a=r('.tHead'),b=r('.tViews'),c=r('.tBroadcast'),d=r('.tTools'),e=r('.tTopActions');
      return {controls:a.right>Math.min(b.left,e.left)+1,low:c.bottom>d.top+1,high:c.top<Math.max(a.bottom,b.bottom)-1,
        outside:Math.min(d.left,a.left)<0||Math.max(e.right,d.right,b.right)>innerWidth+1}}""")
    assert not any(clash.values()),(line,w,clash)
  ctrl('action');state('travel')
  wait("!document.querySelector('#ptJourney22 [data-t=action]').disabled")
  assert '下一站' in p.locator('.tBroadcast').inner_text()
  if line=='忠湄轮渡':
   wait("__putianTransitProof().progress>=.38",timeout=34000)
   assert '换乘 361 路' in p.locator('.tBroadcast').inner_text()
   snap('midpoint')
  ctrl('action');state('arrived')
  assert '到了' in p.locator('.tBroadcast').inner_text()
  ctrl('action')
  print('PASS solo seat, window, captions and arrival',line,flush=True)
 try:
  load(p,qa=True);routes(p,phone);visit(p,'mazu',phone)
  selectors=['#quickWalk','#hideCaption','#quickSeat']
  go('#tips')
  for q in selectors:
   assert not p.is_checked(q)
   go(q);assert p.is_checked(q)
  snap('preferences')
  go('#guide .close')
  wait('document.querySelector("#refCaption").dataset.visible==="false"')
  go('#sound')
  chosen='#soundPanel [data-scene-track]'
  assert p.locator(chosen+' option').count()==7
  p.select_option(chosen,'guanghua')
  wait('__putianQA().sceneMusic.pinned==="guanghua"')
  snap('music')
  go('#soundPanel [data-exit]')
  p.reload();phase(p,'province');routes(p,phone);visit(p,'mazu',phone)
  assert all(p.is_checked(q) for q in selectors)
  assert ev('__putianQA().sceneMusic.pinned')=='guanghua'
  go('#sound')
  mute='#soundPanel [data-sound-mute]'
  assert p.input_value(chosen)=='guanghua'
  p.select_option(chosen,'')
  assert not ev('__putianQA().sceneMusic.pinned')
  if p.locator(mute).get_attribute('aria-pressed')!='true':go(mute)
  assert p.locator(mute).get_attribute('aria-pressed')=='true'
  go('#soundPanel [data-exit]')
  go('#journeyButton');go('.jr-west:last-of-type summary');go('[data-jr-key=place-read]')
  assert '已静音' in p.locator('.jr-west:last-of-type .jr-voice-hint').inner_text()
  go('[data-jr-key=station]')
  wait("(__putianQA().interaction||'').includes('忠湄轮渡')")
  go('#interact')
  check_view('忠湄轮渡')
  state('port-walk');ctrl('action');state('station');ctrl('action');check_view('361')
  wait("!__putianTransitProof().active&&__putianQA().mode==='walk'&&__putianQA().sceneId==='xinghua'",timeout=40000)
  assert p.locator('.tBroadcast').is_hidden()
  check(p)
  print('PASS settings, muted narration and ferry-to-bus transfer',flush=True)
  for name,steps in [('整理米粉干',['成形','晾晒','收束']),('猜荔枝灯谜',['剥壳','尝果肉','留果核']),('翻阅实景图册',[])]:
   assert ev("""name=>{const q=__putianQA().actions.find(a=>a.title===name);return __putianBgmWalkPose([q.position[0],q.position[2]])}""",name)
   wait('name=>__putianQA().interaction===name',arg=name,timeout=3200)
   p.wait_for_timeout(460)
   if phone:go('#interact')
   else:p.keyboard.press('e')
   p.locator('#journeyPanel[open]').wait_for(timeout=3500)
   if steps:
    text=lambda s:p.locator('.jr-snack').get_by_role('button',name=s,exact=True).click()
    text(steps[1]);assert '下一步' in p.locator('.jr-snack>p').inner_text()
    for s in steps:text(s)
    assert ' → '.join(steps) in p.locator('.jr-snack>p').inner_text()
    if '荔枝' in name:
     text('龙眼');text('荔枝')
     assert p.locator('.jr-snack .jr-question').get_attribute('data-solved')=='true'
   else:wait('document.querySelector(".jr-gallery img")?.naturalWidth>0')
   snap(name)
   go('.jr-close');p.wait_for_timeout(170)
   print('PASS',name,flush=True)
  back(p,phone);visit(p,'guanghua',phone)
  result=ev("""async()=>{for(let i=0;i<=122;i++){
      const a=2*Math.PI*i/120;
      if(!__putianBgmWalkPose([10.4+7.5*Math.sin(a),7.5*Math.cos(a)]))throw Error('unreachable '+i);
      await new Promise(requestAnimationFrame)
     }return __putianJourneyQA().circuit}""")
  assert result['laps']==1 and result['progress']<5,result
  go('#journeyButton')
  assert '1 圈' in p.locator('.jr-circuit').inner_text()
  snap('circuit')
  go('.jr-close');back(p,phone);check(p)
  print('PASS tower circuit',tag,flush=True)
 except Exception:
  print('issues',p.issues,p.remote,flush=True)
  print(ev("""()=>{let q=__putianQA(),t=__putianTransitProof();return [q.mode,q.sceneId,q.pos,q.interaction,t?.phase,t?.seated,document.querySelector('dialog[open]')?.id]}"""),flush=True)
  snap('failed');raise
 finally:b.close()
