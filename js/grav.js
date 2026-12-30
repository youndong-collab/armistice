'use strict';
/* 종전 이후 : 중력탄. 던지면 잠든 구슬(orb)로 날아가고, FLY걸음 뒤나 무엇에 막히면 껍질이 벌어지며 깨어난다(wake).
   깨어난 뒤(bh)에야 적탄과 적을 빨아들인다. 한 번 더 누르면 모인 만큼 크게 터진다. 잠든 동안에는 아무것도 끌지 않고, 나도 다치지 않는다.
   중력핵을 주울 때마다 4단계까지 넓어지고 오래간다. 중력핵은 그것을 매단 드론(core)에서만 나온다. 워낙 강해서 내 기체도 가까이 가면 빨려 들어간다.
   붙잡힌 탄(cap)은 힘을 잃어 나를 다치게 하지 못한다. 뒤로 지나간 탄이 되돌아오며 맞히면 억울하기 때문이다
   빨려 드는 것은 터지지 않는다 : 불꽃과 폭음 없이, 길게 늘어나며 사라질 뿐이다 */
// 단계마다 : R 끌어당기는 거리, D 지속하는 걸음, C 다시 모이는 걸음, r 구슬의 크기
const GLV=[null,{R:7.0,D:150,C:145,r:.80},{R:8.3,D:185,C:140,r:.95},{R:9.6,D:225,C:135,r:1.10},{R:10.8,D:270,C:130,r:1.26}];
const GUP=['','','더 넓게, 더 오래 빨아들입니다','바닥의 감시포도 뜯어냅니다','탐조 기구까지 삼킵니다'];
const FLY=22,FLV=.30,ARM=26,PULL=3.4,gravNew=()=>({en:1,orb:null,bh:null,no:0,rd:0}),armed=h=>h.a+h.t>ARM&&h.t>8,deadR=h=>h.r+.75; // ARM 던진 뒤 내 기체에 위험해지기까지(코앞에서 막혔으면 한 번 벗어나거나 90걸음이 더 지날 때까지 봐준다), PULL 위험한 테 밖에서 끌려가는 폭
const cutOut=b=>{b.gone=1;part({t:4,L:1,x:b.x,y:b.y,n:12,s0:.25,s1:.8,c:MINT,a:.8});sparks(b.x,b.y,3,[1.3,3.2,2.6],.12)};
// 둥글게 퍼지는 피해. 노심이 열렸을 때 가까우면 그대로, 아니면 15%만 들어간다
function blast(x,y,R,d){for(const e of G.es){if(e.gone)continue;const X=e.k=='s'?e.hx??e.x:e.x,Y=e.k=='s'?e.hy??e.y:e.y;if(Math.hypot(X-x,Y-y)<R+e.r||e.k=='s'&&Math.hypot(e.x-x,e.y-y)<R+.6){e.hp-=d;e.fl=3;if(e.hp<=0)kill(e)}}
  if(!G.gate.open)for(const l of G.gate.l)if(!l.off&&Math.hypot(l.x-x,l.y-y)<R+.7)lockHit(l,d);const b=G.boss;if(b&&b.ai!='dead'&&b.ai!='in'){if(Z.B.blast)Z.B.blast(x,y,R,d);if(b.op>.6&&Math.hypot(b.cx-x,b.cy-y)<R+1.2)bossDmg(d,x,y);else if(Z.B.front(b,clamp(y,b.cy-5,b.cy+5))<x+R)bossDmg(d*.15,x,y)}}
function lockHit(l,d){if(l.off||G.gate.t<=20)return;l.h+=d;l.fl=3;SND.sfx('hit');if(l.h>=6){l.h=0;l.off=240;SND.sfx('off');part({t:4,L:1,x:l.x,y:l.y,n:20,s0:.6,s1:2.4,c:MINT})}}

