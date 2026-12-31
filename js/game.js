'use strict';
/* 종전 이후 본체 : 화면, 전령기, 탄, 효과, 한 걸음의 순서, 계기와 창, 입력 */
const $=id=>document.getElementById(id),cv=$('c'),ui=$('ui'),box=$('w'),TOUCH=matchMedia('(hover:none) and (pointer:coarse)').matches;
const load=(k,d)=>{try{return localStorage.getItem('armi-'+k)??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem('armi-'+k,v)}catch{}};
let state='boot',G=null,time=0,qSet=load('q','auto'),q=qSet=='auto'?(TOUCH?1:2):+qSet,hi=+load('hi',0)||0,shk=0,parts=[],lights=[];
// F = 전장 : hw 좌우 반폭(높이 반폭은 10), rot 세로로 든 폰이라 화면을 눕혔나
const F={hw:20,W:0,H:0,rot:0,l:0,t:0};
function fit(){const iw=innerWidth,ih=innerHeight;F.rot=ih>iw&&TOUCH;let W=F.rot?ih:iw,H=F.rot?iw:ih;const W0=W,H0=H,a=clamp(W/H,1.5,2.35);if(W/H>a)W=H*a;else H=W/a;F.W=W;F.H=H;F.l=(W0-W)/2;F.t=(H0-H)/2;F.hw=10.05*W/H;const s=box.style;s.width=W+'px';s.height=H+'px';s.transform=F.rot?`translate(${iw-F.t}px,${F.l}px) rotate(90deg)`:`translate(${F.l}px,${F.t}px)`;s.setProperty('--u',H/100+'px');GFX.resize(W,H,devicePixelRatio||1,q)}
// 바닥과 천장의 높이표
let TB=[];const TN=.25,tabOf=(f,c)=>{const t=[];for(let x=Z.X0;x<=Z.X1;x+=TN)t.push([f(x)+.12,c(x)]);return t},mkTable=()=>{TB=tabOf(Z.floor,Z.ceil)};
const tab=(x,k)=>{const f=clamp((x-Z.X0)/TN,0,TB.length-1.001),i=f|0;return lerp(TB[i][k],TB[i+1][k],f-i)},floorY=x=>tab(x,0),ceilY=x=>tab(x,1);
const doorShut=()=>G.gate.o<.75,solid=(x,y)=>y<floorY(x)||y>ceilY(x)||G.sl.some(s=>x>s[0]&&x<s[1]&&y>s[2]&&y<s[3])||doorShut()&&Math.abs(x-GX)<.8&&x>BK0;

/* ---- 효과 ---- */
let GRX=0; // 승강로에서는 화면이 돌아가 있어, 아래가 화면의 왼쪽이다
const part=o=>{if(parts.length<620)parts.push({z:0,vx:0,vy:0,rot:0,vr:0,sd:rnd(0,40),g:0,a:1,i:0,...o})};
const shake=k=>shk=Math.max(shk,k),flashAt=(x,y,r)=>{part({t:0,L:1,x,y,z:.3,n:7,s0:r*2.2,s1:r,c:[2.2,.9,.4]});part({t:5,L:1,x,y,z:.2,n:10,s0:r*.7,s1:r*1.1,c:[1,1,1]})};
const sparks=(x,y,n,c=[3.2,1.6,.6],v=.22,a0=0,a1=TAU)=>{for(let i=0;i<n;i++){const a=rnd(a0,a1),k=rnd(.3,1)*v;part({t:3,L:1,x,y,z:.3,vx:Math.cos(a)*k,vy:Math.sin(a)*k,g:.003,n:rnd(12,30),s0:.28,s1:.05,sy:.04,c,al:1})}};
const dust=(x,y,r)=>{part({t:2,L:0,x,y,z:rnd(-1,.8),vx:rnd(-.02,.02),vy:rnd(.01,.03),n:rnd(35,60),s0:r*.7,s1:r*1.7,c:[.19,.165,.14],a:.55})};
const rockP=(x,y)=>part({m:rnd()<.3?M.rock2:M.rock,x,y,z:rnd(-3,1),vx:rnd(-.16,.03),vy:rnd(.02,.22),g:.007,n:90,s0:rnd(.1,.34),rot:rnd(0,6),vr:rnd(-.1,.1)});
function boom(x,y,r){if(Z.sea&&y<waterY(x)-.3)return boomWet(x,y,r);part({t:0,L:1,x,y,z:.3,n:16,s0:r*3.2,s1:r*1.8,c:[1.6,.62,.18]});for(let i=0;i<2;i++)part({t:2,L:0,x:x+rnd(-.3,.3)*r,y:y+.3*r,z:-.5,vx:rnd(-.012,.012),vy:.02,n:55+i*20,s0:r*.9,s1:r*2.1,c:[.12,.105,.095],a:.8});part({t:5,L:1,x,y,z:.1,n:30,s0:r*.75,s1:r*1.5,c:[1,1,1]});part({t:4,L:1,x,y,z:.1,n:18,s0:r*.6,s1:r*2.4,c:[.9,.38,.11],a:.7});sparks(x,y,Math.min(18,5+r*6|0),undefined,.16+r*.06);for(let i=0;i<r*2;i++)rockP(x,y);lights.push([x,y,1.2,7+r*4,5*r,2*r,.6*r,6,18]);shake(Math.min(9,r*3.2));SND.sfx('boom')}
function partStep(){for(const p of parts){p.i++;if(GRX&&p.t==2){p.x+=p.vy;p.y+=p.vx}else{p.x+=p.vx;p.y+=p.vy}if(GRX)p.vx-=p.g;else p.vy-=p.g;p.rot+=p.vr}parts=parts.filter(p=>p.i<p.n);for(const l of lights)l[8]--;lights=lights.filter(l=>l[8]>0)}
function partDraw(){for(const p of parts){const k=p.i/p.n,s=lerp(p.s0,p.s1??p.s0,p.t==5||p.t==4?1-(1-k)*(1-k):k);if(p.m){GFX.put(p.m,mm(T(p.x,p.y,p.z),mm(RZ(p.rot),mm(RX(p.rot*.8),S(s,s,s)))));continue}const f=(p.t==2?Math.min(1,k*6)*(1-k):p.t==5?1-k*.95:1-k*k)*p.a;GFX.sp(p.L,p.t,p.x,p.y,p.z,s,p.sy||s,p.c[0],p.c[1],p.c[2],f,p.al?Math.atan2(p.vy,p.vx):p.rot,p.t==5?p.sd+k*.25:p.sd)}for(const l of lights){const k=l[8]/18;GFX.light(l[0],l[1],l[2],l[3],l[4]*k,l[5]*k,l[6]*k,l[7])}}
const flakes=Array.from({length:230},()=>({x:rnd(-1,1),y:rnd(-1,1),z:rnd(-30,13),r:rnd(.02,.052),v:rnd(.6,1.4),a:rnd(.3,.8),o:rnd(0,6)}));
function ashDraw(cx){if(Z.rain)return Z.rain(cx);const hush=G&&G.boss&&G.boss.calm||0,A=1-(G&&G.off||0);for(const f of flakes){const k=(40-f.z)/40,W=F.hw*k*1.1,x=cx*(1)+(((f.x*W-cx*1-time*.012*f.v)%(2*W))+3*W)%(2*W)-W,y=10.5*k-(((time*.016*f.v*(1-hush*.4)+f.y*11*k)%(21*k))+21*k)%(21*k),bk=Z.inside(x,f.z);if(!bk)GFX.sp(0,7,x+Math.sin(time*.02+f.o)*.25,y,f.z,f.r*1.5,f.r,.50,.49,.46,f.a*A,Math.sin(time*.03+f.o),f.o)}}

