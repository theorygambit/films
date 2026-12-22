const W=1080,H=1920,cv=document.getElementById('c'),X=cv.getContext('2d');
const N=[22.776,23.736,22.776,25.008,27.576],ST=[];let acc=0.8;N.forEach(d=>{ST.push(acc);acc+=d+0.7});
const DUR=Math.round((ST[4]+N[4]+3.2)*30)/30;
const VOID='#08090b',BONE='#e6e3da',FOG='#9aa3a8',ASH='#7f8589',ROSE='#c4527f',ROSE2='#e58aa9',DROSE='#a82860';
const TH={d:{bg:VOID,bg2:'#1b1e24',ink:BONE,sub:FOG,acc:ROSE2,rose:ROSE,plate:BONE,pink:VOID,card:'#171a1f',cardHi:'#242830',sh:'rgba(0,0,0,.65)'},
 l:{bg:BONE,bg2:'#f4f2ec',ink:VOID,sub:'#363e43',acc:DROSE,rose:DROSE,plate:VOID,pink:BONE,card:'#f3f1ea',cardHi:'#ffffff',sh:'rgba(8,9,11,.28)'}};
let T=TH.d,SC=0,BOXES=[];
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const P=(u,a,d=.5)=>cl((u-a)/d);
const eo=p=>1-Math.pow(1-p,4),eio=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2,back=p=>{const c=1.9;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)};
const rnd=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s)};
const fa=n=>String(n).replace(/\d/g,d=>'۰۱۲۳۴۵۶۷۸۹'[d]);
function S(fn){X.save();fn();X.restore()}
function shadow(c,b,x=0,y=0){X.shadowColor=c;X.shadowBlur=b;X.shadowOffsetX=x;X.shadowOffsetY=y}
function box(kind,x0,y0,x1,y1,id){const m=X.getTransform();const a=X.globalAlpha;if(a<.6)return;const p=m.transformPoint({x:x0,y:y0}),q=m.transformPoint({x:x1,y:y1});BOXES.push({kind,id,x0:p.x,y0:p.y,x1:q.x,y1:q.y})}
/* text: y is the optical centre */
function txt(s,x,y,size,{w=800,c=T.ink,al='center',mw=920,f='Vz',it=false,ls=0,check=true,dir='rtl'}={}){S(()=>{X.direction=dir;X.textAlign=al;X.textBaseline='alphabetic';X.letterSpacing=ls+'px';
 const set=z=>X.font=`${it?'italic ':''}${w} ${z}px ${f}`;set(size);let m=X.measureText(s);if(m.width>mw){size*=mw/m.width;set(size);m=X.measureText(s)}
 const by=y+size*.33;X.fillStyle=c;X.fillText(s,x,by);
 if(check)box('text',x-m.actualBoundingBoxLeft,by-m.actualBoundingBoxAscent,x+m.actualBoundingBoxRight,by+m.actualBoundingBoxDescent,s)})}
function tw(s,size,w=800){X.font=`${w} ${size}px Vz`;X.direction='rtl';return X.measureText(s).width}
/* kinetic word-by-word slam, right to left */
function slam(s,cx,y,size,u,{c=T.ink,w=800,mw=920,stag=.14,echo=true}={}){if(u<0)return;const words=s.split(' ');let gap=size*.27;
 let tot=words.reduce((a,v)=>a+tw(v,size,w),0)+gap*(words.length-1);if(tot>mw){const k=mw/tot;size*=k;gap*=k;tot=mw}
 let x=cx+tot/2;words.forEach((v,i)=>{const ww=tw(v,size,w),mid=x-ww/2,p=P(u,i*stag,.42);x-=ww+gap;if(p<=0)return;
  S(()=>{const k=1+(1-eo(p))*.9;X.translate(mid,y);X.scale(k,k);X.globalAlpha*=cl(p*2.4);
   if(echo&&p<.75){S(()=>{X.globalAlpha*=.55;txt(v,-26*(1-p),0,size,{w,c:T.rose,check:false,mw:2000});txt(v,26*(1-p),0,size,{w,c:FOG,check:false,mw:2000})})}
   shadow(T.sh,18,0,size*.09);txt(v,0,0,size,{w,c,mw:2000})})})}
function poly(pts){X.beginPath();pts.forEach((p,i)=>i?X.lineTo(p[0],p[1]):X.moveTo(p[0],p[1]));X.closePath()}
function cut(x,y,w,h,k=28){poly([[x+k,y],[x+w,y],[x+w,y+h-k],[x+w-k,y+h],[x,y+h],[x,y+k]])}
/* extruded bevel slab: fake depth */
function slab(x,y,w,h,{face=T.card,top=T.cardHi,depth=18,edge=T.rose,k=26,glow=0}={}){S(()=>{
 shadow(T.sh,46,10,30);X.fillStyle=VOID;cut(x+depth*.6,y+depth,w,h,k);X.fill()});
 S(()=>{for(let i=depth;i>0;i-=2){X.fillStyle=T===TH.d?`rgb(${22+i/3},${12},${20})`:`rgb(${60+i},${58+i},${58+i})`;cut(x+i*.6,y+i,w,h,k);X.fill()}
 const g=X.createLinearGradient(x,y,x,y+h);g.addColorStop(0,top);g.addColorStop(1,face);X.fillStyle=g;if(glow)shadow(edge,glow);cut(x,y,w,h,k);X.fill();shadow('transparent',0);
 X.strokeStyle=edge;X.lineWidth=2.5;cut(x,y,w,h,k);X.stroke()})}
