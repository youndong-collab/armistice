'use strict';
/* 종전 이후 : 5구역의 적과 장치. 오르내리는 서랍장, 깨어난 옛 전령기, 중계기, 중력 반전과 빈 의자. 물결표도 여기 있다.
   중력 반전 : 경보 다음에 위아래가 바뀐다. 의자들이 붉은 띠를 따라 떨어지고, 내 기체도 잠깐 그쪽으로 끌린다 */
const S5=STG[5];
Object.assign(KIND,{p:{hp:6,r:.95,pt:400},e:{hp:12,r:1.0,pt:600},q:{hp:4,r:.72,pt:100}});

/* ---- 중력 반전. d는 지금 떨어지는 쪽(-1 아래), w는 경보 걸음, p는 끌리는 걸음 ---- */
const FLW=74,FLP=60,flip=()=>{const g=G.gv;if(g.w||G.boss&&G.boss.ai=='dead')return;g.w=1;SND.sfx('siren');say('중력 반전',g.d<0?'▲ 위쪽으로 쏠립니다':'▼ 아래쪽으로 쏠립니다',80)};
function gvStep(){const g=G.gv,p=G.p;if(g.w&&++g.w>FLW){g.w=0;g.d*=-1;g.p=FLP;SND.sfx('flip');shake(7)}G.gf=0;if(g.p){g.p--;G.gf=g.d*Math.sin(Math.PI*g.p/FLP);if(!p.dead&&!G.auto)p.y+=G.gf*.066}G.gd+=G.gf*.22}
// 의자 : 바닥이나 천장에 놓여 있다가, 중력이 바뀌면 반대쪽으로 떨어진다. up은 보스전에서 바닥 밑에서 올라오는 걸음
const chairGap=e=>{const L=gapsAt(e,e.x);let b=[floorY(e.x)+.97,ceilY(e.x)-.97],n=1e9;for(const g of L){const k=Math.abs(clamp(e.y,g[0],g[1])-e.y);if(k<n){n=k;b=g}}return b};
STEP.q=e=>{e.t=Math.min(e.t,2000);e.r=e.pk>.1?-9:KIND.q.r;/* 중력탄에 붙잡힌 의자는 붙잡힌 탄처럼 해가 없다 */if(e.pk>.1)return;const d=G.gv.d,g=chairGap(e),lo=g[0],hi=g[1];if(e.up){e.up--;e.y=(d<0?lo:hi)+d*e.up*.06;return}e.vy=clamp(e.vy+d*.0062,-.23,.23);e.y+=e.vy;const v=e.vy;if(e.y<lo){e.y=lo;e.vy=v<-.05?-v*.22:0}if(e.y>hi){e.y=hi;e.vy=v>.05?-v*.22:0}if(Math.abs(v)>.12&&!e.vy!=!v)SND.sfx('clank');e.tl=lerp(e.tl??(d<0?0:Math.PI),d<0?0:Math.PI,Math.abs(e.y-(d<0?lo:hi))<3?.12:.02)};
DRAW.q=(e,put,f)=>put(M.chair,mm(T(e.x,e.y,0),mm(RZ(e.tl||0),RY(e.a+e.y*.12))),f);
const CHX=[190,193.4,198.6,202.2,205.6,212.6,216.2,221.4,224.6,230.8,234.2,239],chairs=()=>CHX.forEach((x,i)=>{if(!G.ch5[i]&&x<G.cx+F.hw+3){G.ch5[i]=1;const d=G.gv.d;foe('q',x,d<0?floorY(x)+.97:ceilY(x)-.97,{a:i*1.7})}});

