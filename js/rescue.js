'use strict';
/* 종전 이후 : 3구역의 보스, 구조함 「등대」.
   탐조등으로 비추고 쏜다(물속으로 숨으면 놓친다) / 폭뢰를 던진다(물속에서만 터진다) / 어뢰 / 구명정.
   뱃머리의 문이 열리면 등대의 렌즈가 드러난다. 지치면 물의 높이까지 바꾼다 */
const B3Y=.4,B3L=[2.0,6.15,0],B3G=[.2,4.35,0],B3S=['spot','depth','make','torp','boat','make'],LAMPHP=60;
const b3M=b=>mm(T(G.cx+b.x,b.y,-3.4),mm(RZ(b.rl||0),RY(.70)));
const b3New=()=>({hp:720,max:720,x:F.hw+18,y:0,home:F.hw-8.0,t:0,ai:'in',at:0,op:0,fl:0,n:0,k:0,wo:0,sa:Math.PI+.35,lit:0,lamp:{hp:LAMPHP,off:0,fl:0}});
const b3Front=b=>b.cx-1.7,mid=()=>{const x=G.cx-F.hw*.4;return(waterY(x)+floorY(x))/2};
const gunB=(b,n,sp=.108,w=.22)=>{const x=b.gx,y=b.gy,A=aimP(x,y);for(let i=0;i<n;i++)fire(x,y,A+(i-(n-1)/2)*w,sp);flashAt(x,y,.8);b.rc=8;SND.sfx('cannon')};
function lampHit(b,d,x,y){const l=b.lamp;if(l.off)return;l.hp-=d;l.fl=3;sparks(x,y,3,[2.4,2.2,1.6],.14);SND.sfx('hit');if(l.hp<=0){boom(b.lx,b.ly,1.4);l.off=900;addScore(1500);toast('탐조등이 깨졌습니다. 다시 켜질 때까지 비추지 못합니다',170);if(b.ai=='spot'){b.at=1e3}}}
// 탐조등 : 천천히 따라온다. 물 위에서 빛에 잠깐 머물면 포가 겨눈다. 물속은 비추지 못한다
function lampStep(b,on){const l=b.lamp,p=G.p;if(l.fl)l.fl--;if(l.off){b.on=0;if(l.off%16==0)part({t:2,L:0,x:b.lx,y:b.ly+.3,z:.2,vy:.035,n:50,s0:.4,s1:1.2,c:[.10,.11,.11],a:.7});if(!--l.off){l.hp=LAMPHP;SND.sfx('spot');toast('탐조등이 다시 켜졌습니다',110)}return}
  b.on=lerp(b.on||0,on?1:0,.07);const want=on&&!G.wet&&!p.dead?aimP(b.lx,b.ly):Math.PI+.38+Math.sin(b.t*.017)*.34;let d=want-b.sa;d=Math.atan2(Math.sin(d),Math.cos(d));b.sa+=clamp(d*.08,-.019,.019);
  if(!on||b.on<.7||p.dead){b.lit=0;return}const A=aimP(b.lx,b.ly),e=Math.abs(Math.atan2(Math.sin(A-b.sa),Math.cos(A-b.sa)));if(!G.wet&&e<.115){b.lit++;if(b.lit==1)SND.sfx('lock');if(b.lit==26){gunB(b,3);b.lit=-34}}else if(b.lit>0)b.lit=Math.max(0,b.lit-2);else if(b.lit<0)b.lit++}
