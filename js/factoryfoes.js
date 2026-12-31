'use strict';
/* 종전 이후 : 2구역의 장치(프레스, 쇳물)와 새 적(톱바퀴, 장갑 운반기, 매달린 드론), 보스 「조립기 12호」 */
const S2=STG[2];
const PLK=.3; // 앞판에 맞은 보통 탄이 주는 피해의 몫
Object.assign(KIND,{w:{hp:5,r:.85,pt:200},a:{hp:16,r:1.35,pt:800},h:{hp:2,r:.85,pt:150}});

/* ---- 프레스 : 붉은 기둥으로 알린 뒤 내려친다. 한 박자 = 쉼 ~110, 예고 ~158, 내려침 ~166, 멈춤 ~196, 올라감 ~230 ---- */
const ramK=u=>u<158?0:u<166?((u-158)/8)**2:u<196?1:1-sst(196,230,u),ramU=r=>r.t0!=null?G.t-r.t0+110:(G.t+r.ph)%S2.RT+230-S2.RT,RW=1.65; // RT가 230보다 짧으면(2회차) 그만큼 쉬는 동안이 준다
const ramNew=(x,to)=>({x,rest:ceilY(x)-.1,to:to??floorY(x),t0:G.t+18,e:ceilY(x)-.1,u:92});
function pre2(){const p=G.p,X=G.cx+p.x,L=[...S2.SLABS];for(const r of G.rams){if(Math.abs(r.x-G.cx)>F.hw+6)continue;const u=r.u=ramU(r),near=Math.abs(r.x-G.cx)<F.hw+2;r.e=lerp(r.rest,r.to,ramK(u));if(r.t0!=null&&u>=230){r.gone=1;continue}L.push(r.up?[r.x-RW,r.x+RW,-16,r.e]:[r.x-RW,r.x+RW,r.e,18]);
    if(near&&u==(r.t0!=null?96:114))SND.sfx('hiss');if(near&&u==166){SND.sfx('slam');shake(r.up?3:6);for(let i=0;i<4;i++)dust(r.x+rnd(-1.9,1.9),r.e+(r.up?.2:.1),.9);sparks(r.x,r.e+(r.up?.1:-.1)*2,7,[2.6,1.7,.9],.16,r.up?.2:3.4,r.up?2.9:6)}
    if(u>=158&&u<=167){if(!p.dead&&Math.abs(X-r.x)<RW+.3&&(r.up?p.y-.4<r.e:p.y+.4>r.e))hurt();for(const e of G.es){const h=BODY[e.k]?.[1]??0;if(!e.gone&&e.k!='b'&&Math.abs(e.x-r.x)<RW+.45&&(r.up?e.y-h<r.e:e.y+h>r.e)){e.hp=0;kill(e)}}}}
  G.rams=G.rams.filter(r=>!r.gone);G.es=G.es.filter(e=>!e.gone);G.sl=L}
function ramDraw(){for(const r of G.rams){if(Math.abs(r.x-G.cx)>F.hw+6||r.gone)continue;const u=r.u??0,j=u>126&&u<158?rnd(-.05,.05):0;GFX.put(M.ram,mm(T(r.x+j,r.e,0),S(1,r.up?-1:1,1)));
    const w0=r.t0!=null?92:110;if(u>=w0&&u<164){const k=Math.min(1,(u-w0)/12)*(.7+.3*Math.sin(u*.35)),a=Math.min(r.e,r.to),b=Math.max(r.e,r.to);if(b-a>.3)GFX.sp(1,10,r.x,(a+b)/2,-.4,RW,(b-a)/2,1,.23,.10,.62*k,0,5)}}}

/* ---- 쇳물 : 방울 하나하나가 떨어진다. 중력탄 곁에서는 휘어 빨려 든다 ---- */
const lavaY=x=>Z.n!=2?-99:x>S2.PA&&x<S2.PB?S2.lava(G.cx):x>S2.SA&&x<S2.SB?-5.9:-99; // 분쇄기의 이빨도 쇳물처럼 닿으면 끝이다
// 줄기 하나의 상태 : 0 멎음, 0~1 곧 쏟아짐, 2 쏟아지는 중
const pourSt=q=>{if(q.t0!=null){const v=G.t-q.t0;return v<60?v/60:v<q.n?2:0}const u=(G.t+q.ph)%330,c=G.cx+(u<115?-u:330-u)*.05;if(q.x-c<-F.hw*.2)return 0; // 왼쪽으로 지나간 바가지는 비었다. 화면 끝과 쇳물 사이에 끼지 않게
  return u<115?2:u>278?(u-278)/52:0};