/* ---- 던지기와 터뜨리기 ---- */
function gravPress(){const g=G.g,p=G.p;if(state!='play'||p.dead||G.boss&&G.boss.ai=='dead')return;if(g.orb)return;if(g.bh){if(g.bh.t>10)nova()}else if(g.en>=1){g.en=0;g.orb={x:p.x+1.6,y:p.y,t:0,lv:G.gl};SND.sfx('toss')}else{g.no=16;SND.sfx('no')}}
// 깨어나기 : 여기서부터 끌어당긴다. a는 날아온 걸음
function wake(){const g=G.g,o=g.orb,X=G.cx+o.x,L=GLV[o.lv];g.orb=null;g.bh={x:o.x,y:o.y,vx:.10,t:0,a:o.t,n:0,r:.3,fl:0,nr:0,lv:o.lv,L};SND.sfx('grav');part({t:4,L:1,x:X,y:o.y,z:.2,n:20,s0:L.R*.62,s1:.5,c:MINT,a:.55});part({t:4,L:1,x:X,y:o.y,z:.2,n:12,s0:.4,s1:2.2,c:[MINT[0]*1.5,MINT[1]*1.5,MINT[2]*1.5],a:.8});lights.push([X,o.y,1.5,9,2,5,4,8,12])}
// 잠든 구슬이 막혔나 : 땅과 벽, 닫힌 보스의 앞면, 화면 끝
const orbHit=o=>{const x=G.cx+o.x+.5,b=G.boss;return solid(x,o.y)||o.x>=F.hw-1.5||!!b&&b.ai!='dead'&&x>Z.B.front(b,o.y)&&!(b.op>.5&&x-.5<b.cx-1)};
function nova(){const g=G.g,h=g.bh;if(!h)return;const X=G.cx+h.x;for(const e of G.es)if(!e.gone&&(e.k=='d'||e.k=='g'||e.k=='r')&&Math.hypot(e.x-X,e.y-h.y)<3.4+h.lv*.4)swallow(e,h,9);g.bh=null;const n=Math.min(h.n,20),R=2.4+h.lv*.35+n*.16;blast(X,h.y,R,26+h.lv*5+n*5);for(const b of G.eb)if(b.cap||Math.hypot(b.x-X,b.y-h.y)<R+1.4)cutOut(b);addScore(h.n*50);
  part({t:4,L:1,x:X,y:h.y,z:.1,n:26,s0:.6,s1:R*1.55,c:[MINT[0]*1.6,MINT[1]*1.6,MINT[2]*1.6]});part({t:4,L:1,x:X,y:h.y,z:.1,n:40,s0:.3,s1:R*1.15,c:MINT,a:.6});part({t:4,L:1,x:X,y:h.y,z:.1,n:16,s0:R*1.5,s1:.4,c:MINT,a:.5});part({t:0,L:1,x:X,y:h.y,z:.3,n:14,s0:R*2.2,s1:R,c:[1.6,2.4,2.1]});sparks(X,h.y,34,[1.5,3.6,3],.46);lights.push([X,h.y,1.5,16,5,11,9,14,18]);shake(7+n*.4);GFX.flash=.03+n*.003;SND.sfx('nova')}

/* ---- 중력핵 : 이것을 주워야 중력탄이 한 단계 세진다 ---- */
// 매단 드론은 금색 드론보다 단단하고, 앞에서 오르내리며 버티다가 CORET걸음이 지나면 오른쪽으로 달아난다. 중력탄이 to단계에 못 미칠 때만 나온다. 그래서 놓치면 다음 기회가 오고, 앞서가는 사람에게는 나오지 않는다
const CORET=430,core=(y,to=4)=>{if(G.gl>=to)return;foe('g',G.cx+F.hw+2,y,{mv:'core',y0:y,hp:[0,8,12,15,15,15][Z.n],core:1});if(G.gl<2&&!G.ct){G.ct=1;toast('중력핵을 매단 드론입니다. 달아나기 전에 부수세요',230)}};
MOVE.core=e=>{const f=free(e);if(e.t<CORET){e.x+=clamp((G.cx+F.hw*.52-e.x)*.03,-.13,.09)*f+G.v}else{e.vx=Math.min(.30,(e.vx||0)+.0035);e.x+=(e.vx+G.v)*f;if(e.t==CORET)SND.sfx('flee');if(e.x>G.cx+F.hw+2.6)e.gone=1}
  const m=Math.min(3.1,(ceilY(e.x)-floorY(e.x))*.5-1.9);e.yc=e.yc??e.y0;e.yc+=clamp(clamp(e.y0,floorY(e.x)+m+1.7,ceilY(e.x)-m-1.3)-e.yc,-.05,.05);e.y+=(e.yc+Math.sin(e.t*.034)*Math.max(.4,m)-e.y)*.12*f};
