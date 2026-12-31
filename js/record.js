'use strict';
/* 종전 이후 : 사람들의 기록. 사라진 사람들이 남긴 짧은 글이 구역마다 셋씩 양철통에 담겨 잔해에 묻혀 있다.
   총으로는 꺼낼 수 없고, 중력탄이 가까이서 PULLT걸음을 끌어야 뽑혀 나온다. 그래서 중력탄을 싸움에 쓸지 기록에 쓸지 고르게 된다.
   찾은 것은 그 자리에서 armi-rec에 적는다(구역*10+순서). 두 회차가 같이 쓰고, 찾은 것은 다시 나오지 않는다. 안내 창의 「기록」에서 다시 읽는다.
   글을 고칠 때 : 바다와 배에 얽힌 글에는 사고나 기다림을 떠올리게 하는 말을 쓰지 않는다 */
// [번호, x, 높이(null이면 바닥), 제목, 글]
const RECS=[
[11,45,null,'참호의 편지','어머니, 눈이 오는 줄 알았는데 재였어요. 전쟁이 끝나면 걸어서라도 갈게요.'],
[12,102,null,'기관사의 쪽지','마지막 열차에는 사람만 태웠다. 포탄은 두고 왔다. 혼나더라도 돌아가서 혼나겠다.'],
[13,253.5,null,'무인 지대의 수첩','건너편에서 노래가 들렸다. 우리도 아는 노래였다. 오늘은 아무도 쏘지 않았다.'],
[21,36,null,'야간조 근무표','내일부터 나오지 않아도 된답니다. 기계가 알아서 한다고요. 작업등은 켜 두고 갑니다.'],
[22,117,null,'정비사의 메모','12호기는 아침마다 팔이 굳는다. 다그치지 말고 기름을 한 번 더 쳐 줄 것.'],
[23,202,null,'포탄 속의 종이','이 포탄은 터지지 않게 만들었습니다. 받는 분도 집에 돌아가세요. 조립 3반.'],
[31,26,-4.9,'책방 문의 쪽지','책은 모두 옥상으로 옮겼습니다. 필요한 만큼 가져가세요. 값은 받지 않습니다.'],
[32,104,-4.3,'사진관 안내문','떠나시는 분께 가족사진을 거저 찍어 드립니다. 다시 만나면 또 찍으러 오세요.'],
[33,278.5,5.3,'우체국 마감 일지','오늘 들어온 편지 312통, 모두 보냈음. 더 부칠 것이 없어 창구를 닫습니다.'],
[41,30,null,'화물 목록','올려 보낼 짐. 씨앗 마흔 상자, 그림책 열두 권, 기타 하나. 무기는 없음.'],
[42,253,null,'승강기 안내원의 일지','위에서는 전선이 보이지 않는다. 불 켜진 마을만 보인다. 손님들이 한참 말이 없었다.'],
[43,361.5,null,'정거장 창가의 낙서','지구가 잿빛이 되기 전을 본 사람이 이제 나뿐이라 적어 둔다. 파랬다.'],
[51,87,null,'격납고 점검표','전령기는 모두 띄울 수 있다. 하나라도 깨어나면 갈 수 있게 문은 잠그지 않았다.'],
[52,136,null,'보존실 색인 카드','발사 명령 9,112건. 종전 명령 1건. 찾기 쉽도록 종전 명령을 맨 앞에 꽂는다.'],
[53,297.5,null,'사령실의 마지막 메모','양쪽이 모두 서명했다. 전할 사람이 남지 않았다면, 이것을 읽는 네가 가 다오.'],
].map(([id,x,y,name,txt])=>({id,n:id/10|0,x,y,name,txt}));
const PULLT=34,recs=new Set;let recTip=0; // recTip : 묻힌 기록이 있다는 말을 이번에 했나
const recLoad=()=>{recs.clear();try{for(const i of JSON.parse(load('rec','[]')))if(RECS.some(r=>r.id===i))recs.add(i)}catch{}},recN=n=>RECS.filter(r=>r.n==n&&recs.has(r.id)).length,recAll=()=>recs.size==RECS.length;
const recPut=cx=>RECS.filter(r=>r.n==Z.n&&!recs.has(r.id)&&r.x>cx-F.hw).map(r=>({r,x:r.x,y:null,g:0,st:0,k:0}));

