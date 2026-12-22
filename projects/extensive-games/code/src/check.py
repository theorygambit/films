import sys,json,os
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # the project folder
JS="""()=>{
const vis=e=>e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true,opacityProperty:true})&&parseFloat(getComputedStyle(e).opacity)>.25;
const R=[];
const tight=e=>{const ws=[...e.querySelectorAll('.w')].filter(w=>parseFloat(getComputedStyle(w).opacity)>.25&&getComputedStyle(w).visibility!=='hidden');const r=document.createRange();if(e.querySelector('.w')){if(!ws.length)return null;let a=1e9,b=1e9,c2=-1e9,d=-1e9;ws.forEach(w=>{const q=w.getBoundingClientRect();a=Math.min(a,q.left);b=Math.min(b,q.top);c2=Math.max(c2,q.right);d=Math.max(d,q.bottom)});return {l:a,t:b,r:c2,b:d}}r.selectNodeContents(e);const rs=[...r.getClientRects()].filter(x=>x.width>2);if(!rs.length)return null;let a=1e9,b=1e9,c=-1e9,d=-1e9;rs.forEach(x=>{a=Math.min(a,x.left);b=Math.min(b,x.top);c=Math.max(c,x.right);d=Math.max(d,x.bottom)});return {l:a,t:b,r:c,b:d}};
const txs=[...document.querySelectorAll('.tx')].filter(vis).map(e=>({e,r:tight(e),k:'t'})).filter(o=>o.r);
const sol=[...document.querySelectorAll('[data-s],.disc,.chip,.tile,.card,.dia')].filter(vis).map(e=>{const b=e.getBoundingClientRect();return {e,r:{l:b.left,t:b.top,r:b.right,b:b.bottom},k:'s'}}).filter(o=>o.r.r-o.r.l>4);
const hit=(a,b,p=2)=>a.l<b.r-p&&a.r>b.l+p&&a.t<b.b-p&&a.b>b.t+p;
const rel=(a,b)=>a.e===b.e||a.e.contains(b.e)||b.e.contains(a.e);
for(let i=0;i<txs.length;i++){const a=txs[i];
 // safe frame
 if(window.__t>3.2&&(a.r.l<48||a.r.r>1032||a.r.t<40||a.r.b>1320))R.push(['safe',a.e.textContent.slice(0,20),Math.round(a.r.l),Math.round(a.r.r),Math.round(a.r.t),Math.round(a.r.b)]);
 for(let j=i+1;j<txs.length;j++){const b=txs[j];if(!rel(a,b)&&hit(a.r,b.r,a.e.parentElement===b.e.parentElement?60:3))R.push(['tt',a.e.textContent.slice(0,16),b.e.textContent.slice(0,16)])}
 for(const s of sol){if(!rel(a,s)&&hit(a.r,s.r,3))R.push(['ts',a.e.textContent.slice(0,16),(s.e.className+'').slice(0,12)+':'+s.e.textContent.slice(0,10)])}}
for(let i=0;i<sol.length;i++)for(let j=i+1;j<sol.length;j++){const a=sol[i],b=sol[j];if(!rel(a,b)&&!/disc/.test(a.e.className+b.e.className)&&hit(a.r,b.r,3))R.push(['ss',(a.e.className+'').slice(0,10)+':'+a.e.textContent.slice(0,8),(b.e.className+'').slice(0,10)+':'+b.e.textContent.slice(0,8)])}
return R}"""
if __name__=="__main__":
    i=int(sys.argv[1]);step=float(sys.argv[2]) if len(sys.argv)>2 else .25
    with sync_playwright() as pw:
        br=pw.chromium.launch();pg=br.new_page(viewport={"width":1080,"height":1350});pg.goto("file://"+ROOT+"/src/scene.html");pg.wait_for_function("window.READY===true");pg.wait_for_timeout(300)
        pg.evaluate(f"startScene(SCENES[{i}],{i},OFF[{i}])");L=pg.evaluate(f"SCENES[{i}].L");t=1.0;seen={}
        while t<L-1.0:
            pg.evaluate("t=>{window.__t=t;setT(t)}",t)
            for r in pg.evaluate(JS):
                k=json.dumps(r,ensure_ascii=False);seen.setdefault(k,[]).append(round(t,2))
            t+=step
        for k,v in seen.items():print(f"S{i+1}",k,v[0],'..',v[-1],len(v))
        if not seen:print(f"S{i+1} clean")
        br.close()