/* ---- 옛 전령기 : 다가와 높이를 맞추고, 붉은 띠로 알린 뒤 곧장 달려든다. 벽을 만나면 저 혼자 부서진다. st -1은 격납고 틀에 걸려 자는 동안 ---- */
const DSW=46;
STEP.p=e=>{const p=G.p;e.r=e.z<-1?-9:KIND.p.r;if(e.pk>.1){if(e.st==2)e.v*=.9;return}switch(e.st){
    case-1:e.t=0;if(e.x<G.cx+F.hw*.60){e.st=0;e.hx=F.hw*.55;SND.sfx('charge')}return;
    case 0:{e.z=Math.min(0,e.z+.055);const X=G.cx+e.hx;e.x+=clamp((X-e.x)*.06,-.15,.15)+G.v;e.y+=clamp((clamp(p.y+(e.dy||0),floorY(e.x)+1.3,ceilY(e.x)-1.3)-e.y)*.05,-.055,.055);if(Math.abs(X-e.x)<.6&&e.z>-.1)e.c=(e.c||0)+1;if(e.c>(e.w0||26)){e.st=1;e.c=0;SND.sfx('zone')}break}
    case 1:e.x+=G.v;if(++e.c>DSW){e.st=2;e.v=.06;SND.sfx('dash')}break;
    case 2:e.v=Math.min(.46,e.v+.016);e.x-=e.v;if(Z.n==4)for(const h of G.th)if(!h.cut&&h.t>=h.w&&segD(e.x-1,e.y,h.x0,h.y0,h.x1,h.y1)<.7)cutTh(h);/* 달려들며 걸린 실을 끊는다 */if(G.t%2)part({t:2,L:0,x:e.x+1.4,y:e.y,z:-.2,n:26,s0:.25,s1:.8,c:[.11,.10,.09],a:.6});if(solid(e.x-1,e.y)&&e.x<G.cx+F.hw-1){e.gone=1;boom(e.x-.6,e.y,1.3)}}};
DRAW.p=(e,put,f,dim)=>{const s=e.st;if(!dim&&s==1){const x0=G.cx-F.hw-2,k=Math.min(1,e.c/10)*(.7+.3*Math.sin(e.c*.35));GFX.sp(1,10,(x0+e.x)/2,e.y,-.4,(e.x-x0)/2,.95,1,.23,.10,.62*k,0,24)}put(M.oldc,mm(T(e.x,e.y+(s==1?Math.sin(e.c*1.3)*.03:0),e.z),mm(RZ(s==2?0:Math.sin(e.t*.05)*.05),mm(RY(s<0?-.25:-.16),S(s<0?1:-1,1,1)))),f);if(dim||s<0)return;const k=s==1?1.5:.8;GFX.sp(1,0,e.x-.9,e.y+.02,e.z+.5,.6*k,.45*k,RED[0]*k*.8,RED[1]*k*.8,RED[2]*k*.8);if(s==2)GFX.sp(1,3,e.x+2.1,e.y,0,1.4,.16,2.4,.9,.3)};
const old=(y,d=0,o={})=>G.q.push({t:G.t+d,f:()=>foe('p',G.cx+F.hw+2.4,y,{st:0,hx:F.hw*.62,...o})});
const SLP=[[86.6,3.6],[92.8,3.6],[105.2,-3.4]]; // 격납고에서 자고 있는 자리

/* ---- 중계기 : 둥근 눈. 떠서 느린 탄을 부채꼴로 쏜다. fx가 있으면 그 자리를 지킨다 ---- */
STEP.e=e=>{if(e.pk>.1)return;if(!e.fx){const X=G.cx+F.hw*.60;if(e.t<430)e.x+=clamp((X-e.x)*.03,-.09,.03)+(e.x<X+3?G.v:0);else e.x-=.07}e.y=lerp(e.y,e.y0+Math.sin(e.t*.022)*(e.amp??1.1),.06);const c=e.t%150;e.op=c>70&&c<118?Math.min(1,(e.op||0)+.06):Math.max(0,(e.op||0)-.05);if(c==108&&e.x<G.cx+F.hw-.5&&e.x>G.cx+G.p.x+3.5&&!G.p.dead){const a=aimP(e.x-.9,e.y),n=e.n||3;for(let i=0;i<n;i++)fire(e.x-.9,e.y,a+(i-(n-1)/2)*.30,.098);flashAt(e.x-.9,e.y,.7);SND.sfx('ring')}};
DRAW.e=(e,put,f,dim)=>{const o=e.op||0,m=mm(T(e.x,e.y,0),mm(RZ(Math.sin(e.t*.03)*.06),RY(.34)));put(M.relay,m,f);for(const s of[1,-1])put(M.relid,mm(m,mm(S(1,s,1),RZ(-o*.95))),f);if(dim)return;GFX.sp(1,0,e.x-.85,e.y,.5,.55+o*.9,.45+o*.9,RED[0]*(.5+o),RED[1]*(.5+o),RED[2]*(.5+o))};
const rely=(y,o={})=>foe('e',G.cx+F.hw+2,y,{y0:y,...o});