/* ---- 모형 : 잔해 더미, 양철통, 접힌 종이 ---- */
const tinOf=b=>{b.p('#5d6448',.55,.45,0,2).in(0,.36,0,0,0,0,1,b=>b.box(1.12,.72,.62,.05));b.p('#3c4232',.6,.5,0,2);for(const x of[-.36,.36])b.in(x,.36,0,0,0,0,1,b=>b.box(.09,.76,.67,.02));b.p('#cfc7ae',.8,.05,0,2).in(0,.36,.32,0,0,0,1,b=>b.box(.42,.26,.03,.01));
  b.p('#666d50',.55,.45,0,2).in(-.54,.74,0,0,0,.62,1,b=>b.in(.56,.04,0,0,0,0,1,b=>b.box(1.16,.12,.68,.03)));b.p('#8b8f86',.4,.7,0,2).tube([[.50,.52,.33],[.62,.60,.33],[.60,.74,.30]],.03,5);
  b.p('#e9e4d6',.9,0,.09,0).in(.20,.84,.06,0,.25,-.22,1,b=>b.bx(.52,.52,.02,1));b.p('#d8d2c2',.9,0,.07,0).in(.02,.80,-.08,0,-.2,.16,1,b=>b.bx(.46,.44,.02,1))};
const heapOf=b=>{const c=['#4a4640','#5b4a3c','#3a3b3a','#54504a'];for(let i=0;i<13;i++){const a=h2(i,3),s=.22+.34*h2(i,7),x=(h2(i,1)-.5)*2.5,z=(h2(i,5)-.5)*1.1;b.p(c[i%4],.9,.05,0,i%3?4:2).in(x,s*.18+.12*(1-Math.abs(x)*.7),z+.1,a*3,a*5,a*2,1,b=>b.box(s*1.5,s,s*1.1,.05))}
  b.p('#5e3a26',.8,.4,0,2);b.tube([[-1.5,.02,.3],[-.7,.42,.42],[.3,.30,.5]],.045,5);b.tube([[1.4,0,.2],[.95,.55,.1]],.05,5);b.p('#6a665e',.9,0,0,4).in(.72,.20,.52,.5,.2,.42,1,b=>b.box(1.0,.12,.5,.03))};
const leafOf=b=>{const f=(x,y)=>[x,y,Math.abs(x)*.22-.05*y];b.p('#efeadc',.9,0,.16,0);for(const s of[1,-1]){b.quad(f(0,-.42),f(.36*s,-.42),f(.36*s,.42),f(0,.42),[0,0,1]);}b.p('#8d8a80',.9,0,.05,0);for(const y of[.24,.12,0,-.12])for(const s of[1,-1])b.quad(...[[.05*s,y-.018],[.29*s,y-.018],[.29*s,y+.018],[.05*s,y+.018]].map(([x,y])=>{const p=f(x,y);p[2]+=.012;return p}),[0,0,1])};
Object.assign(M,{tin:new Mesh(3,tinOf),heap:new Mesh(3,heapOf),leaf:new Mesh(24,leafOf,{shadow:0})});

/* ---- 끌어내기 ---- */
function recStep(){const h=G.g.bh;for(const o of G.rc){const s=o.x-G.cx;if(s>F.hw+3)continue;if(s<-F.hw-2.5){o.gone=1;continue}if(o.y==null){if(Z.ok&&!Z.ok(o.x))continue;o.y=o.r.y??Z.top(o.x)}/* 4구역은 승강로를 나온 뒤에야 바닥 높이를 안다 */if(o.st>1)continue;
  if(!recTip&&!recs.size&&s<F.hw*.72&&toT<=0){recTip=1;toast('잔해에 사람들의 기록이 묻혀 있습니다. 중력탄으로 끌어내세요',260)}
  if(o.st){o.k++;const u=o.k/26;if(h)o.h=[h.x,h.y,h.r];if(u<1)continue;o.st=2;dropItem(G.cx+o.h[0]-o.h[2]-1,o.h[1],{k:'n',id:o.r.id,vx:-.24});continue}
  const d=h?Math.hypot(G.cx+h.x-o.x,h.y-o.y-.4):99,q=h?1-d/h.L.R:0;if(q>.10){o.g++;if(o.g%7==0)dust(o.x+rnd(-.9,.9),o.y+.3,.6);if(o.g%16==3)SND.sfx('tink')}else if(o.g>0)o.g=Math.max(0,o.g-.1);
  if(o.g>PULLT){o.st=1;o.h=[h.x,h.y,h.r];for(let i=0;i<4;i++)dust(o.x+rnd(-1,1),o.y+.3,.9);for(let i=0;i<5;i++)rockP(o.x+rnd(-.6,.6),o.y+.4);SND.sfx('suck');h.fl=8}}G.rc=G.rc.filter(o=>!o.gone)}