/* key term plate */
function key(s,u,{y=1600,size=92,h=176}={}){if(u<0)return;const p=eo(P(u,0,.45));const ww=Math.min(900,Math.max(520,tw(s,size)+150));
 S(()=>{X.translate(540,y);X.globalAlpha*=cl(P(u,0,.2));X.translate(-(1-p)*500,0);X.transform(1,0,(1-p)*-.35,1,0,0);
 slab(-ww/2,-h/2,ww,h,{face:T.plate,top:T.plate,edge:T.rose,depth:20});
 X.fillStyle=T.rose;poly([[ww/2-14,-h/2+20],[ww/2-30,-h/2+20],[ww/2-30,h/2-44],[ww/2-14,h/2-44]]);X.fill();
 txt(s,-6,0,size,{c:T.pink,mw:ww-110});
 const sw=P(u,.25,.6);if(sw>0&&sw<1){S(()=>{cut(-ww/2,-h/2,ww,h);X.clip();X.globalAlpha*=.35;X.fillStyle=ROSE2;const sx=ww/2-sw*(ww+160);poly([[sx,-h],[sx+60,-h],[sx-20,h],[sx-80,h]]);X.fill()})}})}
function note(lines,u,{y=1600,size=50,h=190,ww=910}={}){if(u<0)return;const p=eo(P(u,0,.45));S(()=>{X.translate(540,y+(1-p)*60);X.globalAlpha*=p;
 slab(-ww/2,-h/2,ww,h);lines.forEach((l,i)=>txt(l,0,(i-(lines.length-1)/2)*size*1.55,size,{w:i?600:800,c:i?T.sub:T.ink,mw:ww-90}))})}
/* ---------- icons, 100x100, hairline round like the Theory Gambit mark ---------- */
const I={
 person:['M50 14a15 15 0 1 1-.1 0Z','M20 86c2-24 14-36 30-36s28 12 30 36'],
 cash:['M10 30h80v44H10Z','M50 40a12 12 0 1 1-.1 0Z','M20 40v24M80 40v24','M18 22h72v40'],
 bill:['M24 10h52v80l-9-7-9 7-8-7-8 7-9-7-9 7Z','M36 30h28M36 44h28M36 58h16'],
 cup:['M30 14h40v22c0 14-9 24-20 24S30 50 30 36Z','M30 22H16c0 14 7 20 16 20M70 22h14c0 14-7 20-16 20','M50 60v16M32 86h36M38 76h24'],
 rocket:['M50 8c16 14 20 34 14 56H36C30 42 34 22 50 8Z','M50 28a8 8 0 1 1-.1 0Z','M36 50L22 66v14l15-10M64 50l14 16v14L63 70','M44 74l6 18 6-18'],
 clock:['M50 12a38 38 0 1 1-.1 0Z','M50 28v22l17 11'],
 factory:['M10 86V46l24 14V46l24 14V46l12 7V16h14v70Z','M24 72h10M46 72h10M68 72h8'],
 horn:['M14 40h18l40-22v64L32 60H14Z','M28 60l8 26h12l-6-24','M82 36c7 8 7 20 0 28'],
 lock:['M20 44h60v46H20Z','M32 44V30a18 18 0 0 1 36 0v14','M50 60v14'],
 talk:['M8 14h56v38H32L18 64V52H8Z','M72 34h20v38H82v12L68 72H42V62'],
 yes:['M20 52l20 20 40-44'],no:['M28 28l44 44M72 28L28 72'],
 link:['M38 28a24 24 0 1 1-.1 0Z','M62 28a24 24 0 1 1-.1 0Z','M50 42l8 10-8 10-8-10Z','M38 86h24'],
};
function icon(n,x,y,s,c=T.ink,lw=4){S(()=>{X.translate(x-s/2,y-s/2);X.scale(s/100,s/100);X.lineCap=X.lineJoin='round';X.lineWidth=lw;
 X.strokeStyle=c;X.save();shadow(T.sh,12,0,8);I[n].forEach(d=>X.stroke(new Path2D(d)));X.restore()})}
function diamond(x,y,r,{glow=40,c=ROSE}={}){S(()=>{shadow(c,glow);X.fillStyle=c;poly([[x,y-r],[x+r*.78,y],[x,y+r],[x-r*.78,y]]);X.fill();shadow('transparent',0);
 X.fillStyle=ROSE2;poly([[x,y-r],[x,y],[x-r*.78,y]]);X.fill();X.fillStyle='rgba(8,9,11,.35)';poly([[x,y+r],[x,y],[x+r*.78,y]]);X.fill();X.fillStyle='rgba(255,255,255,.28)';poly([[x,y-r],[x+r*.78,y],[x,y]]);X.fill()})}
function node(x,y,r,ic,u){if(u<0)return;const k=back(P(u,0,.5));S(()=>{X.translate(x,y);X.scale(k,k);S(()=>{shadow(T.sh,34,8,22);const g=X.createRadialGradient(-r*.4,-r*.5,4,0,0,r*1.3);g.addColorStop(0,T.cardHi);g.addColorStop(1,T.card);X.fillStyle=g;X.beginPath();X.arc(0,0,r,0,7);X.fill()});
 X.strokeStyle=T.rose;X.lineWidth=3;X.beginPath();X.arc(0,0,r,0,7);X.stroke();icon(ic,0,0,r*1.25,T.ink,5);box('shape',-r,-r,r,r,'node')})}
