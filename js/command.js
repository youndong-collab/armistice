'use strict';
/* 종전 이후 : 마지막 보스 「사령 장치」. 300년째 같은 명령을 되풀이하는 기계다. 벽에 붙어 움직이지 않고, 눈만 기둥을 오르내린다.
   봉쇄(서랍장이 내리꽂힌다) / 출격(옛 전령기가 짝지어 달려든다) / 중력 반전(의자가 떨어진다) / 소각(눈에서 열선. 겨눈 뒤 멈추면 그 줄을 태운다) / 재확인(눈을 연다).
   체력이 75%, 42% 아래로 내려가면 명령을 갱신한다 : 단자를 다시 잇고, 공격이 겹쳐 온다(b.pz 0, 1, 2).
   노란 고리 둘을 부수면 15초 동안 그 명령을 내리지 못하고 다른 명령을 더 세게 내린다 : 0 위쪽 중력 단자, 1 아래쪽 봉쇄 단자 */
const B5S=[['lock','sort','read','burn','flip','read'],['burn','lock','sort','read','flip','burn','read'],['burn','lock','read','flip','sort','burn','read']],TMHP=100,TMR=900,TM5=[[-1.5,5.7,1.5],[-1.5,-5.0,1.5]];
const b5M=b=>mm(T(G.cx+b.x,0,-2.6),RY(.40));
const b5New=()=>({hp:700,max:700,x:F.hw+13,home:F.hw-6.6,ey:0,t:0,ai:'in',at:0,op:0,fl:0,n:0,k:0,ph:0,pz:0,bm:null,tm:[0,1].map(()=>({hp:TMHP,off:0,fl:0,x:99,y:99}))});
const b5Front=(b,y)=>Math.abs((y??b.cy)-b.cy)<2.3?b.cx-1.2:b.cx+.7;
function tmHit(b,i,d,x,y){const k=b.tm[i];if(k.off)return;k.hp-=d;k.fl=3;sparks(x,y,3,[2.4,2.2,1.6],.14);SND.sfx('hit');if(k.hp<=0){k.off=1;boom(k.x,k.y,1.6);shake(9);SND.sfx('big');addScore(2000);toast(i?'봉쇄 단자를 부쉈습니다. 한동안 서랍장이 내려오지 않습니다':'중력 단자를 부쉈습니다. 한동안 중력이 뒤집히지 않습니다',190)}}
const tmFix=k=>{if(!k.off)return 0;k.off=0;k.hp=TMHP;part({t:4,L:1,x:k.x,y:k.y,z:.8,n:26,s0:2.6,s1:.8,c:GOLD});return 1};
const eye5=(b,n,sp=.105,w=.26)=>{const x=b.cx-.7,y=b.cy,A=aimP(x,y);for(let i=0;i<n;i++)fire(x,y,A+(i-(n-1)/2)*w,sp);flashAt(x,y,.8);SND.sfx('cannon')};
// 의자 : 왼쪽 끝부터 5.6칸마다. 없어진 것은 바닥에서 다시 올라온다
const seats=b=>{for(let i=0,x=-F.hw+2.6;x<b.cx-G.cx-4.6;x+=5.6,i++){const X=G.cx+x;if(!G.es.some(e=>e.k=='q'&&Math.abs(e.x-X)<1))foe('q',X,0,{a:i*1.7,up:40+i*3})}};
// 짝지은 전령기 : 하나는 내 높이로, 하나는 그 위나 아래로. 겹쳐 오므로 빈 쪽으로 비켜야 한다
const duo=(b,s,hp=9)=>{const y0=G.p.y;/* 구석에 몰린 쪽은 막지 않는다 */if(y0>4)s=1;if(y0<-2.4)s=-1;for(const[i,dy]of[[0,0],[1,3*s]])foe('p',b.cx+1.5,clamp(G.p.y+dy,-5,8),{st:0,z:-3.4,hx:b.cx-G.cx-4.4-i*2.2,dy,w0:16,hp,max:hp});SND.sfx('charge')};
// 서랍장 물결 : 하나는 내 자리로, 나머지는 10.8칸 떨어져 위아래가 번갈아. 한 번에 둘이나 셋. 앞 물결이 걷힐 때 다음이 온다
const surge=(b,up,dir)=>{const L=[],x0=G.p.x;for(let k=-3;k<=3;k++){const x=x0+k*10.8;if(k==0||x>-F.hw+1&&x<b.cx-G.cx-4)L.push([x,(k+up)&1])}L.forEach(([x,u],i)=>pill(clamp(x,-F.hw+2,b.cx-G.cx-4.4),u,u?2.2:-1.4,(dir>0?i:L.length-1-i)*6))};
// 열선 : 겨누고(BTR) 멈춘 뒤(BLK) 태운다(BFR)
const BTR=38,BLK=42,BFR=40,BSH=BTR+BLK+BFR+6,beamAt=b=>{const m=b.bm,p=G.p,ox=b.cx-1,oy=b.cy;m.t++;const want=Math.atan2(p.y-oy,Math.min(-3,G.cx+p.x-ox));let d=want-m.a;d=Math.atan2(Math.sin(d),Math.cos(d));if(m.t<=BTR)m.a+=d*.3;else if(m.t>BTR+BLK&&b.pz>1){const k=LP>1?.0031:.0014;m.a+=clamp(d,-k,k)}
  if(m.t==1)SND.sfx('beamup');if(m.t==BTR)SND.sfx('zone');if(m.t==BTR+BLK){SND.sfx('beam');shake(6)}m.on=m.t>BTR+BLK&&m.t<=BTR+BLK+BFR;if(m.on){shake(2);const dx=G.cx+p.x-ox,dy=p.y-oy,c=Math.cos(m.a),s=Math.sin(m.a);if(!p.dead&&dx*c+dy*s>0&&Math.abs(dy*c-dx*s)<.92)hurt()}if(m.t>=BSH-4)b.bm=null};
