'use strict';
/* 종전 이후 : 적과 물결, 차단문, 굴착 포대. 적의 x는 전장의 좌표이고, G.cx가 화면 가운데다 */
const KIND={d:{hp:2,r:.85,pt:100},g:{hp:5,r:1.0,pt:300},s:{hp:9,r:.95,pt:400},b:{hp:22,r:1.5,pt:1200},r:{hp:3,r:.8,pt:50}};
const foe=(k,x,y,o={})=>{const K=KIND[k],e={k,x,y,z:0,vx:0,vy:0,t:0,fl:0,hp:K.hp,r:K.r,rot:rnd(0,6),...o};e.max=e.hp;G.es.push(e);return e};
const fire=(x,y,a,v=.135)=>{if(LP>1&&!G.boss)v*=Z.n>1?1.1:1.07;if(G.eb.length<90)G.eb.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0})};
const aimP=(x,y)=>Math.atan2(G.p.y-y,G.cx+G.p.x-x);
// 떼 : n마리가 gap걸음 간격으로 나온다. mv 움직임(sine, dive, low)
const wave=(n,y,mv='sine',o={})=>{for(let i=0;i<n;i++)G.q.push({t:G.t+i*(o.gap||17),f:()=>foe('d',G.cx+F.hw+2,y+(o.dy||0)*i,{mv,y0:y+(o.dy||0)*i,ph:i*.5,shoot:(i%2==(o.odd||0))?(o.sh??70)+i*6:0,...o})})};
const gold=y=>foe('g',G.cx+F.hw+2,y,{mv:'gold',y0:y});
const strike=(dx,d=0)=>G.q.push({t:G.t+d,f:()=>{let x=clamp(G.p.x+dx,-F.hw+2,F.hw-3);if(G.cx+x<BK1+3)x=BK1+3+Math.abs(dx)-G.cx;if(x<F.hw-1&&!(G.cx+x>WLK[0]-1&&G.cx+x<WLK[3]+1))G.zn.push({x,t:0})}});
// 중력탄에 붙잡힌 만큼 제 힘으로 날지 못한다
const free=e=>1-Math.min(1,(e.pk||0)*1.4);
const MOVE={
  sine(e){e.x-=(e.v||.105)*free(e);e.y=e.y0+Math.sin(e.t*.045+e.ph)*(e.amp??1.3)},
  dive(e){if(e.st==null){e.x-=.10;e.y=e.y0+Math.sin(e.t*.06)*.3;if(e.x-G.cx<F.hw-7-e.ph*1.2){e.st=0;e.a=Math.PI}}else{const a=aimP(e.x,e.y);if(e.x>G.cx+G.p.x+2.5&&!(e.pk>.1)){let d=a-e.a;d=Math.atan2(Math.sin(d),Math.cos(d));e.a+=clamp(d,-.03,.03)}e.sp=Math.min(G.cx<60?.165:.23,(e.sp||.06)+.004);if(e.pk>.1)e.sp*=.9;e.x+=Math.cos(e.a)*e.sp;e.y+=Math.sin(e.a)*e.sp}},
  gold(e){e.x-=(e.t<140?.075:.055)*free(e);e.y=e.y0+Math.sin(e.t*.03)*1.6},
  balloon(e){const X=G.cx+F.hw*.32;e.x+=clamp((X-e.x)*.008,-.05,.02)-(e.t>900?.06:0);e.y+=Math.sin(e.t*.02)*.006;const sx=e.x-.3,sy=e.y-2.6,want=Math.atan2(G.p.y-sy,G.cx+G.p.x-sx);let d=Math.atan2(Math.sin(want-e.a),Math.cos(want-e.a));e.a=clamp((e.a??-1.9)+clamp(d,-.007,.007)+Math.sin(e.t*.025)*.004,-3.0,-.4);
    const see=Math.abs(d)<.15&&Math.hypot(G.p.y-sy,G.cx+G.p.x-sx)<15&&!G.p.dead&&e.x<G.cx+F.hw;e.see=clamp((e.see||0)+(see?1:-.7),0,48);if(e.cool)e.cool--;if(e.see>=48&&!e.cool){e.cool=420;e.see=0;SND.sfx('alarm');say('들켰습니다','적이 몰려옵니다',90);wave(5,G.p.y>0?4.5:-3.5,'dive',{gap:13,sh:0})}}};

