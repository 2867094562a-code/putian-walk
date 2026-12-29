"""Offline smoke test for the comparison, including file paths in the extracted package."""
import os
os.environ['PT_COAST']='1'
from v31_common import *
import argparse
parser=argparse.ArgumentParser()
parser.add_argument('tag')
parser.add_argument('--file',type=Path,default=OUT/'全屏幕与机位.html')
parser.add_argument('--all',action='store_true')
parser.add_argument('--game',action='store_true')
args=parser.parse_args()
dest=OUT/'reviews'/args.tag
dest.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 browser=launch(pw)
 for w,h,touch in [(1440,900,False),(390,844,True),(320,568,True),(568,320,True)]:
  p=page(browser,w,h,touch,'economy' if touch else 'fine')
  p.set_default_timeout(12000)
  ev=p.evaluate;clk=lambda s:tap(p,s,touch)
  def settle():
   p.wait_for_function('()=>!!document.querySelector("h1")')
   ev('Promise.all([...document.images].map(i=>i.decode()))')
   issue=ev("""()=>{
    const over=Array.from(document.querySelectorAll('header,header .outer,nav,main,main section:not(.live),main .strip,.side,footer,.choices,dialog[open],#viewer:not(.detail),.read')).filter(i=>i.offsetWidth&&(i.scrollWidth-i.clientWidth>2)).map(i=>[i.nodeName,i.className,i.clientWidth,i.scrollWidth]);
    if(document.documentElement.scrollWidth>innerWidth+1)over.push('body');
    if(zoom.open && (zoom.scrollWidth>innerWidth||zoom.scrollHeight>innerHeight+2))over.push('dialog');
    return over
   }""")
   assert not issue,(args.tag,w,ev('state.page'),issue)
   assert not p.issues and not p.remote,(p.issues,p.remote)
  def cmd(key):clk('[data-go="'+key+'"]')
  def switch(key):clk('[data-page="'+key+'"]');settle()
  def snap(name):
   settle()
   if touch:p.wait_for_timeout(180)
   p.screenshot(path=dest/(str(w)+'-'+name+'.jpg'),quality=94)
  def close():clk('#hide');p.wait_for_selector('#zoom',state='hidden');settle()
  def dialog():
   p.wait_for_selector('#zoom[open]');settle()
   assert ev('viewer.querySelector("img").clientWidth>0')
  try:
   start=time.perf_counter();p.goto(args.file.resolve().as_uri(),timeout=85000);snap('map')
   print(w,h,'loaded',round(time.perf_counter()-start,2),'s',flush=True)
   assert ev('data.count===64&&data.screens.length===18&&data.map.cover!==undefined')
   assert ev('data.stats.day===108 && data.stats.night===108 && data.stats.air===108')
   assert ev('data.scenes.flatMap(s=>s.photos).length===9')
   assert ev('data.airCount===78&&data.waterCount===9&&data.scenes.flatMap(s=>s.views).length===151')
   assert ev('data.screens.every(s=>Object.values(s.views).every(p=>[p.day,p.night,p.air].every(Number.isInteger)))')
   assert ev("getComputedStyle(document.querySelector('.split img.past')).clipPath.includes('50%')")
   field=p.locator('#main .split input')
   field.focus();field.press('Home')
   assert ev("state.split===0&&getComputedStyle(document.querySelector('.past')).clipPath.includes('100%')")
   field.press('End')
   assert ev("state.split===100&&getComputedStyle(document.querySelector('.past')).clipPath.includes('0%')")
   cmd('outline');snap('outline')
   assert ev("document.querySelector('.shapes').checkVisibility()&&state.split===0")
   cmd('expand');dialog();snap('enlarged');close()
   cmd('outline');cmd('line-50')
   switch('compare')
   for i in range(6):
    cmd('site-'+str(i));settle()
    if ev('current().air'):cmd('viewGroup');settle()
    if i in [1,4]:snap('scene-'+str(i))
    cmd('viewGroup');settle()
    assert ev('current().air&&!current().water')
    cmd('viewNext');settle()
    assert ev('current().label.endsWith("9%")')
    cmd('viewBack');settle()
    assert ev('current().label.endsWith("4%")')
    if i==4:
     cmd('water');settle()
     assert ev("current().water&&current().label.endsWith('55%')&&document.querySelector('.old').textContent==='低水位'")
     cmd('expand');dialog();snap('water');close()
    cmd('viewGroup');settle()
    assert ev('state.view===0')
    if w==1440 and args.all:
     for n in range(p.locator('#choose-view option').count()):
      p.select_option('#choose-view',str(n));settle()
      assert ev('state.view')==n
      assert ev("""()=>{
       const rect=document.querySelector('.split').getBoundingClientRect(),target=current().air?20/9:8/5;
       return Math.abs(rect.width/rect.height-target)<.015 &&
       Array.from(document.querySelectorAll('.split img')).every(img=>Math.abs(img.naturalWidth/img.naturalHeight-target)<.015)
      }""")
    if i in (1,2):
     for n in range(p.locator('#choose-photo option').count()):
      p.select_option('#choose-photo',str(n));settle()
      assert ev('state.reference')==n
      assert ev("document.querySelector('.photo img').alt===data.scenes[state.index].photos[state.reference].title")
     clk('.side .media');dialog();close()
    if i==1:
     cmd('expand');dialog();p.locator('dialog .split input').press('ArrowLeft')
     assert ev('state.split===49')
     p.keyboard.press('Escape');p.wait_for_selector('#zoom',state='hidden');cmd('line-50')
    if i==5:
     clk('.side .media');dialog();close()
   cmd('screen');snap('screen')
   assert ev('state.page==="screens"&&state.index===5')
   for key in ['night','air','day']:
    cmd('time-'+key);settle()
   if w==1440 and args.all:
    for i in range(6):
     cmd('site-'+str(i))
     for a in range(18):
      p.select_option('#left',str(a));settle()
      for key in ['night','air','day']:
       cmd('time-'+key);settle()
       assert ev('state.time')==key
       assert ev("[...document.querySelectorAll('.screen img')].every((img,i)=>Number(img.dataset.file)===data.screens[i?state.right:state.left].views[data.scenes[state.index].id][state.time])")
   p.select_option('#left','4');settle()
   assert not p.locator('.choices button:disabled').count()
   cmd('resetScreens');clk('.screen:nth-child(2) button');dialog();snap('zoom-portrait')
   clk('#natural');settle()
   assert ev("""()=>{
    const rect=viewer.getBoundingClientRect(), img=viewer.querySelector('img');
    return viewer.classList.contains('detail')&&viewer.scrollHeight>viewer.clientHeight&&
     img.naturalWidth===img.clientWidth&&img.naturalHeight===img.clientHeight&&
     rect.left>=0&&rect.top>=0&&rect.right<=innerWidth&&rect.bottom<=innerHeight&&
     getComputedStyle(viewer).overflow==='auto';
   }""")
   ev("viewer.scrollTo(viewer.scrollWidth/2,viewer.scrollHeight/2)")
   assert ev('viewer.scrollTop>0&&(viewer.scrollWidth<=viewer.clientWidth||viewer.scrollLeft>0)')
   clk('#natural');settle()
   assert ev("!viewer.classList.contains('detail')&&viewer.scrollTop===0")
   close()
   switch('coast');snap('island')
   for i in range(5):
    cmd('section-'+str(i));settle()
    if w==1440 and args.all:
     for n in range(p.locator('.gallery button').count()):
      cmd('pic-'+str(n));settle()
    cmd('next');cmd('prev');settle()
   clk('.live button.media');dialog();close()
   if w==1440 and args.game:
    with p.expect_popup(timeout=30000) as popup:clk('.start')
    game=popup.value
    game.wait_for_function("window.__putianQA?.().mode==='province'",timeout=48000)
    assert game.locator('[name=build-version]').get_attribute('content')=='31.2-preview'
    assert game.evaluate('!window.__putianAnchorProof')
    routes(game);visit(game,'mazu')
    game.click('#journeyButton');game.click('[data-jr-key=island]')
    game.wait_for_selector('#islandTour[open]')
    game.screenshot(path=dest/'popup.jpg',quality=94)
    game.close()
   check(p);print(w,'passed',flush=True)
  except Exception:
   print('issues',p.issues[:3],p.remote[:2],flush=True)
   p.screenshot(path=dest/(str(w)+'-failure.jpg'))
   raise
  finally:p.close()
 browser.close()