const coreItem=e=>e.core?{k:'c'}:null;
function coreGet(){if(G.gl>=4){addScore(3000);toast('+3,000',80);return}G.gl++;const p=G.p,X=G.cx+p.x;for(const[a,b]of[[.4,4.2],[.2,2.8]])part({t:4,L:1,x:X,y:p.y,z:.2,n:34,s0:a,s1:b,c:[MINT[0]*1.4,MINT[1]*1.4,MINT[2]*1.4]});SND.sfx('lvup');toast('중력탄 '+G.gl+'단계 : '+GUP[G.gl],210)}
// 잠든 구슬을 두 고리가 감싸고 돈다. 드론에 매달린 것과 떠 있는 것이 같은 모습이다
const coreRing=(x,y,r,t,k,z=.5)=>{for(const a of[.5,-.6]){const w=.30+.10*Math.sin(t*.05+a*3);GFX.sp(1,4,x,y,z,r,r*w,MINT[0]*k,MINT[1]*k,MINT[2]*k,1,a+Math.sin(t*.02)*.2)}};
const coreDraw=i=>{orbPut(i.x,i.y,0,.50,.06+.05*Math.sin(i.t*.09),1,i.t*.04,1.5);coreRing(i.x,i.y,1.1,i.t,1.5);GFX.sp(1,0,i.x,i.y,.4,1.2,1.2,.25,.6,.48,.9);const r=1.35+.1*Math.sin(i.t*.1);GFX.sp(1,4,i.x,i.y,.2,r,r,.35,.85,.68,.8)};

/* ---- 삼키기 : e는 적, n은 다 빨려 들기까지의 걸음 ---- */
function swallow(e,h,n){if(e.gone)return;e.gone=1;G.kills++;addScore(KIND[e.k].pt);const s=e.k=='s',b=e.k=='b',px=s?e.hx??e.x:e.x,py=s?((e.hy??e.y)+e.y)/2:b?e.y-.6:e.y,x=px-G.cx-h.x,y=py-h.y;h.n+=s||b?4:2;h.fl=8;
  G.sk.push({e,h,px,py,x,y,d:Math.hypot(x,y),a:Math.atan2(y,x),t:0,n:n||{d:22,g:24,r:17,s:36,b:50,w:24,a:36,h:22,t:42,c:34,k:34,m:24,f:22,o:36,v:16,j:24,z:20,y:34,p:28,e:32,q:18}[e.k],dir:1});SND.sfx(s||b||'atckoy'.includes(e.k)?'suckbig':'suck');if(s||b){shake(s?4:7);for(let i=0;i<(s?4:0);i++)dust(e.x+rnd(-.8,.8),e.y+(e.up?-.4:.3),1.1)}
  if(e.k=='t')cableCut(e);if(e.k=='y')SND.sfx('snip');if(e.k=='g')dropItem(G.cx+h.x-h.r-1,h.y,{vx:-.24,...coreItem(e)})}
