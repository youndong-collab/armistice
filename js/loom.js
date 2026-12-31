'use strict';
/* 종전 이후 : 4구역의 보스, 직조기 「베틀」. 궤도 승강기의 줄을 짜던 거미 모양 기계다.
   실을 건다(붉은 선 다음에 팽팽해진다. 노란 고리를 쏘면 끊어진다) / 다리로 찌른다(붉은 기둥) / 실거미를 내린다 / 실패를 드러낸다.
   앞다리의 노란 관절을 부수면 그쪽 다리로는 더 찌르지 못한다 : 0 위쪽 앞다리, 1 아래쪽 앞다리 */
const B4S=['weave','stab','brood','make','weave','stab','make'],KNHP=64,L4U=5.4,L4L=6.6;
// 다리 : 몸통에 붙은 자리, 발이 줄을 잡은 자리, 무릎이 꺾이는 쪽, 앞뒤 깊이
const LEG4=[{h:[-.3,1.3,1.7],f:[-8.2,3.8],s:-1,z:1.7},{h:[-.2,-1.3,1.7],f:[-7.8,-4.6],s:1,z:1.7},{h:[1.0,1.7,1.6],f:[-3.8,9.4],s:-1,z:1.4},{h:[1.0,-1.7,1.6],f:[-3.4,-9.8],s:1,z:1.4},{h:[2.2,1.4,1.2],f:[10.5,3.8],s:1,z:1.0},{h:[2.2,-1.4,1.2],f:[10.8,-4.4],s:-1,z:1.0},{h:[.2,1.3,-1.8],f:[-5.2,7.4],s:-1,z:-2.2},{h:[.3,-1.3,-1.8],f:[-4.8,-7.8],s:1,z:-2.2},{h:[2.0,1.2,-1.8],f:[8.0,8.2],s:1,z:-2.2},{h:[2.0,-1.2,-1.8],f:[8.2,-8.8],s:-1,z:-2.2}];
const b4M=b=>mm(T(G.cx+b.x,b.y,-2.6),mm(RZ(b.rl||0),RY(.40)));
const b4New=()=>({hp:760,max:760,x:F.hw-8.2,y:19,home:F.hw-8.2,t:0,ai:'in',at:0,op:0,fl:0,n:0,k:0,rl:0,kn:[0,1].map(()=>({hp:KNHP,off:0,fl:0,x:99,y:99})),up:[0,0],lg:[]});
const b4Front=b=>b.cx-1.5;
function b4Leg(b){const m=b4M(b),X=G.cx+b.x;b.lg=LEG4.map((l,i)=>{const h=tp(m,l.h),u=i<2?b.up[i]:0,go=b.go||0,fx=X+lerp(l.f[0],i<2?l.f[0]+2.4:l.f[0],u)+go*l.f[0]*.25,fy=l.f[1]+b.y*.30+(i%2?-1:1)*u*7-go*(i%2?-1:1)*Math.abs(l.f[1])*.55+Math.sin(b.t*.02+i*1.9)*.12;let dx=fx-h[0],dy=fy-h[1],d=Math.hypot(dx,dy);const D=Math.min(d,L4U+L4L-.05),a=Math.atan2(dy,dx),c=clamp((L4U*L4U+D*D-L4L*L4L)/(2*L4U*D),-1,1),A=a+l.s*Math.acos(c),kx=h[0]+Math.cos(A)*L4U,ky=h[1]+Math.sin(A)*L4U,B=Math.atan2(h[1]+Math.sin(a)*D-ky,h[0]+Math.cos(a)*D-kx),z=(h[2]+l.z-2.6)/2;return{h:[h[0],h[1],z],A,k:[kx,ky,z],B}});
  b.kn.forEach((k,i)=>{const f=flat(b.lg[i].k);k.x=f[0];k.y=f[1];if(k.fl)k.fl--})}
