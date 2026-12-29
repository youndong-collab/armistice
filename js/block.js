'use strict';
/* 종전 이후 : 적도 지형을 뚫지 못한다. 앞길을 살펴 빈 틈으로 돌아가고, 벽에 닿으면 막히고, 장치에 맞거나 끼면 부서진다.
   여기서 다루지 않는 적은 바닥, 벽, 줄에 붙어 있어 스스로 움직이지 않는 것들이다(감시포, 기뢰, 매인 기구, 물레 따위) */
// 몸의 반너비와 반높이. Z는 실로 이어진 짝 드론 한 쌍을 한 몸으로 볼 때이고, 그때그때 고쳐 쓴다. G는 중력핵을 매단 드론
const BODY={d:[.68,.46],g:[.74,.52],h:[.68,.46],a:[1.35,1.0],e:[.85,1.0],p:[1.25,.62],z:[.78,.40],f:[.85,.40],o:[1.9,.6],w:[.5,.84],j:[.6,.6],q:[.45,.97],Z:[1,1],G:[.85,1.2]};
const PUSH=.28,LOOK=.95,LOOKN=8; // 한 걸음에 밀려날 수 있는 거리, 앞을 살피는 간격과 칸 수
// 그 적에게 바닥과 천장이 되는 높이. 드론은 물에 들어가지 않고, 날치는 물 밖에서 헤엄치지 않는다
const lowY=(e,x)=>{const y=floorY(x);return Z.n==2&&e.k!='w'?Math.max(y,lavaY(x)+.5):Z.sea&&e.k=='d'?Math.max(y,waterY(x)+.29):y},highY=(e,x)=>Z.sea&&e.k=='f'&&e.st!=2?Math.min(ceilY(x),waterY(x)-.2):ceilY(x);
// x에서 몸의 가운데가 있을 수 있는 높이들. far면 쏟아지는 쇳물도 벽으로 본다
function gapsAt(e,x,far){const[w,h]=BODY[e.core?'G':e.k],lo=Math.max(lowY(e,x-w),lowY(e,x),lowY(e,x+w))+h,hi=Math.min(highY(e,x-w),highY(e,x),highY(e,x+w))-h;let L=hi>lo?[[lo,hi]]:[];
  const cut=(a,b)=>{const N=[];for(const g of L){if(b<=g[0]||a>=g[1]){N.push(g);continue}if(a>g[0])N.push([g[0],a]);if(b<g[1])N.push([b,g[1]])}L=N};
  for(const s of G.sl)if(x+w>s[0]&&x-w<s[1])cut(s[2]-h,s[3]+h);if(doorShut()&&x>BK0&&Math.abs(x-GX)<.8+w)L=[];
  if(far&&Z.n==2)for(const q of S2.POUR)if(Math.abs(x-q.x)<w+.45&&pourSt(q)==2)cut(-99,(q.y??S2.PY)+h);return L}
const nearGap=(L,y)=>{let b=y,d=1e9;for(const g of L){const t=clamp(y,g[0],g[1]),k=Math.abs(t-y);if(k<d){d=k;b=t}}return[b,d]};
// 앞길 : 가장 덜 오르내리는 길을 고른다. y 먼저 가야 할 높이, at 거기까지의 칸, end 길이 끝나는 칸
function seek(e,dir){const C=[];for(let i=0;i<=LOOKN;i++)C.push(gapsAt(e,e.x+dir*i*LOOK,1));
  const go=(i,y,J)=>{if(i==LOOKN)return{c:0};let B={c:60-i*4,end:i};for(const K of C[i+1]){const a=Math.max(J[0],K[0]),b=Math.min(J[1],K[1]);if(b-a<.04)continue;const m=Math.min(.35,(b-a)/2),t=y<a?a+m:y>b?b-m:y,k=Math.abs(t-y),r=go(i+1,t,K),c=k+r.c;if(c<B.c)B=k>.001?{c,y:t,at:i,end:r.end}:{...r,c}}return B};
  let J=null,d=1e9;for(const g of C[0]){const k=Math.abs(clamp(e.y,g[0],g[1])-e.y);if(k<d){d=k;J=g}}return J?go(0,clamp(e.y,J[0],J[1]),J):{c:60,end:0}}
