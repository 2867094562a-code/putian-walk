"""Check the same playable controls across orientations using only public UI."""
import os
os.environ['PT_COAST']='1'
from v31_common import *
phone='desktop' not in sys.argv
qa='--qa' in sys.argv
dims=([(320,568),(568,320),(844,390),(768,1024),(390,844)] if phone else
 [(1093,615),(1366,768),(1920,949),(1280,800)])
tag=('touch' if phone else 'desktop')
out=OUT/('route-qa' if qa else 'route-offline')/tag
out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as pw:
 b=launch(pw);p=page(b,*dims[-1],phone,'economy' if phone else 'fine')
 p.set_default_timeout(39000)
 ev=p.evaluate;wait=p.wait_for_function
 go=lambda q:tap(p,q,phone)
 ctrl=lambda key:go('#ptJourney22 [data-t='+key+']')
 states={};errors=[]
 def move(key):
  go('#journeyButton');go('[data-jr-key='+key+']')
  wait("!document.querySelector('#journeyPanel').open")
  p.wait_for_timeout(420)
 def audit(name,only=None):
  for w,h in only or dims:
   p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(285)
   key=f'{name}-{w}x{h}'
   q=ev("""()=>{
     const d=document.querySelector('.tCafeMenu[open], #islandTour[open]')||document.querySelector('#ptJourney22[open]')||document.querySelector('#play');
     const crop=d=>d.getBoundingClientRect();
     const data={box:[innerWidth,innerHeight],scope:d.className||d.id,buttons:[],bad:[]};
     for(const b of d.querySelectorAll('button')){
       if(!b.offsetWidth||!b.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})||getComputedStyle(b).pointerEvents==='none') continue;
       const rect=crop(b),x=rect.x+rect.width/2,y=rect.y+rect.height/2;
       const entry=[b.id||b.dataset.t||b.dataset.island||b.dataset.dish||b.innerText,...[rect.x,rect.y,rect.width,rect.height].map(Math.round)];
       data.buttons.push(entry);
       const hit=document.elementFromPoint(x,y);
       if(rect.left<-.5||rect.top<-.5||rect.right>innerWidth+.5||rect.bottom>innerHeight+.5)data.bad.push(['outside',entry]);
       if(!b.contains(hit)&&!b.disabled)data.bad.push(['covered',entry,hit?.id||hit?.className]);
     }
     const extras=d.id==='play'?'#note,#walkInfo,#stick,#p2p-open,#place':d.id==='ptJourney22'?'.tKicker,.tTitle,.tSubtitle,.tHint,.tStick':null;
     if(extras){
       const list=[...d.querySelectorAll('button')].filter(v=>v.offsetWidth&&!v.hidden&&v.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})).map(v=>[v.id||v.dataset.t,crop(v)]);
       data.text=[];
       for(const el of document.querySelectorAll(extras)){
         if(!el.offsetWidth||!el.offsetHeight||el.hidden||!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;
         const a=crop(el),id=el.id||el.className;
         data.text.push([id,a.x,a.y,a.width,a.height]);
         for(const [name,b] of list){
           const x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
           if(x>3&&y>3&&name!==id)data.bad.push(['overlap',id,name,Math.round(x),Math.round(y)]);
         }
         list.push([id,a]);
       }
     }
     const canvas=document.querySelector('#ptJourney22[open] canvas')||document.querySelector('#stage canvas'),box=crop(canvas);
     if(!canvas.width||!canvas.height||Math.abs(box.width-innerWidth)>2||Math.abs(box.height-innerHeight)>2)data.bad.push(['canvas',box.width,box.height]);
     const gl=canvas.getContext('webgl2');
     data.lost=gl?.isContextLost();data.error=gl?.getError();
     if(data.lost||data.error)data.bad.push(['webgl',data.error]);
     data.place=document.querySelector('#place strong').textContent;return data;
   }""")
   assert q['buttons'],key
   states[key]=q
   if q['bad']:errors.append([key,q['bad']])
   p.screenshot(path=out/(key+'.jpg'),quality=89)
   check(p)
  print(name,len(states),'issues',len(errors),flush=True)
  save(out/'checks.json',dict(states=states,errors=errors))
 try:
  load(p,qa=qa);routes(p,phone);visit(p,'mazu',phone)
  move('island');go('#islandTour nav [data-island=gold]');go('[data-island=seaward]')
  audit('coast')
  go('#islandTour nav [data-island=beach]');go('[data-island=travel]')
  wait("__putianQA().interaction==='莲池澳玩沙'")
  for label in ['铲一堆沙','扣出沙塔','围起城墙','插旗点贝']:
   wait("t=>document.querySelector('#interact').innerText.includes(t)",arg=label);go('#interact');p.wait_for_timeout(650)
  wait("document.querySelector('#interact').innerText.includes('引浪冲沙')")
  audit('castle')
  title=ev("document.querySelector('#place strong').innerText")
  go('#air');phase(p,'tour');p.wait_for_timeout(510);go('#air');phase(p,'walk')
  wait("t=>document.querySelector('#place strong').innerText===t",arg=title)
  assert '莲池澳' in title,title
  move('lounge');wait("(__putianQA().interaction||'').includes('看海')");go('#interact')
  wait("__putianQA().seat==='mazu-shore'&&!__putianQA().motion")
  audit('sea')
  go('#interact');wait('!__putianQA().seat')
  move('station')
  wait("(__putianQA().interaction||'').includes('忠湄轮渡')")
  go('#interact');ctrl('cafe-up')
  p.wait_for_selector('[data-t=cafe-sit]:visible')
  audit('diner')
  ctrl('cafe-sit');ctrl('menu')
  p.wait_for_selector('.tCafeMenu[open]')
  audit('menu')
  go('[data-dish=noodles]');ctrl('eat')
  audit('table')
  ctrl('window');audit('view',only=[dims[1],dims[-1]])
  ctrl('window');ctrl('seat');ctrl('stern')
  p.wait_for_selector('[data-t=stop-walk]',state='hidden')
  audit('stern')
  ctrl('leave');p.wait_for_selector('#ptJourney22[open]',state='hidden')
  phase(p,'walk');check(p)
  if '--scan' not in sys.argv:assert not errors,errors
  print('complete',len(states),flush=True)
 except Exception:
  p.screenshot(path=out/'issue.jpg')
  print(p.issues,errors[:2],flush=True);raise
 finally:b.close()