function pourStep(){const p=G.p,X=G.cx+p.x,h=G.g.bh;for(const q of[...S2.POUR,...G.pr]){if(Math.abs(q.x-G.cx)>F.hw+5)continue;const s=pourSt(q);if(s==2){if(!q.on){q.on=1;SND.sfx('pour')}if(G.t%2==0&&G.ml.length<170)G.ml.push({x:q.x+rnd(-.07,.07),y:q.y??S2.PY,vx:rnd(-.005,.005),vy:-.07,t:0,s:rnd(.85,1.2)});if(G.t%46==0)SND.sfx('pour')}else q.on=0}G.pr=G.pr.filter(q=>G.t-q.t0<q.n);
  for(const b of G.ml){b.t++;b.vy-=.0062;if(h){const dx=G.cx+h.x-b.x,dy=h.y-b.y,d=Math.hypot(dx,dy),R=h.L.R;if(d<R){const f=(.012+.075*(1-d/R))/Math.max(d,.4);b.vx=(b.vx+dx*f)*.96;b.vy=(b.vy+dy*f+.0040)*.96;if(d<R*.62)b.cap=1;if(d<h.r+.4){b.gone=1;h.fl=Math.max(h.fl,3);h.n+=.1;if(b.t%5==0)SND.sfx('gulp');continue}}}
    b.x+=b.vx;b.y+=b.vy;const l=Math.max(lavaY(b.x),floorY(b.x));if(b.y<l+.1||b.t>260){b.gone=1;if(b.t<260&&rnd()<.5){part({t:0,L:1,x:b.x,y:l+.2,z:.2,n:12,s0:1.1,s1:1.7,c:[1.0,.34,.07],a:.8});part({t:3,L:1,x:b.x,y:l+.2,z:.3,vx:rnd(-.10,.10),vy:rnd(.06,.15),g:.008,n:18,s0:.42,s1:.1,sy:.05,c:[2.6,1.0,.25],al:1})}continue}
    if(!p.dead&&!b.cap&&Math.abs(X-b.x)<.92&&Math.abs(p.y-b.y)<.5)hurt();if(!b.cap)smash((e,B)=>Math.abs(e.x-b.x)<B[0]+.1&&Math.abs(e.y-b.y)<B[1]+.1,'dgaw')}
  G.ml=G.ml.filter(b=>!b.gone);if(!p.dead&&p.y<lavaY(X)+.62)hurt()}
function pourDraw(){for(const b of G.ml){const v=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx),L=.42+v*2.3,c=b.cap?[MINT[0]*1.0,MINT[1]*1.0,MINT[2]*1.0]:[2.5,.80,.12];GFX.sp(1,13,b.x,b.y,.1,L,(b.cap?.20:.40)*b.s,c[0],c[1],c[2],1,a);if(b.t%3==0)GFX.sp(1,0,b.x,b.y,0,1.5,1.5,c[0]*.24,c[1]*.24,c[2]*.24)}
  for(const q of[...S2.POUR,...G.pr]){if(Math.abs(q.x-G.cx)>F.hw+4)continue;const s=pourSt(q),y=q.y??S2.PY,l=Math.max(lavaY(q.x),floorY(q.x));if(!s)continue;const k=Math.min(1,s);GFX.sp(1,0,q.x,y,.6,1.2+k,1.2+k,1.5*k,.55*k,.12*k);if(s<2){GFX.sp(1,10,q.x,(y+l)/2,-.4,.95,(y-l)/2,1,.23,.10,.55*Math.min(1,s*3)*(.7+.3*Math.sin(time*.35)),0,5);if(time%5==0)part({t:0,L:1,x:q.x+rnd(-.1,.1),y,z:.2,vy:-.12,g:.004,n:22,s0:.4,s1:.2,c:[1.6,.6,.12]})}else{GFX.light(q.x,(y+l)/2,1.4,11,5.5,2.1,.5,5);GFX.light(q.x,l+1,1.4,8,4,1.4,.35,4)}}}

/* ---- 새 적 ---- */
Object.assign(STEP,{
  // 톱바퀴 : 바닥이나 천장을 굴러오다가, 가까워지면 불꽃을 튀기며 움츠렸다가 튀어 오른다
  w(e){const s=e.up?-1:1,g=rollY(e,e.x)??e.y,f=free(e);e.sp=lerp(e.sp??.12,e.st==1?.75:.16,.08);e.rot+=e.sp;if(e.cd)e.cd--;
    if(e.st==2){e.vy-=.0085*s;e.y+=e.vy*f;e.x-=.10*f;if(solid(e.x,e.y+.8*Math.sign(e.vy))&&e.vy*s>0)e.vy*=-.3;if(e.vy*s<0&&(e.y-g)*s<=0){e.y=g;e.st=0;e.cd=130;dust(e.x,g-.7*s,.6);SND.sfx('tink')}if(e.y<lavaY(e.x)){e.gone=1;boom(e.x,e.y+.3,.8)}return}
    if(!e.up&&floorY(e.x)<-12){e.st=2;e.vy=.05;return}e.y+=clamp((g-e.y)*.5,-.24,.24);if(e.st==1){e.x-=.02*f;if(time%2==0)sparks(e.x+.3,g-.75*s,1,[2.8,1.8,.8],.16,s>0?.2:3.4,s>0?1.4:4.6);if(++e.w>24){e.st=2;const d=Math.max(.8,(G.p.y-g)*s+.4);e.vy=s*clamp(Math.sqrt(2*.0085*d),.13,.36)}return}
    const nx=e.x-.072*f,q=rollY(e,nx);if(q!=null){if((q-e.y)*s>.3)e.y+=s*.13;else e.x=nx}/* 턱을 만나면 타고 오르고, 막히면 기다린다 */const d=e.x-G.cx-G.p.x;if(!e.cd&&d<6.2&&d>1.6&&!G.p.dead&&e.pk<.1){e.st=1;e.w=0;SND.sfx('saw')}},
  // 장갑 운반기 : 앞판이 보통 탄을 튕긴다. 모은 한 발이나 중력탄으로만 부서진다
  a(e){e.x-=.045*free(e);e.y=e.y0+Math.sin(e.t*.022+(e.ph||0))*(e.amp??.8);e.c=(e.c||60)+1;if(e.c%190==176&&e.x>G.cx+G.p.x+4&&e.x<G.cx+F.hw&&!(e.pk>.2)){const x=e.x-1.5,y=e.y-.95;fire(x,y,aimP(x,y),.10);flashAt(x,y,.5);SND.sfx('eshot')}},
  // 매달린 드론 : 잠들어 있다가 가까이 가면 깨어나 떨어진다
  h(e){const d=e.x-G.cx-G.p.x;if(!e.on){if(d<7&&!G.p.dead&&e.x<G.cx+F.hw-1){e.on=1;SND.sfx('wake')}}else if(++e.on>30){e.k='d';e.mv='dive';e.st=0;e.a=-1.75;e.sp=.03;e.ph=0;e.shoot=0;e.r=KIND.d.r}}});