function edge(a,b,p,{c=T.sub,lw=5,dash}={}){if(p<=0)return;S(()=>{X.strokeStyle=c;X.lineWidth=lw;X.lineCap='round';shadow(T.sh,10,4,12);if(dash)X.setLineDash(dash);X.beginPath();X.moveTo(...a);X.lineTo(a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p);X.stroke()})}
/* ---------- world ---------- */
const grain=document.createElement('canvas');grain.width=grain.height=256;{const g=grain.getContext('2d'),d=g.createImageData(256,256);for(let i=0;i<d.data.length;i+=4){const v=rnd(i)*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=10}g.putImageData(d,0,0)}
function rings(cx,cy,t,base,a=1,pull=0){S(()=>{X.globalAlpha*=a;for(let i=0;i<8;i++){const r=base+i*78-((t*30+pull*200)%78);if(r<30)continue;X.strokeStyle=i%3==0?T.rose:T.sub;X.globalAlpha=a*(.34-i*.036);X.lineWidth=i%3==0?3:1.5;
 const st=t*(i%2?.35:-.28)*(1+i*.08)+i*1.7;X.beginPath();X.arc(cx,cy,r,st,st+4.3+rnd(i)*1.4);X.stroke()}})}
function backdrop(t,cy){const g=X.createRadialGradient(540,cy,60,540,cy,1250);g.addColorStop(0,T.bg2);g.addColorStop(.75,T.bg);X.fillStyle=g;X.fillRect(0,0,W,H);
 /* dust falling toward the singularity */
 for(let i=0;i<90;i++){const a=rnd(i)*6.283,life=(rnd(i+9)+t*(.04+rnd(i+3)*.07))%1,r=1150*(1-life);const x=540+Math.cos(a)*r,y=cy+Math.sin(a)*r;
  if((y<560||y>1440)&&x>60&&x<1020)continue;X.globalAlpha=life*.55;X.strokeStyle=i%7?T.sub:T.rose;X.lineWidth=2;X.beginPath();X.moveTo(x,y);X.lineTo(x+Math.cos(a)*26*life,y+Math.sin(a)*26*life);X.stroke()}
 X.globalAlpha=1;
 /* giant shapes breaking out of frame */
 S(()=>{X.globalAlpha=.13;X.strokeStyle=T.rose;X.lineWidth=46;X.translate(1130,cy+120);X.rotate(t*.12);poly([[0,-330],[286,165],[-286,165]]);X.stroke()});
 S(()=>{X.globalAlpha=.10;X.strokeStyle=T.ink;X.lineWidth=22;X.translate(-70,cy-170);X.rotate(-t*.09+.7);poly([[0,-250],[190,0],[0,250],[-190,0]]);X.stroke()});
}
function hud(t,i){S(()=>{X.strokeStyle=T.sub;X.lineWidth=3;X.globalAlpha=.7;[[36,36,1,1],[1044,36,-1,1]].forEach(([x,y,a,b])=>{X.beginPath();X.moveTo(x,y+b*60);X.lineTo(x,y);X.lineTo(x+a*60,y);X.stroke()})});
 txt('Theory Gambit',80,104,40,{f:'"Crimson Text"',w:400,it:true,al:'left',dir:'ltr'});
 txt('EQUILIBRIST',80,146,18,{f:'"DM Sans"',w:500,al:'left',c:T.sub,ls:7,dir:'ltr'});
 txt(`مرحلهٔ ${fa(i+1)} از ۵`,1000,100,30,{w:600,al:'right',mw:400});
 for(let k=0;k<5;k++){const x=988-k*56,y=148;const p=k<i?1:k==i?cl((t-ST[i])/N[i]):0;S(()=>{X.fillStyle=T.sub;X.globalAlpha=.3;X.fillRect(x-34,y-4,46,8);X.globalAlpha=1;X.fillStyle=T.rose;X.fillRect(x+12-46*p,y-4,46*p,8)})}}
const TAPE=['ULTIMATUM GAME','HOLD-UP PROBLEM','HOLD-UP PROBLEM','STACKELBERG','BACKWARD INDUCTION'];
function tape(t,i){const w=['ULTIMATUM  ◆  BACKWARD INDUCTION  ◆  LAST MOVE  ◆  ','ULTIMATUM GAME  ◆  ZERO OFFER  ◆  FAIRNESS  ◆  ','HOLD-UP  ◆  INVESTMENT  ◆  ZERO SHARE  ◆  ','STACKELBERG  ◆  COMMITMENT  ◆  FIRST MOVER  ◆  ','THINK BACKWARD  ◆  CREDIBLE THREAT  ◆  COMMIT  ◆  '][i];
 S(()=>{X.translate(540,1822);X.rotate(-.028);shadow(T.sh,26,0,-6);X.fillStyle=DROSE;X.fillRect(-640,-32,1280,64);shadow('transparent',0);X.font='44px Anton';X.direction='ltr';X.textAlign='left';X.textBaseline='middle';X.letterSpacing='3px';X.fillStyle=BONE;const L=X.measureText(w).width;for(let x=-640-(t*110)%L;x<640;x+=L)X.fillText(w,x,3)})}
