const W=1080,H=1350,LEAD=.7;
const stage=document.getElementById('stage');
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const EA={lin:t=>t,out:t=>1-Math.pow(1-t,3),out5:t=>1-Math.pow(1-t,5),in:t=>t*t*t,io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,expo:t=>t>=1?1:1-Math.pow(2,-10*t),
 back:t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},elastic:t=>t<=0?0:t>=1?1:Math.pow(2,-9*t)*Math.sin((t*10-.75)*2.0944)+1};
// extrusion text-shadow stack (3D type)
(()=>{let a=[],b=[];for(let n=1;n<=14;n++){a.push(`${n*.55}px ${n*.8}px 0 #1d232a`);b.push(`${n*.55}px ${n*.8}px 0 #6b2447`)}
 a.push('10px 34px 46px rgba(0,0,0,.75)');b.push('10px 34px 46px rgba(0,0,0,.75)','0 0 40px rgba(196,82,127,.45)');
 document.documentElement.style.setProperty('--ext',a.join(','));document.documentElement.style.setProperty('--extr',b.join(','))})();
let SC=null;
function mk(tag,cls,parent,html,css){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null&&html!=='')e.innerHTML=html;if(css)for(const k in css){const v=css[k];e.style[k]=(typeof v==='number'&&!/opacity|zIndex|fontWeight|lineHeight|flex/.test(k))?v+'px':v}
 if(parent)parent.appendChild(e);return e}
function tw(e,t0,d,props,ease='out'){if(!e._tr){e._tr={};SC.tracked.add(e)}const f=typeof ease==='function'?ease:EA[ease];
 for(const p in props){const [a,b]=props[p];(e._tr[p]=e._tr[p]||[]).push({t0,d:Math.max(d,.0001),a,b,e:f});e._tr[p].sort((x,y)=>x.t0-y.t0)}return e}
function applyEl(e,t){const T=e._tr;const v={x:0,y:0,r:0,s:1,sx:1,sy:1,o:1,b:0,cl:1,cv:1,dr:null,u:null,cs:null};
 for(const p in T){const arr=T[p];let val=arr[0].a;for(const k of arr){if(t>=k.t0)val=k.a+(k.b-k.a)*k.e(clamp((t-k.t0)/k.d));else break}v[p]=val}
 const st=e.style;
 if(e instanceof SVGElement){if(v.dr!==null){st.strokeDashoffset=String(1-clamp(v.dr))}st.opacity=v.o;return}
 st.transform=`translate(${v.x.toFixed(2)}px,${v.y.toFixed(2)}px) rotate(${v.r.toFixed(3)}deg) scale(${(v.s*v.sx).toFixed(4)},${(v.s*v.sy).toFixed(4)})`;
 st.opacity=v.o.toFixed(3);st.visibility=v.o<.004?'hidden':'visible';
 const bf=e._bf||'';const fl=(v.b>.05?`blur(${v.b.toFixed(1)}px) `:'')+bf;if(fl!==e._lf){st.filter=fl;e._lf=fl}
 if(v.cl<1||v.cv<1)st.clipPath=`inset(${((1-v.cv)*100).toFixed(2)}% 0 0 ${((1-v.cl)*100).toFixed(2)}%)`;else if(e._hadclip){st.clipPath='none'}
 if(T.cl||T.cv)e._hadclip=1;
 if(v.u!==null)st.setProperty('--u',v.u.toFixed(3));
 if(v.cs!==null)st.setProperty('--cs',v.cs.toFixed(2));
}
// ---------- pieces ----------
function pieceSVG(side,type,tone){const raw=window.PIECES[side][type];const W_=side==='w';const fill=tone==='r'?'url(#gR)':W_?'url(#gW)':'url(#gB)';
 const out=tone==='r'?'#2a0b19':W_?'#0a0c0e':'#c3cbcf';const det=tone==='r'?'#5a1a36':W_?'#3d3f40':'#8f9aa1';
 const s=raw.replace(/fill="#808080"/g,`fill="${fill}"`).replace(/stroke="#808080"/g,`stroke="${out}"`).replace(/stroke="#505050"/g,`stroke="${det}"`).replace(/stroke="#ececec"/g,`stroke="${det}"`);
 return `<svg class="pcs" viewBox="0 0 45 45">${s}</svg>`}