const DRAW={
  w(e,put,f,dim){const m=mm(T(e.x,e.y,0),mm(RY(-.32),RZ(-e.rot*(e.up?-1:1))));put(M.saw,m,f);if(dim)return;const h=e.st==1?1:.35;GFX.sp(1,0,e.x-.1,e.y,.6,.75,.75,RED[0]*h,RED[1]*h,RED[2]*h)},
  a(e,put,f,dim){const m=mm(T(e.x,e.y,0),mm(RZ(.03*Math.sin(e.t*.05)),mm(RY(.42),RX(.08))));put(M.carr,m,f);if(dim)return;const p=tp(m,[-1.62,.52,0]);GFX.sp(1,0,p[0],p[1],p[2]+.5,.7,.7,RED[0]*.6,RED[1]*.6,RED[2]*.6);for(const z of[-.8,.8]){const q=tp(m,[1.5,-.1,z]);GFX.sp(1,3,q[0]+.5,q[1],q[2],.9+.1*Math.sin(e.t*.8),.14,1.5,.75,.35,.8,0)}const c=e.c%190;if(c>140&&c<177)GFX.sp(1,0,e.x-1.5,e.y-.95,.6,.3+(c-140)/70,.3+(c-140)/70,RED[0],RED[1],RED[2],(c-140)/37)},
  h(e,put,f,dim){const on=e.on||0,j=on?Math.sin(on*1.7)*.05:0,m=mm(T(e.x+j,e.y,0),mm(RZ(.10*Math.sin(e.t*.03+e.x)),mm(RY(.42),RX(.10)))),k=on?.6+.4*Math.min(1,on/20):.36;put(M.drone,m,f,k,k,k);for(const s of[1,-1])put(M.blade,mm(mm(m,DROT(s)),RY((on>10?(on-10)**2*.02:0)+s)),f);if(dim)return;GFX.put(M.hook,T(e.x,e.y+.62,0));if(on)GFX.sp(1,0,e.x-.72,e.y,.4,.7,.7,RED[0]*.8,RED[1]*.8,RED[2]*.8,Math.min(1,on/12))}};
const sawOf=b=>b.in(0,0,0,0,R90,0,1,b=>{b.p(C.steel,.35,.85,0,2).lathe([[-.10,.0],[-.10,.70],[.10,.70],[.10,0]],26);b.p('#7a3524',.5,.5,0,2).lathe([[-.2,0],[-.2,.42],[-.13,.48],[.13,.48],[.2,.42],[.2,0]],20);b.p('#c2bdb0',.28,.95,0,2);for(let i=0;i<12;i++)b.in(0,0,0,i/12*TAU,0,0,1,b=>b.in(0,.66,0,0,R90,0,1,b=>b.prism([[-.17,0],[.17,0],[.24,.24]],.13,.02)));for(const s of[-1,1]){b.p(RED,.3,0,4.5,5).lathe([[s*.205,.16],[s*.215,.24]],16);b.p(C.dk,.5,.6);for(let i=0;i<3;i++)b.in(s*.21,0,0,i*2.094,0,0,1,b=>b.in(0,.33,0,0,0,0,1,b=>b.bx(.04,.12,.10)))}}),R90=1.5708;
const carrOf=b=>{b.p(C.oliv,.5,.45,0,1).prism([[-1.0,-.55],[-.9,.62],[.9,.7],[1.5,.25],[1.4,-.45],[.6,-.7]],1.5,.1);b.p('#5d6a62',.42,.6,0,1).prism([[-1.62,-1.0],[-1.72,.2],[-1.5,1.32],[-1.22,1.36],[-1.36,.2],[-1.26,-1.04]],2.5,.07);b.p(C.haz,.55,.35,0,9).in(-1.62,-.62,0,0,0,.09,1,b=>b.bx(.09,.5,2.3,1));b.p(C.dk,.4,.6).in(-1.66,.52,0,0,0,-.1,1,b=>b.bx(.12,.26,1.5,1));b.p(RED,.3,0,4.5,5).in(-1.71,.52,0,0,0,-.1,1,b=>b.bx(.05,.10,1.3,1));
  b.p(C.steel,.4,.8,0,2);for(const z of[-1.02,1.02])for(const y of[-.7,.95])b.in(-1.66,y,z,0,0,0,1,b=>b.lathe([[-.08,0],[-.08,.10],[.04,.10]],7));for(const z of[-.8,.8]){b.p(C.gra,.4,.8,0,2).in(1.1,-.1,z,0,0,0,1,b=>b.lathe([[-.5,.2],[-.3,.33],[.3,.33],[.45,.24],[.3,.2]],12))}b.p('#54493a',.7,.3,0,6);b.in(.35,.98,0,0,0,0,1,b=>b.box(1.3,.6,1.1,.05));b.p(C.gra,.4,.8).in(-1.3,-.95,0,0,0,0,1,b=>b.lathe([[.5,.13],[-.3,.12],[-.3,.17],[-.5,.17],[-.5,.08]],10));b.p(C.red,.55,.3,0,1).in(.2,-.2,.77,0,0,0,1,b=>b.bx(1.3,.18,.02))};