function kneeHit(b,i,d,x,y){const k=b.kn[i];if(k.off)return;k.hp-=d;k.fl=3;sparks(x,y,3,[2.4,2.2,1.6],.14);SND.sfx('hit');if(k.hp<=0){k.off=1;boom(k.x,k.y,1.5);shake(9);SND.sfx('snap');addScore(2000);toast(b.kn.every(k=>k.off)?'앞다리를 모두 부쉈습니다. 더는 찌르지 못합니다':(i?'아래쪽':'위쪽')+' 앞다리를 부쉈습니다. 그쪽으로는 찌르지 못합니다',190)}}
const gunC=(b,n,sp=.105,w=.24)=>{const x=b.cx-.6,y=b.cy+2.1,A=aimP(x,y);for(let i=0;i<n;i++)fire(x,y,A+(i-(n-1)/2)*w,sp);flashAt(x,y,.8);SND.sfx('cannon')};
// 실의 무늬 : 언제나 지나갈 틈이 있다. 매듭은 오른쪽에 있어 쏘아 끊을 수도 있다
const WVW=74,weave=(b,k)=>{const L=G.cx-F.hw-1,R=b.cx-1.3,p=G.p,o={w:WVW,life:130},add=(x0,y0,x1,y1,n)=>thread(x0,y0,x1,y1,n,o);
  if(k=='lane'){const y=clamp(p.y,-4.4,5);add(L,y,R,y,.62);add(L,y>0?y-5.4:y+5.4,R,y>0?y-5.4:y+5.4,.72)}
  if(k=='fan'){for(const[y,n]of[[-7.4,.60],[-1.9+clamp(p.y*.3,-1,1),.70],[4.6,.60]])add(L,y,R,b.cy*.6+y*.18,n)}
  if(k=='cross'){add(L,8.4,R,-5.6,.68);add(L,-8.4,R,5.6,.68)}
  if(k=='cols'){const x=G.cx+clamp(p.x,-F.hw+5.6,4);add(x-3.6,10.8,x-3.6,-10.8,.45);add(x+3.6,10.8,x+3.6,-10.8,.55)}};