function headline(a,b,u,{y=310,s1=112,s2=112}={}){slam(a,540,y,s1,u-.15);slam(b,540,y+150,s2,u-.55,{c:T.acc})}
function stamp(s,x,y,u,size=190){if(u<0)return;const p=eo(P(u,0,.3));S(()=>{X.translate(x,y);X.rotate(-.1);const k=2.6-1.6*p;X.scale(k,k);X.globalAlpha*=P(u,0,.12);const ww=tw(s,size)+90;
 slab(-ww/2,-size*.68,ww,size*1.36,{face:DROSE,top:ROSE,edge:ROSE2,glow:50});txt(s,0,0,size,{c:BONE,mw:ww-40})})}
/* ---------- scenes ---------- */
function s1(u,t){
 headline('بازی‌های گسترده','با اطلاعات کامل: مثال‌ها',u,{s1:116,s2:74,y:300});
 rings(540,960,t,110,1-.6*P(u,6,1));
 /* opening singularity */
 const gone=P(u,5.9,.5);if(gone<1)S(()=>{X.globalAlpha=1-gone;const k=back(P(u,.3,.8))*(1+gone*2);X.translate(540,960);X.scale(k,k);for(let i=0;i<6;i++){S(()=>{X.rotate(t*.5+i*.16);X.strokeStyle=T.ink;X.globalAlpha*=.55-i*.08;X.lineWidth=3;const r=250-i*34;poly([[0,r],[r*.87,-r*.5],[-r*.87,-r*.5]]);X.stroke()})}diamond(0,0,74,{glow:90})});
 const A=[540,715],B=[540,960],L=[300,1190],R=[780,1190],v=u-6.45;
 if(v>0){edge(A,B,eo(P(v,.3,.5)));edge(B,R,eo(P(v,1.1,.5)));edge(B,L,eo(P(v,1.1,.5)));
  node(...A,66,'person',v);node(...B,66,'person',v-.7);node(...R,68,'yes',v-1.5);node(...L,68,'no',v-1.6);
  S(()=>{X.globalAlpha=P(v,.5,.4);txt('پیشنهاددهنده',540,605,42);txt('پیشنهاد',660,838,36,{c:T.sub,w:600})});
  S(()=>{X.globalAlpha=P(v,1.2,.4);txt('پاسخ‌دهنده',760,960,42,{mw:300});txt('قبول',780,1300,50,{c:T.acc});txt('رد',300,1300,50,{c:T.sub})});
  const q=(v*.55)%1;S(()=>{X.translate(A[0],A[1]+90+(B[1]-A[1]-180)*eio(q));X.globalAlpha=Math.sin(q*3.14);icon('cash',0,0,80,T.acc,6)});
  /* backward induction: light runs from the leaves up */
  const b=u-15.62;if(b>0){const p1=eo(P(b,0,.8)),p2=eo(P(b,1,.8));edge([R[0]-42,R[1]-40],[B[0]+52,B[1]+44],p1,{c:T.rose,lw:11});edge([B[0],B[1]-72],[A[0],A[1]+72],p2,{c:T.rose,lw:11});
   if(p1<1)diamond(R[0]+(B[0]-R[0])*p1,R[1]+(B[1]-R[1])*p1,26);else if(p2<1&&p2>0)diamond(B[0],B[1]+(A[1]-B[1])*p2,26)}
  const e=u-18.85;if(e>0){[R,L].forEach((n,i)=>{const p=P(e,i*.15,.9);S(()=>{X.strokeStyle=T.rose;X.lineWidth=8*(1-p);X.globalAlpha=1-p;X.beginPath();X.arc(n[0],n[1],60+p*90,0,7);X.stroke()})})}
 }
 if(u>=4.6&&u<11.22){note(['چرا حرکت بعدی،','حرکت اول را عوض می‌کند؟'],u-4.6,{size:56,h:220})}
 else if(u>=11.22&&u<15.62)key('بازی اولتیماتوم',u-11.22);
 else if(u>=15.62&&u<18.85)key('استقرای معکوس',u-15.62);
 else if(u>=18.85)key('حرکت آخر',u-18.85);
}
function shardRing(u,t){const cx=540,cy=850,boom=u-13.25;
 S(()=>{X.beginPath();X.rect(-200,535,1480,635);X.clip();
 for(let i=0;i<100;i++){const a=-Math.PI/2+i*.062832,appear=eo(P(u,.2+i*.012,.45));if(appear<=0)continue;const one=i==0;let dx=0,dy=0,rot=0;
  const pull=one?eo(P(u,5.04,.7)):0;dy-=0;
  if(boom>0){const q=eo(P(boom,0,1.3));const d=q*(330+rnd(i)*620);dx+=Math.cos(a)*d;dy+=Math.sin(a)*d+q*q*120*rnd(i+4);rot=q*(rnd(i+7)-.5)*7}
  const r0=185,r1=one?285+pull*20:265;const am=a+.0314;S(()=>{X.globalAlpha=appear*(boom>0?1-P(boom,.7,.9):1);
   X.translate(cx+dx+Math.cos(am)*(r0+r1)/2+(1-appear)*Math.cos(am)*300,cy+dy+Math.sin(am)*(r0+r1)/2+(1-appear)*Math.sin(am)*300);X.rotate(am+rot);const L=(r1-r0),wd=one?13+pull*9:10;
   shadow(T.sh,8,3,9);X.fillStyle=one&&pull>0?ROSE:(i%2?T.ink:'#3a4046');X.fillRect(-L/2,-wd/2,L,wd)})}})}