const STEP={
  d(e){MOVE[e.mv](e);if(e.shoot&&e.t==e.shoot&&e.x>G.cx+G.p.x+5&&e.x<G.cx+F.hw){const a=aimP(e.x-.8,e.y);fire(e.x-.8,e.y,a);SND.sfx('eshot')}},
  g(e){MOVE[e.mv](e)},b:e=>MOVE.balloon(e),
  s(e){const on=e.x<G.cx+F.hw-.5;e.nk=lerp(e.nk??.15,on?1:.15,.045);const h=e.up?-1:1,X=e.x+.05,Y=e.y+h*(1.05+e.nk*1.25);e.hx=X;e.hy=Y;let a=aimP(X,Y)-Math.PI;a=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.15,1.15);e.a=lerp(e.a??0,a,.05);if(!on||e.nk<.9||e.x<G.cx-F.hw+2)return;e.c=(e.c||50)+1;const P=LP>1?Z.n>1?114:118:130,k=e.c%P+130-P;if(k==100||k==110||k==120){const A=Math.PI+e.a,x=X+Math.cos(A)*1.7,y=Y+Math.sin(A)*1.7;if(!solid(x,y)){fire(x,y,A,.13);flashAt(x,y,.5);SND.sfx('eshot')}}},
  r(e){e.x+=e.vx;e.y+=e.vy;e.vy-=.0055;e.rot+=.05;if(solid(e.x,e.y+.2)&&e.y<ceilY(e.x)-.5){e.hp=0;e.gone=1;dust(e.x,e.y,.8)}}};

// 맞은 적이 부서질 때
function kill(e){if(e.pk>.18&&G.g.bh&&'dgrwahmfovjzpeq'.includes(e.k)){swallow(e,G.g.bh);return}e.gone=1;G.kills++;addScore(KIND[e.k].pt);const x=e.k=='s'?e.hx:e.x,y=e.k=='s'?e.hy:e.y;
  if(e.k=='r'){dust(x,y,1);SND.sfx('hit');return}boom(x,y,{d:1.05,g:1.25,s:1.5,b:2.3,w:1.1,a:1.8,h:1.05,t:1.8,c:1.5,k:1.5,x:1.3,m:1.9,f:1.1,o:1.8,u:1.3,v:1.1,n:.6,j:1.1,z:1,y:1.5,p:1.3,e:1.5,q:.8}[e.k]);if(Z.slain)Z.slain(e);if(e.k=='s')boom(e.x,e.y+(e.up?-.7:.7),1.1);if(e.k=='b'){boom(e.x+1.5,e.y+.4,1.6);boom(e.x-1.3,e.y-.3,1.7);SND.sfx('big')}if(e.k=='t')cableCut(e);if(e.k=='g')dropItem(x,y,coreItem(e))}