const shiftY=(e,d)=>{e.y+=d;if(e.y0!=null)e.y0+=d};
// 나까지 가로막는 것이 없나
const clearTo=e=>{const X=G.cx+G.p.x,n=Math.ceil(Math.hypot(e.x-X,e.y-G.p.y)/.5);for(let i=1;i<n;i++)if(solid(lerp(e.x,X,i/n),lerp(e.y,G.p.y,i/n)))return 0;return 1};
// 나올 자리가 막혀 있으면 화면 밖의 가장 가까운 빈 곳으로 옮긴다
function placeFoe(e){const x0=e.x;for(let i=0;i<48;i++){const x=x0+(i%2?-1:1)*Math.ceil(i/2)*.6;if(x<G.cx+F.hw+.8)continue;const L=gapsAt(e,x);if(L.length){e.x=x;shiftY(e,nearGap(L,e.y)[0]-e.y);return}}
  // 승강로 앞에서는 오른쪽이 모두 벽이다. 드론은 승강로 위에서 내려온다
  if(Z.n==4&&e.k=='d'&&!G.el.ph){Object.assign(e,{x:LFT.SX+rnd(-1.5,1.5),y:10.9,mv:'dive',st:0,a:-1.6,sp:.15,ph:0});return}e.gone=1}
let bodyN=0;
function wallFoe(e){const B=BODY[e.k];if(!B||'jq'.includes(e.k)||e.gone||e.k=='h')return;if(e.k=='p'&&(e.st<0||e.z<-.6)||e.pk>.1||e.em>0){if(e.em>0){e.em--;e.z=-1.7}e.bx=e.x;e.by=e.y;return}
  if(Z.n==4&&G.el.ph%2){e.bx=null;return}/* 화면이 도는 동안에는 벽도 바뀌는 중이다 */if(e.bx==null){e.nb??=bodyN++;if(e.k=='o')for(let i=0;i<24&&nearGap(gapsAt(e,e.x),e.y)[1]>.2;i++)e.x+=.6;else if(e.x>G.cx+F.hw+.5)placeFoe(e);if(e.gone)return;e.bx=e.x;e.by=e.y}
  if(e.k=='o'){if(nearGap(gapsAt(e,e.x),e.y)[1]>PUSH)e.x=e.bx;e.bx=e.x;e.by=e.y;return}
  if(e.bk)e.x=e.bx+.12;const dash=e.k=='p'&&e.st==2||e.k=='d'&&e.mv=='dive'&&e.st!=null,dx=e.x-e.bx;if(Math.abs(dx)>.004)e.dr=Math.sign(dx);const dir=e.dr||-1;
  // 돌아가기. 달려드는 적은 앞을 덜 살핀다
  if(e.k!='w'&&!(e.k=='f'&&e.st==2)&&!(e.k=='z'&&e.P.on)&&!(e.k=='p'&&e.st==2)){if(!e.wy||(G.t+e.nb)%3==0)e.wy=seek(e,dir);const s=e.wy;
    if(s.y!=null){const d=s.y-e.y,n=Math.max(1,s.at*LOOK-.2)/Math.max(.05,Math.abs(dx)),m=dash?.05:e.k=='a'?.075:.12;if(Math.abs(d)>.01)shiftY(e,Math.sign(d)*Math.min(Math.abs(d),clamp(Math.abs(d)/n*1.3,.03,m)))}
    // 막다른 길 : 벽 앞에서 기다린다. 드론은 내가 보이면 달려들고, 오래 막혀 있으면 되돌아간다
    if(s.end!=null&&dir<0&&!dash&&!e.bk&&s.end*LOOK<1.3+(e.ph||0)*2.1){e.x=e.bx;e.wt=(e.wt||0)+1;if(e.k=='d'&&e.wt>150){e.bk=1;e.wy=null}else if(e.k=='d'&&e.wt>26+(e.ph||0)*24&&!G.p.dead&&e.x>G.cx+G.p.x+4&&e.x<G.cx+F.hw&&clearTo(e)){e.mv='dive';e.st=0;e.a=aimP(e.x,e.y);e.sp=.04}}else if(e.wt)e.wt=Math.max(0,e.wt-2)}
  if(e.bk&&e.x>G.cx+F.hw+2.5){e.gone=1;return}
  // 부딪히기 : 조금 닿으면 밀려나고, 옆면이면 멈추고, 깊이 박히면(장치에 맞거나 끼면) 부서진다
  const[y1,d1]=nearGap(gapsAt(e,e.x),e.y);let hit=0;if(d1<=PUSH){if(d1>0){shiftY(e,y1-e.y);if(dash&&e.k=='d'&&Math.abs(Math.sin(e.a))*e.sp>.13)hit=2}}
  else{const L=gapsAt(e,e.bx);let[y0,d0]=nearGap(L,e.y);if(d0>PUSH)[y0,d0]=nearGap(L,e.by);if(d0>PUSH){if(e.k=='f'){e.x=e.bx;e.y=e.by;if(e.st!=2){e.st=2;e.vy=.15}return}/* 썰물에 갇힌 날치는 튀어 넘는다 */e.hp=0;kill(e);return}hit=1;e.x=e.bx;shiftY(e,y0-e.y);if(e.sp&&e.k=='d'&&Math.abs(Math.cos(e.a||0))*e.sp>.10)hit=2}
  if(hit&&dash){if(e.k=='p'){e.gone=1;boom(e.x-.6,e.y,1.3);return}if(hit==2){e.hp=0;kill(e);return}}
  e.bx=e.x;e.by=e.y;if(Z.n==4)dodge4(e);else if(e.k=='d'&&e.z)e.z=e.z>-.02?0:e.z*.9}
