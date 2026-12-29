'use strict';
/* 종전 이후 : 1구역 「재가 내리는 참호」의 지형과 풍경. 싸움에 쓰는 바닥과 천장도 여기서 정한다 */
const X0=-36,CE=310,X1=CE+42,BK0=188,BK1=224,ZF=2.3,ZB=-4.8,PIT=234,SH=100; // PIT : 여기서 참호의 벽이 끊기고 무인 지대가 열린다. SH : 조차장을 끼우느라 대피소가 밀린 만큼
const rise=(x,a,b,c,d)=>sst(a,b,x)*(1-sst(c,d,x)),inBk=x=>rise(x,BK0-3,BK0,BK1,BK1+3);
// yd 평평한 조차장, nml 패이고 솟은 무인 지대(보스가 나오는 빈터 앞까지)
const yd=x=>rise(x,93,99,181,187),nml=x=>sst(PIT,PIT+5,x)*(1-sst(CE-22,CE-12,x));
// 바닥 : 낮은 참호, 언덕 둘, 조차장, 평평한 대피소, 무인 지대의 둔덕과 구덩이, 보스가 나오는 빈터
const hillAt=x=>3.3*rise(x,45,50.5,57.5,62)+2.6*rise(x,71.5,76,82,86);
const floorAt=x=>-7.2+hillAt(x)+1.3*inBk(x)+.2*yd(x)-.2*sst(CE-16,CE-8,x)+nml(x)*(1.7*rise(x,237,240.5,242.5,246)-1.1*rise(x,248,251.5,255,258.5)+1.5*rise(x,258.5,261.5,263,266.5)+1.3*rise(x,284.5,287,288.5,292))+(fb(x*.35,2)-.45)*.6*(1-inBk(x)*.9)*(1-yd(x)*.9)*(1+nml(x));
// 쓰러진 거포 : 포구가 x=50, 오른쪽으로 갈수록 내려온다
const GUN={x:50,y:9.5,k:.075,r:x=>1.62+(x-50)*.008},gunY=x=>GUN.y-(x-GUN.x)*GUN.k;
// 천장 : 거포, 조차장의 무너진 철교, 대피소로 기운 지붕판, 대피소, 쓰러진 보행 병기의 배
const BRG=[105,109,117.5,121.5],WLK=[265,269.5,280.5,285];
const ceilAt=x=>x>BK0&&x<BK1?4.9-.5*rise(x,BK0+8,BK0+12,BK1-12,BK1-8):x>GUN.x&&x<96?gunY(x)-(x<89?GUN.r(x):2.35)+Math.max(0,x-93.4)*2.8:x>BRG[0]&&x<BRG[3]?lerp(11,5,rise(x,...BRG)):x>BK0-9&&x<=BK0?lerp(11,4.9,(x-BK0+9)/9):x>WLK[0]&&x<WLK[3]?lerp(11,3.5,rise(x,...WLK)):30;
const wallAt=x=>lerp(.15+1.0*Math.sin(x*.16+.6)+.5*Math.sin(x*.07),13,sst(BK0-.6,BK0,x)*(1-sst(BK1,BK1+.6,x)))-2.2*rise(x,95,101,BK0-12,BK0-4);
// 길을 둘로 나누는 무너진 판 : [왼쪽, 오른쪽, 아래, 위]
const SLABS=[[BK0+11,BK0+21,-1.35,.35]],YSL=[[124,129.6,2.2,4.9],[150,155.6,3.4,6.1]]; // YSL : 조차장의 기중기에 매달린 짐칸 둘
let LAMPS=[],FLASH=[]; // 지금 구역의 등과, 멀리서 쏘는 포 [x,y,z]
const GAPS=[[34.4,37.8],[PIT,X1]],gap=x=>GAPS.some(g=>x>g[0]&&x<g[1])||x>BK0-.8&&x<BK1+.8;
const pit=(x,z)=>{const n=(fb(x*.35+9,z*.35+4)-.45)*3;return sst(PIT-.6,PIT+3.6,x+n*.45)*(1-sst(-18,-24.5,z+n))};
// 철길 : 참호의 처음부터 뒷벽 쪽 바닥을 따라오다가(언덕은 앞쪽에만 있고 철길은 그 뒤로 지난다) 조차장에서 싸움이 벌어지는 자리로 휘어 나온다
const RZ0=-2.25,railZ=x=>RZ0*(1-sst(92,104.5,x)),bedAt=x=>floorAt(x)-hillAt(x),bedY=x=>x<99?lerp(-7.12,-7.0,sst(93,99,x)):floorAt(x),onBed=(x,z)=>(1-sst(93,99,x))*sst(-.3,-1.0,z)*(1-sst(-3.5,-4.1,z));
const topAt=(x,z)=>{const k=(1-inBk(x)*.93)*(1-yd(x)*.85),o=x<99&&z<-.3?onBed(x,z):0;return o>=1?bedY(x)-.02:lerp(floorAt(x)-(x<90?hillAt(x)*sst(-.3,-1.0,z):0)+(fb(x*.13,z*.13)-.45)*3.4*sst(-4.4,-9,z)*nml(x)+((fb(x*.9+3,z*.9+7)-.45)*.75+(fb(x*3,z*3)-.45)*.25)*k+sst(-3.2,-4.8,z)*.6*k*(1-sst(PIT-1,PIT+3,x)),bedY(x)-.02,o)};
const cutAt=(x,y)=>ZF+(fb(x*.7+50,y*.7+4)-.5)*1.5+(fb(x*2.6+50,y*2.6+20)-.5)*.6;
const farY0=(x,z)=>{const d=-5.2-z,k=sst(0,14,d),w=x>BK0-.8&&x<BK1+.8?1.2:wallAt(x);return lerp(w+.1,-.6+(fb(x*.09+40,z*.09+40)-.45)*7*sst(4,40,d),k)+(fb(x*.5+40,z*.5+40)-.45)*1.1*sst(0,4,d)};
const farY=(x,z)=>{const g=farY0(x,z),k=x>PIT-3?pit(x,z):0;return k?lerp(g,topAt(x,z)+.9*sst(-9,-19,z),k):g};