function b3Step(){const b=G.boss,p=G.p,rage=b.hp<b.max*RG(.45);b.t++;b.at++;if(b.fl)b.fl--;if(b.rc)b.rc--;b.y=lerp(b.y,(SEA.lv+2.3)*.72+Math.sin(b.t*.021)*.22,.06);b.rl=Math.sin(b.t*.017)*.014;
  const m=b3M(b),co=flat(tp(m,[-.4,B3Y,0])),la=flat(tp(m,B3L)),gu=flat(tp(m,B3G));b.cx=co[0];b.cy=co[1];b.lx=la[0];b.ly=la[1];b.gx=gu[0]-1;b.gy=gu[1];
  // 지치면 : 비출 때는 물을 빼서 숨을 곳을 줄이고, 폭뢰를 던질 때는 물을 채운다
  G.wo+=clamp(b.wo-G.wo,-.032,.032);
  const go=a=>{b.ai=a;b.at=0;b.wo=0;if(rage){b.wo={spot:-2.4,depth:2.9,torp:1.8}[a]||0;if(b.wo){SND.sfx('foghorn');if(!b.tid){b.tid=1;toast('구조함이 물의 높이를 바꿉니다',150)}}}},next=()=>{let a=B3S[b.n++%B3S.length];if(a=='spot'&&b.lamp.off)a='depth';go(a)},t=b.at,o0=b.op;
  b.op=clamp(b.op+(b.ai=='make'||b.ai=='dead'?.022:-.03));if(!o0&&b.op&&b.ai=='make')SND.sfx('vent');if(b.ai!='dead')lampStep(b,'spot in depth'.includes(b.ai)||rage&&b.ai=='torp');if(b.t%5==0){const x=b.cx-1.2+rnd(0,2);part({t:2,L:0,x,y:waterY(x)+.1,z:.4,vx:-.02,vy:.012,n:34,s0:.4,s1:1.1,c:FOAM,a:.5})}
  const spot=x=>clamp(x,-F.hw+2.6,b3Front(b)-G.cx-3.4),sky=(dx,dy=0,d=0)=>{const x=G.cx+spot(p.x+dx);flare(b.gx+1,b.gy+.5,x,G.wet?waterY(x)+2+dy:p.y+dy,2.3,d)},keg=(dx,d=0)=>{const y=G.wet?p.y:mid();lob(b.gx+1.4,b.gy+.4,G.cx+spot(p.x+dx),y,2.5,d)};
  switch(b.ai){
   case'in':{b.x=lerp(F.hw+18,b.home,sst(0,185,t));if(t==20)SND.sfx('foghorn');if(t<180&&t%6==0)splash(G.cx+b.x-2,1.3);if(t<180)shake(2);if(t>225)next();break}
   case'spot':{if(t==1){SND.sfx('spot');if(!b.s1){b.s1=1;toast('빛에 걸리면 쏩니다. 물속에 들어가면 놓칩니다',180)}}const L=rage?[50,95,140,185,230,275]:[70,130,190,250],i=L.indexOf(t);if(i>=0){sky([0,3.8,-3.4,0,-4,2][i],[0,1,-1,0,1.4,-1][i]);b.rc=6}if(t>(rage?340:320))next();break}
   case'depth':{if(t==1&&!b.s2){b.s2=1;toast('폭뢰는 물속에서만 위험합니다',160)}const L=rage?[20,56,92,128,164,200]:[24,66,108,150,192],i=L.indexOf(t);if(i>=0){keg([0,4.6,-4.2,0,5,-3][i]);b.rc=6}if(rage?[74,146,218].includes(t):t==130||t==214)sky(0);if(t>300)next();break}
   case'torp':{const L=rage?[12,58,104,150]:[12,78,144],i=L.indexOf(t);if(i>=0){const x=()=>b.cx-1.4,y=G.wet?p.y:mid(),lo=floorY(G.cx-6)+1,hi=waterY(G.cx-6)-.9;torp(clamp(y,lo,hi),0,x,.24);if(rage||i==1)torp(clamp(y+(y>mid()?-2.6:2.6),lo,hi),14,x,.24)}if(!G.wet&&!p.dead&&(t==70||t==140||t==210))gunB(b,3);if(t>270)next();break}
   case'boat':{if((rage?[16,96,176]:[16,110]).includes(t)){const x=b.cx-2.2;foe('o',x,waterY(x)+.5,{c:20});splash(x,1.6);SND.sfx('clank')}if([130,200].includes(t)&&!p.dead)sky(t==130?0:2.6);if([60,84].includes(t))foe('f',b.cx-1.6,mid(),{y0:mid()+(t==60?1:-1),ph:t});if(t>(rage?330:290))next();break}
   case'make':{const L=rage?440:410,k=b.k%3,X=b.cx-1.3,Y=b.cy;if(t==1)say('','등대의 렌즈가 드러났습니다',90);
      if(k==0&&[70,100,130,160].includes(t)){foe('d',X,Y,{mv:'dive',st:0,a:Math.PI+(t%60==40?-.7:.7),ph:0,sp:.05});SND.sfx('clank')}if(k==1&&[80,140,200].includes(t))keg(t==140?3.6:0);if(k==2&&(t==80||t==200)){foe('o',X-1,waterY(X-1)+.5,{c:20});splash(X-1,1.6);SND.sfx('clank')}
      for(const q of rage?[130,250,360]:[170,270,360])if(t==q){const n=rage?8:7;for(let i=0;i<n;i++)fire(b.cx-.6,b.cy,Math.PI+(i-(n-1)/2)*.31,.092);SND.sfx('ring')}if(t>L){b.k++;next()}break}
   case'dead':b3Dead(b);return}
  const w=b3Front(b)-G.cx-.9;if(p.x>w)p.x=w}