function b4Step(){const b=G.boss,p=G.p,rage=b.hp<b.max*RG(.45);b.t++;b.at++;if(b.fl)b.fl--;
  if(b.ai!='dead'){const wy=b.ai=='in'?lerp(19,0,sst(0,190,b.at)):Math.sin(b.t*.013)*1.5;b.y=lerp(b.y,wy,b.ai=='in'?1:.03);b.x=b.home+Math.sin(b.t*.009)*.25;b.rl=Math.sin(b.t*.019)*.03}
  const m=b4M(b),co=flat(tp(m,[-1.3,0,0]));b.cx=co[0];b.cy=co[1];b4Leg(b);
  const go=a=>{b.ai=a;b.at=0},next=()=>{let a=B4S[b.n++%B4S.length];if(a=='stab'&&b.kn.every(k=>k.off))a='brood';go(a)},t=b.at,o0=b.op,sp=x=>clamp(x,-F.hw+2.2,b.cx-G.cx-4);
  b.op=clamp(b.op+(b.ai=='make'||b.ai=='dead'?.022:-.03));if(!o0&&b.op&&b.ai=='make')SND.sfx('vent');b.up.forEach((u,i)=>b.up[i]=lerp(u,b.ai=='stab'&&t<250&&!b.kn[i].off?1:0,.05));
  switch(b.ai){
   case'in':{if(t==16)SND.sfx('horn');if(t<190){shake(2.5);if(t%22==0)SND.sfx('clank')}if(t>230)next();break}
   case'weave':{if(t==1&&!b.s1){b.s1=1;toast('붉은 선에서 벗어나거나, 노란 고리를 쏘아 끊으세요',180)}b.wv=b.wv||0;const L=rage?[14,150,286]:[14,200],P=rage?['lane','cols','fan','cross','lane','fan']:['lane','fan','cross','fan'],i=L.indexOf(t);if(i>=0){weave(b,P[b.wv++%P.length]);SND.sfx('reel')}if((rage?[118,254,390]:[126,312]).includes(t)&&!p.dead)gunC(b,3);if(t>(rage?470:400))next();break}
   case'stab':{if(t==1&&!b.s2){b.s2=1;toast('앞다리의 노란 관절을 부수면 찌르지 못합니다',180)}const L=rage?[14,56,98,140,182]:[14,66,118,170],i=L.indexOf(t);if(i>=0){const x=sp(p.x+[0,3,-3,0,0][i]),s=[0,1,0,1,0][i];const k=b.kn[s].off?1-s:s;if(!b.kn[k].off)stab(x,k,k?5.2:-5.4);if(rage&&i==2&&!b.kn[1-k].off)stab(sp(x+6),1-k,k?-5.4:5.2,14)}if((rage?[120,230]:[210]).includes(t)&&!p.dead)gunC(b,3);if(t>(rage?300:290))next();break}
   case'brood':{const L=rage?[[-.62,3.4],[-.22,-1.6],[.14,2.4],[-.42,.4]]:[[-.56,3],[-.12,-1.4],[.2,3.2]];if(t==12)L.forEach(([x,y],i)=>spid(x*F.hw,y,i*34));if(t==170)pairZ(clamp(p.y,-3,3),2.6,{x:b.cx-1,va:rage?.012:0});if(rage&&t==240)pairZ(clamp(-p.y,-3,3),2.4,{x:b.cx-1});if(t>330)next();break}
   case'make':{const L=rage?440:410,k=b.k%3;if(t==1)say('','실패가 드러났습니다',90);if(k==0&&(t==90||t==230))spid((t==90?-.5:-.1)*F.hw,t==90?3:-1.6);if(k==1&&(t==100||t==250))for(const s of[0,1])if(!b.kn[s].off&&(rage||s==(t==100?0:1)))stab(sp(p.x+(s?2.6:0)),s,s?4.4:-4.8);if(k==2&&t==110)pairZ(0,2.6,{x:b.cx-1,va:.01});
      for(const q of rage?[130,250,360]:[170,270,360])if(t==q){const n=rage?8:7;for(let i=0;i<n;i++)fire(b.cx-.5,b.cy,Math.PI+(i-(n-1)/2)*.31,.092);SND.sfx('ring')}if(t>L){b.k++;next()}break}
   case'dead':b4Dead(b);return}
  const w=b4Front(b)-G.cx-.9;if(p.x>w)p.x=w}
function b4Hit(s){const b=G.boss;if(!b||b.ai=='dead'||b.cx==null)return 0;for(let i=0;i<2;i++){const k=b.kn[i];if(!k.off&&Math.hypot(s.x-k.x,s.y-k.y)<1.0+s.r&&!(s.hit&&s.hit.includes(k))){kneeHit(b,i,s.d,s.x,s.y);return-1}}
  if(Math.abs(s.y-b.cy)>2.7)return 0;if(b.op>.6&&Math.abs(s.y-b.cy)<1.45+s.r*.5)return s.x>b.cx-1.1?1:0;return s.x+s.r>b.cx-1.4?.12:0}
