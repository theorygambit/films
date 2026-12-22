import sys,subprocess,json,os,time
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # the project folder
os.makedirs(ROOT+"/out",exist_ok=True)
def page(pw,i):
    br=pw.chromium.launch();pg=br.new_page(viewport={"width":1080,"height":1350});pg.on("pageerror",lambda e:print("JSERR",e));pg.on("console",lambda m:print("LOG",m.text) if m.type=="error" else None)
    pg.goto("file://"+ROOT+"/src/scene.html");pg.wait_for_function("window.READY===true");pg.wait_for_timeout(300)
    pg.evaluate(f"startScene(SCENES[{i}],{i},OFF[{i}])");return br,pg
if __name__=="__main__":
    mode=sys.argv[1];i=int(sys.argv[2])
    with sync_playwright() as pw:
        br,pg=page(pw,i)
        if mode=="stills":
            for s in sys.argv[3:]:
                pg.evaluate("t=>setT(t)",float(s));pg.screenshot(path=f"{ROOT}/out/s{i+1}_{float(s):06.2f}.png")
        elif mode=="video":
            L=pg.evaluate(f"SCENES[{i}].L");n=round(L*30);tmp=f"{ROOT}/out/scene{i+1}.tmp.mp4"
            ff=subprocess.Popen(["ffmpeg","-y","-v","error","-f","image2pipe","-framerate","30","-c:v","mjpeg","-i","-","-c:v","libx264","-preset","veryfast","-crf","16","-pix_fmt","yuv420p","-r","30",tmp],stdin=subprocess.PIPE)
            t0=time.time()
            for f in range(n):
                pg.evaluate("t=>setT(t)",f/30);ff.stdin.write(pg.screenshot(type="jpeg",quality=92))
                if f%150==0:print(i+1,f,n,round(time.time()-t0),flush=True)
            ff.stdin.close();rc=ff.wait()
            if rc==0:os.rename(tmp,f"{ROOT}/out/scene{i+1}.mp4")
            json.dump(pg.evaluate("getSfx()"),open(f"{ROOT}/out/sfx{i+1}.json","w"))
        br.close()