/* ---- 새 판 ---- */
// 이동 속도 네 단계 : 한 걸음에 갈 수 있는 거리. 손가락은 가리킨 자리까지 이 빠르기로 따라간다. 격추되면 1단계로 돌아간다
const SPT=[0,.13,.19,.28,.42],SPK=[0,.125,.165,.21,.26];
const SZ=.8;  // 전령기의 크기. 총구, 분사, 맞는 범위가 모두 따라간다
const newG=(cx,cp=0,keep)=>({cx,sl:Z.SLABS,t:0,score:keep?.score||0,ships:keep?keep.ships:2,lv:keep?.lv||1,sv:keep?.sv||1,kills:keep?.kills||0,lost:keep?.lost||0,sec:keep?.sec||0,cp,rc:[],p:{x:-F.hw*.52,y:.6,vx:0,vy:0,mx:0,my:0,inv:110,dead:0,cd:0,sn:0,tl:0},g:gravNew(),gl:keep?.gl||1,sk:[],ps:null,es:[],eb:[],sb:[],zn:[],it:[],q:[],ev:0,sn:0,sup:0,auto:null,gate:gateNew(!Z.gate||cx>GX-12),boss:null,v:0});
function newGame(cp=0,keep){const cx=Z.CPS[cp];END.off();G=newG(cx,cp,keep);G.rc=recPut(cx);
  while(G.ev<Z.EV.length&&Z.EV[G.ev][0]<cx)G.ev++;G.sent=Z.SENT.map(s=>s[0]<cx+F.hw-5?1:0);if(cp==0)G.sent.fill(0);parts=[];lights=[];state='play';ui.hidden=true;box.className='on play';GFX.fade=1;G.fd=1;hudAll();SND.play(Z.song[cp==Z.CPS.length-1?1:0]);SND.muf(Z.muf&&cx>Z.muf[0]-10&&cx<Z.muf[1]-8);const bx=$('boss');bx.firstElementChild.textContent=Z.B.name;$('bop').textContent=Z.B.open;if(Z.start)Z.start(cp);keepRun()}
const addScore=n=>{G.score+=n};recLoad();
/* ---- 진행 저장 : 부활 지점을 지날 때, 다시 나올 때, 구역을 넘어갈 때 적는다. 새로 출격해도 1구역의 둘째 부활 지점까지는 앞서 적은 것이 남는다 ---- */
const RUNK={ships:[0,9],lv:[1,4],sv:[1,4],gl:[1,4],score:[0,1e9],kills:[0,1e7],lost:[0,1e6],sec:[0,1e9]};
const keepRun=(o=G,n=Z.n,cp=G.cp)=>{if(n==1&&!cp)return;const r={lp:LP,n,cp};for(const k in RUNK)r[k]=o[k];save('run',JSON.stringify(r))};
// 읽을 때는 값마다 범위를 확인한다. 깨졌으면 없는 것으로 본다
const loadRun=()=>{try{const r=JSON.parse(load('run','')),Q=STG[+r.n],I=(v,a,b)=>clamp(Math.round(+v)||0,a,b);if(!Q)return null;const o={lp:r.lp==2?2:1,n:+r.n,cp:I(r.cp,0,Q.CPS.length-1)};for(const k in RUNK)o[k]=I(r[k],...RUNK[k]);return o}catch{return null}};
// 기체를 모두 잃고 이어할 때의 힘
const contKit=()=>{const k=Z.CPS[G.cp]/Z.CE;return{ships:2,lv:Math.min(3,Z.n+LP-1+(k>.3)+(k>.6)),sv:LP,gl:G.gl,score:0,kills:G.kills,lost:G.lost,sec:G.sec}};
// h를 주면 중력탄에 삼켜진 것이다. 그때는 터지지 않고 빨려 들어간다
function hurt(h){const p=G.p;if(p.inv||p.dead||G.win)return;p.dead=1;G.lost++;G.sv=1;if(h){const x=p.x-h.x,y=p.y-h.y;G.ps={h,px:0,py:0,x,y,d:Math.hypot(x,y),a:Math.atan2(y,x),t:0,n:34,dir:1};h.fl=8;SND.sfx('suckbig');SND.sfx('lost');toast('내 중력탄에 빨려 들어갔습니다',110)}else{boom(G.cx+p.x,p.y,1.9);SND.sfx('down');GFX.flash=.25}shake(12);G.ships--;hudAll()}
function deadStep(){const p=G.p;p.dead++;if(p.dead<75)return;if(G.ships<0){if(p.dead==75)over(0);return}const lv=Math.max(1,G.lv-1);if(G.boss){G.lv=lv;Object.assign(p,{dead:0,x:-F.hw*.62,y:1,inv:200,mx:0,my:0});G.sup=0;G.eb=[];G.g=gravNew();hudAll();keepRun();return}if(p.dead<92){GFX.fade=(p.dead-75)/16;return}const k={score:G.score,ships:G.ships,lv,gl:G.gl,kills:G.kills,lost:G.lost,sec:G.sec};newGame(G.cp,k)}

/* ---- 전령기 ---- */
// 화력 네 단계 : 한 줄, 두 줄, 비스듬한 두 줄 더, 그리고 한 번 걸러 나가는 꿰뚫는 탄(hv). hv는 적과 앞판을 뚫고 지나간다
const LVM=4,shoot=(x,y,a,lv,k)=>{const add=(dy,da,d,o)=>G.sb.push({x:x+Math.cos(a)*1.5*SZ-Math.sin(a)*dy*SZ,y:y+.08+Math.sin(a)*1.5*SZ+Math.cos(a)*dy*SZ,vx:Math.cos(a+da)*.62,vy:Math.sin(a+da)*.62,a:a+da,d:d*k,r:.22,t:0,...o});if(lv==1)add(0,0,1);else{add(.24,0,.8);add(-.24,0,.8)}if(lv>2){add(.35,.13,.55);add(-.35,-.13,.55)}if(lv>3&&++G.p.sn%2){add(0,0,1.4,{hv:1,r:.34,hit:[]});SND.sfx('heavy')}};
// 연출 중에는 전령기가 스스로 난다. 쏘거나 맞지 않는다. nose는 기수가 들리는 만큼
function autoStep(){const p=G.p,[x,y,nose]=G.auto;p.mx=p.my=0;p.inv=Math.max(p.inv,2);const vx=clamp((x-p.x)*.045,-.28,.28),vy=clamp((y-p.y)*.045,-.2,.2);p.x+=vx;p.y+=vy;p.vx=lerp(p.vx,vx,.25);p.vy=lerp(p.vy,vy,.25);p.tl=lerp(p.tl,nose,.09)}
/* 떠 있는 기체의 추진 : HV의 x, y는 지금 미는 쪽과 세기(보통 빠르기면 1), ux, uy는 위쪽(승강로에서는 화면의 오른쪽, 중력이 뒤집히면 아래), n은 오르내릴 때 기수가 따라 드는 정도 */
const THR={x:0,y:0,ux:0,uy:1,n:.18},HOV={x:0,y:0,ux:0,uy:1,n:.5};
const upNow=()=>G.gv?[0,G.gv.d<0?1:-1]:G.el?[-Math.sin(G.el.r),Math.cos(G.el.r)]:[0,1];
function hvStep(){const p=G.p,h=THR,[ux,uy]=upNow(),x=(p.vx+G.v*.35)/.15,y=p.vy/.15,l=Math.hypot(x,y),k=l>1?(1+(l-1)*.35)/l:1;h.x=lerp(h.x,p.dead?0:x*k,.3);h.y=lerp(h.y,p.dead?0:y*k,.3);h.ux=lerp(h.ux,ux,.12);h.uy=lerp(h.uy,uy,.12);h.n=lerp(h.n,G.auto?.5:.18,.08);
  // 바닥 가까이 떠 있으면 먼지가 인다
  if(!p.dead&&h.uy>.8&&time%7==0&&(Z.n==1||Z.n==5||Z.n==2)){const X=G.cx+p.x-h.x*.7,f=floorY(X),q=1-(p.y-f)/3.4;if(q>0&&q<.95&&!(Z.n==2&&lavaY(X)>f)){const s=rnd(-1,1)<0?-1:1;part({t:2,L:0,x:X+s*rnd(.3,1.1),y:f+.15,z:rnd(.2,1),vx:s*rnd(.03,.07),vy:rnd(.004,.014),n:rnd(24,40),s0:.3,s1:.6+.7*q,c:[.19,.165,.14],a:.42*q+.1})}}}
