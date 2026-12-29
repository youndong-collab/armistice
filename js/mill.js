'use strict';
/* 종전 이후 : 2구역을 늘린 두 구간. 압연장(달군 강판이 지나가는 세 줄, 압연기, 궤도 용접기)과
   고철 처리장(고철을 놓아 버리는 자석, 분쇄기, 사슬에 매달린 「폐기 8호」). 2구역 전체의 물결표와 다시 시작하는 곳도 여기서 정한다 */
Object.assign(KIND,{k:{hp:9,r:1.0,pt:500},x:{hp:36,r:.8,pt:1000}});

/* ---- 달군 강판 : 붉은 띠로 알린 뒤 오른쪽에서 왼쪽으로 지나간다. 줄은 셋이고, 한꺼번에 둘까지만 달군다 ---- */
const LANE=[-4.0,.15,3.9],HL=13,HWARN=84,HV=.36;
const hot=(l,d=0)=>G.q.push({t:G.t+d,f:()=>G.hs.push({y:LANE[l],t:0,x:null})});
function hotStep(){const p=G.p,X=G.cx+p.x;for(const h of G.hs){h.t++;if(h.t==1)SND.sfx('mill');if(h.t<HWARN)continue;if(h.x==null){h.x=G.cx+F.hw+1.5;SND.sfx('rail')}h.x-=HV;const a=h.x,b=h.x+HL;if(b<G.cx-F.hw-2){h.gone=1;continue}G.sl.push([a,b,h.y-.45,h.y+.45]);
    if(!p.dead&&X>a-1.0&&X<b+.9&&Math.abs(p.y-h.y)<.90)hurt();for(const e of G.es)if(!e.gone&&e.k!='b'&&e.x>a-.4&&e.x<b&&Math.abs((e.k=='s'?e.hy??e.y:e.y)-h.y)<.9){e.hp=0;kill(e)}
    if(h.t%4==0)part({t:2,L:0,x:rnd(a,b),y:h.y+.5,z:.6,vx:-.05,vy:.05,n:34,s0:.4,s1:1.3,c:[.20,.19,.185],a:.5});if(h.t%3==0)sparks(a+rnd(0,HL),h.y-.5,1,[2.8,1.3,.3],.12,3.4,6)}
  G.hs=G.hs.filter(h=>!h.gone)}
function hotDraw(){for(const h of G.hs){if(h.t<HWARN+16){const k=Math.min(1,h.t/12)*clamp((HWARN+16-h.t)/16)*(.7+.3*Math.sin(h.t*.32));GFX.sp(1,10,G.cx,h.y,-.4,F.hw+2,.80,1,.23,.10,.62*k,0,24)}if(h.x==null)continue;GFX.put(M.hot,T(h.x,h.y,-.3));const m=h.x+HL/2;GFX.sp(1,3,m,h.y,1.5,HL*.62,1.5,.9,.30,.06,.55);for(const o of[2,HL-2])if(Math.abs(h.x+o-G.cx)<F.hw+4)GFX.light(h.x+o,h.y,2.6,9,5.0,1.7,.35,6)}}

/* ---- 자석 : 매달고 있던 고철을 놓아 버린다. 중력탄은 떨어지는 것도, 매달린 것도 삼킨다 ---- */
const MAG=[{x:190,ph:0},{x:198,ph:150},{x:206,ph:75},{x:238,ph:40}],MT=300,MY=6.9,WY=5.3;
// 0~150 매달고 있음, 150~206 예고, 206 놓음, 230~300 새 고철을 달고 내려옴. 폐기 8호와 싸우는 동안에는 놓지 않는다
const magU=m=>{const u=(G.t+m.ph)%MT;return!m.off&&u<230&&G.mb&&!G.mb.done&&G.mb.st<3?Math.min(u,149):u};
const wreck=(m,vy=0)=>{G.wr.push({x:m.x,y:WY,vx:0,vy,t:0,rot:m.x*1.7,vr:rnd(-.03,.03)});m.off=1};
function magStep(){const p=G.p,X=G.cx+p.x,h=G.g.bh;for(const m of G.mg){const u=magU(m);G.sl.push([m.x-1.25,m.x+1.25,MY-.35,18]);if(u==230)m.off=0;if(!m.off&&u<206)G.sl.push([m.x-1.15,m.x+1.15,WY-1.0,MY]);if(Math.abs(m.x-G.cx)>F.hw+3)continue;
    if(u==150&&!m.off)SND.sfx('creak');if(u==206&&!m.off){SND.sfx('magoff');wreck(m)}if(h&&!m.off&&u<206&&Math.hypot(G.cx+h.x-m.x,h.y-WY)<h.L.R*.7)wreck(m)}
  for(const w of G.wr){w.t++;w.vy-=.0074;if(h){const dx=G.cx+h.x-w.x,dy=h.y-w.y,d=Math.hypot(dx,dy),R=h.L.R;if(d<R){const f=(.012+.05*(1-d/R))/Math.max(d,.4);w.vx=(w.vx+dx*f)*.95;w.vy=(w.vy+dy*f+.0062)*.95;if(d<R*.7)w.cap=1;w.s=clamp((d-h.r)/2.4,.15);if(d<h.r+.5){w.gone=1;h.n+=2;h.fl=8;SND.sfx('suckbig');addScore(300);continue}}}
    w.x+=w.vx;w.y+=w.vy;w.rot+=w.vr;const f=Math.max(floorY(w.x),lavaY(w.x));if(w.y<f+.7){w.gone=1;SND.sfx(lavaY(w.x)>-90?'grind':'slam');shake(5);for(let i=0;i<5;i++)dust(w.x+rnd(-1.6,1.6),f+.5,1.1);for(let i=0;i<4;i++)rockP(w.x,f+.6);continue}
    if(w.cap)continue;if(!p.dead&&Math.hypot((X-w.x)*.85,p.y-w.y)<1.45)hurt();for(const e of G.es)if(!e.gone&&!'bx'.includes(e.k)&&Math.hypot(e.x-w.x,e.y-w.y)<1.7){e.hp=0;kill(e)}for(const s of G.sb)if(!s.gone&&Math.hypot(s.x-w.x,s.y-w.y)<1.3){s.gone=1;sparks(s.x,s.y,2,[2.4,1.8,1],.12,1.6,4.7);SND.sfx('tink')}}
  G.wr=G.wr.filter(w=>!w.gone)}
