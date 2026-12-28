'use strict';
/* 종전 이후 : 물. 수면의 높이, 물속의 움직임, 비와 거품. 수면의 식은 gl.js의 wl과 같다.
   물 밖에서는 적탄이 날고, 물속에서는 적탄이 힘을 잃는 대신 기뢰와 어뢰가 기다린다. 중력탄은 물도 끌어올린다 */
const SEA={lv:-2.2,bx:0,ba:0,amp:1,sw:0};
const waterY=x=>SEA.lv+SEA.amp*(Math.sin(x*.8+time*.031)*.11+Math.sin(x*1.9-time*.047)*.06)+SEA.sw*Math.sin(x*.28+time*.02)+SEA.ba*Math.exp(-(((x-SEA.bx)*.32)**2)),wetAt=(x,y)=>Z.sea&&y<waterY(x);
const DROP=[.55,.80,.86],FOAM=[.20,.25,.26];
const bubble=(x,y,n=1,s=1)=>{for(let i=0;i<n;i++){const X=x+rnd(-.5,.5)*s,d=waterY(X)-y;if(d>.3)part({t:4,L:1,x:X,y:y+rnd(-.3,.3)*s,z:rnd(-.6,.6),vx:rnd(-.006,.006),vy:rnd(.028,.055),n:Math.min(70,d/.05|0)+4,s0:rnd(.05,.13)*s,s1:rnd(.10,.22)*s,c:[.35,.62,.68],a:.8})}};
// 물이 튄다 : k 크기
const splash=(x,k=1)=>{const y=waterY(x);for(let i=0;i<5+k*7;i++)part({t:3,L:1,x:x+rnd(-.5,.5)*k,y,z:rnd(-.5,.6),vx:rnd(-.07,.07)*(.6+k*.4),vy:rnd(.07,.20)*(.6+k*.45),g:.0085,n:rnd(20,40),s0:.26,s1:.10,sy:.035+.012*k,c:DROP,al:1,a:.8});for(let i=0;i<1+k;i++)part({t:2,L:0,x:x+rnd(-.6,.6)*k,y:y+.2*k,z:rnd(-.5,.5),vy:.03*k,g:.0012,n:30,s0:.5*k,s1:1.2*k,c:FOAM,a:.65});part({t:4,L:1,x,y,z:.2,n:30,s0:.4*k,s1:2.6*k,sy:.10+.05*k,c:[.30,.48,.52],a:.8})};
// 물속의 폭발 : 불 대신 거품 덩이와 물결
function boomWet(x,y,r){part({t:0,L:1,x,y,z:.3,n:14,s0:r*3.0,s1:r*1.8,c:[.7,1.15,1.2]});part({t:4,L:1,x,y,z:.1,n:22,s0:r*.4,s1:r*2.5,c:[.55,.95,1.0],a:.9});for(let i=0;i<2;i++)part({t:2,L:0,x:x+rnd(-.4,.4)*r,y,z:-.4,vy:.03,n:46+i*16,s0:r*.7,s1:r*1.7,c:[.12,.19,.20],a:.7});bubble(x,y,8+r*6|0,r);lights.push([x,y,1.4,6+r*4,2.4*r,4.2*r,4.4*r,6,18]);if(waterY(x)-y<4+r)G&&G.q.push({t:G.t+5+(waterY(x)-y)*2|0,f:()=>splash(x,Math.min(3,r*1.1))});shake(Math.min(8,r*2.6));SND.sfx('boomwet')}
// 물에 들어온 적탄은 느려지다 꺼진다. 다치지 않는다
const wetBullet=b=>{if(!b.wet&&b.t>2&&b.y<waterY(b.x)-.12){b.wet=1;if(rnd()<.6)splash(b.x,.35)}if(!b.wet)return 0;b.vx*=.90;b.vy*=.90;if(++b.wet>26)b.gone=1;return b.gone};

