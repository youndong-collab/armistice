'use strict';
/* 종전 이후 : 셈과 모형 도구. 시안에서 옮겨 왔다 */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
let _s=7;const seed=s=>_s=s,rnd=(a=0,b=1)=>{_s=(_s*1664525+1013904223)>>>0;return a+(b-a)*(_s/4294967296)};
const h2=(x,y)=>{let n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
const ns=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v)};
const fb=(x,y)=>ns(x,y)*.5+ns(x*2.1+5,y*2.1)*.25+ns(x*4.3,y*4.3+9)*.125+ns(x*8.7,y*8.7)*.0625;
const mm=(a,b)=>{const r=new Array(16);for(let c=0;c<4;c++)for(let i=0;i<4;i++)r[c*4+i]=a[i]*b[c*4]+a[4+i]*b[c*4+1]+a[8+i]*b[c*4+2]+a[12+i]*b[c*4+3];return r};
const I4=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],T=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],S=(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
const RX=a=>{const c=Math.cos(a),s=Math.sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},RY=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},RZ=a=>{const c=Math.cos(a),s=Math.sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]};
const tp=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
const persp=(f,a,n,F)=>{const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(F+n)/(n-F),-1,0,0,2*F*n/(n-F),0]};
const orth=(w,h,n,F)=>[1/w,0,0,0,0,1/h,0,0,0,0,-2/(F-n),0,0,0,-(F+n)/(F-n),1];
const look=(e,c,u=[0,1,0])=>{const z=norm(sub(e,c)),x=norm(cross(u,z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]};
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255].map(v=>Math.pow(v/255,2.2))};