const b4Blast=(x,y,R,d)=>{const b=G.boss;b.kn.forEach((k,i)=>{if(!k.off&&Math.hypot(k.x-x,k.y-y)<R+.8)kneeHit(b,i,d,k.x,k.y)})};
function b4Dead(b){const t=b.at;if(t==1){for(const h of G.th)cutTh(h,1);G.lg=[];for(const e of G.es)if(e.k=='j'||e.k=='z'){e.hp=0;kill(e)}SND.sfx('snap')}b.up=[0,0];if(t<170){shake(t<120?6:3);if(t%9==0)boom(b.cx+rnd(-.5,8),b.y+rnd(-3.4,3.8),rnd(.9,1.8));if(t%30==0)SND.sfx('big')}b.calm=sst(200,330,t);
  // 줄을 쥐고 있던 다리를 하나씩 놓고 천천히 가라앉는다
  b.go=sst(250,430,t)*.55;b.y-=.007*sst(260,420,t);b.rl=lerp(b.rl,-.10*sst(260,560,t),.02);
  if(t==215){SND.sfx('ack');SND.play('peace')}if(t==235)talk('직조기 「베틀」','종전 명령 확인. 실을 놓습니다.');if(t==375)talk('직조기 「베틀」','이제 끊어져도 괜찮습니다.');if(t==485)talk('','굵은 줄 하나가 남아 있습니다. 그 끝이 지휘소입니다.');if(t==640)over(1)}

function b4Draw(){const b=G.boss;if(b.cx==null||!b.lg.length)return;const m=b4M(b),cm=b.calm||0,o=sst(0,1,b.op),f=b.fl&&b.op>.6?.35:0;GFX.put(M.b4,m);for(const s of[1,-1])GFX.put(M.b4jaw,mm(m,mm(S(1,s,1),mm(T(-1.35,1.75,0),RZ(-o*1.75)))),b.fl&&!f?.25:0);
  // 실패 : 실이 감긴 통이 돈다
  const hot=[1,.74,.36],pu=.85+.15*Math.sin(b.t*.10),c=hot.map((v,i)=>lerp(v,MINT[i]*.8,cm)*lerp(.30,1,o)*pu),q=tp(m,[-.9,0,0]);GFX.put(M.b4core,mm(m,mm(T(-.35,0,0),RZ(b.t*.05*(1-cm)))),f*1.5,c[0],c[1],c[2]);GFX.sp(1,0,q[0]-.4,q[1],q[2]+1.4,3.9*o+.4,3.9*o+.4,c[0]*.5,c[1]*.5,c[2]*.5,o);GFX.light(q[0]-3,q[1],q[2]+3,15,c[0]*8*o,c[1]*8*o,c[2]*8*o,9);
  GFX.light(G.cx+b.x-3,b.y+6,6,16,1.9,2.1,2.3,8);GFX.light(G.cx+b.x+6,b.y+2,7,14,1.2,1.4,1.6,7);
  // 다리. 부서진 앞다리는 무릎 아래가 없다
  b.lg.forEach((l,i)=>{const k=i<2?b.kn[i]:null,fl=k&&k.fl?.7:0;GFX.put(M.b4u,mm(T(...l.h),RZ(l.A)),fl);if(!(k&&k.off))GFX.put(M.b4l,mm(T(...l.k),RZ(l.B)),fl);else if(b.t%9==0&&cm<.5)part({t:2,L:0,x:l.k[0],y:l.k[1],z:l.k[2],vy:.02,n:46,s0:.3,s1:1.0,c:[.10,.11,.11],a:.7});if(k&&!k.off&&b.ai!='dead'){const u=.75+.25*Math.sin(b.t*.12+i);GFX.sp(1,4,k.x,k.y,.7,1.35,1.35,GOLD[0]*u,GOLD[1]*u,GOLD[2]*u);GFX.sp(1,0,k.x,k.y,.6,.9,.9,GOLD[0]*.35,GOLD[1]*.35,GOLD[2]*.35)}});
  // 눈
  const e=b.ai=='make'?1.3:.8;for(const[x,y,z,s]of[[-1.75,2.05,.95,.75],[-1.75,2.05,-.75,.7],[-1.35,2.62,.35,.5]]){const p=tp(m,[x,y,z]);GFX.sp(1,0,p[0]-.2,p[1],p[2]+.6,s*e*1.5,s*e*1.3,RED[0]*e,RED[1]*e,RED[2]*e)}
  if(b.hp<b.max*.45&&cm<.4&&b.t%8==0){const e=tp(m,[rnd(3,9),3,rnd(-2,2)]);part({t:2,L:0,x:e[0],y:e[1],z:e[2],vx:rnd(-.02,.02),vy:.03,n:70,s0:.8,s1:2.4,c:[.09,.09,.09],a:.7})}}