function b3Hit(s){const b=G.boss;if(!b||b.ai=='dead'||b.lx==null)return 0;const l=b.lamp;if(!l.off&&Math.hypot(s.x-b.lx,s.y-b.ly)<1.05+s.r&&!(s.hit&&s.hit.includes(l))){lampHit(b,s.d,s.x,s.y);return-1}
  if(s.y>b.y+3.9)return s.x>b.cx+4.6?.12:0;if(b.op>.6&&Math.abs(s.y-b.cy)<1.55+s.r*.5)return s.x>b.cx-1.3?1:0;return s.x+s.r>b.cx-1.5?.12:0}
const b3Blast=(x,y,R,d)=>{const b=G.boss;if(!b.lamp.off&&Math.hypot(b.lx-x,b.ly-y)<R+.8)lampHit(b,d,b.lx,b.ly)};
function b3Dead(b){const t=b.at;b.wo=0;b.on=0;if(t==1){G.tw=[];G.dc=[];G.fl=[]}if(t<170){shake(t<120?6:3);if(t%9==0)boom(b.cx+rnd(-.5,6),b.y+rnd(-5,7),rnd(.9,1.8));if(t%30==0)SND.sfx('big')}b.calm=sst(200,330,t);
  if(t==215){SND.sfx('ack');SND.play('peace')}if(t==235)talk('구조함 「등대」','종전 명령 확인. 수색을 마칩니다.');if(t==375)talk('구조함 「등대」','등불을 끕니다.');if(t==485)talk('','300년 만에 비가 그쳤습니다.');if(t==630)over(1)}

function b3Draw(){const b=G.boss,m=b3M(b),cm=b.calm||0,o=sst(0,1,b.op),f=b.fl&&b.op>.6?.35:0,l=b.lamp;if(b.lx==null)return;GFX.put(M.b3,m);for(const s of[1,-1])GFX.put(M.b3door,mm(m,mm(S(1,1,s),mm(T(-.95,B3Y,2.55),RY(o*2.5)))),b.fl&&!f?.25:0);
  // 뱃머리 안의 렌즈
  const hot=[1,.74,.36],pu=.85+.15*Math.sin(b.t*.10),c=hot.map((v,i)=>lerp(v,MINT[i]*.8,cm)*lerp(.35,1,o)*pu*(cm>.98?.8:1)),q=tp(m,[1.0,B3Y,0]);GFX.put(M.b3core,mm(m,mm(T(1.0,B3Y,0),RY(b.t*.03*(1-cm)))),f*1.5,c[0],c[1],c[2]);GFX.sp(1,0,q[0]-.5,q[1],q[2]+1.4,4.2*o+.5,4.2*o+.5,c[0]*.5,c[1]*.5,c[2]*.5,o);GFX.light(q[0]-3,q[1],q[2]+3,16,c[0]*8*o,c[1]*8*o,c[2]*8*o,9);
  GFX.light(G.cx+b.x-4,b.y+7,6,17,2.5,2.9,3.1,8);GFX.light(G.cx+b.x+4,b.y+1,8,14,1.7,2.0,2.1,7);
  // 탐조등과 포
  const A=b.sa,on=b.on||0,[x,y,z]=tp(m,B3L),off=l.off||b.ai=='dead';GFX.put(M.b3lamp,mm(T(x,y,z),RZ(A+Math.PI+(off?.35:0))),l.fl?.7:0);const gp=tp(m,B3G),ga=G.p.dead?Math.PI:aimP(b.gx,b.gy);b.ga=lerp(b.ga??Math.PI,clamp(ga<0?ga+TAU:ga,2.5,4.0),.08);GFX.put(M.b3gun,mm(T(gp[0]+(b.rc||0)*.05,gp[1],gp[2]),mm(RZ(b.ga+Math.PI),RY(.2))));if(cm<.6)GFX.sp(1,0,b.gx,b.gy,.6,.6,.6,RED[0]*.7,RED[1]*.7,RED[2]*.7);
  if(!off){GFX.sp(2,0,b.lx-Math.cos(-A)*-.6,b.ly+Math.sin(A)*.6,.7,1.0+on*.8,1.0+on*.8,1.5+on*1.4,1.3+on*1.2,.95+on*.8);GFX.sp(1,4,b.lx,b.ly,.8,1.2,1.2,1.0,.75,.35,.35+.2*Math.sin(b.t*.12));
    if(on>.03){const C=Math.cos(A),N=Math.sin(A),s=waterY(b.lx+C*10),L=N<-.02?Math.min(34,(b.ly-s)/-N):34,h=b.lit>0?1+b.lit/30:1,k=on*.34*h;GFX.sp(1,6,b.lx+C*L/2,b.ly+N*L/2,.2,L/2,L*.125,1.0*k,.92*k,.70*k,1,A);if(L<34){const X=b.lx+C*L;GFX.sp(1,0,X,waterY(X),.4,L*.16,.7,1.1*k,1.05*k,.85*k);GFX.light(X,waterY(X)+1,1.5,8,2.6*on,2.4*on,1.8*on,5)}
      if(b.lit>0&&!G.p.dead){const X=G.cx+G.p.x,u=b.lit/30;GFX.sp(2,4,X,G.p.y,.6,2.0-u*1.0,2.0-u*1.0,1.3,.3,.12,.5+.5*u)}}}
  if(b.hp<b.max*.45&&cm<.4&&b.t%8==0){const e=tp(m,[rnd(3,9),6,rnd(-2,3)]);part({t:2,L:0,x:e[0],y:e[1],z:e[2],vx:rnd(-.03,.01),vy:.04,n:70,s0:.8,s1:2.4,c:[.09,.09,.09],a:.7})}}