function s2(u,t){
 headline('آیا ۱ درصد را','می‌پذیری؟',u);
 rings(540,850,t,330,.8);shardRing(u,t);
 if(u<13.25){S(()=>{X.globalAlpha=P(u,.8,.5);const z=u>=7.42;txt(z?'۱۰۰ : ۰':'۹۹ : ۱',540,825,88,{mw:300});txt('او  :  تو',540,912,36,{w:600,c:T.sub})})}
 else if(u<18.73)stamp('رد!',540,850,u-13.25);
 if(u>=5.04&&u<18.73){const card=(x,v,a,b,hi)=>{if(v<0)return;const p=back(P(v,0,.55));S(()=>{X.translate(x,1300+(1-p)*90);X.globalAlpha=cl(P(v,0,.25));slab(-215,-100,430,200,{glow:hi?26:0});txt(a,0,-38,50,{mw:370});txt(b,0,46,50,{c:T.acc,mw:370})})};
  card(775,u-5.04,'۹۹ پوند برای او','۱ پوند برای تو',u<7.42);card(305,u-7.42,'۱۰۰ پوند برای او','۰ پوند برای تو',u>=7.42)}
 if(u>=18.73){[[775,'bill','صورت‌حساب رستوران'],[305,'cup','جایزه با یک غریبه']].forEach(([x,ic,l],i)=>{const v=u-18.73-i*.35;if(v<0)return;S(()=>{X.translate(x,1270+(1-back(P(v,0,.55)))*80);X.globalAlpha=P(v,0,.25);slab(-215,-125,430,260);icon(ic,0,-40,120);txt(l,0,80,40,{mw:370})})});
  if(u<22)S(()=>{X.globalAlpha=P(u,19,.5);txt('همان بازی، در زندگی روزمره',540,850,52)});
 }
 if(u>=22)S(()=>{txt('اینجا پای انصاف هم وسط است',540,850,56,{mw:800})});
 if(u>=.9&&u<7.42)key('بازی اولتیماتوم',u-.9);
 else if(u>=7.42&&u<9.42)key('پیشنهاد صفر',u-7.42);
 else if(u>=9.42&&u<13.25)note(['نظریه می‌گوید:','هر مبلغ بیشتر از صفر را قبول کن'],u-9.42,{size:50});
 else if(u>=13.25&&u<18.73)note(['در آزمایش‌های واقعی:','خیلی‌ها پیشنهاد ناعادلانه را رد می‌کنند'],u-13.25,{size:48});
 else if(u>=18.73)key('عدالت',u-18.73,{size:110});
}
function core(x,y,r,t,a=1){S(()=>{X.globalAlpha*=a;S(()=>{shadow(ROSE,r*.9);const g=X.createRadialGradient(x-r*.35,y-r*.4,2,x,y,r);g.addColorStop(0,'#f6c6d6');g.addColorStop(.45,ROSE);g.addColorStop(1,'#3a0d22');X.fillStyle=g;X.beginPath();X.arc(x,y,r,0,7);X.fill()});
 for(let i=0;i<3;i++){X.strokeStyle=T.ink;X.globalAlpha=a*(.5-i*.13);X.lineWidth=2;X.beginPath();X.ellipse(x,y,r*(1.3+i*.22),r*(.34+i*.08),t*(.5+i*.2)+i,0,6.283);X.stroke()}})}
function claw(y){S(()=>{X.strokeStyle=T.ink;X.lineWidth=22;X.lineCap='round';X.lineJoin='miter';shadow(T.sh,30,10,26);
 X.beginPath();X.moveTo(540,y-600);X.lineTo(540,y-150);X.stroke();
 [-1,1].forEach(s=>{X.beginPath();X.moveTo(540,y-150);X.lineTo(540+s*190,y-80);X.lineTo(540+s*175,y+60);X.lineTo(540+s*110,y+105);X.stroke()});diamond(540,y-150,44)})}
