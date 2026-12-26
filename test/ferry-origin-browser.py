"""Real UI and original runtime; one WebGL keyframe, no device networking claims."""
import json, math, os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
mode=os.environ.get("FERRY_MODE","fixed")
html=Path(os.environ.get("FERRY_HTML","quality/anchor-proof/index.html")).resolve().as_uri()
receipt=[]
with sync_playwright() as p:
 from v31_common import launch
 b=launch(p)
 for typ,method in ([("desktop","walk")] if mode=="before" else [("desktop","walk"),("desktop","seated-button"),("touch","button"),("desktop","normal-crossing")]):
  touch=typ=="touch";w,h=(393,720) if touch else (930,580)
  ctx=b.new_context(offline=True,viewport={"width":w,"height":h},device_scale_factor=.65,is_mobile=touch,has_touch=touch,reduced_motion="reduce")
  ctx.add_init_script("""localStorage.setItem('putian-render-profile','economy');
    for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
      const fn=WebGL2RenderingContext.prototype[k];WebGL2RenderingContext.prototype[k]=function(...a){if(window.renderOne)return fn.apply(this,a);};
    }
    const RAF=requestAnimationFrame.bind(window);window.steps=0;window.useClock=false;
    let sharedTime=performance.now();RAF(function step(t){window.steps++;sharedTime=window.useClock?sharedTime+45:t; RAF(step);});
    window.requestAnimationFrame=cb=>RAF(t=>cb(window.useClock?sharedTime:t));
    window.oneFrame=()=>new Promise(r=>requestAnimationFrame(()=>{window.renderOne=true;requestAnimationFrame(()=>{window.renderOne=false;r()})}));
  """)
  t=ctx.new_page(); errs=[];t.on("pageerror",lambda e:errs.append(str(e)));t.on("console",lambda e:errs.append(e.text) if e.type=="error" else None)
  def wait(exp):t.wait_for_function(exp,timeout=75000,polling=100)
  def hit(s):
   el=t.locator(s);el.wait_for(state="visible",timeout=75000); r=el.bounding_box();assert r,s
   x,y=r["x"]+r["width"]/2,r["y"]+r["height"]/2
   (t.touchscreen.tap if touch else t.mouse.click)(x,y)
  state=lambda:t.evaluate("__putianTransitProof()")
  def board():
   assert t.evaluate("__putianTransitStreetPose()")
   wait("(__putianQA().interaction||'').includes('忠湄轮渡')")
   if touch:hit("#interact")
   else:t.keyboard.press("e")
   wait("__putianTransitProof().phase==='cabin'")
  t.goto(html,wait_until="domcontentloaded",timeout=90000)
  hit("#enter");wait("__putianQA().mode==='routes'");hit('#routeList [data-scene=mazu]')
  wait("__putianQA().mode==='walk'&&__putianQA().grounded&&__putianQA().sceneMusic.active==='v28-mazu'")
  t.evaluate("useClock=true")
  board(); before=state(); assert before["progress"]==0 and before["leg"]==0
  assert not before["pointerLocked"],before
  if method=="walk":
   # Rotate via real drag with the same pointer handler a visitor uses.
   c=t.locator("#ptJourney22 canvas").bounding_box(); x,y=c["width"]*.84,c["height"]*.54
   target=round(before["player"]["yaw"]/(2*math.pi))*2*math.pi
   dx=(before["player"]["yaw"]-target)/.0043
   t.mouse.move(x,y);t.mouse.down();t.mouse.move(x+dx,y,steps=8);t.mouse.up()
   assert abs(state()["player"]["yaw"]-target)<.06,state()["player"]
   t.keyboard.down("w")
   if mode=="before":
    wait("__putianTransitProof().player.z<-13.25")
    t.wait_for_timeout(430);t.keyboard.up("w")
    assert state()["active"] and state()["phase"]=="cabin" and state()["player"]["z"]<-13.25,state()
    print("REPRO original: user can walk to the end of the ramp but remains in cabin",flush=True)
    ctx.close();break
   try:wait("['origin-exit','closed'].includes(__putianTransitProof().phase)")
   finally:t.keyboard.up("w")
  elif method=="seated-button":
   wait("__putianTransitProof().seatTargets.length>0")
   t.keyboard.press("r");wait("__putianTransitProof().seated")
   assert "湄洲码头" in t.locator('#ptJourney22 [data-t=leave]').inner_text()
   hit('#ptJourney22 [data-t=leave]')
  elif method=="button":
   assert "湄洲码头" in t.locator('#ptJourney22 [data-t=leave]').inner_text()
   hit('#ptJourney22 [data-t=leave]')
  else:
   wait("__putianTransitProof().seatTargets.length>0")
   t.keyboard.press("r");wait("__putianTransitProof().seated");t.keyboard.press("e")
   wait("__putianTransitProof().phase==='travel'&&!document.querySelector('#ptJourney22 [data-t=action]').disabled")
   t.keyboard.press("e");wait("__putianTransitProof().phase==='arrived'")
   assert "文甲码头" in t.locator('#ptJourney22 [data-t=action]').inner_text()
   t.keyboard.press("e");wait("__putianTransitProof().phase==='port-walk'")
   t.keyboard.press("e");wait("__putianTransitProof().phase==='station'&&__putianTransitProof().step.line==='361'")
   receipt.append({"case":method,"endsAt":"文甲 361 站","pageErrors":errs});assert not errs
   print(json.dumps(receipt[-1],ensure_ascii=False),flush=True);ctx.close();continue
  wait("!__putianTransitProof().active&&__putianQA().mode==='walk'&&__putianQA().sceneId==='mazu'")
  assert not errs,errs
  wait("(__putianQA().interaction||'').includes('忠湄轮渡')")
  # Re-board directly from the returned curb. Do not reposition the visitor.
  if touch:hit("#interact")
  else:t.keyboard.press("e")
  wait("__putianTransitProof().phase==='cabin'")
  assert state()["leg"]==0 and state()["progress"]==0
  assert not errs,errs
  receipt.append({"case":method,"input":typ,"returnedTo":"湄洲原码头","canReboard":True,"pageErrors":errs})
  print(json.dumps(receipt[-1],ensure_ascii=False),flush=True)
  ctx.close()
 b.close()
if mode!="before":
 out=Path('quality/v31/ferry');out.mkdir(exist_ok=True,parents=True)
 (out/'ferry-origin-browser.json').write_text(json.dumps(receipt,ensure_ascii=False,indent=2),encoding='utf8')
