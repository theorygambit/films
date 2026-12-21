const C=window.CUES,stage=document.getElementById('stage');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
const E={out:t=>1-Math.pow(1-t,3),expo:t=>t>=1?1:1-Math.pow(2,-10*t),inout:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,back:t=>{const c=1.70158;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},lin:t=>t};
const p=(t,t0,d,e=E.out)=>e(clamp((t-t0)/d));
const NS='http://www.w3.org/2000/svg';
const UNIT='.kick,h1.title,.strip,.sec,h2,.deck,.figbox,figure.src,.flow,.call,.qbox,.chip,.note,.mist,.steps li,.source';
function collect(n,out){for(const c of n.children){if(c.matches(UNIT)||c.tagName==='P'||c.tagName==='TABLE')out.push(c);else collect(c,out)}}
function wrapWords(root){const ws=[];const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const parts=c.textContent.split(/(\s+)/);const f=document.createDocumentFragment();parts.forEach(s=>{if(!s)return;if(/^\s+$/.test(s))f.appendChild(document.createTextNode(s));else{const w=document.createElement('span');w.className='w';w.textContent=s;f.appendChild(w);ws.push(w)}});c.replaceWith(f)}else if(c.nodeType===1&&c.tagName!=='svg'&&!c.closest('svg'))walk(c)})};walk(root);return ws}
function words(el){return (el.textContent||'').trim().split(/\s+/).filter(Boolean).length}
const set=(e,o,y=0,x=0,s=1)=>{e.style.opacity=o;e.style.transform=(y||x||s!==1)?`translate(${x}px,${y}px) scale(${s})`:''};
function svgItems(svg){return [...svg.querySelectorAll('circle,path,rect,line,ellipse,polyline,text')].filter(e=>!e.closest('defs')&&!e.closest('marker'))}
function prepSvg(svg){const items=svgItems(svg);const rec=[];items.forEach(e=>{const isText=e.tagName==='text';const dash=e.getAttribute('stroke-dasharray');const fillA=e.getAttribute('fill');const stroked=!isText&&e.getAttribute('stroke')!=='none';const r={e,isText,dash,stroked,marker:e.getAttribute('marker-end'),filled:!isText&&fillA&&fillA!=='none'};
 if(r.stroked&&!dash&&!r.filled){e.setAttribute('pathLength','1');e.style.strokeDasharray='1 1.01'}
 if(r.filled||isText||(dash&&r.stroked)){e.style.transformBox='fill-box';e.style.transformOrigin='center'}
 rec.push(r)});return rec}
function applySvg(rec,t,a,d){const n=rec.length;rec.forEach((r,i)=>{const s=a+i*(d*.7/n),du=d*.3+.25;const u=p(t,s,du,E.inout);const e=r.e;
 if(r.isText||r.filled||(r.dash&&r.stroked)){e.style.opacity=u>0?clamp(u*2):0;if(r.filled&&!r.isText)e.style.transform=`scale(${.6+.4*E.back(clamp((t-s)/du))})`}
 else{e.style.strokeDashoffset=String(1-u);e.style.opacity=u<=.001?0:1}
 if(r.marker){if(u>=.97)e.setAttribute('marker-end',r.marker);else e.removeAttribute('marker-end')}})}
function flowDots(svg){const out=[];const paths=[...svg.querySelectorAll('path')].filter(e=>!e.closest('defs')&&!e.closest('marker'));
 const arrows=paths.filter(e=>e.getAttribute('marker-end'));const rose=paths.filter(e=>(e.getAttribute('stroke')||'').includes('rose')&&!e.getAttribute('marker-end')&&!e.getAttribute('fill-opacity')&&e.getAttribute('stroke-width'));
 const mk=(ps,rev)=>{if(!ps.length)return;const c=document.createElementNS(NS,'circle');c.setAttribute('r','4.5');c.setAttribute('class','dot');c.style.opacity=0;svg.appendChild(c);out.push({c,ps,rev,len:ps.map(q=>q.getTotalLength())})};
 arrows.forEach(a=>mk([a],false));if(rose.length)mk(rose.reverse(),true);return out}
