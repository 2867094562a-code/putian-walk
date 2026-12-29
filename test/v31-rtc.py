"""Two separate Chromium processes, application signaling and WebRTC data on loopback only."""
from pathlib import Path
import sys,os,subprocess,shutil,json,time,math,re,hashlib
d=Path(__file__).resolve().parent
test=sys.argv[1] if len(sys.argv)>1 else 'walk'
assert test in ('walk','seat','notice','ride')
qa=test in ('seat','ride')
root=d.parent
field_build=os.getenv('PT_FIELD')=='1'
coast_build=os.getenv('PT_COAST')=='1'
next_build=os.getenv('PT_NEXT')=='1'
out=root/('quality/field/rtc' if field_build else 'quality/coast/rtc' if coast_build else 'quality/next/rtc' if next_build else 'quality/v31/rtc')/test
out.mkdir(exist_ok=True,parents=True)
tmp=out/'profiles';tmp.mkdir(exist_ok=True)
for name in ['TEMP','TMP','TMPDIR']:os.environ[name]=str(tmp)
env={key:os.environ[key] for key in ['TEMP','TMP','TMPDIR','SYSTEMROOT','WINDIR','ProgramFiles','ProgramFiles(x86)','ProgramData','LOCALAPPDATA','APPDATA','PATH','USERPROFILE','SYSTEMDRIVE','COMSPEC'] if key in os.environ}
from playwright.sync_api import sync_playwright
chrome=os.getenv('CHROMIUM',r'C:\Program Files\Google\Chrome\Application\chrome.exe')
args=['--disable-background-networking','--disable-component-update','--disable-default-apps','--disable-sync','--disable-extensions','--disable-search-engine-choice-screen','--no-first-run','--no-default-browser-check','--disable-domain-reliability','--disable-client-side-phishing-detection','--disable-features=WebRtcHideLocalIpsWithMdns,MediaRouter,OptimizationHints,AutofillServerCommunication,DnsOverHttps,Translate,AutofillEnableAccountWalletStorage,OptimizationGuideModelDownloading,BackgroundFetch,BackgroundSync','--disable-breakpad','--disable-webrtc-hw-decoding','--disable-webrtc-hw-encoding','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1','--no-proxy-server','--disable-quic','--no-pings','--allow-loopback-in-peer-connection','--mute-audio','--enable-webgl','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']
def launch(pw):return pw.chromium.launch(executable_path=chrome if Path(chrome).is_file() else None,headless=True,args=args,env=env)
from urllib.parse import urlsplit
build=('quality/field-proof/index.html' if qa else 'dist/field/index.html') if field_build else ('quality/anchor-proof/index.html' if qa else 'dist/coast/index.html' if coast_build else 'dist/next/index.html' if next_build else 'dist/index.html')
report={'copySha256':hashlib.sha256((root/build).read_bytes()).hexdigest(),'events':[],'blocked':0,'issues':[],'requests':{}}
def log(*a):print(*a,flush=True)
def save():
 (out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
def scenario(event,**fields):
 report['events'].append(dict(event=event,**fields))
 save();log(event)
svc=subprocess.Popen([shutil.which('node'),'v31-room.mjs']+(['--field','--qa'] if field_build and qa else ['--field'] if field_build else ['--qa'] if qa else ['--coast'] if coast_build else ['--next'] if next_build else []),env=env,cwd=d,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,creationflags=getattr(subprocess,'CREATE_NO_WINDOW',0))
try:
 port=int(svc.stdout.readline())
 origin='http://127.0.0.1:'+str(port)
 def route(r):
  u=urlsplit(r.request.url)
  if u.scheme in ('blob','data'):
   report['requests'][u.scheme]=1+report['requests'].get(u.scheme,0)
   return r.continue_()
  if u.scheme!='http' or u.netloc!='127.0.0.1:'+str(port) or not (u.path in ('/','/index.html','/favicon.ico') or u.path.startswith('/p2p/rooms')):
   report['blocked']+=1;r.abort('blockedbyclient');return
  name=r.request.method+' '+re.sub(r'(/p2p/rooms)/[^/]+',r'\1/*',u.path)
  report['requests'][name]=1+report['requests'].get(name,0)
  r.continue_()
 with sync_playwright() as pw:
  hosts=[launch(pw),launch(pw)]
  pages=[]
  def do(p,sel):
   loc=p.locator(sel);loc.tap(timeout=12000) if p==pages[1] else loc.click(timeout=12000)
  def shot(p,tag):
   p.screenshot(path=out/(tag+'.jpg'),quality=90,mask=[p.locator('#p2p-number:visible,#p2p-code:visible,#p2p-code-to-copy:visible,#p2p-rejoin:visible')],mask_color='#d5dfcf')
  def wait(p,fn,timeout=19000):
   p.wait_for_function(fn,timeout=timeout)
  def phase(p,m):
   wait(p,'window.__putianQA?.().mode==="'+m+'"',55000)
  def state(p):
   return p.evaluate("""()=>{let q=window.__putianQA(),m=q.multiplayer;return {phase:q.mode,id:q.sceneId,pos:q.pos,eye:q.eyeHeight,ground:q.groundY,grounded:q.grounded,low:q.low,yaw:q.yaw,jumps:q.jumpCount,room:m.inRoom,transport:m.transport,count:m.count,avatar:m.avatarId,link:m.linkState,connected:m.connected,players:m.players,peers:m.peers,canRejoin:m.canRejoin,gl:document.querySelector('#stage canvas').getContext('webgl2').getError()}}""")
  def conn(p):return p.evaluate('window.__localStats()')
  def visit(p,name):
   do(p,'#routeList [data-scene="'+name+'"]');phase(p,'walk')
  def both():
   for p in pages:wait(p,"(()=>{let m=__putianQA().multiplayer;return m.count===2&&m.connected===1&&m.peers[0].visible&&m.peers[0].lastPose?.scene===__putianQA().sceneId})()")
  def snap(label,frames=False):
   record={}
   for p,role in zip(pages,['host','guest']):
    record[role]=state(p)
    record[role]['rtc']=conn(p)
    if frames:shot(p,role+'-'+label)
   scenario(label,**record)
  def compare(actor,observer):
   obs=state(observer)
   actual=state(actor);target=obs['peers'][0]['lastPose']
   assert target
   dist=math.dist([target['x'],target['y'],target['z']],[actual['pos'][0],actual['ground'],actual['pos'][2]])
   return round(dist,6)
  try:
   for b,phone in zip(hosts,[False,True]):
    ctx=b.new_context(viewport=dict(width=390,height=844) if phone else dict(width=1024,height=700),device_scale_factor=1,reduced_motion='reduce',is_mobile=phone,has_touch=phone,service_workers='block')
    ctx.route('**/*',route)
    guard=(d/'v31-loopback.js').read_text(encoding='utf8')
    mode='economy' if phone else 'fine'
    ctx.add_init_script(script=guard+f"\nlocalStorage.setItem('putian-render-profile','{mode}')")
    if next_build and test=='ride':
     ctx.add_init_script(script="""localStorage.setItem('putian.walk-options.v1',JSON.stringify({quickSeat:true}))""")
    p=ctx.new_page();pages.append(p);p.set_default_timeout(26000)
    p.on('pageerror',lambda e:report['issues'].append(type(e).__name__))
    def record_issue(m):
     if m.type!='error':return
     message=re.sub(r"(?:(?:https?|wss?|blob|data|file):)[^\s'\"<>]+","[address]",m.text)
     message=re.sub(r"\b[A-Z0-9]{6,}\b","[code]",message)
     report['issues'].append(message[:240])
     log('error',message[:240])
    p.on('console',record_issue)
    p.goto(origin+'/',wait_until='domcontentloaded',timeout=45000)
    phase(p,'province')
    assert p.locator('#p2p-open').is_hidden()
   h,g=pages
   assert all(p.evaluate('!!window.__putianTransitProof')==qa for p in pages)
   scenario('loaded',browsers=[b.version for b in hosts],build=h.locator('meta[name=build-version]').get_attribute('content'))
   for i,p in enumerate(pages):
    do(p,'#enter');phase(p,'routes');assert p.locator('#p2p-open').is_hidden()
    visit(p,'xinghua' if test=='ride' else 'shaolin')
    settings=p.evaluate('__putianRenderQA()')
    scenario('profile',device=i,**settings)
    assert settings['profile']==('economy' if i else 'fine') and settings['low']==(i==1)
    do(p,'#p2p-open');p.locator('#p2p-name').fill(['海风旅人','山路旅人'][i])
    assert p.locator('#p2p-form').is_visible() and p.locator('#p2p-offline').is_hidden()
    if i:
     do(p,'#p2p-look summary')
     do(p,'#p2p-look-list label:has(input[value=shaolin]) span')
     p.wait_for_timeout(220)
     shot(p,'guest-style')
     do(p,'#p2p-look summary')
   do(h,'#p2p-create')
   wait(h,'document.querySelector("#p2p-number").textContent.length===6')
   code=h.locator('#p2p-number').inner_text()
   assert re.fullmatch('(?=.*[A-Z])(?=.*[2-9])[A-Z2-9]{6}',code)
   scenario('created',codeLength=len(code),host=state(h))
   g.locator('#p2p-code').fill(code.lower())
   assert g.locator('#p2p-code').input_value()==code
   do(g,'#p2p-join');both()
   for p in pages:
    wait(p,"document.querySelectorAll('#p2p-roster .p2p-dot.active').length===2")
    assert state(p)['transport']=='lan'
    assert conn(p)['pcs'][-1]['selected']['loopback']
   snap('joined',True)
   if test=='notice':

    def note(p):
     return p.evaluate('''()=>{const el=document.querySelector('#note'),r=el.getBoundingClientRect(),s=getComputedStyle(el);let conflicts=[];
     for(const other of document.querySelectorAll('#play button,#p2p-open,#stick,#track')){
       let b=other.getBoundingClientRect();
       if(getComputedStyle(other).visibility!=='visible'||b.width<2||b.height<2)continue;
       if(Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>3&&Math.min(r.right,b.right)-Math.max(r.left,b.left)>3)conflicts.push(other.id);
     }
     return {text:el.textContent,displayed:!el.hidden&&r.width>0&&r.height>0&&s.visibility==='visible'&&Number(s.opacity)>.15,inside:r.x>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,conflicts,changes:window.__noteChanges||[]}}''')
    def noteCheck(tag):
     notes={'host':note(h),'guest':note(g)}
     scenario(tag,**notes)
     for p,role in [(h,'host'),(g,'guest')]:
      shot(p,role+'-'+tag)
     return all(n['displayed'] and n['inside'] and '同一处' in n['text'] for n in notes.values())
    for p in pages:
     p.evaluate('''()=>{const n=document.querySelector('#note');window.__noteChanges=[];
      new MutationObserver(()=>__noteChanges.push({time:Math.round(performance.now()),shared:n.textContent.includes('同一处'),hidden:n.hidden})).observe(n,{childList:true,attributes:true,attributeFilter:['hidden']})}''')
    for p in pages:do(p,'#p2p-close')
    g.wait_for_timeout(1100)
    first=noteCheck('on-entry')

    h.keyboard.down('w');h.wait_for_timeout(430);h.keyboard.up('w')
    h.wait_for_timeout(235)
    moved=not note(h)['displayed'] and not note(g)['displayed']
    noteCheck('after-moving-apart')
    do(h,'#reset')
    wait(h,"!document.querySelector('#note').hidden && document.querySelector('#note').textContent.includes('同一处')")
    wait(g,"!document.querySelector('#note').hidden && document.querySelector('#note').textContent.includes('同一处')")
    h.wait_for_timeout(180)
    second=noteCheck('after-reset')
    do(g,'#p2p-open');do(g,'#p2p-leave')
    wait(h,'__putianQA().multiplayer.count===1 && !__putianQA().multiplayer.peers.length')
    do(g,'#p2p-close')
    h.wait_for_timeout(160)
    clear=not note(h)['displayed'] and not note(g)['displayed']
    noteCheck('immediately-after-exit')
    do(h,'#p2p-open');do(h,'#p2p-leave')
    wait(h,'!__putianQA().multiplayer.inRoom')
    h.wait_for_timeout(260)
    snap('both-exit')
    scenario('summary',entry=first,movementClears=moved,repeatedAfterReset=second,clearImmediatelyAfterExit=clear)
    assert first and second and moved and clear
   else:
    for p in pages:do(p,'#p2p-close')
    h.wait_for_timeout(480)
    snap('spawn',True)
   if test=='walk':
    x0=state(h)['pos']
    h.keyboard.down('w');h.wait_for_timeout(1320);h.keyboard.up('w')
    h.wait_for_timeout(670)
    walked=math.dist(state(h)['pos'],x0);delta=compare(h,g)
    scenario('keyboard',moved=round(walked,3),remoteError=delta)
    snap('walk',True)
    assert walked>1 and delta<.02
    h.keyboard.press('Space')
    wait(g,'__putianQA().multiplayer.peers[0].lastPose?.grounded===false',3000)
    scenario('jump',remoteAirborne=True)
    shot(g,'guest-sees-jump')
    wait(g,'__putianQA().multiplayer.peers[0].lastPose?.grounded===true',3000)
    box=g.locator('#stick').bounding_box();x,y=box['x']+box['width']/2,box['y']+box['height']/2
    x0=state(g)['pos']
    cdp=g.context.new_cdp_session(g)
    for kind,dx,dy in [('touchStart',0,0),('touchMove',27,-28),('touchEnd',0,0)]:
     cdp.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[] if kind=='touchEnd' else [dict(x=x+dx,y=y+dy,id=1,radiusX=3,radiusY=3,force=.8)]))
     g.wait_for_timeout(720 if kind=='touchMove' else 85)
    g.wait_for_timeout(650)
    walked=math.dist(state(g)['pos'],x0);delta=compare(g,h)
    scenario('joystick',moved=round(walked,3),remoteError=delta)
    assert walked>.75 and delta<.02
    snap('joystick-view',True)
    do(g,'#reset');g.wait_for_timeout(480)
    do(h,'#p2p-open')
    h.locator('#p2p-name').fill('海岛旅人');do(h,'#p2p-rename')
    do(h,'#p2p-look summary');do(h,'#p2p-look-list label:has(input[value=mulan]) span')
    wait(g,"__putianQA().multiplayer.peers[0]?.name==='海岛旅人' && __putianQA().multiplayer.peers[0]?.renderedAvatarId==='mulan'")
    do(h,'#p2p-look summary');do(h,'#p2p-close');g.wait_for_timeout(390);snap('style-changed',True)
    h.keyboard.down('d');h.wait_for_timeout(570);h.keyboard.up('d');h.wait_for_timeout(620)
    snap('side-step',True)
    h.keyboard.down('a');h.wait_for_timeout(570);h.keyboard.up('a');h.wait_for_timeout(620)
    do(h,'#air');phase(h,'tour')
    wait(g,"!__putianQA().multiplayer.peers[0].visible")
    snap('air-tour',True)
    do(h,'#air');phase(h,'walk');both();snap('air-return',True)
    g.set_viewport_size({'width':320,'height':568});g.wait_for_timeout(350)
    snap('small-screen',True)
    g.set_viewport_size({'width':390,'height':844});g.wait_for_timeout(420)
    do(g,'#backMap');phase(g,'routes');visit(g,'guanghua')
    wait(h,"__putianQA().multiplayer.players.some(p=>p.scene==='guanghua') && !__putianQA().multiplayer.peers[0].visible")
    snap('different-scenes',True)
    do(g,'#backMap');phase(g,'routes');visit(g,'shaolin');both()
    snap('same-scene-again',True)
    do(g,'#p2p-open');do(g,'#p2p-leave')
    wait(h,'__putianQA().multiplayer.count===1 && !__putianQA().multiplayer.peers.length')
    snap('guest-left',True)
    g.locator('#p2p-code').fill(code);do(g,'#p2p-join');both();snap('guest-rejoined',False)
    do(h,'#p2p-open');do(h,'#p2p-leave')
    wait(g,'__putianQA().multiplayer.count===1 && !__putianQA().multiplayer.peers.length')
    wait(g,"document.querySelector('#p2p-roster').textContent.includes('房主')")
    snap('host-left',True)
    do(g,'#p2p-leave')
    wait(g,'!__putianQA().multiplayer.inRoom')
    h.wait_for_timeout(320)
    snap('both-left')
   elif test=='seat':

    seats=h.evaluate('__putianQA().seats')
    seat=next(s for s in seats if s['id']=='shaolin-exhibit-north')
    def pose(p,at,target):
     ok=p.evaluate('''o=>{__putianAnchorProof(o);document.body.classList.remove('qa-hide-hud');document.querySelector('#play').style.visibility='';return __putianBgmWalkPose([o.position[0],o.position[2]])}''',{'position':at,'look':target,'second':123})
     p.wait_for_timeout(400)
     return ok
    x,y,z=seat['position'];target=[x,y+.49,z]
    seatAt=[seat['entry'][0],4.95,seat['entry'][1]]
    assert pose(g,[27.44,4.95,-9.57],target)
    assert pose(h,seatAt,target)
    wait(h,"__putianQA().interaction==='北排观演席'")
    do(h,'#interact')
    wait(g,"__putianQA().multiplayer.peers[0].lastPose?.seatId==='shaolin-exhibit-north' && __putianQA().multiplayer.peers[0].seatBlend>.95")
    snap('sitting',True)
    assert pose(g,seatAt,target)
    g.wait_for_timeout(400)
    occupied=g.evaluate('__putianQA().interaction')
    assert occupied!=seat['title']
    scenario('seat-occupied',offered=occupied)
    do(h,'#interact')
    wait(g,"__putianQA().interaction==='北排观演席'")
    do(g,'#interact');wait(h,"__putianQA().multiplayer.peers[0].lastPose?.seatId==='shaolin-exhibit-north'")
    assert pose(h,[27.44,4.95,-9.57],target)
    snap('new-occupant',True)
    do(g,'#p2p-open');do(g,'#p2p-leave');wait(g,"!__putianQA().seated")
    wait(h,'__putianQA().multiplayer.count===1 && !__putianQA().multiplayer.peers.length')
    snap('guest-gone',True)
    assert pose(h,seatAt,target);wait(h,"__putianQA().interaction==='北排观演席'")
    do(h,'#p2p-open');do(h,'#p2p-leave')
    wait(h,'!__putianQA().multiplayer.inRoom')
    h.wait_for_timeout(330)
    snap('both-exit')
   elif test=='ride':
    def transit(page):return page.evaluate('__putianTransitProof()')
    def aims(page):return {k['id']:k for k in transit(page)['seatTargets']}
    def choose(page,seat):
     q=aims(page)[seat];r=page.locator('#ptJourney22 canvas').bounding_box()
     x,y=r['x']+q['x']*r['width'],r['y']+q['y']*r['height']
     if page==g:page.touchscreen.tap(x,y)
     else:page.mouse.click(x,y)
    for p in pages:
     assert p.evaluate('__putianTransitStreetPose()')
     wait(p,"(__putianQA().interaction||'').includes('55')")
    for p in pages:do(p,'#interact')
    for p in pages:
     wait(p,"__putianTransitProof().phase==='cabin'&&__putianTransitProof().seatTargets.length>0&&__putianTransitProof().rideGroup?.members.length===2",45000)
    assert all(not transit(p)['seated'] for p in pages),'auto-seating must not reserve multiplayer seats'
    common=sorted(set(aims(h))&set(aims(g)))
    assert common
    chosen=common[0]
    choose(h,chosen)
    wait(h,'__putianTransitProof().seated')
    choose(g,chosen)
    wait(g,"__putianTransitProof().rideStatus.includes('座位有人')")
    assert not transit(g)['seated']
    assert h.locator('#ptJourney22 [data-t=action]').is_disabled()
    choices=sorted(set(aims(g))-{chosen})
    if not choices:
     r=g.locator('#ptJourney22 canvas').bounding_box()
     cd=g.context.new_cdp_session(g)
     for action,x in [('touchStart',68),('touchMove',290),('touchEnd',290)]:
      cd.send('Input.dispatchTouchEvent',dict(type=action,touchPoints=[] if action=='touchEnd' else [dict(x=x,y=r['height']*.45,id=1)]))
      g.wait_for_timeout(120)
     choices=sorted(set(aims(g))-{chosen})
    assert choices
    choose(g,choices[0])
    for p in pages:wait(p,"__putianTransitProof().seated&&!document.querySelector('#ptJourney22 [data-t=action]').disabled")
    seats=[transit(p)['seatId'] for p in pages]
    assert len(set(seats))==2
    scenario('paired-seats',line='55',seats=seats,duplicateRejected=True)
    snap('cabin',True)
    do(h,'#ptJourney22 [data-t=action]')
    for p in pages:wait(p,"__putianTransitProof().phase==='travel'&&__putianTransitProof().worldStage==='route'&&!document.querySelector('#ptJourney22 [data-t=action]').disabled",35000)
    scenario('shared-departure')
    do(g,'#ptJourney22 [data-t=action]')
    for p in pages:wait(p,"__putianTransitProof().phase==='arrived'",45000)
    snap('arrived',True)
    for p in pages:do(p,'#ptJourney22 [data-t=action]')
    for p in pages:
     wait(p,"!__putianTransitProof().active&&__putianQA().sceneId==='guanghua'&&__putianQA().mode==='walk'&&__putianQA().grounded",45000)
    both();snap('alighted',True)
    for p in (g,h):
     do(p,'#p2p-open');do(p,'#p2p-leave')
     wait(p,'!__putianQA().multiplayer.inRoom')
    h.wait_for_timeout(240);snap('both-exit')
   assert not report['blocked'] and not report['issues']
   checks=[v for event in report['events'] for role in ['host','guest'] if (v:=event.get(role)) and v.get('rtc')]
   assert checks and all(z['gl']==0 and z['rtc']['events']['blocked']==0 for z in checks)
   assert all(z['externalServers']==0 and z['audioVideo']==0 and z.get('selected',{}).get('loopback',True) for row in checks for z in row['rtc']['pcs'])
   assert all(pc['state']=='closed' for row in (checks[-1],checks[-2]) for pc in row['rtc']['pcs'])
   report['pass']=True
  except Exception as exc:
   report['pass']=False
   report['failure']={'type':type(exc).__name__,'line':__import__('traceback').extract_tb(exc.__traceback__)[0].lineno}
   log('failed',report['failure'])
   for i,p in enumerate(pages):
    try:
     shot(p,'failure'+str(i))
     report['failure'][str(i)]={'state':state(p),'rtc':conn(p)}
    except:pass
  finally:
   for b in hosts:b.close()
finally:
 svc.stdin.close()
 try:svc.wait(5)
 except subprocess.TimeoutExpired:svc.terminate();svc.wait(4)
 report['serviceClosed']=svc.poll() is not None
 save()
 log('result',report.get('pass'),'issues',len(report['issues']),'blocked',report['blocked'],'service closed',report['serviceClosed'])
assert report.get('pass') and report['serviceClosed'],(test,report.get('failure',{}).get('line'))