// 이웃 조각과 이어지는 매끈한 격자. shade는 구석의 어둠
B.prototype.sheet=function(nu,nv,f,shade){const g=[];for(let i=-1;i<=nu+1;i++){g[i+1]=[];for(let j=0;j<=nv;j++)g[i+1][j]=f(i,j)}const c=this.c,N=(i,j)=>norm(cross(sub(g[i+2][j],g[i][j]),sub(g[i+1][Math.min(nv,j+1)],g[i+1][Math.max(0,j-1)]))),V=[];for(let i=0;i<=nu;i++){V[i]=[];for(let j=0;j<=nv;j++)V[i][j]=[g[i+1][j],N(i,j),shade?shade(i,j):1]}
  const p=v=>{this.c=mul(c,v[2]);this.v(v[0],v[1])};for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=V[i][j],b=V[i+1][j],d=V[i+1][j+1],e=V[i][j+1];p(a);p(b);p(d);p(a);p(d);p(e)}this.c=c;return this};
// 아래가 어두운 세로 판 하나
B.prototype.slat=function(x,w,y0,y1,z,d,tilt=0,k0=.42){const c=this.c,h=w/2,q=(a,b,e,f,n)=>{const V=[[a,k0],[b,k0],[e,1],[a,k0],[e,1],[f,1]];for(const[v,k]of V){this.c=mul(c,k);this.v(v,n)}};const t=tilt*(y1-y0);q([x-h,y0,z],[x+h,y0,z],[x+h+t,y1,z],[x-h+t,y1,z],[0,0,1]);q([x+h,y0,z],[x+h,y0,z-d],[x+h+t,y1,z-d],[x+h+t,y1,z],[1,0,0]);q([x-h,y0,z-d],[x-h,y0,z],[x-h+t,y1,z],[x-h+t,y1,z-d],[-1,0,0]);this.c=c;this.quad([x-h+t,y1,z],[x+h+t,y1,z],[x+h+t,y1,z-d],[x-h+t,y1,z-d],[0,1,0]);return this};