const K4={body:'#7f8680',body2:'#5c6462',low:'#43302a',frame:'#8a7434'};
const b4Of=b=>{// 가슴 : 앞이 뚫린 통. 안에 실패가 들어 있다
  b.p(K4.body2,.5,.5,0,1).lathe([[-1.35,1.62],[-1.45,1.80],[-1.1,2.35],[.2,2.72],[1.7,2.6],[2.7,1.75]],28);b.p('#14191b',.9,.1).lathe([[-1.35,1.62],[.6,1.5],[.6,0]],24);b.p(C.haz,.55,.35,0,9).lathe([[-1.02,2.42],[-1.02,2.45],[-.62,2.55],[-.62,2.52]],28);b.p(C.dk,.5,.6,0,2).lathe([[2.5,1.8],[2.9,1.35],[3.5,1.3],[3.9,1.7]],20);
  // 배 : 실을 감아 둔 큰 통
  b.in(3.6,.1,0,0,0,.16,1,b=>{b.p(K4.body,.55,.35,0,1).lathe([[0,1.5],[.7,2.7],[1.9,3.35],[2.0,3.35]],30);b.p(K4.body,.55,.35,0,1).lathe([[5.4,3.5],[6.6,3.2],[8.0,2.2],[8.8,1.1],[9.0,0]],30);b.p('#9aa3a4',.35,.8,0,2);const P=[[2.0,3.2]];for(let i=0;i<9;i++){const x=2.1+i*.36;P.push([x+.03,3.2],[x+.18,3.52],[x+.33,3.2])}P.push([5.4,3.2]);b.lathe(P,30);b.p(K4.low,.6,.4,0,1);for(const x of[1.95,5.36])b.lathe([[x-.16,3.3],[x-.16,3.86],[x+.16,3.86],[x+.16,3.3]],30);
    b.p(K4.body2,.55,.45,0,2);for(let i=0;i<8;i++)b.in(3.66,0,0,i*TAU/8,0,0,1,b=>b.in(0,3.68,0,0,0,0,1,b=>b.bx(3.5,.22,.34)));b.in(6.9,.6,2.62,-.22,.42,0,1,b=>b.decal(3.0,.72,DEC4.loom));b.p(C.dk,.5,.6);for(const[y,z]of[[.5,0],[-.4,.5],[-.4,-.5]])b.in(9.0,y,z,0,0,0,1,b=>b.lathe([[-.4,.30],[.7,.18],[.7,0]],10))});
  // 베틀의 틀 : 가슴 위에 선 바디살
  b.in(.6,2.4,0,0,0,.10,1,b=>{b.p(K4.frame,.6,.4,0,1);for(const z of[-1.7,1.7])b.in(0,1.5,z,0,0,0,1,b=>b.box(.5,3.2,.34,.05));for(const y of[.35,3.05])b.in(0,y,0,0,0,0,1,b=>b.box(.62,.42,3.9,.06));b.p('#a9b0ab',.3,.85);for(let i=0;i<13;i++)b.in(0,1.7,-1.4+i*.233,0,0,0,1,b=>b.bx(.22,2.4,.06,1))});b.in(.8,-2.45,0,0,0,-.1,1,b=>{b.p(K4.low,.6,.4,0,1).box(1.8,.5,2.6,.08);b.p(C.steel,.4,.75,0,2);for(const z of[-.8,0,.8])b.in(-.2,-.5,z,0,0,-R90,1,b=>b.lathe([[-.3,.16],[.55,.13],[.6,0]],8))});
  // 머리 : 이마판과 눈
  b.p(K4.body,.5,.4,0,1).in(-1.05,2.35,0,0,0,.42,1,b=>b.prism([[-.95,-.32],[-.6,.42],[.9,.50],[1.1,-.32]],3.4,.12));b.p(RED,.3,0,4.6,5);for(const[y,z,w]of[[2.08,.95,.62],[2.08,0,.62],[2.08,-.95,.62],[2.58,.48,.34],[2.58,-.48,.34]])b.in(-1.86+(y>2.3?.36:0),y,z,0,0,.42,1,b=>b.bx(.10,.17,w,1));
  // 다리가 붙는 자리
  b.p(C.dk,.5,.65,0,2);for(const l of LEG4.slice(0,10))b.in(...l.h,0,0,0,1,b=>b.ball(.78,12,8))};