function s3(u,t){
 headline('چرا گاهی ارزش','خلق نمی‌کنیم؟',u);
 rings(540,900,t,200,.9,P(u,7.75,2));
 const rew=u>=12.93&&u<15.14;
 let r=30+115*eio(P(u,4.06,3)),cy=910,a=P(u,.6,.6);
 const take=eio(P(u,9.2,1.2));cy-=take*460;
 if(rew){const q=eio(P(u,12.93,1.6));cy=450+q*460;r=145-115*q}
 if(u>=15.14){r=30+14*eo(P(u,15.14,1))+Math.sin(t*4)*2;cy=910}
 S(()=>{X.beginPath();X.rect(-200,712,1480,500);X.clip();
  if(!(u>10.6&&u<12.93))core(540,cy,r,t,a*(u>=17.58?.5:1));
  if(u>=7.75&&u<12.93){const down=eo(P(u,7.75,1.1));claw((u<9.2?430+down*480:cy))}
  const n=u<7.75?(u>4.06?26:0):u>=15.14?3:0;for(let i=0;i<n;i++){const q=(t*.7+rnd(i))%1;diamond(540+(rnd(i+5)-.5)*130*(1-q),1110-q*(200-r*.6),9,{glow:14})}
 });
 node(540,1155,56,'person',u-.9);
 S(()=>{X.globalAlpha=P(u,1.1,.4);txt('تو',660,1155,46,{mw:90})});
 /* stage chips */
 const st2=u>=7.75&&u<12.93;[[790,'۱ · سرمایه‌گذاری',!st2],[290,'۲ · تقسیم',st2]].forEach(([x,l,on],i)=>{const v=u-2.56-i*.25;if(v<0)return;S(()=>{X.globalAlpha=P(v,0,.3)*(u>=7.75&&!on?.75:1);slab(x-190,608,380,82,{face:on?DROSE:T.card,top:on?ROSE:T.cardHi,depth:9,k:16});txt(l,x,649,38,{c:on?BONE:T.ink,mw:330})})});
 if(u>=10.2&&u<12.93){S(()=>{X.globalAlpha=P(u,10.2,.3);txt('سهم اضافهٔ تو',540,760,46,{c:T.sub,w:600});txt('۰',540,890,200,{c:T.acc})})}
 if(rew){S(()=>{X.globalAlpha=.55+.45*Math.sin(t*14)**2;[0,1].forEach(i=>{X.fillStyle=ROSE2;poly([[870+i*55,845],[870+i*55,915],[825+i*55,880]]);X.fill()})});
  txt('از آخر به اول',230,880,44,{mw:300});
  for(let i=0;i<6;i++){S(()=>{X.globalAlpha=.16;X.fillStyle=T.ink;X.fillRect(-20,660+((i*97-t*900)%480+480)%480,1120,3)})}}
 if(u>=15.14&&u<20.59)S(()=>{X.globalAlpha=P(u,15.14,.4);txt('تلاش کم',300,900,54,{mw:300});txt('ارزش کوچک',790,900,54,{mw:300,c:T.sub})});
 if(u>=17.58&&u<20.59)S(()=>{const p=back(P(u,17.58,.45));X.translate(540,812);X.scale(2.2-1.2*p,2.2-1.2*p);X.globalAlpha=P(u,17.58,.15);slab(-78,-78,156,156,{face:DROSE,top:ROSE,glow:44});icon('lock',0,0,112,BONE,7)});
 if(u>=20.59){[[800,'rocket','بنیان‌گذار و شریک'],[280,'clock','اضافه‌کاری بی‌مزد']].forEach(([x,ic,l],i)=>{const v=u-20.59-i*.2;if(v<0)return;S(()=>{X.globalAlpha=P(v,0,.25);icon(ic,x,830,130,T.ink,4.5);txt(l,x,950,40,{mw:340})})})}
 if(u>=4.06&&u<10.2)key('سرمایه‌گذاری',u-4.06);
 else if(u>=10.2&&u<12.93)key('سهم صفر',u-10.2);
 else if(u>=12.93&&u<17.58)note(['وقتی آخرِ بازی را می‌بینی،','از همان اول کمتر مایه می‌گذاری'],u-12.93,{size:48});
 else if(u>=17.58)key('مشکل قفل‌شدگی',u-17.58);
}
const FL=1150,Q=720;
function column(x,h,u,{face,top,edge:ed}){if(h<4)return;const w=210;S(()=>{S(()=>{X.fillStyle=T.sh;X.filter='blur(14px)';X.beginPath();X.ellipse(x+20,FL+8,150,24,0,0,7);X.fill()});
 X.fillStyle='#4a2035';poly([[x+w/2,FL-h],[x+w/2+38,FL-h-28],[x+w/2+38,FL-28],[x+w/2,FL]]);X.fill();
 X.fillStyle=ROSE2;if(face==null)X.fillStyle='#8d9498';poly([[x-w/2,FL-h],[x-w/2+38,FL-h-28],[x+w/2+38,FL-h-28],[x+w/2,FL-h]]);X.fill();
 const g=X.createLinearGradient(x-w/2,0,x+w/2,0);g.addColorStop(0,top);g.addColorStop(1,face||'#24282d');X.fillStyle=g;X.fillRect(x-w/2,FL-h,w,h);
 box('shape',x-w/2,FL-h-28,x+w/2+38,FL,'col')})}