function magDraw(){for(const m of G.mg){if(Math.abs(m.x-G.cx)>F.hw+5)continue;const u=magU(m),up=u>=230?(1-sst(230,290,u))*9:0;if(m.off)GFX.put(M.mag,T(m.x,MY,-.2));else{const j=u>150&&u<206?Math.sin(u*.9)*.05:0;GFX.put(M.mag,T(m.x+j,MY+up,-.2));if(u<206||u>=230)GFX.put(M.wrk,mm(T(m.x+j,WY+up,-.2),RZ(m.x*1.7)));
      if(u>150&&u<206){const l=Math.max(floorY(m.x),-6.4),k=Math.min(1,(u-150)/10)*(.7+.3*Math.sin(u*.35));GFX.sp(1,10,m.x,(WY-1+l)/2,-.4,1.35,(WY-1-l)/2,1,.23,.10,.60*k,0,5)}}}
  for(const w of G.wr){const s=w.s??1;GFX.put(M.wrk,mm(T(w.x,w.y,0),mm(RZ(w.rot),S(s,s,s))))}}

/* ---- 「폐기 8호」 : 사슬 두 개에 매달린 채 해체를 기다리는 보행 병기. 사슬을 끊으면 분쇄기로 떨어진다 ---- */
const HX=214,PITX=(S2.SA+S2.SB)/2,HK=[2.05,3.75],SWT=360;
const giNew=()=>({t:0,st:0,sx:F.hw+7,dx:0,th:0,tv:0,cut:0,y:.35,vy:0,amp:0,c:[G.cx+F.hw+7,.35],h:[0,1].map(i=>foe('x',G.cx+F.hw+9,4,{i}))});
const swU=g=>g.st?-1:g.t<170?-1:(g.t-170)%SWT; // 0~56 예고, 56~180 왼쪽으로 크게 흔들림
function giStep(){const g=G.mb;if(!g||g.done)return;const p=G.p,home=F.hw*.42;g.t++;const u=swU(g);
  if(g.t==1)say('폐기 8호','사슬 두 개를 끊으면 분쇄기로 가라앉습니다',170);
  if(g.st<2){g.sx=lerp(g.sx,home,.022);if(u==0){SND.sfx('creak');g.amp=home+F.hw*.30}if(u==56||u==118)SND.sfx('creak');g.dx=u>=56&&u<180?-g.amp*Math.sin((u-56)/124*3.14159):lerp(g.dx,0,.1);
    if((u==226||u==290)&&!p.dead&&!g.st){const e=g.eye;if(e){for(const o of[-.24,0,.24])fire(e[0]-.4,e[1],aimP(e[0],e[1])+o,.105);flashAt(e[0]-.4,e[1],.7);SND.sfx('cannon')}}
    if(u==330&&!g.st)wave(3,g.t%720<360?6.2:-3.6,'sine',{amp:.7,sh:0});
    g.h.forEach((e,i)=>{if(e.gone&&!(g.cut>>i&1)){g.cut|=1<<i;SND.sfx('snap');shake(10);if(g.cut<3)toast('사슬 하나가 끊겼습니다',110);else{g.st=2;g.vy=0;SND.sfx('horn')}}});
    if(!g.st&&g.t>1500){g.st=1;g.t1=0;say('폐기 8호','크레인이 거두어 갑니다',110);for(const e of g.h)e.gone=1}}
  if(g.st==1){g.y+=.05+.002*g.t1++;if(g.t1>150)g.done=1}
  const X=G.cx+g.sx+g.dx,one=g.cut==1||g.cut==2;let c;
  if(g.st<2){const s=g.cut==1?1:-1,w=one?.49*s:0;g.tv+=(w-g.th)*.010-g.tv*.035;g.th+=g.tv;const C=Math.cos(g.th),N=Math.sin(g.th);if(one){const hx=X+HK[0]*s,hy=g.y+HK[1],a=-HK[0]*s,b=-HK[1];c=[hx+a*C-b*N,hy+a*N+b*C]}else c=[X,g.y+Math.sin(g.t*.03)*.08]}
  else{c=g.c;if(g.st==2){g.vy-=.0085;c[1]+=g.vy;c[0]=lerp(c[0],PITX,.05);g.th+=g.tv+.004;if(c[1]<-5.4){g.st=3;g.t3=0;SND.sfx('big');shake(16);boom(c[0],-4.6,2.4);addScore(5000);say('폐기 8호','해체 완료 · +5,000',130);dropItem(c[0]-3,-.5)}}
    else{g.t3++;c[1]-=.034;c[0]+=Math.sin(g.t3*.9)*.03;g.th+=Math.sin(g.t3*.5)*.006;shake(3);if(g.t3%26==1)SND.sfx('grind');if(g.t3%2==0)sparks(c[0]+rnd(-3,3),-5.6,3,[3,1.8,.6],.24,.5,2.7);if(g.t3%16==0)boom(c[0]+rnd(-2.4,2.4),-5.2,rnd(.6,1.1));if(g.t3>170)g.done=1}}
  g.c=c;const C=Math.cos(g.th),N=Math.sin(g.th),R=(x,y)=>[c[0]+x*C-y*N,c[1]+x*N+y*C];g.eye=R(-2.35,2.25);g.h.forEach((e,i)=>{if(!e.gone){[e.x,e.y]=R(i?HK[0]:-HK[0],HK[1])}});
  if(g.done)return;const W=2.45,a=[c[0]-W,c[0]+W,c[1]-3.3,c[1]+2.75];G.sl.push(a);const Q=G.cx+p.x;if(!p.dead&&Q>a[0]-1.0&&Q<a[1]+1.0&&p.y>a[2]-.45&&p.y<a[3]+.45)hurt()}
