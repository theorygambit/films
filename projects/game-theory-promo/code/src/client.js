const FPS=30,BP=60/BPM,DUR=58.17,tAt=b=>B0+b*BP,beatAt=t=>(t-B0)/BP;
const SC=/*SCENES*/;
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),o3=x=>1-Math.pow(1-x,3),o4=x=>1-Math.pow(1-x,4),io=x=>x*x*(3-2*x);
const back=x=>{x-=1;return x*x*(2.6*x+1.6)+1};
const env=t=>{const b=beatAt(t);if(b<0)return 0;return Math.exp(-(b-Math.floor(b))*6)};
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const stage=$('#stage'),EL=SC.map(s=>document.getElementById('sc_'+s.id));
const FL=["Prisoner's Dilemma","Stag Hunt","Chicken Game","Nash Equilibrium","Trust Game","Ultimatum Game","Auctions","Signaling Games"].map(e=>TOPICS.find(t=>t.en===e));
let outer=null,inner=null;

window.prep=()=>{
 // fit pages like PageView
 $$('.pg').forEach(el=>{const m=el.querySelector('.main');if(!m)return;let f=1;for(let i=0;i<14&&m.scrollHeight>m.clientHeight+1&&f>.6;i++){f-=.04;el.style.setProperty('--fs',f)}});
 // show everything to measure
 EL.forEach(e=>e.style.visibility='hidden');
 $$('.scene>.kr').forEach(r=>{const w=$('.rw',r),mw=+r.dataset.mw;let fs=parseFloat(r.style.fontSize);const vis=r.closest('.scene');vis.style.visibility='visible';
  const W=w.getBoundingClientRect().width;if(W>mw){r.style.fontSize=(fs*mw/W*0.99)+'px'};vis.style.visibility='hidden'});
 // build scene
 const rg=$('.rings');for(let i=0;i<14;i++)rg.appendChild(document.createElement('i'));
 const fl=$('#flurry');FL.forEach((t,i)=>{const d=document.createElement('div');d.className='fl';d.innerHTML=`<div style="font-size:118px;font-weight:800;line-height:1.2;white-space:nowrap;display:inline-block">${t.fa}</div><div class="en" style="position:static;opacity:1;margin-top:8px;font-size:26px;letter-spacing:.24em">${t.en.toUpperCase()}</div>`;d.style.top='500px';fl.appendChild(d);
  const s=d.firstElementChild;$('#sc_build').style.visibility='visible';const W=s.getBoundingClientRect().width;if(W>540)s.style.fontSize=(118*540/W)+'px';$('#sc_build').style.visibility='hidden'});
 // ticker widths
 const tt=$$('.tt');window.TTW=tt.map(e=>{$('#sc_tick').style.visibility='visible';const w=e.scrollWidth;$('#sc_tick').style.visibility='hidden';return w});
};

function drawFig(f,t,s,e){
 const svg=f.firstElementChild;let q=e!==undefined?cl((t-tAt(e))/.2):0;
 f.style.opacity=(t>=s?1:0)*(1-q);
 const pulse=env(t),strong=Math.floor(beatAt(t)+.001)%2===0;
 svg.style.transform='scale('+(1+(t>=s+.4?pulse*(strong?.035:.018):0))+')';
 [...svg.children].forEach((c,i)=>{const p=o3(cl((t-s-i*.03)/.45));
  if(c.classList.contains('d')||c.classList.contains('fill')){c.style.opacity=p*(c.classList.contains('f')?.38:1);return}
  c.setAttribute('pathLength','1');c.style.strokeDasharray='1 1';c.style.strokeDashoffset=1-p;c.style.opacity=p<.02?0:(c.classList.contains('f')?.38:1);
  if(c.getAttribute('fill')&&c.getAttribute('fill')!=='none')c.style.fillOpacity=cl(p*1.6-.6)});
}
function words(sc,t,punch){
 const pe=env(t);
 $$('.wd',sc).forEach(w=>{
  const s=tAt(+w.dataset.b),a=w.dataset.a||'slam',e=w.dataset.e!==undefined?tAt(+w.dataset.e):1e9,in_=w.firstElementChild;
  const p=cl((t-s)/(a==='rise'?.32:.24));let op=1,tf='',itf='';
  if(t<s){w.style.opacity=0;return}
  if(a==='slam'){const k=1+.5*(1-o4(p));tf=`scale(${k}) translateY(${(1-p)*-18}px)`;op=cl(p*5)}
  else if(a==='rise'){itf=`translateY(${(1-o4(p))*112}%)`;op=1}
  else if(a==='drop'){tf=`translateY(${(1-back(p))*-90}px)`;op=cl(p*4)}
  if(w.classList.contains('pl')&&t<e){const sb=beatAt(t);tf+=` scale(${1+pe*.05})`}
  const q=cl((t-e)/.16);if(q>0){op*=1-q;tf+=` translateY(${-26*q}px)`}
  w.style.opacity=op;w.style.transform=tf;in_.style.transform=itf;});
}
function fade(el,t,b,e){const p=cl((t-tAt(b))/.22),q=e!==undefined?cl((t-tAt(e))/.18):0;el.style.opacity=cl(p*3)*(1-q);return p}
function enEl(sc,t){$$('.en[data-b]',sc).forEach(el=>{const s=tAt(+el.dataset.b),p=cl((t-s)/.35);const e=el.dataset.e!==undefined?cl((t-tAt(+el.dataset.e))/.15):0;
  el.style.opacity=cl(p*2.5)*(1-e);const base=el.classList.contains('wide')?.3:.16;el.style.letterSpacing=(base+(1-o3(p))*.35)+'em'})}