/* ---- 서랍장 사이의 드론은 틈을 따라 난다 ---- */
const near5=x=>{let k=-1;S5.SHF.forEach((s,i)=>{if(k<0&&s[0]<x+2.4&&s[0]>x-8)k=i});return k},thread5=(e,v)=>{const i=near5(e.x);if(i<0)return 0;const s=S5.SHF[i];e.x-=v*free(e);e.y+=clamp((S5.shY(i,G.t+Math.max(0,e.x-s[0])/v*.5)+Math.sin(e.ph||0)*1.0-e.y)*.08,-.10,.10);e.y0=e.y;return 1};
MOVE.arc=e=>{if(!thread5(e,.10))MOVE.sine(e)};{const g0=STEP.g;STEP.g=e=>{if(Z.n==5&&thread5(e,.06))return;g0(e)}}
const RLY=[[126.4,.2,1],[145.2,-.6,1.6],[155.6,.6,1]]; // 서랍장 사이의 중계기

/* ---- 모형 ---- */
Object.assign(M,{oldc:new Mesh(14,b=>{b.p('#6b5a3a',.85,.15,0,2).prism([[-1.62,.30],[-1.34,.80],[-.55,.92],[.55,.80],[1.95,.44],[2.12,.33],[1.2,.31],[-.35,.27]],.6,.07).prism([[-1.45,-.28],[-1.16,-.70],[-.45,-.80],[.45,-.70],[1.36,-.30],[.6,-.27],[-.45,-.24]],.6,.07);b.p('#3d3a34',.8,.3,0,2).in(-.9,.02,0,0,0,0,1,b=>b.box(1.2,.8,.8,.08));b.in(.1,.02,0,0,0,0,1,b=>b.lathe([[-.5,0],[-.5,.18],[.5,.18],[.5,0]],10));b.p('#59392a',.9,.3,0,2);b.in(-.2,.78,.1,0,0,-.08,1,b=>b.bx(1.0,.12,.5));b.p(RED,.3,0,4,5).in(.9,.03,.12,0,0,0,1,b=>b.bx(.34,.12,.3))},{st:5}),
  relay:new Mesh(6,b=>{b.p('#3f4646',.45,.6,0,1).ball(.92,16,11);b.p('#54605e',.5,.5,0,2).lathe([[-.10,.94],[-.10,1.12],[.16,1.12],[.16,.94]],20);b.p(C.dk,.5,.6);for(const s of[-1,1]){b.in(.1,s*1.25,0,0,0,0,1,b=>b.box(.5,.4,.34,.06));b.in(.15,s*1.7,0,0,0,s*-.2,1,b=>b.bx(.07,.8,.07))}b.p(RED,.3,0,4.6,5).in(-.62,0,0,0,0,0,1,b=>b.ball(.44,10,8));b.p(C.steel,.4,.8,0,2).in(.9,0,0,0,0,0,1,b=>b.lathe([[-.1,.34],[.5,.20],[.5,0]],10))},{st:5}),
  relid:new Mesh(12,b=>{b.p('#5b6462',.45,.55,0,1);const n=6,r=1.0;for(let i=0;i<n;i++){const a0=i/n*1.45,a1=(i+1)/n*1.45,P=(a,z)=>[-Math.cos(a)*r*Math.sqrt(1-z*z),Math.sin(a)*r*Math.sqrt(1-z*z),z*r];b.quad(P(a0,-.62),P(a0,.62),P(a1,.62),P(a1,-.62),[-Math.cos((a0+a1)/2),Math.sin((a0+a1)/2),0])}},{st:5})});