function pieceEl(par,side,type,x,y,size,tone,glow){const e=mk('div','abs',par,pieceSVG(side,type,tone),{left:x,top:y,width:size,height:size});e.style.translate='-50% -50%';if(glow)e.firstChild.classList.add('g');return e}
// ---------- text ----------
function words(par,list,x,y,w,fs,o={}){ // list: strings or [str,cls]
 const e=mk('div','tx '+(o.cls||'c')+(o.wrap?' wrap':''),par,'',{left:x,top:y,width:w,fontSize:fs,fontWeight:o.fw||900,lineHeight:o.lh||1.18,color:o.color||''});
 e._w=[];list.forEach((it,i)=>{const [s,c]=Array.isArray(it)?it:[it,''];const sp=mk('span','w '+(c||'')+(o.ext?' ext':''),e,s);e._w.push(sp);if(i<list.length-1)e.appendChild(document.createTextNode(' '))});
 return e}
function tx(par,s,x,y,w,fs,o={}){return mk('div','tx '+(o.cls||'c')+(o.wrap?' wrap':''),par,s,{left:x,top:y,width:w,fontSize:fs,fontWeight:o.fw||700,lineHeight:o.lh||1.3,color:o.color||''})}
// ---------- fx ----------
function hit(t,amp,sfx='boom',g=1){SC.hits.push([t,amp]);if(sfx)SC.sfx.push([t,sfx,g])}
function sfx(t,type,g=1){SC.sfx.push([t,type,g])}
function ring(t,x,y,r,o={}){const e=mk('div','ring',SC.cam,'',{left:x,top:y,width:100,height:100});e.style.translate='-50% -50%';tw(e,0,.001,{o:[0,0]},'lin');tw(e,t,o.d||.7,{s:[.1,r/50],o:[.9,0]},'out');if(o.c){e.style.borderColor=o.c}return e}
function sparks(t,x,y,n,spread=160,life=.8,seed=1){for(let i=0;i<n;i++){const r=(Math.sin(seed*91.7+i*12.9898)*43758.5453)%1,r2=(Math.sin(seed*13.1+i*78.233)*12543.2)%1;
 const a=(i/n)*6.283+Math.abs(r)*.9,d=spread*(.5+Math.abs(r2));const sz=4+Math.abs(r)*7;const e=mk('div','spark',SC.cam,'',{left:x,top:y,width:sz,height:sz*(1.5+Math.abs(r2)*2)});e.style.translate='-50% -50%';tw(e,0,.001,{o:[0,0]},'lin');
 tw(e,t,life,{x:[0,Math.cos(a)*d],y:[0,Math.sin(a)*d+30],o:[1,0],s:[1,.2],r:[a*57.3+90,a*57.3+90]},'out');}}