function chunk(b,a,z1){const L=z1-a,nx=Math.round(L/.34),dx=L/nx,bk=x=>x>BK0&&x<BK1,mid=(a+z1)/2;seed(Math.round(a*13+7777));
  const nz=9,ny=9;b.p(C.earth,.95,0,0,3);b.sheet(nx,nz,(i,j)=>{const x=a+i*dx,z=lerp(ZF,ZB,j/nz);return[x,topAt(x,z)-sst(ZF-1,ZF,z)*.25,j?z:cutAt(x,topAt(x,z)-.25)]},(i,j)=>lerp(1,.42,sst(a<96?.68:.45,1,j/nz)*(1-sst(PIT,PIT+4,a+i*dx)))*lerp(1,.8,inBk(a+i*dx)));
  b.p('#3a322b',.97,0,0,3).sheet(nx,ny,(i,j)=>{const x=a+i*dx,t=topAt(x,ZF)-.25,y=lerp(t,-13,Math.pow(j/ny,1.25));return[x,y,cutAt(x,y)]},(i,j)=>lerp(1,.45,j/ny));
  // 뒷벽 : 참호는 흙과 널말뚝, 대피소는 콘크리트
  const A=clamp(a,BK0,BK1),Z=clamp(z1,BK0,BK1);
  if(Z>A){const n=Math.round((Z-A)/.8),d=(Z-A)/n;b.p('#5d5b55',.9,0,0,4).sheet(n,6,(i,j)=>{const x=A+i*d;return[x,lerp(floorAt(x)-.4,ceilAt(clamp(x,BK0+.01,BK1-.01))+.3,j/6),ZB]},(i,j)=>[.38,.7,.95,1,.9,.7,.45][j]);
    b.p('#65625b',.9,0,0,4).sheet(n,5,(i,j)=>{const x=clamp(A+i*d,BK0+.01,BK1-.01);return[A+i*d,ceilAt(x),lerp(ZB,ZF,j/5)]},(i,j)=>lerp(.4,.8,j/5));
    b.p('#4d4a44',.92,0,0,4).sheet(n,2,(i,j)=>{const x=clamp(A+i*d,BK0+.01,BK1-.01),y=ceilAt(x);return[A+i*d,y+j*.65,ZF+.05]});b.p('#3a322b',.97,0,0,3).sheet(n,7,(i,j)=>{const x=A+i*d,y=lerp(ceilAt(clamp(x,BK0+.01,BK1-.01))+1.3,14,j/7);return[x,y,cutAt(x,y)-.25]},(i,j)=>lerp(.9,.5,j/7));
    // 기둥, 보, 관, 등
    for(let x=Math.ceil(A/6)*6;x<Z;x+=6){const y0=floorAt(x)-.3,y1=ceilAt(clamp(x,BK0+.1,BK1-.1));b.p('#57544d',.9,0,0,4);b.in(x,(y0+y1)/2,ZB+.35,0,0,0,1,b=>b.box(.9,y1-y0+.4,.8,.08));b.in(x,y1-.28,(ZB+ZF)/2,0,0,0,1,b=>b.bx(.8,.6,ZF-ZB))}
    b.p(C.rust,.7,.5,0,2);for(const[y,r]of[[3.7,.2],[3.15,.12],[-4.9,.15]])b.tube(Array.from({length:Math.max(2,n+1)},(_,i)=>[A+i*d,y+(i%5==0?.03:0),ZB+.8]),r,7)}
  const step=.62;for(let x=Math.ceil(a/step)*step;x<z1;x+=step){if(gap(x))continue;const h=wallAt(x)+rnd(-.35,.45),k=Math.round(x/step)&1;if(rnd()<.04)continue;b.p(rnd()<.22?'#4c3f38':rnd()<.5?'#434a4d':'#394043',.6,.5,0,2).slat(x+step/2,step*(k?.96:.72),bedAt(x)-.6,h,ZB+(k?.02:.34),.3,rnd()<.06?rnd(-.05,.05):0)}
  if(!bk(mid)||A>a||Z<z1){const n=Math.round(L/1.2),d=L/n;for(const[p,q]of[[a,Math.min(z1,BK0)],[Math.max(a,BK1),Math.min(z1,PIT+5)]])if(q>p){const n=Math.max(1,Math.round((q-p)/(p>PIT-8?.5:1.2))),d=(q-p)/n;b.p(C.earth,.95,0,0,3).sheet(n,5,(i,j)=>{const x=p+i*d,w=x>BK0-1&&x<BK1+1?.8:wallAt(x),y=lerp(bedAt(x)-.5,x>PIT-3?farY(x,ZB-.4)+.05:w+.12,j/5);return[x,y,ZB-.35-(fb(x*.8+40,y*.8+40)-.4)*1.1]},(i,j)=>lerp(.4,1,j/5))}}
  for(let x=Math.ceil(a/4.3)*4.3;x<z1;x+=4.3){if(gap(x))continue;const lo=bedAt(x)-.4,h=wallAt(x);b.p(C.wood,.9,0,0,6);b.in(x,(lo+h)/2+.3,ZB+.72,0,0,1.5708+rnd(-.03,.03),1,b=>b.bx(h-lo+1.2,.36,.36));if(rnd()<.5)b.in(x+rnd(.4,.8),lo+1.9,ZB+1.15,.35,0,1.5708+rnd(.1,.3),1,b=>b.bx(3.6,.24,.24));
    b.p(C.rust,.75,.4,0,2);for(const k of[.36,.78])if(rnd()<.86&&!gap(x+4.3)&&!gap(x+2)){const Y=x=>lerp(bedAt(x),wallAt(x),k);b.in(x+2.2,Y(x+2.2),ZB+.5,0,0,Math.atan2(Y(x+4.3)-Y(x),4.3)*.7,1,b=>b.bx(4.25,.26,.16))}}
  // 벽을 따라 늘어진 전선과 관, 모래주머니, 철조망
  const run=(k,s,r,z,seg)=>{const P=[];for(let x=a;x<=z1+.01;x+=L/14){if(x>BK0-1&&x<BK1+1||x>PIT)break;P.push([x,lerp(bedAt(x),wallAt(x),k)-s*Math.abs(Math.sin(x*.73+k*9)),z])}if(P.length>1)b.tube(P,r,seg)};if(a<BK0-1||a>=BK1-.1){b.p(C.dk,.6,.3);run(.64,.32,.05,ZB+.92,4);run(.88,.32,.045,ZB+.92,4);b.p(C.rust,.7,.5,0,2);run(.18,0,.17,ZB+.75,7)}
  for(let x=Math.ceil(a/.82)*.82;x<z1;x+=.82)for(let r=0;r<2;r++){if(rnd()<.18+r*.35||gap(x))continue;b.p(rnd()<.5?'#6d6350':'#5d5647',.95,0,0,6);b.in(x+r*.4+rnd(-.05,.05),wallAt(x)+.22+r*.34,ZB-.35+rnd(-.08,.08),0,rnd(-.2,.2),rnd(-.08,.08),[.50,.21,.34],b=>b.ball(1,8,5))}
  if(a<BK0-12||a>BK1+2){const e=Math.min(z1,a<BK0?BK0-1:PIT+.4);b.p('#3b3533',.6,.6);const y=.95,z=-5.9,R=.52,P=[];for(let x=a;x<=e;x+=.10){const q=x*6.4;P.push([x+Math.sin(q)*.1,wallAt(x)+y+Math.cos(q)*R+Math.sin(x*.5)*.12,z+Math.sin(q)*R])}b.tube(P,.026,3);for(let x=Math.ceil(a/5.1)*5.1;x<e;x+=5.1)b.p(C.rust,.7,.4,0,2).in(x+rnd(-1,1),wallAt(x)+.9,-6,0,0,rnd(-.16,.16),1,b=>b.bx(.09,2.6,.09))}
  // 바닥의 돌과 탄피, 단면에 박힌 것들
  for(let i=0;i<L*1.5;i++){const x=rnd(a,z1),z=rnd(-4,1.9),s=rnd(.05,.24);b.p('#5b5348',.95,0,0,3).in(x,topAt(x,z)+s*.3,z,rnd(0,3),rnd(0,3),0,s,b=>b.ball(1,5,4,n=>.75+.5*h2(n[0]*3+i,n[1]*5)))}
  for(let i=0;i<L*.7;i++){const x=rnd(a,z1),z=rnd(-3.8,1.8);b.p('#7d6331',.45,.8,0,2).in(x,topAt(x,z)+.09,z,0,rnd(0,3),rnd(-.1,.1),rnd(.7,1.25),b=>b.lathe([[-.32,.105],[.2,.085],[.26,.065],[.36,.065]],7))}
  for(let i=0;i<L*.45;i++){const x=rnd(a,z1),y=floorAt(x)-rnd(1.2,3.6),z=cutAt(x,y)+.02,k=i%4;b.p(k==2?'#6f6658':C.rust,.75,.45,0,k==2?4:2);if(k<2)b.in(x,y,z,0,1.25+rnd(-.2,.2),rnd(-.5,.5),1,b=>b.lathe([[-.7,.24],[.25,.24],[.25,.17],[-.2,.15]],12));else if(k==2)b.in(x,y,z-.15,0,rnd(-.4,.4),rnd(-.6,.6),1,b=>b.bx(rnd(.9,1.8),rnd(.3,.6),.7));else b.in(x,y,z,.3,.3,0,1,b=>{b.in(0,0,0,0,1.5708,0,1,b=>b.lathe([[-.1,.42],[.1,.42],[.1,.16]],14));for(let j=0;j<8;j++)b.in(0,0,0,0,0,j*.785,1,b=>b.in(.47,0,0,0,0,0,1,b=>b.bx(.16,.15,.18)))})}}