/* ---- 물결표 ---- */
const EV5=[[3,()=>wave(5,-1,'sine',{sh:0})],[8,()=>wave(4,5.4,'sine',{amp:1})],[12,()=>{gold(-1);wave(3,5,'dive',{gap:30})}],[15,()=>wave(4,-3,'dive',{gap:28})],[18,()=>rely(-1.6)],[22,()=>wave(3,-2,'dive',{gap:22})],[24,()=>wave(5,1,'sine',{amp:1.6,odd:1})],[28,()=>gold(1)],[32,()=>wave(4,.4,'dive',{gap:26})],[36,()=>{say('총사령부','109,580일째 응답이 없습니다',170);rely(.4)}],[38,()=>core(1)],[39,()=>wave(4,-1,'dive',{gap:26})],[42,()=>wave(5,-1.6,'sine',{amp:1.4})],[47,()=>gold(0)],
  [51,()=>wave(5,3,'sine',{amp:.8,sh:40})],[55,()=>{old(2);toast('붉은 띠가 뜨면 옛 전령기가 달려듭니다. 비키세요',200)}],[60,()=>{wave(5,-3.4,'sine',{amp:1});old(3.4,90)}],[65,()=>{old(-2);old(3,64)}],[70,()=>gold(3.4)],[73,()=>wave(5,4,'dive',{gap:22})],[79,()=>{old(3);old(-3,56)}],[82,()=>rely(-3.4)],[85,()=>wave(5,-1,'sine',{amp:1.8})],[90,()=>gold(-1)],[93,()=>{old(0,0,{dy:2});wave(4,-3,'dive',{gap:26})}],
  [98,()=>say('명령 보존실','서랍장이 오르내립니다. 틈으로 지나가세요',190)],[102,()=>wave(4,0,'arc',{sh:0})],[110,()=>wave(3,0,'arc',{sh:90})],[118,()=>gold(0)],[122,()=>wave(4,0,'arc',{sh:70})],[131,()=>wave(4,0,'arc',{sh:80,odd:1})],[139,()=>gold(0)],[143,()=>wave(3,0,'arc',{sh:70})],[151,()=>wave(4,0,'arc',{sh:60})],
  [157,()=>rely(0)],[163,()=>wave(4,2,'sine',{amp:1.6})],[168,()=>say('근무석','아무도 앉아 있지 않습니다',150)],[172,()=>gold(0)],[178,()=>{flip();toast('의자가 붉은 띠를 따라 쏟아집니다',190)}],[182,()=>{wave(4,0,'sine',{amp:1.6});old(2,60)}],[187,()=>{gold(-1);old(1,20)}],[192,flip],[203,()=>{wave(5,-2,'sine',{amp:1.2});old(2,50)}],[206,flip],[212,()=>old(-1)],[215,()=>rely(1.2)],[220,flip],[225,()=>gold(1)],[227,()=>old(-2)],
  [234,()=>wave(5,-1,'dive',{gap:24})],[240,()=>{say('사령실','같은 명령을 되풀이하는 소리가 들립니다',170);old(-1)}],[246,()=>wave(5,0,'sine',{amp:1.8})],[249,()=>wave(4,3,'dive',{gap:26})],[250,()=>gold(-1)],[254,()=>{rely(0,{n:5});old(-3,90)}],[262,()=>wave(5,5,'sine',{amp:1.2,odd:1})],[267,()=>{old(2);old(-2,34);old(0,84)}],[273,()=>gold(3)],[276,()=>wave(6,1,'dive',{gap:18})],[280,()=>old(0,0,{dy:-2})],[283,()=>{rely(2.4,{n:5});wave(4,-3,'sine',{amp:1})}],[290,()=>gold(0)],[288,()=>wave(5,1,'sine',{amp:2.2})],[293,()=>{old(3);old(0,40);old(-3,80)}]];