function giDraw(){const g=G.mb;if(!g||g.done)return;const c=g.c,m=mm(T(c[0],c[1],-.5),mm(RZ(g.th),RY(.24)));GFX.put(M.gi,m);const u=swU(g);
  g.h.forEach((e,i)=>{const X=G.cx+g.sx+g.dx,x=e.gone?X+(i?HK[0]:-HK[0])+Math.sin(g.t*.05+i)*.25:e.x,y0=e.gone?(g.st==1?99:7.4):e.y;for(let y=y0;y<12;y+=.92)GFX.put(M.chn,T(x+(e.gone?(12-y)*Math.sin(g.t*.05+i)*.05:0),y+.46,-.35),e.fl?.6:0);if(!e.gone){GFX.put(M.hk,T(e.x,e.y,-.1),e.fl?.8:0);const k=.45+.25*Math.sin(g.t*.12);GFX.sp(1,4,e.x,e.y,.4,1.15,1.15,1.0,.75,.35,k)}});
  if(g.eye){const f=u>200&&u<291?clamp((u%64)/40):0,b=g.st>1?.3:1;GFX.sp(1,0,g.eye[0],g.eye[1],.9,1.0+f*.9,.7+f*.7,RED[0]*b,RED[1]*b,RED[2]*b);GFX.light(g.eye[0]-1,g.eye[1],1.6,6,2.6*b,.3*b,.9*b,4)}
  if(u>=0&&u<62){const X=G.cx+g.sx,x0=X-g.amp-2.6,x1=X+2.6,k=Math.min(1,u/12)*(.7+.3*Math.sin(u*.33));GFX.sp(1,10,(x0+x1)/2,c[1]-.25,-.9,(x1-x0)/2,3.2,1,.23,.10,.52*k,0,10)}}

/* ---- 궤도 용접기 : 천장 궤도를 타고 머리 위로 와서, 불꽃으로 알린 뒤 곧게 내리쏜다 ---- */
STEP.k=e=>{e.y=ceilY(e.x)-1.15;if(e.cd==null)e.cd=50;if(e.cd)e.cd--;const d=G.cx+G.p.x+G.v*60-e.x,b=weldY(e); // 화면이 흐르는 만큼 앞을 겨눈다. 가만히 떠 있으면 맞는다
  if(!e.st){e.x=clamp(e.x+clamp(d,-.085,.10)*free(e),e.a0,e.a1);if(!e.cd&&Math.abs(d)<.8&&!G.p.dead&&!(e.pk>.1)){e.st=1;e.w=0;SND.sfx('lock')}}
  else{e.w++;if(e.w<46&&e.w%4==0)sparks(e.x,e.y-1.1,1,[2.4,2.6,3],.10,3.6,5.8);if(e.w==46)SND.sfx('thrust');if(e.w>=46&&e.w<74){if(e.w%2==0)sparks(e.x,b+.2,2,[2.6,2.8,3.2],.18,.4,2.7);const X=G.cx+G.p.x;if(!G.p.dead&&Math.abs(X-e.x)<.86&&G.p.y<e.y&&G.p.y>b)hurt()}if(e.w>86||e.pk>.3){e.st=0;e.cd=105}}};
const weldY=e=>{let y=floorY(e.x);for(const s of G.sl)if(e.x>s[0]&&e.x<s[1]&&s[3]<e.y&&s[3]>y)y=s[3];return y};
DRAW.k=(e,put,f,dim)=>{put(M.weld,mm(T(e.x,e.y,-.1),RY(.3)),f);if(dim)return;GFX.sp(1,0,e.x-.45,e.y+.1,.7,.6,.6,RED[0]*.7,RED[1]*.7,RED[2]*.7);if(!e.st)return;const b=weldY(e),y0=e.y-1.0;if(e.w<48){const k=Math.min(1,e.w/10);GFX.sp(1,10,e.x,(y0+b)/2,-.4,.62,(y0-b)/2,1,.23,.10,.6*k*(.7+.3*Math.sin(e.w*.4)),0,5);GFX.sp(1,0,e.x,y0,.4,.4+e.w/46,.4+e.w/46,1.2,1.4,1.8,h2(e.w>>1,3)>.4?1:.4)}else if(e.w<76){const k=1-clamp((e.w-68)/8),w=1+.15*Math.sin(e.w*1.7);GFX.sp(1,3,e.x,(y0+b)/2,.2,(y0-b)*.62,.55*w,1.9*k,1.5*k,2.4*k,1,1.5708);GFX.sp(1,3,e.x,(y0+b)/2,.3,(y0-b)*.60,.2,3.4*k,3.2*k,3.8*k,1,1.5708);GFX.sp(1,0,e.x,b+.1,.4,1.8*w,1.3*w,1.5*k,1.4*k,2.0*k);GFX.light(e.x,b+1.2,1.5,9,3*k,3*k,4*k,6)}};
STEP.x=()=>{};DRAW.x=()=>{};