function b5Step(){const b=G.boss,p=G.p;b.t++;b.at++;if(b.fl)b.fl--;const go=a=>{b.ai=a;b.at=0},t=b.at,o0=b.op;
  const next=()=>{const Q=B5S[b.pz];let a=Q[b.n++%Q.length];if(a=='lock'&&b.tm[1].off)a='burn';if(a=='flip'&&b.tm[0].off)a='sort';go(a)};
  if(b.ai!='dead'&&b.ai!='in'){const z=LP>1&&b.hp<b.max*.38?3:b.hp<b.max*RG(.42)?2:b.hp<b.max*RG(.75)?1:0;if(z>b.pz){b.pz=z;b.n=0;b.bm=null;b.tm.forEach(tmFix);SND.sfx('horn');shake(9);boom(b.cx,b.cy+2,1.4);go('renew');return}b.tm.forEach(k=>{if(k.off&&++k.off>(LP>1?600:TMR)&&tmFix(k))toast('사령 장치가 단자를 다시 이었습니다',120)})}
  if(b.ai!='dead'){b.ph+=[.013,.017,.021,.021][b.pz];const w=b.ai=='in'||b.ai=='renew'?0:b.ai=='burn'?clamp(p.y-.5,-4,4):Math.sin(b.ph)*(2.6+b.pz*.5);b.ey=(b.ai=='burn'||LP>1)&&b.bm&&b.bm.t>BTR-6?b.ey:lerp(b.ey,w,.05)}
  const m=b5M(b),co=flat(tp(m,[-2.3,b.ey+.5,0]));b.cx=co[0];b.cy=co[1];b.tm.forEach((k,i)=>{const f=flat(tp(m,TM5[i]));k.x=f[0];k.y=f[1];if(k.fl)k.fl--});
  const wo=b.ai=='read'||b.ai=='dead'?1:b.ai=='burn'||LP>1&&b.bm?.5:0;b.op=b.op<wo?Math.min(wo,b.op+.026):Math.max(wo,b.op-.03);if(!o0&&b.op&&b.ai=='read')SND.sfx('vent');
  const z=Math.min(b.pz,2),L1=!b.tm[1].off,live=!p.dead,sp=x=>clamp(x,-F.hw+2,b.cx-G.cx-4.4),order=s=>say('','명령 : '+s,80),at=(...k)=>k.includes(t);if(b.bm)beamAt(b);
  switch(b.ai){
   case'in':{b.x=lerp(F.hw+13,b.home,sst(0,180,t));if(t==16)SND.sfx('horn');if(t<180){shake(2.5);if(t%26==0)SND.sfx('clank')}if(t>225)next();break}
   case'renew':{if(t==1)b.pz>2?say('마지막 명령','남은 명령을 모두 내립니다',130):say('명령 갱신',z>1?'모든 명령을 한꺼번에 내립니다':'끊긴 단자를 다시 잇습니다',110);if(t>80)next();break}
   case'call':{if(callStep(b,t))next();break}
   case'lock':{if(t==1){order('봉쇄');if(!b.s1){b.s1=1;toast('노란 고리 둘을 부수면 봉쇄와 중력 반전이 한동안 멈춥니다',200)}}
      if(!z){const i=[14,84,154,224].indexOf(t);if(i>=0){const up=i%2,x=sp(p.x);pill(x,up,up?2.2:-1.6);if(i==3)pill(sp(x+(x>0?-4.4:4.4)),1-up,up?-1.6:2.2,14)}if(live&&at(84,146,208))eye5(b,z?5:3);if(t>300)next()}
      else{{const i=(z>1?[14,106,198,290]:[14,118,222]).indexOf(t);if(i>=0)surge(b,i%2,i%2?-1:1)}if(live&&at(...z>1?[80,172,264]:[92,196]))eye5(b,z>1?5:3,.105);if(t>(z>1?400:340))next()}break}
   case'sort':{if(t==1)order('출격');const L=[[14,78,142,206],[14,86,158,230],[14,78,142,206,270]][z],i=L.indexOf(t);if(i>=0&&live)duo(b,i%2?-1:1,[9,12,14][z]);if(z&&L1&&t==180)pill(sp(p.x),0,-1.4);if(live&&(!L1||b.tm[0].off?at(44,100,156,212,268):at(...[[104,240],[112,236],[106,170,234,300]][z])))eye5(b,z?5:3);if(t>[310,340,370][z])next();break}
   case'flip':{if(t==1){order('중력 반전');seats(b)}if(at(...[[50,200],[50,190,330],[50,184,318]][z]))flip();if(live){if(at(...[[110,190,250],[100,186,250,326],[100,196,290,372]][z]))eye5(b,z?5:3);if(at(...[[285],[150,264],[140,236,400]][z]))duo(b,p.y>1?-1:1,12)}if(t>[370,480,460][z])next();break}
   case'burn':{const n=(z?3:2)+(L1?0:1),i=(t-20)/BSH;if(t==1){order('소각');if(!b.s2){b.s2=1;toast('붉은 줄이 멈추면 그 자리를 태웁니다. 줄에서 비키세요',170)}}if(i>=0&&i<n&&i%1==0&&live)b.bm={t:0,a:Math.PI,on:0};if(!L1&&live&&i>0&&i<=n&&i%1==0)eye5(b,3,.10,.34);if(L1&&z>1&&i==1)pill(sp(p.x),(t/BSH|0)%2,(t/BSH|0)%2?1.8:-1.2);if(t>20+n*BSH+20)next();break}
   case'read':{const E=[370,350,340][z];if(t==1){order('재확인');toast('눈이 열렸습니다. 지금 쏘세요',110)}if(at(...[[100,175,250,325],[80,150,220,290],[70,134,198,262,326]][z])){const n=7+z;for(let i=0;i<n;i++)fire(b.cx-.6,b.cy,Math.PI+(i-(n-1)/2)*.30,.096);SND.sfx('ring')}
      if(L1&&t==[200,235,150][z])pill(sp(p.x),b.k%2,b.k%2?2:-1.4);if(live&&(!L1||z>1||b.k%2)&&at(...[[130],[140],[98,262]][z]))duo(b,p.y>1?-1:1,12);if(t>E){b.k++;next()}break}
   case'dead':b5Dead(b);return}
  const w=b5Front(b,p.y)-G.cx-1.0;if(p.x>w)p.x=w}