/* ---- 조립기 「12호」 : 가운데 출고구에서 병기를 만들어 내보내고, 위아래의 긴 집게팔을 뻗는다 ---- */
const B2Y=.2,B2A=[4.9,-4.5],B2S=['weld','grab','make','press','weld','make','grab','press','make'];
const b2M=b=>mm(T(G.cx+b.x+(b.jx||0),(b.jy||0),-3.4),RY(.70));
const b2New=()=>({hp:640,max:640,x:F.hw+15,home:F.hw-8.2,t:0,ai:'in',at:0,op:0,fl:0,n:0,k:0,arm:B2A.map((y,i)=>({i,y,a:Math.PI,len:1.4,t:0,st:0,hp:46,off:0,fl:0}))});
const b2Front=b=>b.cx-1.9;
const armP=(b,a)=>flat(tp(b2M(b),[-.9,a.y,0])),armTip=a=>[a.px+Math.cos(a.a)*(a.len+.9),a.py+Math.sin(a.a)*(a.len+.9)];
function armStep(b,a){const p=G.p,[px,py]=armP(b,a);a.px=px;a.py=py;if(a.fl)a.fl--;if(a.off){a.len=lerp(a.len,.2,.1);a.st=0;if(a.off%14==0)part({t:2,L:0,x:px-.6,y:py+.4,z:.2,vx:-.01,vy:.035,n:50,s0:.5,s1:1.4,c:[.09,.08,.075],a:.7});if(!--a.off){a.hp=46;SND.sfx('clamp');toast('조립기가 팔을 새로 달았습니다',110)}return}
  const want=aimP(px,py),turn=(w,k)=>{let d=w-a.a;d=Math.atan2(Math.sin(d),Math.cos(d));a.a+=clamp(d,-k,k)};
  if(!a.st){a.len=lerp(a.len,1.6,.08);turn(Math.PI+Math.sin(b.t*.02+a.i*2)*.2-(a.i?1:-1)*.12,.03);return}
  const t=++a.t;if(t<=62||!a.L){const c=Math.cos(a.a),s=Math.sin(a.a),fy=floorY(G.cx-4)+.5,cy=ceilY(G.cx-4)-.5;a.L=Math.max(3,Math.min(c<-.05?(px-G.cx+F.hw-1.6)/-c:99,s<-.01?(fy-py)/s:99,s>.01?(cy-py)/s:99)-1.2)}const Lm=a.L;if(t<34){turn(want,.05);a.len=lerp(a.len,1.1,.1)}if(t==34)SND.sfx('lock');if(t==62)SND.sfx('thrust');if(t>=62&&t<74){a.len=lerp(1.1,Lm,sst(62,74,t));shake(3)}if(t==74){SND.sfx('clamp');shake(6);const q=armTip(a);sparks(q[0],q[1],9,[2.6,1.8,1],.2);for(let i=0;i<3;i++)dust(q[0]+rnd(-.8,.8),q[1]+rnd(-.3,.5),.9)}if(t>=94)a.len=lerp(Lm,1.6,sst(94,150,t));if(t>150){a.st=0;return}
  if(t>=62&&!p.dead){const X=G.cx+p.x-px,Y=p.y-py,c=Math.cos(a.a),s=Math.sin(a.a),u=clamp(X*c+Y*s,0,a.len+1.1);if(Math.hypot(X-c*u,Y-s*u)<.80+(u>a.len-.6?.25:0))hurt()}}