// 강철 실은 뒤로 비켜 지나간다
function dodge4(e){if(!'dg'.includes(e.k))return;let n=0;const x=e.x-.5;for(const h of G.th)if(!h.cut&&h.t>=h.w-20&&segD(x,e.y,h.x0,h.y0,h.x1,h.y1)<1.6){n=1;break}if(!n)for(const o of G.es){if(o.gone||o.k!='y'&&o.k!='j')continue;if(o.k=='y'?Math.hypot(x-o.x,e.y-o.y)<o.L+1.2:o.H?x>o.x-1.4&&Math.abs(e.y-o.y)<1.4:Math.abs(x-o.x)<1.4&&e.y>o.y-1.4){n=1;break}}e.z=lerp(e.z||0,n?-1.7:0,.14)}
// 톱바퀴가 딛는 면. 막힌 곳이면 null
const rollY=(e,x)=>{const L=gapsAt(e,x);if(!L.length)return null;let b=L[0],d=1e9;for(const g of L){const k=Math.abs(clamp(e.y,g[0],g[1])-e.y);if(k<d){d=k;b=g}}return e.up?b[1]:b[0]};
// 나를 부수는 장치는 적도 부순다. f는 맞았는지 묻는 식
function smash(f,ks='dgzjaewhpf'){for(const e of G.es)if(!e.gone&&ks.includes(e.k)&&!(e.k=='p'&&e.z<-.6)&&!(e.pk>.1)&&f(e,BODY[e.k])){e.hp=0;kill(e)}}
// 짝 드론 : 둘을 한 몸으로 보고 길을 고른다. 함께 지날 틈이 없거나 한쪽이 걸리면 실이 끊어지고 따로 난다
function pairWay(P){if(P.br||P.m.some(e=>e.gone||e.pk>.1))return;const c=Math.abs(Math.cos(P.a))*P.h,s=Math.abs(Math.sin(P.a))*P.h;BODY.Z=[.8+c,.42+s];const o={k:'Z',x:P.x,y:P.y};if(!P.pl){P.pl=1;const L=gapsAt(o,P.x);if(L.length){const d=nearGap(L,P.y)[0]-P.y;P.y+=d;P.y0+=d;o.y=P.y}}if(P.t%3==0)P.wy=seek(o,-1);const w=P.wy;if(!w)return;if(w.y!=null){const d=w.y-P.y;P.y0+=Math.sign(d)*Math.min(Math.abs(d),clamp(Math.abs(d)/(Math.max(1,w.at*LOOK-.2)/P.v)*1.3,.03,.11))}
  if(w.end!=null&&w.end*LOOK<1.5||P.m.some(e=>P.t>30&&Math.hypot(e.x-P.x-Math.cos(P.a)*P.h*e.s,e.y-P.y-Math.sin(P.a)*P.h*e.s)>1.7)){P.br=1;SND.sfx('snip')}}
// 실거미가 매달리는 자리 : 내려올 높이 바로 위에 있는 구조물의 밑면
const roofOf=e=>{let y=Math.min(12.4,ceilY(e.x));for(const s of G.sl)if(e.x>s[0]-.3&&e.x<s[1]+.3&&s[2]>e.y0&&s[2]<y)y=s[2];return y};
// 차단문의 투입구 덮개 : 위아래로 열려 왼쪽으로 눕는다
M.lid=new Mesh(2,b=>{b.p('#4a4f52',.5,.6,0,2).in(-.5,0,0,0,0,0,1,b=>b.box(1.0,.14,1.9,.04));b.p(C.haz,.55,.4,0,9).in(-.86,0,0,0,0,0,1,b=>b.bx(.22,.16,1.92))},{st:1});
