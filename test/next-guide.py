"""Offline, real WebGL. Open every field note, gallery, stamp, door and departure."""
import os
os.environ['PT_NEXT']='1'
from v31_common import *
phone='touch' in sys.argv
tag='touch' if phone else 'desktop'
out=OUT/'guide'/tag
out.mkdir(parents=True,exist_ok=True)
visits=[]
with sync_playwright() as pw:
 b=launch(pw)
 p=page(b,390 if phone else 1280,844 if phone else 800,phone,'economy' if phone else 'fine')
 p.set_default_timeout(35000)
 p.add_init_script("""window.steps=[];addEventListener('DOMContentLoaded',()=>{
  const bar=document.querySelector('#loading progress');
  new MutationObserver(()=>steps.push(bar.value)).observe(bar,{attributes:true,attributeFilter:['value']});
 });""")
 tapper=lambda s:tap(p,s,phone)
 key=lambda v:tapper(f'[data-jr-key="{v}"]')
 ev=p.evaluate
 wait=p.wait_for_function
 def picture(name):
  p.wait_for_timeout(100)
  p.screenshot(path=out/(name+'.jpg'),quality=94)
 def fit():
  size=ev("""()=>{const e=document.querySelector('#journeyPanel');return [e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight]}""")
  assert size[1]<=size[0]+1,size
 def start():
  tapper('#journeyButton');p.locator('#journeyPanel[open]').wait_for();fit()
 def end():
  tapper('.jr-close');p.locator('#journeyPanel[open]').wait_for(state='hidden')
 try:
  load(p)
  routes(p,phone)
  for idx,sid in enumerate(SCENES):
   visit(p,sid,phone)
   assert ev('steps.splice(0)').copy()==[1,2,3]
   assert ev('document.querySelector("#stage canvas").getContext("webgl2").getError()')==0
   start()
   if not idx:
    picture('journey')
    tapper('.jr-entry:first-of-type [data-jr-key$="-save"]')
    key('saved');assert ev('document.querySelectorAll(".jr-entry").length')==1
    key('here');tapper('.jr-entry:first-of-type [data-jr-key$="-save"]')
   if sid=='xinghua':
    for shop in ['rice','riddle','books']:
     dest='xinghua-'+shop
     key(dest+'-pin')
     wait("id=>__putianJourneyQA().pinned===id && !document.querySelector('#journeyHint').hidden",arg=dest)
     assert p.locator('#journeyHint').inner_text().strip()
     start();key(dest+'-pin');start()
   key('album')
   wait('document.querySelector(".jr-gallery img").naturalWidth>0')
   fit()
   n={'xinghua':3,'guanghua':2}.get(sid,1)
   photos=[]
   for step in range(n):
    wait('document.querySelector(".jr-gallery img").naturalWidth>0')
    photos.append(p.locator('.jr-caption').inner_text())
    assert p.locator('.jr-photo-credit a').count()==2
    if n>1:tapper('.jr-gallery-nav button:last-child')
   assert len(set(photos))==n,photos
   if sid in ['xinghua','jiulihu']:picture(sid+'-photos')
   answers=[2,2,2,1,2,1]
   tapper('.jr-story .jr-question button:nth-child('+str(answers[idx])+')')
   assert p.locator('.jr-story .jr-question').get_attribute('data-solved')=='true'
   details=p.locator('.jr-more')
   assert details.count()==[1,5,0,1,1,1][idx]
   for j in range(details.count()):
    block=details.nth(j)
    block.locator('summary').click()
    assert block.locator('a[href^="https://"]').count()
    if sid=='jiulihu':
     tea=block.locator('.jr-tea')
     for word in ['萎凋','摇青','杀青','揉捻','烘焙']:
      tea.get_by_role('button',name=word,exact=True).click()
     assert tea.locator('button:disabled').count()==5
     tea.scroll_into_view_if_needed();picture('tea')
     tea.get_by_role('button',name='再试一次').click()
     assert tea.locator('button:disabled').count()==0
    fit();block.locator('summary').click()
   key('card');fit()
   if idx==0 or sid=='xinghua':
    p.fill('.jr-post-label input','山海常青，沿途有你。')
   key('stamp')
   assert p.locator('.jr-stamp[data-stamped=true]').count()==idx+1
   assert ev("""()=>{let c=document.querySelector('.jr-postcard');return c.width>400 && c.height>600 && !c.hidden && c.getContext('2d').getImageData(60,60,1,1).data[3]>0}""")
   picture(sid+'-card')
   with p.expect_download() as item:key('download')
   card=out/(sid+'.png');item.value.save_as(card)
   assert card.stat().st_size>50000 and card.read_bytes()[:8]==b'\x89PNG\r\n\x1a\n'
   key('here')
   if not idx:
    for name in ['天后宫','太子殿','朝天阁','升天楼']:
     tapper('.jr-west:first-of-type summary')
     key('west-'+name)
     wait('!document.querySelector("#journeyPanel").open')
     picture(name+'-outside')
     p.keyboard.down('w')
     try:wait("id=>__putianQA().fieldRoom===id",arg='west-'+name,timeout=3000)
     finally:p.keyboard.up('w')
     p.wait_for_timeout(250)
     picture(name+'-inside')
     p.keyboard.down('s')
     try:wait("id=>__putianQA().fieldRoom!==id",arg='west-'+name,timeout=3000)
     finally:p.keyboard.up('s')
     start()
   if sid!='shaolin':
    key('station')
    wait('!document.querySelector("#journeyPanel").open')
    wait("()=>/轮渡|上车处/.test(__putianQA().interaction||'')",timeout=4000)
    picture(sid+'-station')
   else:
    assert p.locator('[data-jr-key=station]').count()==0
    key('card');picture('all-stamps');end()
   visits.append({'scene':sid,'photos':photos,'png':card.stat().st_size,'pos':ev('__putianQA().pos'),'interaction':ev('__putianQA().interaction')})
   print(sid,visits[-1],flush=True)
   back(p,phone);check(p)
  p.reload();phase(p,'province');routes(p,phone);visit(p,'mazu',phone);start();key('card')
  assert p.input_value('.jr-post-label input')=='山海常青，沿途有你。'
  assert p.locator('.jr-stamp[data-stamped=true]').count()==6
  key('remove-stamp')
  p.fill('.jr-post-label input','取消本次删除')
  assert p.locator('[data-jr-key=remove-stamp]').inner_text()=='删除记录'
  key('remove-stamp');key('stamp')
  assert p.locator('[data-jr-key=remove-stamp]').inner_text()=='删除记录'
  key('remove-stamp');key('remove-stamp')
  assert p.locator('.jr-stamp[data-stamped=true]').count()==5
  end();check(p);save(out/'results.json',visits)
  print('PASS notes, photos, card, four doors, boarding, persistence',tag,flush=True)
 except Exception:
  print('issues',p.issues,p.remote,flush=True)
  print(ev("()=>[document.body.dataset.phase,window.__putianQA?.().pos,window.__putianQA?.().interaction,window.steps]"))
  picture('fail');raise
 finally:b.close()