// 손가락이 가리킨 자리까지 남은 거리가 mx, my다. 화면 밖까지 쌓이지는 않는다
function shipStep(){if(G.auto)return autoStep();const p=G.p,wk=G.wet?.78:1,w=SPK[G.sv]*wk;let dx=0,dy=0;if(keys.L||keys.R||keys.U||keys.D){let x=(keys.R||0)-(keys.L||0),y=(keys.U||0)-(keys.D||0);if(x&&y){x*=.72;y*=.72}dx=x*w;dy=y*w;p.mx=p.my=0}p.mx=clamp(p.x+p.mx,-F.hw+1.8,F.hw-3)-p.x;p.my=clamp(p.y+p.my,-9,8.6)-p.y;const k=Math.min(1,SPT[G.sv]*wk/(Math.hypot(p.mx,p.my)||1)),ux=p.mx*k,uy=p.my*k;p.mx-=ux;p.my-=uy;p.x+=dx+ux;p.y+=dy+uy;p.vy=lerp(p.vy,dy+uy,.25);p.vx=lerp(p.vx,dx+ux,.25);
  p.x=clamp(p.x,-F.hw+1.8,F.hw-3);p.y=clamp(p.y,-9,8.6);
  // 벽과 바닥은 딱딱하다. 부딪혀도 부서지지 않지만, 화면 왼쪽 끝과 벽 사이에 끼면 부서진다
  const R=.52;let X=G.cx+p.x;const f0=Math.max(floorY(X-.8),floorY(X),floorY(X+1)),c0=Math.min(ceilY(X-.8),ceilY(X),ceilY(X+1));let hit=0;if(p.y<f0+R){p.y=f0+R;hit=-1}if(p.y>c0-R){p.y=c0-R;hit=1}
  for(const s of G.sl){const nx=clamp(X,s[0],s[1]),ny=clamp(p.y,s[2],s[3]),ex=X-nx,ey=p.y-ny,d=Math.hypot(ex/1.6,ey);if(d<R){if(X<s[0]||X>s[1]&&p.y>s[2]&&p.y<s[3])X=p.x=0,p.x=(ex<0?s[0]-R*1.6:s[1]+R*1.6)-G.cx;else p.y=ey>=0&&p.y>(s[2]+s[3])/2?s[3]+R:s[2]-R;X=G.cx+p.x;hit=2}}
  if(doorShut()&&X>GX-2.1&&X<GX+2&&G.cx<GX+4){p.x=GX-2.1-G.cx}
  if(p.x<-F.hw+.6){hurt();return}if(hit&&time%5==0&&Math.abs(p.vy)+G.v>.03)sparks(G.cx+p.x,p.y+(hit==1?R:-R),2,[2,1.2,.5],.1);
  if(p.inv>0&&p.inv<1e8)p.inv--;p.tl=lerp(p.tl,clamp(p.vy*4,-.5,.5),.15);
  // 쏘기
  if(p.cd)p.cd--;if((keys.F||drag)&&!p.cd){p.cd=8;shoot(G.cx+p.x,p.y,0,G.lv,1);SND.sfx('shot')}}

/* ---- 탄 ---- */
function shotsStep(){for(const s of G.sb){s.t++;s.x+=s.vx;s.y+=s.vy;if(s.x>G.cx+F.hw+3||Math.abs(s.y)>12||s.t>110){s.gone=1;continue}
    for(const e of G.es){if(e.gone||e.x>G.cx+F.hw+.6)continue;const X=e.k=='s'?e.hx??e.x:e.x,Y=e.k=='s'?e.hy??e.y:e.y;let h=Math.abs(s.x-X)<e.r+s.r+.3&&Math.abs(s.y-Y)<e.r*.85+s.r;if(!h&&e.k=='s')h=Math.abs(s.x-e.x)<1.1+s.r&&Math.abs(s.y-(e.y+(e.up?-.6:.6)))<.6+s.r;if(!h&&e.k=='b')h=Math.abs(s.x-e.x)<2.4+s.r&&Math.abs(s.y-e.y)<1.2+s.r;if(!h||s.hit&&s.hit.includes(e))continue;const pl=e.k=='a'&&!s.hv&&s.x<e.x+.4;/* 앞판은 보통 탄을 거의 튕겨 낸다 */e.hp-=pl?s.d*PLK:s.d;e.fl=3;if(e.hp<=0)kill(e);else if(pl){e.fl=1;sparks(s.x,s.y,2,[2.4,1.9,1.2],.12,1.6,4.7);SND.sfx('tink')}else{sparks(s.x,s.y,2,[1.6,3,2.4],.12);SND.sfx('hit')}if(s.hv)s.hit.push(e);else{s.gone=1;break}}if(s.gone)continue;
    if(!G.gate.open)for(const l of G.gate.l)if(!l.off&&Math.hypot(s.x-l.x,s.y-l.y)<.85+s.r&&!(s.hit&&s.hit.includes(l))){if(G.gate.t>20)lockHit(l,s.d);else{sparks(s.x,s.y,2,[2.4,1.6,.8],.1,1.6,4.7);SND.sfx('tink')}s.gone=1}
    if(s.gone)continue;if(G.boss){const k=Z.B.hit(s);if(k<0){s.gone=1;continue}if(k){bossDmg(s.d*k*(k==1?1.4:1),s.x,s.y);if(k==1){sparks(s.x,s.y,s.hv?7:3,[3,2.2,1.1],.2,1.6,4.7);SND.sfx('core')}else{sparks(s.x,s.y,s.hv?5:2,[2.4,1.6,.8],.16,1.6,4.7);SND.sfx('tink')}s.gone=1;continue}}
    if(solid(s.x+.3,s.y)){s.gone=1;sparks(s.x,s.y,s.hv?5:2,[1.6,2.4,2],.12,1.6,4.7)}}
  G.sb=G.sb.filter(s=>!s.gone);const p=G.p,X=G.cx+p.x;
  for(const b of G.eb){if(b.gone)continue;b.t++;if(b.g&&!b.cap)b.vy-=b.g;b.x+=b.vx+G.v;b.y+=b.vy;if(Z.sea&&!b.cap&&wetBullet(b))continue;if(Math.abs(b.x-G.cx)>F.hw+1.5||Math.abs(b.y)>11){b.gone=1;continue}if(b.g&&!b.cap&&b.t>14&&b.vy<0&&solid(b.x,b.y)){b.gone=1;mortEnd(b);continue}if(b.t>14&&(!G.boss||Z.n>1)&&solid(b.x,b.y)){b.gone=1;sparks(b.x,b.y,2,[2,.3,.8],.08);continue}
    if(!p.dead&&!b.cap&&!b.wet){const d=Math.hypot((b.x-X-.12)*.8,b.y-p.y);if(d<.42){b.gone=1;hurt()}else if(d<1.1&&!b.gz){b.gz=1;addScore(10)}}}
  G.eb=G.eb.filter(b=>!b.gone)}
function zoneStep(){for(const z of G.zn){z.t++;const X=G.cx+z.x;if(z.t==1)SND.sfx('zone');if(z.t==62)SND.sfx('fall');if(z.t==76){const y=Math.max(-7.2,floorY(X));boom(X,y+.6,2.1);boom(X,y+3.6,1.5);for(let i=0;i<4;i++)dust(X+rnd(-1,1),y+rnd(0,2),1.6);SND.sfx('big');shake(9);z.hot=1}if(z.t>=70&&z.t<88&&!G.p.dead&&Math.abs(G.p.x+.1-z.x)<1.68)hurt();if(z.t>90)z.gone=1}G.zn=G.zn.filter(z=>!z.gone)}
// 금색 드론을 부수면 나오는 아이템 : 화력(흰 통)과 속도(겹화살) 가운데 뒤처진 쪽. 중력핵(c)은 그것을 매단 드론에서만 나온다(grav.js)
const itemKind=()=>{const n=k=>G.it.filter(i=>!i.gone&&i.k==k).length,s=G.sv+n('s'),l=G.lv+n('p');return s<4&&(l>=LVM||s<=l)?'s':'p'},dropItem=(x,y,o)=>G.it.push({x,y,t:0,k:itemKind(),...o});
// 보스전에는 금색 드론이 없다. 격추되어 느려졌으면 속도 상자가 위에서 내려온다
function supply(){if(!G.boss&&!G.auto&&!G.p.dead&&G.sv<2&&G.cx<Z.CE-12&&!G.it.some(i=>i.k=='s')&&!G.es.some(e=>e.k=='g')){if(++G.sup>=480){G.sup=-240;const x=G.cx+F.hw+2,f=Math.max(-8,floorY(x)),c=Math.min(8,ceilY(x));gold(clamp((f+c)/2,f+2,c-2))}return}if(!G.boss||G.boss.ai=='in'||G.boss.ai=='dead'||G.p.dead||G.sv>2||G.it.some(i=>i.k=='s')){G.sup=0;return}if(++G.sup==(G.sv>1?1100:240))dropItem(G.cx-F.hw*.25,10,{k:'s',fall:1})}
function itemStep(){const p=G.p,X=G.cx+p.x;supply();for(const i of G.it){i.t++;if(i.fall&&i.y>3.4)i.y-=.045;i.x+=G.v*.72-.012;if(i.vx){i.x+=i.vx;i.vx*=.93}i.y+=Math.sin(i.t*.05)*.012;i.y=clamp(i.y,Math.max(floorY(i.x),Z.n==2?lavaY(i.x):-99)+1,i.fall?99:ceilY(i.x)-1);const d=Math.hypot(i.x-X,i.y-p.y);if(d<3.4&&!p.dead){i.x+=(X-i.x)*.09;i.y+=(p.y-i.y)*.09}if(d<1.3&&!p.dead){i.gone=1;SND.sfx('item');part({t:4,L:1,x:X,y:p.y,n:22,s0:.5,s1:3,c:MINT});if(i.k=='n')recGet(i);else if(i.k=='c')coreGet();else if(i.k=='s'&&G.sv<4){G.sv++;SND.sfx('fast');toast('이동 속도 '+G.sv+'단계'+(G.sv==4?' (가장 빠름)':''),100)}else if(i.k!='s'&&G.lv<LVM){G.lv++;toast('화력 '+G.lv+'단계'+(G.lv==LVM?' (꿰뚫는 탄)':''),110)}else{addScore(3000);toast('+3,000',80)}hudAll()}if(i.x<G.cx-F.hw-1)i.gone=1}G.it=G.it.filter(i=>!i.gone)}