/* ---- 모형 ---- */
const hotOf=b=>{b.in(HL/2,0,0,0,0,0,1,b=>{b.p([1,.33,.06],.5,0,1.7,5).box(HL,.84,3.0,.10);b.p('#33160d',.95,.1,0,2);seed(5);for(let i=0;i<20;i++)b.in(rnd(-HL/2+.8,HL/2-.8),rnd(-.30,.30),1.505,0,0,0,1,b=>b.bx(rnd(.4,1.5),rnd(.05,.16),.02));for(let i=0;i<12;i++)b.in(rnd(-HL/2+.8,HL/2-.8),.43,rnd(-1.2,1.2),0,0,0,1,b=>b.bx(rnd(.5,1.7),.02,rnd(.15,.5)))});b.p([1,.62,.22],.4,0,3,5).in(.05,0,0,0,0,0,1,b=>b.bx(.16,.74,2.8))};
const magOf=b=>{b.in(0,0,0,0,0,R90,1,b=>{b.p('#4d5357',.5,.65,0,2).lathe([[-.35,0],[-.35,1.30],[.10,1.36],[.45,1.2],[.6,.55],[1.0,.5],[1.0,0]],22);b.p(C.haz,.55,.35,0,9).lathe([[-.22,1.32],[-.22,1.36],[.02,1.38],[.02,1.33]],22)});b.p(C.dk,.5,.6);for(const s of[-1,1])b.in(s*.75,1.9,0,0,0,s*.38,1,b=>b.bx(.09,2.9,.09));b.in(0,7.2,0,0,0,0,1,b=>b.bx(.2,8,.2));b.p(C.gra,.5,.7,0,2).in(0,3.4,0,0,0,0,1,b=>b.box(1.1,.8,.8,.08));b.p('#6a5334',.6,.5,0,2).tube([[.4,.7,.3],[.9,2.0,.5],[.35,3.4,.45]],.08,5)};
const wrkOf=b=>{seed(41);b.p('#4d4f47',.8,.35,0,2).in(0,-.1,0,.1,.2,.12,1,b=>b.prism([[-1.25,-.45],[-1.0,.38],[-.2,.55],[.9,.30],[1.3,-.2],[.7,-.62]],1.7,.1));b.p(C.rust,.8,.4,0,2).in(.35,.45,.1,.3,.5,-.35,1,b=>b.box(1.3,.6,1.2,.08));b.p(C.dk,.8,.4,0,2).in(-.3,-.5,.85,0,.1,.16,1,b=>b.prism([[-1.0,-.1],[-.8,-.36],[.8,-.36],[1.05,.0],[.8,.2],[-.8,.2]],.4,.05));b.p(C.gra,.6,.6,0,2).tube([[.2,.6,.2],[-.6,.9,.3],[-1.3,.7,.4],[-1.6,.25,.42]],.12,6);b.p(C.oliv,.75,.3,0,1);for(let i=0;i<6;i++)b.in(rnd(-1,1),rnd(-.6,.8),rnd(-.6,.8),rnd(0,3),rnd(0,3),rnd(0,3),1,b=>b.bx(rnd(.5,1.1),rnd(.3,.6),.07));b.p(C.steel,.5,.7,0,2);for(let i=0;i<4;i++)b.in(rnd(-.9,.9),rnd(-.7,.7),rnd(.2,.8),rnd(0,3),rnd(0,3),rnd(0,3),1,b=>b.bx(.1,1.1,.1))};
const drumOf=b=>b.in(0,0,-1.0,0,-R90,0,1,b=>{b.p('#3c4144',.55,.65,0,2).lathe([[-3.1,0],[-3.1,1.0],[-3.0,1.05],[-3.0,2.05],[3.0,2.05],[3.0,1.05],[3.1,1.0],[3.1,0]],22);b.p('#8a8578',.35,.85,0,2);for(let k=0;k<6;k++)for(let i=0;i<9;i++)b.in(-2.6+k*1.04,0,0,(i+k*.35)/9*TAU,0,0,1,b=>b.in(0,2.2,0,0,0,0,1,b=>b.prism([[-.26,-.2],[.26,-.2],[.10,.52],[-.10,.52]],.42,.03)));b.p(C.haz,.55,.35,0,9).lathe([[-3.13,.7],[-3.14,.95]],20)});
const weldOf=b=>{b.p(C.gra,.5,.7,0,2).in(0,.95,0,0,0,0,1,b=>b.box(1.7,.4,1.1,.06));for(const s of[-1,1])b.p(C.steel,.4,.8,0,2).in(s*.6,1.15,.5,0,-R90,0,1,b=>b.lathe([[-.1,.22],[.1,.22],[.1,0]],10));b.p(C.oliv,.55,.45,0,1).prism([[-.72,.75],[-.85,.1],[-.45,-.45],[.45,-.45],[.8,.1],[.72,.75]],1.1,.08);b.p(C.dk,.4,.6).in(-.62,.12,0,0,0,.35,1,b=>b.bx(.3,.26,.9));b.p(RED,.3,0,4.5,5).in(-.78,.12,0,0,0,.35,1,b=>b.bx(.05,.10,.75));b.p(C.haz,.55,.35,0,9).in(0,.55,.56,0,0,0,1,b=>b.bx(1.2,.16,.03));b.p(C.steel,.4,.8,0,2).in(0,-.45,0,0,0,-R90,1,b=>b.lathe([[0,.30],[.25,.26],[.35,.14],[.6,.09],[.6,0]],12));b.p('#6a5334',.6,.5,0,2).tube([[.6,.3,.5],[.75,-.2,.6],[.2,-.6,.35]],.07,5)};
const chnOf=b=>{b.p('#6b6860',.45,.8,0,2);const L=r=>Array.from({length:10},(_,i)=>{const a=i/10*TAU;return r?[0,Math.sin(a)*.32,Math.cos(a)*.17]:[Math.cos(a)*.17,Math.sin(a)*.32,0]});b.in(0,-.23,0,0,0,0,1,b=>b.tube(L(0),.065,5,1));b.in(0,.23,0,0,0,0,1,b=>b.tube(L(1),.065,5,1))};
const hkOf=b=>{b.p(C.haz,.55,.4,0,1).in(0,0,0,0,-R90,0,1,b=>b.lathe([[-.3,0],[-.3,.62],[-.18,.72],[.18,.72],[.3,.62],[.3,0]],16));b.p(C.dk,.5,.6,0,2).in(0,0,0,0,-R90,0,1,b=>b.lathe([[-.4,0],[-.4,.3],[.4,.3],[.4,0]],10));b.p(C.steel,.4,.8,0,2).in(0,.55,0,0,0,0,1,b=>b.box(.5,.7,.5,.06))};
const giOf=b=>{b.p('#58604f',.6,.42,0,1).prism([[-2.0,-1.5],[-2.5,1.2],[-1.8,2.6],[1.9,2.6],[2.5,1.2],[2.0,-1.5]],3.4,.16);b.p('#3a413b',.65,.45,0,2).in(0,-2.0,0,0,0,0,1,b=>b.box(2.6,1.3,2.6,.14));b.p(C.dk,.6,.5,0,2).in(0,-2.9,0,0,0,0,1,b=>b.box(3.3,.8,2.9,.14));
  // 어깨의 고리와 등판
  b.p(C.gra,.5,.7,0,2);for(const s of[-1,1])b.in(s*HK[0],2.95,0,0,0,0,1,b=>b.prism([[-.7,-.5],[.7,-.5],[.32,.6],[-.32,.6]],.9,.06));b.p(C.dk,.6,.5,0,2);for(let i=0;i<5;i++)b.in(.4+i*.36,1.9,1.74,0,0,0,1,b=>b.bx(.16,.9,.08));
  // 머리 : 왼쪽을 보는 외눈
  b.p('#646c5b',.55,.45,0,1).in(-1.75,2.25,.1,0,0,.06,1,b=>b.prism([[-1.0,-.55],[-.85,.45],[-.2,.75],[.9,.6],[.9,-.6],[-.4,-.75]],1.9,.1));b.p(C.dk,.4,.6).in(-2.55,2.28,.1,0,0,.10,1,b=>b.bx(.4,.42,1.7));b.p(RED,.3,0,4.5,5).in(-2.77,2.28,.1,0,0,.10,1,b=>b.bx(.05,.16,1.45));b.in(-2.3,2.28,1.04,0,0,.08,1,b=>b.bx(.6,.15,.04));
  // 가슴의 가위표와 뜯긴 구멍
  b.p(C.red,.7,.25,0,1);for(const s of[-1,1])b.in(.15,.35,1.74,0,0,s*.80,1,b=>b.bx(2.9,.36,.03));b.p('#0e1011',1).in(1.25,-.75,1.70,0,0,.2,1,b=>b.bx(1.1,.8,.06));b.p(C.haz,.6,.3,0,9).in(-.2,-1.25,1.73,0,0,0,1,b=>b.bx(3.2,.22,.03));
  // 뜯긴 다리와 늘어진 전선
  b.p('#3f4544',.6,.5,0,1).tube([[-1.0,-3.1,.4],[-1.25,-4.2,.5]],.5,10);b.tube([[1.0,-3.1,.4],[1.2,-3.8,.3]],.5,10);b.p(C.steel,.45,.75,0,2).in(-1.27,-4.25,.5,0,0,0,.62,b=>b.ball(1,10,7));b.p('#23201d',.7,.4);for(const[x,z,l]of[[-1.4,.7,1.0],[-1.0,.2,1.5],[1.1,.5,1.7],[1.45,.1,1.1],[.9,-.2,1.3],[1.4,1.6,1.4]])b.tube(Array.from({length:6},(_,i)=>[x+Math.sin(i*.9+x)*.14,(x>0?-3.8:-4.4)-i/5*l+(z>1?3.2:0),z]),.05,4);
  // 왼팔 : 늘어뜨린 망치. 오른팔은 어깨만 남았다
  b.p('#4b5148',.6,.45,0,1).in(-2.35,.9,.5,0,0,0,.72,b=>b.ball(1,12,8));b.tube([[-2.4,.8,.5],[-2.75,-.9,.7]],.42,9);b.p(C.steel,.45,.75,0,2).in(-2.75,-.95,.7,0,0,0,.5,b=>b.ball(1,10,7));b.p('#4b5148',.6,.45,0,1).tube([[-2.75,-.9,.7],[-2.45,-2.3,.8]],.34,9);b.p(C.gra,.5,.7,0,2).in(-2.4,-2.75,.8,0,0,.15,1,b=>b.box(1.3,1.0,1.3,.12));b.p('#4b5148',.6,.45,0,1).in(2.4,.95,.3,0,0,0,.66,b=>b.ball(1,12,8));b.p(C.rust,.8,.4,0,2).in(2.75,.6,.3,0,0,-.5,1,b=>b.lathe([[0,.4],[.5,.34],[.5,0]],9))};
