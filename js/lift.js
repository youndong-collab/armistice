'use strict';
/* 종전 이후 : 4구역 「궤도 승강기」의 지형과 풍경.
   재 폭풍 속의 하역장 → 화물 창고 → 승강로 → 끊어진 선로 → 줄이 엉킨 궤도 정거장 → 직조기 「베틀」.
   승강로에서는 화면이 통째로 돌아간다. 세상의 위쪽이 화면의 오른쪽이 되어, 옆으로 나아가는 채로 하늘까지 올라간다.
   지형은 세 덩어리다 : 1 지상, 2 승강로, 3 궤도. 덩어리마다 옮기고 돌리는 행렬이 있고(gmAt), 궤도의 좌표는 게임의 좌표보다 LFT.D만큼 작다.
   켜진 불은 비상등 몇 개뿐이다. 땅에도 불빛이 없다. 낮은 곳과 높은 곳의 먼 풍경은 창고와 승강로 벽이 가려 서로 보이지 않는다 */
/* ---- 표지 그림판 (4구역에서만 쓴다) : 모두 바랜 페인트다 ---- */
const DEC4={},SIGN4=[['big',0,0,1400,300],['car',1400,0,648,300],['gnd',0,300,900,220],['up',900,300,560,220],['stop',1460,300,588,220],['fall',0,520,700,170],['no2',700,520,330,330],['top',1030,520,1018,220],['ad',0,700,520,700],['rule',540,860,480,520],['wel',1040,760,1008,200],['bay',1040,980,500,200],['loom',1040,1200,1008,240],['w40',1560,980,488,200]];
for(const[n,x,y,w,h]of SIGN4)DEC4[n]=[x/2048,y/2048,(x+w)/2048,(y+h)/2048];
const plate4=()=>{const c=document.createElement('canvas');c.width=c.height=2048;const g=c.getContext('2d'),F=(t,x,y,s,f,w=900,a='center')=>{g.font=`${w} ${s}px "Noto Sans KR","Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif`;g.fillStyle=f;g.textAlign=a;g.textBaseline='middle';g.fillText(t,x,y)},R=(f,x,y,w,h)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};
  F('궤도 승강기',700,156,250,'#aeb4a8');F('화물 전용',1724,156,136,'#b08f3c');F('지상역  고도 0 km',450,412,104,'#aeb4a8');F('탑승구 ▶',1180,412,122,'#aeb4a8');R('#8c3a28',1470,316,568,188);R('#b9b29c',1482,328,544,164);F('운행 중지',1754,412,116,'#8c3a28');F('추락 주의',350,606,138,'#b08f3c');F('2',865,690,320,'#b7ae96');F('상층 승강장 412 km',1539,632,104,'#aeb4a8');
  // 빛바랜 광고 : 별 보러 가는 길
  R('#a59d86',12,712,496,676);R('#26343c',28,728,464,430);g.fillStyle='#cfd2c2';for(let i=0;i<46;i++)g.fillRect(40+(i*97)%440,740+(i*61)%330,i%5?3:6,i%5?3:6);g.strokeStyle='#8fa3a4';g.lineWidth=9;g.beginPath();g.moveTo(262,1150);g.lineTo(262,760);g.stroke();g.beginPath();g.arc(262,1480,380,3.6,5.8);g.stroke();F('별 보러 갑시다',260,1222,66,'#2d2a24');F('왕복 사흘 · 창가 자리',260,1306,38,'#5a5246',800);
  R('#a9a690',552,872,456,496);F('승강기에서는',780,960,56,'#2d2a24',800);F('뛰지 마세요',780,1040,70,'#2d2a24');F('창밖은 진공입니다',780,1170,46,'#5a5246',800);F('궤도교통공사',780,1300,40,'#5a5246',800);
  F('별자리역에 어서 오세요',1544,860,88,'#9ba39a');F('3번 줄',1290,1080,140,'#b7ae96');F('줄 고치는 중',1544,1320,150,'#b08f3c');F('하중 40 t',1804,1080,104,'#b7ae96');return c};