function b5Hit(s){const b=G.boss;if(!b||b.ai=='dead'||b.cx==null)return 0;for(let i=0;i<2;i++){const k=b.tm[i];if(!k.off&&Math.hypot(s.x-k.x,s.y-k.y)<1.05+s.r&&!(s.hit&&s.hit.includes(k))){tmHit(b,i,s.d,s.x,s.y);return-1}}
  if(b.op>.6&&Math.abs(s.y-b.cy)<1.4+s.r*.5)return s.x>b.cx-1.0?1:0;return s.x+s.r>b5Front(b,s.y)?.12:0}
const b5Blast=(x,y,R,d)=>{const b=G.boss;b.tm.forEach((k,i)=>{if(!k.off&&Math.hypot(k.x-x,k.y-y)<R+.8)tmHit(b,i,d,k.x,k.y)})};
// 결말 : 명령을 받아들인다. 덧문이 걷히고 해가 드는 것부터는 결말 영상(ending.js)의 첫 장면이다
function b5Dead(b){const t=b.at;if(t==1){b.bm=null;G.pl=[];G.gv.w=0;G.gv.p=0;G.gf=0}b.ey=lerp(b.ey,0,.02);if(t<170){shake(t<120?6:3);if(t%9==0)boom(b.cx+rnd(0,5),rnd(-5.5,7),rnd(.9,1.8));if(t%30==0)SND.sfx('big')}b.calm=sst(200,330,t);b.dawn=sst(565,850,t);if(t==565)SND.sfx('gate');
  if(t==200){G.cine=1;if(state=='play')box.className='on cine'}if(t==215){SND.sfx('ack');SND.play('dawn')}if(t==235)talk('사령 장치','종전 명령 확인. 발신 109,580일 전.');if(t==400)talk('사령 장치','전 부대에 전달합니다. 싸움을 멈추십시오.');if(t==560)over(1)}

