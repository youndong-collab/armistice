'use strict';
/* 종전 이후 : 결말 영상. 종전 명령이 지나온 길을 거꾸로 되짚어 내려간다.
   지휘소 → 궤도 → 가라앉은 도시 → 공장 → 참호. 구역마다 남은 기계가 눈을 끄고, 끝은 첫 구역의 새벽이다.
   그림은 게임과 같은 세계를 카메라만 바꿔 그린다. 다음 구역은 한 장면 앞서 만들어 둔다 */
const END=(()=>{
const sp=GFX.sp,NT=430,FD=24,X1=40.15,Z1=.75; // NT 새벽 장면에서 이름이 뜨는 걸음, FD 어두워지는 걸음, X1 싹이 난 자리
const mix=(a,b,k)=>{const r={};for(const i in a)r[i]=Array.isArray(a[i])?a[i].map((v,j)=>lerp(v,b[i][j],k)):lerp(a[i],b[i]??a[i],k);return r};
const DAWN={...ENV1,key:[1.95,1.80,1.52],rim:[1.25,1.02,.74],a0:[.070,.066,.058],a1:[.190,.214,.226],h0:[.185,.180,.160],h1:[.040,.054,.066],hg:[.52,.37,.20]};
// 눈의 빛 : k 1 켜짐, 0 꺼짐
const eye=(x,y,k,z=.4,s=.55)=>{if(k>.01)sp(1,0,x,y,z,s,s,RED[0]*.75*k,RED[1]*.75*k,RED[2]*.75*k)};
const off=(t,at,n=26)=>{const k=1-sst(at,at+n,t);return k<1&&k>0&&(t>>2)%2?k*.35:k}; // 꺼지기 전에 몇 번 깜박인다
const spr=new Mesh(3,b=>{b.p('#5a7038',.8,0,.02,0);b.tube([[0,-.3,0],[.03,.12,.01],[-.02,.24,.02],[.01,.34,0]],.026,6);
  const leaf=(y,a,l,t)=>b.in(0,y,0,0,a,t,1,b=>{const n=6,w=.40*l;b.p('#76994a',.75,0,.03,0);for(const s of[1,-1])for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,W=k=>Math.sin(Math.PI*Math.pow(k,.8))*w,H=k=>k*l*.42-k*k*l*.50;const q=[[u*l,H(u),0],[v*l,H(v),0],[v*l,H(v)+W(v)*.32,s*W(v)],[u*l,H(u)+W(u)*.32,s*W(u)]];b.quad(...(s>0?q:q.slice().reverse()),norm([0,1,-s*.3]))}});
  leaf(.17,.35,.34,.30);leaf(.20,2.85,.32,.36);leaf(.33,-.45,.24,.75);leaf(.33,2.1,.22,.85)});
let E,L=[];
/* 기록을 모두 모았을 때만 새벽 앞에 끼어드는 장면 : 전령기가 무인 지대 위를 날며 열다섯 통을 바람에 부친다 */
const MAIL={n:1,x:247,len:340,sub:'무인 지대',txt:'사람들이 남긴 말 열다섯 통을 부칩니다.',
  in(){L=RECS.map((r,i)=>({d:46+i*13,x:0,y:0,o:i*2.4,s:.62+.14*h2(i,2),z:-1.6+3.2*h2(i,4)}));this.f=t=>[lerp(-F.hw*1.15,F.hw*.62,sst(-60,300,t)),1.2+Math.sin(t*.017)*.5]},
  go(t){G.off=.4+.2*sst(0,300,t);const[x,y]=this.f(t);for(const e of L){if(t==e.d){e.x=x-1.6;e.y=y+.5;SND.sfx('flap')}if(t>e.d){const u=t-e.d;e.x-=.012+.05*Math.exp(-u*.03);e.y+=.013*Math.sin(u*.05+e.o)+.006+.012*(1-Math.exp(-u*.02))}}},
  view(t){const cx=G.cx+t*.01,[x,y]=this.f(t);drawShip(G.cx+x,y,.05,1.15,-.30,{...HOV,x:.75,y:Math.cos(t*.017)*.2});for(const e of L)if(t>e.d){const u=t-e.d;leafPut(G.cx+e.x,e.y,e.z,Math.sin(u*.045+e.o)*.7,u*.06+e.o,e.s*Math.min(1,u/12)*1.5)}
    return{cx,eye:[cx,1.2,33-t*.006],at:[cx,.3,0],mood:.45,env:mix(ENV1,DAWN,.35+.15*sst(0,340,t)),disc:[.12,.06],glow:[.24,1.2]}}};
/* ---- 장면. in 들어올 때 한 번, go 걸음마다, view 그리기(카메라와 하늘을 돌려준다) ---- */
const SCN=[
 {n:5,len:300,sub:'텅 빈 지휘소',txt:'300년 만에 덧문이 열립니다.',
  go(t){Z.B.step()},raw:1,view(t){const k=sst(0,320,t);return{eye:[G.cx,1.35+k*.7,37.6-k*5.6],at:[G.cx,.1+k*1.3,0]}}},
 {n:4,x:414,len:330,sub:'궤도 승강기',txt:'수신했습니다. 남은 실을 풉니다.',
  in(){L=[[-9.5,3.4,0],[-2.2,-1.0,34],[6.0,2.2,62],[11.5,-3.2,86]].map(([x,y,d])=>({x,y,d,a:0,vx:rnd(-.004,.004)-.003,vy:-.006-rnd(0,.004),va:rnd(-.004,.004)}))},
  go(t){for(const e of L)if(t>96+e.d){e.vy*=.999;e.x+=e.vx;e.y+=e.vy;e.a+=e.va}if(L.some(e=>t==92+e.d))SND.sfx('snip')},
  view(t){const cx=G.cx+t*.006;for(const e of L){const k=off(t,60+e.d),w=1-sst(92+e.d,150+e.d,t),X=cx+e.x-t*.006,s=Math.sin(t*.05+e.d)*.06*w;if(w>.02)wire(X,e.y+.5+(1-w)*5,X+(1-w)*.8,13,w);GFX.put(M.spid,mm(T(X,e.y,0),mm(RZ(s+e.a),RY(.5+e.a*2))));eye(X-.5*Math.cos(e.a),e.y-.42,k,.6,.7)}
   return{cx,eye:[cx,1.6,31],at:[cx,1.0,0],mood:sst(40,320,t)}}},
 {n:3,x:164,len:330,sub:'가라앉은 피난 도시',txt:'수신했습니다. 기뢰를 재웁니다.',
  in(){L=[[-11.5,-5.4,0],[-6.4,-3.9,22],[-1.0,-6.2,40],[4.6,-4.4,58],[9.8,-5.9,78],[14.0,-4.0,92]].map(([x,y,d])=>({x,y,d}))},
  go(t){if(L.some(e=>t==74+e.d))SND.sfx('tink');G.off=sst(60,200,t);SEA.sw=.05},
  view(t){const cx=G.cx+t*.005;for(const e of L){const X=G.cx+e.x,k=off(t,70+e.d),y=e.y+Math.sin(t*.022+e.d)*.18;GFX.put(M.mine,mm(T(X,y,0),mm(RZ(Math.sin(t*.021+e.d)*.12),RY(t*.004+e.d))));ROPE(X,floorY(X),y-.7);eye(X,y,k,.9,.8)}
   {const k=sst(150,330,t);sp(0,0,cx+7,13,-120,64,30,.34,.40,.38,.55*k);sp(0,6,cx+4,6,-70,26,7,.20,.24,.23,.55*k,-1.25)}
   return{cx,eye:[cx,1.0+t*.0022,32-t*.006],at:[cx,.1+t*.0018,0],mood:.55*sst(90,330,t)}}},
 {n:2,x:56,len:320,sub:'멈추지 않는 공장',txt:'수신했습니다. 작업등을 끕니다.',
  in(){this.l=LAMPS;L=LAMPS.filter(l=>Math.abs(l[0]-G.cx)<30).sort((a,b)=>a[0]-b[0]).map((l,i)=>({l,at:100+Math.max(0,l[0]-G.cx+18)*4.2|0}))},
  go(t){G.boss.calm=sst(20,130,t);LAMPS=L.map(e=>{const k=off(t,e.at,16);return k>.02?[...e.l.slice(0,4),e.l[4]*k,e.l[5]*k,e.l[6]*k]:null}).filter(Boolean);for(const e of L)if(t==e.at&&Math.abs(e.l[0]-G.cx)<15)SND.sfx('clank')},
  view(t){const cx=G.cx-1.5+t*.008,k=sst(100,290,t);return{cx,eye:[cx,.6,33.5],at:[cx,-.5,0],env:dim(Z.env(cx),1-.62*k)}},out(){LAMPS=this.l}},
 {n:1,x:30,len:340,sub:'재가 내리는 참호',txt:'수신했습니다. 모두 내려앉습니다.',
  in(){L=[[-10.4,3.6,0],[-5.8,5.6,26],[-.6,3.0,14],[4.4,5.0,44],[9.6,2.6,34]].map(([x,y,d])=>({x,y,y0:y,d,r:0,v:.9}))},
  go(t){G.off=.45*sst(60,300,t);for(const e of L){const X=G.cx+e.x,f=floorY(X)+.62,q=t-90-e.d;if(q>0){e.v=lerp(e.v,e.dn?0:.45,.02);const u=Math.min(1,q/130),s=u*u*(3-2*u);e.y=lerp(e.y0,f,s);if(u==1&&!e.dn){e.dn=1;dust(X,f-.5,.8);SND.sfx('tink')}}else e.y=e.y0+Math.sin(t*.04+e.d)*.35;e.r+=e.v}},
  view(t){const cx=G.cx;for(const e of L){const X=cx+e.x,w=e.dn?0:Math.sin(t*.05+e.d)*.07,m=mm(mm(T(X,e.y,0),RZ(w)),mm(RY(.42),RX(.10)));GFX.put(M.drone,m);for(const s of[1,-1])GFX.put(M.blade,mm(mm(m,DROT(s)),RY(e.r+s)));eye(X-.72,e.y,off(t,64+e.d))}
   return{cx,eye:[cx,.9-t*.003,31.5-t*.008],at:[cx,.2-t*.0035,0],mood:.5*sst(80,340,t),env:mix(ENV1,DAWN,.35*sst(80,340,t))}}},
 {n:1,x:X1,len:1e9,txt:'300년 만에 전쟁이 끝났습니다.',t0:130,t1:380,
  in(){L=[]},go(t){G.off=.45+.4*sst(0,300,t);if(t==NT)epi()},
  // 녹슨 철모 곁의 싹에서 시작해, 참호 위로 올라서면 흰 깃발을 단 전령기가 떠 있다
  view(t){const k=sst(90,430,t),q=k*k*(3-2*k),y0=topAt(X1,Z1),cx=lerp(X1-.2,X1-6.5,q),d=sst(0,420,t);GFX.put(spr,mm(T(X1,y0-.02,Z1),mm(RZ(Math.sin(time*.03)*.05),S(1.15,1.15,1.15))));
   const f=sst(150,470,t),sx=lerp(cx-F.hw*1.5,cx+F.hw*.50,f),sy=lerp(3.2,-1.7,f)+Math.sin(time*.017)*.3;if(f>0)drawShip(sx,sy,Math.sin(time*.017+1.4)*.10-(1-f)*.25,lerp(1.0,1.45,f),-.36,{...HOV,x:.12+4.4*f*(1-f),y:Math.cos(time*.017)*.2*f-1.2*f*(1-f)});
   return{cx,eye:[cx,lerp(y0+1.0,1.35,q),lerp(Z1+6.4,37.6,q)],at:[cx,lerp(y0+.62,.1,q),0],mood:.42,env:mix(ENV1,DAWN,.35+.65*d),disc:[.235,.075+.03*d],glow:[.24,1.25]}}}];
const dim=(e,k)=>({...e,key:e.key.map(v=>v*k),rim:e.rim.map(v=>v*k),a0:e.a0.map(v=>v*lerp(.45,1,k)),a1:e.a1.map(v=>v*lerp(.45,1,k)),hg:e.hg.map(v=>v*k)});
const cap=(a,b)=>{const c=$('cap');if(b)c.innerHTML=(a?`<b>${a}</b>`:'')+`<span>${b}</span>`;c.classList.toggle('on',!!b)};
const ready=n=>{const o=prep(n);return o.done};
function set(i){const s=SCN[i],p=SCN[E.i];if(p&&p.out)p.out();E.i=i;E.t=0;cap();if(!s.raw){if(Z.n!=s.n)useStage(s.n);G=newG(s.x,0);G.sent=Z.SENT.map(()=>1);G.ev=Z.EV.length;parts=[];lights=[];shk=0;if(Z.start)Z.start(0);G.boss={calm:s.n==2?0:1,ai:'dead',hp:0,max:1};G.off=0}if(s.in)s.in();const x=SCN[i+1];if(x&&x.n!=Z.n)prep(x.n)}
function start(){{const i=SCN.indexOf(MAIL),all=recAll();if(all&&i<0)SCN.splice(SCN.length-1,0,MAIL);else if(!all&&i>=0)SCN.splice(i,1)}state='end';E={i:-1,t:0,st:[...stats(),['기록',recs.size+' / '+RECS.length]],skip:0,done:0};o.on=1;quietHud();save('hi',hi);box.className='on cine end';ui.hidden=true;G.auto=[-F.hw*.42,.4,0];G.p.inv=1e9;set(0)}
// 건너뛰기 : 어두워진 뒤 마지막 장면의 끝으로 간다
function skip(){if(!o.on||E.done||E.skip)return;E.skip=1;o.rush=1;prep(1);$('skip').hidden=true}
function step(){const s=SCN[E.i],last=E.i==SCN.length-1;
  if(E.skip==1){GFX.fade=Math.min(1,GFX.fade+.06);if(GFX.fade>=1&&ready(1)){set(SCN.length-1);E.t=NT-2;E.skip=2;o.rush=0}return}
  const nx=SCN[E.i+1],wait=nx&&nx.n!=Z.n&&!ready(nx.n),e=s.len-FD;if(!(wait&&E.t>=e))E.t++;const t=E.t;
  GFX.fade=t<FD&&!s.raw?1-t/FD:t>e?(t-e)/FD:Math.max(0,GFX.fade-.05);if(E.skip==2&&t<NT+30)GFX.fade=Math.max(0,1-(t-NT+2)/28);
  if(t==(s.t0||36))cap(s.sub,s.txt);if(t==(s.t1||s.len-44))cap();if(s.raw)autoStep();s.go(t);if(t>=s.len&&!last)set(E.i+1)}
// 그리기. 첫 장면은 싸움이 끝난 자리를 그대로 이어 그리므로, 카메라만 넘기고 0을 돌려준다
function draw(){const s=SCN[E.i],v=s.view(E.t);if(s.raw){o.cam=v;return 0}o.cam=null;const{cx,...c}=v;world(cx,{disc:[-.205,.128],mood:0,...c},c.glow||[.20,1.0]);return 1}
function epi(){E.done=1;$('skip').hidden=true;box.className='on end';panel(`<img id="logo" src="logo.webp" alt="종전 이후"><p class="sub">${LP>1?'남은 부대까지 종전 명령을 전했습니다':'종전 명령을 전했습니다'}</p><dl>${E.st.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="row main">${LP>1?btn('title','처음 화면','go'):btn('two','2회차 출격','go')+btn('title','처음 화면','sub2')}</div>${LP>1?'':'<p class="hp">명령을 듣지 못한 부대가 남아 있습니다. 배치가 바뀌고 부대가 뒤섞입니다</p>'}`,'epi')}
const o={on:0,rush:0,cam:null,start,skip,step,draw,S:SCN,set,get E(){return E},off(){if(!o.on)return;const p=SCN[E.i];if(p&&p.out)p.out();o.on=o.rush=0;o.cam=null;cap();$('skip').hidden=false}};
return o})();