function stepDots(fd,t,a,per){fd.forEach((f,k)=>{if(t<a){f.c.style.opacity=0;return}const u=((t-a)/per+k*.37)%1;const L=f.len.reduce((x,y)=>x+y,0);let s=u*L;let i=0;while(i<f.ps.length-1&&s>f.len[i]){s-=f.len[i];i++}
 const q=f.ps[i];const pt=q.getPointAtLength(f.rev?f.len[i]-s:s);f.c.setAttribute('cx',pt.x);f.c.setAttribute('cy',pt.y);f.c.style.opacity=clamp(Math.sin(Math.PI*u)*2)})}
// ---------- build every slide ----------
C.slides.forEach((S,i)=>{const w=document.createElement('div');w.innerHTML=window.SLIDES[i];const el=w.firstElementChild;stage.appendChild(el);S.el=el;
 const run=el.querySelector('.run'),foot=el.querySelector('.foot'),main=el.querySelector('main');const prog=document.createElement('i');prog.className='prog';run.appendChild(prog);S.prog=prog;S.dia=run.querySelector('.dia');
 const us=[];collect(main,us);const aud=S.lead,onsets=S.segs.map(s=>aud+s[0]);
 const U=us.map(u=>{const o={el:u,words:[],w:0,d:1};
  if(u.matches('h1.title')){o.k='title';o.words=wrapWords(u);o.w=6;o.d=1.6}
  else if(u.matches('.strip,.figbox')){o.k='fig';const sv=u.querySelector('svg');o.rec=prepSvg(sv);o.fd=flowDots(sv);o.w=14;o.d=2.0}
  else if(u.tagName==='TABLE'||u.matches('figure.src')){o.k='tbl';const tb=u.tagName==='TABLE'?u:u.querySelector('table');o.tb=tb;o.cells=[...tb.querySelectorAll('thead th,tbody th,tbody td')];o.tds=[...tb.querySelectorAll('tbody td')];o.rings=[...u.querySelectorAll('.ringed')];
   o.tds.forEach(td=>{const h=document.createElement('i');h.className='hf';td.appendChild(h);td._hf=h;const g=document.createElement('i');g.className='pg';td._pg=g;td.appendChild(g)});o.stable=o.tds.findIndex(td=>td.classList.contains('is-stable'));
   o.extra=u.matches('figure.src')?[...u.querySelectorAll('.srchead,figcaption,.srcline')]:[];o.extra.forEach(x=>o.words.push(...wrapWords(x)));o.w=16+o.words.length*.4;o.d=2.4}
  else if(u.matches('.flow')){o.k='flow';o.items=[...u.children];o.w=8;o.d=1.6}
  else if(u.matches('h2,.deck')){o.k='head';o.words=wrapWords(u);o.w=words(u)*.7+2;o.d=.5+words(u)*.11}
  else if(u.matches('.sec,.kick')){o.k='rise';o.w=1;o.d=.6}
  else if(u.tagName==='P'){o.k='words';o.words=wrapWords(u);o.w=words(u);o.d=clamp(.5+words(u)*.1,.7,3.4)}
  else{o.k='box';const t=[...u.querySelectorAll('h3,p')];t.forEach(x=>o.words.push(...wrapWords(x)));o.svgs=[...u.querySelectorAll('svg')].map(prepSvg);o.w=Math.max(3,o.words.length);o.d=clamp(.5+o.words.length*.09,.7,2.6)}
  o.t=0;return o});
 // schedule: units spread over the voice, all finished before the narration ends
 const endT=aud+S.dur-1.5,t0=Math.max(.3,aud-(aud>1?1.2:.1));const last=U[U.length-1];const tot=U.reduce((a,u)=>a+u.w,0);let cum=0,prev=t0-.5;
 const span=Math.max(2,endT-last.d-t0);
 U.forEach((u,k)=>{let s=t0+span*cum/tot;cum+=u.w;const near=onsets.filter(o=>o>=s-.7&&o<=s+.7).sort((a,b)=>Math.abs(a-s)-Math.abs(b-s))[0];if(near!==undefined&&near-.05>prev+.2)s=near-.05;if(s<prev+.18)s=prev+.18;u.t=s;prev=s});
 S.U=U;S.run=run;S.foot=foot;S.cells=[];S.endT=endT;
 // hop schedule for tables: frame visits the cells, lands on the stable one
 U.filter(u=>u.k==='tbl').forEach(u=>{const n=u.tds.length;u.hop=[];const a=u.t+u.d+.2;const seq=u.stable>=0?[...[0,1,2,3].filter(x=>x!==u.stable),u.stable]:[0,1,3,2];seq.forEach((c,j)=>u.hop.push({c,t:a+j*.8}));u.hopEnd=a+seq.length*.8})});