function b5Draw(){const b=G.boss;if(b.cx==null)return;const m=b5M(b),cm=b.calm||0,o=sst(0,1,b.op),f=b.fl&&b.op>.6?.35:0;GFX.put(M.b5,m);const E=mm(m,T(-1.0,b.ey+.5,0));GFX.put(M.b5eye,E,b.fl&&!f?.2:0);for(const s of[1,-1])GFX.put(M.b5lid,mm(E,mm(S(1,s,1),RZ(-o*1.02))),b.fl&&!f?.25:0);
  const hot=[1,.62,.34],pu=.85+.15*Math.sin(b.t*.10),c=hot.map((v,i)=>lerp(v,MINT[i]*.8,cm)*lerp(.30,1,o)*pu),q=tp(E,[-1.1,0,0]);GFX.put(M.b5core,mm(E,T(-.55,0,0)),f*1.5,c[0],c[1],c[2]);GFX.sp(1,0,q[0]-.4,q[1],q[2]+1.4,3.9*o+.4,3.9*o+.4,c[0]*.5,c[1]*.5,c[2]*.5,o);GFX.light(q[0]-3,q[1],q[2]+3,15,c[0]*8*o,c[1]*8*o,c[2]*8*o,9);
  GFX.light(G.cx+b.x-5,6.5,5,15,1.9,2.1,2.3,8);GFX.light(G.cx+b.x-5,-4.5,5,13,1.3,1.5,1.7,7);
  b.tm.forEach((k,i)=>{const T0=mm(m,mm(T(...TM5[i]),S(1,i?-1:1,1)));if(!k.off)GFX.put(M.b5tm,T0,k.fl?.7:0);else if(b.t%10==0&&cm<.5)part({t:2,L:0,x:k.x,y:k.y,z:1,vy:.02,n:46,s0:.3,s1:1.0,c:[.10,.11,.11],a:.7});if(!k.off&&b.ai!='dead'){const u=.75+.25*Math.sin(b.t*.12+i);GFX.sp(1,4,k.x,k.y,.7,1.4,1.4,GOLD[0]*u,GOLD[1]*u,GOLD[2]*u);GFX.sp(1,0,k.x,k.y,.6,.9,.9,GOLD[0]*.35,GOLD[1]*.35,GOLD[2]*.35)}});
  const e=(b.ai=='read'?1.3:.8)*(1-cm*.8);for(const z of[-1,1]){const p=tp(E,[-1.35,1.62,z*.7]);GFX.sp(1,0,p[0]-.2,p[1],p[2]+.6,e*1.0,e*.6,RED[0]*e,RED[1]*e,RED[2]*e)}
  // 열선 : 겨누는 동안은 가는 줄, 멈추면 붉은 띠, 그다음이 불길이다
  if(b.bm){const q=b.bm,D=(b.cx-G.cx+F.hw+4)/Math.max(.5,-Math.cos(q.a))/2,x=b.cx-1+Math.cos(q.a)*D,y=b.cy+Math.sin(q.a)*D;if(q.t<=BTR)GFX.sp(1,10,x,y,-.3,D,.12,1,.23,.10,.55+.3*(q.t%8>3),q.a,D*2);else if(!q.on&&q.t<=BTR+BLK)GFX.sp(1,10,x,y,-.3,D,.86,1,.23,.10,.62*(.7+.3*Math.sin(q.t*.5)),q.a,D);else if(q.on){const u=q.t-BTR-BLK,w=Math.min(1,u/5,(BFR-u+1)/7);GFX.sp(2,12,x,y,.3,D,1.3*w,1,.36,.08,1,q.a,.3);GFX.sp(1,0,b.cx-1,b.cy,1,3.2*w,3.2*w,1.6,.7,.25);GFX.light(lerp(b.cx,G.cx-F.hw,.4),lerp(b.cy,y,.8),1.5,13,7,2.6,.7,8)}}
  if(b.pz>1&&cm<.4&&b.t%8==0){const e=tp(m,[rnd(1,4),rnd(3,8),2.6]);part({t:2,L:0,x:e[0],y:e[1],z:e[2],vx:rnd(-.02,.02),vy:.03,n:70,s0:.8,s1:2.4,c:[.09,.09,.09],a:.7})}}