// W는 빨려 들며 늘어난 모양(gravDraw), dim이면 불빛은 그리지 않는다
function drawFoe(e,W,dim){if(!W&&e.pk>.03){const s=e.k=='s',j='sbtcky'.includes(e.k)?.09*e.pk:0,x=s?e.hx??e.x:e.x,y=e.y;W=warp(x+rnd(-j,j),y+rnd(-j,j),e.pa,e.pa,1+(j?.10:.5)*e.pk,1-(j?.05:.24)*e.pk,x,y)}const f=e.fl>0?1:0,put=W?(k,m,...a)=>GFX.put(k,mm(W,m),...a):GFX.put;if(e.k=='d'||e.k=='g'){const m=mm(mm(T(e.x,e.y,e.z||0),RZ(clamp((e.y-(e.py??e.y))*2.2,-.4,.4)+(e.mv=='dive'&&e.st!=null?(e.a-Math.PI)*.6:0))),mm(RY(.42),RX(.10)));e.py=e.y;put(e.k=='g'?M.gold:M.drone,m,f);for(const s of[1,-1])put(M.blade,mm(mm(m,DROT(s)),RY(e.t*.9+s)),f);if(dim)return;const c=e.k=='g'?MINT:RED;GFX.sp(1,0,e.x-.72,e.y,.4+(e.z||0),.55,.55,c[0]*.7,c[1]*.7,c[2]*.7);if(e.core){const x=e.x+.05,y=e.y-1.2,z=e.z||0;orbPut(x,y,z,.56,.05,1,e.t*.03,1.5);coreRing(x,y,1.3,e.t,1.3,z+.5)}else if(e.k=='g')GFX.sp(1,4,e.x,e.y-.2,0,1.5,1.5,.25,.6,.5,.5+.3*Math.sin(e.t*.12))}
  else if(e.k=='s'){const h=e.up?-1:1,B=mm(T(e.x,e.y,-.2),mm(RY(.28),S(1.1,1.1*h,1.1))),n=e.nk*1.25+.05;put(M.sbase,B,f);put(M.sneck,mm(B,mm(T(.05,.98,0),S(1,n/1.1,1))),f);put(M.shead,mm(T(e.hx,e.hy,-.2),mm(RZ(e.a),mm(RY(.28),S(1.1,1.1*h,1.1)))),f);if(dim)return;const k=(e.c||0)%130;if(k>70&&k<121)GFX.sp(1,0,e.hx+Math.cos(Math.PI+e.a)*1.7,e.hy+Math.sin(Math.PI+e.a)*1.7,.3,.5+.4*(k-70)/50,.5+.4*(k-70)/50,RED[0],RED[1],RED[2],(k-70)/50)}
  else if(e.k=='b'){const z=-.6;put(M.ball,mm(T(e.x,e.y,z),mm(RZ(.04+Math.sin(e.t*.02)*.03),mm(RY(.35),S(.92,.92,.92)))),f*.6);const sx=e.x-.3,sy=e.y-2.62;put(M.spot,mm(T(sx,sy,z),RZ(e.a)),f);if(dim)return;const L=7.5,hot=e.see/48,al=e.cool>330;GFX.sp(1,6,sx+Math.cos(e.a)*L,sy+Math.sin(e.a)*L,z+.3,L,2.4,al?.95:.62,al?.12:lerp(.5,.22,hot),al?.08:lerp(.31,.08,hot),.8,e.a);GFX.sp(1,0,sx,sy,z+.4,1.1,1.1,1.9,1.5,.9,.8);GFX.light(sx+Math.cos(e.a)*7,sy+Math.sin(e.a)*7,1,6,3.2,2.5,1.5,2)}
  else if(e.k=='r')put(M.rock,mm(T(e.x,e.y,0),mm(RZ(e.rot),mm(RX(e.rot*.7),S(e.s,e.s,e.s)))),f);
  else DRAW[e.k](e,put,f,dim)}

/* ---- 차단문 : 위아래 잠금 두 개가 함께 꺼져 있어야 열린다 ---- */
const GX=BK1-3,gateNew=open=>({t:0,o:open?1:0,open,l:[[GX-2.1,3.55,1],[GX-2.1,-4.75,0]].map(([x,y,up])=>({x,y,up,h:0,off:open?1e9:0,fl:0}))});
function gateStep(){const g=G.gate;if(g.open){if(g.o<1){g.o=Math.min(1,g.o+.014);if(g.o==1)SND.sfx('clank')}return}if(G.cx<GX-12.1)return;if(!g.t){say('차단문','위아래 잠금을 이어서 끄면 열립니다',200);toast('중력탄을 가운데서 크게 터뜨리면 한꺼번에 끌 수도 있습니다',300)}g.t++;
  for(const l of g.l){if(l.fl)l.fl--;if(l.off)l.off--;else if(g.t%20==0&&l.h>0)l.h-=.5}if(g.ho)g.ho--;if(g.t%260==186){g.hy=g.t%520<260==LP<2?1.5:-1.9;g.ho=62;SND.sfx('clank');for(let i=0;i<2;i++)G.q.push({t:G.t+16+i*19,f:()=>{if(!g.open)foe('d',GX-.1,g.hy,{mv:'sine',y0:g.hy,ph:0,amp:1.5,shoot:i?0:45,em:17})}})}
  if(g.l[0].off&&g.l[1].off||g.t>60*15){g.open=1;g.by=g.t<=60*15;for(const l of g.l){l.off=1e9;boom(l.x,l.y,1)}SND.sfx('gate');shake(14);if(g.by)addScore(2000);say('열렸습니다',g.by?'+2,000':'',90)}}