const grab=(b,i)=>{const a=b.arm[i].off?b.arm[1-i]:b.arm[i];if(!a.off&&!a.st){a.st=1;a.t=0}};
function armHit(a,d,x,y){a.hp-=d;a.fl=3;sparks(x,y,3,[2.4,1.8,1],.14);SND.sfx('hit');if(a.hp<=0){const[X,Y]=armTip(a);boom(X,Y,1.5);boom(lerp(a.px,X,.4),lerp(a.py,Y,.4),1.1);a.off=950;a.st=0;addScore(1500);if(!G.boss.told){G.boss.told=1;toast('집게팔이 부러졌습니다. 다시 달기 전에 몰아붙이세요',170)}}}
function b2Step(){const b=G.boss,m=b2M(b),p=G.p,co=flat(tp(m,[-.4,B2Y,0])),rage=b.hp<b.max*RG(.45);b.t++;b.at++;if(b.fl)b.fl--;b.cx=co[0];b.cy=co[1];b.jx=b.jy=0;const go=a=>{b.ai=a;b.at=0},next=()=>{let a=B2S[b.n++%B2S.length];if(a=='weld'&&rage)a='pour';if((a=='grab'||a=='weld')&&b.arm.every(a=>a.off))a='make';go(a)},t=b.at;
  const o0=b.op;b.op=clamp(b.op+(b.ai=='make'||b.ai=='dead'?.025:-.035));if(!o0&&b.op&&b.ai=='make')SND.sfx('vent');for(const a of b.arm)armStep(b,a);
  const weld=(i,n)=>{const a=b.arm[i].off?b.arm[1-i]:b.arm[i];if(a.off||a.st)return;const[x,y]=armTip(a),A=aimP(x,y);for(let k=0;k<n;k++)fire(x,y,A+(k-(n-1)/2)*.24,.115);flashAt(x,y,.8);a.a+=.06;SND.sfx('cannon')};
  switch(b.ai){
   case'in':{const k=sst(0,160,t);b.x=lerp(F.hw+15,b.home,k);if(t<160){shake(4);if(t%4==0)dust(G.cx+b.x-1,rnd(-7,-5.5),1.3);if(t%40==1)SND.sfx('grind')}if(t==162){SND.sfx('clank');shake(9)}if(t>215)next();break}
   case'weld':{if(t>30&&t<210&&t%44==0)weld(t/44&1,2);if(t>235)next();break}
   case'grab':{if(!b.seen&&t==1){b.seen=1;toast('붉은 길에서 벗어나세요. 집게팔은 쏘아 부러뜨릴 수 있습니다',170)}if(rage){if(t==8)grab(b,0);if(t==60)grab(b,1);if(t==196)grab(b,0);if(t==248)grab(b,1)}else{if(t==8)grab(b,0);if(t==112)grab(b,1);if(t==216)grab(b,0)}if(t>(rage?410:380))next();break}
   case'press':{const L=rage?[10,56,102,160]:[10,72,134];if(L.includes(t)){const x=clamp(p.x+(L.indexOf(t)==3?rnd(-4,4):0),-F.hw+2.4,b2Front(b)-G.cx-2.6);if(!G.rams.some(r=>r.t0!=null&&Math.abs(r.x-G.cx-x)<3.4))G.rams.push(ramNew(G.cx+x))}if(rage&&t%80==70)weld(t/80&1,1);if(t>(rage?285:265))next();break}
   case'pour':{if(t==5){SND.sfx('mort');const x=clamp(p.x,-F.hw+2,b2Front(b)-G.cx-3);for(const d of[0,x>-4?-9:9])G.pr.push({x:G.cx+x+d,y:ceilY(G.cx)-.2,t0:G.t,n:180});if(!b.hot){b.hot=1;toast('쇳물은 중력탄으로 휘게 할 수 있습니다',150)}}if(t>70&&t%60==30)weld(t/60&1,2);if(t>250)next();break}
   case'make':{const L=rage?440:410,k=b.k%3,X=b.cx-1.3,Y=b.cy;if(t==1)say('','노심이 드러났습니다',80);
      if(k==0&&[70,100,130,160].includes(t)||k==2&&[230,260].includes(t)){foe('d',X,Y,{mv:'dive',st:0,a:Math.PI+(t/30&1?.7:-.7),ph:0,sp:.05});SND.sfx('clank')}
      if(k==1&&[70,130,190].includes(t)){const u=t==130;foe('w',X,Y,{up:u,st:2,vy:u?.08:-.02,sp:.4,rot:0});SND.sfx('clank')}if(k==2&&t==75){foe('a',X-.6,Y,{mv:'a',y0:Y,ph:0,amp:1.6});SND.sfx('clank')}
      for(const q of rage?[120,250,350]:[210,320])if(t==q){const n=rage?8:7;for(let i=0;i<n;i++)fire(b.cx-.6,b.cy,Math.PI+(i-(n-1)/2)*.31,.092);SND.sfx('ring')}if(t>L){b.k++;next()}break}
   case'dead':b2Dead(b);return}
  if(p.dead&&(b.ai=='grab'||b.ai=='press')&&t>40&&p.dead==60)next();const w=b2Front(b)-G.cx-.9;if(p.x>w)p.x=w}
function b2Hit(s){const b=G.boss;if(!b||b.ai=='dead')return 0;for(const a of b.arm)if(!a.off&&a.px){const[x,y]=armTip(a);if(Math.hypot(s.x-x,s.y-y)<1.0+s.r&&!(s.hit&&s.hit.includes(a))){armHit(a,s.d,s.x,s.y);return-1}}
  if(b.op>.6&&Math.abs(s.y-b.cy)<1.55+s.r*.5)return s.x>b.cx-1.3?1:0;return s.x+s.r>b.cx-1.7?.12:0}
// 중력탄이 터질 때 집게팔도 다친다
const b2Blast=(x,y,R,d)=>{for(const a of G.boss.arm)if(!a.off&&a.px){const q=armTip(a);if(Math.hypot(q[0]-x,q[1]-y)<R+.8)armHit(a,d,q[0],q[1])}};
function b2Dead(b){const t=b.at;if(t==1){G.rams=G.rams.filter(r=>r.t0==null);G.ml=[];G.pr=[]}if(t<170){shake(t<120?6:3);if(t%9==0)boom(b.cx+rnd(-1,5),rnd(-6,7),rnd(.9,1.9));if(t%30==0)SND.sfx('big')}for(const a of b.arm){a.st=0;a.a=lerp(a.a,Math.PI+(a.i?.5:.9),.012);a.len=lerp(a.len,2.6,.01)}b.calm=sst(200,300,t);
  if(t==215){SND.sfx('ack');SND.play('peace')}if(t==235)talk('조립기 12호','종전 명령 확인. 마지막 주문을 취소합니다.');if(t==375)talk('조립기 12호','생산을 중단합니다.');if(t==485)talk('','300년 만에 벨트가 멈췄습니다.');if(t==630)over(1)}