Object.assign(M,{hot:new Mesh(4,hotOf,{st:2}),mag:new Mesh(5,magOf,{st:2}),wrk:new Mesh(9,wrkOf,{st:2}),drum:new Mesh(4,drumOf,{st:2}),weld:new Mesh(3,weldOf,{st:2}),chn:new Mesh(30,chnOf,{st:2,shadow:0}),hk:new Mesh(2,hkOf,{st:2}),gi:new Mesh(1,giOf,{st:2})});

/* ---- 압연장의 풍경 ---- */
const STAND=[[99,103,-1.95,2.25],[122,126,-9,-1.75]]; // 압연기 둘 : 좌우와, 지나갈 틈의 아래위
S2.SLABS.push([99,103,2.25,18],[99,103,-16,-1.95],[122,126,-1.75,18]);
function millOf(b){seed(611);const fl=S2.floor,ce=S2.ceil;
  // 세 줄의 굴림대 : 뒤쪽 틀에서 내민 짧은 굴대
  for(const y of LANE)for(const[p,q]of[[84,98.4],[103.6,121.4],[126.6,138.5]]){b.p('#39444a',.6,.5,0,2).in((p+q)/2,y-.78,-3.75,0,0,0,1,b=>b.bx(q-p,.34,.5));b.p(C.haz,.6,.3,0,9).in((p+q)/2,y-.78,-3.48,0,0,0,1,b=>b.bx(q-p,.12,.02));for(let x=p+.6;x<q;x+=1.35){b.p(C.steel,.35,.85,0,2).in(x,y-.72,-2.75,0,-R90,0,1,b=>b.lathe([[-.75,0],[-.75,.20],[.75,.20],[.75,.06]],8))}}
  b.p('#333d42',.6,.5,0,2);for(const x of[84.6,91,97.6,104.4,112.5,120.6,127.4,133,139.7])b.in(x,(fl(x)+ce(x))/2,-4.15,0,0,0,1,b=>b.bx(.5,ce(x)-fl(x),.4));
  b.p('#2f3a3a',.7,.4,0,1).in(87.9,1.25,-3.3,0,0,0,1,b=>b.box(4.9,1.15,.14,.05));b.in(87.9,1.25,-3.21,0,0,0,1,b=>b.decal(4.4,.80,DEC.mill));b.p(C.dk,.5,.6);for(const x of[86,89.8])b.in(x,2.4,-3.35,0,0,0,1,b=>b.bx(.08,1.4,.08));
  // 압연기 : 위아래 받침과 굵은 굴림통, 틈의 가장자리
  for(const[a,c,g,k]of STAND){const m=(a+c)/2,w=c-a,top=ce(m)+.1,bot=fl(m)-.2,put=(y0,y1,s)=>{const h=y1-y0,y=(y0+y1)/2;b.p('#4f6058',.55,.42,0,1).in(m,y,-1.2,0,0,0,1,b=>b.box(w,h,6.8,.14));b.p('#3d4a45',.55,.45,0,2);for(const o of[-1,1])b.in(m+o*(w/2-.35),y,2.26,0,0,0,1,b=>b.box(.6,h-.1,.3,.05));b.p(C.haz,.55,.35,0,9).in(m,s>0?y0+.18:y1-.18,2.36,0,0,0,1,b=>b.bx(w-.1,.34,.06));b.p(C.dk,.5,.6,0,2);for(let i=0;i<4;i++)for(const o of[-1,1])if(y0+.8+i*1.1<y1-.3)b.in(m+o*(w/2-.35),y0+.8+i*1.1,2.42,0,-R90,0,1,b=>b.lathe([[-.05,.13],[.05,.10],[.06,0]],7))};
    put(k,top,1);if(g>bot+.5)put(bot,g,-1);b.p('#8a3a22',.6,.4,0,1).in(m,top-.75,2.40,0,0,0,1,b=>b.bx(w-1.3,.6,.05));b.p(C.gra,.45,.75,0,2).in(m,k+.62,2.2,0,-R90,0,1,b=>b.lathe([[-.2,0],[-.2,.95],[.2,.95],[.2,0]],22));if(g>bot+.5)b.in(m,g-.62,2.2,0,-R90,0,1,b=>b.lathe([[-.2,0],[-.2,.95],[.2,.95],[.2,0]],22));lamp(b,a-.35,k+1.5,1.6,[1,.74,.42],9,2.6)}
  // 천장의 용접기 궤도와 물줄기 관
  b.p(C.gra,.5,.7,0,2);for(const[p,q]of[[104,121],[127,140]])b.in((p+q)/2,ce((p+q)/2)-.16,-.1,0,0,0,1,b=>b.bx(q-p,.26,.7));b.p('#3a5250',.6,.5,0,2);b.tube([[82,5.0,-4.4],[98,5.0,-4.4]],.16,7);b.tube([[104,5.0,-4.4],[139,5.0,-4.4]],.16,7);
  // 먼 압연기의 줄
  for(const[x,z,s]of[[94,-17,1],[106,-17,1],[118,-17,1],[130,-17,1],[100,-34,1.5],[124,-34,1.5]])b.in(x,-7.5,z,0,0,0,s,b=>{b.p('#37433f',.65,.45,0,1);for(const o of[-1.7,1.7])b.in(o,4,0,0,0,0,1,b=>b.box(1.1,8,3,.12));b.in(0,7.8,0,0,0,0,1,b=>b.box(5,1.5,3.4,.14));b.in(0,5.6,0,0,0,0,1,b=>b.box(2.4,2.2,2.4,.1));b.p(C.haz,.6,.3,0,9).in(0,7.2,1.75,0,0,0,1,b=>b.bx(4.8,.25,.04))});b.p('#2e383b',.6,.5,0,2).in(111,-4.75,-17,0,0,0,1,b=>b.bx(54,.5,2.4));for(let x=86;x<138;x+=4)b.in(x,-6.2,-17,0,0,0,1,b=>b.bx(.4,2.8,1.8))}