function s4(u,t){
 headline('چرا حرکت اول','می‌تواند قدرت بدهد؟',u);
 const seq=u>=8.08,ex=u>=20.18;
 rings(540,900,t,380,.55);
 if(!ex){
  /* perspective floor */
  S(()=>{X.globalAlpha=.22*P(u,.3,.6);X.strokeStyle=T.ink;X.lineWidth=2;for(let i=-9;i<=9;i++){X.beginPath();X.moveTo(540+i*70,FL);X.lineTo(540+i*120,FL+40);X.stroke()}X.beginPath();X.moveTo(-40,FL);X.lineTo(1120,FL);X.stroke()});
  if(u>=1.39)S(()=>{X.globalAlpha=P(u,seq?8.08:1.39,.3);const l=seq?'پشت سر هم':'هم‌زمان';slab(540-170,570,340,80,{face:seq?DROSE:T.card,top:seq?ROSE:T.cardHi,depth:9,k:16});txt(l,540,610,44,{c:seq?BONE:T.ink})});
  /* leader right, follower left */
  let hl=Q/3*back(P(u,1.8,.8)),hf=Q/3*back(P(u,2.1,.8));
  if(seq){const d=P(u,8.08,.5),f=eio(P(u,13.16,1));hl=Q/2*cl(d*4);hf=Q/3+(Q/4-Q/3)*f}
  S(()=>{if(seq){const d=P(u,8.3,.35);X.translate(0,-(1-d*d)*520);X.beginPath();X.rect(0,668-(-(1-d*d)*520),1080,522);X.clip()}
   if(!seq||u>=8.3)column(750,seq?Q/2:hl,u,{face:'#5c1534',top:ROSE})});
  column(310,hf,u,{face:null,top:'#6d747a'});
  if(seq&&u>8.65){const p=P(u,8.65,.8);S(()=>{X.globalAlpha=1-p;X.strokeStyle=T.rose;X.lineWidth=10*(1-p);X.beginPath();X.ellipse(750,FL,120+p*430,24+p*60,0,0,7);X.stroke()})}
  S(()=>{X.globalAlpha=P(u,2.4,.4);
   const lf=seq?(u<8.9?'':'۱/۲'):'۱/۳',ff=seq&&u>13.7?'۱/۴':'۱/۳';
   if(lf)txt(lf,760,FL-(seq?Q/2:Q/3)-90,76,{c:T.acc});txt(ff,320,FL-hf-90,76)});
  S(()=>{X.globalAlpha=P(u,.5,.4);icon('factory',860,1262,76);txt('رهبر',750,1262,46,{mw:130});icon('factory',430,1262,76);txt('دنبال‌کننده',270,1262,46,{mw:220})});
  S(()=>{X.globalAlpha=.9*P(u,3,.5);txt('مقدار تولید · مثال با تقاضای خطی',540,1345,30,{w:600,c:T.sub})});
 } else {
  S(()=>{const p=back(P(u,20.18,.5));X.translate(540,860);X.scale(p,p);node(0,0,190,'horn',u-20.18)});
  if(u>20.5){for(let i=0;i<3;i++){const q=(t*.8+i/3)%1;S(()=>{X.globalAlpha=1-q;X.strokeStyle=T.rose;X.lineWidth=5;X.beginPath();X.arc(540,860,205+q*90,0,7);X.stroke()})}
   S(()=>{X.globalAlpha=P(u,20.5,.4);txt('اول اعلام کن، بعد رقیب واکنش نشان می‌دهد',540,1240,48)})}
 }
 if(u>=1.39&&u<8.08)note(['هر دو با هم تصمیم می‌گیرند:','تولید هر کدام یک‌سوم'],u-1.39,{size:48});
 else if(u>=8.08&&u<13.16)key('تعهد',u-8.08,{size:110});
 else if(u>=13.16&&u<16.47)key('واکنش دنبال‌کننده',u-13.16,{size:84});
 else if(u>=16.47&&u<20.18)key('مزیت حرکت اول',u-16.47);
 else if(u>=20.18)note(['اعلام ظرفیت تولید','تعهدی که پس گرفتنش سخت است'],u-20.18,{size:52});
}
const MK={outer:[[627.5,388],[348,803],[906,803]],hole:[[627.5,462],[428,762],[827,762]],in:[[627.5,530],[505,718],[752,718]],ih:[[627.5,556],[528,704],[727,704]],
 p:["M564.5 282.1A330 330 0 0 0 564.5 929.9A332.6 332.6 0 0 1 564.5 282.1Z","M690.5 282.1A330 330 0 0 1 690.5 929.9A331.8 331.8 0 0 0 690.5 282.1Z","M627.5 230Q631 262 690 278Q631 294 627.5 326Q624 294 565 278Q624 262 627.5 230ZM627.5 30Q628.4 196 636 238L619 238Q626.6 196 627.5 30ZM634 322Q629.8 354 628.2 388L626.8 388Q625.2 354 621 322Z","M627.5 882Q631 914 690 930Q631 946 627.5 978Q624 946 565 930Q624 914 627.5 882ZM627.5 1205Q628.4 1024 636 974L619 974Q626.6 1024 627.5 1205ZM634 886Q629.8 854 628.2 805L626.8 805Q625.2 854 621 886Z"]};
function mark(x,y,h){S(()=>{const k=h/1180;X.translate(x,y);X.scale(k,k);X.translate(-627,-617);const g=X.createLinearGradient(348,803,906,388);g.addColorStop(0,T===TH.d?'#b9ad9b':'#3f3a34');g.addColorStop(1,T===TH.d?'#f1e8db':'#08090b');X.fillStyle=g;shadow(T.sh,20,0,14);
 MK.p.forEach(d=>X.fill(new Path2D(d)));[[MK.outer,MK.hole],[MK.in,MK.ih]].forEach(([a,b])=>{X.beginPath();[a,b].forEach(q=>{q.forEach((p,i)=>i?X.lineTo(...p):X.moveTo(...p));X.closePath()});X.fill('evenodd')})})}