function b2Draw(){const b=G.boss,m=b2M(b),cm=b.calm||0,o=sst(0,1,b.op),f=b.fl&&b.op>.6?.35:0;GFX.put(M.b2,m);for(const s of[1,-1])GFX.put(M.b2jaw,mm(m,mm(T(-.35,B2Y+s*o*2.15,0),S(1,s,1))),b.fl&&!f?.25:0);
  const hot=[1,.36,.07],pu=.85+.15*Math.sin(b.t*.12),c=hot.map((v,i)=>lerp(v,MINT[i]*.8,cm)*lerp(.35,1,o)*pu),q=tp(m,[1.0,B2Y,0]);GFX.put(M.b2core,mm(m,mm(T(1.0,B2Y,0),RY(b.t*.02*(1-cm)))),f*1.5,c[0],c[1],c[2]);GFX.light(G.cx+b.x-5,7,6,17,2.6,3.0,3.0,8);GFX.light(G.cx+b.x+3,-1,7.5,13,1.9,1.9,1.7,7);GFX.sp(1,0,q[0]-.5,q[1],q[2]+1.4,4.6*o+.6,4.6*o+.6,c[0]*.8,c[1]*.8,c[2]*.8,o);GFX.light(q[0]-3,q[1],q[2]+3,16,c[0]*9*o,c[1]*9*o,c[2]*9*o,9);
  const w=(1-cm)*b.t*.02;for(const[x,y,r,d]of[[2.9,-3.4,2.2,1],[6.7,-1.9,2.0,-1.1]])GFX.put(M.gear,mm(m,mm(T(x,y,4.75),mm(RZ(w*d),S(r,r,.7)))));
  for(const a of b.arm){if(!a.px)continue;const A=a.a,R=mm(T(a.px,a.py,0),RZ(A)),fl=a.fl?.7:0;GFX.put(M.b2hub,T(a.px+.3,a.py,-.6));if(a.off){GFX.put(M.b2tel,mm(R,S(.9,.42,.42)));continue}const n=5,l=a.len/n;for(let i=0;i<n;i++)GFX.put(M.b2tel,mm(R,mm(T(i*l,0,0),S(l+.12,.60-i*.07,.60-i*.07))),fl*.5);const open=a.st&&a.t<74?.55:a.st&&a.t<110?.05:.32,C=mm(R,T(a.len,0,0));GFX.put(M.b2claw,C,fl);for(let i=0;i<3;i++)GFX.put(M.b2fin,mm(C,mm(RX(i*2.094+.5),mm(T(.25,.30,0),RZ(open)))),fl);const g=tp(C,[.5,0,.2]);if(cm<.6)GFX.sp(1,0,g[0],g[1],.6,.7,.7,RED[0]*.7,RED[1]*.7,RED[2]*.7);
    if(a.st&&a.t<66){const L=(a.L||9)+2,k=Math.min(1,a.t/10)*(a.t>34?1:.6)*(.75+.25*Math.sin(a.t*(a.t>34?1.2:.4)));GFX.sp(1,10,a.px+Math.cos(A)*L/2,a.py+Math.sin(A)*L/2,-.4,L/2,.95,1,.23,.10,.62*k,A,26)}}
  for(const z of[-2.4,2.4]){const e=tp(m,[-.1,4.05,z]);if(b.t%50<25||cm)GFX.sp(1,0,e[0],e[1],e[2]+.6,1.3,1.3,...(cm?MINT.map(v=>v*.6):[1.1,.3,.08]))}if(b.hp<b.max*.45&&cm<.4&&b.t%8==0){const e=tp(m,[rnd(1,6),8,rnd(-2,4)]);part({t:2,L:0,x:e[0],y:e[1]-1,z:e[2],vx:rnd(-.03,.01),vy:.04,n:70,s0:.8,s1:2.4,c:[.09,.08,.075],a:.7})}}