const K3={hull:'#8d958c',hull2:'#6b746e',low:'#5e3228',deck:'#4a5550'};
const b3Of=b=>{// plan : 위에서 본 배의 윤곽을 h 높이로 세운다
  const plan=(pts,y0,y1,bv=.1)=>b.in(0,(y0+y1)/2,0,R90,0,0,1,b=>b.prism(pts,y1-y0,bv)),full=(nose,w,L=16)=>[[nose,-w*.62],[nose,w*.62],[nose+3.3,w],[L,w],[L,-w],[nose+3.3,-w]];
  b.p(K3.low,.65,.35,0,1);plan(full(.9,2.3),-6.0,-4.9);plan(full(.0,3.1),-4.95,-3.6);b.p('#1d2526',.6,.35,0,1);plan(full(-.55,3.6),-3.65,-3.0);b.p(K3.hull,.55,.35,0,1);plan(full(-.95,3.9),-3.05,-1.85);plan(full(-1.1,4.0),2.55,3.45);
  for(const s of[1,-1]){const q=[[-1.0,2.5],[-1.0,2.72],[2.5,3.95],[16,3.95],[16,2.5]];plan(s>0?q:q.map(([x,z])=>[x,-z]).reverse(),-1.9,2.6,.06)}
  // 문 안쪽의 어두운 방
  b.p('#1b2325',.9,.1).in(3.4,B3Y,0,0,0,0,1,b=>b.bx(.4,4.4,5,1));for(let i=0;i<4;i++)b.p('#2b3638',.8,.3,0,2).in(3.1,B3Y,-2+i*1.33,0,0,0,1,b=>b.bx(.3,4.4,.2,1));b.p(C.haz,.55,.35,0,9);for(const y of[2.62,-1.86])b.in(-1.14,y,0,0,-R90,0,1,b=>b.bx(4.8,.30,.05));
  // 뱃전, 난간
  b.p(K3.hull2,.55,.4,0,1);plan(full(-1.25,4.08),3.4,3.62,.03);b.p(C.steel,.5,.6,0,2);for(let i=0;i<12;i++)b.in(2.6+i*1.15,4.05,3.95,0,0,0,1,b=>b.bx(.07,.8,.07));b.in(9,4.45,3.95,0,0,0,1,b=>b.bx(13.4,.07,.07));b.in(9,4.1,3.95,0,0,0,1,b=>b.bx(13.4,.05,.05));
  // 등대 탑
  b.p('#aab0a2',.5,.3,0,1).in(2.0,3.5,0,0,0,R90,1,b=>b.lathe([[0,0],[0,1.15],[.25,1.1],[1.55,.72],[1.55,0]],16));b.p('#7c2d20',.55,.3,0,1).in(2.0,4.2,0,0,0,R90,1,b=>b.lathe([[0,.93],[0,.95],[.42,.83],[.42,.81]],16));b.p(C.dk,.5,.6,0,2).in(2.0,5.05,0,0,0,R90,1,b=>b.lathe([[0,0],[0,1.0],[.12,1.0],[.12,0]],16));b.p(C.steel,.4,.8,0,2);for(const s of[-1,1])b.in(2.0,5.6,s*.88,0,0,0,1,b=>b.bx(.3,1.3,.14));
  // 선교 : 층마다 창, 앞면에 붉은 외눈
  b.p(K3.hull,.55,.35,0,1);b.in(9.4,4.6,0,0,0,0,1,b=>b.box(8.6,2.1,6.6,.14));b.in(9.2,6.55,0,0,0,0,1,b=>b.box(7.0,2.0,5.8,.14));b.p(K3.hull2,.55,.4,0,1);b.in(9.2,7.62,0,0,0,0,1,b=>b.box(7.6,.22,6.4,.05));b.p('#0e1517',.2,.4).in(5.66,6.75,0,0,0,0,1,b=>b.bx(.1,.8,5.0,1));b.p(RED,.3,0,4.2,5).in(5.60,6.75,0,0,0,0,1,b=>b.bx(.08,.16,4.0,1));
  for(const[y,z,n]of[[4.75,3.34,7],[6.75,2.94,6]])for(let i=0;i<n;i++){const on=0;b.p(on?[.75,.95,1]:'#0e1517',.3,on?0:.4,on?1.3:0,on?5:0).in(6.4+i*1.0,y,z,0,0,0,1,b=>b.bx(.62,.62,.05))}
  b.p(K3.low,.55,.4,0,1).in(9.4,3.75,3.36,0,0,0,1,b=>b.bx(8.4,.28,.05));
  // 굴뚝, 돛대, 접시
  b.p('#7c2d20',.55,.35,0,1).in(11.0,9.0,0,0,0,0,1,b=>b.prism([[-1.3,-1.5],[-.9,1.5],[1.4,1.5],[1.6,-1.5]],2.4,.2));b.p('#1d2526',.6,.4).in(11.2,10.4,0,0,0,0,1,b=>b.box(2.4,.5,2.5,.05));b.in(11.0,9.1,1.26,0,0,0,1,b=>b.decal(1.7,1.7,DEC3.ring));b.p(C.steel,.5,.6,0,2);b.in(7.2,9.6,0,0,0,0,1,b=>b.bx(.2,4,.2));b.in(7.2,9.6,0,0,0,0,1,b=>b.bx(.12,.12,3.2));b.in(7.2,10.6,0,0,0,0,1,b=>b.bx(.12,.12,2.0));b.p(C.dk,.5,.6,0,2).in(6.9,8.6,0,0,0,0,1,b=>b.box(.7,.4,2.6,.08));
  // 옆면의 구명환과 이름, 녹물, 닻
  b.in(3.75,.55,4.0,0,0,0,1,b=>b.decal(2.5,2.5,DEC3.ring));b.in(7.0,.55,4.0,0,0,0,1,b=>b.decal(3.9,1.95,DEC3.name));b.p('#7c2d20',.55,.35,0,1).in(9.2,-1.35,3.98,0,0,0,1,b=>b.bx(13.2,.42,.05));b.p(C.dk,.6,.6,0,2);for(const x of[3.2,6.1,10.2,12.6])b.in(x,2.2,4.0,0,0,0,1,b=>b.lathe([[-.22,0],[-.22,.16],[.22,.16],[.22,0]],8));
  // 옆에 매단 구명정과 기둥
  for(const x of[6.6,10.0]){b.in(x,5.15,4.5,0,0,0,1,b=>{b.p('#7a3524',.6,.3,0,1).prism([[-1.45,.1],[-1.1,-.5],[1.1,-.5],[1.45,.1]],1.1,.12);b.p('#a8a594',.8,.05,0,6).prism([[-1.35,.1],[-.9,.5],[.9,.5],[1.35,.1]],.95,.1)});b.p(C.steel,.45,.7,0,2);for(const s of[-1.1,1.1])b.tube([[x+s,3.6,3.7],[x+s,5.9,3.75],[x+s,6.4,4.2],[x+s,6.35,4.6],[x+s,5.5,4.6]],.10,6)}};