const K5={body:'#4a524f',body2:'#363d3d',low:'#2a3031',trim:'#6e6748'};
const b5Of=b=>{// 벽에 붙은 큰 몸통. 가운데 세로 홈으로 눈이 오르내린다
  b.p(K5.body2,.55,.45,0,1).in(4.4,.4,0,0,0,0,1,b=>b.box(6.0,18.5,8.4,.3));b.p(K5.body,.5,.4,0,1);for(const s of[-1,1]){b.in(.7,.5,s*2.75,0,0,0,1,b=>b.prism([[-1.1,-7.2],[1.6,-7.6],[1.6,7.6],[-1.1,7.0],[-1.8,5.2],[-1.8,-5.4]],2.5,.18));if(s<0)b.in(1.6,.5,s*4.9,0,0,0,1,b=>b.prism([[-.8,-6.2],[1.6,-7.4],[1.6,8.2],[-.8,6.6]],1.7,.14))}
  b.p('#0d1113',.8,.2).in(1.35,.5,0,0,0,0,1,b=>b.bx(.3,13.6,3.1));b.p(C.steel,.4,.8,0,2);for(const z of[-1.05,1.05])b.in(.75,.5,z,0,0,0,1,b=>b.bx(.3,13.4,.24));for(let i=0;i<14;i++)b.in(1.05,-5.8+i*.95,0,0,0,0,1,b=>b.bx(.16,.14,2.9));
  // 꺼진 화면들
  for(const s of[-1,1])for(let j=0;j<4;j++){if(s>0&&(j==0||j==3))continue;b.in(-1.15,-3.5+j*2.65,s*2.75,0,0,j%2?.05:-.04,1,b=>{b.p(C.dk,.5,.5,0,2).box(.5,1.9,2.1,.08);b.p('#0b1012',.16,.2).in(-.27,0,0,0,0,0,1,b=>b.bx(.04,1.45,1.7))})}
  // 앞에서 보이는 옆면 : 이름판, 환기구, 서랍
  b.in(3.85,5.2,4.62,0,0,0,1,b=>{b.p('#1a2021',.7,.4,0,2).bx(3.5,.9,.1);b.in(0,0,.08,0,0,0,1,b=>b.decal(3.2,.61,DEC5.dev))});b.p(K5.low,.6,.4,0,2);for(let j=0;j<4;j++)for(let i=0;i<3;i++)b.in(2.6+i*1.55,-5.4+j*1.35,4.55,0,0,0,1,b=>{b.p(i+j&1?K5.body:K5.low,.65,.4,0,2).box(1.4,1.2,.34,.05);b.p(K5.trim,.5,.6).in(0,.22,.2,0,0,0,1,b=>b.bx(.5,.12,.08))});b.p(C.dk,.6,.5);for(let i=0;i<7;i++)b.in(4.0,1.0+i*.42,4.62,.5,0,0,1,b=>b.bx(4.6,.10,.22));b.p(C.haz,.6,.3,0,9).in(4.2,-7.0,4.6,0,0,0,1,b=>b.bx(5.4,.4,.05));
  // 천장과 바닥으로 이어진 전선
  b.p('#23292b',.6,.45,0,2);for(let i=0;i<9;i++){const z=-3.6+i*.9;b.tube([[1.4+(i%3)*.6,8.6,z],[.6+(i%2)*1.2,10.4,z*.9],[1.6+(i%4)*.7,13.5,z*.8]],.17+(i%3)*.06,6);if(i%2)b.tube([[-.4,-6.4,z],[-1.5,-7.2,z*1.05],[-4.4-(i%3),-7.35,z*1.15]],.15,6)}
  // 빈 사령석 : 기계 앞에 놓인 의자 하나. 아무도 없다
  b.in(-4.6,-6.35,-1.6,0,2.6,0,1.25,b=>STG[5].chair(b))};