// ── 모형 도구: 꼭짓점 = 위치3 법선3 색3 재질4(거칠기,금속,발광,무늬) 물체좌표3
class B{
  constructor(){this.a=[];this.m=I4;this.st=[];this.c=[.5,.5,.5];this.t=[.7,0,0,0]}
  save(){this.st.push([this.m,this.c,this.t]);return this}
  load(){[this.m,this.c,this.t]=this.st.pop();return this}
  at(x,y,z,rx=0,ry=0,rz=0,s=1){let m=mm(this.m,T(x,y,z));if(rz)m=mm(m,RZ(rz));if(ry)m=mm(m,RY(ry));if(rx)m=mm(m,RX(rx));if(Array.isArray(s))m=mm(m,S(...s));else if(s!=1)m=mm(m,S(s,s,s));this.m=m;return this}
  in(x,y,z,rx,ry,rz,s,f){this.save().at(x,y,z,rx,ry,rz,s);f(this);return this.load()}
  p(col,ro=.6,me=0,em=0,pat=0){this.c=typeof col=='string'?hex(col):col;this.t=[ro,me,em,pat];return this}
  v(p,n,o){const m=this.m,q=tp(m,p);
    const c=[m[5]*m[10]-m[6]*m[9],m[6]*m[8]-m[4]*m[10],m[4]*m[9]-m[5]*m[8],m[2]*m[9]-m[1]*m[10],m[0]*m[10]-m[2]*m[8],m[1]*m[8]-m[0]*m[9],m[1]*m[6]-m[2]*m[5],m[2]*m[4]-m[0]*m[6],m[0]*m[5]-m[1]*m[4]];
    const w=norm([c[0]*n[0]+c[3]*n[1]+c[6]*n[2],c[1]*n[0]+c[4]*n[1]+c[7]*n[2],c[2]*n[0]+c[5]*n[1]+c[8]*n[2]]);o=o||p;
    this.a.push(q[0],q[1],q[2],w[0],w[1],w[2],...this.c,...this.t,o[0],o[1],o[2])}
  tri(a,b,c,na,nb,nc,oa,ob,oc){if(!na)na=nb=nc=norm(cross(sub(b,a),sub(c,a)));this.v(a,na,oa);this.v(b,nb||na,ob);this.v(c,nc||na,oc)}
  quad(a,b,c,d,n){const k=n||norm(cross(sub(c,a),sub(d,b)));this.tri(a,b,c,k,k,k);this.tri(a,c,d,k,k,k)}
  // 두께 있는 판: pts는 xy 다각형, z로 두께, 모서리는 깎는다
  prism(pts,d,bv=.05){let A=0;const n=pts.length;for(let i=0;i<n;i++){const p=pts[i],q=pts[(i+1)%n];A+=p[0]*q[1]-q[0]*p[1]}if(A<0)pts=[...pts].reverse();
    const e=pts.map((p,i)=>{const q=pts[(i+1)%n],l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[(q[1]-p[1])/l,-(q[0]-p[0])/l]});
    const ins=pts.map((p,i)=>{const a=e[(i+n-1)%n],b=e[i],k=Math.min(2.2,1/Math.max(.25,1+a[0]*b[0]+a[1]*b[1]));return[p[0]-(a[0]+b[0])*k*bv,p[1]-(a[1]+b[1])*k*bv]});
    const z=d/2,y=Math.max(0,z-bv);
    for(let i=0;i<n;i++){const j=(i+1)%n,p=pts[i],q=pts[j],r=ins[i],s=ins[j];this.quad([...p,-y],[...q,-y],[...q,y],[...p,y]);if(bv>0){this.quad([...p,y],[...q,y],[...s,z],[...r,z]);this.quad([...q,-y],[...p,-y],[...r,-z],[...s,-z])}}
    for(const t of ears(ins)){const[a,b,c]=t.map(i=>ins[i]);this.tri([...a,z],[...b,z],[...c,z],[0,0,1]);this.tri([...c,-z],[...b,-z],[...a,-z],[0,0,-1])}return this}
  box(w,h,d,b=.05){const x=w/2,y=h/2,k=Math.min(b,x*.6,y*.6);return this.prism([[-x+k,-y],[x-k,-y],[x,-y+k],[x,y-k],[x-k,y],[-x+k,y],[-x,y-k],[-x,-y+k]],d,Math.min(b,d*.3))}
  // 깎지 않은 상자(면 다섯, 뒤는 뺀다). 멀리 있거나 작은 것에 쓴다
  bx(w,h,d,back=0){const x=w/2,y=h/2,z=d/2,q=(a,b,c,e,n)=>this.quad(a,b,c,e,n);q([-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z],[0,0,1]);q([-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z],[0,1,0]);q([-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z],[0,-1,0]);q([x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z],[1,0,0]);q([-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z],[-1,0,0]);if(back)q([x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z],[0,0,-1]);return this}
  // x축으로 돌린 몸통. prof=[[x,r],...]
  lathe(prof,seg=28,smooth=0){const N=prof.map((p,i)=>{const a=prof[Math.max(0,i-1)],b=prof[Math.min(prof.length-1,i+1)];return norm([-(b[1]-a[1]),b[0]-a[0],0])});
    for(let i=0;i<prof.length-1;i++){const[x0,r0]=prof[i],[x1,r1]=prof[i+1],f=norm([-(r1-r0),x1-x0,0]),n0=smooth?N[i]:f,n1=smooth?N[i+1]:f;
      for(let k=0;k<seg;k++){const a=k/seg*6.28319,b=(k+1)/seg*6.28319,c=Math.cos(a),s=Math.sin(a),C=Math.cos(b),Z=Math.sin(b),P=(x,r,c,s)=>[x,r*c,r*s],Q=(n,c,s)=>[n[0],n[1]*c,n[1]*s];
        this.tri(P(x0,r0,c,s),P(x1,r1,c,s),P(x1,r1,C,Z),Q(n0,c,s),Q(n1,c,s),Q(n1,C,Z));this.tri(P(x0,r0,c,s),P(x1,r1,C,Z),P(x0,r0,C,Z),Q(n0,c,s),Q(n1,C,Z),Q(n0,C,Z))}}return this}
  ball(r=1,u=16,v=10,f){const P=(i,j)=>{const a=i/u*6.28319,b=j/v*3.14159,n=[Math.sin(b)*Math.cos(a),Math.cos(b),Math.sin(b)*Math.sin(a)];return[mul(n,r*(f?f(n):1)),n]};
    for(let j=0;j<v;j++)for(let i=0;i<u;i++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);if(f){this.tri(a[0],b[0],c[0]);this.tri(a[0],c[0],d[0])}else{this.tri(a[0],b[0],c[0],a[1],b[1],c[1]);this.tri(a[0],c[0],d[0],a[1],c[1],d[1])}}return this}
  tube(pts,r=.05,seg=7,closed=0){let u=null;const rings=pts.map((p,i)=>{const n=pts.length,a=pts[closed?(i+n-1)%n:Math.max(0,i-1)],b=pts[closed?(i+1)%n:Math.min(n-1,i+1)],t=norm(sub(b,a));if(!u)u=norm(cross(t,Math.abs(t[1])<.9?[0,1,0]:[1,0,0]));u=norm(sub(u,mul(t,dot(u,t))));const w=cross(t,u);
      return Array.from({length:seg},(_,k)=>{const a=k/seg*6.28319,n=add(mul(u,Math.cos(a)),mul(w,Math.sin(a)));return[add(p,mul(n,typeof r=='function'?r(i/(n.length||1),i):r)),n]})});
    const L=rings.length;for(let i=0;i<(closed?L:L-1);i++)for(let k=0;k<seg;k++){const A=rings[i],C=rings[(i+1)%L],l=(k+1)%seg;this.tri(A[k][0],C[k][0],C[l][0],A[k][1],C[k][1],C[l][1]);this.tri(A[k][0],C[l][0],A[l][0],A[k][1],C[l][1],A[l][1])}return this}
  grid(nu,nv,f){const g=[];for(let i=0;i<=nu;i++){g[i]=[];for(let j=0;j<=nv;j++)g[i][j]=f(i,j)}const n=(i,j)=>norm(cross(sub(g[Math.min(nu,i+1)][j],g[Math.max(0,i-1)][j]),sub(g[i][Math.min(nv,j+1)],g[i][Math.max(0,j-1)])));
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=g[i][j],b=g[i+1][j],c=g[i+1][j+1],d=g[i][j+1],p=n(i,j),q=n(i+1,j),r=n(i+1,j+1),s=n(i,j+1);this.tri(a,b,c,p,q,r);this.tri(a,c,d,p,r,s)}return this}
  // 글자판: 그림판의 칸 [u0,v0,u1,v1]
  decal(w,h,uv,z=0){this.t=[.75,.05,0,8];const x=w/2,y=h/2,[a,b,c,d]=uv,n=[0,0,1];this.tri([-x,-y,z],[x,-y,z],[x,y,z],n,n,n,[a,d,0],[c,d,0],[c,b,0]);this.tri([-x,-y,z],[x,y,z],[-x,y,z],n,n,n,[a,d,0],[c,b,0],[a,b,0]);return this}
}
function ears(p){const n=p.length,ix=[...Array(n).keys()],out=[];const ar=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);let g=0;
  while(ix.length>3&&g++<500){let ok=0;for(let i=0;i<ix.length;i++){const a=ix[(i+ix.length-1)%ix.length],b=ix[i],c=ix[(i+1)%ix.length];if(ar(p[a],p[b],p[c])<=1e-9)continue;
      if(ix.some(k=>k!=a&&k!=b&&k!=c&&ar(p[a],p[b],p[k])>=0&&ar(p[b],p[c],p[k])>=0&&ar(p[c],p[a],p[k])>=0))continue;out.push([a,b,c]);ix.splice(i,1);ok=1;break}if(!ok)break}
  if(ix.length>=3)for(let i=1;i<ix.length-1;i++)out.push([ix[0],ix[i],ix[i+1]]);return out}