function gateDraw(){const g=G.gate;if(Math.abs(GX-G.cx)>F.hw+4)return;const lo=-6.3,hi=5.1,md=-.55,k=1-g.o*.93;GFX.put(M.door,mm(T(GX,hi-(hi-md)*k,-.3),S(1,(hi-md)*k,1.5)));GFX.put(M.door,mm(T(GX,lo,-.3),S(1,(md-lo)*k,1.5)));
  if(g.ho>0){const k=Math.min(1,(62-g.ho)/10,g.ho/12);for(const s of[1,-1])GFX.put(M.lid,mm(T(GX-.80,g.hy+.86*s,-.3),RZ(s*(1.5-1.35*k))));GFX.sp(1,0,GX-1.15,g.hy,-.6,1.0*k,.9*k,.26*k,.30*k,.32*k)}
  for(const l of g.l){GFX.put(M.lock,mm(T(l.x,l.y,0),S(1,l.up?-1:1,1)),l.fl?.8:0);const off=l.off>0,b=Math.max(0,l.h)/6,c=off?MINT:[1,.10+b*.5,.20];GFX.put(M.eye,mm(T(l.x,l.y,.1),RY(G.t*.02)),l.fl?.6:0,c[0],c[1],c[2]);GFX.sp(1,0,l.x,l.y,.6,1.1+b*.4,1.1+b*.4,c[0]*.7,c[1]*.7,c[2]*.7);GFX.light(l.x-.5,l.y,1.4,6,c[0]*3,c[1]*3,c[2]*3,3);if(off&&l.off<1e6)ringTime(l.x,l.y,l.off/240)}}
const ringTime=(x,y,k)=>{const n=20;for(let i=0;i<n*k;i++){const a=1.57-i/n*TAU;GFX.sp(2,0,x+Math.cos(a)*1.05,y+Math.sin(a)*1.05,.6,.2,.2,MINT[0]*2,MINT[1]*2,MINT[2]*2)}};