Object.assign(M,{b4:new Mesh(1,b4Of,{st:4}),
  b4jaw:new Mesh(2,b=>{b.p(K4.body,.5,.4,0,1).in(-.12,-.88,0,0,0,.05,1,b=>{b.box(.46,1.72,2.7,.08);b.p(K4.low,.6,.4,0,1).in(-.24,-.3,0,0,0,0,1,b=>b.bx(.06,.34,2.6,1));b.p(C.steel,.4,.8,0,2);for(const z of[-.9,-.3,.3,.9])b.in(-.12,-1.0,z,0,0,-R90-.25,1,b=>b.lathe([[-.2,.16],[.3,.11],[.55,0]],8))})},{st:4}),
  b4core:new Mesh(1,b=>b.in(0,0,0,0,R90,0,1,b=>{const P=[[-1.2,.5]];for(let i=0;i<8;i++){const x=-1.15+i*.288;P.push([x,1.02],[x+.144,1.20],[x+.27,1.02])}P.push([1.2,.5]);b.p([1,1,1],.35,0,1.5,5).lathe(P,18);b.p(C.dk,.5,.6,0,2);for(const s of[-1,1])b.lathe([[s*1.25-.08,0],[s*1.25-.08,1.42],[s*1.25+.08,1.42],[s*1.25+.08,0]],18);for(let i=0;i<3;i++)b.in(0,0,0,i*TAU/3,0,0,1,b=>b.in(0,1.22,0,0,0,0,1,b=>b.bx(2.4,.10,.16)))}),{st:4}),
  b4u:new Mesh(10,b=>{b.p(K4.body2,.5,.5,0,1).lathe([[0,.40],[.5,.62],[2.4,.56],[4.5,.40],[5.0,.40]],12);b.p(K4.body,.5,.4,0,1).in(1.9,.42,0,0,0,-.05,1,b=>b.box(3.0,.5,.9,.1));b.p(C.haz,.55,.4,0,9).lathe([[4.0,.46],[4.0,.49],[4.6,.45],[4.6,.42]],12);b.p(C.steel,.4,.8,0,2).in(L4U,0,0,0,R90,0,1,b=>b.lathe([[-.62,0],[-.62,.6],[-.5,.72],[.5,.72],[.62,.6],[.62,0]],14))},{st:4}),
  b4l:new Mesh(10,b=>{b.p(K4.body2,.5,.5,0,1).lathe([[0,.42],[.6,.56],[1.6,.46],[4.4,.26]],10);b.p(K4.body,.5,.4,0,1).in(1.5,.34,0,0,0,-.08,1,b=>b.box(2.2,.36,.66,.08));b.p('#a9ada6',.32,.85).lathe([[4.3,.30],[4.6,.24],[6.2,.10],[6.6,0]],8);b.p(C.dk,.5,.6,0,2);b.tube([[.2,-.5,.2],[1.8,-.62,.2],[3.8,-.34,.1]],.07,4)},{st:4})});
S4.B={name:'직조기 「베틀」',sub:'끊어진 줄을 109,580일째 잇는 중',open:'실패 노출',new:b4New,step:b4Step,draw:b4Draw,hit:b4Hit,front:b4Front,blast:b4Blast};
