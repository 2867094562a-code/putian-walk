
import hashlib, json, os, re, shutil, subprocess, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
edge=os.getenv('P2P_BROWSER') or shutil.which('chromium') or r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
def enter_scene(page):
 page.wait_for_function("window.__putianQA?.().mode==='province'",timeout=120000)
 assert page.locator('#p2p-open').is_hidden()
 page.locator('#enter').click()
 page.wait_for_function("window.__putianQA().mode==='routes'",timeout=120000)
 assert page.locator('#p2p-open').is_hidden()
 page.locator('#routeList [data-scene=mulan]').click()
 page.wait_for_function("window.__putianQA().mode==='walk'",timeout=120000)
 page.locator('#p2p-open').click()

root=Path.cwd()
port=43183
url=f'http://127.0.0.1:{port}/'
svc=subprocess.Popen(['node','room-server.mjs','--port',str(port)],cwd=root,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
try:
 for _ in range(60):
  if svc.poll() is not None: raise RuntimeError(svc.stderr.read())
  try:
   urllib.request.urlopen(url,timeout=.25).close();break
  except OSError: time.sleep(.15)
 else: raise RuntimeError('preview unavailable')
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=edge,headless=True,args=['--no-sandbox','--disable-dev-shm-usage','--disable-background-timer-throttling','--allow-loopback-in-peer-connection','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
  people=[b.new_context(viewport={'width':640,'height':420}),b.new_context(viewport={'width':390,'height':844},has_touch=True,is_mobile=True)]
  pages=[];errors=[]
  saveCPU="""
  for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
   const fn=WebGL2RenderingContext.prototype[k];WebGL2RenderingContext.prototype[k]=function(...args){if(window.qaDraw)return fn.apply(this,args);};
  }
  """
  for i,ctx in enumerate(people):
   ctx.add_init_script("localStorage.setItem('putian-render-profile','economy');"+saveCPU)
   p=ctx.new_page();p.emulate_media(reduced_motion='reduce');p.on('pageerror',lambda e: errors.append(str(e)))
   p.goto(url,wait_until='domcontentloaded',timeout=120000);enter_scene(p)
   p.locator('#p2p-name').fill(['海风旅人','山路旅人'][i])
   assert p.locator('#p2p-code').get_attribute('maxlength')=='6'
   assert p.locator('#p2p-dialog textarea').count()==0
   pages.append(p);print('scene and room UI ready',i,flush=True)
  h,g=pages
  h.locator('#p2p-create').click()
  h.wait_for_function("document.querySelector('#p2p-number').textContent.length === 6")
  code=h.locator('#p2p-number').inner_text()
  assert re.fullmatch(r'(?=.*[A-Z])(?=.*[2-9])[A-Z2-9]{6}',code)
  g.locator('#p2p-code').fill(code.lower());g.locator('#p2p-join').click()
  for p in pages:
   p.wait_for_function("document.querySelectorAll('#p2p-roster li').length===2 && document.querySelectorAll('#p2p-roster .p2p-dot.active').length===2", timeout=120000)
  solo=b.new_page(reduced_motion='reduce');solo.add_init_script(saveCPU)
  solo.goto((root/'dist'/'index.html').resolve().as_uri(),wait_until='domcontentloaded',timeout=120000);enter_scene(solo)
  assert solo.locator('#p2p-offline').is_visible() and solo.locator('#p2p-form').is_hidden()
  assert not errors,errors
  print(json.dumps({'hash':hashlib.sha256((root/'dist/index.html').read_bytes()).hexdigest(),'actualEntry':'dist/index.html','desktopMobileProfiles':2,'roomCode':'6-uppercase-alphanumeric','rtcRosterBothConnected':True,'fileSolo':True,'renderSubmission':'suppressed for RTC flow','jsErrors':errors}))
  b.close()
finally:
 svc.terminate()
 try:svc.wait(4)
 except subprocess.TimeoutExpired:svc.kill()
