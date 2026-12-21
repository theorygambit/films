import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
import render
from PIL import Image
ts=[float(x) for x in sys.argv[2:]]; name=sys.argv[1]
with sync_playwright() as pw:
    br,pg=render.open_page(pw); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    ims=[]
    for t in ts:
        try: render.shot(pg,t,f'/tmp/s_{t}.png')
        except Exception as e: errs.append(f'{t}: {e}')
        ims.append(Image.open(f'/tmp/s_{t}.png').convert('RGB'))
    br.close()
print('ERRORS',errs[:5])
w=360;h=640;cols=min(4,len(ims));rows=(len(ims)+cols-1)//cols;S=Image.new('RGB',(cols*w,rows*h))
for i,im in enumerate(ims): S.paste(im.resize((w,h)),((i%cols)*w,(i//cols)*h))
S.save(f'out/{name}.png')