// ---------- time ----------
function setT(t){const tot=C.total;C.slides.forEach((S,i)=>{const lt=t-S.t0;const inT=p(t,S.t0-.0,.55,E.expo)*(i>0?1:1),outT=i<C.slides.length-1?p(t,S.t0+S.L-.1,.5,E.inout):0;
  const vis=lt>-.05&&lt<S.L+.6&&(outT<1||i===C.slides.length-1);S.el.style.display=vis?'block':'none';if(!vis)return;
  const a=i===0?1:inT;S.el.style.opacity=clamp(Math.min(i===0?1:inT*1.4,1-outT));S.el.style.transform=`translateX(${(1-a)*70-outT*70}px)`;
  const T=lt;
  S.prog.style.width=((t/tot)*100).toFixed(2)+'%';S.dia.style.transform=`rotate(45deg) scale(${1+.35*Math.max(0,Math.sin(t*3.2))})`;
  set(S.run,p(T,0,.5),0);S.foot&&set(S.foot,p(T,S.L-S.dur+.2,.6),0);
  S.U.forEach(u=>{const a=u.t,d=u.d,e=u.el;const g=p(T,a,.55,E.expo);
   switch(u.k){
    case'rise':set(e,g,(1-g)*22);break;
    case'title':{e.style.opacity=T>=a?1:0;u.words.forEach((w,j)=>{const s=a+j*.22;const q=p(T,s,.7,E.expo);set(w,clamp(q*2),(1-q)*60)});break}
    case'head':case'words':{e.style.opacity=T>=a-.01?1:0;const n=u.words.length;const rs=u.k==='head'?26:14;u.words.forEach((w,j)=>{const s=a+j*(d*.8/n);const q=p(T,s,.42,E.out);set(w,q,(1-q)*rs)});break}
    case'fig':set(e,p(T,a,.4),0);applySvg(u.rec,T,a,d);stepDots(u.fd,T,a+d,2.6);break;
    case'flow':{set(e,g,(1-g)*16);[...u.items].forEach((it,j)=>{const q=p(T,a+j*.3,.5,E.back);it.style.opacity=clamp(q*2)});break}
    case'tbl':{set(e,p(T,a,.3),0);u.cells.forEach((c,j)=>{const q=p(T,a+j*(d*.6/u.cells.length),.45,E.back);set(c,clamp(q*2),(1-clamp(q))*10)});u.words.forEach((w,j)=>{const q=p(T,a+.3+j*(d*.8/u.words.length),.4);set(w,q,(1-q)*10)});
     u.rings.forEach((r,j)=>{const q=p(T,a+d*.7+j*.4,.5,E.back);r.style.opacity=clamp(q*2);r.style.transform=`rotate(-3deg) scale(${1.4-.4*q})`});
     u.tds.forEach((td,ci)=>{let hf=0;if(u.hop){const h=u.hop;for(let j=0;j<h.length;j++){const s=h[j].t,en=j<h.length-1?h[j+1].t:1e9;const last=j===h.length-1&&u.stable>=0;if(T>=s&&T<en&&h[j].c===ci){hf=last?1:Math.min(1,(T-s)/.12)*(1-clamp((T-(en-.18))/.18))}}}
      td._hf.style.opacity=hf;if(u.stable===ci&&u.hop){const q=(T-u.hopEnd+.8)/1.0;td._pg.style.opacity=q>0&&q<1?1-q:0;td._pg.style.transform=`scale(${1+q*3})`}});break}
    default:{set(e,g,(1-g)*22);const n=u.words.length;u.words.forEach((w,j)=>{const s=a+.15+j*(d*.8/Math.max(1,n));const q=p(T,s,.4);set(w,q,(1-q)*10)});(u.svgs||[]).forEach(r=>applySvg(r,T,a+.1,.8))}
   }});
 })}
window.setT=setT;window.READY=false;document.fonts.ready.then(()=>{window.READY=true});