/* ---- 굴착 포대 「7호」 ---- */
const BHP=520,TUR=[[5.0,.10,.95],[7.0,.98,.9],[4.0,1.95,.82]];
const bossNew=()=>({hp:BHP,max:BHP,x:F.hw+14,y:-.35,home:F.hw-13.4,t:0,ai:'in',at:0,op:0,sp:.02,spin:0,fl:0,n:0,ta:[.3,.12,-.1],rec:[0,0,0]});
const bossM=b=>mm(T(G.cx+b.x+(b.jx||0),b.y+(b.jy||0),-3.6),mm(RZ(-.03),mm(RY(.60),S(1.06,1.06,1.06))));
// 깊이가 있는 점을 싸움 면(z=0) 위에 보이는 자리로 옮긴다
const flat=p=>{const k=37.6/(37.6-p[2]);return[G.cx+(p[0]-G.cx)*k,1.35+(p[1]-1.35)*k]};
const NEXT=['volley','zones','charge','open','volley','drones','zones','open','zones','charge','open'];
function bossStep(){const b=G.boss,m=bossM(b);b.t++;b.at++;if(b.fl)b.fl--;b.spin+=b.sp;const rage=b.hp<b.max*RG(.45),co=flat(tp(m,[-.7,0,0]));b.cx=co[0];b.cy=co[1];b.jx=b.jy=0;const go=a=>{b.ai=a;b.at=0},next=()=>go(NEXT[b.n++%NEXT.length]);
  TUR.forEach(([x,a,s],i)=>{const h=tp(m,[x,Math.cos(a+.16)*BR*.93+.7,Math.sin(a+.16)*BR*.93]),f=flat(h);b.tp=b.tp||[];b.tp[i]=f;let w=aimP(f[0],f[1])-Math.PI;w=-clamp(Math.atan2(Math.sin(w),Math.cos(w)),-.7,.9);b.ta[i]=lerp(b.ta[i],w,.04);if(b.rec[i])b.rec[i]--});
  const shotT=(i,n=1,sp=.12)=>{const f=b.tp[i],A=Math.PI-b.ta[i],x=f[0]+Math.cos(A)*3,y=f[1]+Math.sin(A)*3;for(let k=0;k<n;k++)fire(x,y,A+(k-(n-1)/2)*.22,sp);flashAt(x,y,.9);b.rec[i]=10;SND.sfx('cannon')};
  const want={in:0,volley:0,zones:0,drones:0,charge:0,open:1,dead:1}[b.ai],o0=b.op;b.op=clamp(b.op+(want?.025:-.035));if(o0==0&&b.op>0&&b.ai=='open')SND.sfx('vent');
  if(G.p.dead&&b.ai!='dead'&&b.ai!='in'){b.sp=lerp(b.sp,.02,.05);if(b.ai=='charge')go('back');}
  switch(b.ai){
   case'in':{const k=sst(0,150,b.at);b.x=lerp(F.hw+14,b.home,k);b.sp=.05;if(b.at<150){shake(5);if(b.at%3==0)dust(G.cx+b.x-3.5,rnd(-6.5,5),1.4);if(b.at%7==0)rockP(G.cx+b.x-3,rnd(-4,6))}else if(b.at>210)next();break}
   case'volley':{b.sp=lerp(b.sp,.02,.05);const R=rage?28:36;if(b.at>30&&b.at<200&&b.at%R==0){const i=(b.at/R|0)%3;shotT(i,rage?3:2)}if(b.at>240)next();break}
   case'zones':{if(b.at==20)SND.sfx('mort');for(const[t,d]of rage?[[20,0],[48,5],[76,-5],[110,0],[136,3]]:[[20,0],[62,4],[104,-3]])if(b.at==t){G.zn.push({x:clamp(G.p.x+d,-F.hw+2,b.home-6),t:0});b.rec[0]=b.rec[2]=10;const f=b.tp[0];flashAt(f[0]-2,f[1]+1.6,1)}if(rage&&b.at%70==60)shotT(1,2);if(b.at>210)next();break}
   case'drones':{if(b.at==20)for(let i=0;i<5;i++)G.q.push({t:G.t+i*20,f:()=>{const f=b.tp[i%2?2:0];foe('d',f[0],f[1],{mv:'dive',st:0,a:i%2?-2.4:2.4,ph:0})}});if(b.at>190)next();break}
   case'charge':{const w=70,a=b.at;if(a==1){SND.sfx('horn');toast('돌격합니다. 왼쪽으로 물러나세요',90)}if(a<w){b.sp=lerp(b.sp,.22,.04);b.jx=rnd(-.10,.10);b.jy=rnd(-.08,.08);b.x=b.home+sst(0,w,a)*1.2;if(a%5==0)dust(G.cx+b.x-3,rnd(-6,-3),1)}else if(a<w+34){const k=(a-w)/34;b.x=lerp(b.home+1.2,b.home-(F.hw*.42),k*k*(3-2*k));shake(6);if(a%2==0)dust(G.cx+b.x-3,rnd(-7,-4),1.5)}
      else if(a<w+74){shake(4);if((a-w-34)%(rage?6:8)==0){const s=rnd(.55,1);foe('r',b.cx-1.2,b.cy+rnd(-3,3.5),{vx:-rnd(.12,.27),vy:rnd(.10,.25),s,r:s*.85});SND.sfx('grind')}}else if(a<w+170){b.sp=lerp(b.sp,.02,.03);b.x=lerp(b.home-F.hw*.42,b.home,sst(w+74,w+170,a))}else next();break}
   case'back':{b.x=lerp(b.x,b.home,.04);if(b.at>90)next();break}
   case'open':{b.sp=lerp(b.sp,.006,.05);b.y=.05+Math.sin(b.at*.018-.56)*.76;const L=rage?430:400;if(b.at==1)say('','노심이 열렸습니다',80);
      for(const t of rage?[90,170,330]:[110,230,340])if(b.at==t){const n=rage?9:7;for(let i=0;i<n;i++)fire(b.cx-.6,b.cy,Math.PI+(i-(n-1)/2)*.30,.095);SND.sfx('ring')}
      if(rage){const a=b.at-215;if(a==0)SND.sfx('beamup');b.beam=a>=0&&a<150?a:0;if(a==70)SND.sfx('beam');if(a>70&&a<140){shake(3);if(!G.p.dead&&G.cx+G.p.x<b.cx&&Math.abs(G.p.y-b.cy)<.9)hurt()}}
      if(b.at>L){b.beam=0;b.y0=b.y;next()}break}
   case'dead':bossDead(b);return}
  if(b.ai!='open')b.y=lerp(b.y,-.35,.03);
  // 굴착판에 닿으면 부서진다
  if(!G.p.dead&&b.ai!='in'&&frontX(b,G.p.y)<G.cx+G.p.x+.3)hurt();
  if(b.x<b.home-2&&G.p.dead!=1&&b.ai=='in')G.p.x=Math.min(G.p.x,b.x-6)}