/* ---- 고철 처리장의 풍경 ---- */
const heapY=(x,z)=>{let y=-6.7+(fb(x*.16+9,z*.16)-.45)*2.6*sst(-4.6,-9,z);for(const[a,c,h,r]of[[190,-15,5.5,7],[203,-23,9,10],[219,-15,4.2,7],[231,-25,10,10],[211,-46,14,15],[238,-13,4,5],[184,-32,8,8]])y+=h*Math.exp(-((x-a)**2+(z-c)**2)/(r*r)*1.6);return y};
function scrapOf(b){seed(733);const{YA,YB,SA,SB}=S2,top=S2.top;
  b.p('#4a3f35',.95,.1,0,3).sheet(34,26,(i,j)=>{const x=lerp(YA+.4,YB-.4,i/34),z=lerp(-4.7,-78,Math.pow(j/26,1.3));return[x,j?heapY(x,z):top(x)-.1,z]},(i,j)=>lerp(.8,1.05,j/26));b.p('#3d3833',.97,0,0,3).sheet(30,8,(i,j)=>{const x=lerp(100,325,i/30),z=lerp(-78,-170,j/8);return[x,-6+(fb(x*.05,z*.05)-.4)*14,z]});
  // 고철 더미 : 판과 들보와 반쯤 묻힌 차체
  for(let i=0;i<330;i++){const x=rnd(YA+2,YB-2),z=-5.2-Math.pow(rnd(),1.5)*34,k=rnd(),s=lerp(.8,1.7,-z/36);b.p(['#6d3a22','#4d5557','#3c423d','#59493a'][rnd(0,4)|0],.8,.4,0,2).in(x,heapY(x,z)+rnd(0,.25),z,rnd(0,3),rnd(0,3),rnd(0,3),s,b=>k<.55?b.bx(rnd(.5,1.7),rnd(.3,.9),.09):b.bx(rnd(1.2,3.2),.15,.18))}
  for(const[x,z,r,t,s]of[[188.5,-10,.4,.35,.8],[195,-15,2.7,-.3,.9],[202,-14,.2,.55,.95],[206,-22,-.5,-.4,1.1],[217,-11,2.9,.3,.8],[223,-17,.5,.6,.95],[232,-16,-.2,-.35,1.0],[239,-10,.7,.4,.8],[212,-34,.3,.3,1.3],[229,-31,2.6,.5,1.2]])b.in(x,heapY(x,z)+.2,z,0,r,t,1,b=>hulk(b,s));
  // 앞쪽 바닥의 부스러기
  for(let i=0;i<70;i++){const x=rnd(YA+6,YB-4);if(x>SA-1.4&&x<SB+1.4)continue;const z=rnd()<.6?rnd(-4.4,-2):rnd(1.2,2.2);b.p(['#6d3a22','#4d5557','#3c423d'][rnd(0,3)|0],.8,.4,0,2).in(x,top(x)+.06,z,rnd(0,3),rnd(0,3),rnd(0,3),1,b=>b.bx(rnd(.3,1.0),rnd(.15,.5),.07))}
  // 양쪽 건물의 끝벽과 문틀
  for(const[x,s]of[[YA,1],[YB,-1]]){b.p('#3f4240',.9,.05,0,4).in(x-s*.5,14,-42,0,0,0,1,b=>b.bx(1.4,46,74));for(let i=0;i<7;i++){b.p('#2f3639',.7,.4,0,2).in(x+s*.4,14,-10-i*10,0,0,0,1,b=>b.bx(.5,46,.9));for(let k=0;k<2;k++){b.p('#0d1112',.4,.3).in(x+s*.24,3+k*9,-15-i*10,0,0,0,1,b=>b.bx(.1,4.2,4));if((i+k)%3==0)b.p([1,.66,.34],.4,0,.4,5).in(x+s*.30,3+k*9,-15-i*10,0,0,0,1,b=>b.bx(.06,3.6,3.2))}}b.p('#4c4d49',.9,0,0,4).in(x-s*.2,2,ZB-.2,0,0,0,1,b=>b.box(1.7,18,1.8,.12));b.p(C.haz,.6,.3,0,9).in(x-s*.2,-1.4,ZB+.72,0,0,0,1,b=>b.bx(1.5,1.4,.04))}
  // 간판, 등
  b.p(C.dk,.7,.5,0,2);for(const x of[184.4,188.4])b.in(x,-2.6,-4.6,0,0,0,1,b=>b.bx(.24,7.4,.24));b.p('#2f3a3a',.7,.4,0,1).in(186.4,.2,-4.45,0,0,0,1,b=>b.box(5.2,1.1,.14,.05));b.in(186.4,.2,-4.36,0,0,0,1,b=>b.decal(4.7,.72,DEC.scrap));
  for(const x of[193.5,209,234.5,241]){const g=heapY(x,-5)-.4;b.p(C.rust,.7,.5,0,2).tube([[x,g,-4.8],[x,g+6.6,-4.8],[x+.35,g+7.2,-4.6],[x+1.1,g+7.3,-4.2]],.11,6);lamp(b,x+1.15,g+7.0,-4.1,[1,.68,.36],11,3.2)}
  // 천장 기중기의 들보 : 자석과 폐기 8호가 이 아래에 매달린다
  b.p('#5b4326',.65,.45,0,2);for(const z of[-1.9,1.3])for(const y of[10.15,11.5])b.in((YA+YB)/2,y,z,0,0,0,1,b=>b.bx(YB-YA-1,.3,.32));for(let x=YA+2,i=0;x<YB-3;x+=2.4,i++)b.in(x+1.2,10.82,1.3,0,0,(i&1?1:-1)*.51,1,b=>b.bx(2.7,.14,.14));b.p(C.haz,.6,.3,0,9).in((YA+YB)/2,10.15,1.48,0,0,0,1,b=>b.bx(YB-YA-1,.12,.02));
  // 분쇄기의 뒷벽과 투입구
  b.p('#3b4447',.6,.5,0,2).in((SA+SB)/2,-7.4,-4.9,0,0,0,1,b=>b.box(SB-SA+1,4.6,.7,.1));b.p(C.haz,.6,.3,0,9).in((SA+SB)/2,-5.35,-4.5,0,0,0,1,b=>b.bx(SB-SA+.6,.42,.05));b.p('#141718',.95).in((SA+SB)/2,-11.5,-1.2,0,0,0,1,b=>b.bx(SB-SA,.3,7));b.p('#4b4238',.8,.3,0,2);for(const s of[-1,1])b.in((SA+SB)/2+s*(SB-SA)*.5,-5.9,-5.6,0,0,s*.35,1,b=>b.box(.5,4,2,.08));
  // 먼 곳 : 자석 기중기, 굴뚝, 포탑
  for(const[x,z,l]of[[198,-40,1],[226,-52,-1]]){const g=heapY(x,z)-1;b.p('#4a3a28',.7,.45,0,2);for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]])b.tube([[x+p*1.8,g,z+q*1.8],[x+p*.7,g+17,z+q*.7]],.22,5);for(let i=0;i<5;i++)b.tube([[x-1.6+i*.2,g+i*3.4,z+1.6-i*.2],[x+1.5-i*.2,g+i*3.4+3.2,z+1.4-i*.2]],.12,4);b.in(x+l*5,g+17.6,z,0,0,l*.10,1,b=>b.bx(17,.9,1));b.p(C.dk,.5,.6).in(x+l*11,g+12.4,z,0,0,0,1,b=>b.bx(.16,11,.16));b.p('#4d5357',.5,.6,0,2).in(x+l*11,g+6.6,z,0,0,R90,1,b=>b.lathe([[-.4,0],[-.4,1.7],[.4,1.6],[.9,0]],14))}
  for(const[x,z,a,s]of[[196,-104,.5,1.4],[228,-120,.62,1.6],[212,-92,.42,1.2]])b.in(x,-6,z,0,.1,0,1,b=>gunTower(b,a,s));for(const[x,z,r,h]of[[205,-88,3,40],[221,-96,2.6,34],[190,-112,3.4,46]]){b.p('#46423d',.9,0,0,4).in(x,-8,z,0,0,R90,1,b=>b.lathe([[0,r*1.25],[h*.3,r],[h,r*.72],[h+1.2,r*.86],[h+1.2,r*.6]],16));b.p(C.red,.7,.2,0,2).in(x,-8,z,0,0,R90,1,b=>b.lathe([[h*.8,r*.80],[h*.8,r*.83],[h*.88,r*.81],[h*.88,r*.77]],16))}}
{const j=S2.jobs;S2.jobs=()=>[...j(),split(b=>millOf(b),60,152,24),splitz(scrapOf,100,325)]}

