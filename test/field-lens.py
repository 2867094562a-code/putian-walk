"""Exercise both real entry points, retake fixed views, and restore the walk."""
import argparse,os,hashlib
os.environ['PT_FIELD']='1'
from v31_common import *
parser=argparse.ArgumentParser()
parser.add_argument('tag')
parser.add_argument('--qa',action='store_true')
parser.add_argument('--phone',action='store_true')
parser.add_argument('--size',type=int,nargs=2)
parser.add_argument('--root',type=Path)
parser.add_argument('--limits',action='store_true')
opts=parser.parse_args()
w,h=opts.size or ((390,844) if opts.phone else (1366,768))
out=OUT/'lens'/opts.tag;out.mkdir(exist_ok=True,parents=True)
file=(opts.root or ROOT/('quality/field-proof' if opts.qa else 'dist/field'))/'index.html'
stats={'size':[w,h],'file':hashlib.sha256(file.read_bytes()).hexdigest(),'captures':{}}
with sync_playwright() as pw:
 b=launch(pw);p=page(b,w,h,opts.phone,'economy' if opts.phone else 'fine');track_gpu(p)
 p.add_init_script("""window.__draws=0;
 for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
  const proto=WebGL2RenderingContext.prototype,method=proto[k];
  proto[k]=function(...a){window.__draws++;return method.apply(this,a)}
 }""")
 p.set_default_timeout(16500)
 def go(selector):
  tap(p,selector,opts.phone)
  if '[data-focus' in selector or '[data-figure' in selector:
   p.wait_for_selector(selector+'[aria-pressed=true]',timeout=3000)
 def snap(k,in_lens=True):
  p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
  p.screenshot(path=out/(k+'.jpg'),quality=94)
  check(p)
  if in_lens:
   result=p.evaluate("""()=>{
    const bad=[];
    for(const b of document.querySelectorAll('#mazuView button')){
     const r=b.getBoundingClientRect();
     if(!r.width||r.left<0||r.top<0||r.right>innerWidth+.01||r.bottom>innerHeight+.01||
      !b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))bad.push(b.innerText);
    }
    return {bad,calls:__putianQA().drawCalls,tri:__putianQA().triangles,sec:__putianQA().lighting.seconds};
   }""")
   assert not result['bad'],result
   stats['captures'][k]=result
 def pose():
  return p.evaluate("""()=>{const {pos,yaw,pitch,seat,lighting,sceneId}=__putianQA();
    return {pos,yaw,pitch,seat,hour:lighting.seconds,sceneId}}""")
 def returned():
  p.wait_for_function("!document.body.classList.contains('mz-viewing') && !play.inert && __putianQA().lighting.seconds===439")
  assert pose()==initial,(pose(),initial)
 def gesture(points):
  for i,positions in enumerate(points):
   cdp.send('Input.dispatchTouchEvent',dict(type='touchStart' if i==0 else 'touchMove',touchPoints=[{'id':j,'x':x,'y':y} for j,(x,y) in enumerate(positions)]))
  cdp.send('Input.dispatchTouchEvent',dict(type='touchEnd',touchPoints=[]))
 def sweep(x,y):
  if opts.phone:
   gesture([[(w*(.5+x*i/10),h*(.5+y*i/10))] for i in range(11)])
  else:
   p.mouse.move(w*.5,h*.5);p.mouse.down()
   p.mouse.move(w*(.5+x),h*(.5+y),steps=5);p.mouse.up()
 try:
  p.goto(file.resolve().as_uri());phase(p,'province')
  routes(p,opts.phone);visit(p,'mazu',opts.phone)
  cdp=p.context.new_cdp_session(p)
  p.wait_for_timeout(520)
  go('#dayClock');go('[data-sun="439"]')
  p.wait_for_function('__putianQA().lighting.seconds===439')
  initial=stats['origin']=pose();stats['gpuBefore']=p.evaluate('retained()')
  go('#journeyButton');snap('book',False);go('[data-jr-key=statues]')
  p.wait_for_selector('#mazuView[open]')
  snap('start')
  p.wait_for_timeout(240);v0=p.evaluate('__draws')
  p.wait_for_timeout(390);v1=p.evaluate('__draws')
  stats['idleDraws']=v1-v0;assert v1==v0,stats
  p.set_viewport_size({'width':h,'height':w});p.wait_for_timeout(174);snap('rotate')
  assert p.evaluate('__draws')>v0
  p.set_viewport_size({'width':w,'height':h});p.wait_for_timeout(166);snap('unrotate')
  for k in ['summit','altar']:
   go(f'#mazuView [data-figure="{k}"]')
   for n in [0,1,2]:
    go(f'#mazuView [data-focus="{n}"]');snap(k+str(n))
    if opts.limits:
     for v,dx,dy in [('L',.47,.33),('R',-.47,-.33)]:
      go(f'#mazuView [data-focus="{n}"]')
      sweep(dx,dy);sweep(dx,dy)
      snap(k+str(n)+v)
   go('#mazuView [data-focus="2"]')
   sweep(-.224,-.076);snap(k+'Side')
   if opts.phone:gesture([[(w*.5-i,h*.47),(w*.5+i,h*.47)] for i in range(int(w*.09),int(w*.31),int(w*.036))])
   else:
    p.mouse.wheel(0,-500);p.mouse.wheel(0,-500);p.mouse.wheel(0,-500)
   p.wait_for_selector('#mazuView [data-zoom="1"]:disabled',timeout=2500)
   snap(k+'Full')
   go('#mazuView [data-zoom="-1"]')
  stats['gpuFirstPass']=p.evaluate('retained()')
  go('#mazuView .mv-back');returned();snap('walk',False)
  # Compare like-for-like. Looking to the right and then up can bring a
  # previously unseen mesh into a camera or shadow frustum. Render each
  # intermediate view explicitly before checking repeat entry and exit.
  def reopen(first):
   go('#openReading')
   if first:snap('reading',False)
   go('#readStatues')
   p.wait_for_selector('#mazuView[open]')
   for key in ['ArrowRight','ArrowUp','Home']:
    p.keyboard.press(key)
    p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
   if first:snap('reopen')
   assert p.locator('#mazuView [data-focus="2"]').get_attribute('aria-pressed')=='true'
   p.keyboard.press('Escape');returned()
   p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(1))))')
   check(p)
   return p.evaluate('retained()')
  stats['gpuLens']=reopen(True)
  stats['repeated']=[reopen(False) for _ in range(3)]
  stats['gpuAfter']=stats['repeated'][-1]
  for usage in stats['repeated']:assert usage==stats['gpuLens'],(usage,stats['gpuLens'])
  back(p,opts.phone);visit(p,'mulan',opts.phone);go('#journeyButton')
  assert not p.locator('[data-jr-key=statues]').count()
  go('#journeyPanel .jr-close');go('#openReading');assert not p.locator('#readStatues').is_visible()
  check(p);save(out/'result.json',stats)
  print('PASS',opts.tag,len(stats['captures']),initial,flush=True)
 except Exception:
  p.screenshot(path=out/'interrupted.jpg')
  print('DIAG',p.issues,p.remote,flush=True)
  raise
 finally:b.close()