// 굴착판의 앞면. 가운데는 노심까지 들어간다
const frontX=(b,y)=>{const c=flat(tp(bossM(b),[0,0,0])),k=(y-c[1])/5.75;return Math.abs(k)>1?1e9:c[0]-2.1*Math.sqrt(1-k*k)-.35};
// 탄이 보스에 닿았나. 닿았으면 깎인 양을 돌려준다
function bossHit(s){const b=G.boss;if(!b||b.ai=='dead')return 0;if(b.op>.6&&Math.hypot(s.x-b.cx,(s.y-b.cy))<1.45+s.r)return 1;const f=frontX(b,s.y);if(s.x+s.r<f)return 0;if(b.op>.6&&Math.abs(s.y-b.cy)<1.3+s.r*.5)return s.x>b.cx-1.2?1:0;return s.x>f?.15:0}
function bossDmg(d,x,y){const b=G.boss;if(b.ai=='in')return;b.hp-=d;b.fl=2;addScore(Math.round(d*10));if(b.hp<=0&&b.ai!='dead'){b.hp=0;b.ai='dead';b.at=0;b.beam=0;G.g.bh=G.g.orb=null;G.eb=[];G.zn=[];G.q=[];for(const e of G.es){boom(e.x,e.y,.9);e.gone=1}SND.play(null);SND.sfx('big');G.p.inv=1e9;addScore(20000)}}
function bossDead(b){const t=b.at;b.sp=lerp(b.sp,0,.015);if(t<170){shake(t<120?6:3);if(t%9==0){const a=rnd(0,TAU),d=rnd(0,5);boom(b.cx+Math.cos(a)*d*.8+1.5,b.cy+Math.sin(a)*d,rnd(.9,1.9))}if(t%30==0)SND.sfx('big')}b.y=lerp(b.y,-.9,.01);b.calm=sst(200,300,t);
  if(t==215){SND.sfx('ack');SND.play('peace')}if(t==235)talk('굴착 7호','종전 명령 확인.');if(t==345)talk('굴착 7호','작업을 종료합니다.');if(t==455)talk('','109,582일 만에 참호가 조용해졌습니다.');if(t==610)over(1)}