/* ---- 한 걸음 ---- */
function step(){time++;if(shk>0)shk=Math.max(0,shk*.88-.05);if(GFX.flash>0)GFX.flash=Math.max(0,GFX.flash-.02);partStep();if(state=='leave')return leaveStep();if(state=='end')return END.step();if(state!='play')return;const p=G.p;G.t++;G.sec++;if(G.fd){GFX.fade=Math.max(0,GFX.fade-.05);if(!GFX.fade)G.fd=0}
  if(!G.boss&&G.cx>=Z.CE&&!p.dead){G.cx=Z.CE;G.wait=(G.wait||0)+1;if(G.wait==1){G.cp=Z.CPS.length-1;keepRun()}if(G.wait==10){SND.sfx('siren');warn(Z.B.name,Z.B.sub)}if(G.wait==100){G.boss=Z.B.new();SND.play(Z.song[1])}}
  const stop=G.cx>=Z.CE||Z.hold&&Z.hold()||!G.gate.open&&G.cx>=GX-12||p.dead,want=stop?0:Z.pace?Z.pace(G.cx):.05;G.v=lerp(G.v,want,.06);if(stop&&G.v<.002)G.v=0;if(!G.gate.open)G.v=Math.min(G.v,Math.max(0,GX-12-G.cx));G.cx=Math.min(Z.CE,G.cx+G.v);
  for(let i=Z.CPS.length-2;i>G.cp;i--)if(G.cx>=Z.CPS[i]){G.cp=i;keepRun();break}
  if(Z.muf){const[a,b]=Z.muf;if(G.cx>a-12&&!G.mu&&G.cx<b-6){G.mu=1;SND.muf(1)}if(G.mu&&G.cx>b-8){G.mu=0;SND.muf(0)}}
  if(!p.dead)while(G.ev<Z.EV.length&&G.cx>=Z.EV[G.ev][0])Z.EV[G.ev++][1]();for(const w of G.q)if(G.t>=w.t){w.f();w.gone=1}G.q=G.q.filter(w=>!w.gone);
  Z.SENT.forEach(([x,up,y],i)=>{if(!G.sent[i]&&x<G.cx+F.hw+3&&(!Z.ok||Z.ok(x))){G.sent[i]=1;foe('s',x,y??(up?ceilY(x)+.05:Z.top(x)-.05),{up})}});
  if(Z.pre)Z.pre();if(p.dead)deadStep();else shipStep();if(state!='play'||!G)return;hvStep();if(Z.step)Z.step();gravStep();recStep();gateStep();
  for(const e of G.es){e.t++;if(e.fl)e.fl--;STEP[e.k](e);wallFoe(e);if(e.x<G.cx-F.hw-3.5||e.y<-13||e.t>2400)e.gone=1;if(!p.dead&&!e.gone){const X=e.k=='s'?e.hx:e.x,Y=e.k=='s'?e.hy:e.y;if(Math.hypot((G.cx+p.x-X)*.8,p.y-Y)<e.r*.8+.31){if(e.k!='b')e.hp-=6;if(e.hp<=0)kill(e);hurt()}}}G.es=G.es.filter(e=>!e.gone);
  shotsStep();zoneStep();itemStep();if(G.boss)Z.B.step();if(state=='play'&&G.boss&&G.boss.ai=='dead'&&G.boss.at==30)prep(STG[Z.n+1]?Z.n+1:4);if(G.score>hi)hi=G.score}

/* ---- 그리기 ---- */
// 불꽃 하나 : a 쪽으로 q만큼 세게 뿜는다
function jet(x,y,z,a,q,sc,k=1){const c=Math.cos(a),s=Math.sin(a),L=(.32+1.30*q)*sc*(1+.09*Math.sin(time*.9+x*3)),b=(.50+.62*q)*k,w=(.15+.05*q)*sc;GFX.sp(1,6,x+c*L*.5,y+s*L*.5,z,L*.5,w*1.7,MINT[0]*1.5*b,MINT[1]*1.5*b,MINT[2]*1.5*b,1,a);GFX.sp(1,3,x+c*L*.30,y+s*L*.30,z,L*.42,w*.62,3.0*b,3.6*b,3.3*b,1,a);GFX.sp(1,0,x+c*.04,y+s*.04,z,.40*sc,.40*sc,MINT[0]*1.4*b,MINT[1]*1.4*b,MINT[2]*1.4*b)}
// 어느 쪽으로 얼마나 미는지 : a 포드가 뿜는 쪽, q 포드의 세기, v 분사구의 세기(내려갈 때 위로 뿜는다)
const thrust=h=>{const up=h.x*h.ux+h.y*h.uy,sd=h.x*h.uy-h.y*h.ux,f=Math.max(.10,.50-.22*Math.min(1,Math.abs(sd))+up);return{a:Math.atan2(-(f*h.uy-sd*h.ux),-(f*h.ux+sd*h.uy)),q:Math.hypot(sd,f),v:Math.max(0,-up-.12),sd,up}};
// 물속의 추진 : 불꽃 대신 물줄기를 뿜는다. 뿌연 물살이 퍼지며 느려지고, 거품이 섞여 위로 떠오른다
function wjet(x,y,z,a,q,sc,k=1){const c=Math.cos(a),s=Math.sin(a),L=(.80+1.60*q)*sc,b=(.50+.50*Math.min(1.3,q))*k,sd=x>0?3:5;
  GFX.sp(1,6,x+c*L*.5,y+s*L*.5,z-.05,L*.5,(.30+.12*q)*sc,.10*b,.31*b,.33*b,1,a);
  for(let i=0;i<4;i++){const u=i/4+time*.034,n=Math.floor(u),f=u-n,e=1-(1-f)*(1-f),w=(h2(n+i*7,sd)-.5)*.3*f*sc,r=(.12+.30*f)*sc;GFX.sp(0,2,x+c*L*e-s*w,y+s*L*e+c*w+.22*f*f*sc,z,r*1.7,r*.8,.12*b,.34*b,.36*b,(1-f)*Math.min(1,f*8)*.55,a,n*3.7+i*5.1)}
  for(let i=0;i<14;i++){const u=i/14+time*(.026+.010*(i%3)),n=Math.floor(u),f=u-n,e=1-(1-f)*(1-f),h=h2(n+i*7,sd)-.5,w=h*(.10+.62*f)*sc,g=(.030+.075*h2(i,n+sd))*sc*(.6+.7*f),X=x+c*L*1.1*e-s*w,Y=y+s*L*1.1*e+c*w+(.25+.5*h2(n,i))*f*f*sc,o=(1-f*f)*k;GFX.sp(1,4,X,Y,z+.1,g*1.25,g*1.25,.50,.92,.95,o);GFX.sp(1,0,X-g*.3,Y+g*.3,z+.12,g*.9,g*.9,.8,1.2,1.2,o)}
  GFX.sp(1,3,x+c*L*.17,y+s*L*.17,z,L*.22,.11*sc,.45*b,.95*b,.92*b,.8,a);GFX.sp(1,0,x,y,z,.30*sc,.30*sc,MINT[0]*.6*b,MINT[1]*.6*b,MINT[2]*.6*b)}