function halo(sc,t){const pe=env(t);$$('.halos circle',sc).forEach((c,i)=>{c.style.transformOrigin='0 0';c.style.transform='scale('+(1+pe*.045*(i+1)/3)+')'})}

const POSE={
 build(sc,t){const b=beatAt(t);
  $$('.rings i',sc).forEach((r,k)=>{const sb=k<8?16+k:24+(k-8)*.5;const u=(b-sb)/2.2;if(u<0||u>1){r.style.opacity=0;return}const d=60+o3(u)*1500;r.style.opacity=.55*(1-u);r.style.width=r.style.height=d+'px';r.style.left=(360-d/2)+'px';r.style.top=(560-d/2)+'px'});
  const ri=$('.riser i',sc);ri.style.width=(cl((b-16)/12)*100)+'%';
  const k=Math.floor((b-24)*2);$$('.fl',sc).forEach((d,i)=>{const on=k===i&&b>=24;const u=cl((b-24-i*.5)/.5);d.style.opacity=on?1:0;d.style.transform=`scale(${1+.18*(1-o4(cl(u*3)))})`;});
  // flurry hides rows
  return b>=24?(k%2?'paper':'night'):'paper'},
 cov(sc,t){const c=$('.bookcov',sc),s=tAt(28),p=cl((t-s)/.32);const sh=t>=s&&t<s+.22?(Math.sin((t-s)*90)*7*(1-(t-s)/.22)):0;
  c.style.opacity=t>=s?cl(p*6):0;c.style.transform=`translate(${sh}px,${-sh*.4}px) scale(${1+1.3*(1-o4(p))+(t>s+.3?env(t)*.025:0)}) rotate(${(1-o4(p))*-7}deg)`;halo(sc,t)},
 tick(sc,t){const b=beatAt(t),j=Math.floor((b-33)*2);
  $$('.tr',sc).forEach((r,i)=>{const p=cl((t-tAt(32.2)-i*.05)/.22);r.style.top=(i*104)+'px';r.style.opacity=p;r.style.transform=`translateY(${(1-o3(p))*30}px)`;
   const tt=$('.tt',r),W=TTW[i],v=[300,380,340,420,320,400][i],dt=Math.max(0,t-tAt(32)),dir=i%2?1:-1;
   const tx=dir<0?-(120*i+v*dt):-(W-720-120*i)+v*dt;tt.style.transform=`translateX(${tx}px)`;
   r.classList.toggle('hl',j>=0&&j%6===i)})},
 read(sc,t){const bk=$('#book'),s=tAt(40.0),p=cl((t-s)/.3);bk.style.opacity=cl(p*3);bk.style.transform=`scale(${.9+.1*back(p)+(p>=1?env(t)*.015:0)})`;
  const P=[0,1,2,3].map(i=>$('#p'+i)),lands=[43,44,45],d=.82*BP;let cur=0;lands.forEach((l,i)=>{if(t>=tAt(l))cur=i+1});
  if(inner){inner.end();inner=null}
  P.forEach((p,i)=>p.style.visibility=i===cur?'inherit':'hidden');
  if(cur<3){const nx=tAt(lands[cur]);if(t>nx-d){const u=cl((t-(nx-d))/d);inner=createTransition('curl');inner.begin({turning:P[cur],under:P[cur+1],deck:bk,width:420,height:630,direction:'forward'});inner.update(inner.span(420)*io(u))}}},
 grid(sc,t){const b=beatAt(t),part=Math.floor(b-48);
  $$('.cell',sc).forEach((c,i)=>{const r=Math.floor(i/6),k=i%6,p=cl((t-tAt(48)-(r*.02+k*.02))/.2);const lit=part>=0&&+c.dataset.p===part;
   c.style.opacity=p*(part>=0?(lit?1:.35):1);c.style.transform=`scale(${.4+.6*back(p)})`;c.classList.toggle('lit',lit)})},
 nash(sc,t){const b=beatAt(t);$('.riser2 i',sc).style.width=(cl((b-61.9)/2.1)*100)+'%';halo(sc,t)},
 dl(sc,t){$$('.dlwrap',sc).forEach((w,i)=>{const s=tAt(+w.dataset.b),p=cl((t-s)/.34);w.style.opacity=cl(p*4);w.style.transform=`translateX(${(1-back(p))*(i?-420:420)}px) scale(${1+(t>s+.3?env(t)*.02:0)})`})},
 lib(sc,t){const b=beatAt(t),ph=$('#phone',sc),scr=$('#scr',sc),p=cl((t-tAt(68))/.3);ph.style.opacity=cl(p*3);ph.style.transform=`translateY(${(1-o3(p))*60}px)`;
  const q=b>=73.7?'نش':b>=73?'ن':'';$('#q',sc).textContent=q;$('.ph',sc).style.display=q?'none':'';
  const mt=b>=73.7;let any=false;
  $$('.lib-part',sc).forEach(pt=>{let v=0;$$('li',pt).forEach(li=>{const on=!mt||li.dataset.q.toLowerCase().includes('نش')||li.dataset.q.toLowerCase().includes('nash');li.style.display=on?'':'none';if(on)v++;
    const row=$('.lib-row',li);row.style.background=mt&&on&&(Math.floor((b-73.7)*2)%2===0)?'var(--surface)':''});pt.style.display=v?'':'none';if(v)any=true});
  $('.empty',sc).style.display=any?'none':'';
  const toc=$('.contents',sc),S1=toc.offsetTop+$('.section-h',toc).offsetHeight-4;
  const u=io(cl((b-68.5)/3.5));scr.style.transform=`translateY(${-(S1*u+(mt?0:cl(b-72)*0))*1.5}px) scale(1.5)`;halo(sc,t)},
 theme(sc,t){const b=beatAt(t),d=$('#deck2',sc),p=cl((t-tAt(76))/.28);d.style.opacity=cl(p*3);d.style.transform=`scale(${.92+.08*back(p)+(p>=1?env(t)*.02:0)})`;
  return b<77?'white':b<78?'paper':'night'},
 resume(sc,t){const b=beatAt(t),r=$('.resume',sc),s=tAt(82),p=cl((t-s)/.3);r.style.opacity=cl(p*4);r.style.transform=`scale(${.8+.2*back(p)+(p>=1?env(t)*.02:0)})`;
  $('.meter i',sc).style.width=(cl((b-82)/2)*62)+'%';
  $$('.pp',sc).forEach((e,i)=>{const q=cl((t-tAt(82.4+i*.4))/.25);e.style.opacity=cl(q*3);e.style.transform=`scale(${.5+.5*back(q)})`});
  const bm=$('.bm',sc),u=cl((t-tAt(83))/.3);bm.style.opacity=cl(u*4);bm.style.transform=`scale(${.3+.7*back(u)}) rotate(${(1-u)*-20}deg)`},
 nums(sc,t){$$('.nm',sc).forEach(n=>{const s=tAt(+n.dataset.b),p=cl((t-s)/.26);n.style.opacity=cl(p*5);n.style.transform=`scale(${1+.6*(1-o4(p))})`;
  $('.big',n).textContent=fa(Math.round(+n.dataset.n*o3(cl((t-s)/.4))))})},
 cta(sc,t){const c=$('.cta',sc),s=tAt(99),p=cl((t-s)/.3);c.style.opacity=cl(p*4);c.style.transform=`scale(${.7+.3*back(p)+(p>=1?env(t)*.04:0)})`;
  const u=$('.url',sc),q=cl((t-tAt(100))/.3);u.style.opacity=cl(q*3);u.style.transform=`translateY(${(1-o3(q))*24}px)`;halo(sc,t)},
 outro(sc,t){const b=beatAt(t);$('#outfade',sc).style.opacity=cl((b-117.4)/2.4);const u=$('.url',sc),q=cl((t-tAt(109))/.4);u.style.opacity=cl(q*3);u.style.transform=`translateY(${(1-o3(q))*20}px)`;halo(sc,t)},
};
function pose(i,t){
 const sc=EL[i],s=SC[i];
 words(sc,t);enEl(sc,t);
 $$('.fig',sc).forEach(f=>drawFig(f,t,tAt(+f.dataset.b),f.dataset.e!==undefined?+f.dataset.e:undefined));
 $$('.ghost',sc).forEach(g=>{const p=cl((t-tAt(+g.dataset.b))/.3);g.style.opacity=cl(p*3);g.style.transform=`translateY(${(1-o3(p))*60}px) scale(${1+(1-o3(p))*.2})`});
 if(i&&s.id==='turn'||s.id==='hook'||s.id==='cd0')halo(sc,t);
 if(s.id.startsWith('t')&&s.id.length===2)halo(sc,t);
 const f=POSE[s.id];let th=s.theme;if(f){const r=f(sc,t);if(r)th=r}
 // beat punch in the drops
 const b0=s.b0,drop=(b0>=28&&b0<56)||(b0>=64&&b0<88)||(b0>=96&&b0<104);
 sc.style.transform=drop&&s.id!=='read'?`scale(${1+env(t)*(Math.floor(beatAt(t)+.001)%4===0?.018:.01)})`:'';
 sc.dataset.theme=th;return th;
}
const ENT=(k,u)=>{const e=o3(u),p=100*(1-e);return {r:`inset(0 0 0 ${p}%)`,l:`inset(0 ${p}% 0 0)`,u:`inset(${p}% 0 0 0)`,d:`inset(0 0 ${p}% 0)`,c:`circle(${e*820}px at 50% 50%)`}[k]};
window.frame=n=>{
 const t=n/FPS;if(outer){outer.end();outer=null}
 let cur=0;SC.forEach((s,i)=>{if(t>=tAt(s.b0))cur=i});
 const s=SC[cur],u=cl((t-tAt(s.b0))/.2),rev=cur>0&&s.enter&&u<1;
 EL.forEach((e,i)=>{e.style.visibility=i===cur||(rev&&i===cur-1)?'visible':'hidden';e.style.zIndex=i===cur?2:1;e.style.clipPath=''});
 if(rev)pose(cur-1,t);
 const th=pose(cur,t);
 if(rev)EL[cur].style.clipPath=ENT(s.enter,u);
 stage.dataset.theme=th;
 $('#prog i').style.width=(cl(t/DUR)*592)+'px';
 return {cur,rev};
};
// safe-space audit: visible words/figs must sit inside the frame and rows must not collide
window.audit=()=>{const out=[];const sc=EL.find(e=>e.style.visibility==='visible'&&e.style.zIndex==='2');const boxes=[];
 $$(':scope>.kr',sc).forEach((r,n)=>{const ws=$$('.wd',r).filter(w=>+w.style.opacity>.6);if(!ws.length)return;const rs=ws.map(w=>w.getBoundingClientRect());boxes.push({n:'row'+n+r.textContent.slice(0,8),x0:Math.min(...rs.map(a=>a.left)),x1:Math.max(...rs.map(a=>a.right)),y0:Math.min(...rs.map(a=>a.top)),y1:Math.max(...rs.map(a=>a.bottom))})});
 boxes.forEach((a,i)=>{if(a.x0<30||a.x1>690)out.push('margin '+a.n+' '+Math.round(a.x0)+','+Math.round(a.x1));boxes.slice(i+1).forEach(b=>{if(a.x0<b.x1&&b.x0<a.x1&&a.y0+14<b.y1&&b.y0+14<a.y1)out.push('hit '+a.n+' / '+b.n)})});return out};