/* ---- 물결표 ---- */
const weldr=(x,a0,a1)=>foe('k',x,S2.ceil(x)-1.15,{a0,a1,cd:70});
const EV2=[[4,()=>wave(5,2.6,'sine',{sh:0})],[9,()=>wave(4,-2.4,'sine',{odd:1})],[11,()=>core(1.4,3)],[13,()=>gold(.6)],[16,()=>saw(0)],[18,()=>toast('톱바퀴는 움츠렸다가 튀어 오릅니다',170)],[21,()=>wave(4,4.2,'dive',{gap:28})],[25,()=>{carr(.8);toast('앞판이 두꺼운 적은 중력탄이나 꿰뚫는 탄(화력 4단계)으로',220)}],[30,()=>{saw(1);saw(0,50)}],
  [33,()=>say('조립 라인','붉은 기둥이 서면 프레스가 내려옵니다',170)],[39,()=>wave(4,-1.5,'sine',{amp:1.6,sh:0})],[44,()=>gold(1)],[48,()=>{wave(5,1.6,'sine',{amp:2})}],[54,()=>carr(-1.2)],[59,()=>{saw(0);wave(3,2.6,'dive',{gap:30})}],[65,()=>gold(-1)],[69,()=>{wave(5,0,'sine',{amp:2.4,odd:1})}],
  // 압연장
  [77,()=>say('압연장','붉은 띠가 뜬 높이로 달군 강판이 지나갑니다',180)],[81,()=>hot(1)],[86,()=>wave(4,-3.6,'sine',{amp:.7,sh:0})],[89,()=>{hot(0);hot(2,66)}],[94,()=>gold(.2)],[97,()=>hot(1)],[101,()=>wave(4,3.6,'sine',{amp:.8,odd:1})],[105,()=>{hot(0);hot(2,60)}],[108,()=>saw(0)],[114,()=>{hot(1);hot(0,64)}],[117,()=>wave(4,.4,'sine',{amp:1.2})],[122,()=>{hot(2);hot(0,50)}],[125,()=>carr(-.4,{amp:.5})],[131,()=>{hot(2);hot(1,50)}],[134,()=>gold(-3)],
  // 주조장
  [137,()=>say('주조장','중력탄은 쇳물도 빨아들입니다',170)],[141,()=>wave(5,4,'sine',{amp:1.4})],[148,()=>{say('쇳물이 차오릅니다','위로 피하세요',150);SND.sfx('alarm')}],[153,()=>wave(4,5,'dive',{gap:26})],[157,()=>gold(4)],[161,()=>carr(2.6,{amp:1.4})],[166,()=>wave(5,3.4,'sine',{amp:2,odd:1})],
  // 고철 처리장
  [174,()=>say('고철 처리장','자석이 고철을 놓습니다. 아래에 서지 마세요',180)],[180,()=>wave(5,1.4,'sine',{amp:1.8,odd:1})],[183,()=>core(1.6)],[186,()=>gold(-1)],[191,()=>wave(4,3.4,'dive',{gap:26})],[197,()=>{saw(0);wave(4,0,'sine',{amp:1.6})}],[202,()=>say('분쇄기','아래로 내려가지 마세요',120)],[209,()=>{G.mb=giNew()}],[217,()=>wave(4,1,'sine',{amp:2,sh:0})],[218,()=>core(1)],[222,()=>gold(1.5)],[227,()=>carr(-.6,{amp:1.4})],[234,()=>wave(5,2.2,'sine',{amp:1.8})],
  [241,()=>saw(0)],[247,()=>say('프레스 통로','위아래가 번갈아 닫힙니다',150)],[253,()=>wave(4,3.2,'sine',{amp:.6})],[257,()=>{wave(4,-1.6,'sine',{amp:.7,odd:1});gold(3)}],[263,()=>saw(0)],[268,()=>{carr(.8,{amp:2})}],[273,()=>{wave(5,1,'sine',{amp:2.6})}],
  [281,()=>say('제1조립실','기계음이 가까워집니다',130)],[286,()=>{saw(0);saw(1,40);gold(1)}],[292,()=>{carr(3.6);carr(-3)}],[299,()=>wave(6,.6,'sine',{amp:3.2,gap:15})]];