function flash(t,peak=.5,d=.35){tw(SC.flash,t,.04,{o:[0,peak]},'lin');tw(SC.flash,t+.04,d,{o:[peak,0]},'out')}
function pulse(e,t,amp=.12,d=.4){tw(e,t,d*.3,{s:[1,1+amp]},'out');tw(e,t+d*.3,d*.7,{s:[1+amp,1]},'io')}
// slam-in entrance for words container
function slam(e,t,o={}){const ws=e._w||[e];ws.forEach((w,i)=>{const s=t+i*(o.gap||.13);tw(w,s,o.d||.42,{s:[o.from||2.4,1],o:[0,1],y:[o.dy||-60,0],b:[o.b===undefined?10:o.b,0]},'out5');tw(w,s,.05,{o:[0,1]},'lin');if(o.shake)hit(s+.1,o.shake,i===0?'boom':null);if(o.cs)tw(e,s,.5,{cs:[o.cs,0]},'out')})}
function rise(e,t,o={}){const ws=e._w||[e];ws.forEach((w,i)=>{const s=t+i*(o.gap||.09);tw(w,s,o.d||.5,{y:[o.dy||36,0],o:[0,1]},'out');if(o.blur)tw(w,s,o.d||.5,{b:[8,0]},'out')})}
function underline(e,t,i=0){const w=e._w?e._w[i]:e;w.classList.add('und');tw(w,t,.5,{u:[0,1]},'out5')}
function out(e,t,d=.4,o={}){tw(e,t,d,{o:[1,0],y:[0,o.y||-30],b:[0,o.b||6]},'in')}
// ---------- backgrounds ----------
function bg(opts={}){const c=SC.cam;
 const g=mk('div','abs',c,'',{inset:0,left:0,top:0,width:W,height:H,background:`radial-gradient(650px 520px at ${opts.gx||78}% ${opts.gy||10}%,rgba(196,82,127,.24),transparent 70%),radial-gradient(900px 700px at 20% 85%,rgba(124,136,145,.12),transparent 70%),linear-gradient(180deg,#0b0d10,#08090b 60%)`});
 const fw=mk('div','floorwrap',c,'',{top:opts.fy||760,height:H-(opts.fy||760)+40});const fl=mk('div','floor',fw);fl.style.opacity=.9;SC.floor=fl;
 // highlighted squares on floor (last-move glow)
 SC.fsq=[];(opts.sq||[[3,5],[4,6]]).forEach(([a,b])=>{const q=mk('div','fsq',fl,'',{left:1460+a*360-360,top:b*360});SC.fsq.push(q)});
 // ghost giant piece bleeding off-frame
 if(opts.ghost){const [side,type,gx,gy,gs,rot]=opts.ghost;const ge=mk('div','ghost',c,pieceSVG(side,type,'r'),{left:gx,top:gy,width:gs,height:gs});ge.style.transform=`rotate(${rot}deg)`;ge.style.opacity=.1;SC.ghostEl=ge}
 if(opts.huge){const [ht,hx,hy,hs,hr]=opts.huge;const he=mk('div','abs',c,ht,{left:hx,top:hy,fontSize:hs,fontWeight:900,lineHeight:1,whiteSpace:'nowrap',direction:'rtl',color:'transparent',webkitTextStroke:'2.5px rgba(229,138,169,.2)'});he.style.webkitTextStroke='2.5px rgba(229,138,169,.2)';he._r=hr;he._x=hx;SC.hugeEl=he}
 // ticker band
 if(opts.band){const [txt,by,rot,fs]=opts.band;const bb=mk('div','bandbg',c,'',{left:-200,width:1480,top:by-fs*.8,height:fs*1.6});bb.style.transform=`rotate(${rot}deg)`;
  const bt=mk('div','band',bb,Array(8).fill(txt).join(' &nbsp;◆&nbsp; '),{left:0,top:fs*.2,fontSize:fs});SC.bandT=bt;SC.bandW=bt}
 return g}
// ---------- tree ----------
const REL={O:[-350,240],I:[220,240],F:[70,450],A:[370,450]};
function labelPos(x1,y1,x2,y2,hw,hh,side){const mx=(x1+x2)/2,my=(y1+y2)/2;let dx=x2-x1,dy=y2-y1;const L=Math.hypot(dx,dy);dx/=L;dy/=L;let nx=-dy,ny=dx;if(side<0){nx=-nx;ny=-ny}
 const off=Math.abs(nx)*hw+Math.abs(ny)*hh+16;return [mx+nx*off,my+ny*off]}