const lamp=(b,x,y,z,c=[1,.62,.28],r=9,k=3.4)=>{b.p(C.dk,.5,.5).in(x,y+.16,z,0,0,0,1,b=>b.bx(.3,.14,.3));b.p(c,.4,0,5,5).in(x,y,z,0,0,0,.13,b=>b.ball(1,8,6));LAMPS.push([x,y-.1,z+.9,r,c[0]*k,c[1]*k,c[2]*k])};
const rubble=(b,x,y,z,n,w,h,a=.2,c=.9)=>{for(let i=0;i<n;i++){const s=rnd(a,c),t=rnd();b.p(t<.2?'#56534c':'#443a31',.95,0,0,t<.2?4:3).in(x+rnd(-w,w),y+rnd(-.2,h)*(1-Math.abs(rnd(-1,1))*.5),z+rnd(-1.4,1.4),rnd(0,3),rnd(0,3),rnd(0,3),s,b=>b.ball(1,s>.5?10:7,s>.5?7:5,n=>.55+.75*ns(n[0]*1.7+i*3,n[1]*1.7+n[2]*1.3)+.22*ns(n[0]*4.5+i,n[1]*4.5-n[2]*4)))}};
// 전장에 놓인 것들
function props(b){seed(41);const deadS=(x,z,r,s=1)=>b.in(x,topAt(x,z)-.15,z,0,.45,r,s,b=>{b.p(C.rust,.8,.3,0,2);sentBase(b);b.in(.05,1.0,0,0,0,0,1,b=>b.in(0,0,0,0,0,0,[1,.6,1],sentNeck));b.in(.05,1.6,0,0,0,.55,1,b=>{const p=b.p;b.p=(c,ro,me,em,pt)=>p.call(b,c,ro,me,0,pt);sentHead(b);delete b.p})});
  // 제7대피소의 바깥문
  b.in(36.1,floorAt(36)+1.75,-4.7,0,0,0,1,b=>{b.p(C.conc,.9,0,0,4);for(const s of[-1,1])b.in(s*1.75,.3,0,0,0,0,1,b=>b.box(.75,4.5,1.3,.1));b.in(0,2.75,.1,0,0,0,1,b=>b.box(4.9,.85,1.7,.12));b.p('#0b0c0d',1).in(0,.2,-.5,0,0,0,1,b=>b.bx(2.9,4.2,.2));b.p(C.oliv2,.6,.5,0,1).in(-1.05,.05,.95,0,-1.05,.03,1,b=>b.box(1.3,3.7,.14,.05));b.p(C.haz,.6,.2,0,9).in(0,2.42,.98,0,0,0,1,b=>b.bx(3.4,.16,.06));b.in(0,2.82,1.0,0,0,0,1,b=>b.decal(2.35,.80,DEC.shel))});
  lamp(b,37.85,floorAt(36)+3.9,-3.9);for(const x of[4,20,66,228])lamp(b,x,wallAt(x)-.5,-3.5,[1,.55,.24],8,2.6);
  const helm=(x,z)=>{const y=topAt(x,z);b.p(C.wood,.9,0,0,6).in(x,y+.55,z,0,0,.09,1,b=>b.bx(.11,1.5,.11));b.p('#59614f',.7,.2,0,1).in(x-.08,y+1.28,z,.1,0,1.72,1.15,b=>b.lathe([[.0,.36],[.06,.38],[.07,.30],[.2,.27],[.33,.15],[.36,0]],16))};helm(39.6,.9);helm(12.5,.4);helm(13.7,.9);helm(231,.6);
  deadS(15,-4.25,.2,.85);deadS(66.6,-4.25,-.25,.85);deadS(233.5,-2.6,.3);rubble(b,-8,-7,.9,14,3,.6,.2,.6);rubble(b,68,-7.2,.9,20,4,.6,.2,.6);rubble(b,BK0-1.6,floorAt(BK0-2),-3.2,20,1.4,1.2,.3,.8);rubble(b,BK1+2.5,-6.9,-2,24,2.4,1.2,.3,.9);
  // 대피소 들머리와 끝
  for(const[x,s]of[[BK0,-1],[BK1,1]]){b.p('#5d5b55',.9,0,0,4);b.in(x,9.2,(ZF+ZB)/2-.6,0,0,0,1,b=>b.box(1.4,8.6,ZF-ZB+1.6,.15));b.in(x,-.8,ZB+.2,0,0,0,1,b=>b.box(1.3,13,1.6,.12));b.p(C.haz,.6,.3,0,9).in(x,5.15,ZF+.24,0,0,0,1,b=>b.bx(1.36,.3,.03))}
  b.in(SH+93,1.8,ZB+.06,0,0,0,1,b=>b.decal(4.6,1.45,DEC.bay));b.in(SH+97,-1.6,ZB+.06,0,0,.05,1,b=>b.decal(1.5,2.3,DEC.post));b.in(SH+111.3,-1.5,ZB+.06,0,0,-.04,1,b=>b.decal(1.5,2.3,DEC.post2));b.in(SH+116.4,1.4,ZB+.06,0,0,0,1,b=>b.decal(3.6,1.0,DEC.arrow));b.in(SH+116.6,.2,ZB+.06,0,0,0,1,b=>b.decal(3.2,.95,DEC.warn));
  for(const x of[91,99,107])lamp(b,SH+x,3.0,-3.4,[.72,1,.86],11,3.0);for(const x of[115,122])lamp(b,SH+x,3.0,-3.4,[1,.22,.12],10,4.2);
  // 아무도 눕지 않는 침대와 의자
  for(const x of[94.2,103,105.6,112.8].map(x=>x+SH)){const y=topAt(x,-3.6);b.p(C.gra,.6,.5,0,2);for(const h of[.6,1.9]){b.in(x,y+h,-3.7,0,0,0,1,b=>b.bx(2.2,.09,1.1));b.p('#6a665a',.95,0,0,6).in(x,y+h+.13,-3.7,0,0,rnd(-.03,.03),1,b=>b.bx(2.0,.16,.95));b.p(C.gra,.6,.5,0,2)}for(const s of[-1,1])for(const z of[-3.2,-4.2])b.in(x+s*1.1,y+1.2,z,0,0,0,1,b=>b.bx(.08,2.5,.08))}
  b.p(C.wood,.9,0,0,6);for(const[x,r]of[[SH+98.2,0],[SH+108.8,1.45]]){const y=topAt(x,-2.4);b.in(x,y+(r?.3:.5),-2.4,0,.5,r,1,b=>{b.bx(.6,.07,.6);b.in(-.27,.4,0,0,0,0,1,b=>b.bx(.06,.8,.6));for(const s of[-1,1])for(const z of[-1,1])b.in(s*.25,-.3,z*.25,0,0,0,1,b=>b.bx(.06,.6,.06))})}
  // 길을 나누는 무너진 판
  for(const[a,c,y,Y]of SLABS){b.p('#5a5750',.9,0,0,4).in((a+c)/2,(y+Y)/2,-1.1,0,0,0,1,b=>b.box(c-a,Y-y,5.6,.16));b.p('#3f3d38',.9,0,0,4);for(let x=a+1;x<c;x+=2.2)b.in(x,(y+Y)/2+rnd(-.3,.3),1.72,0,0,rnd(-.4,.4),1,b=>b.bx(rnd(.3,1.3),.05,.04));b.p(C.rust,.6,.6,0,2);for(const e of[a,c])for(let i=0;i<5;i++)b.tube([[e,lerp(y+.2,Y-.2,i/4),lerp(1.2,-2.5,i/4)],[e+(e==a?-1:1)*rnd(.4,.8),lerp(y+.2,Y-.2,i/4)+rnd(-.2,.1),lerp(1.2,-2.5,i/4)],[e+(e==a?-1:1)*rnd(.8,1.3),lerp(y,Y,i/4)-rnd(.2,.5),lerp(1.2,-2.5,i/4)]],.045,4);b.p(C.steel,.6,.6,0,2);for(const x of[a+1.6,c-1.6])b.in(x,(Y+4.4)/2,-3.4,0,0,0,1,b=>b.bx(.3,4.4-Y+.4,.3))}
  // 보스가 뚫고 나온 자리
  rubble(b,PIT+.6,-6.9,-3.4,26,1.5,2.6,.25,.95);rubble(b,CE+10,-7.35,1.0,46,14,.45,.14,.42);for(const[x,z,n,w,h]of[[PIT+7,-15,30,3.2,1.8],[CE+3,-17.5,44,4.5,2.8],[CE+17,-16.5,40,5,2.2],[CE+31,-15,40,5,2.6]])rubble(b,x,topAt(x,z)+.4,z,n,w,h,.4,1.25);
  // 뜯겨 나간 벽의 끝 : 휘고 넘어진 널말뚝과 기둥
  for(const[x,z,l,r,t]of[[PIT+.2,-4.9,7.4,-.16,0],[PIT+.9,-5.1,6.2,-.34,.3],[PIT+1.9,-4.6,5.2,-.72,-.2],[PIT+3.4,-6.2,5.6,-1.36,.5],[PIT+5.2,-8.4,4.8,-1.5,-.7]])b.p(rnd()<.5?'#434a4d':'#4c3f38',.65,.5,0,2).in(x,topAt(x,z)-.2,z,0,t,r,1,b=>b.in(0,l/2,0,0,0,0,1,b=>b.bx(.6,l,.14)));b.p(C.wood,.9,0,0,6).in(PIT+2.8,-6.9,-3.6,0,.5,1.5708-1.38,1,b=>b.bx(5.4,.36,.36));
  // 구덩이 뒤편의 작업등과 부러진 궤도
  for(const[x,z]of[[PIT+9,-13.5],[CE+14,-14.5]]){const y=topAt(x,z);b.p(C.rust,.7,.5,0,2).in(x,y+2.6,z,0,0,.05,1,b=>b.bx(.22,5.4,.22));lamp(b,x-.15,y+5.4,z+.2,[1,.6,.28],12,3.6)}}