const K2={body:'#8b9184',body2:'#6f776d',red:'#7e3a2a',pipe:'#6a5334',pipe2:'#4a625e'};
const b2Of=b=>{const Y=B2Y;
  // 위아래 두 덩어리와 옆 기둥, 그 사이의 화덕
  b.p(K2.body,.55,.4,0,1);b.in(4.8,6.2,0,0,0,0,1,b=>b.prism([[-4.8,-3.4],[4.8,-3.4],[4.8,4.2],[-2.6,4.2],[-4.8,2.2]],9,.2));b.p(K2.body2,.55,.4,0,1);b.in(4.8,-4.95,0,0,0,0,1,b=>b.prism([[-4.8,2.6],[-4.8,-1.6],[-3.6,-2.7],[4.8,-2.7],[4.8,2.6]],9,.2));b.p(K2.body,.55,.4,0,1);for(const z of[-3.6,3.6])b.in(4.8,Y,z,0,0,0,1,b=>b.box(9.5,5.2,1.8,.12));
  b.p('#241a17',.9,.1).in(3.2,Y,0,0,0,0,1,b=>b.bx(.4,5.2,5.4,1));for(const y of[-1.9,-.95,0,.95,1.9])b.p('#3b2a22',.8,.3,0,2).in(2.9,Y+y,0,0,0,0,1,b=>b.bx(.3,.22,5.2,1));
  b.p(C.dk,.5,.6,0,2);b.in(-.16,Y,0,0,R90,0,1,b=>{for(const y of[-2.6,2.6])b.in(0,y,0,0,0,0,1,b=>b.box(6.6,.7,.9,.1));for(const x of[-2.95,2.95])b.in(x,0,0,0,0,0,1,b=>b.box(.7,5.8,.9,.1))});b.p(C.haz,.55,.35,0,9);for(const y of[2.6,-2.6])b.in(-.63,Y+y,0,0,-R90,0,1,b=>b.bx(6.3,.42,.05));
  // 붉은 외눈과 경광등
  b.p(C.dk,.4,.6).in(-.05,3.85,0,0,0,0,1,b=>b.bx(.3,.62,4.7,1));b.p(RED,.3,0,4.5,5).in(-.22,3.85,0,0,0,0,1,b=>b.bx(.1,.17,4.0,1));b.p([1,.5,.2],.4,0,3,5);for(const z of[-2.4,2.4])b.in(-.1,4.45,z,0,0,0,1,b=>b.ball(.2,8,6));
  // 어깨 : 팔이 달린 둥근 틀
  for(const y of B2A){b.p(K2.red,.5,.45,0,1).in(-.1,y+(y>0?.9:0),0,0,0,0,1,b=>b.lathe([[-.75,0],[-.75,1.15],[-.45,1.5],[.3,1.65],[.3,0]],22));b.p(C.steel,.4,.8,0,2);for(let i=0;i<8;i++)b.in(-.5,y+(y>0?.9:0)+Math.cos(i*.785)*1.28,Math.sin(i*.785)*1.28,0,0,0,1,b=>b.lathe([[-.14,0],[-.14,.13],[.1,.13]],6))}
  // 앞면의 붉은 띠와 세로 골
  b.p(K2.red,.55,.4,0,1);for(const z of[-3.75,3.75])for(const[y,h]of[[6.0,4.2],[-4.8,3.6]])b.in(-.06,y,z,0,0,0,1,b=>b.bx(.16,h,.7,1));b.p(C.dk,.6,.5,0,2);for(const z of[-2.6,2.6])for(let i=0;i<4;i++)b.in(-.03,-6.2+i*.42,z,0,0,0,1,b=>b.bx(.12,.2,1.3,1));
  // 옆면 : 번호, 띠, 관, 톱니가 드러난 구멍, 배기구
  b.p(K2.red,.55,.4,0,1).in(4.8,6.3,4.5,0,0,0,1,b=>b.bx(9.3,3.7,.1));b.in(4.0,6.3,4.6,0,0,0,1,b=>b.decal(5.2,4.0,DEC.n12));b.p(C.haz,.55,.35,0,9).in(4.8,4.15,4.56,0,0,0,1,b=>b.bx(9.4,.44,.06));b.p('#15191a',.9,.1).in(4.8,-2.7,4.5,0,0,0,1,b=>b.bx(8.2,5.0,.1));b.p(C.dk,.5,.6,0,2);for(const y of[-.1,-5.3])b.in(4.8,y,4.6,0,0,0,1,b=>b.bx(8.8,.3,.3));for(const x of[.55,9.05])b.in(x,-2.7,4.6,0,0,0,1,b=>b.bx(.3,5.4,.3));
  b.p(K2.pipe,.6,.5,0,2);for(const[y,r]of[[9.5,.30],[8.8,.18]])b.tube([[-.4,y,4.85],[4,y,4.9],[9.8,y,4.85]],r,8);b.p(K2.pipe2,.6,.5,0,2);b.tube([[9.2,3.4,4.9],[2.4,3.4,4.95],[1.5,2.7,4.95],[1.5,.9,4.95],[2.3,.4,4.95],[9.2,.4,4.9]],.24,8);b.p(C.dk,.6,.5,0,2).in(4.8,-6.7,4.55,0,0,0,1,b=>b.bx(9.4,1.7,.24));for(let i=0;i<9;i++)b.p(C.steel,.45,.7,0,2).in(.9+i*.98,-6.7,4.7,0,0,0,1,b=>b.bx(.16,1.5,.1));
  b.p(C.steel,.4,.8,0,2);for(const y of[8.0,2.4,-2.0,-6.4])for(const z of[-4.15,4.15])b.in(-.02,y,z,0,0,0,1,b=>b.lathe([[-.16,0],[-.16,.22],[.05,.22]],8));
  // 위로 뻗은 굴뚝과, 앞으로 내민 들보에서 늘어진 전선
  for(const[x,z]of[[1.6,2.6],[4.2,2.2],[6.8,2.6]])b.p(C.rust,.7,.5,0,2).in(x,10.0,z,0,0,R90,1,b=>b.lathe([[-.4,.8],[3,.7]],14));b.p(C.dk,.6,.6,0,2);for(const z of[-2.6,2.6])b.in(-2.2,8.75,z,0,0,0,1,b=>b.box(5.4,.6,.6,.06));b.in(-4.6,8.75,0,0,0,0,1,b=>b.box(.5,.6,6,.06));for(const[z,s]of[[-2.2,1.5],[-.6,2.3],[1.0,1.8],[2.4,2.6]])b.tube(Array.from({length:8},(_,i)=>[-4.5+i/7*4.6,8.5-Math.sin(i/7*3.14)*s*.55,z]),.085,5);
  for(const s of[-1,1])b.p(K2.pipe2,.6,.5,0,2).tube([[.1,2.9,s*3.05],[-.75,1.6,s*3.7],[-.75,-1.4,s*3.7],[.1,-2.7,s*3.05]],.2,7);b.p(C.dk,.7,.4,0,2).in(4.8,-7.55,0,0,0,0,1,b=>b.bx(10.4,.5,9.6,1))};
