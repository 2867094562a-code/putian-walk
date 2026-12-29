"""Offline acceptance checks for both the standalone and extracted photo notes."""
import os,argparse,re,hashlib
os.environ['PT_FIELD']='1'
from v31_common import *
name='V31.3_实景与航拍核对.html'
arg=argparse.ArgumentParser()
arg.add_argument('tag')
arg.add_argument('--root',type=Path)
arg.add_argument('--draft',action='store_true')
arg.add_argument('--phone',action='store_true')
arg.add_argument('--all',action='store_true')
arg.add_argument('--size',type=int,nargs=2)
a=arg.parse_args()
phone=a.phone
file=OUT/'draft.html' if a.draft else ((a.root or ROOT)/name).resolve()
game=(a.root or ROOT/'dist/field')/'index.html'
w,h=a.size or ((390,844) if phone else (1366,768))
directory=OUT/'review'/a.tag;directory.mkdir(parents=True,exist_ok=True)
def qa():
 return p.evaluate("""async()=>{
  const errors=[],doc=document.documentElement,visible=enlarge.open?enlarge:folio;
  if(doc.scrollWidth>innerWidth+1)errors.push('page overflow '+doc.scrollWidth+' '+innerWidth);
  for(const b of visible.querySelectorAll('button,a')){
   if(!b.offsetWidth||b.closest('.thumbs,.taskList'))continue;
   const r=b.getBoundingClientRect();
   if(r.x<-.5||r.right>innerWidth+.5)errors.push('outside '+b.outerHTML.slice(0,69));
   if(b.scrollWidth>b.clientWidth+2)errors.push('text '+b.textContent.slice(0,28));
  }
  for(const i of visible.querySelectorAll('img')){
   if(!i.offsetWidth)continue;
   if(i.loading==='lazy')i.loading='eager';
   try{await i.decode()}catch{errors.push('image '+i.alt)}
   if(!i.naturalWidth)errors.push('missing '+i.alt);
  }
  return errors
 }""")
def capture(label,top=True):
 if top:p.evaluate('scrollTo(0,0)')
 p.wait_for_timeout(114)
 issues=qa()
 p.screenshot(path=directory/(label+'.jpg'),quality=94)
 if issues:problems.append([label,issues])
 check(p)
def push(sel):
 loc=p.locator(sel).first
 if phone:loc.tap()
 else:loc.click()
def go(key,value):
 sel=f'[data-{key}="{value}"]'
 push(sel)
def lens(key,value):push(f'#enlarge [data-{key}="{value}"]')
with sync_playwright() as pw:
 b=launch(pw);p=page(b,w,h,phone)
 p.set_default_timeout(7500)
 problems=[]
 try:
  p.goto(file.as_uri(),wait_until='load',timeout=42000)
  check(p)
  capture('cover');assert p.locator('#plates .pane img').count()==2
  for figure in range(2):
   go('figure',str(figure))
   for base in ['early','views']:
    go('base',base)
    assert p.evaluate('S.base')==base
    keys=range(p.evaluate('list().length')) if a.all else [0]
    for key in keys:
     go('index',str(key))
     assert p.evaluate("document.querySelector('#plates .prev img').dataset.shot===String(D.figures[S.figure][S.base][S.index].before)")
     assert p.evaluate("document.querySelector('#plates .pane:not(.prev) img').dataset.shot===String(D.figures[S.figure][S.base][S.index].after)")
     issues=qa()
     if issues:problems.append([f'portrait-{figure}-{base}-{key}',issues])
  go('figure','0')
  go('mode','compare')
  bar=p.locator('#plates input')
  bar.focus();p.keyboard.press('ArrowLeft')
  assert int(bar.input_value())==47
  r=bar.bounding_box()
  pos=(r['x']+.694*r['width'],r['y']+.48*r['height'])
  if phone:p.touchscreen.tap(*pos)
  else:p.mouse.click(*pos)
  assert 63<=int(bar.input_value())<=75
  capture('split')
  go('open','compare');p.wait_for_selector('dialog[open]');capture('expanded',False)
  lens('change','1');p.keyboard.press('ArrowLeft');lens('mode','solo');capture('solo-large',False)
  push('#enlarge .close');go('mode','twin')
  go('figure','1');capture('hall')
  go('index','1');capture('profile')
  go('hero','2');go('open','portraitPhone');capture('device',False);p.keyboard.press('Escape')
  go('nav','scenes');capture('sites')
  for i,site in enumerate(SCENES):
   go('site',str(i))
   for k in ['views','air','photos']+(['water'] if site=='mulan' else []):
    go('group',k)
    n=p.evaluate('list().length')
    if a.all:
     for j in range(n):
      if n>1:go('index',str(j))
      assert p.evaluate('S.index')==j
      issues=qa()
      if issues:problems.append([f'{site}-{k}-{j}',issues])
    if i==0 or i==4:capture(site+'-'+k)
   print('gallery',site,flush=True)
  go('nav','days');capture('days')
  for i in range(7):
   go('day',str(i))
   if a.all:
    for step in p.evaluate('D.days[S.day].levels.map(l=>l.number)'):
     go('task',str(step))
     assert p.evaluate('S.task')==step
     issues=qa()
     if issues:problems.append([step,issues])
  go('task','45');go('device','phone');capture('return')
  go('step','1');assert p.evaluate('S.task')==1
  go('go','finish');capture('finish',False)
  go('open','receipt');capture('receipt',False);push('#enlarge .close')
  assert p.evaluate("new URL(document.querySelector('header .jump').href).href")==game.resolve().as_uri()
  if a.all:
   # The raw files are independent of the selected responsive layout.
   # Decode them in small batches, including non-featured device images.
   missing=p.evaluate("""async()=>{const bad=[];
     for(let i=0;i<D.imageCount;i+=5){
      await Promise.all(Array.from({length:Math.min(D.imageCount-i,5)},async(_,j)=>{
       const img=new Image();
       try{img.src=src(i+j);await img.decode();if(!img.naturalWidth)bad.push(i+j)}
       catch{bad.push(i+j)}
      }));
     }
     return bad;
   }""")
   assert not missing,missing
   with p.expect_popup() as other:push('header .jump')
   child=other.value
   try:
    child.wait_for_load_state('load',timeout=45000)
    child.wait_for_function("window.__putianQA?.().mode==='province'",timeout=45000)
    assert child.url==game.resolve().as_uri()
    assert child.locator('#sevenEnter').is_visible() and child.locator('#enter').is_visible()
    routes(child,phone)
    assert child.locator('.route[data-scene]').count()==6
   finally:child.close()
  go('nav','portrait');go('index',str(p.evaluate("list().length-1")));capture('whole')
  count=p.evaluate("D.imageCount")
  check(p);save(directory/'result.json',{'file':hashlib.sha256(file.read_bytes()).hexdigest(),'size':[w,h],'issues':problems,'pictures':count})
  assert not problems,problems[:3]
  print('PASS',a.tag,count,w,h,flush=True)
 except Exception:
  print(p.issues[:2],p.remote[:1],problems[:2],flush=True)
  p.screenshot(path=directory/'interrupted.jpg',quality=92);raise
 finally:b.close()