// 쓰러진 거포. x축으로 돌린 몸통을 기울여 놓는다
function gunOf(b){b.in(GUN.x,GUN.y,-1.4,0,0,-Math.atan(GUN.k),1,b=>{b.p('#4a4541',.6,.6,0,2).lathe([[-.3,1.05],[-.35,1.50],[0,1.62],[1.5,1.62],[1.7,1.25],[7.5,1.38],[7.6,1.66],[8.6,1.66],[8.7,1.46],[15,1.62],[15.1,1.78],[17,1.78],[17.1,1.66],[27,1.8],[39,1.92],[39.1,2.3],[42.6,2.3],[43,1.7],[43.1,.6],[44.2,.5],[44.2,0]],26);b.p('#0d0d0e',1).lathe([[-.3,1.05],[.5,1.0],[.6,0]],26);b.p(C.haz,.6,.3,0,9).lathe([[5.0,1.345],[5.0,1.38],[6.1,1.405],[6.1,1.35]],26)});
  b.p(C.dk,.5,.6);for(const[x,l,z]of[[52,1.6,-2.8],[56.7,2.3,-3],[62,1.5,-2.7],[67.8,2.6,-3.1],[73,1.8,-2.8],[79,2.4,-3]])b.tube(Array.from({length:7},(_,i)=>[x+Math.sin(i*.6+x)*.13,gunY(x)-1.4-i/6*l,z]),.05,4)}