// 가운데(X,Y)로 옮기며 a 쪽으로 길게 늘인다. a0은 처음 방향이라, 돌면서 끌려간다
const warp=(X,Y,a,a0,sx,sy,px,py)=>mm(mm(T(X,Y,0),RZ(a)),mm(S(sx,sy,sy),mm(RZ(-a0),T(-px,-py,0))));
const inward=s=>{const u=Math.min(1,s.t/s.n),d=s.d*(1-Math.pow(u,1.7)),a=s.a+s.dir*2.3*u*u,k=1-u*u*u*.94;return{X:G.cx+s.h.x+Math.cos(a)*d,Y:s.h.y+Math.sin(a)*d,a,u,d,sx:(1+1.7*u)*k,sy:(1-.74*u)*k}};
const inM=(s,q)=>warp(q.X,q.Y,q.a,s.a,q.sx,q.sy,s.px,s.py);

function gravStep(){const g=G.g,p=G.p,h=g.bh;if(g.no)g.no--;if(g.rd)g.rd--;for(const e of G.es)if(e.pk)e.pk=e.pk<.02?0:e.pk*.88;
  for(const s of G.sk){s.t++;s.e.t++;if(s.t==s.n){s.h.fl=8;part({t:4,L:1,x:G.cx+s.h.x,y:s.h.y,z:.5,n:10,s0:s.h.r*2.6,s1:s.h.r*1.1,c:MINT,a:.7})}}G.sk=G.sk.filter(s=>s.t<s.n);if(G.ps&&G.ps.t<G.ps.n)G.ps.t++;
  if(g.orb){const o=g.orb;o.t++;o.x+=FLV;if(o.t>=FLY||orbHit(o))wake();return}if(!h){if(!p.dead&&g.en<1){g.en=Math.min(1,g.en+1/GLV[G.gl].C);if(g.en>=1){g.rd=26;SND.sfx('ready')}}return}
  const L=h.L;h.t++;h.x+=h.vx;h.vx*=.955;const x=G.cx+h.x;h.r=lerp(h.r,L.r+Math.min(h.n,20)*.022,.12);
  // 경사나 모서리에 걸리면 빈 쪽으로 미끄러지고, 벽에는 멈춘다
  const wall=solid(x+h.r,h.y),up=wall&&!solid(x+h.r,h.y+.9),dn=wall&&!solid(x+h.r,h.y-.9);if(up!=dn){h.y+=up?.11:-.11;h.vx=Math.min(h.vx,0)}
  else if(wall||G.boss&&G.boss.ai!='dead'&&x+h.r>Z.B.front(G.boss,h.y)&&!(G.boss.op>.5&&x<G.boss.cx-1))h.vx=Math.min(h.vx,-.02-G.v);h.x=Math.min(h.x,F.hw-1.5);
  for(const b of G.eb){const dx=x-b.x,dy=h.y-b.y,d=Math.hypot(dx,dy);if(d<L.R*.85)b.cap=1;if(d<L.R||b.cap){const f=(.013+.040*Math.max(0,1-d/L.R))/Math.max(d,.3);b.vx=(b.vx+dx*f)*.965;b.vy=(b.vy+dy*f)*.965;if(d<h.r+.35){b.gone=1;h.n++;h.fl=6;SND.sfx('gulp');addScore(20)}}}
  for(const e of G.es){if(e.gone||'xun'.includes(e.k)||e.x>G.cx+F.hw+1)continue;const fix='sbtcky'.includes(e.k);if(fix&&h.lv<{s:3,c:3,b:4,t:2,k:3,y:2}[e.k])continue;const dx=x-(e.k=='s'?e.hx??e.x:e.x),dy=h.y-(e.k=='s'?e.hy??e.y:e.y),d=Math.hypot(dx,dy),q=1-d/L.R;if(q<=0)continue;e.pa=Math.atan2(dy,dx);
    if(fix){if(q>.22){e.tug=(e.tug||0)+1;e.pk=Math.min(1,e.tug/46);if(e.tug%8==0&&'sc'.includes(e.k))dust(e.x+rnd(-.7,.7),e.y+(e.up?-.4:.2),.6);if(e.tug>46)swallow(e,h)}continue}
    const f=(.05+(.13+.018*h.lv)*q)/Math.max(d,.4)*('ao'.includes(e.k)?.6:1),my=dy*f;e.x+=dx*f;e.y+=my;if(e.y0!=null)e.y0+=my;e.pk=Math.max(e.pk||0,q);if(d<h.r+('ao'.includes(e.k)?1.9:1.6))swallow(e,h)}
  if(h.fl)h.fl--;if(h.t%40==1)SND.sfx('hum');h.nr=0;
  // 내 기체 : 테 안에 들면 삼켜지고, 그 바깥에서는 천천히 끌려간다
  if(!h.out&&armed(h)&&(Math.hypot(h.x-p.x,h.y-p.y)>deadR(h)+1.6||h.a+h.t>ARM+90))h.out=1;
  if(!p.dead&&!p.inv&&h.out){const dx=h.x-p.x,dy=h.y-p.y,d=Math.hypot(dx,dy),k=deadR(h);if(d<k)hurt(h);else if(d<k+PULL){h.nr=1-(d-k)/PULL;const f=(.02+.07*h.nr)*Math.min(1,SPK[G.sv]*(G.wet?.78:1)/.17)/d;p.x+=dx*f;p.y+=dy*f;if(h.nr>.12&&h.t%13==0)SND.sfx('pull');if(!G.tw){G.tw=1;toast('중력탄에 너무 가까우면 내 기체도 빨려 듭니다',200)}}}
  if(h.t>L.D)nova();G.eb=G.eb.filter(b=>!b.gone);G.es=G.es.filter(e=>!e.gone)}