const SENT2=[[24,1],[52,0],[76.4,1],[94,0],[109,0],[130.5,0],[144.6,0],[185,0],[196.5,0],[212,0],[235.5,0],[252,1],[259,0],[276,1],[288,0],[292,1],[303,0]],WELD=[[112,104.6,120.6],[134,127.4,139.4]];
{const s0=S2.start,p0=S2.pre,d0=S2.draw;Object.assign(S2,{EV:EV2,SENT:SENT2,CPS:[0,32,56,82,118,141,181,208,247,308],CPN:['출고장','조립 라인','프레스 줄','압연장','둘째 압연기','주조장','고철 처리장','폐기 8호','프레스 통로','조립기 「12호」'],hold:()=>G.cx>=HX&&G.mb&&!G.mb.done&&G.mb.st<3,
  start(cp){s0(cp);G.hs=[];G.wr=[];G.mb=null;G.mg=MAG.map(m=>({...m,off:0}));G.wd=WELD.map(w=>cp&&w[0]<G.cx+F.hw-5?1:0)},
  pre(){p0();hotStep();magStep();giStep();WELD.forEach((w,i)=>{if(!G.wd[i]&&w[0]<G.cx+F.hw+2){G.wd[i]=1;weldr(...w)}})},
  draw(cx){d0(cx);const W=F.hw+6,t=time;
    if(Math.abs(cx-(S2.SA+S2.SB)/2)<W+9){for(let i=0;i<3;i++){const x=S2.SA+2.75+i*5.25,s=i&1?1:-1;GFX.put(M.drum,mm(T(x,-8.45,0),RZ(t*.028*s+i)))}if(t%9==0&&state!='hold')sparks(S2.SA+5.4+(t/9&1)*5.2,-6.4,1,[2.8,1.7,.7],.14,1,2.2);GFX.light((S2.SA+S2.SB)/2,-5,2,11,2.6,1.5,.8,3)}
    // 먼 압연기를 지나는 강판
    if(cx>62&&cx<160){const P=22,q=t*.05%P;for(let x=84-q+P;x<140;x+=P)if(x>85&&x<127)GFX.put(M.hot,mm(T(x,-3.9,-17),S(1,1,.7)));for(const[a,c,g,k]of STAND){const m=(a+c)/2;GFX.put(M.gear,mm(T(m,k+.62,2.42),mm(RZ(t*.03),S(.78,.78,.5))));if(g>-7)GFX.put(M.gear,mm(T(m,g-.62,2.42),mm(RZ(-t*.03),S(.78,.78,.5))))}}
    if(!G||!G.hs)return;hotDraw();magDraw();giDraw()}})}