function bossDraw(){const b=G.boss,m=bossM(b),cm=b.calm||0,B=mm(m,RX(.16)),f=b.fl&&b.op>.6?.35:0;GFX.put(M.bbody,B);const gy=-7.42,gm=mm(T(G.cx+b.x,gy,-3.6),mm(RY(.60),S(1.06,1.06,1.06)));for(const z of[3.3,-3.3]){GFX.put(M.btrk,mm(gm,T(0,0,z)));const top=(b.y+(b.jy||0)-gy)/1.06-4.45;for(const x of[5.2,10.6])GFX.put(M.bleg,mm(gm,mm(T(x,1.6,z*.94),S(1,Math.max(.1,top-1.6-(x-5)*.03),1))))}GFX.put(M.bcut,mm(m,RX(b.spin)));const o=sst(0,1,b.op);for(let k=0;k<6;k++)GFX.put(M.bpet,mm(m,mm(RX(k/6*TAU+.16+b.spin*.3),mm(T(-.72,1.86,0),RZ(-1.55*o)))),b.fl&&!f?.25:0);
  const hot=[1,.36,.07],pu=.85+.15*Math.sin(b.t*.12),c=hot.map((v,i)=>lerp(v,MINT[i]*.8,cm)*(lerp(.35,1,o)*pu)),q=tp(m,[lerp(.55,-.12,o),0,0]);GFX.put(M.bcore,mm(m,mm(T(lerp(.55,-.12,o),0,0),RX(b.t*.01))),f*1.5,c[0],c[1],c[2]);
  GFX.sp(1,0,q[0]-.4,q[1],q[2]+1.2,4.6*o+1,4.6*o+1,c[0]*.8,c[1]*.8,c[2]*.8,o);GFX.light(q[0]-2,q[1],q[2]+2.4,16,c[0]*9*o,c[1]*9*o,c[2]*9*o,9);
  TUR.forEach(([x,a,s],i)=>{const t=mm(B,mm(mm(T(x,Math.cos(a)*BR*.93,Math.sin(a)*BR*.93),RX(a)),S(s,s,s)));GFX.put(M.tbase,t);GFX.put(M.tgun,mm(t,mm(T(-.8+b.rec[i]*.05,.72,0),RZ(-b.ta[i]*(cm?1-cm*1.6:1)))))});
  if(cm<.4)for(const[x,z]of[[9.2,1.2],[10.4,1.9]]){const p=tp(B,[x,7.3,z]);GFX.sp(1,5,p[0]+.1,p[1]+.6,p[2],.8,1.35,1,1,1,.95-cm*2,Math.sin(b.t*.09+x)*.12,b.t*.035+x);GFX.sp(1,0,p[0],p[1]+.4,p[2],2.4,2.4,.9,.4,.12,1-cm*2);if(b.t%9==0)part({t:2,L:0,x:p[0]+.6,y:p[1]+1.6,z:p[2]-.5,vx:.035,vy:.05,n:80,s0:.9,s1:2.6,c:[.09,.08,.075],a:.7})}
  if(b.beam){const a=b.beam,L=(b.cx-(G.cx-F.hw-2))/2,x=b.cx-L;if(a<70){GFX.sp(2,3,x,b.cy,.3,L*2,.05+a/70*.05,2.2,.5,.2,.4+.6*(a%10>4)+a/140);GFX.sp(1,0,b.cx-.6,b.cy,1,1+a/50,1+a/50,1.6,.7,.25)}else if(a<146){const w=a<76?(a-70)/6:a>138?(146-a)/8:1;GFX.sp(2,12,x,b.cy,.3,L,1.35*w,1,.36,.08,1,0,.3);GFX.sp(1,0,b.cx-1,b.cy,1,3.4*w,3.4*w,1.6,.7,.25);GFX.light(x+4,b.cy,1.5,12,7,2.6,.7,8)}}}

// 1구역의 물결표와 감시포, 다시 시작하는 곳은 trench.js에 있다
Object.assign(STG[1],{gate:1,song:['trench','dig'],B:{name:'굴착 포대 「7호」',sub:'교전 109,582일째 작업 중',open:'노심 노출',new:bossNew,step:bossStep,draw:bossDraw,hit:bossHit,front:frontX}});
