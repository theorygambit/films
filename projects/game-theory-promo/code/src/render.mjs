import {createRequire} from 'module';
import {spawn} from 'child_process';
import fs from 'fs';
const {chromium}=createRequire(import.meta.url)('playwright');
const [a,b,name]=[+process.argv[2],+process.argv[3],process.argv[4]];
const br=await chromium.launch(),pg=await br.newPage({viewport:{width:720,height:1280}});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));
await pg.goto('file://'+process.cwd()+'/out/promo.html');
await pg.evaluate(async()=>{await Promise.all([400,500,600,700,800].map(w=>document.fonts.load(w+' 40px Vazirmatn','نظریه A')));await document.fonts.ready;window.prep()});
const tmp=`out/${name}.tmp.mp4`;
const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-framerate','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p',
 '-c:v','libx264','-preset','veryfast','-crf','18','-profile:v','high','-g','30','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-an',tmp],{stdio:['pipe','inherit','inherit']});
const bad={};
for(let i=a;i<b;i++){const st=await pg.evaluate(i=>{const s=window.frame(i);return {s,a:s.rev?[]:window.audit()}},i);
 for(const m of st.a){const k=`s${st.s.cur} ${m.replace(/ [\d,.-]+$/,'')}`;bad[k]??=i}
 const buf=await pg.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r))}
ff.stdin.end();const code=await new Promise(r=>ff.on('close',r));
if(code===0)fs.renameSync(tmp,`out/${name}.mp4`);
console.log(name,'exit',code,'audit',JSON.stringify(bad),'errors',errs.slice(0,3));await br.close();