function tree(p){ // p:{cx,cy,k,r,fs,pay:{O,F,A}, at:{...}}
 const k=p.k||1,r=p.r||50,fs=p.fs||30,c=p.par||SC.cam;const T={n:{},l:{},e:{},lb:{},pos:{}};
 T.pos.C=[p.cx,p.cy];for(const q in REL)T.pos[q]=[p.cx+REL[q][0]*k,p.cy+REL[q][1]*k];
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('width',W);svg.setAttribute('height',H);svg.style.cssText='position:absolute;left:0;top:0;overflow:visible';c.appendChild(svg);T.svg=svg;
 const ld=Math.round(r*.42);
 const edges=[['CO','C','O',r,ld,'بیرون',1],['CI','C','I',r,r,'ورود',-1],['IF','I','F',r,ld,'جنگ',1],['IA','I','A',r,ld,'کوتاه‌آمدن',-1]];
 edges.forEach(([id,a,b,ra,rb,lab,side])=>{const [x1,y1]=T.pos[a],[x2,y2]=T.pos[b];const L=Math.hypot(x2-x1,y2-y1),ux=(x2-x1)/L,uy=(y2-y1)/L;
  const sx=x1+ux*(ra+6),sy=y1+uy*(ra+6),ex=x2-ux*(rb+8),ey=y2-uy*(rb+8);
  const mkp=(st,w,filt)=>{const pa=document.createElementNS('http://www.w3.org/2000/svg','path');pa.setAttribute('d',`M${sx} ${sy}L${ex} ${ey}`);pa.setAttribute('pathLength','1');pa.setAttribute('fill','none');pa.setAttribute('stroke',st);pa.setAttribute('stroke-width',w);pa.setAttribute('stroke-linecap','round');pa.style.strokeDasharray='1 1';pa.style.strokeDashoffset='1';if(filt)pa.style.filter=filt;svg.appendChild(pa);return pa};
  const base=mkp('rgba(230,227,218,.55)',Math.max(2.5,4.2*k));const glow=mkp('#e58aa9',Math.max(4,7*k),'drop-shadow(0 0 8px rgba(229,138,169,.9))');
  glow.style.opacity=0;SC.tracked.add(glow);glow._tr={dr:[{t0:0,d:1,a:0,b:0,e:EA.lin}],o:[{t0:0,d:1,a:0,b:0,e:EA.lin}]};
  const hw=(lab.length*fs*.27)+12,hh=fs*.8;const [lx,ly]=labelPos(x1,y1,x2,y2,hw,hh,side);
  const lb=mk('div','lbl',c,lab,{left:lx,top:ly,fontSize:fs*.86,fontWeight:700});lb.style.translate='-50% -50%';lb.style.opacity=0;
  T.e[id]={base,glow,ex,ey,sx,sy};T.lb[id]=lb;SC.tracked.add(base);base._tr={dr:[{t0:0,d:1,a:0,b:0,e:EA.lin}],o:[{t0:0,d:.001,a:0,b:0,e:EA.lin}]}});
 [['C','w','p'],['I','b','k']].forEach(([id,side,ty])=>{const [x,y]=T.pos[id];const d=mk('div','disc',c,'',{left:x-r,top:y-r,width:2*r,height:2*r});const pw=mk('div','abs',d,pieceSVG(side,ty),{left:r*.1,top:r*.06,width:r*1.8,height:r*1.8});d._pc=pw;T.n[id]=d;d.style.opacity=0;});
 [['O',p.pay.O],['F',p.pay.F],['A',p.pay.A]].forEach(([id,pay])=>{const [x,y]=T.pos[id];const dd=Math.round(ld*1.35);
  const di=mk('div','dia',c,'',{left:x-dd/2,top:y-dd/2,width:dd,height:dd});di.style.transform='rotate(45deg)';
  const ch=mk('div','chip',c,`<b>${pay[0]}</b><s>,</s><i>${pay[1]}</i>`,{left:x,top:y+ld+fs*.95,height:fs*1.7,minWidth:fs*3.3,padding:`0 ${fs*.5}px`,fontSize:fs*1.05});ch.style.translate='-50% -50%';
  const wrap=mk('div','abs',c,'',{left:0,top:0});T.l[id]={dia:di,chip:ch,x,y,dd};di.style.opacity=0;ch.style.opacity=0});
 // helper reveals
 T.show=(t0,o={})=>{const g=o.gap||.35;let t=t0;
  const e=(id,tt)=>{tw(T.e[id].base,tt,.45,{dr:[0,1]},'io');tw(T.e[id].base,tt,.001,{o:[0,1]},'lin');tw(T.lb[id],tt+.25,.4,{o:[0,1],y:[8,0]},'out')};
  const nd=(id,tt)=>{const n=T.n[id];tw(n,tt,.55,{o:[0,1],s:[1.4,1]},'back');tw(n,tt,.05,{o:[0,1]},'lin');ring(tt+.34,T.pos[id][0],T.pos[id][1],r*1.9);sparks(tt+.34,T.pos[id][0],T.pos[id][1]+r*.6,8,r*1.8,.6,tt);hit(tt+.34,5,'clack')};
  const lf=(id,tt)=>{const L=T.l[id];tw(L.dia,tt,.45,{o:[0,1],s:[.1,1]},'back');tw(L.chip,tt+.15,.4,{o:[0,1],y:[14,0]},'out')};
  if(o.only){return}
  nd('C',t);t+=g;e('CO',t);e('CI',t);t+=g*.9;lf('O',t);nd('I',t+.1);t+=g*1.1;e('IF',t);e('IA',t);t+=g*.9;lf('F',t);lf('A',t+.12);return t+.5};
 return T}
