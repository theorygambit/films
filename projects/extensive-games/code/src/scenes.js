const NAR=[25.008,22.128,28.2,24.696,25.008];
const LS=[26.71,23.83,29.9,26.4,28.3];
const OFF=LS.map((_,i)=>LS.slice(0,i).reduce((a,b)=>a+b,0));window.TOTAL=LS.reduce((a,b)=>a+b,0);
const mkT=(ph)=>k=>LEAD+ph[k];
window.SCENES=[];
// ===================== SCENE 1 =====================
SCENES.push({i:0,L:LS[0],build(){
 const t=mkT([0,3.59,4.82,8.82,11.44,14.33,15.55,20.31,23.2]);const c=SC.cam;
 bg({huge:['حرکت',-140,430,520,-7],ghost:['b','k',600,380,820,0],band:['IN ◆ OUT ◆ FIGHT ◆ ACQUIESCE',1205,-3,54],fy:800,sq:[[3,5],[4,6]],gx:80,gy:8});
 tw(c,0,LS[0],{s:[1,1.03]},'lin');
 // title lock
 const lock=mk('div','abs',c,'',{left:72,top:150,width:936,height:640});lock.style.transformOrigin='50% 0';
 const l1=words(lock,['بازی‌های'],0,0,936,150,{ext:1});
 const l2=words(lock,[['گسترده','hl']],0,150,936,215,{ext:1});
 const l3=words(lock,['با','اطلاعات','کامل'],0,392,936,104,{ext:1});
 const sub=words(lock,'وقتی حرکت بعدی، حرکت اول را عوض می‌کند'.split(' '),0,528,936,44,{fw:600,color:'#9aa3a8'});
 slam(l1,.85,{shake:10,cs:14});slam(l2,1.4,{from:3,shake:18,cs:24,gap:.1});flash(1.45,.3);slam(l3,2.05,{gap:.17,shake:8,cs:10});underline(l2,1.9);
 rise(sub,3.0,{gap:.1});
 tw(lock,t(1),.85,{s:[1,.46],y:[0,-6]},'io');hit(t(1),5,'whoosh');tw(c,t(1),.2,{s:[1,1.06]},'out');
 // stamps
 stamp(t(1)+.3,t(2)+1.2,'بازی گسترده',540,484,46);
 // tree
 const T=tree({cx:540,cy:612,k:1,r:50,fs:34,r:56,pay:{O:[1,2],F:[0,0],A:[2,1]}});SC.T=T;
 const end=T.show(t(2)+.1);
 stamp(t(2)+1.35,t(3)+.0,'درخت بازی',540,484,46,{o:1});
 // tiles
 const tile=(x,y,ic,lab,tone,fromX,t0)=>{const tl=mk('div','tile',c,ICON[ic],{left:x,top:y,width:132,height:132,padding:16,borderColor:tone});const lb=tx(c,lab,x-40,y+140,212,26,{fw:700});
  tw(tl,t0,.6,{x:[fromX,0],o:[0,1],r:[fromX>0?8:-8,0]},'out5');tw(lb,t0+.25,.4,{o:[0,1],y:[10,0]},'out');tl.setAttribute('data-s',1);return tl};
 tile(100,570,'phone','استارتاپ','#e58aa9',-320,t(3));tile(836,650,'bldg','شرکت بزرگ','#9aa3a8',320,t(3)+.35);
 sfx(t(3),'whoosh',.7);sfx(t(3)+.35,'whoosh',.7);
 // information: scan beam
 const bm=mk('div','abs',c,'',{left:72,top:560,width:936,height:5,background:'linear-gradient(90deg,transparent,#e58aa9,#fff,#e58aa9,transparent)',boxShadow:'0 0 30px 8px rgba(229,138,169,.6)'});
 tw(bm,t(4),1.5,{y:[0,520],o:[1,1]},'io');tw(bm,t(4)+1.45,.2,{o:[1,0]},'lin');tw(bm,t(4)-.1,.1,{o:[0,1]},'lin');sfx(t(4),'riser',.8);
 stamp(t(4)+.2,t(5)+1.8,'اطلاعات کامل',540,484,46);
 // token plays the game
 glowEdge(T,'CI',t(4)+1.9,.5);glowEdge(T,'IA',t(4)+2.4,.5);
 const [tk,te]=token(t(4)+1.9,[T.pos.C,T.pos.I,T.pos.A],{speed:560,stay:0});
 hit(te,7,'clack');ring(te,T.pos.A[0],T.pos.A[1],90);
 const [tk2,te2]=token(t(5)+.3,[T.pos.I,T.pos.F],{speed:500});hit(te2,5,'crack',.6);
 glowEdge(T,'IF',t(5)+.3,.4);
 // backward preview
 const sb=stamp(t(7),t(8)+2.2,'حرکت بعدی، حرکت اول را عوض می‌کند',540,484,36);
 const [tk3,te3]=token(t(7)+.2,[T.pos.A,T.pos.I,T.pos.C],{speed:480,stay:1});
 tw(tk3,te3+1.5,.3,{o:[1,0]},'in');
 pulse(T.n.C,te3,.18,.5);ring(te3,T.pos.C[0],T.pos.C[1],110);sparks(te3,T.pos.C[0],T.pos.C[1],12,150,.7,3);hit(te3,9,'chime');flash(te3,.25);
 // exit shuffle: tree breathes on beats at end
}});
// ---------- helpers ----------
const grp=()=>mk('div','abs',SC.cam,'',{left:0,top:0,width:W,height:H});
function markC(t,x,y,sz,col='#e6e3da',par){const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('width',sz);s.setAttribute('height',sz);s.setAttribute('viewBox','0 0 100 100');s.style.cssText=`position:absolute;left:${x-sz/2}px;top:${y-sz/2}px;overflow:visible;filter:drop-shadow(0 0 10px rgba(229,138,169,.9))`;(par||SC.cam).appendChild(s);
 const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d','M16 54L40 78L86 24');p.setAttribute('pathLength','1');p.setAttribute('stroke',col);p.setAttribute('stroke-width',12);p.setAttribute('fill','none');p.setAttribute('stroke-linecap','round');p.setAttribute('stroke-linejoin','round');p.style.strokeDasharray='1 1';p.style.strokeDashoffset='1';s.appendChild(p);SC.tracked.add(p);p._tr={};tw(p,0,.001,{o:[0,0]},'lin');tw(p,t,.001,{o:[0,1]},'lin');tw(p,t,.3,{dr:[0,1]},'out');return s}
function hotDisc(T,id,t0,r,side,ty,par){const [x,y]=T.pos[id];const d=mk('div','disc r',par||SC.cam,'',{left:x-r,top:y-r,width:2*r,height:2*r});mk('div','abs',d,pieceSVG(side,ty),{left:r*.1,top:r*.06,width:r*1.8,height:r*1.8});tw(d,t0,.4,{o:[0,1],s:[1.3,1]},'back');return d}
function statusRow(cx,cy,label,ok,t0,par){const w=400,h=58;const e=mk('div','chip',par||SC.cam,label,{left:cx-w/2,top:cy-h/2,width:w,height:h,fontSize:28,justifyContent:'flex-start',padding:'0 24px',fontWeight:700,direction:'rtl'});e.setAttribute('data-s',1);
 tw(e,t0,.45,{o:[0,1],x:[ok?-40:40,0]},'out5');(ok?markC:markX)(t0+.35,cx-w/2+42,cy,34,ok?'#e6e3da':'#e58aa9',par);return e}
function exitG(g,t,d=.5){tw(g,t,d,{o:[1,0],y:[0,-50],b:[0,10]},'in')}
function enterG(g,t,d=.6,dy=60){tw(g,t,d,{o:[0,1],y:[dy,0],b:[10,0]},'out5')}
function lockTitle(c,l1,l2){}
// ===================== SCENE 2 =====================
SCENES.push({i:1,L:LS[1],build(){
 const t=mkT([0,3.98,6.43,9.04,10.44,14.34,17.69,19.15,20.37]);const c=SC.cam;
 bg({huge:['برنامه',-60,470,470,-6],ghost:['w','q',-260,300,820,12],band:['PLAN ◆ EVERY NODE ◆ HISTORY',1205,-3,54],fy:820,sq:[[2,5],[5,6]],gx:20,gy:6});
 tw(c,0,LS[1],{s:[1.03,1]},'lin');
 const lock=mk('div','abs',c,'',{left:72,top:150,width:936,height:430});lock.style.transformOrigin='50% 0';
 const l1=words(lock,[['استراتژی','hl']],0,0,936,215,{ext:1});
 const l2=words(lock,['فقط','یک','حرکت','نیست'],0,262,936,100,{ext:1});
 slam(l1,.85,{from:3,shake:18,cs:24});flash(.9,.3);underline(l1,1.5);slam(l2,1.6,{gap:.2,shake:9,cs:12});
 tw(lock,t(1)-.1,.8,{s:[1,.42],y:[0,-4]},'io');tw(c,t(1)-.1,.2,{s:[1,1.05]},'out');sfx(t(1)-.1,'whoosh',.8);
 const g=grp();g.style.opacity=0;SC.tracked.add(g);g._tr={};
 // history stamp + strip
 stamp(t(1)+.2,t(2)-.2,'تاریخچه',540,392,46);
 const mvc=(cx,txt,t0)=>{const e=mk('div','chip',g,txt,{left:cx-95,top:362,width:190,height:62,fontSize:30,direction:'rtl'});e.setAttribute('data-s',1);tw(e,t0,.4,{o:[0,1],y:[-30,0],s:[1.4,1]},'out5');hit(t0+.1,4,'tick');return e};
 g._tr.o=[{t0:0,d:.001,a:1,b:1,e:EA.lin}];
 const T=tree({cx:540,cy:560,k:.8,r:46,fs:32,par:g,pay:{O:[1,2],F:[0,0],A:[2,1]}});
 const h1=mvc(640,'۱ · ورود',t(2)+.6),h2=mvc(430,'۲ · جنگ',t(2)+1.4);
 tw(mk('div','abs',g,'◆',{left:521,top:372,width:36,fontSize:26,color:'#e58aa9',direction:'rtl'}),t(2)+1.0,.3,{o:[0,1]},'out');
 T.show(t(2)+.1);
 // history path token
 glowEdge(T,'CI',t(2)+1.0,.4);glowEdge(T,'IF',t(2)+1.8,.4);
 const [tk]=token(t(2)+1.0,[T.pos.C,T.pos.I,T.pos.F],{speed:380});
 // expand: all nodes pulse
 ['C','I'].forEach((n,j)=>{pulse(T.n[n],t(3)+j*.2,.15,.5);ring(t(3)+j*.2,T.pos[n][0],T.pos[n][1],90)});
 ['O','F','A'].forEach((n,j)=>{ring(t(3)+.4+j*.2,T.pos[n][0],T.pos[n][1],60);pulse(T.l[n].dia,t(3)+.4+j*.2,.3,.4)});sfx(t(3),'riser',.7);
 // plan tags
 const tag=(cx,cy,txt,t0)=>{const e=stamp(t0,0,txt,cx,cy,28,{o:1,par:g});return e};
 tag(870,520,'برنامه: ورود',t(4));tag(886,688,'برنامه: جنگ',t(4)+.45);
 // definition panel
 const def='استراتژی = نقشه برای هر موقعیتی که ممکن است پیش بیاید، حتی اگر آن موقعیت هرگز رخ ندهد'.split(' ');
 const dp=words(g,def.map((w,i)=>i===0?[w,'hl']:w),72,1010,936,41,{fw:700,lh:1.42,wrap:1});
 rise(dp,t(3)+.3,{gap:.2,dy:30,blur:1});
 // ---- parent example ----
 exitG(g,t(5)-.15,.45);sfx(t(5)-.15,'whoosh',.8);
 const g2=grp();g2.style.opacity=0;SC.tracked.add(g2);g2._tr={};
 const bub=mk('div','card rr',g2,'',{left:72,top:470,width:936,height:215});bub.setAttribute('data-s',1);
 const bt=words(g2,'اگر دوباره دیر بیای، موبایل را می‌گیرم'.split(' '),104,495,872,60,{fw:800,lh:1.4,wrap:1});bt._w.forEach((w,i)=>{});
 tw(bub,t(5)+.1,.6,{o:[0,1],x:[420,0],r:[6,0]},'out5');
 rise(bt,t(5)+.55,{gap:.18,dy:34});
 const ph=mk('div','tile',g2,ICON.phone,{left:468,top:760,width:112,height:112,padding:12,borderColor:'#e58aa9'});ph.setAttribute('data-s',1);tw(ph,t(5)+1.2,.5,{o:[0,1],y:[-300,0],s:[1.6,1]},'back');hit(t(5)+1.5,6,'clack');
 const king=pieceEl(g2,'b','k',250,1000,300,'',false);tw(king,t(5)+.3,.7,{o:[0,1],x:[-400,0]},'out5');
 const pawn=pieceEl(g2,'w','p',830,1050,230,'',false);tw(pawn,t(5)+.6,.7,{o:[0,1],x:[400,0]},'out5');
 const kl=mk('div','chip',g2,'والد',{left:200,top:1176,width:100,height:44,fontSize:26,direction:'rtl'});const pl=mk('div','chip',g2,'فرزند',{left:780,top:1176,width:100,height:44,fontSize:26,direction:'rtl'});
 [kl,pl].forEach((e,i)=>{e.setAttribute('data-s',1);tw(e,t(5)+1+i*.2,.4,{o:[0,1],y:[16,0]},'out')});
 enterG(g2,t(5)+.05,.4,0);
 stamp(t(7),t(8)+1.5,'برنامه کامل',540,392,46);
 hit(t(7)+.1,0,null);
 // g2 slot: lock stays up top
}});
// ===================== SCENE 3 =====================
SCENES.push({i:2,L:LS[2],build(){
 const t=mkT([0,2.05,3.65,5.39,7.75,10.07,13.55,14.93,16.97,19.18,20.67,22.53,23.79,25.74]);const c=SC.cam;
 bg({huge:['آخر',-100,500,560,-7],ghost:['b','r',640,520,760,-8],band:['LAST MOVE ◆ BACKWARD ◆ SOLVE FIRST',1205,-3,54],fy:850,sq:[[4,5],[3,7]],gx:50,gy:4});
 tw(c,0,LS[2],{s:[1,1.035]},'lin');
 const lock=mk('div','abs',c,'',{left:72,top:150,width:936,height:470});lock.style.transformOrigin='50% 0';
 const l1=words(lock,[['از','hl'],['آخر','hl']],0,0,936,235,{ext:1});
 const l2=words(lock,['شروع','کن'],0,250,936,200,{ext:1});
 slam(l1,.85,{from:3,shake:18,cs:26,gap:.18});flash(.9,.3);slam(l2,1.55,{from:2.6,gap:.2,shake:14,cs:18});underline(l1,1.5);underline(l1,1.7,1);
 tw(lock,t(1),.8,{s:[1,.36],y:[0,-4]},'io');tw(c,t(1),.2,{s:[1.035,1.09]},'out');tw(c,t(1)+.2,.6,{s:[1.09,1.04]},'io');sfx(t(1),'whoosh',.9);
 // stamps
 const s1=stamp(t(2),t(3)-.5,'استقرای معکوس',540,380,46);
 const en=tx(c,'BACKWARD INDUCTION',140,428,800,26,{fw:700,color:'#e58aa9'});en.style.letterSpacing='.32em';en.style.direction='ltr';tw(en,t(2)+.4,.5,{o:[0,1],y:[10,0]},'out');tw(en,t(3)-.5,.3,{o:[1,0]},'in');
 // tree
 const gt=grp();gt.style.opacity=0;SC.tracked.add(gt);gt._tr={o:[{t0:0,d:.001,a:1,b:1,e:EA.lin}]};
 const T=tree({cx:540,cy:575,k:.82,r:48,fs:30,par:gt,pay:{O:[1,2],F:[0,0],A:[2,1]}});
 T.show(t(2)+1.0);
 // last move
 stamp(t(3),t(4)-.2,'حرکت آخر',540,380,46);
 const hd=hotDisc(T,'I',t(3)+.5,48,'b','k',gt);ring(t(3)+.8,T.pos.I[0],T.pos.I[1],150);ring(t(3)+1.1,T.pos.I[0],T.pos.I[1],190);hit(t(3)+.8,8,'boom');flash(t(3)+.8,.3);
 const gl=mk('div','glow',gt,'',{left:T.pos.I[0]-150,top:T.pos.I[1]-150,width:300,height:300});tw(gl,t(3)+.4,.6,{o:[0,1],s:[.4,1]},'out');
 // compare 0 vs 1
 const vs=grp();vs.style.opacity=0;SC.tracked.add(vs);vs._tr={};
 const num=(par,txt,x,col,t0,cap)=>{const n=tx(par,txt,x-150,1000,300,140,{fw:900,lh:1,color:col});n.style.textShadow='0 6px 0 #1d232a,0 24px 40px rgba(0,0,0,.8)';n.style.direction='ltr';
  const cp=tx(par,cap,x-150,1190,300,26,{fw:700,color:'#9aa3a8'});tw(n,t0,.5,{s:[2.6,1],o:[0,1],y:[-120,0],b:[10,0]},'out5');tw(cp,t0+.3,.4,{o:[0,1]},'out');hit(t0+.1,9,'boom');return n};
 const sA=grp();sA.style.opacity=0;SC.tracked.add(sA);sA._tr={};
 num(sA,'0',340,'#9aa3a8',t(4),'جنگ');const n1=num(sA,'1',740,'#e58aa9',t(4)+.5,'کوتاه‌آمدن');
 const vt=tx(sA,'در برابر',440,1065,200,34,{fw:700,color:'#7f8589'});tw(vt,t(4)+.3,.4,{o:[0,1]},'out');
 tw(sA,t(4)-.05,.01,{o:[0,1]},'lin');
 markX(t(4)+.9,(T.pos.I[0]+T.pos.F[0])/2,(T.pos.I[1]+T.pos.F[1])/2,56,'#9aa3a8',gt);
 markO(t(4)+1.3,T.pos.A[0],T.l.A.y+34,128,'#e58aa9',gt);sparks(t(4)+1.3,T.pos.A[0],T.l.A.y+30,10,140,.6,4);
 // carry up
 const vch=mk('div','chip',gt,'<b>2</b><s>,</s><i>1</i>',{left:T.pos.I[0]+105,top:T.pos.I[1]-52,height:56,minWidth:110,padding:'0 18px',fontSize:34});vch.style.translate='-50% -50%';vch.setAttribute('data-s',1);
 tw(vch,t(5),.5,{o:[0,1],s:[2,1],y:[40,0]},'back');hit(t(5)+.1,6,'clack');
 glowEdge(T,'IA',t(4)+1.3,.4);glowEdge(T,'CI',t(5)+.4,.7);
 const [tk]=token(t(5)+.4,[T.pos.I,T.pos.C],{speed:420,stay:0});
 // swap numerals for root
 tw(sA,t(6)-.2,.4,{o:[1,0],y:[0,40]},'in');
 const sB=grp();sB.style.opacity=0;SC.tracked.add(sB);sB._tr={};tw(sB,t(6)-.05,.01,{o:[0,1]},'lin');
 num(sB,'1',340,'#9aa3a8',t(6),'بیرون');num(sB,'2',740,'#e58aa9',t(6)+.5,'ورود');
 const vt2=tx(sB,'در برابر',440,1065,200,34,{fw:700,color:'#7f8589'});tw(vt2,t(6)+.3,.4,{o:[0,1]},'out');
 pulse(T.n.C,t(6)+.2,.15,.5);
 markX(t(7),(T.pos.C[0]+T.pos.O[0])/2,(T.pos.C[1]+T.pos.O[1])/2,56,'#9aa3a8',gt);
 glowEdge(T,'IA',t(4)+1.3,.4);
 ring(t(7)+.5,T.pos.A[0],T.pos.A[1],110);hit(t(7)+.5,10,'chime');flash(t(7)+.5,.3);sparks(t(7)+.5,T.pos.A[0],T.pos.A[1],14,200,.8,5);
 pulse(T.l.A.chip,t(7)+.5,.25,.6);
 // keep tree alive until everyday card
 const q=tx(sB,'Backward Induction',140,1215,800,24,{fw:700,color:'#e58aa9'});q.style.letterSpacing='.3em';q.style.direction='ltr';q.style.opacity=0;q.style.display='none';
 exitG(gt,t(11)-.2,.5);exitG(sA,t(11)-.4,.4);tw(sB,t(11)-.3,.4,{o:[1,0],y:[0,40]},'in');sfx(t(11)-.25,'whoosh',.8);
 // everyday parallel
 const ev=grp();ev.style.opacity=0;SC.tracked.add(ev);ev._tr={};tw(ev,t(11)-.05,.01,{o:[0,1]},'lin');
 const sen='قبل از اینکه تهدید به استعفا بدهی، از خودت بپرس: اگر رئیست گفت «برو»، واقعاً می‌روی؟'.split(' ');
 const st=words(ev,sen.map(w=>/برو|می‌روی/.test(w)?[w,'hl']:w),72,405,936,50,{fw:800,lh:1.5,wrap:1});rise(st,t(11)+.1,{gap:.2,dy:36,blur:1});
 const kg=pieceEl(ev,'b','k',290,990,310,'',false);tw(kg,t(11)+.6,.7,{o:[0,1],x:[-420,0],r:[-8,0]},'out5');
 const pw=pieceEl(ev,'w','p',790,1040,230,'',false);tw(pw,t(11)+.9,.7,{o:[0,1],x:[420,0],r:[8,0]},'out5');hit(t(11)+1.3,6,'clack');
 const b1=stamp(t(11)+2.0,0,'برو!',300,775,48,{o:1});b1.style.opacity=0;ev.appendChild(b1);
 const b2=stamp(t(11)+3.0,0,'؟',790,805,48);ev.appendChild(b2);
 [['رئیس',290],['تو',790]].forEach(([s,x],i)=>{const e=mk('div','chip',ev,s,{left:x-55,top:1176,width:110,height:44,fontSize:26,direction:'rtl'});e.setAttribute('data-s',1);tw(e,t(11)+1+i*.2,.4,{o:[0,1],y:[16,0]},'out')});
}});
// ===================== SCENE 4 =====================
SCENES.push({i:3,L:LS[3],build(){
 const t=mkT([0,3.52,6.01,7.49,11.02,14.95,17.33,19.47,23.25]);const c=SC.cam;
 bg({huge:['تهدید',-120,540,470,-6],ghost:['b','q',-200,260,800,10],band:['EMPTY THREAT ◆ CREDIBLE ◆ SUBGAME',1220,-3,54],fy:880,sq:[[2,6],[5,5]],gx:50,gy:2});
 tw(c,0,LS[3],{s:[1.04,1]},'lin');
 const lock=mk('div','abs',c,'',{left:72,top:150,width:936,height:400});lock.style.transformOrigin='50% 0';
 const l1=words(lock,['تهدید','خالی'],0,0,936,190,{ext:1,color:'#c9cfd2'});
 const l2=words(lock,['یا','تهدید',['واقعی؟','hl']],0,215,936,118,{ext:1});
 slam(l1,.85,{from:3,shake:16,cs:22,gap:.2});flash(.9,.3);slam(l2,1.7,{gap:.2,shake:12,cs:14});underline(l2,2.4,2);
 tw(lock,t(1),.8,{s:[1,.4],y:[0,-4]},'io');tw(c,t(1),.2,{s:[1.04,1.09]},'out');tw(c,t(1)+.2,.6,{s:[1.09,1.03]},'io');sfx(t(1),'whoosh',.9);
 stamp(t(1)+.25,t(2)-.15,'تهدید معتبر',540,372,46);
 // trees
 const gA=grp(),gB=grp();[gA,gB].forEach(g=>{g.style.opacity=0;SC.tracked.add(g);g._tr={o:[{t0:0,d:.001,a:1,b:1,e:EA.lin}]}});
 const TL=tree({cx:285,cy:530,k:.46,r:32,fs:24,par:gA,pay:{O:[1,2],F:[0,0],A:[2,1]}});
 const TR=tree({cx:785,cy:530,k:.46,r:32,fs:24,par:gB,pay:{O:[1,2],F:[0,3],A:[2,1]}});
 TL.show(t(2),{gap:.28});TR.show(t(2)+.25,{gap:.28});
 const dv=mk('div','abs',gA,'',{left:539,top:470,width:2,height:520,background:'linear-gradient(180deg,transparent,rgba(230,227,218,.3),transparent)'});tw(dv,t(2),.5,{o:[0,1]},'out');
 const hdr=(par,cx,txt,t0,o)=>{const e=mk('div','stamp'+(o?' o':''),par,txt,{left:cx,top:456,width:txt.length*17+50,height:46,fontSize:28});e.style.translate='-50% -50%';e.classList.add('tx');e.setAttribute('data-s',1);e.style.position='absolute';tw(e,t0,.45,{o:[0,1],y:[-30,0],s:[1.5,1]},'out5');return e};
 hdr(gA,285,'تهدید خالی',t(2)+.2,1);hdr(gB,785,'تهدید معتبر',t(2)+.45,0);
 // nash rows
 statusRow(285,885,'تعادل نش',1,t(3)+.3,gA);statusRow(785,885,'تعادل نش',1,t(3)+.7,gB);
 stamp(t(3)+.1,t(4)-.4,'تعادل نش',540,372,46,{o:1});
 // entry happens: tokens
 const t0=t(4);
 glowEdge(TL,'CI',t0,.4);glowEdge(TR,'CI',t0,.4);
 const [kL,eL]=token(t0,[TL.pos.C,TL.pos.I],{speed:300,sz:26,stay:1});const [kR,eR]=token(t0,[TR.pos.C,TR.pos.I],{speed:300,sz:26,stay:0});
 // compare at I: left collapses
 const sh=eL+.7;
 glowEdge(TL,'IA',eL+.1,.3);
 const origI=TL.n.I;tw(origI,sh,.01,{o:[1,0]},'lin');
 const mkHalf=(poly,dx,dr)=>{const [x,y]=TL.pos.I;const d=mk('div','disc',gA,'',{left:x-32,top:y-32,width:64,height:64});mk('div','abs',d,pieceSVG('b','k'),{left:3.2,top:2,width:57.6,height:57.6});d.style.clipPath=poly;d.style.opacity=0;SC.tracked.add(d);d._tr={};tw(d,0,.001,{o:[0,0]},'lin');tw(d,sh,.01,{o:[1,1]},'lin');tw(d,sh+.05,1.0,{x:[0,dx],y:[0,170],r:[0,dr],o:[1,0]},'in');return d};
 mkHalf('polygon(0 0,58% 0,44% 30%,62% 55%,40% 100%,0 100%)',-46,-38);mkHalf('polygon(58% 0,100% 0,100% 100%,40% 100%,62% 55%,44% 30%)',46,38);
 sparks(sh,TL.pos.I[0],TL.pos.I[1],16,140,.9,7);ring(sh,TL.pos.I[0],TL.pos.I[1],100);hit(sh,14,'crack');flash(sh,.45);
 const eq=tx(gA,'تهدید فرو می‌ریزد',100,806,370,28,{fw:700,color:'#e58aa9'});tw(eq,sh+.4,.5,{o:[0,1],y:[10,0]},'out');
 statusRow(285,950,'زیربازی کامل',0,sh+.9,gA);
 // right survives
 const eR2=eR+.3;glowEdge(TR,'IF',eR2,.4);const [kR2,eR3]=token(eR2,[TR.pos.I,TR.pos.F],{speed:300,sz:26});
 hotDisc(TR,'I',eR3,32,'b','k',gB);ring(eR3,TR.pos.I[0],TR.pos.I[1],90);hit(eR3,7,'chime');sparks(eR3,TR.pos.I[0],TR.pos.I[1],10,110,.7,8);
 const ok=tx(gB,'تهدید پابرجا می‌ماند',610,806,370,28,{fw:700,color:'#e6e3da'});tw(ok,eR3+.3,.5,{o:[0,1],y:[10,0]},'out');
 statusRow(785,950,'زیربازی کامل',1,eR3+.8,gB);
 // caption
 const gc=grp();gc.style.opacity=0;SC.tracked.add(gc);gc._tr={};tw(gc,t(5)-.05,.01,{o:[0,1]},'lin');
 const c1=words(gc,'نَش فقط مسیر اصلی را چک می‌کند.'.split(' '),72,1020,936,40,{fw:700,lh:1.35,color:'#c9cfd2'});
 const c2=words(gc,['زیربازی','کامل','همه','شاخه‌ها','را','چک','می‌کند.'].map((w,i)=>i<2?[w,'hl']:w),72,1090,936,44,{fw:800,lh:1.35});
 rise(c1,t(5)+.1,{gap:.2,dy:28});rise(c2,t(5)+2.2,{gap:.2,dy:28});
 // scanning: main path only vs all branches
 [TL,TR].forEach(Tx=>{glowEdge(Tx,'CO',t(5)+.4,.5)});
 sfx(t(5)+.4,'tick',.8);sfx(t(5)+2.3,'riser',.8);
 stamp(t(6),t(7)-.5,'تعادل زیربازی کامل',540,372,44);
 stamp(t(7),0,'تهدید معتبر',540,372,46,{o:1});
}});
// ===================== SCENE 5 =====================
SCENES.push({i:4,L:LS[4],build(){
 const t=mkT([0,3.07,4.61,5.92,9.06,11.02,12.61,14.44,15.65,18.96,22.61,25.01]);const c=SC.cam;
 bg({huge:['آخر',-60,520,560,-7],ghost:['w','k',620,300,760,6],band:['SOLVE THE LAST MOVE FIRST',1225,-3,50],fy:900,sq:[[3,6],[4,5]],gx:50,gy:3});
 tw(c,0,LS[4],{s:[1,1.04]},'lin');
 const lock=mk('div','abs',c,'',{left:72,top:150,width:936,height:330});
 const l1=words(lock,['قبل','از','تهدید،'],0,0,936,128,{ext:1});
 const l2=words(lock,['آخر','را',['حل','hl'],['کن','hl']],0,150,936,150,{ext:1});
 slam(l1,.85,{from:2.8,shake:14,cs:18,gap:.17});flash(.9,.3);slam(l2,1.6,{from:3,gap:.17,shake:16,cs:22});underline(l2,2.4,2);underline(l2,2.55,3);
 const tags=[['استقرای معکوس',871,274,t(1)],['تهدید معتبر',589,233,t(2)],['برنامه کامل',328,233,t(3)]];
 tags.forEach(([s,x,w,t0],i)=>{const e=stamp(t0,0,s,x,548,30,{w:w,o:i%2===1});});
 const cards=[[715,'مذاکره حقوق','env',t(4)],[394,'ورود به بازار جدید','n',t(5)],[73,'قول یا تهدید در رابطه','kk',t(6)]];
 cards.forEach(([x,lab,ic,t0],i)=>{const cd=mk('div','card'+(i===1?' rr':''),c,'',{left:x,top:620,width:293,height:285});cd.setAttribute('data-s',1);
  const inner=mk('div','abs',cd,'',{left:0,top:0,width:293,height:285});
  if(ic==='env')mk('div','abs',inner,ICON.env,{left:86,top:28,width:120,height:120});
  if(ic==='n')pieceEl(inner,'w','n',146,95,150,'',false);
  if(ic==='kk'){pieceEl(inner,'w','k',92,95,110,'',false);pieceEl(inner,'b','q',200,95,110,'',false)}
  const tl=tx(inner,lab,16,180,261,31,{fw:800,lh:1.35,cls:'c wrap'});
  tw(cd,t0,.6,{o:[0,1],y:[160,0],r:[i===1?-6:6,0],s:[.8,1]},'out5');tw(cd,t0,.05,{o:[0,1]},'lin');hit(t0+.3,10,'boom');ring(t0+.3,x+146,760,170);sparks(t0+.3,x+146,640,10,150,.6,i+9);
  tw(inner,t0+.2,.6,{o:[0,1]},'out');pulse(cd,t0+.9,.04,.5);});
 const fin=['قبل','از','اینکه','تهدیدی','بکنی،','از','خودت','بپرس','اگر','طرف','مقابلت','آن','را','جدی','بگیرد،','تو','واقعاً','چه','کار','می‌کنی؟'];
 const fl=words(c,fin.map(w=>(w==='تو'||w==='واقعاً')?[w,'hl']:w),72,950,936,57,{fw:800,lh:1.42,wrap:1});
 slam(fl,t(9),{gap:.24,from:1.6,d:.4,dy:-30,b:6});
 sfx(t(9),'riser',.9);
 // last-beat swell + fade
 flash(t(10)+.8,.18);hit(t(10)+.8,8,'chime');
 const blk=mk('div','abs',stage,'',{left:0,top:0,width:W,height:H,background:'#08090b',pointerEvents:'none'});blk.style.opacity=0;SC.tracked.add(blk);blk._tr={};tw(blk,LS[4]-1.0,.9,{o:[0,1]},'io');
}});