// 물가의 추진 : 물속의 노즐은 물줄기를, 물 위의 노즐은 불꽃을 뿜는다. 불꽃은 수면에서 끊기고 물이 하얗게 인다
function seaJet(x,y,z,a,q,sc,k=1){const l=waterY(x);if(y<l)return wjet(x,y,z,a,q,sc,k);const s=Math.sin(a),L=(.32+1.30*q)*sc,d=s<-.2?(y-l)/-s:99;if(d>=L)return jet(x,y,z,a,q,sc,k);const q1=Math.max(-.12,(d/sc-.32)/1.30),X=x+Math.cos(a)*d,r=.55+.10*Math.sin(time*.7+x*4);jet(x,y,z,a,q1,sc,k);GFX.sp(1,4,X,l,z,r*sc,.10*sc,.5*k,.85*k,.85*k,.9);GFX.sp(0,2,X,l+.10*sc,z,.55*sc,.24*sc,.40,.55,.58,.55*k,0,time*.11)}
// 포드마다 뿜는 쪽과 세기 : [각도, 세기]. 화면이 돌아간 승강로(h.ux가 1)에서는 화면 왼쪽이 바닥이라, 뒤쪽 포드는 언제나 뒤로 세게 받치고 앞쪽 포드만 오르내리는 쪽의 반대로 돌아간다
const podJet=(h,t,front)=>{const k=sst(.45,.95,h.ux);let X=Math.cos(t.a)*t.q,Y=Math.sin(t.a)*t.q;if(k>0){const m=Math.min(1,Math.abs(h.y)),f=front?.48*(1-m)+.35*Math.max(0,h.x)*(1-m):Math.max(.62,1.02+.62*h.x),g=front?h.y*1.15:h.y*.20;X=lerp(X,-f,k);Y=lerp(Y,-g,k)}return[Math.atan2(Y,X),Math.hypot(X,Y)]};
// 몸통과 포드. rz는 몸통이 돌아간 만큼이라 포드가 뿜는 쪽은 언제나 화면 기준이다
const shipPut=(m,J,rz)=>{GFX.put(M.ship,m);for(const[x,y,z,s]of PODS)GFX.put(M.pod,mm(m,mm(T(x,y,z),mm(RZ(J[x>0?1:0][0]-rz),S(s,s,s)))))};
function drawShip(x,y,tl,sc=SZ,ry=-.16,h=HOV){const t=thrust(h),J=[podJet(h,t,0),podJet(h,t,1)],sea=h===THR&&Z.sea,jt=sea?seaJet:jet,lk=sst(.45,.95,h.ux),rz=.03+tl*h.n-t.sd*.085,m=mm(T(x,y,0),mm(RZ(rz),mm(RY(ry),mm(RX(.22-tl*.9),S(sc,sc,sc)))));shipPut(m,J,rz);
  for(const[px,py,pz,s]of PODS){const o=tp(m,[px,py,pz]),d=.40*s*sc,[a,q]=J[px>0?1:0];jt(o[0]+Math.cos(a)*d,o[1]+Math.sin(a)*d,pz>0?.75:-.6,a+(px>0?.05:-.05),q*(pz>0?1:.8),sc*s,pz>0?1:.55)}
  if(t.v>.02){const U=Math.atan2(h.uy,h.ux);for(const[px,py]of h.ux>.7?VENT.fw:h.uy>0?VENT.up:VENT.dn){const o=tp(m,[px,py,0]);jt(o[0],o[1],.4,U,t.v*.62,sc*.9)}}
  // 승강로에서 오르내릴 때 : 등과 배의 분사구가 옆으로 민다
  if(lk>0&&Math.abs(h.y)>.15){const dn=h.y>0,v=Math.min(1,Math.abs(h.y)-.1)*lk;for(const[px,py]of dn?VENT.dn:VENT.up){const o=tp(m,[px,py,0]);jet(o[0],o[1],.4,dn?-Math.PI/2:Math.PI/2,v*.62,sc*.9)}}
  // 흰 깃발 : 바람과 움직임에 끌리고, 가만히 있으면 늘어진다
  const n=8,a=mm(m,T(-1.44,1.42,0)),wx=Math.max(.16,.42+h.x*1.1+h.ux*.5),wy=-h.y*.9-h.uy*.42,a0=Math.atan2(wy,wx),st=Math.min(1,Math.hypot(wx,wy)/1.4);let px=0,py=0;for(let i=0;i<n;i++){const L=.2,w=i*.75-time*(.10+.13*st),an=Math.PI-a0-rz+Math.sin(w)*(.20+.14*st)*(.3+i/n);GFX.put(M.flag,mm(a,mm(T(px,py,Math.sin(w+1)*.05*i),mm(RZ(an-Math.PI),S(L*1.06,.30*(1-i/n*.5)*(i==n-1?.45:1),1)))));px+=Math.cos(an)*L;py+=Math.sin(an)*L}
  const cs=Math.cos(rz),sn=Math.sin(rz),lq=(.5+(J[0][1]+J[1][1])*.3)*(sea&&y<waterY(x)?.35:1);GFX.light(x-h.ux*1.1*sc,y-h.uy*1.1*sc,.9,5.5*sc,MINT[0]*lq,MINT[1]*lq,MINT[2]*lq,4);const fx=x+cs*1.9*sc,fy=y+sn*1.9*sc+.05;GFX.light(fx,fy,1.4,8,MINT[0],MINT[1],MINT[2],7);return m}
function draw(){GFX.clear();if(END.on&&END.draw())return;let cx,mood=0,disc=[-.205,.128],glow=[.20,1.0];
  if(G){cx=G.cx;const p=G.p,X=cx+p.x,b=G.boss,u=cx*150/Z.CE;disc=[-.205+u*.0013,.128-u*.0003];glow=[.20-u*.0006,1+.25*sst(100,150,u)];mood=b&&b.calm?b.calm*.85:0;
    if(!p.dead&&!(p.inv>0&&p.inv<1e8&&(time>>2)%3==0))drawShip(X,p.y+.05*Math.sin(time*.055)*(1-Math.min(1,Math.hypot(THR.x,THR.y))),p.tl,SZ,-.16,THR);if(p.inv>30&&p.inv<1e8&&!p.dead&&!G.auto)GFX.sp(1,4,X,p.y,.2,1.9,1.9,MINT[0]*.5,MINT[1]*.5,MINT[2]*.5,Math.min(1,p.inv/80));
    // 손가락이 가리킨 자리 : 아직 가는 중일 때만 옅게 보인다
    if(!p.dead&&state!='over'){const d=Math.hypot(p.mx,p.my),k=clamp((d-.8)/1.6)*.55;if(k>.02){const x=X+p.mx,y=p.y+p.my,a=Math.atan2(p.my,p.mx);GFX.sp(1,4,x,y,.3,.62,.62,MINT[0],MINT[1],MINT[2],k);GFX.sp(1,0,x,y,.3,.3,.3,MINT[0],MINT[1],MINT[2],k*1.4);for(let i=1;i<4;i++){const u=1.5+(d-2)*i/4;if(u<d-.7)GFX.sp(1,0,X+Math.cos(a)*u,p.y+Math.sin(a)*u,.3,.16,.16,MINT[0],MINT[1],MINT[2],k)}}}
    gravDraw();
    for(const s of G.sb){if(s.hv){GFX.sp(1,9,s.x-.9,s.y,.1,1.5,.36,MINT[0]*.9,MINT[1]*.9,MINT[2]*.9,1,s.a,.5);GFX.sp(1,8,s.x,s.y,.1,.95,.17,2.1,3.0,2.6,1,s.a);GFX.light(s.x,s.y,1.5,5,.5,1.2,.95,4);continue}GFX.sp(1,8,s.x,s.y,0,.6,.11,MINT[0]*2.1,MINT[1]*2.1,MINT[2]*2.1,1,s.a);GFX.sp(1,0,s.x,s.y,0,1,.45,MINT[0]*.6,MINT[1]*.6,MINT[2]*.6,1,s.a)}
    recDraw();for(const e of G.es)drawFoe(e);for(const b of G.eb){if(b.g){mortDraw(b);continue}const s=Math.min(1,b.t/6)*(1+.06*Math.sin(b.t*.4));if(b.cap){const v=Math.min(1.6,Math.hypot(b.vx,b.vy)*5),a=Math.atan2(b.vy,b.vx);GFX.sp(1,3,b.x,b.y,.1,.5+v*.5,.16,MINT[0]*.9,MINT[1]*.9,MINT[2]*.9,.9,a);GFX.sp(1,0,b.x,b.y,.1,.42,.42,MINT[0]*.7,MINT[1]*.7,MINT[2]*.7);continue}if(b.wet){const k=1-b.wet/26;GFX.sp(1,4,b.x,b.y,.1,.3+.3*k,.3+.3*k,.30*k,.55*k,.60*k);GFX.sp(1,0,b.x,b.y,.1,.5,.5,RED[0]*.35*k,RED[1]*.35*k,RED[2]*.35*k);continue}GFX.sp(2,0,b.x,b.y,.1,.95,.95,RED[0]*.55,RED[1]*.55,RED[2]*.55);GFX.sp(2,1,b.x,b.y,.1,.53*s,.53*s,RED[0]*1.7,RED[1]*1.7,RED[2]*1.7)}
    for(const z of G.zn){const X=cx+z.x,y=Math.max(-7.6,floorY(X)-.2);if(z.t<76){const k=Math.min(1,z.t/10)*(.7+.3*Math.sin(z.t*.35));GFX.sp(1,10,X,(y+10.6)/2,-.4,1.6,(10.6-y)/2,1,.23,.10,.62*k,0,5);if(z.t>60)GFX.put(M.shell,mm(T(X,lerp(13,y+.6,(z.t-60)/16),0),mm(RZ(-1.5708),RX(z.t*.2))))}else{const k=1-(z.t-76)/14;GFX.sp(1,12,X,(y+10.6)/2,.2,(10.6-y)/2,1.5*k,1,.42,.12,Math.max(0,k),1.5708,.7)}}
    for(const i of G.it){const s=1.05;if(i.k=='c'){coreDraw(i);continue}if(i.k=='n'){leafPut(i.x,i.y,.1,Math.sin(i.t*.05)*.3,i.t*.045,1.35);GFX.sp(1,0,i.x,i.y,.4,1.5,1.5,.22,.5,.41,.9);GFX.sp(1,4,i.x,i.y,.2,1.4+.1*Math.sin(i.t*.1),1.4+.1*Math.sin(i.t*.1),.35,.85,.68,.8);continue}if(i.k=='s')GFX.put(M.spd,mm(T(i.x,i.y,0),mm(RY(-.35+Math.sin(i.t*.05)*.35),S(s,s,s))));else GFX.put(M.item,mm(T(i.x,i.y,0),mm(RZ(.35),mm(RX(i.t*.05),S(s,s,s)))));GFX.sp(1,0,i.x,i.y,.4,1.2,1.2,.25,.6,.48,.9);GFX.sp(1,4,i.x,i.y,.2,1.25+.1*Math.sin(i.t*.1),1.25+.1*Math.sin(i.t*.1),.35,.85,.68,.8)}
    if(Z.gate)gateDraw();if(b)Z.B.draw()}
  else{GFX.hole=null;cx=time*.006-10;drawShip(cx+F.hw*.66,-2.5+Math.sin(time*.017)*.35,Math.sin(time*.017+1.4)*.12,1.7,-.42,{...HOV,x:.30,y:Math.cos(time*.017)*.22});glow=[.24,1.2]}
  world(cx,{disc,mood,...END.cam},glow)}