const SENT5=[[14.6,0],[22.6,0],[34,0],[43,0],[52.4,0],[66,0],[72,0],[75.4,1],[83.4,0],[91.6,1],[99,0,-3.6],[107,1],[111,1],[117,0],[126.4,1],[135.6,0],[145,1],[155.4,0],[173,0],[181,1],[208.2,0],[227.2,0,-1.6],[243.4,1],[238,0],[252,0],[258.4,1],[266,1,3.0],[271.4,0],[277,0],[283.6,0,-3.0],[291,1]];
Object.assign(S5,{EV:EV5,SENT:SENT5,CPS:[0,26,55,82,108,143,174,200,232,264,308],CPN:['부서진 함대','기울어진 갑판','격납고','잠든 전령기','명령 보존실','오르내리는 서랍','근무석','빈 의자','마지막 교대','사령실','사령 장치'],song:['hall','order'],pace:cx=>cx>104&&cx<170?.043:cx>176&&cx<232?.045:.05,
  start(cp){Object.assign(G,{gv:{d:-1,w:0,p:0},gf:0,gd:0,pl:[],ch5:CHX.map(x=>cp&&x<G.cx-F.hw?1:0),wk:SLP.map(s=>cp&&s[0]<G.cx+F.hw*.45?1:0),rl5:RLY.map(r=>cp&&r[0]<G.cx+2?1:0)});S5.pre()},
  pre(){G.sl=S5.SLABS;S5.SHF.forEach((s,i)=>{if(Math.abs(s[0]-G.cx)>F.hw+6)return;if(G.sl==S5.SLABS)G.sl=S5.SLABS.slice();const y=S5.shY(i,G.t),w=S5.SW;G.sl.push([s[0]-w,s[0]+w,y+s[1],18],[s[0]-w,s[0]+w,-18,y-s[1]])});chairs();
    SLP.forEach(([x,y],i)=>{if(!G.wk[i]&&x<G.cx+F.hw+3){G.wk[i]=1;foe('p',x,y,{st:-1,z:-3.7,w0:40})}});RLY.forEach(([x,y,amp],i)=>{if(!G.rl5[i]&&x<G.cx+F.hw+2){G.rl5[i]=1;foe('e',x,y,{y0:y,fx:1,amp,t:i*40})}})},
  step(){gvStep();plStep()}});

/* ---- 내리꽂히는 서랍장(보스전) : 붉은 띠가 닿는 끝까지를 보여 준다 ---- */
const PLW=64,PLT=112,PLH=1.12,pill=(dx,up,tip,d=0)=>G.q.push({t:G.t+d,f:()=>G.pl.push({x:G.cx+dx,up,tip,t:0})}),plK=l=>l.t<PLW?0:l.t<PLW+9?(l.t-PLW)/9:l.t<PLW+32?1:1-sst(PLW+32,PLT,l.t),plY=l=>lerp(l.up?-9:12.4,l.tip,plK(l));
function plStep(){const p=G.p,X=G.cx+p.x;for(const l of G.pl){l.t++;if(l.t==1)SND.sfx('zone');if(l.t==PLW)SND.sfx('stab');if(l.t==PLW+9){SND.sfx('drawer');shake(7);sparks(l.x,l.tip,8,[2,1.7,1.2],.2)}if(l.t>PLW&&l.t<PLT-14)smash((e,B)=>Math.abs(e.x-l.x)<PLH+B[0]&&(l.up?e.y-B[1]<plY(l):e.y+B[1]>plY(l)),'dgep');if(l.t>PLW+2&&l.t<PLT-14&&!p.dead){const y=plY(l);if(Math.abs(X-l.x)<PLH+.42&&(l.up?p.y<y+.36:p.y>y-.36))hurt()}if(l.t>PLT)l.gone=1}G.pl=G.pl.filter(l=>!l.gone)}
{const d0=S5.draw;S5.draw=cx=>{d0(cx);if(!G||!G.gv)return;const g=G.gv;
    if(g.w){const k=Math.min(1,g.w/10)*(.7+.3*Math.sin(g.w*.35));for(const e of G.es)if(e.k=='q'&&!(e.pk>.1)&&!e.up&&Math.abs(e.x-G.cx)<F.hw+1){const lo=floorY(e.x),hi=ceilY(e.x);GFX.sp(1,10,e.x,(lo+hi)/2,-.4,.92,(hi-lo)/2,1,.23,.10,.60*k,0,5)}}
    for(const l of G.pl){const k=Math.min(1,l.t/10)*(.7+.3*Math.sin(l.t*.35)),o=l.up?-8:11;if(l.t<PLW+6)GFX.sp(1,10,l.x,(o+l.tip)/2,-.4,PLH+.1,Math.abs(l.tip-o)/2,1,.23,.10,.62*k,0,5);if(l.t>=PLW)GFX.put(M.shelf,mm(T(l.x,plY(l),0),S(PLH/S5.SW,l.up?-1:1,1)))}}}
