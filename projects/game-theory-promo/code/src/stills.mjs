import {createRequire} from 'module';
const {chromium}=createRequire(import.meta.url)('playwright');
const BPM=124.17,B0=.2,tAt=b=>B0+b*60/BPM;
const bs=process.argv[2].split(',').map(Number);
const br=await chromium.launch(),pg=await br.newPage({viewport:{width:720,height:1280}});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+process.cwd()+'/out/promo.html');
await pg.evaluate(async()=>{await Promise.all([400,500,600,700,800].map(w=>document.fonts.load(w+' 40px Vazirmatn','نظریه A')));await document.fonts.ready;window.prep()});
for(const b of bs){const f=Math.round(tAt(b)*30);const r=await pg.evaluate(i=>{const x=window.frame(i);return {x,a:window.audit()}},f);
 if(r.a.length)console.log('b',b,r.a.join(' | '));
 await pg.screenshot({path:`out/st_${String(b).replace('.','_')}.png`});}
console.log('errors',errs.slice(0,5));await br.close();