/* ---- 그리기 ---- */
// 껍질과 심 : r 크기, o 벌어진 거리, k 조각의 크기, sp 도는 만큼, e 심의 밝기
function orbPut(x,y,z,r,o,k,sp,e){const m=mm(mm(T(x,y,z),mm(RZ(-sp),RX(sp*.6+.5))),S(r,r,r));if(e>0){const c=r<.3?1:.94;GFX.put(M.pip,mm(m,S(c,c,c)),0,e,e,e)}for(const f of FACE)GFX.put(M.husk,mm(m,mm(f,mm(T(o,0,0),S(k,k,k)))))}
function gravDraw(){const g=G.g,p=G.p,X=G.cx+p.x,h=g.bh;GFX.hole=null;
  // 잠든 구슬 : 돌며 날아가고, 깨어날 때가 되면 틈의 빛이 밝아지며 껍질이 들썩인다
  if(g.orb){const o=g.orb,x=G.cx+o.x,u=o.t/FLY,w=Math.max(0,u-.55)/.45,r=.50+.05*o.lv;orbPut(x,o.y,0,r,.05+.13*w,1,o.t*.17,.75+1.1*w*w);GFX.sp(1,3,x-1.2,o.y,-.1,1.1,.14,MINT[0]*.6,MINT[1]*.6,MINT[2]*.6);if(w>0)GFX.sp(1,0,x,o.y,.6,r*3*w,r*3*w,MINT[0]*.5,MINT[1]*.5,MINT[2]*.5,w)}
  // 깨어나며 벌어진 껍질은 튀어 나갔다가 제 구멍에 빨려 든다
  if(h&&h.t<24){const u=h.t/24,r=.50+.05*h.lv;orbPut(G.cx+h.x,h.y,0,r,.10+Math.sin(Math.PI*Math.pow(u,.62))*3.4,1-u*u*.92,h.a*.17+h.t*.10+u*u*2,0)}
  const trail=(q,w)=>{const c=.55*(1-q.u*.5);GFX.sp(1,3,q.X,q.Y,.4,q.sx*1.5+.3,.10*w,MINT[0]*c,MINT[1]*c,MINT[2]*c,1,q.a)};
  for(const s of G.sk){const q=inward(s);drawFoe(s.e,inM(s,q),1);trail(q,1)}
  const z=G.ps;if(z&&z.t<z.n){const q=inward(z);shipPut(mm(inM(z,q),mm(RY(-.16),mm(RX(.22),S(SZ,SZ,SZ)))),[[-1.57],[-1.57]],0);trail(q,1.6)}
  if(h){const x=G.cx+h.x,r=h.r*(1+h.fl*.025),k=Math.min(1,h.t/14),left=h.L.D-h.t;GFX.put(M.hole,mm(T(x,h.y,0),S(r,r,r)));GFX.hole=[x,h.y,0,r*2.4+h.L.R*.14,.85*k];GFX.sp(1,4,x,h.y,.6,r*1.42,r*1.42,1.3,2.2,1.9,.9*k);GFX.sp(1,0,x,h.y,-.6,r*4.2,r*4.2,.16,.42,.34,k);
    for(const[a,s]of[[.32,1],[.32,.72]])GFX.sp(1,4,x,h.y,.7,r*2.7*s,r*.62*s,1.5*s,2.6*s,2.2*s,.75*k,a);const n=10+h.lv*4+Math.min(h.n,16),far=h.L.R*.62;for(let i=0;i<n;i++){const q=((h.t*.016+i*.618)%1),a=i*1.71+q*5+h.t*.02,d=r*1.15+(1-q)*(far-r*.6);GFX.sp(1,3,x+Math.cos(a)*d,h.y+Math.sin(a)*d,.3,.42*(1.2-q*.5),.045,1.1,2.4,2,q*k,a+1.9)}
    GFX.light(x,h.y,1.5,8,1,2.4,2,5);if(left<50){const w=r*(1.6+(left%10)*.12);GFX.sp(1,4,x,h.y,.6,w,w,2,3.4,2.8,.8)}
    // 내 기체에 위험한 테. 가까워질수록 뚜렷하다
    if(armed(h)&&!p.dead){const a=h.out?.16+.84*h.nr:.75,w=(deadR(h)+.55)*(1+.02*Math.sin(h.t*.5)*h.nr);GFX.sp(2,4,x,h.y,.7,w,w,2.0,.42,.16,a);if(h.nr>.05)for(let i=0;i<5;i++){const u=(h.t*.045+i/5)%1,xx=lerp(X,x,u),yy=lerp(p.y,h.y,u);GFX.sp(1,3,xx,yy,.5,.5,.05,2,.6,.3,h.nr*(1-u),Math.atan2(h.y-p.y,x-X))}}}
  // PC : 기체 밑의 작은 구슬이 지금 던질 수 있는지를 알려 준다
  if(!TOUCH&&!p.dead&&!(G.boss&&G.boss.ai=='dead')){const x=X-.1,y=p.y-1.18+Math.sin(time*.06)*.04,on=g.en>=1&&!h,no=g.no>0&&g.no%8>3,c=no?[2.2,.4,.2]:MINT;if(on){orbPut(x,y,.4,.23,0,1,time*.02,.75);GFX.sp(2,4,x,y,.6,.36,.36,c[0]*1.7,c[1]*1.7,c[2]*1.7);GFX.sp(1,0,x,y,.3,.95,.95,c[0]*.4,c[1]*.4,c[2]*.4);if(g.rd){const u=1-g.rd/26;GFX.sp(2,4,x,y,.6,.36+u*1.1,.36+u*1.1,c[0]*1.6,c[1]*1.6,c[2]*1.6,1-u)}}
    else if(!h&&!g.orb){GFX.sp(2,4,x,y,.6,.36,.36,c[0]*.5,c[1]*.5,c[2]*.5,no?1:.35);const n=16;for(let i=0;i<n*g.en;i++){const a=1.57-i/n*TAU;GFX.sp(2,0,x+Math.cos(a)*.33,y+Math.sin(a)*.33,.6,.11,.11,c[0]*1.4,c[1]*1.4,c[2]*1.4)}}}}