function glowEdge(T,id,t0,d=.5,keep=true,tOut){const g=T.e[id].glow;const tr=g._tr;tr.dr=[{t0,d,a:0,b:1,e:EA.io}];tr.o=[{t0,d:.01,a:0,b:1,e:EA.lin}];if(tOut!==undefined)tr.o.push({t0:tOut,d:.4,a:1,b:keep?.0:0,e:EA.lin})}
function token(t0,pts,o={}){const sp=o.speed||900;const e=mk('div','abs',SC.cam,'',{left:0,top:0,width:o.sz||34,height:o.sz||34,borderRadius:'50%',background:'radial-gradient(circle at 35% 30%,#fff,#f3b3c9 40%,#c4527f)',boxShadow:'0 0 34px rgba(229,138,169,.95),0 14px 16px -4px rgba(0,0,0,.8)'});e.style.translate='-50% -50%';
 let t=t0;tw(e,t0-.2,.2,{o:[0,1],x:[pts[0][0],pts[0][0]],y:[pts[0][1],pts[0][1]]},'out');
 for(let i=1;i<pts.length;i++){const d=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1])/sp;tw(e,t,d,{x:[pts[i-1][0],pts[i][0]],y:[pts[i-1][1],pts[i][1]]},'io');t+=d}
 if(!o.stay)tw(e,t+.05,.3,{o:[1,0],s:[1,2.2]},'out');return [e,t]}
// X and O marks (theory-gambit marks)
function markX(t,x,y,sz,col='#e6e3da',par){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width',sz);s.setAttribute('height',sz);s.setAttribute('viewBox','0 0 100 100');s.style.cssText=`position:absolute;left:${x-sz/2}px;top:${y-sz/2}px;overflow:visible;filter:drop-shadow(0 6px 8px rgba(0,0,0,.8))`;(par||SC.cam).appendChild(s);
 [['M14 14L86 86',0],['M86 14L14 86',.18]].forEach(([d,dl])=>{const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);p.setAttribute('pathLength','1');p.setAttribute('stroke',col);p.setAttribute('stroke-width',11);p.setAttribute('stroke-linecap','round');p.setAttribute('fill','none');p.style.strokeDasharray='1 1';p.style.strokeDashoffset='1';s.appendChild(p);SC.tracked.add(p);p._tr={};tw(p,0,.001,{o:[0,0]},'lin');tw(p,t+dl,.001,{o:[0,1]},'lin');tw(p,t+dl,.22,{dr:[0,1]},'out')});return s}
