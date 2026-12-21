// Game Theory promo v2: 720x1280, 30 fps, 58.17 s. Every frame is a pure function of its number.
// Builds out/promo.html (all scenes + animation engine). Rendering is done by render.mjs.
// Run every script from the project root (the `code` folder): node src/build.mjs
import fs from 'fs';
import {stripTypeScriptTypes,createRequire} from 'module';
import {topics,html,find,art} from './lib.mjs';
import {markShapes,PALETTES,coverSvg} from '../game-theory-repo/src/design/brand.ts';
const R='./game-theory-repo/', css=f=>fs.readFileSync(R+'src/styles/'+f,'utf8');
const b64=w=>fs.readFileSync(`${R}public/fonts/Vazirmatn-${w}.woff`).toString('base64');
const book=JSON.parse(fs.readFileSync(R+'content/book.json'));
const iconSrc=fs.readFileSync(R+'src/ui/Icon.tsx','utf8');
const ICON=Object.fromEntries([...iconSrc.matchAll(/^\s+(\w+): "([^"]+)",?$/gm)].map(m=>[m[1],m[2]]));
const icon=(n,s=24,x='')=>`<svg class="icon ${x}" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${ICON[n]}"/></svg>`;

const tokens=css('tokens.css')
 .replace(/url\("..\/fonts\/Vazirmatn-(\w+).woff"\)/g,(_,w)=>`url(data:font/woff;base64,${b64(w)})`)
 .replace(':root {',':root, [data-theme="paper"] {').replaceAll(':root[data-theme="night"]','[data-theme="night"]').replaceAll(':root[data-theme="white"]','[data-theme="white"]');
const lib=f=>stripTypeScriptTypes(fs.readFileSync(R+'src/reader/'+f,'utf8')).replace(/^import .*$/gm,'').replace(/^export /gm,'');
const curlJs=lib('curlMath.ts')+lib('PageTransition.ts');

const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const T=s=>topics.find(t=>t.slug===s);
const partOf=n=>n<=12?0:n<=26?1:n<=49?2:3;
const mark=(theme,cls)=>`<svg class="mark ${cls}" viewBox="0 0 96 96">${markShapes(PALETTES[theme],4)}</svg>`;
const BPM=124.17,B0=0.2;

// ---------- building blocks ----------
// word row: words animate on their own beat. o: size,b,step,a,cls,e(exit beat),pulse,mw
let rid=0;
const row=(txt,y,size,b,o={})=>{
 const ws=txt.split(' '),step=o.step??.5,bs=o.bs;
 return `<div class="kr ${o.cls||''}" data-mw="${o.mw||600}" style="top:${y}px;font-size:${size}px;${o.st||''}"><div class="rw">${ws.map((w,i)=>
  `<span class="wd${o.pulse?' pl':''}${w[0]==='*'?' ac':''}" data-b="${bs?bs[i]:b+i*step}" data-a="${o.a||'slam'}"${o.e!==undefined?` data-e="${o.e}"`:''}><i class="in">${w.replace(/^\*/,'')}</i></span>`).join('')}</div></div>`};
const en=(txt,y,b,o={})=>`<div class="en ${o.cls||''}" data-b="${b}" ${o.e!==undefined?`data-e="${o.e}"`:''} style="top:${y}px;${o.st||''}">${txt}</div>`;
const hd=(l,r)=>`<div class="head"><span>${l}</span><span class="no">${r}</span></div>`;
const halos=y=>`<svg class="halos" viewBox="-360 -360 720 720" style="top:${y-360}px">${[130,190,255,325,400].map((r,i)=>`<circle r="${r}" style="opacity:${.34-i*.055}"/>`).join('')}</svg>`;
const figure=(slug,y,h,b,o={})=>`<div class="fig" style="top:${y}px;height:${h}px;${o.st||''}" data-b="${b}" ${o.e!==undefined?`data-e="${o.e}"`:''}>${art(slug).replace('class="ico"','class="ico draw"')}</div>`;
const mk=(theme,cls,y,h,b,e)=>`<div class="fig" style="top:${y}px;height:${h}px" data-b="${b}" ${e!==undefined?`data-e="${e}"`:''}>${mark(theme,'draw '+cls)}</div>`;

const pageHtml=(t,i)=>`<article class="pg" style="width:420px;height:630px;--u:${420/1080}px;--fs:1">
 <i class="tick tl"></i><i class="tick tr"></i><i class="tick bl"></i><i class="tick br"></i><div class="pg-in"><div class="safe${i?'':' cover'}">
 <div class="hd"><span class="series">نظریه بازی‌ها</span><span class="no">Game Theory / ${t.number}</span></div>${html(t.pages[i].main)}
 <div class="ft"><span class="count">${fa(i+1)} از ۴</span><span class="ticks">${[0,1,2,3].map(k=>`<i class="${k===i?'on':''}"></i>`).join('')}</span><span class="en">${t.titleEn}</span></div></div></div></article>`;

const cover=coverSvg({palette:'paper',titleFa:book.titleFa,titleEn:book.titleEn,tagline:book.subtitleFa,imprint:book.author}).replace(' width="1200" height="1800"','').replaceAll('gt-','cv-');

// ---------- scenes: [b0,b1,theme,enter,html] (beats) ----------
const S=[];
const add=(b0,b1,theme,enter,body,id)=>S.push({b0,b1,theme,enter,id:id||'s'+S.length,body});

// 1 hook (0-16)
add(0,16,'paper','',
 hd('نظریه بازی‌ها','Prologue')+halos(330)+mk('paper','m1',210,200,0,8)+
 row('اگه هرکس فقط',560,92,0,{cls:'h',e:7.7,step:1})+
 row('به فکر خودش باشه،',700,92,3,{cls:'h',e:7.7,step:.75,a:'rise'})+
 figure('prisoners-dilemma',250,420,8.1)+
 row('هر دو می‌بازن.',770,104,8,{cls:'h acc',pulse:1,step:.5})+
 en("PRISONER'S DILEMMA",910,10.5)+
 row('معمای زندانی',960,40,10.5,{cls:'sub',a:'rise'})+
 row('اینجا نظریه بازی‌ها شروع می‌شه.',1040,36,12.5,{cls:'sub',step:.4,mw:560}),'hook');

// 2 build (16-28)
add(16,28,'paper','',
 hd('نظریه بازی‌ها','Build')+
 `<div class="rings" data-b="16"></div>`+
 row('تصمیم‌هات',310,128,16,{cls:'h',e:23.6})+
 row('به تصمیمِ بقیه',500,104,18,{cls:'h',e:23.6,a:'rise',step:.5})+
 row('بستگی داره.',650,128,20,{cls:'h acc',e:23.6,pulse:1})+
 `<div id="flurry"></div>`+
 `<div class="riser"><i></i></div>`,'build');

// 3a cover slam (28-32)
add(28,32,'night','c',
 hd('نظریه بازی‌ها','Drop · 01')+halos(560)+en('GAME THEORY · ATELIER AURA',252,28.2,{cls:'wide'})+
 `<div class="bookcov" data-b="28">${cover}</div>`+
 row('راهنمای تصویری',900,70,29,{cls:'h'})+
 row('به زبان ساده',1000,100,30,{cls:'h acc',pulse:1}),'cov');

// 3b ticker (32-36)
const tk=[...topics].sort(()=>0).map(t=>t.titleFa);
const rowsT=Array.from({length:6},(_,r)=>{const items=[];for(let i=0;i<10;i++)items.push(tk[(r*7+i*5)%tk.length]);return items});
add(32,36,'paper','l',
 hd('نظریه بازی‌ها','Drop · 02')+
 row('از معمای زندانی',200,84,32,{cls:'h',step:.5})+
 row('تا تعادل نش',320,84,33,{cls:'h acc',step:.5})+
 `<div id="ticker">${rowsT.map((its,r)=>`<div class="tr" data-r="${r}"><div class="tt">${its.map(x=>`<span>${x}</span><b>◆</b>`).join('')}</div></div>`).join('')}</div>`,'tick');

// 3c four topic beats (36-40)
[['prisoners-dilemma','night'],['stag-hunt','paper'],['chicken','night'],['nash-equilibrium','paper']].forEach(([slug,th],i)=>{
 const t=T(slug),b=36+i;
 add(b,b+1,th,['r','u','l','c'][i],
  hd('نظریه بازی‌ها',`Topic / ${t.number}`)+halos(500)+`<div class="ghost" data-b="${b}">${fa(t.number)}</div>`+
  figure(slug,300,420,b-.2)+row(t.titleFa,820,104,b,{cls:'h',a:'slam',step:.12})+en(t.titleEn.toUpperCase(),960,b+.15),'t'+i)});

// 3d reader curl (40-48)
add(40,48,'paper','d',
 hd('نظریه بازی‌ها','Reader')+
 row('هر مبحث،',190,92,40,{cls:'h'})+row('چهار صفحه',310,92,41,{cls:'h acc',pulse:1})+
 `<div id="book" data-b="40">${[0,1,2,3].map(i=>`<div class="slot" id="p${i}">${pageHtml(T('prisoners-dilemma'),i)}</div>`).join('')}</div>`+
 row('ورق بزن، مثل کتابِ واقعی.',1112,34,45.5,{cls:'sub',step:.35,mw:560}),'read');

// 3e grid of 48 by part (48-52)
const partNames=book.parts;
add(48,52,'night','c',
 hd('نظریه بازی‌ها','Contents')+
 partNames.map((p,i)=>row(p.titleFa,220,100,48+i,{cls:'h'+(i%2?' acc':''),e:48+i+.92,a:i%2?'rise':'slam'})+en(p.titleEn.toUpperCase(),330,48+i+.1,{e:48+i+.92})).join('')+
 `<div id="grid">${topics.map((t,i)=>`<div class="cell" data-p="${partOf(t.number)}" style="left:${(5-i%6)*96}px;top:${Math.floor(i/6)*74}px">${art(t.slug)}</div>`).join('')}</div>`,'grid');

// 3f stacked words (52-56)
add(52,56,'paper','r',
 hd('نظریه بازی‌ها','Features')+
 row('فارسی',240,124,52,{cls:'h'})+row('راست‌به‌چپ',430,124,53,{cls:'h',a:'rise'})+
 row('بدون اینترنت',620,116,54,{cls:'h',step:.25})+row('روی صفحه‌ی خانه',810,92,55,{cls:'h acc',a:'rise',pulse:1,step:.2})+
 row('مثل یه اپ واقعی.',990,40,55.5,{cls:'sub',step:.15}),'feat');

// 4 break: Nash (56-64)
add(56,64,'paper','c',
 hd('نظریه بازی‌ها','Equilibrium')+halos(470)+figure('nash-equilibrium',250,440,56.3)+
 row('تعادل نش',770,110,57,{cls:'h acc',pulse:1,step:.5})+
 row('جایی که هیچ‌کس با عوض‌کردنِ انتخابش',935,36,59,{cls:'sub',step:.25,mw:620})+
 row('سود نمی‌کنه.',1000,64,61,{cls:'h',a:'rise'})+`<div class="riser2"><i></i></div>`,'nash');

// 5a downloads (64-68)
const dl=(b,ico,h,t,small,y)=>`<div class="dlwrap" data-b="${b}" style="top:${y}px"><a class="dl"><span class="ic">${icon('download',34)}</span><b>${h}</b><span>${t}</span><small>${small}</small></a></div>`;
add(64,68,'night','l',
 hd('نظریه بازی‌ها','Downloads')+
 dl(64,'', 'EPUB','برای کتاب‌خوان‌ها و اپ «کتاب‌ها»ی آیفون؛ راست‌به‌چپ و با متن قابل بزرگ‌کردن','نسخه‌ی ۳',250)+
 dl(66,'','PDF چاپی','قطع A5 افقی؛ هر برگ دو صفحه، سیاه روی سفید، آماده‌ی چاپ','نسخه‌ی ۳',640)+
 row('بخون، یا چاپ کن.',1040,66,67,{cls:'h acc',step:.4}),'dl');

// 5b library UI (68-76)
const hero=`<section class="hero"><div class="hero-cover" role="img">${cover}</div><div class="hero-text"><p class="eyebrow">${book.titleEn} · ${book.author}</p><h1>${book.titleFa}</h1><p class="desc">${book.descriptionFa}</p>
 <dl class="facts"><div><dt>مبحث</dt><dd>${fa(topics.length)}</dd></div><div><dt>صفحه</dt><dd>${fa(topics.length*4)}</dd></div><div><dt>زبان</dt><dd>فارسی</dd></div></dl>
 <a class="btn primary">${icon('book')}<span>شروع خواندن</span></a></div></section>`;
const lab=t=>fa(t.number)+(t.suffix?({A:'الف',B:'ب'}[t.suffix]||t.suffix):'');
const toc=book.parts.map((p,pi)=>({p,ts:topics.filter(t=>partOf(t.number)===pi)})).map(({p,ts},pi)=>`<div class="lib-part" data-p="${pi}"><h3><span class="pn">${fa(pi+1)}</span><span>${p.titleFa}</span><em>${p.titleEn}</em></h3><ul>${ts.map(t=>`<li data-q="${t.titleFa} ${t.titleEn}"><a class="lib-row"><b>${lab(t)}</b><span class="names"><span class="fa">${t.titleFa}</span><span class="en">${t.titleEn}</span></span><span class="pips small">${[0,1,2,3].map(()=>'<i></i>').join('')}</span>${icon('chevron',18,'go')}</a></li>`).join('')}</ul></div>`).join('');
const libUi=`<main class="library"><header class="lib-bar"><div class="brand"><svg viewBox="0 0 96 96" style="width:30px;height:30px">${markShapes(PALETTES.paper,5).replaceAll(PALETTES.paper.ink,'var(--fg)').replaceAll(PALETTES.paper.accent,'var(--accent)')}</svg><span>نظریه بازی‌ها</span></div><button class="icon-btn">${icon('text')}</button></header>${hero}
 <section class="downloads"><h2 class="section-h"><span>نسخه‌های دانلودی</span></h2><div class="dl-grid"><a class="dl">${icon('download')}<b>EPUB</b><span>برای کتاب‌خوان‌ها و اپ «کتاب‌ها»ی آیفون</span></a><a class="dl">${icon('download')}<b>PDF چاپی</b><span>قطع A5 افقی؛ آماده‌ی چاپ</span></a></div></section>
 <section class="contents"><h2 class="section-h"><span>فهرست مباحث</span></h2><label class="search">${icon('search',20)}<span id="q" class="qtext"></span><span class="ph">جستجو در مباحث…</span></label><p class="empty" style="display:none">مبحثی پیدا نشد.</p>${toc}</section></main>`;
add(68,76,'paper','u',
 hd('نظریه بازی‌ها','Library')+
 row('همه‌ی مباحث، *یک‌جا.',190,84,68,{cls:'h',e:71.8,bs:[68,69,70]})+
 row('جستجو کن.',190,84,72,{cls:'h acc'})+
 `<div id="phone" data-b="68"><div id="scr">${libUi}</div></div>`,'lib');

// 5c themes (76-80)
add(76,80,'white','r',
 hd('نظریه بازی‌ها','Appearance')+
 row('روشن',190,110,76,{cls:'h',e:76.95})+row('کاغذی',190,110,77,{cls:'h',e:77.95})+row('شبانه',190,110,78,{cls:'h acc',e:79.95})+
 `<div id="deck2" data-b="76"><div class="slot2">${pageHtml(T('nash-equilibrium'),1)}</div></div>`+
 row('هر جور راحتی.',1112,40,79,{cls:'sub',step:.4}),'theme');

// 5d resume (80-84)
add(80,84,'paper','c',
 hd('نظریه بازی‌ها','Progress')+
 row('همون‌جا که موندی،',200,86,80,{cls:'h',step:.5})+row('ادامه بده.',320,110,81,{cls:'h acc',pulse:1})+
 `<div class="resume" data-b="82"><a class="btn primary">${icon('book')}<span>ادامه‌ی خواندن</span><small>معمای زندانی · صفحه ${fa(3)}</small></a>
  <div class="meter"><i></i></div>
  <div class="pipsrow">${[0,1,2,3].map(i=>`<div class="pp" data-i="${i}"><span class="pips small">${[0,1,2,3].map(k=>`<i class="${k<=i?'on':''}"></i>`).join('')}</span><b>${fa(i+1)}</b></div>`).join('')}</div></div>`+
 `<div class="bm" data-b="83">${icon('bookmark',120)}</div>`,'resume');

// 5e numbers (84-88)
const nums=[[topics.length,'مبحث'],[topics.length*4,'صفحه'],[3,'حالتِ نمایش'],[2,'نسخه‌ی دانلودی']];
add(84,88,'night','u',
 hd('نظریه بازی‌ها','Numbers')+
 `<div id="nums">${nums.map(([n,l],i)=>`<div class="nm" data-b="${84+i}" data-n="${n}"><div class="big">${fa(0)}</div><div class="lab">${l}</div></div>`).join('')}</div>`,'nums');

// 6 your turn (88-96)
add(88,92,'paper','c',
 hd('نظریه بازی‌ها','Interlude')+halos(500)+mk('paper','m2',330,300,88)+
 row('نوبت *توئه.',720,170,88,{cls:'h',bs:[88,90],pulse:1}),'turn');
// countdown scenes
[['آماده؟',92,'paper',128],['۳',93,'night',420],['۲',94,'paper',420],['۱',95,'night',420]].forEach(([w,b,th,sz],i)=>
 add(b,b+1,th,['r','l','u','d'][i],hd('نظریه بازی‌ها',i?'Countdown':'Interlude')+row(w,sz>200?470:560,sz,b,{cls:'h'+(i==3?' acc':'')})+(i?'':en('READY?',720,b+.3)),'cd'+i));

// 7 CTA (96-104)
add(96,104,'night','c',
 hd('نظریه بازی‌ها','Read now')+halos(300)+mk('night','m3',170,220,96.2)+
 row('همین حالا',420,132,96,{cls:'h',pulse:1})+row('شروع کن.',610,168,97,{cls:'h acc',pulse:1})+
 `<div class="cta" data-b="99"><a class="btn primary">${icon('book')}<span>شروع خواندن</span></a></div>`+
 `<div class="url" data-b="100" style="top:960px">theorygambit.github.io/gameTheory</div>`+
 row('نسخه‌ی وب · EPUB · PDF',1040,28,101,{cls:'sub',step:.4}),'cta');

// 8 outro (104-120)
add(104,120,'paper','',
 hd('نظریه بازی‌ها','Game Theory')+halos(420)+mk('paper','m4',250,320,104)+
 row('نظریه بازی‌ها',700,112,105,{cls:'h',a:'rise',pulse:1})+en('GAME THEORY',830,106,{cls:'big'})+
 row('هر مبحث، چهار صفحه',930,38,107,{cls:'sub',step:.4})+
 `<div class="url" data-b="109" style="top:1020px">theorygambit.github.io/gameTheory</div>`+
 en('ATELIER AURA',1084,110.5,{cls:'wide small'})+`<div id="outfade"></div>`,'outro');

// ---------- styles ----------
const style=`${tokens}${css('base.css')}${css('page.css')}${css('reader.css')}${css('library.css')}
[data-theme="paper"],[data-theme="white"],[data-theme="night"]{color:var(--fg)}
*{margin:0;padding:0;box-sizing:border-box}
html,body,#stage{width:720px;height:1280px;overflow:hidden}
body{direction:rtl}
#stage{position:relative;isolation:isolate;font-family:var(--font);background:var(--bg);overflow:hidden}
.scene{position:absolute;inset:0;overflow:hidden;direction:rtl;color:var(--fg);visibility:hidden;
 background:radial-gradient(600px 420px at 50% -6%,rgb(255 255 255/var(--light)),transparent 70%),var(--bg)}
.scene::before{content:"";position:absolute;inset:0;background:radial-gradient(circle,rgb(var(--ink-rgb)/.17) 1.3px,transparent 1.7px) 0 0/36px 36px;-webkit-mask:linear-gradient(#000,transparent 75%)}
.scene>*{position:absolute}
.head{position:absolute;top:84px;left:64px;right:64px;display:flex;justify-content:space-between;align-items:center;font-size:24px;font-weight:500;color:var(--fg-2);border-bottom:1px solid var(--hairline);padding-bottom:12px}
.head .no,.en,.url{direction:ltr;letter-spacing:.16em;text-transform:uppercase}
.head .no{font-size:18px;color:var(--fg-3)}
.kr{position:absolute;left:0;width:720px;display:flex;justify-content:center;line-height:1.3}
.rw{display:flex;gap:.26em;white-space:nowrap}
.wd{display:inline-block;opacity:0;will-change:transform}
.kr.h .wd{font-weight:800;letter-spacing:-.01em}.kr.sub .wd{font-weight:500;color:var(--fg-2)}
.kr.acc .wd,.wd.ac{color:var(--accent)}
.wd .in{display:inline-block;font-style:normal}
.wd[data-a="rise"]{overflow:hidden;padding:.14em .04em .26em;margin:-.14em -.04em -.26em}
.en{position:absolute;left:0;width:720px;text-align:center;font-size:25px;font-weight:600;color:var(--accent);opacity:0}
.en.wide{font-size:22px;letter-spacing:.3em}.en.big{font-size:40px}.en.small{font-size:20px;color:var(--fg-3)}
.url{position:absolute;left:0;width:720px;text-align:center;font-size:29px;font-weight:600;color:var(--fg);text-transform:none;letter-spacing:.04em;opacity:0}
.halos{position:absolute;left:0;width:720px;height:720px;fill:none;stroke:var(--accent);stroke-width:1.4}
.fig{position:absolute;left:84px;width:552px;display:flex;align-items:center;justify-content:center;opacity:0}
.fig .ico{width:552px;height:414px;stroke-width:4;overflow:visible}
.fig .ico *{vector-effect:none}.fig .ico .d{stroke-dasharray:11 13}
.mark{overflow:visible}.mark.m1{width:200px;height:200px}.mark.m2{width:300px;height:300px}.mark.m3{width:220px;height:220px}.mark.m4{width:320px;height:320px}
[data-theme="night"] .ico .fill{stroke:none}
.rings{left:0;top:0;width:720px;height:1280px}
.rings i{position:absolute;left:360px;top:560px;width:60px;height:60px;margin:0;border:2px solid var(--accent);border-radius:50%;opacity:0}
.riser{left:64px;right:64px;top:1130px;height:6px;background:var(--hairline-strong)}
.riser i{position:absolute;right:0;top:0;bottom:0;width:0;background:var(--accent)}
.riser2{left:64px;right:64px;top:1100px;height:4px;background:var(--hairline-strong)}.riser2 i{position:absolute;right:0;top:0;bottom:0;width:0;background:var(--accent)}
#flurry{left:0;top:0;width:720px;height:1280px}
#flurry .fl{position:absolute;left:0;width:720px;text-align:center;opacity:0}
.bookcov{left:210px;top:330px;width:300px;height:450px;box-shadow:var(--shadow);background:var(--bone);opacity:0}
.bookcov svg{display:block;width:100%;height:100%}
.bookcov::after{content:"";position:absolute;inset:0;background:linear-gradient(to left,rgb(0 0 0/.22),rgb(0 0 0/.02) 3.5%,rgb(255 255 255/.18) 4.5%,transparent 9%)}
#ticker{left:0;top:470px;width:720px;height:640px;overflow:hidden}
.tr{position:absolute;left:0;width:720px;height:96px;overflow:hidden;direction:ltr}
.tt{position:absolute;top:0;white-space:nowrap;display:flex;align-items:center;gap:36px;font-size:64px;font-weight:800;height:96px;direction:rtl;color:var(--fg);will-change:transform}
.tt b{font-size:26px;color:var(--accent);font-weight:400}
.tr.hl .tt{color:var(--accent)}
.tr.hl{background:rgb(var(--accent-rgb)/.12)}
.ghost{left:0;top:230px;width:720px;text-align:center;font-size:420px;font-weight:800;line-height:1;color:transparent;-webkit-text-stroke:2px var(--hairline-strong);opacity:0}
#book{left:150px;top:420px;width:420px;height:630px;isolation:isolate;overflow:hidden;box-shadow:var(--shadow);background:var(--bg);opacity:0}
.slot{position:absolute;inset:0;visibility:hidden}
#grid{left:72px;top:420px;width:576px;height:592px}
.cell{position:absolute;width:96px;height:72px;display:flex;align-items:center;justify-content:center;opacity:0}
.cell .ico{width:88px;height:66px;stroke-width:1.7}
.cell.lit{background:rgb(var(--accent-rgb)/.2);outline:1px solid var(--accent)}
.dlwrap{left:60px;width:600px;opacity:0}
.dlwrap .dl{width:340px;transform:scale(1.76);transform-origin:top right;display:grid;position:relative;margin-right:0}
.dlwrap{height:360px}
.dlwrap .dl{background:var(--bg-raised)}
.dlwrap .dl b{font-size:30px;white-space:nowrap}
.dlwrap .dl small{display:none}
#phone{left:90px;top:300px;width:540px;height:830px;overflow:hidden;border:1.5px solid var(--hairline-strong);border-radius:6px;box-shadow:var(--shadow);background:var(--bg);opacity:0}
#scr{position:absolute;left:0;top:0;width:360px;transform:scale(1.5);transform-origin:top left;direction:rtl;will-change:transform}
#scr .hero-cover{width:230px}#scr .library{min-height:0;padding-bottom:40px;width:360px}
#scr .lib-bar{position:relative}
.qtext{flex:1;min-height:40px;display:flex;align-items:center;font-size:17px;color:var(--fg)}
.ph{position:absolute;font-size:17px;color:var(--fg-3);margin-inline-start:36px}
.hero-cover svg{display:block}
#deck2{left:150px;top:420px;width:420px;height:630px;box-shadow:var(--shadow);opacity:0}
.slot2{position:absolute;inset:0}
.resume{left:90px;width:540px;top:500px;opacity:0}
.resume .btn{width:100%;min-height:88px;font-size:26px;gap:16px}.resume .btn small{font-size:17px}
.resume .meter{height:4px;margin-top:24px}.resume .meter i{width:0}
.pipsrow{display:flex;justify-content:space-between;margin-top:56px}
.pp{display:flex;flex-direction:column;align-items:center;gap:12px;opacity:0}
.pp .pips i{width:14px;height:3px}.pp .pips i.on{height:5px}.pp b{font-size:26px;color:var(--accent)}
.bm{left:300px;top:850px;width:120px;height:120px;color:var(--accent);opacity:0}
#nums{left:0;top:200px;width:720px;height:880px}
.nm{position:absolute;width:300px;height:380px;text-align:center;opacity:0}
.nm:nth-child(1){right:48px;top:0}.nm:nth-child(2){left:48px;top:0}.nm:nth-child(3){right:48px;top:440px}.nm:nth-child(4){left:48px;top:440px}
.nm .big{font-size:210px;font-weight:800;line-height:1.1;color:var(--fg)}.nm:nth-child(2) .big,.nm:nth-child(3) .big{color:var(--accent)}
.nm .lab{font-size:38px;font-weight:600;color:var(--fg-2);border-top:2px solid var(--fg);padding-top:14px;margin:0 20px}
.cta{left:110px;width:500px;top:810px;opacity:0}.cta .btn{width:100%;min-height:96px;font-size:34px}
#outfade{left:0;top:0;width:720px;height:1280px;background:var(--bg);opacity:0;z-index:50}
#prog{position:absolute;left:64px;right:64px;top:1192px;height:3px;background:var(--hairline);z-index:30}
#prog i{position:absolute;right:0;top:-1px;height:5px;width:0;background:var(--accent)}
#prog em{position:absolute;top:10px;font-style:normal;font-size:15px;letter-spacing:.2em;color:var(--fg-3);direction:ltr}
.tk{position:absolute;width:24px;height:24px;border:0 solid var(--hairline-strong);z-index:30}
.tk.tl{top:36px;left:36px;border-width:2px 0 0 2px}.tk.tr{top:36px;right:36px;border-width:2px 2px 0 0}
.tk.bl{bottom:36px;left:36px;border-width:0 0 2px 2px}.tk.br{bottom:36px;right:36px;border-width:0 2px 2px 0}
.curl-layer .scene{width:720px;height:1280px}`;

const client=fs.readFileSync(new URL('./client.js',import.meta.url),'utf8').replace('/*SCENES*/',JSON.stringify(S.map(s=>({b0:s.b0,b1:s.b1,theme:s.theme,enter:s.enter,id:s.id}))));
fs.mkdirSync('out',{recursive:true});
const topicList=JSON.stringify(topics.map(t=>({fa:t.titleFa,en:t.titleEn,n:t.number})));
fs.mkdirSync('out',{recursive:true});fs.writeFileSync('out/promo.html',`<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><style>${style}</style><body><div id="stage" data-theme="paper">${S.map(s=>`<section class="scene" id="sc_${s.id}" data-theme="${s.theme}">${s.body}</section>`).join('')}<div id="prog"><i></i></div><i class="tk tl"></i><i class="tk tr"></i><i class="tk bl"></i><i class="tk br"></i></div><script>const BPM=${BPM},B0=${B0},TOPICS=${topicList};${curlJs}${client}</script>`);
console.log('scenes',S.length,'bytes',fs.statSync('out/promo.html').size);