// 등불, 구역의 소품, 연기, 재 : o로 카메라(eye, at)와 하늘을 바꿀 수 있다
function world(cx,o,glow){if(Z.glow)glow=Z.glow(cx);for(const l0 of LAMPS){const l=l0.g?Z.lampAt(l0,cx):l0;if(!l||Math.abs(l[0]-cx)>=F.hw+8)continue;const f=l[5]<l[4]*.3?(Math.sin(time*.07+l[0])>-.4?1:.25):Math.sin(time*.9+l[0]*9)*Math.sin(time*.13+l[0])>.93?.3:1;GFX.light(l[0],l[1],l[2],l[3],l[4]*f,l[5]*f,l[6]*f,1.5);GFX.sp(1,0,l[0],l[1]+.1,l[2]-.7,1.2*f,1.2*f,l[4]*.22,l[5]*.22,l[6]*.22,.8)}
  for(const f of END.on?[]:FLASH){const k=(time+f[0]*37+4300)%430;if(k<16&&Math.abs(f[0]-cx)<80){GFX.sp(0,0,f[0],f[1],f[2],9*(1-k/16)+2,9*(1-k/16)+2,1.7,.75,.25,.9);GFX.sp(0,5,f[0]-1,f[1],f[2],1.6+k*.08,1.3+k*.08,1,1,1,1-k/18,0,f[0])}}
  if(Z.draw)Z.draw(cx);for(let i=0;i<8;i++){const w=60,x=cx+(((i*17.3-cx*.55-time*.004)%w)+w*1.5)%w-w/2;if(Z.smoke(x))GFX.sp(0,2,x,.6+Math.sin(i*3)*1.2,-13-i%4*4,8+i%3*2,2,.12,.115,.105,.22,0,i*3)}
  partDraw();ashDraw(cx);const j=shk*.016,ex=rnd(-j,j),ey=rnd(-j,j);GFX.render({eye:[cx+ex,1.35+ey,37.6],at:[cx+ex,.1+ey,0],x:cx,t:time,glow,env:Z.env(cx),gm:Z.gm&&Z.gm(cx),roll:Z.roll?Z.roll(cx):0,water:Z.sea&&[SEA.lv,SEA.bx,SEA.ba,1,SEA.amp,SEA.sw,1],...o})}

/* ---- 계기와 창 ---- */
let msgT=0,toT=0,waT=0,tk=0,talkS='';
const mmss=n=>`${n/3600|0}분 ${String((n/60|0)%60).padStart(2,'0')}초`;
const ICON='<svg viewBox="0 0 40 28"><path d="M2 11 7 2 21 3 38 11ZM2 17 7 26 21 25 30 17Z"/></svg>';
const hudAll=()=>{$('ships').innerHTML=ICON.repeat(Math.max(0,G.ships+(G.p.dead?0:1)));$('pw').innerHTML='화력 '+[1,2,3,4].map(i=>`<u class="${i<=G.lv?'f':''}"></u>`).join('');$('sw').innerHTML='속도 '+[1,2,3,4].map(i=>`<u class="${i<=G.sv?'f':''}"></u>`).join('');$('gw').innerHTML='중력 '+[1,2,3,4].map(i=>`<u class="${i<=G.gl?'f':''}"></u>`).join('');H0=''};
const say=(a,b,n,c)=>{$('msg').innerHTML=(a?`<b>${a}</b>`:'')+(b?`<span>${b}</span>`:'')+(c?`<small>${c}</small>`:'');$('msg').classList.add('on');msgT=n},toast=(s,n=110)=>{$('toast').textContent=s;$('toast').classList.add('on');toT=n};
const warn=(a,b)=>{$('warn').innerHTML=`<i>경고</i><b>${a}</b><span>${b}</span>`;$('warn').classList.add('on');waT=140};
const talk=(w,s)=>{$('talk').innerHTML=(w?`<b>${w}</b>`:'')+'<span></span>';talkS=s;tk=1;$('talk').classList.add('on')};
// 남은 거리 : 싸우는 동안에는 이 구역 끝까지를 m로, 화면이 움직이는 만큼만 줄인다(한 칸이 2m. 컨테이너 하나가 12m쯤이다). 수백 km는 구역 사이를 날아갈 때 줄어든다(leaveStep, Z.km). 보스 앞에서는 감춘다
const KM0=2140,leg=()=>{const[a,d]=Z.leg?Z.leg(G.cx):['구역 끝까지',Z.CE-G.cx];return[a,typeof d=='string'?d:d>.01?Math.ceil(d*.2)*10+' m':'']};
let H0='';function hudStep(){if(msgT>0&&!--msgT)$('msg').classList.remove('on');if(toT>0&&!--toT)$('toast').classList.remove('on');if(waT>0&&!--waT)$('warn').classList.remove('on');if(noT>0&&!--noT)noteOff();if(tk){tk++;$('talk').lastChild.textContent=talkS.slice(0,tk/3|0);if(tk%3==0&&tk/3<=talkS.length)SND.sfx('type')}
  if(!G)return;const[kl,km]=leg(),b=G.boss,o=b&&b.op>.6&&b.ai!='dead',s=[G.score,kl,km,G.g.en.toFixed(2),G.g.bh?(G.g.bh.t/4|0):G.g.orb?-2:-1,b?b.hp|0:-1,o].join();if(s==H0)return;H0=s;$('score').textContent=G.score.toLocaleString();$('r').classList.toggle('off',!km);if(km){$('kl').textContent=kl;$('km').textContent=km}{const g=G.g,h=g.bh,st=h?2:g.orb?3:g.en>=1?1:0,k=h?Math.max(0,1-h.t/h.L.D):g.orb?1:g.en;for(const id of['be','gv']){const e=$(id);e.style.setProperty('--k',k*360+'deg');e.classList.toggle('on',st==2);e.classList.toggle('low',st==0||st==3);e.classList.toggle('rdy',st==1);e.lastElementChild.textContent=['모이는 중',TOUCH?'던지기':'준비됨','터뜨리기','날아가는 중'][st]}}$('boss').classList.toggle('on',!!b&&b.ai!='in'&&b.ai!='dead');if(b){$('bhp').style.transform=`scaleX(${b.hp/b.max})`;$('bop').classList.toggle('on',o)}}
