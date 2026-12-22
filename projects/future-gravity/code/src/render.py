import pathlib,sys,base64,subprocess,json,asyncio
from playwright.async_api import async_playwright
async def page(p):
    b=await p.chromium.launch(args=['--allow-file-access-from-files'])
    pg=await b.new_page(); errs=[]; pg.on('pageerror',lambda e:print('ERR',e))
    await pg.goto((pathlib.Path(__file__).resolve().parent/'scene.html').as_uri())
    await pg.evaluate("""async()=>{for(const w of [400,600,800])await document.fonts.load(w+' 40px Vz','سلام ۱');await document.fonts.load('44px Anton');await document.fonts.load('italic 40px "Crimson Text"');await document.fonts.load('500 20px "DM Sans"')}""")
    return b,pg
async def main():
    mode=sys.argv[1]
    async with async_playwright() as p:
        b,pg=await page(p)
        if mode=='stills':
            for t in map(float,sys.argv[2:]):
                d=await pg.evaluate(f"(render({t}),c.toDataURL('image/jpeg',.9))")
                open(f's_{t:06.1f}.jpg','wb').write(base64.b64decode(d.split(',')[1]))
        elif mode=='check':
            res=await pg.evaluate("""()=>{const out={};for(let t=0;t<DUR;t+=.25){render(t);let i=0;while(i<4&&t>=ST[i+1]-.35)i++;const u=t-ST[i];if(i>0&&u<.3)continue;
             const tx=BOXES.filter(b=>b.kind=='text');for(let a=0;a<BOXES.length;a++){const A=BOXES[a];if(A.kind=='text'){const moving=false;if(A.x0<50||A.x1>1030||A.y0<50||A.y1>1780)out['edge '+i+' '+A.id]=out['edge '+i+' '+A.id]||[u.toFixed(2),Math.round(A.x0),Math.round(A.x1),Math.round(A.y0),Math.round(A.y1)]}
              for(let b=a+1;b<BOXES.length;b++){const B=BOXES[b];if(A.kind!='text'&&B.kind!='text')continue;const ox=Math.min(A.x1,B.x1)-Math.max(A.x0,B.x0),oy=Math.min(A.y1,B.y1)-Math.max(A.y0,B.y0);
              if(ox>4&&oy>4){const k=i+' '+A.id+' × '+B.id;(out[k]=out[k]||[]).push(+u.toFixed(2))}}}}
             for(const k in out)if(k[0]!='e')out[k]=[out[k][0],out[k].at(-1),out[k].length];return out}""")
            for k,v in res.items():print(k,v)
        elif mode=='render':
            a,z,out=int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
            ff=subprocess.Popen(['ffmpeg','-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-vf','scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','medium','-crf','19','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',out],stdin=subprocess.PIPE)
            for f in range(a,z):
                d=await pg.evaluate(f"(render({f/30}),c.toDataURL('image/jpeg',.95))")
                ff.stdin.write(base64.b64decode(d.split(',')[1]))
            ff.stdin.close();ff.wait()
        elif mode=='info': print(await pg.evaluate("[DUR,ST]"))
        await b.close()
asyncio.run(main())