function recGet(i){const r=RECS.find(r=>r.id==i.id);if(!r)return;recs.add(r.id);save('rec',JSON.stringify([...recs]));addScore(2000);SND.sfx('page');note(`기록 ${recs.size} / ${RECS.length} · ${r.name}`,r.txt)}
function recDraw(){const h=G.g.bh;for(const o of G.rc){if(o.y==null)continue;GFX.put(M.heap,T(o.x,o.y-.06,.25));if(o.st>1)continue;const a=.20,k=Math.min(1,o.g/PULLT);let m;
    if(o.st){const u=Math.min(1,o.k/26),v=u*u,x=lerp(o.x,G.cx+o.h[0],v),y=lerp(o.y+.5,o.h[1],v)+Math.sin(u*3.14)*.8,s=1.15*(1-.6*v);m=mm(T(x,y,.35),mm(RZ(a+u*4),mm(RY(-.45),S(s,s,s))));GFX.sp(1,3,x,y,.2,1.5,.12,MINT[0]*.6,MINT[1]*.6,MINT[2]*.6,1,Math.atan2(o.h[1]-o.y,G.cx+o.h[0]-o.x))}
    else{const w=k?Math.sin(time*1.1)*.05*(.3+k):0;m=mm(T(o.x+w,o.y+.02+k*.40,.35),mm(RZ(a+w),mm(RY(-.45),S(1.15,1.15,1.15))));
      // 이따금 종이가 희게 비친다. 끌리는 동안에는 구멍 쪽으로 빛줄기가 흐른다
      const g=(time+o.x*31)%170;if(!k&&g<30){const q=Math.sin(g/30*3.14);GFX.sp(1,0,o.x+.25,o.y+1.15,.8,1.5*q+.2,1.5*q+.2,MINT[0]*.30,MINT[1]*.30,MINT[2]*.30,q);GFX.sp(1,3,o.x+.25,o.y+1.15,.9,1.1*q,.05,MINT[0]*1.3,MINT[1]*1.3,MINT[2]*1.3,q,.5)}
      if(k&&h){const X=G.cx+h.x,A=Math.atan2(h.y-o.y-.6,X-o.x);for(let i=0;i<4;i++){const u=(time*.035+i/4)%1;GFX.sp(1,3,lerp(o.x,X,u),lerp(o.y+.7,h.y,u),.4,.55,.06,MINT[0]*1.2,MINT[1]*1.2,MINT[2]*1.2,k*(1-u*.5),A)}}}
    GFX.put(M.tin,m)}}
const leafPut=(x,y,z,a,t,s)=>GFX.put(M.leaf,mm(T(x,y,z),mm(RZ(a),mm(RY(Math.sin(t)*.9),S(s,s,s)))));

/* ---- 읽기 ---- */
let noT=0,recTab=1;const note=(a,b)=>{$('note').innerHTML=`<b>${a}</b><span>${b}</span>`;$('note').classList.add('on');noT=460},noteOff=()=>{noT=0;$('note').classList.remove('on')};
const recUI=n=>{recTab=n;gdOn=1;panel(`<h2>사람들의 기록 <small>${recs.size} / ${RECS.length}</small></h2><div class="row tabs">${[1,2,3,4,5].map(i=>`<button type="button" class="${i==n?'at':''}" data-a="rec" data-n="${i}">${i}구역 <small>${recN(i)}/3</small></button>`).join('')}</div><div class="rl">${RECS.filter(r=>r.n==n).map(r=>{const q=STG[n],c=q.CPN[q.CPS.filter((v,i)=>v<=r.x&&i<q.CPN.length-1).length-1];return recs.has(r.id)?`<div><b>${r.name}</b><p>${r.txt}</p></div>`:`<div class="no"><b>찾지 못한 기록</b><p>「${c}」 어딘가에 묻혀 있습니다.</p></div>`}).join('')}</div><div class="row"><button type="button" class="go" data-a="guide">안내로</button><button type="button" data-a="shut">닫기</button></div>`,'guide')};