Object.assign(M,{b5:new Mesh(1,b5Of,{st:5}),
  b5eye:new Mesh(1,b=>{b.p(K5.body,.45,.55,0,1).lathe([[-.55,1.52],[-.70,1.72],[-.35,2.12],[.5,2.25],[1.3,1.9],[1.5,1.2]],28);b.p('#0d1113',.9,.1).lathe([[-.55,1.52],[.5,1.4],[.5,0]],24);b.p(C.haz,.55,.35,0,9).lathe([[-.02,2.19],[-.02,2.23],[.34,2.27],[.34,2.24]],28);b.p(K5.body2,.5,.5,0,2);for(let i=0;i<6;i++)b.in(-.45,0,0,i*TAU/6+.3,0,0,1,b=>b.in(0,1.86,0,0,0,.4,1,b=>b.box(.4,.34,.5,.06)));b.p(RED,.3,0,4.6,5);for(const z of[-.7,.7])b.in(-.66,1.62,z,0,0,.5,1,b=>b.bx(.10,.14,.5));b.p(C.dk,.5,.6,0,2);for(const s of[-1,1])b.in(1.1,0,s*1.9,0,0,0,1,b=>b.box(1.2,1.5,.7,.08))},{st:5}),
  b5lid:new Mesh(2,b=>{b.p('#5a6460',.45,.5,0,1);const n=8,r=1.56,P=(a,z)=>{const k=Math.sqrt(Math.max(0,1-z*z));return[-Math.cos(a)*r*k*.95,Math.sin(a)*r*k,z*r]};for(let i=0;i<n;i++)for(let j=0;j<6;j++){const a0=i/n*1.5,a1=(i+1)/n*1.5,z0=-.96+j*.32,z1=z0+.32,am=(a0+a1)/2;b.quad(P(a0,z0),P(a0,z1),P(a1,z1),P(a1,z0),norm([-Math.cos(am),Math.sin(am),(z0+z1)*.5]))}b.p(C.steel,.35,.85,0,2);for(let j=0;j<6;j++){const z=-.8+j*.32,q=P(.02,z);b.in(q[0]-.03,.06,q[2],0,0,0,1,b=>b.bx(.10,.12,.46))}},{st:5}),
  b5core:new Mesh(1,b=>{b.p([1,1,1],.35,0,1.5,5).ball(1.02,20,14);b.p('#0b0e10',.3,.4).in(-.86,0,0,0,0,0,1,b=>b.lathe([[-.24,0],[-.20,.30],[.05,.46],[.05,0]],18));b.p(C.dk,.5,.6,0,2).lathe([[-.02,1.03],[-.02,1.12],[.12,1.12],[.12,1.03]],22)},{st:5}),
  b5tm:new Mesh(2,b=>{b.p(K5.body2,.5,.5,0,2).in(1.0,0,-.3,0,0,0,1,b=>b.box(1.9,.8,.9,.08));b.p(K5.trim,.5,.55,0,1).lathe([[-.5,0],[-.5,.42],[-.2,.74],[.35,.74],[.6,.5],[.6,0]],14);b.p(C.haz,.55,.4,0,9).lathe([[-.06,.75],[-.06,.79],[.2,.79],[.2,.75]],14);b.p(C.steel,.4,.8,0,2);for(const z of[-.3,.3])b.in(.1,.9,z,0,0,-.12,1,b=>b.bx(.10,1.3,.10))},{st:5})});
S5.B={name:'사령 장치',sub:'같은 명령을 109,582일째 되풀이하는 중',open:'눈이 열림',new:b5New,step:b5Step,draw:b5Draw,hit:b5Hit,front:b5Front,blast:b5Blast};
