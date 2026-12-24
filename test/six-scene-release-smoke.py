"""Actual Chromium UI smoke across the six scenes, not a mobile WeChat or network claim."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import hashlib, json, os, sys
html=Path('quality/anchor-proof/index.html').resolve().as_uri()
out=Path('test/output');out.mkdir(exist_ok=True,parents=True)
all_scenes=('mazu','xinghua','guanghua','jiulihu','mulan','shaolin')
scenes=tuple(sys.argv[1:]) or all_scenes
variants=['desktop','touch'] if not os.environ.get('PT_DESKTOP_ONLY') else ['desktop']
res=[]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ['CHROMIUM'],args=['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 for sid in scenes:
  for kind in variants:
   mobile=kind=='touch';w,h=(393,743) if mobile else (650,440)
   ctx=b.new_context(viewport={'width':w,'height':h},device_scale_factor=.65,is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
   sparse=os.getenv('PT_SPARSE_WEBGL')=='1'
   if sparse:
    ctx.add_init_script("""
     window.drawBudget=0;const nDraw=['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced'];
     for(const k of nDraw){const fn=WebGL2RenderingContext.prototype[k];WebGL2RenderingContext.prototype[k]=function(...a){if(window.drawBudget>0)return fn.apply(this,a);}}
     window.renderOnce=()=>new Promise(r=>requestAnimationFrame(()=>{window.drawBudget=1;requestAnimationFrame(()=>{window.drawBudget=0;r()})}));
    """)
   ctx.add_init_script("""
    localStorage.setItem('putian-render-profile','"""+('economy' if mobile else 'fine')+"""');
    window.bgmStarts=0;
    const contexts=new WeakSet(),decode=BaseAudioContext.prototype.decodeAudioData,start=AudioBufferSourceNode.prototype.start;
    BaseAudioContext.prototype.decodeAudioData=function(...args){contexts.add(this);return decode.apply(this,args)};
    AudioBufferSourceNode.prototype.start=function(...args){if(this.loop&&contexts.has(this.context))window.bgmStarts++;return start.apply(this,args)};
   """)
   tab=ctx.new_page();issues=[]
   tab.on('pageerror',lambda e:issues.append(str(e)))
   tab.on('console',lambda m:issues.append(m.text) if m.type=='error' else None)
   def go(selector):
    element=tab.locator(selector)
    element.wait_for(state='visible',timeout=90000)
    element.scroll_into_view_if_needed(timeout=90000) if selector.startswith('#routeList') else None
    r=element.bounding_box(timeout=90000)
    assert r and r['width']>1 and r['height']>1,(selector,r)
    x,y=r['x']+r['width']/2,r['y']+r['height']/2
    if mobile:tab.touchscreen.tap(x,y)
    else:tab.mouse.click(x,y)
   wait=lambda x,arg=None:tab.wait_for_function(x,arg=arg,timeout=80000)
   tab.goto(html);assert tab.locator('meta[name=build-version]').get_attribute('content')==os.getenv('PT_BUILD_VERSION','30.2')
   go('#enter');go('#routeList [data-scene='+sid+']')
   cue='v28-'+sid
   wait('a=>__putianQA().mode==="walk" && __putianQA().sceneId===a[0] && __putianQA().sceneMusic.active===a[1]',[sid,cue])
   if sparse:tab.evaluate('window.renderOnce()')
   q=tab.evaluate('__putianQA()')
   assert q['grounded'] and q['low']==mobile and tab.locator('#jump').is_visible()==mobile and tab.locator('#jumpStatus').count()==0,(sid,kind,q)
   tab.evaluate("""()=>{window.trace=[];window.recordBGM=()=>{const q=__putianQA();window.trace.push([q.mode,q.sceneMusic.active,q.sceneMusic.gain,bgmStarts])};recordBGM();setInterval(recordBGM,64)}""")
   go('#air');wait('()=>__putianQA().mode==="tour"');go('#airPause');tab.wait_for_timeout(230)
   assert tab.locator('#airPause').get_attribute('aria-pressed')=='true'
   go('#airPause');tab.wait_for_timeout(230);go('#air');wait('()=>__putianQA().mode==="walk"')
   trace=tab.evaluate('()=>{recordBGM();return trace}')
   assert trace and {r[0] for r in trace}>={'walk','tour'} and all(r[1]==cue and r[2]>.02 and r[3]==1 for r in trace),trace
   assert not issues,issues
   row={'artifact':hashlib.sha256(Path('quality/anchor-proof/index.html').read_bytes()).hexdigest(),'scene':sid,'device':kind,'renderMode':'one-keyframe' if sparse else 'every-frame','frame':q['triangles'],'dialogs':len(q['actions']),'doors':len(q['doors']),'bgmTraceSamples':len(trace),'issues':issues}
   res.append(row);print(json.dumps(row,ensure_ascii=False),flush=True)
   ctx.close()
 b.close()
(out/('release-smoke-'+'-'.join(scenes)+'.json')).write_text(json.dumps(res,ensure_ascii=False,indent=2))