/* ---- 먼 풍경 ---- */
const lathX=(b,x,y,z,a,p,n)=>b.in(x,y,z,0,0,a,1,b=>b.lathe(p,n));
function gunTower(b,a,s){b.p('#3f403d',.8,.4,0,2);b.in(0,0,0,0,0,0,s,b=>{for(const x of[-1,1])b.in(x*2.2,3,0,0,0,x*.28,1,b=>b.bx(1.1,7,1.4));b.in(0,6.2,0,0,0,0,1,b=>b.prism([[-3.2,-1],[-2.6,1.4],[2.4,1.7],[3.4,-.6]],3,.2));lathX(b,-.6,7,0,-a,[[1.5,.9],[-2,.8],[-2,.55],[-10,.42],[-10,.7],[-11.4,.7],[-11.4,.3]],10);b.in(1.2,8.6,0,0,0,0,1,b=>b.bx(1.6,1.8,1.6))})}
function hulk(b,s){b.p('#45433e',.85,.3,0,2);b.in(0,.6,0,0,0,.08,s,b=>{b.prism([[-3.2,.1],[-2.5,-.7],[2.6,-.7],[3.2,.2],[2.3,.8],[-2.6,.8]],2.4,.1);b.in(.4,1.3,0,0,0,-.1,1,b=>{b.prism([[-1.4,-.5],[-1,.5],[1.2,.5],[1.6,-.5]],1.6,.1);lathX(b,-1.2,.05,0,.26,[[.2,.2],[-3.4,.14],[-3.4,.22],[-3.8,.22]],8)})})}
function colossus(b){b.p('#383a39',.9,.3,0,4);b.in(0,0,0,0,0,-.10,1,b=>{b.prism([[-34,0],[-31,7],[-18,9],[-15,17],[-7,18],[-5,27],[2,28],[4,19],[15,17],[18,9],[33,6],[36,0]],16,.6);for(const[x,y,a,l]of[[-24,9,.32,17],[-11,18,.55,13],[10,18,2.75,15],[25,8.5,2.95,13]])lathX(b,x,y,9,Math.PI-a,[[-1,1.3],[l,.75],[l,1.2],[l+2.2,1.2],[l+2.2,.5]],10);for(let i=0;i<7;i++)lathX(b,-4+i*1.3,29+i%3*1.6,2,1.5708,[[-2,.22],[4+i%2*3,.12]],5)})}
function pylon(b,h){b.p('#393634',.8,.4,0,2);const L=(a,c,r)=>b.tube([a,c],r,4);for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]])L([x*1.2,0,z*1.2],[x*.2,h,z*.2],.1);for(let i=0;i<6;i++){const y=i/6*h,Y=(i+1)/6*h,r=lerp(1.2,.2,i/6),R=lerp(1.2,.2,(i+1)/6);L([-r,y,r],[R,Y,R],.05);L([r,y,r],[-R,Y,R],.05)}for(const y of[.72,.88])b.in(0,h*y,0,0,0,0,1,b=>b.bx(4.4*(1.5-y),.16,.16))}
const FX=PIT-4,farG=(b,z0,z1,rows,xa,xb,n,L=xa)=>b.p('#3d3833',.97,0,0,3).sheet(n,rows,(i,j)=>{const x=lerp(xa,xb,i/n),z=lerp(z0,z1,j/rows);return[x,farY(x,z)-(L==FX?.35*sst(-4.9,-4.2,z):0),z]},(i,j)=>{const z=lerp(z0,z1,j/rows),x=lerp(xa,xb,i/n);return L==FX&&x<X1+8?1-.62*sst(-6,-17,z)*(1-sst(-24,-29,z)):1});
// 가까운 들판은 조각으로 나눠, 보이는 것만 그린다
const farJobs=()=>{const J=[],G=(z0,z1,rows,xa,xb,d)=>{const m=Math.ceil((xb-xa)/46),w=(xb-xa)/m;for(let i=0;i<m;i++){const a=xa+i*w;J.push(solo(b=>farG(b,z0,z1,rows,a,a+w,Math.round(w/d),xa),a-14,a+w+14,0))}};G(-5.15,-9,4,X0-8,FX,1.2);G(-9,-32,9,X0-24,FX,2.1);G(-4.2,-32,36,FX,X1+30,.73);return J};
function farOf(b){seed(77);const G=(...a)=>farG(b,...a);
  G(-32,-190,13,-150,480,96);
  const at=(x,z,d,r,f,s)=>b.in(x,farY(x,z)-d,z,0,r,0,1,b=>f(b,s));b.in(-28,farY(-28,-125)-3,-130,0,.12,0,1,colossus);for(const[x,z,r,s]of[[92,-146,-.2,1.1],[180,-134,.25,.95],[268,-146,-.2,1.1],[365,-126,.3,.9]])b.in(x,farY(x,z+8)-3.5,z,0,r,0,s,colossus);
  for(const[x,z,a,s]of[[17,-52,.52,1.05],[40,-74,.75,1.25],[-46,-92,.4,1.2],[66,-58,.42,1.1],[92,-96,.6,1.5],[128,-60,.5,1.1],[150,-88,.7,1.4],[176,-56,.46,1.1],[-14,-66,.6,1],[201,-66,.5,1.2],[226,-88,.62,1.35],[252,-58,.42,1.1],[279,-96,.6,1.5],[290,-60,.5,1.1],[312,-88,.7,1.4],[338,-56,.46,1.1]]){b.in(x,farY(x,z)-.6,z,0,.15,0,1,b=>gunTower(b,a,s));FLASH.push([x+(-.6-11.6*Math.cos(a))*s,farY(x,z)-.6+(7+11.6*Math.sin(a))*s,z])}
  for(const[x,z,r,s]of[[-9.5,-24,.5,.95],[14,-34,2.7,1.1],[-26,-44,-.4,1.2],[38,-22,.3,1],[60,-36,2.4,1.1],[205,-26,-.3,1],[243,-24,.4,1.1],[266,-31,2.7,1],[293,-22,-.3,1],[307,-32,.6,1.1],[330,-26,2.8,1]])at(x,z,.25,r,hulk,s);
  const py=[[-37,-62,12],[-18,-30,9],[1.5,-46,11],[27,-40,10],[48,-34,9.5],[74,-46,11],[131,-36,10],[152,-44,11],[178,-38,10],[202,-45,11],[226,-37,10],[250,-46,11],[274,-36,10],[299,-44,11],[326,-38,10]];for(const[x,z,h]of py)at(x,z,.3,.4,pylon,h);b.p('#2e2b2a',.8,.3);for(let k=0;k<py.length-1;k++)if(k!=5){const[a,c,h]=py[k],[A,D,H]=py[k+1],p=[a,farY(a,c)+h*.82,c],q=[A,farY(A,D)+H*.82,D];b.tube(Array.from({length:12},(_,i)=>{const t=i/11,v=p.map((e,j)=>lerp(e,q[j],t));v[1]-=Math.sin(t*3.14)*2.6;return v}),.05,3)}}