const QN=['낮음','보통','높음'],qName=()=>'화질: '+(qSet=='auto'?`자동(${QN[q]})`:QN[q]),vName=()=>'소리: '+(SND.vol()?'켬':'끔');
const canFull=()=>document.documentElement.requestFullscreen&&!matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
const opts=f=>`<div class="row opt"><button type="button" data-a="v">${vName()}</button><button type="button" data-a="q">${qName()}</button>${f&&TOUCH&&canFull()?'<button type="button" data-a="full">전체 화면</button>':''}</div>`;
let shownAt=-1e3;function panel(h,c=''){shownAt=state=='over'?performance.now():-1e3;ui.className=c;ui.innerHTML=h;ui.hidden=false;ui.querySelector('.go')?.focus({preventScroll:true})}
const KBD=k=>`<kbd>${k}</kbd>`,GICO={p:'<svg viewBox="0 0 32 20"><rect x="3" y="4" width="26" height="12" rx="6" fill="#eef4ee"/><path d="M9 4v12M23 4v12" stroke="#9ff3d6" stroke-width="3"/></svg>',s:'<svg viewBox="0 0 32 20"><path d="M6 3l8 7-8 7M17 3l8 7-8 7" fill="none" stroke="#9ff3d6" stroke-width="4"/></svg>',c:'<svg viewBox="0 0 32 20"><circle cx="16" cy="10" r="5.5" fill="#8d9398"/><circle cx="16" cy="10" r="2.4" fill="#d9fff2"/><path d="M4 14C10 20 28 12 28 6M28 6C22 0 4 8 4 14" fill="none" stroke="#9ff3d6" stroke-width="2.4"/></svg>',n:'<svg viewBox="0 0 32 20"><path d="M10 2h12v9H10z" fill="#efeadc"/><path d="M5 8h22v10H5z" fill="#6b7352"/><path d="M12 11h8v4h-8z" fill="#cfc7ae"/></svg>'};
// 안내 : 「떨어지다」는 쓰지 않는다. 아이템은 「나온다」, 내 기체는 「격추된다」
const GUIDE=()=>`<h2>안내</h2><div class="gd"><section><h3>조작</h3><dl>${(TOUCH?[['이동 · 쏘기','화면을 누른 채 끕니다'],['중력탄','한 번 눌러 던지고, 한 번 더 누르면 터집니다']]:[['이동',KBD('방향키')],['쏘기',KBD('Z')+' 또는 '+KBD('스페이스')],['중력탄',KBD('C')+' 던지기 · 한 번 더 눌러 터뜨리기'],['잠시 멈춤',KBD('P')+' · 소리 '+KBD('M')]]).map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><h3>격추되면</h3><p>이동 속도는 1단계로, 화력은 한 단계 아래로 돌아갑니다. 중력탄은 그대로입니다.</p></section><section><h3>중력탄</h3><p>던진 구슬은 잠시 날아간 뒤 깨어나 적과 적탄을 빨아들입니다. 너무 가까이 가면 내 기체도 빨려 듭니다.</p><h3>아이템</h3><p>금색 드론을 부수면 나옵니다. 모두 4단계까지 오릅니다.</p><p class="it">${GICO.p}<b>화력</b></p><p class="it">${GICO.s}<b>이동 속도</b></p><p class="it">${GICO.c}<b>중력핵</b> 중력탄이 세집니다. 이것을 매단 드론은 단단하고, 곧 달아납니다.</p><p class="it">${GICO.n}<b>기록</b> 잔해에 묻힌 양철통입니다. 중력탄으로만 끌어냅니다.</p></section></div><div class="row"><button type="button" class="go" data-a="shut">닫기</button>${btn('rec','사람들의 기록 '+recs.size+' / '+RECS.length,'sub2')}</div>`;
let gdOn=0;const btn=(a,t,k)=>`<button type="button" class="${k}" data-a="${a}">${t}</button>`,lapN=n=>(LP>1?'2회차 · ':'')+n+'구역';
// 「이어하기」는 저장된 진행이 있을 때만, 「2회차」는 결말을 본 뒤에만 나온다
const titleUI=()=>{gdOn=0;const r=loadRun(),c=+load('clr',0);panel(`<img id="logo" src="logo.webp" alt="종전 이후">${r?`<p class="run">${r.lp>1?'2회차 · ':''}${r.n}구역 「${STG[r.n].CPN[r.cp]}」</p>`:''}<div class="row main">${r?btn('load','이어하기','go')+btn('go','새로 출격','sub2'):btn('go','출격','go')}${c?btn('two','2회차','sub2'):''}${btn('guide','안내','sub2')}</div>${opts(0)}`,'title')},pauseUI=()=>{gdOn=0;panel(`<h2>잠시 멈춤</h2><button type="button" class="go" data-a="resume">계속하기</button><div class="row"><button type="button" data-a="guide">안내</button><button type="button" data-a="title">처음 화면</button></div>${opts(1)}`)};
function title(){END.off();state='title';G=null;noteOff();parts=[];lights=[];GFX.fade=0;GFX.flash=0;box.className='on';for(const i of['msg','toast','warn','talk','boss'])$(i).classList.remove('on');tk=0;SND.muf(0);SND.play('title');$('fps').textContent='';titleUI()}
function pause(){if(state!='play')return;state='pause';drag=null;box.className='on';SND.suspend();pauseUI()}
// 구역을 깨면 단추 없이 이어진다 : 결과를 잠시 보여 주고(LVT), 앞으로 날아가며 어두워진 뒤 다음 구역이 시작된다
const LVT=250,kmOf=n=>Math.round(lerp(Z.km[0],Z.km[1],sst(112,178,n))).toLocaleString();let lvN=0;const stats=()=>[['점수',G.score.toLocaleString()],['최고 점수',hi.toLocaleString()],['걸린 시간',mmss(G.sec)],['부순 적',G.kills],['잃은 기체',G.lost]];
const quietHud=()=>{drag=null;tk=0;noteOff();for(const i of['msg','toast','warn','boss','talk'])$(i).classList.remove('on')};
function leave(){state='leave';lvN=0;G.p.inv=1e9;save('hi',hi);quietHud();box.className='on';keepRun({...G,ships:Math.max(2,G.ships)},Z.n+1,0);prep(Z.n+1);panel(`<h2>${Z.n}구역 교전 중지</h2><p class="sub">종전 명령 전달까지 <span id="lf">${kmOf(0)}</span> km</p><p class="ln">걸린 시간 ${mmss(G.sec)} · 잃은 기체 ${G.lost} · 기록 ${recN(Z.n)} / 3</p>`,'pass')}
function leaveStep(){const p=G.p;lvN++;Z.B.step();p.mx=p.my=0;const v=.0012*Math.max(0,lvN-118)**1.35;p.vx=lerp(p.vx,v,.1);p.x+=Math.min(.5,v);p.tl*=.95;p.vy*=.9;hvStep();if(lvN>LVT-34)GFX.fade=Math.min(1,(lvN-LVT+34)/30);if(lvN>110&&lvN<180)$('lf').textContent=kmOf(lvN);if(lvN==LVT-30)ui.className='pass off';if(lvN>=LVT){state='load';act.next()}}
function over(win){if(win){if(STG[Z.n+1])return leave();save('run','');save('clr',Math.max(LP,+load('clr',0)||0));return END.start()}state='over';quietHud();save('hi',hi);keepRun(contKit());box.className='on';SND.play('title');panel(`<h2>연락이 끊겼습니다</h2><dl>${stats().map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><button type="button" class="go" data-a="cont">「${Z.CPN[G.cp]}」부터 이어하기</button><p class="hp">점수는 0부터 다시 셉니다</p><div class="row"><button type="button" data-a="first">${LP>1?'2회차 처음부터':'처음부터'}</button><button type="button" data-a="title">처음 화면</button></div>`)}
const goFull=async()=>{try{await document.documentElement.requestFullscreen({navigationUI:'hide'});await screen.orientation.lock('landscape')}catch{}};
const act={go(){LP=1;enter(1)},two(){LP=2;enter(1,{score:0,ships:2,lv:2,sv:2,gl:2})},first(){LP>1?act.two():act.go()},load(){const r=loadRun();if(!r)return act.go();LP=r.lp;enter(r.n,r,r.cp)},guide(){gdOn=1;panel(GUIDE(),'guide')},rec(b){recUI(+b?.dataset?.n||(G?Z.n:recTab))},shut(){state=='pause'?pauseUI():titleUI()},/* go2~go5 : 시험 도구만 부른다 */go2(){enter(2,{score:0,ships:2,lv:3,sv:2,gl:2})},go3(){enter(3,{score:0,ships:2,lv:3,sv:2,gl:3})},go4(){enter(4,{score:0,ships:2,lv:3,sv:2,gl:4})},go5(){enter(5,{score:0,ships:2,lv:3,sv:2,gl:4})},next(){enter(Z.n+1,{...G,ships:Math.max(2,G.ships)})},cont(){SND.init();const c=G.cp;newGame(c,contKit());if(c==Z.CPS.length-1)G.cx=Z.CE},resume(){SND.init();state='play';box.className='on '+(G.cine?'cine':'play');ui.hidden=true;last=0},title,full:goFull,q(b){const o=['auto','0','1','2'];qSet=o[(o.indexOf(String(qSet))+1)%4];save('q',qSet);q=qSet=='auto'?(TOUCH?1:2):+qSet;slowN=0;fit();b.textContent=qName()},v(b){SND.vol(SND.vol()?0:1);save('vol',SND.vol());b.textContent=vName()}};