function markO(t,x,y,sz,col='#e58aa9',par){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width',sz);s.setAttribute('height',sz);s.setAttribute('viewBox','0 0 100 100');s.style.cssText=`position:absolute;left:${x-sz/2}px;top:${y-sz/2}px;overflow:visible;filter:drop-shadow(0 0 12px rgba(229,138,169,.8))`;(par||SC.cam).appendChild(s);
 const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d','M50 6a44 44 0 1 1-.1 0');p.setAttribute('pathLength','1');p.setAttribute('stroke',col);p.setAttribute('stroke-width',7);p.setAttribute('fill','none');p.setAttribute('stroke-linecap','round');p.style.strokeDasharray='1 1';p.style.strokeDashoffset='1';s.appendChild(p);SC.tracked.add(p);p._tr={};tw(p,0,.001,{o:[0,0]},'lin');tw(p,t,.001,{o:[0,1]},'lin');tw(p,t,.4,{dr:[0,1]},'out');return s}
// stamp (highlighted term)
function stamp(t0,t1,txt,cx,cy,fs,o={}){const w=txt.length*fs*.58+fs*1.6,h=fs*1.7;const e=mk('div','stamp'+(o.o?' o':''),o.par||SC.cam,txt,{left:cx,top:cy,width:o.w||w,height:h,fontSize:fs});e.style.translate='-50% -50%';e.setAttribute('data-s','1');e.classList.add('tx');e.style.position='absolute';
 tw(e,t0,.5,{s:[2.2,1],o:[0,1],y:[-80,0],b:[12,0]},'out5');tw(e,t0,.04,{o:[0,1]},'lin');hit(t0+.12,6,'boom');ring(t0+.12,cx,cy,fs*3.2);sparks(t0+.12,cx,cy,10,fs*3,.6,t0);
 if(t1)tw(e,t1,.35,{o:[1,0],y:[0,-24],s:[1,.9]},'in');return e}
// icons
const ICON={
 phone:`<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="#e6e3da" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect x="31" y="9" width="38" height="82" rx="7"/><path d="M45 15h10"/><path d="M50 36l12 14-12 14-12-14z" fill="#c4527f" stroke="#e58aa9"/><circle cx="50" cy="82" r="2.2" fill="#e6e3da"/></svg>`,
 bldg:`<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="#9aa3a8" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 92V30l28-14 28 14v62M12 92h76"/><path d="M34 42h8M58 42h8M34 56h8M58 56h8M34 70h8M58 70h8M45 92V78h10v14"/></svg>`,
 env:`<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="#e6e3da" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><rect x="12" y="26" width="76" height="50" rx="4"/><path d="M12 30l38 26 38-26"/><circle cx="76" cy="70" r="12" fill="#c4527f" stroke="#e58aa9"/><path d="M76 64v12M72 68c0-3 8-3 8 0s-8 1-8 4 8 3 8 0" stroke="#fff" stroke-width="2"/></svg>`,
 arrow:`<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="#e58aa9" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 50h66M54 28l24 22-24 22"/></svg>`,
 hand:`<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="#e6e3da" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M50 82C22 60 14 46 24 34c8-9 20-5 26 4 6-9 18-13 26-4 10 12 2 26-26 48z" fill="rgba(196,82,127,.5)" stroke="#e58aa9"/></svg>`,
 chat:`<svg viewBox="0 0 100 100" width="100%" height="100%" fill="none" stroke="#e6e3da" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 18h76v48H46L28 84V66H12z" fill="rgba(230,227,218,.06)"/></svg>`
};
// ---------- scene context ----------
const BEAT={loop:16.718367,ph:.145,per:.4618};
function beatAt(tg){const m=Math.floor(tg/BEAT.loop),l=tg-m*BEAT.loop;const b=(l-BEAT.ph)/BEAT.per;const f=b-Math.floor(b);const idx=((Math.floor(b)%4)+4)%4;return {p:Math.exp(-f*5.5),bar:idx===0?1:.55}}
function startScene(def,i,off){stage.innerHTML='';SC={i,def,off,tracked:new Set(),hits:[],sfx:[],floor:null};
 SC.shk=mk('div','abs',stage,'',{left:0,top:0,width:W,height:H});SC.cam=mk('div','abs',SC.shk,'',{left:0,top:0,width:W,height:H});SC.cam.style.transformOrigin='50% 50%';
 // content layers added by scene; overlays:
 SC.vig=mk('div','vig',stage);SC.grain=mk('div','grain',stage,'',{});
 (()=>{const cv=document.createElement('canvas');cv.width=cv.height=256;const x=cv.getContext('2d');const d=x.createImageData(256,256);let s=7;for(let k=0;k<d.data.length;k+=4){s=(s*16807)%2147483647;const v=(s&255);d.data[k]=d.data[k+1]=d.data[k+2]=v;d.data[k+3]=255}x.putImageData(d,0,0);SC.grain.style.backgroundImage=`url(${cv.toDataURL()})`})();
 // HUD
 const run=mk('div','hud run',stage,`<span>همراه مطالعه / بازی‌های گسترده با اطلاعات کامل</span><span class="num">${['۰۱','۰۲','۰۳','۰۴','۰۵'][i]}<i class="d"></i>۰۵</span>`);SC.run=run;SC.dia=run.querySelector('.d');
 const prog=mk('i','prog',run);SC.prog=prog;
 mk('div','hud foot',stage,`<span>مقدمه‌ای بر نظریه بازی‌ها · مارتین ج. اوزبورن</span><span></span>`);
 SC.flash=mk('div','flash',stage);SC.flash.style.opacity=0;SC.tracked.add(SC.flash);SC.flash._tr={};
 SC.slabIn=mk('div','abs',stage,'',{left:0,top:0,width:W,height:H,overflow:'hidden',pointerEvents:'none'});
 def.build(SC);
 // slab (transition card), incoming + outgoing
 const L=def.L;const sl=mk('div','slab',SC.slabIn);const sl2=mk('div','slab2',SC.slabIn);
 const num=['۰۱','۰۲','۰۳','۰۴','۰۵'];const next=def.i===4?null:i+1;
 const slabContent=(n,name)=>{const wrap=mk('div','abs',null,`<div class="bignum" style="left:520px;top:140px;font-size:760px;letter-spacing:-.04em;direction:rtl">${num[n]}</div><div style="position:absolute;left:520px;top:960px;font-size:78px;font-weight:900;color:#08090b;direction:rtl;width:900px;text-align:center">${name}</div><div style="position:absolute;left:660px;top:1070px;width:620px;height:10px;background:#08090b"></div>`);return wrap};
 const names=['عنوان و ایده','استراتژی','استقرای معکوس','تهدید معتبر','جمع‌بندی'];
 const inC=slabContent(i,names[i]);sl.appendChild(inC.firstChild);sl.appendChild(inC.firstChild);sl.appendChild(inC.firstChild);
 // slab motion: enters from right at start? start state: covering; exits to left
 [sl,sl2].forEach(s=>{s.style.transform=`translateX(0px) skewX(-8deg)`;SC.tracked.add(s);s._tr={}});
 tw(sl2,.02,.5,{x:[0,-1700]},'io');tw(sl,.14,.62,{x:[0,-1700]},'io');
 SC.sfx.push([.1,'whoosh',.9]);
 if(next!==null){const sl3=mk('div','slab',SC.slabIn);const sl4=mk('div','slab2',SC.slabIn);const nc=slabContent(next,names[next]);sl3.appendChild(nc.firstChild);sl3.appendChild(nc.firstChild);sl3.appendChild(nc.firstChild);
  [sl3,sl4].forEach(s=>{s.style.transform='translateX(1700px) skewX(-8deg)';SC.tracked.add(s);s._tr={}});
  tw(sl4,L-.78,.55,{x:[1700,0]},'io');tw(sl3,L-.66,.62,{x:[1700,0]},'io');
  // left-aligned fix: slabs are 1500 wide; position so that x=0 covers frame
  SC.sfx.push([L-.78,'whoosh',1]);
  [sl3,sl4].forEach(s=>{s.style.left='-210px'});}
 [sl,sl2].forEach(s=>{s.style.left='-210px'});
 SC.slabs=[sl,sl2];
}
function setT(t){const S=SC;const tg=S.off+t;
 S.tracked.forEach(e=>applyEl(e,t));
 // shake
 let sx=0,sy=0;for(const [th,a] of S.hits){const dt=t-th;if(dt>=0&&dt<.6){const k=Math.exp(-dt*9)*a;sx+=k*Math.cos(dt*70+th*13);sy+=k*Math.sin(dt*83+th*7)}}
 const b=beatAt(tg);
 S.shk.style.transform=`translate(${sx.toFixed(2)}px,${sy.toFixed(2)}px) scale(${(1+.007*b.p*b.bar).toFixed(4)})`;
 if(S.def.camTracks){}
 S.dia.style.transform=`rotate(45deg) scale(${1+.5*b.p})`;
 S.prog.style.width=(tg/ (window.TOTAL||135)*100).toFixed(2)+'%';
 if(S.floor){S.floor.style.backgroundPosition=`0px ${(t*95)%360}px`;const q=.35+.65*b.p*b.bar;(S.fsq||[]).forEach(e=>e.style.opacity=(.25+.6*b.p*b.bar).toFixed(3))}
 if(S.hugeEl){S.hugeEl.style.transform=`translateX(${(t*22).toFixed(1)}px) rotate(${S.hugeEl._r}deg)`}
 if(S.bandW){S.bandW.style.transform=`translateX(${-(t*140)%1400}px)`}
 if(S.ghostEl){S.ghostEl.style.transform=`rotate(${(S.ghostEl._r0||0)}deg) scale(${1+.02*b.p})`}
 S.grain.style.transform=`translate(${(Math.floor(t*30)*37)%100-100}px,${(Math.floor(t*30)*53)%100-100}px)`;
 S.vig.style.opacity=(.9+.1*b.p).toFixed(3);
 if(S.def.frame)S.def.frame(t,b)}
window.startScene=startScene;window.setT=setT;window.getSfx=()=>SC.sfx;window.READY=false;document.fonts.ready.then(()=>{Promise.all([300,400,500,600,700,800,900].map(w=>document.fonts.load(`${w} 40px Vazirmatn`,'بازی'))).then(()=>{window.READY=true})});
