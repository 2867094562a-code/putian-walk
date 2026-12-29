"""Offline display matrix for all six walks. Never connects to an existing browser profile."""
import os
os.environ['PT_COAST']='1'
from v31_common import *
import argparse, hashlib
parser=argparse.ArgumentParser()
parser.add_argument('tag')
parser.add_argument('profile',choices=['native','full','laptop','tablet','hand','short','edge','light','wide'])
parser.add_argument('--qa',action='store_true')
parser.add_argument('--detail',action='store_true')
parser.add_argument('--release-path',type=Path)
parser.add_argument('--scan',action='store_true')
parser.add_argument('--sites',nargs='+',choices=SCENES)
options=parser.parse_args()
mode=options.profile
native=mode=='native'
touch=mode in ('tablet','hand','short')
dims,dpr,tier={
 'full':([(1920,1080),(1920,925)],1,'fine'),
 'native':([],1,'fine'),
 'laptop':([(1366,768),(1093,615)],1.25,'fine'),
 'wide':([(2560,1080),(1440,576)],1,'fine'),
 'edge':([(1536,864),(1024,768)],1.25,'fine'),
 'tablet':([(768,1024),(1024,768)],2,'fine'),
 'light':([(1280,800)],1,'economy'),
 'hand':([(390,844),(844,390)],2.75,'economy'),
 'short':([(320,568),(568,320),(375,667),(667,375)],2,'economy')
}[mode]
out=OUT/'display'/options.tag/mode
out.mkdir(parents=True,exist_ok=True)
desktop=Path(r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe') if mode=='edge' else BROWSER
issues=[]
with sync_playwright() as pw:
 args=['--enable-webgl','--ignore-gpu-blocklist','--disable-background-timer-throttling','--mute-audio']
 if native:args.extend(['--start-maximized','--no-first-run'])
 b=pw.chromium.launch(executable_path=str(desktop) if desktop.is_file() else None,headless=not native,args=args)
 env={'no_viewport':True} if native else dict(viewport=dict(zip(('width','height'),dims[0])),screen=dict(zip(('width','height'),dims[0])),device_scale_factor=dpr,is_mobile=touch,has_touch=touch)
 p=b.new_page(**env,offline=True,reduced_motion='reduce')
 p.set_default_timeout(32000)
 p.issues=[]
 p.remote=[]
 p.on('pageerror',lambda e:p.issues.append(str(e)))
 p.on('console',lambda e:p.issues.append(e.text[:300]) if e.type=='error' else None)
 p.on('request',lambda r:p.remote.append(r.url) if r.url.startswith(('http:','https:')) else None)
 p.add_init_script("localStorage.setItem('putian-render-profile',"+json.dumps(tier)+");")
 track_gpu(p)
 ev=p.evaluate
 wait=p.wait_for_function
 click=lambda s:tap(p,s,touch)
 record={'browser':b.version,'profile':mode,'tier':tier,'screen':ev('[screen.width,screen.height,screen.availWidth,screen.availHeight]'),'walks':{},'issues':issues}
 loaded=options.release_path or ROOT/('quality/anchor-proof/index.html' if options.qa else 'dist/coast/index.html')
 if FIELD and not options.release_path:loaded=ROOT/('quality/field-proof/index.html' if options.qa else 'dist/field/index.html')
 record['digest']=hashlib.sha256(loaded.read_bytes()).hexdigest()
 def snapshot(name,sec=170):
  p.wait_for_timeout(sec)
  p.screenshot(path=out/(name+'.jpg'),quality=90 if native else 87,scale='device' if native or options.detail else 'css')
 def state():
  return ev("""()=>{const q=__putianQA(),box=b=>b.getBoundingClientRect(),stage=document.querySelector('#stage canvas');
    const gl=stage.getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info');
    const bs=[...document.querySelectorAll('#play button:not(:disabled)')].filter(b=>b.offsetWidth&&b.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&getComputedStyle(b).pointerEvents!=='none');
    const bad=[],buttons=[];
    for(const b of bs){
      const r=box(b),x=r.left+r.width*.5,y=r.top+r.height*.5,id=b.id||b.getAttribute('aria-label')||b.innerText;
      const hit=document.elementFromPoint(x,y);
      if((id==='airToggle'||id==='airPause')&&Math.min(r.height,r.width)<43.9)bad.push(['small',id,r.width,r.height]);
      const item=[id,...[r.x,r.y,r.width,r.height].map(Math.round)];buttons.push(item);
      if(r.top<-.51||r.left<-.51||r.right>innerWidth+.51||r.bottom>innerHeight+.51)bad.push(['outside',item]);
      if(!b.contains(hit))bad.push(['covered',item,hit?.id||hit?.className]);
    }
    const place=document.querySelector('#place strong'),r=box(stage);
    for(const e of document.querySelectorAll('#place strong,#walkInfo,#note,#stick,#p2p-open,#airTitle,#airCopy')){
      if(!e.offsetWidth||e.hidden||!e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue;
      const a=box(e);
      if(e.closest('#airPresentation')&&(a.y<-.5||a.bottom>innerHeight+.5||a.x<-.5||a.right>innerWidth+.5||e.scrollHeight>e.clientHeight+2))bad.push(['flight-copy',e.id,a.y,e.clientHeight,e.scrollHeight]);
      for(const el of bs){
        const b=box(el);
        const x=Math.min(a.right,b.right)-Math.max(a.left,b.left),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
        if(x>4&&y>4&&!e.contains(el)&&!el.contains(e))bad.push(['overlap',e.id||e.innerText,el.id,Math.round(x),Math.round(y)]);
      }
    }
    if(place.offsetWidth&&place.scrollWidth>place.clientWidth+2&&getComputedStyle(place).overflowX!=='visible')bad.push(['title',place.innerText,place.clientWidth,place.scrollWidth]);
    if(Math.abs(r.width-innerWidth)>2||Math.abs(r.height-innerHeight)>2)bad.push(['canvas',r.width,r.height,innerWidth,innerHeight]);
    return {gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),error:gl.getError(),lost:gl.isContextLost(),
      pos:q.pos,angles:[q.yaw,q.pitch],locked:q.locked,mode:q.mode,scene:q.sceneId,render:__putianRenderQA(),viewport:[innerWidth,innerHeight,devicePixelRatio],
      surface:[stage.width,stage.height],buttons,draws:q.drawCalls,tri:q.triangles,note:q.hotspot,title:place.textContent,bad}
  }""")
 try:
  if options.release_path:
   p.goto(options.release_path.resolve().as_uri());phase(p,'province')
  else:load(p,qa=options.qa)
  if native:
   p.wait_for_timeout(600)
   dims=[ev('[innerWidth,innerHeight]')]
   record['screen']=ev('[screen.width,screen.height,screen.availWidth,screen.availHeight]')
  record['viewports']=dims
  snapshot('cover');routes(p,touch)
  snapshot('map')
  for sid in options.sites or SCENES:
   visit(p,sid,touch)
   wait("()=>__putianQA().grounded && !!document.querySelector('#dayClock span').textContent")
   p.wait_for_timeout(350)
   if native:
    start=state()
    click('#reset')
    p.wait_for_timeout(250)
    reset=state()
    record.setdefault('framing',{})[sid]={'entered':start['angles'],'reset':reset['angles']}
    print(sid,'initial',start['angles'],'reset',reset['angles'],flush=True)
    assert start['pos']==reset['pos'] and not reset['locked']
    if sid=='guanghua':
     from math import atan2,hypot
     expected=[-atan2(14.7,26.8),atan2(11.25,hypot(14.7,26.8))]
     assert all(abs(a-b)<1e-6 for a,b in zip(reset['angles'],expected)),reset['angles']
   click('#dayClock');click('[data-sun="127"]')
   for i,(w,h) in enumerate(dims):
    if not native:p.set_viewport_size({'width':w,'height':h})
    p.wait_for_timeout(355)
    tag=f'{sid}-{w}x{h}';snapshot(tag)
    q=state();record['walks'][tag]=q
    assert q['scene']==sid and q['mode']=='walk' and not q['lost'] and not q['error'],q
    if native:
     record['framing'][sid]['day']=q['angles']
     assert q['angles']==reset['angles'],(sid,q['angles'],reset['angles'])
    if q['bad']:issues.append([tag,q['bad']])
    if i==0 or options.detail:
     click('#dayClock');click('[data-sun="439"]');snapshot(tag+'-night',340)
     dark=state()
     assert dark['mode']=='walk' and not dark['lost'] and not dark['error'],dark
     if native:record['framing'][sid]['night']=dark['angles']
     assert dark['angles']==q['angles'],(tag,q['angles'],dark['angles'])
     if dark['bad']:issues.append([tag+'-night',dark['bad']])
     record.setdefault('night',[]).append(tag)
     click('#dayClock');click('[data-sun="127"]')
    if options.detail:
     click('#air');phase(p,'tour')
     # Use the running page's own progress and pause control. Capture a real
     # aerial viewpoint, after the launch has cleared the entrance.
     frac="Number(document.querySelector('#airRule i').style.transform.match(/[\\d.]+/)?.[0])"
     wait("()=>"+frac+">=.152",timeout=48000)
     click('#airPause')
     wait("()=>document.querySelector('#airPause').getAttribute('aria-pressed')==='true'")
     snapshot(tag+'-air',125)
     aerial=state()
     assert aerial['scene']==sid and aerial['mode']=='tour' and not aerial['lost'] and not aerial['error'],aerial
     if aerial['bad']:issues.append([tag+'-air',aerial['bad']])
     def caption():
      return ev("""()=>{const byId=id=>document.getElementById(id),r=byId('airPresentation').getBoundingClientRect();
       return {open:byId('airToggle').getAttribute('aria-expanded')==='true',visible:!!byId('airCopy').offsetWidth,
         clock:!!byId('dayClock').offsetWidth,paused:byId('airPause').getAttribute('aria-pressed')==='true',
         top:r.top,bottom:r.bottom,height:r.height,step:byId('airIndex').innerText}
      }""")
     initial=caption()
     small=(h<=520 and w>h) or (w<=520 and h<=700)
     assert initial['open']==initial['visible']==(not small) and initial['paused'],initial
     if small:
      assert initial['height']<=h*.29 and not initial['clock'],initial
     progress=ev(frac)
     click('#airToggle');p.wait_for_timeout(80)
     changed=caption()
     assert changed['open']==changed['visible']==small and changed['paused'] and ev(frac)==progress,changed
     alternate=state()
     assert alternate['pos']==aerial['pos'] and alternate['mode']=='tour' and not (alternate['lost'] or alternate['error']),alternate
     if alternate['bad']:issues.append([tag+'-toggle',alternate['bad']])
     if options.scan or (sid=='mazu' and small):snapshot(tag+'-toggle',10)
     click('#airToggle')
     assert caption()['open']==initial['open'] and ev(frac)==progress
     record.setdefault('flight',{})[tag]=dict(progress=progress,position=aerial['pos'],initial=initial,toggled=changed)
     click('#air');phase(p,'walk')
     wait("()=>__putianQA().grounded&&!!document.querySelector('#dayClock').offsetWidth&&document.querySelector('#airPresentation').hidden")
     assert ev('__putianQA().sceneId')==sid and ev('!!document.querySelector("#controls").offsetHeight')
     record.setdefault('aerial',[]).append(tag)
    check(p)
   print(sid,'ok' if not issues or not issues[-1][0].startswith(sid) else issues[-1],q['render'],flush=True)
   back(p,touch)
   if not native:p.set_viewport_size(dict(width=dims[0][0],height=dims[0][1]))
   record.setdefault('released',{})[sid]=ev('retained()')
   save(out/'checks.json',record)
  check(p)
  print('DONE',mode,record['screen'],len(record['walks']),len(issues),'layout issues',flush=True)
  if not options.scan:assert not issues,issues
 except Exception:
  print(p.issues,p.remote,ev('__putianQA?.().mode'),flush=True)
  snapshot('failure')
  raise
 finally:
  save(out/'checks.json',record);b.close()