/* ---- 입력 ---- */
const keys={};let drag=null;const MAP={ArrowLeft:'L',KeyA:'L',ArrowRight:'R',KeyD:'R',ArrowUp:'U',KeyW:'U',ArrowDown:'D',KeyS:'D',KeyZ:'F',Space:'F'};
ui.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&performance.now()-shownAt>450){SND.init();act[b.dataset.a](b)}});$('pb').addEventListener('click',()=>{$('pb').blur();pause()});$('skip').addEventListener('click',()=>END.skip());
addEventListener('keydown',e=>{if(MAP[e.code]&&state=='play'){keys[MAP[e.code]]=1;e.preventDefault()}if(e.repeat)return;if(state=='play'&&e.code=='KeyC')gravPress();if(e.code=='Escape'&&state=='end')END.skip();if(e.code=='KeyP'||e.code=='Escape'){if(gdOn&&!ui.hidden)act.shut();else if(state=='play')pause();else if(state=='pause')act.resume()}if(e.code=='KeyM'){SND.vol(SND.vol()?0:1);save('vol',SND.vol())}});
addEventListener('keyup',e=>{const k=MAP[e.code];if(k)keys[k]=0;});
const loc=e=>F.rot?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY],cap=(el,e)=>{try{el.setPointerCapture(e.pointerId)}catch{}};
// 가던 쪽과 반대로 끌면 남은 거리부터 네 배로 지운다. 멀리 끌어 두었다가도 바로 돌아설 수 있다
const lead=(m,d)=>{if(m*d>=0)return m+d;const r=Math.abs(m)-4*Math.abs(d);return r>0?r*Math.sign(m):d+m/4};
cv.addEventListener('pointerdown',e=>{if(drag||state!='play'||e.button>0)return;const[x,y]=loc(e);drag={id:e.pointerId,x,y};cap(cv,e)});
cv.addEventListener('pointermove',e=>{if(!drag||e.pointerId!=drag.id)return;const[x,y]=loc(e),k=20.1/F.H*1.45;if(state=='play'&&!G.p.dead){G.p.mx=lead(G.p.mx,(x-drag.x)*k);G.p.my=lead(G.p.my,-(y-drag.y)*k)}drag.x=x;drag.y=y});
for(const n of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(drag&&e.pointerId==drag.id)drag=null});
$('be').addEventListener('pointerdown',e=>{e.preventDefault();gravPress()});
for(const n of['gesturestart','contextmenu'])document.addEventListener(n,e=>e.preventDefault());document.addEventListener('touchmove',e=>{if(!e.target.closest('#ui'))e.preventDefault()},{passive:false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=0;pause()});document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();SND.suspend()}else if(state!='pause'&&SND.ac)SND.init()});addEventListener('resize',()=>GFX.vp&&fit());
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();state='lost'});cv.addEventListener('webglcontextrestored',()=>location.reload());

/* ---- 돌리기 ---- */
let last=0,acc=0,fN=0,fT=0,slowN=0,fpsV=0;const LOCAL=location.protocol=='file:'||/^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname),FPS=LOCAL||/[?&]fps\b/.test(location.search);if(/[?&]two\b/.test(location.search)&&!+load('clr',0))save('clr',1); // 주소 끝에 ?two : 결말을 보지 않고도 2회차를 연다
function loop(now){requestAnimationFrame(loop);if(state=='lost'||state=='hold')return;if(!last)last=now;let dt=now-last;last=now;if(dt>250)dt=16.7;fN++;fT+=dt;
  if(fT>=1000){fpsV=fN*1000/fT;if(!document.hidden&&(state=='play'||state=='title')){if(FPS&&state=='play')$('fps').textContent=`${Math.round(fpsV)}fps · ${QN[q]} · ${GFX.W}×${GFX.H} · ${Math.round(GFX.tri/1000)}k`;if(qSet=='auto'&&q>0){slowN=fpsV<50?slowN+1:0;if(slowN>=3){slowN=0;q--;fit()}}}fN=fT=0}
  if(state=='pause'||state=='load')return;acc=Math.min(acc+dt,70);if(Math.abs(dt-16.7)<1.6)acc=Math.max(acc,16.67);let n=0;while(acc>=16.66&&n<4){step();hudStep();acc-=16.667;n++}draw();SND.pump()}
/* ---- 구역 준비 : 지형과 그 구역에서만 쓰는 모형을 조금씩 만든다. 앞 구역을 보여 주는 동안 뒤에서 만들 수 있게 등과 지형을 따로 담는다 ---- */
const mk={},tick=(n=0)=>new Promise(r=>setTimeout(r,n));
function prep(n){if(mk[n])return mk[n];const o=mk[n]={k:0,done:0,fixed:[],lamps:[],flash:[]},J=STG[n].jobs();for(const m of[...GFX.meshes.filter(m=>m.st==n),...lapMesh(n)])if(!m.v)J.push(()=>m.v||GFX.build(m));
  o.p=(async()=>{let i=0,t=performance.now();for(const j of J){const a=[GFX.fixed,LAMPS,FLASH];[GFX.fixed,LAMPS,FLASH]=[o.fixed,o.lamps,o.flash];try{j()}finally{[GFX.fixed,LAMPS,FLASH]=a}o.k=++i/J.length;const bg=state!='load'&&state!='boot'&&!END.rush;if(performance.now()-t>(bg?6:24)){await tick(bg?20:0);t=performance.now()}}o.done=1})();return o}
let plateN=1; // 지금 올라가 있는 글자판. 3구역은 제 것을 쓴다
function useStage(n){const o=mk[n];Z=STG[n];lapSet(n);const pn=Z.plate?n:1;if(pn!=plateN){plateN=pn;GFX.plate((Z.plate||drawPlate)())}GFX.fixed=o.fixed;LAMPS=o.lamps;FLASH=o.flash;mkTable();for(const k in mk)if(k!=n&&mk[k].done){GFX.drop(mk[k].fixed);delete mk[k]}}
async function enter(n,keep,cp=0){SND.init();tk=0;$('talk').classList.remove('on');const o=prep(n);if(!o.done){state='load';panel(`<p>${n}구역으로 가는 중</p><div id="lb"><b id="ld"></b></div>`);while(!o.done){$('ld').style.transform=`scaleX(${o.k})`;await tick(30)}}for(const m of lapMesh(n))if(!m.v)GFX.build(m);useStage(n);last=0;newGame(cp,keep);if(cp==Z.CPS.length-1)G.cx=Z.CE;say(lapN(n),cp?Z.CPN[cp]:Z.name,n>1||cp?170:220,n>1||cp?'':LP>1?'명령을 듣지 못한 부대가 남아 있습니다':`종전 명령 전달까지 ${KM0.toLocaleString()} km`)}
async function boot(){if(LOST.length){ui.innerHTML=`<h2>파일을 다 읽지 못했습니다</h2><p>${LOST.join(', ')}</p><p>시험 창을 닫고 「휴대폰시험」을 다시 켠 뒤 새로 고쳐 주세요.</p>`;return}const bar=k=>{$('ld').style.transform=`scaleX(${k})`};if(!GFX.init(cv)){ui.innerHTML='<h2>3D 그래픽을 켤 수 없습니다</h2><p>브라우저를 최신 버전으로 바꾸거나 다른 브라우저에서 열어 주세요.</p>';return}await tick();const o=prep(1);while(!o.done){bar(o.k*.9);await tick()}useStage(1);GFX.finish(drawPlate());bar(1);SND.vol(+load('vol',1));fit();title();requestAnimationFrame(loop)}
setTimeout(boot,30);
if(location.protocol=='https:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