function s5(u,t){
 const fin=u>=18.26;
 if(!fin){headline('قبل از پیشنهاد،','از آخر شروع کن',u);rings(540,900,t,240,.7,u*.05);
  [['استقرای معکوس',5.49],['تهدید معتبر',7.0],['تعهد واقعی',8.34]].forEach(([s,a],i)=>{const v=u-a;if(v<0)return;const y=680+i*220;
   if(u<9.82)key(s,v,{y:y+40,size:80,h:160})});
  if(u<5.49){S(()=>{X.translate(540,930);const k=back(P(u,.6,.7));X.scale(k,k);X.rotate(Math.sin(t)*.08);diamond(0,0,190,{glow:120})});
   S(()=>{X.globalAlpha=P(u,1.4,.5);txt('سه ابزار برای بازی‌های واقعی',540,1280,52)})}
  if(u>=9.82){[['talk','پیشنهاد در مذاکره',9.82],['link','سرمایه‌گذاری مشترک',12.56],['horn','اعلام عمومی یک تصمیم',14.2]].forEach(([ic,l,a],i)=>{const v=u-a;if(v<0)return;const p=eo(P(v,0,.55)),y=690+i*275;
     S(()=>{X.translate(540-(1-p)*1100,y);X.transform(1,(1-p)*.12,0,1,0,0);X.globalAlpha=P(v,0,.2);slab(-440,-110,880,220,{glow:(i==2?u<16.13:u<a+2.3)?30:0});
      icon(ic,-310,0,130);S(()=>{X.fillStyle=T.rose;X.fillRect(-205,-65,4,130)});
      txt(fa(i+1),385,-2,82,{c:T.acc,al:'center'});txt(l,100,0,52,{mw:450})})});
   if(u>=16.13)S(()=>{X.globalAlpha=P(u,16.13,.4);txt('در هر سه، اول واکنش را پیش‌بینی کن',540,1610,50)})}
 } else {const v=u-18.26;rings(540,430,t,190,.6,v*.05);
  S(()=>{const k=back(P(v,0,.8));X.translate(540,400);X.scale(k,k);mark(0,0,400)});
  const L=[['قبل از اینکه پیشنهاد بدهی',T.ink,0],['یا سرمایه‌گذاری کنی،',T.ink,.7],['از خودت بپرس طرف مقابل',T.acc,3.3],['بعد از حرکت تو',T.acc,4.1],['چه کار می‌کند.',T.acc,4.9]];
  L.forEach(([s,c,d],i)=>slam(s,540,780+i*142+(i>1?40:0),76,v-d-.3,{c,stag:.12}));
  S(()=>{X.globalAlpha=P(u,25.09,.6);X.fillStyle=T.rose;X.fillRect(390,1530,300,4);txt('Theory Gambit',540,1612,84,{f:'"Crimson Text"',w:400,it:true,dir:'ltr'});txt('FEEL  /  SEE  /  PROVE',540,1700,24,{f:'"DM Sans"',w:500,c:T.sub,ls:6,dir:'ltr'})});
 }
}
const SC_F=[s1,s2,s3,s4,s5],THEME=['d','l','d','l','d'];
const HITS=[[.3,4.6,11.22,15.62,18.85],[.9,5.04,7.42,13.25,18.73],[4.06,8.85,10.2,17.58],[8.65,13.16,16.47,20.18],[5.49,7,8.34,9.82,12.56,14.2,18.26]];
function panel(i,t){T=TH[THEME[i]];const u=t-ST[i];S(()=>{X.beginPath();X.rect(0,0,W,H);X.clip();backdrop(t,i==4&&u>18.26?430:900);
 let sh=0,fl=0;HITS[i].forEach(h=>{const d=u-h;if(d>=0&&d<.35){sh=Math.max(sh,(1-d/.35));if(d<.16)fl=Math.max(fl,1-d/.16)}});
 S(()=>{const z=1+.012*cl(u/N[i])+sh*.008;X.translate(540,960);X.scale(z,z);X.translate(-540+Math.sin(t*91)*9*sh,-960+Math.cos(t*77)*7*sh);SC_F[i](u,t)});
 hud(t,i);tape(t,i);
 if(fl>0){X.globalAlpha=fl*.16;X.fillStyle=ROSE2;X.fillRect(0,0,W,H);X.globalAlpha=1}
 })}
function render(t){BOXES=[];X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;
 let i=0;while(i<4&&t>=ST[i+1]-.35)i++;
 /* right-to-left reading: the next level arrives from the left, with a blade edge */
 const q=i>0?P(t,ST[i]-.35,.6):1;
 if(q<1){const e=eio(q);S(()=>{X.translate(W*e,0);panel(i-1,t);});S(()=>{X.translate(-W*(1-e),0);panel(i,t)});
  S(()=>{const x=W*e,wd=300*Math.sin(q*Math.PI);T=TH.d;shadow(ROSE,60);const g=X.createLinearGradient(x-wd,0,x+wd,0);g.addColorStop(0,DROSE);g.addColorStop(1,ROSE);X.fillStyle=g;poly([[x-wd/2+90,-10],[x+wd/2+90,-10],[x+wd/2-90,1930],[x-wd/2-90,1930]]);X.fill();shadow('transparent',0);
   X.save();X.clip();txt(fa(i+1),x,960,430,{c:BONE,check:false});X.restore();X.globalAlpha=.7;X.fillStyle=ROSE2;for(let k=0;k<16;k++)X.fillRect(x-260*rnd(k)-wd/2,rnd(k+3)*1920,230*Math.sin(q*3.14),4)})}
 else panel(i,t);
 X.save();X.fillStyle=X.createPattern(grain,'repeat');X.translate((Math.floor(t*30)*37)%256,(Math.floor(t*30)*91)%256);X.fillRect(-256,-256,W+512,H+512);X.restore();
}