// 화덕 속의 노심 : 세로로 선 가열통
const b2CoreOf=b=>{b.p([1,1,1],.4,0,3.1,5).in(0,0,0,0,0,R90,1,b=>b.lathe([[-2.0,.5],[-1.7,.92],[1.7,.92],[2.0,.5]],20));b.p(C.dk,.5,.6,0,2);for(const y of[-1.75,-.6,.6,1.75])b.in(0,y,0,0,0,R90,1,b=>b.lathe([[-.11,.9],[-.11,1.06],[.11,1.06],[.11,.9]],20));for(let i=0;i<3;i++)b.in(Math.cos(i*2.094)*1.06,0,Math.sin(i*2.094)*1.06,0,-i*2.094,0,1,b=>b.bx(.16,4.2,.22,1))};
const b2JawOf=b=>{b.p('#7d857a',.5,.45,0,1).in(0,1.25,0,0,0,0,1,b=>b.box(.5,2.4,5.2,.08));b.p(C.haz,.55,.35,0,9).in(-.27,.36,0,0,-R90,0,1,b=>b.bx(5.0,.42,.05));b.p(C.steel,.4,.8,0,2);for(let i=0;i<5;i++)b.in(-.3,1.45,-2+i,0,0,0,1,b=>b.bx(.16,1.6,.22,1));for(let i=0;i<8;i++)b.in(-.05,.0,-2.3+i*.657,0,0,0,1,b=>b.bx(.44,.26,.3,1))};
Object.assign(M,{saw:new Mesh(10,sawOf,{st:2}),carr:new Mesh(5,carrOf,{st:2}),b2:new Mesh(1,b2Of,{st:2}),b2jaw:new Mesh(2,b2JawOf,{st:2}),b2core:new Mesh(1,b2CoreOf,{st:2}),
  b2tel:new Mesh(12,b=>{b.p('#9a8250',.4,.6,0,2).lathe([[0,1],[1,1]],14);b.p(C.dk,.5,.6,0,2).lathe([[.86,1.0],[.86,1.16],[1,1.16],[1,.0]],14)},{st:2}),b2hub:new Mesh(2,b=>{b.p(C.gra,.5,.7,0,1).box(1.7,1.9,1.5,.12);b.p(C.haz,.55,.35,0,9).in(0,-.7,.77,0,0,0,1,b=>b.bx(1.5,.24,.03));b.p(C.steel,.4,.8,0,2).in(-.1,.1,.6,0,R90,0,1,b=>b.lathe([[-.5,0],[-.5,.52],[.3,.52]],14))},{st:2}),
  b2claw:new Mesh(2,b=>{b.p('#8a6a28',.5,.4,0,1).lathe([[-.35,.30],[-.2,.52],[.25,.52],[.42,.30],[.42,0]],12);b.p(RED,.3,0,4.5,5).lathe([[.43,.20],[.44,0]],12)},{st:2}),b2fin:new Mesh(6,b=>{b.p('#8a6a28',.5,.4,0,1).prism([[0,-.14],[.75,.16],[1.45,-.22],[1.5,-.40],[.75,-.10],[0,.14]].slice(0,4).concat([[.72,-.14],[0,-.2]]),.30,.04);b.p(C.steel,.35,.85,0,2).in(1.42,-.32,0,0,0,-.7,1,b=>b.bx(.4,.16,.34))},{st:2})});

/* ---- 물결표 ---- */
const saw=(up,d=0)=>G.q.push({t:G.t+d,f:()=>{const x=G.cx+F.hw+2;foe('w',x,up?ceilY(x)-.84:floorY(x)+.84,{up})}}),carr=(y,o={})=>foe('a',G.cx+F.hw+2.5,y,{y0:y,ph:0,...o});
// 2구역의 물결표와 감시포, 다시 시작하는 곳은 mill.js에 있다
Object.assign(S2,{song:['works','line'],
  start(cp){G.rams=S2.RAMS.map(r=>({...r,e:r.rest,u:0}));G.ml=[];G.pr=[];G.hg=S2.HANG.map(x=>x<G.cx+F.hw-6&&cp?1:0)},pre:pre2,
  step(){pourStep();S2.HANG.forEach((x,i)=>{if(!G.hg[i]&&x<G.cx+F.hw+3){G.hg[i]=1;foe('h',x,ceilY(x)-1.75)}})},
  B:{name:'조립기 「12호」',sub:'41,207,113번째 병기를 조립하는 중',open:'노심 노출',new:b2New,step:b2Step,draw:b2Draw,hit:b2Hit,front:b2Front,blast:b2Blast}});
{const d=S2.draw;S2.draw=cx=>{d(cx);if(G){ramDraw();pourDraw()}else for(const r of S2.RAMS)if(Math.abs(r.x-cx)<F.hw+6)GFX.put(M.ram,mm(T(r.x,r.rest,0),S(1,r.up?-1:1,1)));
  // 등불 아래로 퍼지는 빛
  for(const l of LAMPS)if(Math.abs(l[0]-cx)<F.hw+4)GFX.sp(0,6,l[0],l[1]-3.4,l[2]-.9,3.5,1.9,.16,.21,.22,.75,-R90)}}