/* ---- 구역 : 지형, 풍경, 적, 보스를 한데 묶는다. Z가 지금 구역이다. 적과 보스는 foes.js, factoryfoes.js에서 채운다 ---- */
// 빛과 안개 : key 위에서 오는 빛, rim 뒤에서 오는 빛, a0·a1 아래와 위의 은은한 빛, h0·h1·hg 안개의 아래·위·노을, ash 쌓인 재, disc 해와 구름
const ENV1={key:[1.62,1.55,1.42],rim:[1.9,.80,.36],a0:[.082,.050,.033],a1:[.150,.182,.205],h0:[.098,.100,.095],h1:[.022,.031,.037],hg:[.60,.175,.040],ash:1,disc:1};
const slices=(X0,X1,f)=>{const J=[];for(let a=X0;a<X1;a+=12)J.push(()=>f(a,Math.min(X1,a+12)));return J},solo=(f,x0,x1,sh)=>()=>{const b=new B();f(b);GFX.addFixed(b,x0,x1,sh)};
// 넓게 흩어진 소품 : 한 번에 만들되 w 너비로 나눠 담아, 보이는 조각만 그린다
const split=(f,x0,x1,w=32)=>()=>{const b=new B(),n=Math.ceil((x1-x0)/w),K=Array.from({length:n},()=>new B()),a=b.a;f(b);for(let i=0;i<a.length;i+=48){const k=K[clamp(((a[i]+a[i+16]+a[i+32])/3-x0)/w|0,0,n-1)].a;for(let j=i;j<i+48;j++)k.push(a[j])}K.forEach((b,i)=>GFX.addFixed(b,x0+i*w-6,x0+(i+1)*w+6,1))};
// 먼 풍경 : 깊이마다 층을 나누고, 깊을수록 넓게 보이는 만큼 여유를 둔다. 아주 먼 것은 늘 그린다
const splitz=(f,x0,x1,w=46)=>()=>{const b=new B(),n=Math.ceil((x1-x0)/w),D=[28,55,80,1e9],K=D.map(()=>Array.from({length:n},()=>new B())),a=b.a;f(b);for(let i=0;i<a.length;i+=48){const z=-Math.min(a[i+2],a[i+18],a[i+34]),l=D.findIndex(d=>z<=d+.5),k=K[l][l==3?0:clamp(((a[i]+a[i+16]+a[i+32])/3-x0)/w|0,0,n-1)].a;for(let j=i;j<i+48;j++)k.push(a[j])}
  K.forEach((L,l)=>L.forEach((b,i)=>{if(!b.a.length)return;let p=1e9,q=-1e9;for(let j=0;j<b.a.length;j+=16){p=Math.min(p,b.a[j]);q=Math.max(q,b.a[j])}const m=l==3?999:2+26*Math.max(0,(37.6+D[l])/37.6-1.35);GFX.addFixed(b,p-m,q+m,0)}))};
const STG=[null,{n:1,name:'재가 내리는 참호',X0,X1,CE,floor:floorAt,ceil:ceilAt,top:x=>topAt(x,-.2),SLABS:[...SLABS,...YSL],muf:[BK0,BK1],km:[2139,1583],env:()=>ENV1,
  jobs:()=>[...slices(X0,X1,(a,z)=>{const b=new B();chunk(b,a,z);GFX.addFixed(b,a-2,z+2,1)}),split(props,X0,X1),solo(gunOf,48,96,1),split(railOf,X0,192,26),split(yardOf,90,192,26),split(nomansOf,228,300,24),...farJobs(),solo(farOf,-999,999,0)],
  inside:(x,z)=>x>BK0&&x<BK1&&z>ZB,smoke:x=>x<BK0-3||x>BK1+3}];
let Z=STG[1];