// 승강로 : 게임의 좌표로 SX에서 돌아 들어가 E에서 돌아 나온다. W 반폭, F 바닥까지의 깊이, U 궤도 쪽 좌표로 본 승강로의 가운데, D 궤도 덩어리를 옮긴 만큼, V 오르는 빠르기
const LFT={SX:78.2,W:8.2,F:7.4,E:237.8,U:117.8,D:120,V:.09,H:12};
STG[4]=(()=>{const X0=-36,CE=308,X1=CE+42,R4=1.5708,HA=44,SA=70,SB=126,{SX,W:SW,F:SF,E,U,D}=LFT,DK=-6.6;
// 선로가 끊어진 곳. 마지막 하나는 끝까지 이어져, 보스의 자리에는 바닥이 없다
const HOLE=[[136.5,148],[163,177],[187.5,203.5],[211.5,230.5],[242.5,254.5],[273.5,X1+30]],hole=x=>{let h=0;for(const[a,b]of HOLE)h=Math.max(h,rise(x,a,a+2.4,b-2.4,b));return h};
const FL=x=>x<SA+1?-7.4+(fb(x*.35,2)-.45)*.8*(1-sst(HA-4,HA,x)):x<SB+2?-30:DK-6.4*hole(x);
const ceil=x=>x>HA&&x<SA?lerp(11,6.4,sst(HA,HA+3.5,x)):30;
// 딱딱한 것 : 짐칸, 쓰러진 기중기의 팔, 창고의 선반과 깔때기, 상층역의 문틀, 선로의 기둥과 위쪽 선로, 매달린 짐칸, 부두
const CT1=[14.5,21.1,-9,-4.5],BOOM=[27.5,39.5,4.1,5.2],CT2=[32,38.6,-9,-1.8],RACK=[50,57,-1.5,-.5],HOP=[62,64.6,2.0,18],LIN=[SB,133,5.6,18],PH=[[141,143.2,.8,18],[221,223.2,-.2,18],[266,268.4,3.6,18]],PS=[[152,154.4,-14,-2.6],[196,198.2,-14,-.6]],RAIL=[160,172,2.9,4.0],GT=[[181,183.4,2.6,18],[181,183.4,-14,-4.2],[238,240.4,3.0,18],[238,240.4,-14,-3.4]],POD=[[206,212,3.0,5.7],[279,285,-1.0,1.7]],DOCK=[256,270,-2.8,-1.7],DCK=[SB-.1,131,-20,DK+.1];
// 승강로 안에 가로놓인 들보와 멈춰 선 승강기. 화면이 돌아간 뒤의 좌표다
const SHB=[[86,88.4,1.8,18],[96.5,98.9,-18,-1.4],[122,124.4,2.6,18],[122,124.4,-18,-3.2]].map(s=>[s[0]+SX,s[1]+SX,s[2],s[3]]),SHC=[104.5+SX,114.5+SX,-2.1,2.1],on=(a,d)=>a.map(s=>[s[0]+d,s[1]+d,s[2],s[3]]);
const SL=[[CT1,BOOM,CT2,RACK,HOP,[SX+SW,SX+70,-30,30]],[[SX-70,SX-SF,-30,30],...SHB,SHC],[[E-70,E-SW,-30,30],...on([DCK,LIN,...PH,...PS,RAIL,...GT,...POD,DOCK],D)]];
const K={conc:'#4a4a46',conc2:'#3b3d3c',dark:'#1b1f21',steel:'#4b5254',plate:'#474d4c',rust:'#5a3a2a',cable:'#33383b',ash:'#57514a',white:'#8d8f88'};
const cut=(a,z,L)=>L.map(([p,q])=>[Math.max(a,p),Math.min(z,q)]).filter(([p,q])=>q-p>.05),each=(a,z,s,f)=>{for(let x=Math.ceil(a/s)*s;x<z;x+=s)f(x)};
const topL=(x,z)=>FL(x)+(x<HA?(fb(x*.7+3,z*.7+7)-.45)*.9*(1-sst(HA-5,HA,x))+.5*sst(-3,-9,z)*fb(x*.2,z*.3):0);
const beam=(b,p,q,w=.22)=>{const d=sub(q,p),L=Math.hypot(...d);b.in((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,0,0,Math.atan2(d[1],d[0]),1,b=>b.bx(L,w,w))};
// 짐칸 : 골이 진 쇠 상자
const cont=(b,x,y,z,w,h,d,c)=>b.in(x,y,z,0,0,0,1,b=>{b.p(c,.75,.35,0,2).box(w,h,d,.07);b.p(K.dark,.8,.3);const n=Math.round(w/.62);for(let i=0;i<n;i++)b.in(-w/2+.32+i*(w-.64)/(n-1),0,d/2+.02,0,0,0,1,b=>b.bx(.13,h-.35,.06));b.p(K.steel,.6,.5,0,2);for(const s of[-1,1])b.in(s*(w/2-.1),0,d/2+.04,0,0,0,1,b=>b.bx(.24,h,.1))});
// 격자 기둥 : 두 개의 굵은 다리와 엇갈린 살
const mast=(b,x,y0,y1,w,z=-1.2,d=3.6)=>{b.p(K.plate,.7,.45,0,2);for(const s of[-1,1])for(const q of[z+d/2,z-d/2])b.in(x+s*(w/2-.2),(y0+y1)/2,q,0,0,0,1,b=>b.box(.4,y1-y0,.4,.05));b.p(K.steel,.7,.5,0,2);const n=Math.max(1,Math.round((y1-y0)/2.1)),h=(y1-y0)/n;for(let i=0;i<n;i++){const a=y0+i*h,s=i%2?1:-1;beam(b,[x-s*(w/2-.2),a,z+d/2],[x+s*(w/2-.2),a+h,z+d/2],.2);b.in(x,a+h,z+d/2,0,0,0,1,b=>b.bx(w,.24,.3))}b.p(K.dark,.9,.2,0,4).in(x,(y0+y1)/2,z-.4,0,0,0,1,b=>b.bx(w-.5,y1-y0-.1,d-1.2))};

/* ---- 바닥 : 낮은 곳은 재 덮인 하역장, 높은 곳은 쇠다리 ---- */
function slice(a,z1){const b=new B(),n=new B();seed(Math.round(a*17+911));
  for(const[p,q]of cut(a,z1,[[X0,HA],[HA,SA]])){const In=p>=HA,nx=Math.max(1,Math.round((q-p)/.5)),dx=(q-p)/nx;
    b.p(In?K.conc:K.ash,.95,0,0,In?4:3).sheet(nx,6,(i,j)=>{const x=p+i*dx,z=lerp(ZF,In?ZB:-9.5,j/6);return[x,topL(x,z),z]},(i,j)=>lerp(1,.55,j/6));
    n.p(K.conc2,.95,0,0,4).sheet(nx,5,(i,j)=>{const x=p+i*dx,t=topL(x,ZF);return[x,lerp(t,-14,Math.pow(j/5,1.2)),ZF]},(i,j)=>lerp(1,.4,j/5));
    n.p(K.steel,.6,.5,0,2);for(const[d,r]of[[1.3,.24],[2.2,.36]])n.tube([[p,FL(p)-d,ZF+.2],[(p+q)/2,FL((p+q)/2)-d,ZF+.2],[q,FL(q)-d,ZF+.2]],r,7);
    b.p(K.rust,.6,.6,0,2);for(const z of[.5,-.9])b.tube(Array.from({length:9},(_,i)=>{const x=lerp(p,q,i/8);return[x,topL(x,z)+.06,z]}),.09,4);
    if(In){const y=x=>ceil(clamp(x,HA+.01,SA-.01));b.p('#3d4341',.8,.25,0,1).sheet(nx,6,(i,j)=>{const x=p+i*dx;return[x,lerp(FL(x)-.3,y(x)+.3,j/6),ZB]},(i,j)=>[.5,.8,1,1,.9,.7,.45][j]);n.p(K.conc2,.9,.05,0,4).sheet(nx,3,(i,j)=>[p+i*dx,y(p+i*dx),lerp(ZB,ZF,j/3)],(i,j)=>lerp(.45,.9,j/3)).sheet(nx,4,(i,j)=>[p+i*dx,lerp(y(p+i*dx),17,j/4),ZF+.04],(i,j)=>lerp(1,.5,j/4));
      each(p,q,5.2,x=>{if(x<HA+2||x>SA-1.5)return;b.p(K.steel,.6,.5,0,2).in(x,(FL(x)+y(x))/2,ZB+.4,0,0,0,1,b=>b.box(.5,y(x)-FL(x),.6,.06));b.in(x,y(x)-.35,(ZB+ZF)/2,0,0,0,1,b=>b.bx(.4,.6,ZF-ZB-.3))})}}
  // 쇠다리 : 네 단위마다 한 칸
  for(const[p,q]of cut(a,z1,[[SB,X1]]))each(p,q-.01,3,x=>{const X=Math.min(x+3,z1),y0=DK-6.4*hole(x),y1=DK-6.4*hole(X);if(Math.min(y0,y1)<-10.5&&Math.max(y0,y1)<-9.4)return;const D=2.5,broke=Math.min(y0,y1)<DK-1.2;
    b.p(rnd()<.25?K.rust:K.plate,.7,.45,0,2);if(!(broke&&rnd()<.35)){b.quad([x,y0,ZF-.4],[X,y1,ZF-.4],[X,y1,-4.6],[x,y0,-4.6],[0,1,0]);b.p(K.dark,.8,.4).quad([x,y0-.16,ZF-.4],[X,y1-.16,ZF-.4],[X,y1,ZF-.4],[x,y0,ZF-.4],[0,0,1])}
    n.p(K.steel,.65,.5,0,2);const z=ZF-.7,P=(x,y,z)=>[x,y,z];beam(n,P(x,y0-.25,z),P(X,y1-.25,z),.42);if(!broke||rnd()<.6)beam(n,P(x,y0-D,z),P(X,y1-D,z),.34);beam(n,P(x+.02,y0-D,z),P(x,y0-.2,z),.26);if(rnd()<.92)beam(n,P(x,y0-(x/3&1?D:.2),z-.1),P(X,y1-(x/3&1?.2:D),z-.1),.18);
    n.p(K.conc2,.8,.4,0,2);beam(n,P(x,y0-.4,-4.4),P(X,y1-.4,-4.4),.5);if(rnd()<.8)beam(n,P(x,y0-D,-4.4),P(X,y1-D,-4.4),.3);
    b.p(K.rust,.6,.6,0,2);for(const z of[.2,-1.4])b.tube([[x,y0+.09,z],[X,y1+.09,z]],.1,4);b.p(K.steel,.6,.5);if(rnd()<.8)b.in(x,y0+.55,-4.3,0,0,rnd(-.15,.15),1,b=>b.bx(.09,1.1,.09));if(rnd()<.6)beam(b,P(x,y0+1.05,-4.3),P(X,y1+1.05,-4.3),.07)});
  GFX.addFixed(b,a-2,z1+2,1);GFX.addFixed(n,a-2,z1+2,0)}

/* ---- 승강로 : 화면이 돌아간 뒤의 좌표로 짓는다. 바닥은 세상의 오른쪽 벽, 천장은 왼쪽 벽이다. 뒷벽은 그때그때 이어 붙인다 ---- */
function tube(a,z1){const b=new B(),n=new B();seed(Math.round(a*19+77));const N=(q,p)=>Math.max(1,Math.round((q-p)/1.2)),lp=(c,p,q,y0,y1,z,j=4)=>{const m=N(q,p),d=(q-p)/m;c.sheet(m,j,(i,k)=>[p+i*d,lerp(y0,y1,k/j),z],(i,k)=>lerp(1,.45,k/j))};
  for(const[p,q]of cut(a,z1,[[SX-SF,E-6.6],[E+5.6,E+26]])){const m=N(q,p),d=(q-p)/m;b.p('#3f4644',.85,.25,0,1).sheet(m,5,(i,j)=>[p+i*d,-SW,lerp(ZF,ZB,j/5)],(i,j)=>lerp(1,.5,j/5));n.p(C.haz,.6,.3,0,9).in((p+q)/2,-SW-.17,ZF+.05,0,0,0,1,b=>b.bx(q-p,.26,.03))}
  for(const[p,q]of cut(a,z1,[[SX+6.4,E+26]])){const m=N(q,p),d=(q-p)/m;b.p('#3f4644',.85,.25,0,1).sheet(m,4,(i,j)=>[p+i*d,SW,lerp(ZB,ZF,j/4)],(i,j)=>lerp(.42,.8,j/4));n.p(C.haz,.6,.3,0,9).in((p+q)/2,SW+.17,ZF+.05,0,0,0,1,b=>b.bx(q-p,.26,.03))}
  // 앞에서 자른 면 : 들머리는 땅속까지, 위로는 얇은 껍데기
  n.p(K.conc2,.92,.08,0,4);for(const[p,q,y0,y1]of[[SX-SF,SX+30,-SW,-28],[SX+30,E-6.6,-SW,-SW-2.2],[E+5.6,E+26,-SW,-SW-1.6],[SX+17,SX+30,SW,28],[SX+30,E+26,SW,SW+2]])for(const[u,v]of cut(a,z1,[[p,q]]))lp(n,u,v,y0,y1,ZF);for(const[u,v]of cut(a,z1,[[SX-42,SX-SF]]))lp(n,u,v,-28,SW,ZF,6);for(const[u,v]of cut(a,z1,[[SX-42,SX-13.8]]))lp(n,u,v,SW-.1,40,ZF,4);
  if(a<=SX-SF&&z1>SX-SF){b.p('#474d4c',.8,.3,0,1).sheet(6,8,(i,j)=>[SX-SF,lerp(-SW,SW,j/8),lerp(ZF,ZB,i/6)],(i,j)=>lerp(1,.5,i/6));b.p(C.haz,.6,.3,0,9).in(SX-SF-.16,0,ZF+.05,0,0,R4,1,b=>b.bx(SW*2,.28,.03));b.p(K.steel,.6,.5,0,2);for(const y of[-5,-1.6,1.6,5])b.in(SX-SF+.12,y,-1.2,0,0,0,1,b=>b.bx(.24,.5,6.6))}
  // 여섯 단위마다 벽을 받치는 테
  each(a,z1-.01,6,x0=>{const x=x0;if(x>SX-SF+.6){const dn=x<E-7.2||x>E+6.2,up=x>SX+7;b.p(K.steel,.65,.5,0,2);if(dn)b.in(x,-SW+.14,(ZB+ZF)/2,0,0,0,1,b=>b.bx(.55,.28,ZF-ZB-.2));if(up)b.in(x,SW-.14,(ZB+ZF)/2,0,0,0,1,b=>b.bx(.55,.28,ZF-ZB-.2));b.p(K.rust,.7,.5,0,2);if(dn&&rnd()<.6)b.in(x+rnd(1,4),-SW+.22,rnd(-3.6,.6),0,rnd(-.4,.4),0,1,b=>b.bx(rnd(.7,1.8),.44,rnd(.6,1.4)));if(up&&rnd()<.6)b.in(x+rnd(1,4),SW-.22,rnd(-3.6,.6),0,rnd(-.4,.4),0,1,b=>b.bx(rnd(.7,1.8),.44,rnd(.6,1.4)))}});
  n.p(K.cable,.6,.5,0,2);for(const[y,r]of[[-SW-.9,.2],[SW+.95,.2]])for(const[p,q]of cut(a,z1,[[SX+30,E-6.6],[E+5.6,E+26]]))n.tube([[p,y,ZF+.1],[(p+q)/2,y+rnd(-.05,.05),ZF+.1],[q,y,ZF+.1]],r,6);
  GFX.addFixed(b,a-2,z1+2,1);GFX.addFixed(n,a-2,z1+2,0)}
function tubeProps(b){seed(4646);
  for(const s of SHB){mast(b,(s[0]+s[1])/2,Math.max(-SW,s[2]),Math.min(SW,s[3]),s[1]-s[0]);const e=s[3]>15?s[2]+.16:s[3]-.16;b.p(C.haz,.6,.3,0,9).in((s[0]+s[1])/2,e,.66,0,0,0,1,b=>b.bx(s[1]-s[0],.32,.1))}
  // 멈춰 선 승강기 : 옆으로 누워 보인다
  b.in((SHC[0]+SHC[1])/2,0,-1.2,0,0,0,1,b=>{b.p('#4b5254',.7,.4,0,2).box(10,4.2,4.8,.3);b.p('#12171a',.4,.4);for(const x of[-2.9,.1,3.1])b.in(x,0,2.42,0,0,0,1,b=>b.bx(1.5,3,.06));b.p(K.steel,.6,.5,0,2);for(const x of[-4.6,-1.4,1.6,4.6])b.in(x,0,2.44,0,0,0,1,b=>b.bx(.26,4.1,.12));b.p(K.rust,.65,.55,0,2);for(const s of[-1,1])b.in(s*5.2,0,0,0,0,0,1,b=>b.box(.6,2.4,2.8,.08));b.in(-4.3,1.3,2.52,0,0,-R4,1,b=>b.decal(1.1,.45,DEC4.w40));b.p(K.cable,.6,.6);for(const q of[-.7,.7])b.tube([[5.4,q,0],[12,q*1.1,-1.4],[26,q*1.3,-2.6]],.09,5)});
  // 벽에 붙은 글씨들 : 세상을 따라 옆으로 누워 있다
  for(const[h,u,w,t,k]of[[17,3.6,5.2,1.25,'up'],[60,-3.8,2.4,2.4,'no2'],[78,3.6,4.8,1.2,'fall'],[148,3.4,3.6,1.45,'bay']])b.in(SX+h,-u,ZB+.98,0,0,-R4,1,b=>{b.p('#20282a',.7,.4,0,2).in(0,0,-.1,0,0,0,1,b=>b.bx(w+.3,t+.25,.16));b.decal(w,t,DEC4[k])});
  for(const h of[30,70,92,118,140]){const y=rnd(-6,6);b.p(K.cable,.6,.5);b.tube(Array.from({length:8},(_,i)=>[SX+h-i*1.3,y+Math.sin(i*.8+h)*.35,-2.4]),.06,4)}
  // 나가는 문의 문턱
  b.p(C.haz,.6,.3,0,9);for(const x of[E-6.6,E+5.6])b.in(x,-SW-.1,-1.2,0,0,0,1,b=>b.bx(.34,.7,6.8));lamp(b,SX+18,6.6,-3.4,[.72,.92,1],9,1.5);lamp(b,E-9.5,-6.4,-3.2,[.72,.92,1],10,1.8)}

/* ---- 놓인 것들 ---- */
const sign=(b,x,y,z,w,h,k,r=0,bg='#20282a')=>{if(bg)b.p(bg,.7,.4,0,2).in(x,y,z-.1,0,0,r,1,b=>b.bx(w+.3,h+.25,.16));b.in(x,y,z,0,0,r,1,b=>b.decal(w,h,DEC4[k]))},drop=(b,x,y,z,l)=>{b.p(K.cable,.6,.5);b.tube(Array.from({length:6},(_,i)=>[x+Math.sin(i*.7+x)*.12*i*.4,y-i/5*l,z]),.05,4)};
function props(b){seed(4411);const cy=(s,z,d,c)=>cont(b,(s[0]+s[1])/2,(s[2]+s[3])/2,z,s[1]-s[0],s[3]-s[2],d,c);
  // 하역장 : 짐칸, 쓰러진 기중기
  cy([CT1[0],CT1[1],-7.5,-4.5],-1.1,4.6,'#5a3a2a');cy([CT2[0],CT2[1],-7.5,-4.65],-1.1,4.6,'#3f4b4a');cy([CT2[0]+.1,CT2[1]-.1,-4.6,-1.8],-1.2,4.4,'#5b4a36');for(const[x,z,r,c]of[[-6,-6.6,.2,'#3f4b4a'],[3.5,-7.4,-.12,'#5a3a2a'],[25,-7.2,.08,'#4a4a42'],[-20,-6.8,0,'#5a3a2a']])b.in(x,-5.9,z,0,r,x==3.5?.1:0,1,b=>cont(b,0,0,0,6.4,2.9,2.6,c));
  b.in((BOOM[0]+BOOM[1])/2,(BOOM[2]+BOOM[3])/2,-1.0,0,0,0,1,b=>{b.p('#7a6530',.7,.35,0,2);for(const s of[-.42,.42])for(const z of[-1.1,1.1])b.in(0,s,z,0,0,0,1,b=>b.bx(12,.22,.22));for(let i=0;i<9;i++){const x=-6+i*1.33;for(const z of[-1.1,1.1])beam(b,[x,-.42,z],[x+1.33,.42,z],.13);b.in(x,0,0,0,0,0,1,b=>b.bx(.13,.9,2.2))}b.p(K.dark,.8,.3).bx(11.9,.7,1.7)});
  b.p('#7a6530',.7,.35,0,2);for(const z of[-3.2,-5.6])for(const s of[-1,1])beam(b,[42.4+s*1.6,-7.6,z],[40.6+s*.5,13,z],.42);for(let i=0;i<6;i++)beam(b,[42.4-1.6+i*.05,-7+i*3.2,-3.2],[42.4+1.2-i*.1,-4+i*3.2,-3.2],.2);for(const x of[29,33.4,37])b.tube([[x,5.2,-1],[x+1.4,16,-2]],.07,4);drop(b,28,4.1,.2,2.6);drop(b,34.6,4.1,-.4,1.6);
  // 고압등 하나만 아직 켜져 있다
  for(const[x,on]of[[-14,0],[11,0],[27.9,1]]){b.p(K.steel,.7,.5,0,2);b.in(x,1.4,-4.4,0,0,x==11?.09:0,1,b=>{b.bx(.24,18,.24);b.in(.7,8.8,0,0,0,0,1,b=>b.bx(1.7,.16,.3))});if(on)lamp(b,x+1.3,10.0,-4.2,[.82,.95,1],14,2.3)}
  // 창고 들머리의 큰 글씨
  n4wall(b);sign(b,HA-9.4,8.6,-4.4,8.6,1.85,'big',.05);
  b.in(48.75,-2.2,ZB+.08,0,0,0,1,b=>b.decal(2.5,.74,DEC4.gnd));b.in(48.75,2.6,ZB+.08,0,0,0,1,b=>b.decal(2.7,1.25,DEC4.car));b.in(66.6,1.2,ZB+.08,0,0,0,1,b=>b.decal(3.0,1.18,DEC4.up));b.in(60.2,-1.2,ZB+.1,0,0,-.05,1,b=>b.decal(1.7,2.3,DEC4.ad));sign(b,66.0,-2.4,ZB+.35,2.7,1.0,'stop',-.07);
  // 선반, 깔때기, 쌓인 궤짝
  b.p(K.rust,.7,.5,0,2).in(53.5,-1.0,-1.1,0,0,0,1,b=>b.box(7,.9,5.6,.06));b.p(C.haz,.6,.3,0,9).in(53.5,-1.0,1.72,0,0,0,1,b=>b.bx(6.9,.3,.03));b.p(K.steel,.6,.5,0,2);for(const x of[50.4,56.6]){b.in(x,-4.4,-3.6,0,0,0,1,b=>b.bx(.3,6.4,.3));b.in(x,3,-3.6,0,0,0,1,b=>b.bx(.3,7,.3))}for(const[x,s]of[[51.3,1],[53.1,.8],[55.4,1.1]])b.p('#4f4636',.9,0,0,6).in(x,-.5+s*.55,-2.9,0,.1*s,0,s,b=>b.box(1.3,1.1,1.2,.05));
  b.p('#4a4238',.7,.4,0,2).in(63.3,6.2,-1.2,0,0,0,1,b=>{b.prism([[-1.3,4],[-1.3,-1.6],[-.7,-4.1],[.7,-4.1],[1.3,-1.6],[1.3,4]],4.4,.1)});b.p(C.haz,.6,.3,0,9).in(63.3,2.5,1.04,0,0,0,1,b=>b.bx(1.3,.3,.03));for(const[x,y]of[[46.5,-6.6],[59.6,-6.7],[67.4,-6.6],[68.6,-6.7]])b.p('#4f4636',.9,0,0,6).in(x,y,-3.5,0,.2,0,1,b=>b.box(1.5,1.4,1.4,.05));rubble(b,45.2,-7.3,-1,16,1.8,.5,.15,.5);
  lamp(b,48,5.6,-3.2,[.78,.95,1],10,1.9);lamp(b,60.5,5.6,-3.2,[.78,.95,1],10,1.9);
  // 상층역 : 문틀과 별 보는 창
  b.p(K.conc,.85,.1,0,4).in((SB+133)/2,11.6,-1.4,0,0,0,1,b=>b.box(7,12,7.4,.14));b.p(C.haz,.6,.3,0,9).in((SB+133)/2,5.85,2.33,0,0,0,1,b=>b.bx(6.8,.32,.03));b.in(130.3,7.3,2.35,0,0,0,1,b=>b.decal(4.8,1.05,DEC4.top));
  b.p(K.conc2,.85,.15,0,4).in(129.5,-.6,-5.2,0,0,0,1,b=>b.bx(7,13,.8));sign(b,130.7,2.6,-4.7,4.4,.87,'wel',.04,null);b.in(131.4,-1.4,-4.7,0,0,.03,1,b=>b.decal(1.9,2.05,DEC4.rule));b.in(127.6,-1.6,-4.7,0,0,-.04,1,b=>b.decal(1.7,2.3,DEC4.ad));b.p(K.steel,.6,.5);for(const x of[127.6,131])b.in(x,-6.0,-3.4,0,0,0,1,b=>b.bx(2,.14,.7));lamp(b,130,4.9,-3.4,[.72,.92,1],10,2.0);
  // 선로의 기둥과 문
  for(const s of[...PH,...PS,...GT]){mast(b,(s[0]+s[1])/2,Math.max(-13,s[2]),Math.min(15,s[3]),s[1]-s[0]);const e=s[3]>15?s[2]+.16:s[3]-.16;b.p(C.haz,.6,.3,0,9).in((s[0]+s[1])/2,e,.66,0,0,0,1,b=>b.bx(s[1]-s[0],.32,.1));if(s[3]>15)drop(b,s[0]+.5,s[2],.3,1.3)}
  b.in((RAIL[0]+RAIL[1])/2,(RAIL[2]+RAIL[3])/2,-1.2,0,0,0,1,b=>{b.p(K.plate,.7,.45,0,2).box(12,.5,3.8,.06);b.p(K.steel,.65,.5,0,2);for(const z of[-1.7,1.7])b.in(0,-.42,z,0,0,0,1,b=>b.bx(11.9,.26,.3));for(let i=0;i<7;i++)b.in(-5.6+i*1.86,.1,1.92,0,0,i%2?.5:-.5,1,b=>b.bx(.16,1.1,.1));b.p(K.rust,.6,.6,0,2);for(const z of[-.6,.8])b.in(0,.42,z,0,0,0,1,b=>b.bx(12,.2,.2))});for(const x of[161,171])b.tube([[x,4,-1.4],[x-.6,16,-2.4]],.09,4);drop(b,160.3,2.9,.4,2.2);drop(b,171.6,2.9,-.2,1.6);
  // 매달린 짐칸, 부두
  POD.forEach((s,i)=>{const x=(s[0]+s[1])/2;cy(s,-1.2,4.6,i?'#4b5254':'#5a3a2a');b.in(x,(s[2]+s[3])/2,1.18,0,0,0,1,b=>b.decal(2.0,1.95,DEC4.no2));b.p(K.cable,.6,.6,0,2);for(const d of[-2.6,2.6])b.tube([[x+d,s[3],-1.2],[x+d*.3,s[3]+4,-1.4],[x,18,-1.6]],.08,5)});
  b.p(K.plate,.7,.4,0,2).in(263,-2.25,-1.2,0,0,0,1,b=>b.box(14,1.1,6.4,.1));b.p(C.haz,.6,.3,0,9).in(263,-1.92,2.03,0,0,0,1,b=>b.bx(13.8,.26,.03));b.p(K.steel,.6,.5,0,2);for(const x of[258,263,268])b.in(x,-4.8,-2.6,0,0,0,1,b=>b.bx(.5,4.2,.5));b.in(263.4,-2.36,2.04,0,0,0,1,b=>b.decal(3.2,.78,DEC4.loom));
  b.in(249.5,3.4,-5.1,0,0,-.05,1,b=>{b.p('#20282a',.7,.4,0,2).in(0,0,-.1,0,0,0,1,b=>b.bx(6.6,2.7,.2));b.decal(6,1.44,DEC4.loom);b.p(K.steel,.6,.5);b.in(-2,7,-.2,0,0,0,1,b=>b.bx(.12,12,.12));b.in(2,7,-.2,0,0,0,1,b=>b.bx(.12,12,.12))});lamp(b,183.6,2.0,-3.0,[.72,.92,1],9,1.8);lamp(b,263,-3.1,-1.4,[.72,.92,1],9,1.8);
  b.in(156.6,-5.0,-4.4,0,0,-.04,1,b=>{b.p('#20282a',.7,.4,0,2).in(0,0,-.1,0,0,0,1,b=>b.bx(3.9,1.05,.16));b.decal(3.7,.9,DEC4.fall)})}
// 창고의 앞벽과 승강로로 나가는 문
function n4wall(b){b.p(K.conc,.88,.08,0,4);b.in(HA+.5,12.2,-1.4,0,0,0,1,b=>b.box(1.6,6,7.6,.14));b.in(HA+.4,1,ZB+.1,0,0,0,1,b=>b.box(1.4,18,1.2,.1));b.p(C.haz,.6,.3,0,9).in(HA+.5,9.4,2.44,0,0,0,1,b=>b.bx(1.5,.4,.03));
  b.p(K.steel,.7,.45,0,2);b.in(SA-.4,11.6,-1.4,0,0,0,1,b=>b.box(1.8,10.4,7.6,.12));b.in(SA-.4,-.4,ZB+.2,0,0,0,1,b=>b.box(1.5,14,1,.1));b.p(C.haz,.6,.3,0,9).in(SA-.4,6.62,2.43,0,0,0,1,b=>b.bx(1.7,.34,.03));b.p(K.steel,.7,.45,0,2).in(SB+.9,-.4,ZB+.2,0,0,0,1,b=>b.box(1.5,13,1,.1))}

/* ---- 낮은 곳의 먼 풍경 : 재 폭풍 속에 선 승강기 밑동과 죽은 기중기들 ---- */
const cable=(b,x,z,r,y0=-10,y1=150,dx=0)=>b.tube([[x,y0,z],[x+dx*.5,(y0+y1)/2,z],[x+dx,y1,z]],r,7);
function crane(b,x,z,s,r=0){b.in(x,-8,z,0,r,0,s,b=>{b.p('#3a3a36',.8,.4,0,2);for(const q of[-3,3])for(const Z of[-2,2])b.in(q,9,Z,0,0,0,1,b=>b.bx(.8,18,.8));b.in(0,18.4,0,0,0,0,1,b=>b.bx(8,1.8,5.4));b.in(-9,21,0,0,0,.06,1,b=>b.bx(28,1,1.2));b.in(1,24,0,0,0,0,1,b=>b.bx(.9,10,.9));b.tube([[1,29,0],[-22,21.6,0]],.12,4);b.tube([[1,29,0],[8,20,0]],.12,4)})}
function farLow(b){seed(4242);b.p('#4a443c',.97,0,0,3).sheet(60,10,(i,j)=>{const z=lerp(-9.3,-170,Math.pow(j/10,1.6)),x=lerp(-60-(-z)*1.3,60+(-z)*1.2,i/60);return[x,lerp(topL(clamp(x,X0,HA-1),-9),-6.4,sst(0,.1,j/10))+(fb(x*.05,z*.05)-.45)*9*sst(-16,-60,z),z]});
  // 밑동 : 층층이 좁아지는 콘크리트 탑과 하늘로 사라지는 줄
  b.p('#3d3d3a',.95,0,0,4);b.in(20,0,-104,0,0,0,1,b=>{b.prism([[-34,-10],[-27,6],[-18,10],[-13,30],[-9,34],[-8,120],[8,120],[9,34],[13,30],[18,10],[27,6],[34,-10]],22,1)});b.p('#2c2e2e',.9,.2,0,2);for(let i=0;i<9;i++)b.in(20,12+i*9,-92.5,0,0,0,1,b=>b.bx(26-i*.8>18?26-i*.8:18.6,1.1,1.6));b.p('#23282a',.7,.5);for(const x of[-5,-1.7,1.7,5])cable(b,20+x,-91,.55);
  for(const[x,z,r,d]of[[-22,-58,.5,6],[-19.6,-58,.5,6],[52,-66,.55,-9],[55,-66,.55,-9],[-70,-90,.7,14],[86,-96,.8,-16]])cable(b,x,z,r,-10,150,d);
  crane(b,-26,-34,1,.3);crane(b,16,-42,1.15,-.2);crane(b,-56,-60,1.3,.1);crane(b,60,-58,1.2,.35);
  // 멈춰 선 승강기와 뒤집힌 짐칸 더미
  b.p('#3c4443',.8,.35,0,2);b.in(-1,-3.6,-21,0,.35,.22,1,b=>b.box(12,5.4,5,.3));b.p(K.dark,.6,.4);for(let i=0;i<5;i++)b.in(-5+i*2.2,-2.5,-18.6,0,.35,.22,1,b=>b.bx(1.3,1.3,.1));for(let i=0;i<34;i++){const z=-rnd(14,60),x=rnd(-60,70)+(-z)*rnd(-.4,.4),k=rnd(.9,1.4);b.p(['#46382e','#38403f','#41413b'][i%3],.85,.3,0,2).in(x,-6+rnd(0,1.6)+(i%4==0?2.6:0),z,0,rnd(-.6,.6),rnd(-.12,.12),k,b=>b.bx(6,2.6,2.5))}
  for(const[x,z,r]of[[-40,-26,.4],[34,-24,-.3],[8,-30,2.8]])b.in(x,-6.6,z,0,r,0,1.1,hulk);b.p('#33383b',.9,.1,0,4);for(let i=0;i<26;i++){const z=-rnd(70,150),x=rnd(-170,180),h=rnd(8,34);b.in(x,-8+h/2,z,0,rnd(-.2,.2),rnd()<.3?rnd(-.14,.14):0,1,b=>b.bx(rnd(8,18),h,8))}}

/* ---- 높은 곳의 먼 풍경 : 하늘로 뻗은 줄, 멀리 멈춰 선 정거장. 하늘과 땅은 셰이더가 그린다 ---- */
function wheel(b,R,n){b.p('#50575a',.7,.45,0,2);const N=40;for(const[r,w,h]of[[R,1.5,1.7],[R*.93,.6,.9]])for(let i=0;i<N;i++){if(i>25&&i<30)continue;const a=(i+.5)/N*TAU;b.in(Math.cos(a)*r,Math.sin(a)*r,0,0,0,a+R4,1,b=>b.bx(r*TAU/N*1.02,h,w))}b.p('#3b4144',.7,.5,0,2);for(let i=0;i<n;i++){const a=i/n*TAU+.2;b.in(Math.cos(a)*R*.5,Math.sin(a)*R*.5,0,0,0,a,1,b=>b.bx(R*.96,.5,.5))}b.in(0,0,0,0,R4,0,1,b=>b.lathe([[-2.4,0],[-2.4,R*.14],[2.4,R*.14],[2.4,0]],18));b.p('#1a1f22',.4,.4);for(let i=0;i<N;i+=2){if(i>25&&i<30)continue;const a=(i+.5)/N*TAU;b.in(Math.cos(a)*R,Math.sin(a)*R,.9,0,0,a+R4,1,b=>b.bx(1.1,.5,.1))}}
function farHigh(b){seed(4343);b.p('#3a4145',.6,.6,0,2);for(const[x,z,r,d]of[[139,-16,.42,0],[141,-16,.42,0],[171,-24,.6,0],[174,-24,.6,0],[177,-24,.6,0],[202,-14,.4,0],[228,-20,.5,2],[231,-20,.5,2],[246,-30,.8,-5],[262,-34,.8,3],[300,-18,.45,0],[338,-26,.7,-6]])cable(b,x,z,r,-120,130,d);
  // 줄을 묶는 고리
  b.p('#4a5154',.7,.5,0,2);for(const[x,z,w]of[[140,-16,4],[174,-24,9],[229.5,-20,5.4]])for(let y=-96+x%9;y<100;y+=19)b.in(x,y,z,0,0,0,1,b=>b.box(w,1.1,2,.12));
  // 다른 승강기들 : 멀리 나란한 줄과 멈춘 칸
  b.p('#363d40',.7,.5,0,2);for(const[x,z]of[[160,-88],[214,-104],[262,-92],[330,-110],[120,-120],[380,-100]]){for(const s of[-2,2])cable(b,x+s,z,.35,-200,200);b.in(x,(x*7%40)-16,z+1,0,0,0,1,b=>b.box(8,13,4,.6))}
  b.in(196,24,-86,0,.5,.12,1,b=>wheel(b,17,6));b.in(344,2,-66,0,-.22,-.08,1,b=>wheel(b,34,8));b.in(118,-34,-150,0,.7,.3,1,b=>wheel(b,22,6));
  // 궤도 정거장의 몸통과, 허브에서 퍼진 줄
  b.in(356,-2,-74,0,0,.05,1.1,b=>{b.p('#30363a',.85,.2,0,4);b.in(0,0,0,0,0,R4,1,b=>b.lathe([[-20,0],[-20,5],[-14,7.5],[-3,7.5],[-2,10],[4,10],[5,7],[16,6],[20,3],[20,0]],20));b.p('#1a1f22',.4,.4);for(let i=0;i<8;i++)for(const y of[-9,-6,8,11])b.in(-5+i*1.45,y,7.1,0,0,0,1,b=>b.bx(.8,.8,.2))});b.p('#5b6467',.5,.6);for(let i=0;i<15;i++){const a=1.75+i*.205,L=70+rnd(0,40);b.tube([[331,0,-24],[331+Math.cos(a)*L,Math.sin(a)*L,-24+rnd(-6,8)]],.10,4)}
  // 떠다니는 잔해
  for(let i=0;i<60;i++){const z=-rnd(9,70),x=rnd(140,350),y=rnd(-26,30),s=rnd(.3,1.6);if(z>-13&&Math.abs(y)<9)continue;b.p(i%3?'#363c3d':'#2c3031',.8,.4,0,4).in(x,y,z,rnd(0,3),rnd(0,3),rnd(0,3),s,b=>i%4?b.bx(rnd(.8,2.6),rnd(.15,.5),rnd(.6,1.6),1):b.box(1.6,1,1,.1))}}

/* ---- 승강로의 뒷벽 : 세상을 바로 세운 채로 만든 한 장(폭 17, 높이 12). 화면이 돌아가면 함께 눕는다 ---- */
const WL=[-4.8,0,4.8]; // 짐차가 오르내리는 줄
const wallOf=b=>{seed(4545);const H=LFT.H,W=LFT.W+.3;b.p('#3f4644',.85,.25,0,1).sheet(16,6,(i,j)=>[lerp(-W,W,i/16),lerp(0,H,j/6),ZB],(i,j)=>.8+.2*Math.cos(j/6*TAU));
  // 층을 나누는 큰 들보와 난간, 벽 안으로 난 어두운 구멍
  b.p(K.steel,.65,.5,0,2).in(0,.35,ZB+.45,0,0,0,1,b=>b.bx(W*2,.7,.9));b.in(0,1.0,ZB+.85,0,0,0,1,b=>b.bx(W*2,.08,.08));for(let x=-7.5;x<8;x+=2.5)b.in(x,.85,ZB+.85,0,0,0,1,b=>b.bx(.08,.5,.08));b.p(C.haz,.7,.25,0,9).in(0,.14,ZB+.92,0,0,0,1,b=>b.bx(W*2,.2,.02));
  for(const[x,y]of[[-2.4,6.6],[2.4,5.4]]){b.p('#12171a',.9).in(x,y,ZB+.05,0,0,0,1,b=>b.bx(2.1,4.4,.06));b.p(K.plate,.7,.45,0,2);for(const s of[-1,1])b.in(x+s*1.15,y,ZB+.25,0,0,0,1,b=>b.bx(.24,4.8,.5));b.in(x,y+2.3,ZB+.25,0,0,0,1,b=>b.bx(2.5,.28,.5))}
  for(const x of WL){b.p('#2b3134',.6,.55,0,2);for(const s of[-.85,.85])b.in(x+s,H/2,ZB+.5,0,0,0,1,b=>b.bx(.26,H,.6));b.p(K.rust,.65,.55,0,2);for(let y=1.4;y<H;y+=2.1)b.in(x,y,ZB+.45,0,0,0,1,b=>b.bx(1.5,.2,.3))}
  b.p('#4a5154',.5,.6,0,2);for(const[x,r]of[[-7.3,.30],[-6.6,.22],[7.2,.36]])b.in(x,H/2,ZB+.6,0,0,R4,1,b=>b.lathe([[-H/2,r],[H/2,r]],8));b.p(K.rust,.7,.5,0,2);for(const[x,w]of[[-6.95,1.6],[7.2,1.1]])b.in(x,8.8,ZB+.65,0,0,0,1,b=>b.bx(w,.34,.8));
  b.p('#59605e',.5,.3).in(2.6,10.6,ZB+.6,0,0,0,1,b=>b.bx(1.6,.18,.3));b.p([.72,.92,1],.4,0,1.2,5).in(-2.4,10.6,ZB+.6,0,0,0,1,b=>b.bx(1.6,.14,.3));
  for(let i=0;i<4;i++)b.p(i%2?K.rust:K.plate,.75,.4,0,2).in(rnd(-7,7),rnd(2,11),ZB+rnd(.1,.4),0,rnd(-.3,.3),rnd(-.5,.5),1,b=>b.bx(rnd(.6,1.5),rnd(.4,1.1),.08))};
Object.assign(M,{lwall:new Mesh(7,wallOf,{st:4,shadow:0})});

/* ---- 그때그때 그리는 것 : 벽, 승강로의 등, 재 폭풍과 먼지 ---- */
// 덩어리마다의 행렬과, 그 덩어리의 좌표로 보이는 폭. r은 화면이 돌아간 각(0 바로 선 세상, -90도 승강로)
const turn=(P,Q,a)=>mm(T(P,0,0),mm(RZ(a),T(-Q,0,0))),phOf=()=>G&&G.el?G.el.ph:0,rollOf=()=>G&&G.el?G.el.r:0;let gmK='',gmV=null;
function gmAt(cx){const ph=phOf(),r=rollOf(),k=cx+'|'+ph+'|'+r;if(k==gmK)return gmV;gmK=k;const w=F.hw*1.35+2,P=ph>2?E:SX;return gmV=[null,
    ph<2?{m:turn(SX,SX,r),a:ph?SX-36:cx-w,b:ph?SX+36:cx+w}:ph==2&&cx<SX+44?{m:turn(SX,SX,r),a:SX-15,b:SX+18}:null,
    ph==0&&cx<SX-48||ph==4&&cx>E+48?null:{m:turn(P,P,r+R4),a:ph==2?cx-w:P-44,b:ph==2?cx+w:P+36},
    ph==4?{m:turn(E,U,0),a:cx-D-w,b:cx-D+w}:ph==3?{m:turn(E,U,r),a:U-36,b:U+36}:ph==2&&cx>E-44?{m:turn(E,U,r),a:U-15,b:U+15}:null]}
const lampAt=(l,cx)=>{const g=gmAt(cx)[l.g];if(!g)return null;const m=g.m,q=l.slice();q[0]=m[0]*l[0]+m[4]*l[1]+m[12];q[1]=m[1]*l[0]+m[5]*l[1]+m[13];q.a=Math.atan2(m[1],m[0]);return q};
function draw(cx){const ph=phOf(),r=rollOf(),g=gmAt(cx)[2];if(g){const P=ph>2?E:SX,h0=ph>2?E-SX:0,hc=ph==2?cx-SX:h0,H=LFT.H,R=ph==2?F.hw*1.3:26,c=Math.cos(r),s=Math.sin(r);for(let i=Math.floor((hc-R)/H);i*H<hc+R;i++){if(i<-1)continue;const h=i*H-h0,m=mm(T(P,0,0),mm(RZ(r),T(0,h,0)));GFX.put(M.lwall,m);const u=-2.4,v=h+10.6,x=P+u*c-v*s,y=u*s+v*c;if(Math.abs(x-cx)<F.hw+4&&Math.abs(y)<14){GFX.light(x,y,-2.2,12,1.3,1.65,1.85,3);GFX.sp(1,0,x,y,ZB+1,2.0,.8,.26,.35,.38,1,r)}}}
  for(const l0 of LAMPS){const l=lampAt(l0,cx);if(l&&Math.abs(l[0]-cx)<F.hw+4)GFX.sp(0,6,l[0]+2.6*Math.sin(l.a),l[1]-2.6*Math.cos(l.a),l[2]-.6,2.7,1.4,.13,.17,.19,.7,l.a-R4)}}
function rain(cx){const ph=phOf(),r=rollOf(),lo=ph==0,v=G?G.v:0,hi=ph>2,cs=Math.cos(r),sn=Math.sin(r);for(let i=0;i<flakes.length;i++){const f=flakes[i],k=(40-f.z)/40,W=F.hw*k*1.12,wrap=(a,w)=>((a%(2*w))+2*w)%(2*w)-w;
    if(hi){if(i>90)break;const x=cx+wrap(f.x*W-cx*.9-time*.006*f.v,W),y=wrap(f.y*11*k+time*.003*(f.o-3),11*k),g=.5+.5*Math.sin(time*.04*f.v+f.o*5);if(ph==4&&x<E+SW)continue;GFX.sp(0,7,x,y,f.z,f.r*1.1,f.r*.7,.55*g+.12,.62*g+.13,.70*g+.14,f.a*.8,f.o+time*.01,f.o);continue}
    // 승강로의 먼지 : 세상의 아래쪽, 곧 화면의 왼쪽으로 길게 흐른다
    if(!lo){if(i>130)break;const q=wrap(f.y*W-cx-time*.05*f.v,W),u=f.x*8;GFX.sp(0,7,cx+u*cs-q*sn,u*sn+q*cs,f.z>-4?f.z:f.z*.13,f.r*(1+v*38),f.r*.8,.42,.45,.46,f.a*.6,r+R4,f.o);continue}
    // 재 폭풍 : 옆으로 길게 날린다. 창고 안에는 들어오지 않는다
    const x=cx+wrap(f.x*W-cx-time*.13*f.v,W),y=wrap(f.y*11*k-time*.02*f.v+Math.sin(time*.03+f.o)*.4,11*k);if(x>HA-1)continue;GFX.sp(0,7,x,y,f.z,f.r*5.2,f.r*1.1,.46,.42,.37,f.a*.75,.14,f.o)}}
const L0={key:[.86,.78,.68],rim:[.62,.50,.40],a0:[.044,.039,.034],a1:[.100,.096,.092],h0:[.100,.090,.078],h1:[.030,.029,.028],hg:[.050,.040,.030],ash:.9,disc:0,cloud:1,wet:0,vac:0},L1={...L0,key:[.46,.54,.56],rim:[.30,.46,.52],a0:[.026,.033,.035],a1:[.066,.082,.086],h0:[.020,.024,.026],h1:[.008,.010,.011],hg:[0,0,0],ash:.15},L2={...L0,key:[1.30,1.33,1.36],rim:[.62,.84,1.10],a0:[.020,.028,.040],a1:[.030,.038,.050],h0:[.010,.014,.020],h1:[.003,.004,.006],hg:[0,0,0],ash:0,cloud:0,vac:1};
const mix=(a,b,k)=>{const r={};for(const i in a)r[i]=Array.isArray(a[i])?a[i].map((v,j)=>lerp(v,b[i][j],k)):lerp(a[i],b[i],k);return r};
// 하늘은 승강로에 들어서자마자 궤도의 것으로 바꾼다. 벽에 가려 바뀌는 것이 보이지 않는다
const SKY4=['h0','h1','hg','disc','cloud','vac'],env=cx=>{const e=mix(mix(L0,L1,sst(HA-6,HA+14,cx)),L2,sst(E-2,E+12,cx));if(cx>SX+8)for(const k of SKY4)e[k]=L2[k];return e};
// 덩어리에 번호를 매긴다. 궤도와 지상은 x로 가른다
const grp=(f,J)=>J.map(j=>()=>{const n=GFX.fixed.length,m=LAMPS.length;j();for(const s of GFX.fixed.slice(n))s.g=f((s.x0+s.x1)/2);for(const l of LAMPS.slice(m))l.g=f(l[0])}),low=x=>x<100?1:3;
const G0=x=>x<SX+SW?FL(Math.min(x,SA)):-7.4,G1=x=>x>E-6.4&&x<E+5.4?-12:-SW,G2=x=>x<E+SW?-30:FL(x-D),C0=x=>ceil(x),C1=x=>x<SX+6?14:SW,C2=()=>30;
let tb=null;const side=()=>{const p=phOf();return p<2?0:p==2?1:2},setTab=()=>{tb=tb||[[G0,C0],[G1,C1],[G2,C2]].map(([f,c])=>tabOf(f,c));TB=tb[side()]};
return{n:4,name:'궤도 승강기',X0,X1:X1+D,CE:CE+D,floor:G0,ceil:C0,top:x=>[G0,G1,G2][side()](x),SL,side,setTab,HOLE,km:[150,1],leg:cx=>phOf()<1?['승강로까지',SX-cx]:phOf()<4?['상층 승강장으로','올라가는 중']:['구역 끝까지',CE+D-cx],rain,plate:plate4,draw,glow:()=>[.12,.05],env,gm:gmAt,roll:rollOf,lampAt,
  jobs:()=>[...grp(low,[...slices(X0,SA,slice),...slices(SB-6,X1,slice),split(props,X0,X1),solo(farLow,-999,HA,0),solo(farHigh,SB,1999,0)]),...grp(()=>2,[...slices(SX-42.2,E+26,tube),split(tubeProps,SX,E)])],inside:(x,z)=>x>HA&&x<E+SW&&z>ZB,smoke:x=>x<HA-4}})();