/* ---- 한 걸음 : 수면을 옮기고, 드나드는 것마다 물을 튀긴다 ---- */
function seaStep(){const p=G.p,X=G.cx+p.x,h=G.g.bh,E=Z.swell(G.cx);SEA.lv=lerp(SEA.lv,Z.level(G.cx)+(G.wo||0),.035);SEA.amp=E[0];SEA.sw=lerp(SEA.sw,E[1],.02);
  let w=0;if(h){const x=G.cx+h.x,d=h.y-SEA.lv;w=d>-1.2&&d<8?Math.min(3.0,(d+1.2)*.62)*(1-sst(5,8,d))*Math.min(1,h.t/40):d>-6?-.9:0;SEA.bx=Math.abs(SEA.ba)<.05?x:lerp(SEA.bx,x,.2);if(d>-1&&d<7&&h.t%5==0)part({t:3,L:1,x:x+rnd(-1.4,1.4),y:waterY(x),z:.2,vx:0,vy:.10,n:20,s0:.3,s1:.1,sy:.05,c:[.45,1.0,.95],al:1})}SEA.ba=lerp(SEA.ba,w,.07);
  // 내 기체 : 몸통 가운데가 잠기면 물속이다
  if(!p.dead){const y=waterY(X),was=G.wet;G.wet=p.y<y-(was?-.25:.25)?1:0;if(G.wet!=was&&was!=null){splash(X,1.15);SND.sfx(G.wet?'dive':'rise');if(G.wet&&!G.wt){G.wt=1;toast('물속에서는 적탄이 힘을 잃습니다. 움직임은 조금 무거워집니다',200)}}
    if(G.wet){if(G.t%4==0)bubble(X-1.7,p.y,1,.8)}else if(p.y-y<1.3&&G.t%3==0)part({t:3,L:1,x:X-1.2+rnd(-.4,.4),y,z:rnd(-.3,.5),vx:-rnd(.02,.09),vy:rnd(.04,.10),g:.007,n:20,s0:.22,s1:.08,sy:.03,c:DROP,al:1,a:.7})}
  if(!!G.wet!=!!G.muW){G.muW=G.wet;SND.muf(G.wet?2:0)}
  // 내 탄 : 드나들 때 물이 튄다
  for(const s of G.sb){const w=s.y<waterY(s.x);if(s.w!=null&&s.w!=w)splash(s.x,s.big!=null?1.2:.3);s.w=w;if(w&&s.t%(s.big!=null?2:6)==0)bubble(s.x-.6,s.y,1,.5)}}

/* ---- 비, 그리고 물속에 떠다니는 것 ---- */
const mr=(a,b)=>a+Math.random()*(b-a),RAIN=Array.from({length:150},()=>({x:mr(-1,1),y:mr(0,1),z:mr(-34,12),v:mr(.8,1.25)})),MOTE=Array.from({length:60},()=>({x:mr(-1,1),y:mr(0,1),z:mr(-4,2),o:mr(0,6),r:mr(.02,.05)})); // rnd를 쓰면 1구역의 재가 놓이는 자리가 바뀐다
function rainDraw(cx){const hush=G&&G.boss&&G.boss.calm||0,k0=1-hush;if(k0>.02)for(const f of RAIN){const k=(38-f.z)/38,W=F.hw*k*1.1,x=cx+(((f.x*W-cx*.98-time*.05*f.v)%(2*W))+3*W)%(2*W)-W;if(Z.inside(x,f.z))continue;const y=11*k-((time*.62*f.v+f.y*22*k)%(22*k)),l=waterY(x);if(y<l){if((time+f.o|0)%2==0&&y>l-.7)GFX.sp(1,4,x,l+.02-Math.max(0,2-f.z)*.0,f.z,.30,.05,.16,.22,.24,.7*k0);continue}GFX.sp(1,3,x,y,f.z,.62,.022,.20,.26,.29,(.55+.25*(f.z>0))*k0,1.49)}
  for(const m of MOTE){const W=F.hw*1.1,x=cx+(((m.x*W-cx)%(2*W))+3*W)%(2*W)-W,l=waterY(x),y=l-.4-((m.y*9+time*.004)%9)*.98;if(y>-9.5&&y<l-.2)GFX.sp(1,0,x+Math.sin(time*.012+m.o)*.4,y+Math.sin(time*.02+m.o)*.15,m.z,m.r*2,m.r*2,.35,.55,.58,.8)}}
