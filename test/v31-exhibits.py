"""Open both V31 gallery models via their normal interaction handlers."""
from v31_common import *
folder=OUT/'tables'
folder.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b=launch(pw)
    log=[]
    for phone in [False,True]:
        p=page(b,390 if phone else 1280,844 if phone else 800,phone,'economy' if phone else 'fine')
        mode='touch' if phone else 'desktop'
        for sid,title,steps in [('guanghua','拉出三种石工样块',2),('shaolin','翻看静姿图册',4)]:
            load(p,qa=True)
            routes(p,phone)
            visit(p,sid,phone)
            p.evaluate("""title=>{
                const a=__putianQA().actions.find(a=>a.title===title);
                if(!a)throw Error(title);
                const [x,y,z]=a.position;
                __putianAnchorProof({position:[x,y,z],look:[x,y-.48,z+1.14],second:155});
                // The normal movement test compares the floor height with the previous
                // tile, so check standing room from the right floor in the raised hall.
                if(!__putianBgmWalkPose([x,z]))throw Error("Standing room blocked");
                document.body.classList.remove('qa-hide-hud');
                document.querySelector('#play').style.visibility='';
            }""",title)
            p.wait_for_function('title=>__putianQA().interaction===title',arg=title,timeout=5500)
            actions=[]
            for j in range(steps+1):
                if j:
                    tap(p,'#interact',phone)
                    p.wait_for_timeout(1180)
                p.wait_for_timeout(200)
                label=p.evaluate('title=>__putianQA().actions.find(a=>a.title===title).label',title)
                actions.append(label)
                p.screenshot(path=folder/f'{sid}-{mode}-{j}.jpg',quality=91)
            assert actions[0]==actions[-1] and len(set(actions))==steps,actions
            log.append([sid,mode,actions])
            print(sid,mode,actions,flush=True)
            check(p)
        p.context.close()
    b.close()
    save(folder/'actions.json',log)
