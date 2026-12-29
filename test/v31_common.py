"""Local Chromium checks for the Putian walk. Use CHROMIUM to override the browser."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys, os, time, json, base64
ROOT=Path(__file__).resolve().parents[1]
FIELD=os.getenv('PT_FIELD')=='1'
COAST=FIELD or os.getenv('PT_COAST')=='1'
NEXT=COAST or os.getenv('PT_NEXT')=='1'
OUT=ROOT/('quality/field' if FIELD else 'quality/coast' if COAST else 'quality/next' if NEXT else 'quality/v31')
OUT.mkdir(parents=True,exist_ok=True)
SCENES=('mazu','xinghua','guanghua','jiulihu','mulan','shaolin')
BROWSER=Path(os.getenv('CHROMIUM',r'C:\Program Files\Google\Chrome\Application\chrome.exe'))
def launch(pw):
    return pw.chromium.launch(executable_path=str(BROWSER) if BROWSER.is_file() else None,
        args=['--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-background-timer-throttling'])
def page(browser,width=1280,height=800,phone=False,profile='fine',reduce=True,offline=True):
    p=browser.new_page(viewport={'width':width,'height':height},is_mobile=phone,has_touch=phone,
        offline=offline,reduced_motion='reduce' if reduce else 'no-preference')
    p.set_default_timeout(65000)
    p.issues=[]
    p.remote=[]
    p.on('pageerror',lambda err:p.issues.append(str(err)))
    p.on('console',lambda msg:p.issues.append(msg.text[:1000]) if msg.type=='error' else None)
    p.on('request',lambda req:p.remote.append(req.url) if req.url.startswith(('http:','https:')) else None)
    p.add_init_script("localStorage.setItem('putian-render-profile',"+json.dumps(profile)+");")
    return p
def load(p,qa=False,old=False):
    f=('quality/base303/index.html' if old else 'quality/anchor-proof/index.html') if qa else ('dist/v30.3/index.html' if old else 'dist/coast/index.html' if COAST else 'dist/next/index.html' if NEXT else 'dist/index.html')
    if FIELD and not old:f='quality/field-proof/index.html' if qa else 'dist/field/index.html'
    p.goto((ROOT/f).as_uri())
    p.wait_for_function("window.__putianQA?.().mode==='province'")
    assert p.evaluate('!!window.__putianAnchorProof')==qa
    expected='30.3' if old else '31.3-preview' if FIELD else '31.2-preview' if COAST or qa else '31.1-preview' if NEXT else '31.0'
    if not old and not qa and not COAST:
        import hashlib
        stable='746fc40098152df65eaf39cd9afb389cb4a78507b8fe015ff9aeb40619b9816c'
        previous='916ff64c374508c730ca4466445a43157835553032e01150ab58fd28f2f648cd'
        if hashlib.sha256((ROOT/f).read_bytes()).hexdigest()!=(previous if NEXT else stable): expected='31.2-preview'
    assert p.locator('[name=build-version]').get_attribute('content')==expected
def phase(p,name):
    p.wait_for_function('name=>__putianQA().mode===name',arg=name)
def tap(p,selector,phone=False):
    if phone: p.tap(selector)
    else: p.click(selector)
def routes(p,phone=False):
    tap(p,'#enter',phone)
    phase(p,'routes')
def visit(p,site,phone=False,marker=False):
    tap(p,('.pin' if marker else '.route')+'[data-scene="'+site+'"]',phone)
    phase(p,'walk')
    assert p.evaluate('__putianQA().sceneId')==site
def back(p,phone=False):
    tap(p,'#backMap',phone)
    phase(p,'routes')
def check(p):
    assert not p.issues and not p.remote,(p.issues,p.remote)
def save(path,report):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(report,indent=2,ensure_ascii=False),encoding='utf8')
def write_picture(path,uri):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_bytes(base64.b64decode(uri.split(',',1)[1]))

def track_gpu(p):
    p.add_init_script("""(()=>{
    const proto=WebGL2RenderingContext.prototype,resources={};
    for(const key of ['Texture','Framebuffer','Renderbuffer','VertexArray','Buffer','Program']){
        const current=new WeakSet();
        resources[key]=0;
        for(const add of [true,false]){
            const k=(add?'create':'delete')+key,run=proto[k];
            proto[k]=function(...args){
                const res=run.apply(this,args);
                if(this.canvas?.closest?.('#stage')){
                    if(add&&res){current.add(res);resources[key]++}
                    if(!add&&current.delete(args[0]))resources[key]--;
                }
                return res;
            };
        }
    }
    window.retained=()=>({...resources,geometry:__putianQA().geometry})
    })()""")