Object.assign(M,{b3:new Mesh(1,b3Of,{st:3}),
  // 뱃머리의 문 : 경첩이 원점, 문짝은 -z 쪽으로
  b3door:new Mesh(2,b=>{b.p(K3.hull,.55,.35,0,1).in(-.05,0,-1.26,0,0,0,1,b=>b.box(.42,4.35,2.5,.08));b.p('#7c2d20',.55,.35,0,1).in(-.28,-1.0,-1.26,0,0,0,1,b=>b.bx(.04,.6,2.46,1));b.p(C.haz,.55,.35,0,9).in(-.28,0,-2.36,0,-R90,R90,1,b=>b.bx(4.2,.22,.04));b.p(C.steel,.45,.7,0,2);for(const y of[-1.5,.3,1.5])b.in(-.26,y,-1.0,0,0,0,1,b=>b.bx(.14,.16,1.9,1));for(const y of[-1.6,1.6])b.in(.05,y,0,0,0,R90,1,b=>b.lathe([[-.3,0],[-.3,.2],[.3,.2],[.3,0]],8))},{st:3}),
  // 등대의 렌즈 : 물결처럼 골이 진 유리통
  b3core:new Mesh(1,b=>{b.p([1,1,1],.35,0,1.5,5).in(0,0,0,0,0,R90,1,b=>b.lathe([[-1.9,.35],[-1.7,.80],[-1.35,.68],[-1.3,.98],[-.95,.82],[-.9,1.10],[-.5,.94],[-.45,1.18],[.45,1.18],[.5,.94],[.9,1.10],[.95,.82],[1.3,.98],[1.35,.68],[1.7,.80],[1.9,.35]],20));b.p(C.dk,.5,.6,0,2);for(const y of[-1.95,1.95])b.in(0,y,0,0,0,R90,1,b=>b.lathe([[-.14,0],[-.14,1.1],[.14,1.1],[.14,0]],20));for(const y of[-1.32,-.92,-.47,.47,.92,1.32])b.in(0,y,0,0,0,R90,1,b=>b.lathe([[-.045,.8],[-.045,Math.abs(y)<.6?1.20:Math.abs(y)<1?1.12:1.0],[.045,Math.abs(y)<.6?1.20:Math.abs(y)<1?1.12:1.0],[.045,.8]],20));for(let i=0;i<4;i++)b.in(Math.cos(i*R90)*1.24,0,Math.sin(i*R90)*1.24,0,-i*R90,0,1,b=>b.bx(.12,3.9,.14,1))},{st:3}),
  b3lamp:new Mesh(1,b=>{b.p('#5a665f',.45,.6,0,2).lathe([[-.70,.86],[-.62,.94],[-.1,.90],[.55,.62],[.75,.34],[.78,0]],18);b.p([1,.92,.70],.3,0,2.6,5).lathe([[-.70,.84],[-.78,.5],[-.80,0]],18);b.p(C.haz,.55,.35,0,9).lathe([[-.30,.915],[-.30,.94],[-.08,.93],[-.08,.90]],18);b.p(C.dk,.5,.6);for(let i=-1;i<2;i++)b.in(-.80,i*.42,0,0,0,0,1,b=>b.bx(.05,.05,1.5,1))},{st:3}),
  b3gun:new Mesh(1,b=>{b.p('#5a665f',.5,.5,0,1).ball(.62,14,9);b.p(C.steel,.4,.8);for(const z of[-.24,.24])b.in(-.7,.05,z,0,0,0,1,b=>b.lathe([[-.75,0],[-.75,.13],[-.55,.13],[-.55,.09],[.3,.10],[.3,0]],8));b.p(RED,.3,0,4.5,5).in(-.56,.32,0,0,0,.4,1,b=>b.bx(.06,.10,.5,1))},{st:3})});
S3.B={name:'구조함 「등대」',sub:'신호를 기다린 지 109,580일째',open:'렌즈 노출',new:b3New,step:b3Step,draw:b3Draw,hit:b3Hit,front:b3Front,blast:b3Blast};
