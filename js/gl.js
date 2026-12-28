'use strict';
/* 종전 이후 : 그래픽 엔진 (WebGL2, 외부 라이브러리 없음)
   x 오른쪽, y 위, z 보는 사람 쪽. 싸움은 z=0에서 벌어진다.
   지형은 조각(GFX.fixed)으로 한 번만 올리고, 움직이는 것은 Mesh를 GFX.put으로 놓는다. 빛점은 GFX.sp */
const GFX={fixed:[],meshes:[],lt:[],q:1,fade:0,flash:0,W:0,H:0};
class Mesh{constructor(cap,make,o={}){this.cap=cap;this.st=o.st||1;this.make=make;this.shadow=o.shadow??1;this.n=0;GFX.meshes.push(this)}}
// 물(3구역) : uW 수면 높이, 끌려 올라간 자리와 높이, 켜짐. uW2 잔물결, 너울, 물속에 어른거리는 빛. 앞면 z=2.3에서 물을 잘라 보인다. 같은 식이 water.js의 waterY에 있다
{const WL=`uniform vec4 uW,uW2;float wl(vec2 p){p.y-=2.3;return uW.x+uW2.x*(sin(p.x*.8+uT*.031+p.y*.35)*.11+sin(p.x*1.9-uT*.047+p.y*.8)*.06)+uW2.y*sin(p.x*.28+uT*.02-p.y*.1)+uW.z*exp(-pow((p.x-uW.y)*.32,2.)-p.y*p.y*.02);}`;
const SKY=`uniform vec2 uGlow,uSun2;uniform vec4 uMix;uniform vec3 uEye,uH0,uH1,uHg;uniform float uT,uMood;uniform sampler2D uN;
${WL}
vec3 wfog(float d){return vec3(.009,.036,.046)*(.55+1.9*exp(-d*.30));}vec3 wat(vec3 c,float l,float d){return c*exp(-l*vec3(.105,.040,.036))+wfog(d)*(1.-exp(-l*.058));}
vec3 haze(vec3 d){float h=max(d.y+.02,0.),g=exp(-pow((d.x-uGlow.x)/.30,2.));vec3 c=mix(uH0,uH1,smoothstep(0.,.25,h));
 c+=uHg*g*exp(-h*12.)*uGlow.y+uHg*vec3(.225,.2743,.45)*exp(-h*9.);return mix(c,vec3(.10,.125,.135)*(1.-h*2.),uMood);}`;
const VS=`#version 300 es
precision highp float;
layout(location=0)in vec3 p;layout(location=1)in vec4 n;layout(location=2)in vec4 c;layout(location=3)in vec4 m;layout(location=4)in vec3 o;
layout(location=5)in vec4 i0;layout(location=6)in vec4 i1;layout(location=7)in vec4 i2;layout(location=8)in vec4 it;uniform mat4 uVP;uniform float uT;${WL}
out vec3 vP,vN,vC,vO,vL;out vec4 vM,vI;uniform mat4 uLM;
void main(){vec4 q=vec4(p,1.);vec3 w=vec3(dot(i0,q),dot(i1,q),dot(i2,q));float pt=floor(m.w*255./16.+.5);if(pt>10.5&&pt<11.5)w.y+=wl(w.xz);vP=w;vN=vec3(dot(i0.xyz,n.xyz),dot(i1.xyz,n.xyz),dot(i2.xyz,n.xyz));vC=c.rgb*c.rgb;vM=vec4(m.xyz*vec3(1.,1.,12.),floor(m.w*255./16.+.5));vO=o;vI=it;vec4 l=uLM*vec4(w+normalize(vN)*.10,1.);vL=l.xyz*.5+.5;gl_Position=uVP*vec4(w,1.);}`;
const FS=`#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vP,vN,vC,vO,vL;in vec4 vM,vI;out vec4 oC;
uniform vec3 uSun,uKey,uRim,uA0,uA1;uniform mat4 uVP;uniform sampler2DShadow uSh;uniform sampler2D uTx,uBl;uniform vec4 uLp[8];uniform vec3 uLc[8];uniform int uLn;uniform float uShT;
${SKY}
void main(){vec3 P=vP,V=normalize(uEye-P),N=normalize(vN),G=normalize(cross(dFdx(P),dFdy(P)));if(dot(G,V)<0.)G=-G;if(dot(N,G)<0.)N=-N;
 float ro=vM.x,me=vM.y,em=vM.z,t=vM.w,dist=length(uEye-P),near=smoothstep(110.,45.,dist);vec3 al=vC*vI.rgb,o=vO,hot=vec3(0.);
 // 물속인가 : 눈에서 나간 빛이 물의 앞면을 수면 아래로 지나는가
 bool un=false;float tz=1.,ey=0.,Lw=0.;if(uW.w>.5&&P.z<2.25){tz=(uEye.z-2.3)/(uEye.z-P.z);vec2 E=mix(uEye.xy,P.xy,tz);Lw=wl(vec2(E.x,2.3));ey=Lw-E.y;un=ey>0.;}
 if(t>10.5&&t<11.5){vec2 w=P.xz;vec3 c;if(un){float r=texture(uN,w*vec2(.07,.11)+vec2(uT*.0007,-uT*.0005)).g;c=wat(wfog(0.)*1.4+vec3(.05,.12,.13)*smoothstep(.55,.85,r),(1.-tz)*dist,ey);}
  else if(P.z>2.&&abs(G.z)>.6)c=vec3(.13,.24,.26)*(.6+.8*texture(uN,vec2(P.x*.09+uT*.001,.2)).r);
  else{float n1=texture(uN,w*vec2(.040,.075)+vec2(uT*.0006,-uT*.0004)).g-.5,n2=texture(uN,w*vec2(.17,.26)-vec2(uT*.0012,uT*.0004)).r-.5,ff=smoothstep(170.,30.,dist);vec3 M=normalize(vec3((n1*.05+n2*.05)*ff,1.,(n1*.13+n2*.16)*ff)),R=reflect(-V,M);R.y=abs(R.y)+.004;float F=.04+.96*pow(1.-max(dot(M,V),0.),5.);
   c=wfog(0.)*.55+haze(R)*F*.80;vec4 h=uVP*vec4(P+R*30.,1.);vec2 s=h.xy/h.w*.5+.5;float eg=smoothstep(0.,.08,s.x)*smoothstep(1.,.92,s.x)*smoothstep(1.,.90,s.y);c+=min(texture(uBl,s).rgb,vec3(3.))*F*.34*eg;}
  if(!un){float f=1.-exp(-max(0.,dist-43.)*.0125);vec3 d=-V;d.y=max(d.y,-.01);c=mix(c,haze(d)*.92,f);}oC=vec4(c,1.);return;}
 vec2 q=(t>2.5&&t<4.5)?P.xy+P.z*vec2(.71,.93):o.xy+o.z*vec2(.71,.53);
 if(t>7.5&&t<8.5){vec4 k=texture(uTx,o.xy);if(k.a*smoothstep(.22,.5,texture(uN,P.xy*.31).g+.12)<.35)discard;al=k.rgb*k.rgb;}
 vec4 A=texture(uN,q*.115),B=texture(uN,q*.43+.37);float a1=A.r,a2=B.g;
 if(t>.5&&t<1.5){vec2 g=q*vec2(1.15,1.9);g.x+=floor(g.y)*.37;vec2 f=abs(fract(g)-.5);float ln=smoothstep(.476,.497,max(f.x,f.y));al*=1.-.5*ln*near;float st=texture(uN,q*vec2(.42,.06)).b;al*=mix(.62,1.14,st);
  float ch=smoothstep(.60,.66,a1*.62+a2*.42);al=mix(al,mix(vec3(.05,.045,.042),vec3(.17,.065,.028),B.r),ch*.85);ro=mix(ro,.75,ch);me=mix(me,.5,ch);
 }else if(t>1.5&&t<2.5){float r=smoothstep(.42,.72,a1*.7+a2*.35);al=mix(al,mix(vec3(.13,.048,.021),vec3(.24,.105,.045),B.r),r*.8);ro=mix(ro,.92,r);me*=1.-r*.8;al*=mix(.72,1.1,texture(uN,q*vec2(.38,.05)).b);
 }else if(t>2.5&&t<3.5){float s=sin((P.y+a1*2.2)*3.1)*.5+.5;al*=mix(.5,1.35,A.a)*mix(.78,1.1,s)*mix(.6,1.25,a2);
 }else if(t>3.5&&t<4.5){al*=mix(.55,1.25,a1)*mix(.75,1.08,texture(uN,P.xy*vec2(.24,.035)).b)*mix(.85,1.1,a2);
 }else if(t>5.5&&t<6.5){al*=mix(.65,1.15,texture(uN,o.xy*vec2(.10,.5)+o.z*.3).r);
 }else if(t>8.5&&t<9.5){float k=fract((o.y+o.x)*.9);al=mix(vec3(.030),al,step(.5,k));float ch=smoothstep(.52,.62,a1*.62+a2*.42);al=mix(al,vec3(.10,.05,.03),ch);al*=mix(.5,1.,a1);
 }else if(t>9.5&&t<10.5){float fr=step(.6,abs(G.z));vec2 w=mix(P.xz*vec2(.055,.10),P.xy*vec2(.055,.13),fr)+vec2(uT*.00022,0.);float n=texture(uN,w).r,m=texture(uN,w*2.7+vec2(-uT*.0005,n*.2)).g,k=smoothstep(.22,.52,n*.62+m*.42);al=vec3(.05,.03,.025);hot=mix(vec3(1.45,.36,.05),vec3(.085,.014,.006),k)*mix(1.,mix(1.15,.30,smoothstep(0.,3.4,-vO.y)),fr);}
 else if(t>11.5&&t<12.5){vec4 k=texture(uTx,o.xy);if(k.a<.30)discard;al=vec3(0.);hot=k.rgb*k.rgb*em*(o.z>.5?.12+.88*step(.42,texture(uN,vec2(uT*.0045+o.z,.31)).r):1.);
 }else if(t>12.5&&t<13.5){vec2 g=(abs(G.x)>.6?o.zy:o.xy)/vec2(1.45,1.95),f=fract(g),id=floor(g)+floor(vC.rg*211.);float h=fract(sin(dot(id,vec2(12.71,31.17)))*4375.85),w=smoothstep(.13,.18,f.x)*smoothstep(.87,.82,f.x)*smoothstep(.20,.26,f.y)*smoothstep(.80,.74,f.y)*step(abs(G.y),.5);
  al*=mix(.55,1.15,texture(uN,P.xy*vec2(.24,.035)).b)*mix(.8,1.1,a2);float dm=texture(uN,o.xy*vec2(.021,.030)+vC.rg*3.).r*.7+texture(uN,o.yz*.11+vC.gb*5.).g*.3,hole=smoothstep(.62,.66,dm),gls=step(.80,fract(h*17.3));al=mix(al,mix(vec3(.010,.014,.016),vec3(.030,.040,.043),gls),w);ro=mix(ro,mix(1.,.20,gls),w);al*=1.-.80*hole;ro=mix(ro,1.,hole);al*=1.-.45*smoothstep(.50,.62,dm)*(1.-w);hot=mix(vec3(1.,.72,.38),vec3(.52,.86,1.),step(.62,fract(h*37.)))*w*step(1.-me,h)*(.35+.65*fract(h*91.))*em;me=0.;}
 if(t>2.5&&t<4.5){float h=(texture(uN,q*.43+.37,1.2).g*.5+texture(uN,q*.115,1.).r*.6)*(t<3.5?.26:.12);vec3 dx=dFdx(P),dy=dFdy(P);vec3 r1=cross(dy,N),r2=cross(N,dx);float dt=dot(dx,r1);vec3 g=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);N=normalize(abs(dt)*N-g*near);}
 float as=smoothstep(.45,.86,N.y+(a1-.5)*.75)*step(em,.01)*(1.-uMood*.2)*step(.05,abs(t-8.))*step(t,9.5)*uMix.x;
 al=mix(al,vec3(.094,.089,.082)*(t>2.5&&t<3.5?clamp(vC.r*26.,.28,1.):1.)*mix(.55,1.3,a2)*mix(.72,1.15,A.a),as*.88);ro=mix(ro,1.,as);me*=1.-as;if(uMix.w>0.&&em<.01){float k=uMix.w*smoothstep(.15,.75,a2*.8+.35*max(N.y,0.));ro=mix(ro,.17,k*.7);al*=1.-.30*k;}
 float sh=1.;if(uShT>.5&&all(greaterThan(vL,vec3(.004)))&&all(lessThan(vL,vec3(.996)))){float e=.6/float(textureSize(uSh,0).x);sh=0.;for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1)*2.-1.;sh+=texture(uSh,vec3(vL.xy+k*e,vL.z-.0016));}sh*=.25;}
 vec3 F0=mix(vec3(.04),al,me),df=al*(1.-me);float nv=max(dot(N,V),.02),a=ro*ro;vec3 c;
 {vec3 H=normalize(uSun+V);float nl=max(dot(N,uSun),0.),nh=max(dot(N,H),0.),d=nh*nh*(a*a-1.)+1.;c=(df+(F0+.05)*min(a*a/(3.1416*d*d),9.)*.35)*uKey*nl*sh;}
 {vec3 L=normalize(vec3(.75,.28,-.6)),H=normalize(L+V);float nl=max(dot(N,L),0.),nh=max(dot(N,H),0.),d=nh*nh*(a*a-1.)+1.;c+=(df*.7+F0*min(a*a/(3.1416*d*d),7.)*.4+pow(1.-nv,3.)*.20)*mix(uRim,vec3(.5,.62,.66),uMood)*nl*mix(.35,1.,sh);}
 c+=df*mix(uA0,uA1,N.y*.5+.5);vec3 R=reflect(-V,N);c+=(F0+pow(1.-nv,5.)*(1.-ro)*.5)*mix(vec3(.05,.036,.028),vec3(.28,.32,.34),smoothstep(-.35,.6,R.y))*(1.-ro*.55);
 for(int i=0;i<uLn;i++){vec3 L=uLp[i].xyz-P;float d2=dot(L,L),r=uLp[i].w,k=max(0.,1.-d2/(r*r));if(k>0.){L*=inversesqrt(d2);c+=(df*(max(dot(N,L),0.)*.85+.15)+F0*pow(max(dot(N,normalize(L+V)),0.),mix(70.,8.,ro))*(1.-ro*.7)*2.)*uLc[i]*k*k/(1.+d2*.30);}}
 vec3 gl=t>11.5?vec3(0.):vC*vI.rgb;if(gl.b>gl.g*1.8)gl=mix(gl,vec3(.34,.92,.72)*gl.r,clamp(uMood*1.2+max(0.,-vI.w),0.,1.));c+=gl*em+hot*mix(vec3(1.),vec3(.10,.16,.20),uMood);float f=1.-exp(-max(0.,dist-43.)*.0125*(1.-uW2.w)*mix(1.35,.75,smoothstep(-4.,18.,P.y)));vec3 d=-V;d.y=max(d.y,-.01);if(un){float q1=texture(uN,P.xz*.10+vec2(uT*.0013,P.y*.06)).r,q2=texture(uN,P.xz*.13-vec2(uT*.0010,P.y*.05)).g;c+=(al+.015)*pow(max(0.,1.-abs(q1-q2)*3.4),7.)*vec3(.40,.85,.9)*exp(-max(0.,Lw-P.y)*.20)*clamp(N.y*.8+.35,0.,1.)*uW2.z;c=wat(c,(1.-tz)*dist,ey);}else c=mix(c,haze(d)*.92,f);c=mix(c,vec3(2.2,2.1,1.9),clamp(vI.w,0.,1.)*.75);oC=vec4(c,1.);}`;
const QV=`#version 300 es
out vec2 u;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;u=p;gl_Position=vec4(p*2.-1.,.9999999,1.);}`;
const H=`#version 300 es
precision highp float;in vec2 u;out vec4 o;`;
const SKF=H+SKY+`uniform vec3 uRay;uniform float uRoll;
vec3 orb(vec3 d){vec2 q=d.xy/-d.z,p=q-vec2(.10,-1.675),sn=vec2(-.30,-.115+.075*uMood);float l=length(p)-1.515,r=length(q-sn),lit=(.16+.84*exp(-pow((q.x-sn.x)/.40,2.)))*(1.+uMood*.7);
 vec3 c=vec3(.0020,.0028,.0050);float n=texture(uN,q*.8+.2).r*texture(uN,q*2.1).g;c+=vec3(.020,.023,.032)*n*exp(-pow((q.y-q.x*.45-.10)/.13,2.));
 vec2 g=q*64.,i=floor(g),f=fract(g)-.5;float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5453),k=fract(h*57.31);f-=(vec2(fract(h*13.7),k)-.5)*.6;c+=step(.83,h)*vec3(.86,.94,1.1)*smoothstep(.12,.0,length(f))*(.14+1.5*k*k*k*k)*(1.-exp(-r*5.));
 vec2 v=vec2(q.x*1.5-uT*.00006,sqrt(max(0.,-l))*2.6);float m=texture(uN,v*.30).r*.62+texture(uN,v*1.1+.3).g*.38,s=texture(uN,v*.17+.6).a;vec3 e=mix(vec3(.010,.011,.013),vec3(.085,.088,.092),smoothstep(.40,.74,m))*(.35+.9*s)*lit+vec3(.06,.075,.085)*exp(l*16.)*lit;c=mix(c,e,smoothstep(.0,-.003,l));
 c+=vec3(.17,.215,.24)*exp(-abs(l)*(l>0.?64.:26.))*lit*.72+vec3(.74,.82,.86)*exp(-abs(l)*420.)*lit*.34;
 return c+vec3(3.4,3.3,3.1)*smoothstep(.0150,.0118,r)+vec3(.34,.37,.40)*exp(-r*25.)+vec3(.034,.040,.046)*exp(-r*5.5);}
void main(){vec3 d=normalize(vec3((u*2.-1.)*uRay.xy+vec2(0.,uRay.z),-1.));if(uRoll!=0.){float c=cos(uRoll),s=sin(uRoll);d.xy=vec2(c*d.x+s*d.y,c*d.y-s*d.x);}if(uW.w>.5){vec2 e=uEye.xy-d.xy/d.z*(uEye.z-2.3);float q=wl(vec2(e.x,2.3))-e.y;if(q>0.){o=vec4(wfog(q),1.);return;}}vec3 c=haze(d);float a=texture(uN,vec2(d.x*.62+d.y*.3+uT*.0016,d.y*1.9)).r,b=texture(uN,vec2(d.x*1.5-d.y*.5+uT*.003,d.y*4.3+.3)).g;float m=smoothstep(.34,.74,a*.78+b*.28);
 c*=mix(1.,mix(.50,1.45,m),uMix.z);c+=vec3(.42,.125,.030)*m*exp(-max(d.y,0.)*9.)*exp(-pow((d.x-uGlow.x)/.34,2.))*uGlow.y*(1.-uMood);float r=length(d.xy-uSun2);c+=mix(vec3(.50,.27,.15),vec3(.62,.60,.52),uMood)*(smoothstep(.0262,.0235,r)*mix(1.,.10,smoothstep(.25,.75,m)))*uMix.y+vec3(.115,.060,.034)*exp(-r*15.)*uMix.y;if(uW2.w>0.)c=mix(c,orb(d),uW2.w);o=vec4(c,1.);}`;
const SPV=`#version 300 es
precision highp float;layout(location=0)in vec4 a;layout(location=1)in vec4 b;layout(location=2)in vec4 c;uniform mat4 uVP;out vec2 u;out vec4 vC;flat out vec2 vT;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;u=q;vC=vec4(b.yzw,c.x);vT=c.yz;vec2 k=q*vec2(a.w,b.x);float s=sin(c.w),d=cos(c.w);gl_Position=uVP*vec4(a.xyz+vec3(k.x*d-k.y*s,k.x*s+k.y*d,0.),1.);}`;
const SPF=`#version 300 es
precision highp float;in vec2 u;in vec4 vC;flat in vec2 vT;out vec4 o;uniform sampler2D uN;uniform float uT;
void main(){float r=length(u),t=vT.x,sd=vT.y,a=vC.a;vec3 c=vC.rgb;
 if(t<.5){float g=max(0.,1.-r);o=vec4(c*g*g*g*a,0.);}
 else if(t<1.5){float g=max(0.,1.-r),co=smoothstep(.42,.34,r),rg=smoothstep(.70,.61,r)*smoothstep(.30,.40,r);o=vec4(mix(c*rg*1.3+c*g*g*.4,vec3(1.,.93,.95)*2.1,co)*a,max(co,rg)*.95*a);}
 else if(t<2.5){float n=texture(uN,u*.16+sd*.13).r,m=texture(uN,u*.34-sd*.21).g;float k=smoothstep(1.,.25,r+(n-.5)*1.15)*smoothstep(.2,.62,n*.7+m*.4+.1);o=vec4(c*(.55+1.1*smoothstep(.75,.2,length(u-vec2(-.25,.45))*.8)*m)*k*a,k*a);}
 else if(t<3.5){float g=max(0.,1.-abs(u.y)),h=pow(max(0.,1.-abs(u.x)),.8);o=vec4(c*g*g*g*h*a,0.);}
 else if(t<4.5){o=vec4(c*(exp(-pow((r-.82)/.055,2.))+.22*smoothstep(.3,.82,r)*step(r,.82))*a,0.);}
 else if(t<5.5){float n=texture(uN,u*.19+sd*.17).r,m=texture(uN,u*.42+n*.5+sd*.07).g,d=1.-r*1.08+(n-.5)*1.2-1.2*smoothstep(.72,1.,max(abs(u.x),abs(u.y))),k=smoothstep(.02,.22,d),h=clamp(d*1.15+(m-.5)*1.5-(1.-a)*.9,0.,1.);vec3 f=mix(vec3(.028,.022,.02),vec3(.62,.10,.018),smoothstep(.22,.46,h));f=mix(f,vec3(2.6,.95,.18),smoothstep(.42,.68,h));f=mix(f,vec3(5.,3.6,1.9),smoothstep(.68,.95,h));k*=smoothstep(0.,.35,a);o=vec4(f*c*k,k);}
 else if(t<6.5){float x=u.x*.5+.5,w=mix(.16,1.,x),e=smoothstep(1.,.35,abs(u.y)/w);o=vec4(c*e*pow(max(0.,1.-x),1.15)*smoothstep(0.,.03,x)*a,0.);}
 else if(t<7.5){float k=smoothstep(.95,.5,r+(texture(uN,u*.12+sd).r-.5)*.9);o=vec4(c*k*a,k*a);}
 else if(t<8.5){float d=length(vec2(max(0.,abs(u.x)-.8)*5.,u.y)),g=max(0.,1.-d),co=smoothstep(.55,.25,d);o=vec4(c*g*g*a+co*1.7*a,co*.7*a);}
 else if(t<9.5){float x=u.x,w=mix(.05,.62,smoothstep(-1.,.72,x))*smoothstep(1.,.62,x),n=texture(uN,vec2(x*.34-uT*.02,u.y*.25+sd)).r,d=abs(u.y)/max(w,.001),g=exp(-d*d*1.1)*smoothstep(-1.,-.2,x),co=smoothstep(.72,.35,d+(n-.5)*.7),ar=exp(-pow((d-1.05-(n-.5)*.9)/.16,2.))*smoothstep(-.9,.3,x)*step(x,.9);o=vec4(c*(g*.9+ar)*a+vec3(.92,1.,.97)*co*2.4*a*smoothstep(-1.,.1,x),co*.8*a*smoothstep(-.9,.2,x));}
 else if(t<10.5){vec2 q=abs(u);float e=max(smoothstep(.90,.985,q.x),smoothstep(.93,.99,q.y)),k=smoothstep(.42,.5,abs(fract((u.x+u.y*sd)*2.+uT*.012)-.5)*1.05);o=vec4(c*(.10+.30*k+.9*e)*a,.20*a*(.4+k));}
 else if(t<11.5){float g=smoothstep(.995,.975,r)*smoothstep(.94,.96,r)+.35*smoothstep(.90,.89,r)*smoothstep(.87,.88,r)*step(.5,fract(atan(u.y,u.x)*3.82+uT*.006));o=vec4(c*g*a*1.5,0.);}
 else if(t>12.5){float k=smoothstep(1.,.45,r),h=smoothstep(.8,.15,r);o=vec4(mix(c,c*1.5+vec3(.9,.75,.35),h)*k*a,k*a);}
 else{float y=abs(u.y),n=texture(uN,vec2(u.x*1.4+uT*.05,u.y*.2+sd)).r;float co=smoothstep(.55,.3,y+(n-.5)*.25),g=pow(max(0.,1.-y),2.);float fl=.75+.5*n;o=vec4(c*g*1.5*fl*a+mix(c,vec3(1.,.86,.62),smoothstep(.28,.08,y))*co*1.5*fl*a,co*.85*a);}}`;
const DNF=H+`uniform sampler2D uA;uniform float uK;void main(){vec2 p=1./vec2(textureSize(uA,0));vec3 c=vec3(0);for(int i=0;i<4;i++)c+=min(texture(uA,u+(vec2(i&1,i>>1)*2.-1.)*p).rgb,vec3(14.));c*=.25;if(uK>.5)c*=smoothstep(.75,1.7,max(c.r,max(c.g,c.b)));o=vec4(c,1);}`;
const UPF=H+`uniform sampler2D uA;void main(){vec2 p=1./vec2(textureSize(uA,0));vec3 c=texture(uA,u).rgb*4.;for(int i=0;i<4;i++){vec2 k=(vec2(i&1,i>>1)*2.-1.)*p;c+=texture(uA,u+k).rgb*2.;}o=vec4(c/12.,1);}`;
const FNF=H+`uniform sampler2D uA,uO;uniform vec4 uK,uH;uniform float uT;void main(){vec2 w=u;if(uH.w>0.){vec2 z=vec2(textureSize(uA,0));float as=z.x/z.y;vec2 d=(u-uH.xy)*vec2(as,1.);float l=length(d)/uH.z,a=uH.w*exp(-l*l*1.6);mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));w=uH.xy+(m*d)*(1.+a*.35)/vec2(as,1.);}vec3 c=texture(uA,w).rgb+texture(uO,w).rgb*.13;vec2 q=u-.5;c*=1.-.55*smoothstep(.22,.80,length(q*vec2(1.,.92)));c+=uK.y*vec3(1.1,1.05,.95);c*=1.35;c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.06);c=mix(c,c*vec3(.95,1.01,1.03),1.-smoothstep(0.,.4,l));c=pow(c,vec3(1./2.2));c+=(fract(sin(dot(gl_FragCoord.xy+mod(uT,61.),vec2(12.9898,78.233)))*43758.5)-.5)*.016;o=vec4(c*(1.-uK.x),1);}`;
let gl,cv,P={},lastB,fmt,noise,tx,scene=null,sh=null,bloom=[],blank,sprV,sprB;const SPR=[0,1,2].map(()=>({a:new Float32Array(12*1500),n:0}));
const src={main:[VS,FS],sky:[QV,SKF],dep:[VS,`#version 300 es
precision highp float;in vec4 vM;void main(){if(vM.w>7.5&&vM.w<8.5)discard;}`],sp:[SPV,SPF],dn:[QV,DNF],up:[QV,UPF],fn:[QV,FNF]};
const link=(v,f)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h)}gl.linkProgram(p);return p};
const ready=p=>{if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error((gl.getProgramInfoLog(p)||'')+gl.getAttachedShaders(p).map(h=>gl.getShaderInfoLog(h)).join('\n'));const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k.replace('[0]','')]=gl.getUniformLocation(p,k)}return{p,u}};
const fbo=(t,at=gl.COLOR_ATTACHMENT0)=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,at,gl.TEXTURE_2D,t,0);return f};
const par=(l,w)=>{for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,l],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,w],[gl.TEXTURE_WRAP_T,w]])gl.texParameteri(gl.TEXTURE_2D,k,v)};
const mk=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);return t};
const colorT=(w,h)=>{const t=mk();par(gl.LINEAR,gl.CLAMP_TO_EDGE);gl.texStorage2D(gl.TEXTURE_2D,1,fmt,w,h);return t};
const bind=(p,n,t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);if(p.u[n])gl.uniform1i(p.u[n],i)};
// 이어지는 얼룩 네 겹 : 큰 얼룩, 잔 얼룩, 흘러내린 자국, 또 다른 큰 얼룩
const makeNoise=()=>{const N=256,lat=(px,py,s)=>{let x=s*7919+1;const a=new Float32Array(px*py).map(()=>(x=x*16807%2147483647)/2147483647);return(u,v)=>{const i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,F=f*f*(3-2*f),K=g*g*(3-2*g),q=(a1,b)=>a[a1%px+b%py*px];return lerp(lerp(q(i,j),q(i+1,j),F),lerp(q(i,j+1),q(i+1,j+1),F),K)}};
  const layer=(bx,by,oct,s)=>{const L=[...Array(oct)].map((_,i)=>lat(bx<<i,by<<i,s+i)),h=new Float32Array(N*N);let lo=9,hi=-9;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0,k=1;for(let i=0;i<oct;i++){v+=k*L[i](x/N*(bx<<i),y/N*(by<<i));k*=.55}h[y*N+x]=v;lo=Math.min(lo,v);hi=Math.max(hi,v)}for(let i=0;i<h.length;i++)h[i]=(h[i]-lo)/(hi-lo);return h};
  const L=[layer(4,4,5,3),layer(12,12,4,40),layer(24,2,3,80),layer(3,3,5,120)],d=new Uint8Array(N*N*4);for(let i=0;i<N*N;i++)for(let k=0;k<4;k++)d[i*4+k]=L[k][i]*255;noise=mk();par(gl.LINEAR_MIPMAP_LINEAR,gl.REPEAT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D)};
// B에 쌓은 꼭짓점(16칸)을 36바이트로 줄인다
const pack=a=>{const n=a.length/16,b=new ArrayBuffer(n*36),f=new Float32Array(b),c=new Int8Array(b),u=new Uint8Array(b);for(let i=0;i<n;i++){const s=i*16,o=i*9,k=i*36;f[o]=a[s];f[o+1]=a[s+1];f[o+2]=a[s+2];for(let j=0;j<3;j++){c[k+12+j]=Math.round(clamp(a[s+3+j],-1,1)*127);u[k+16+j]=Math.round(Math.sqrt(clamp(a[s+6+j]))*255)}u[k+20]=clamp(a[s+9])*255;u[k+21]=clamp(a[s+10])*255;u[k+22]=clamp(a[s+11]/12)*255;u[k+23]=a[s+12]*16;f[o+6]=a[s+13];f[o+7]=a[s+14];f[o+8]=a[s+15]}return b};
const vaoOf=a=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,lastB=gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,pack(a),gl.STATIC_DRAW);for(const[l,n,t,z,o]of[[0,3,gl.FLOAT,false,0],[1,4,gl.BYTE,true,12],[2,4,gl.UNSIGNED_BYTE,true,16],[3,4,gl.UNSIGNED_BYTE,true,20],[4,3,gl.FLOAT,false,24]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,z,36,o)}return v};
GFX.init=canvas=>{cv=canvas;gl=cv.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});if(!gl)return false;GFX.gl=gl;gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('KHR_parallel_shader_compile');
  fmt=gl.RGBA8;for(const f of[gl.RGBA16F,gl.R11F_G11F_B10F]){while(gl.getError());const t=mk();gl.texStorage2D(gl.TEXTURE_2D,1,f,8,8);const b=fbo(t),ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)==gl.FRAMEBUFFER_COMPLETE&&!gl.getError();gl.deleteFramebuffer(b);gl.deleteTexture(t);if(ok){fmt=f;break}}
  for(const k in src)P[k]=link(...src[k]);makeNoise();blank=gl.createVertexArray();sprV=gl.createVertexArray();gl.bindVertexArray(sprV);sprB=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,sprB);gl.bufferData(gl.ARRAY_BUFFER,SPR[0].a.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1)}gl.bindVertexArray(null);return true};
GFX.plate=plate=>{if(tx)gl.deleteTexture(tx);tx=mk();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,plate);par(gl.LINEAR_MIPMAP_LINEAR,gl.CLAMP_TO_EDGE);gl.generateMipmap(gl.TEXTURE_2D)};
GFX.finish=plate=>{for(const k in P)P[k]=ready(P[k]);GFX.plate(plate)};
GFX.addFixed=(b,x0,x1,shadow)=>{if(b.a.length)GFX.fixed.push({v:vaoOf(b.a),b:lastB,n:b.a.length/16,x0,x1,shadow})};
GFX.drop=L=>{for(const s of L){gl.deleteVertexArray(s.v);gl.deleteBuffer(s.b)}L.length=0};
GFX.build=m=>{const b=new B();m.make(b);m.v=vaoOf(b.a);m.k=b.a.length/16;m.a=new Float32Array(16*m.cap);m.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferData(gl.ARRAY_BUFFER,m.a.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(5+i);gl.vertexAttribPointer(5+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(5+i,1)}gl.bindVertexArray(null)};
// 화질 : 0 낮음, 1 보통, 2 높음. 화소 한도와 겹 수는 제비호3D에서 폰으로 확인한 값이다
GFX.resize=(cw,ch,dpr,q)=>{GFX.q=q;const k=Math.min(dpr,[1,1.5,2][q])*(q?1:.85),px=Math.sqrt(Math.min(1,[.8e6,1.6e6,4.2e6][q]/(cw*ch*k*k))),w=Math.max(2,Math.round(cw*k*px)),h=Math.max(2,Math.round(ch*k*px));if(scene&&w==GFX.W&&h==GFX.H&&scene.q==q)return;GFX.W=cv.width=w;GFX.H=cv.height=h;
  if(scene){for(const f of[scene.f,scene.mf,...bloom.flatMap(b=>[b.f,b.g])])if(f)gl.deleteFramebuffer(f);for(const t of[scene.t,...bloom.flatMap(b=>[b.t,b.s])])gl.deleteTexture(t);for(const r of[scene.c,scene.d])if(r)gl.deleteRenderbuffer(r)}
  if(!sh||sh.q!=q){if(sh){gl.deleteFramebuffer(sh.f);gl.deleteTexture(sh.t)}const n=[1024,1536,2048][q],t=mk();par(gl.LINEAR,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,n,n);sh={q,n,t,f:fbo(t,gl.DEPTH_ATTACHMENT)}}
  const s={q};s.t=colorT(w,h);s.f=fbo(s.t);const ms=gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES)||[],n=[0,2,4][q],sm=n?Math.max(0,...[...ms].filter(v=>v<=n)):0;s.d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,s.d);
  if(sm){gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,gl.DEPTH_COMPONENT24,w,h);s.c=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,s.c);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,sm,fmt,w,h);s.mf=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,s.mf);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,s.c)}
  else gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,s.d);scene=s;
  bloom=[];let bw=w,bh=h;for(let i=0;i<[4,5,6][q]&&Math.min(bw,bh)>12;i++){bw>>=1;bh>>=1;const t=colorT(bw,bh),f=fbo(t),u=colorT(bw,bh),g=fbo(u);bloom.push({w:bw,h:bh,t,f,s:u,g})}};
// 물체 놓기 : m은 4x4(열 우선). fl 번쩍임, 색 곱
GFX.put=(k,m,fl=0,r=1,g=1,b=1)=>{if(k.n>=k.cap)return;const o=k.n++*16,a=k.a;a[o]=m[0];a[o+1]=m[4];a[o+2]=m[8];a[o+3]=m[12];a[o+4]=m[1];a[o+5]=m[5];a[o+6]=m[9];a[o+7]=m[13];a[o+8]=m[2];a[o+9]=m[6];a[o+10]=m[10];a[o+11]=m[14];a[o+12]=r;a[o+13]=g;a[o+14]=b;a[o+15]=fl};
// 빛점 : 층 0 연기, 1 빛과 불, 2 언제나 위에 보이는 것(탄). 종류 0번짐 1적탄 2연기 3빛줄 4고리 5불덩이 6빛기둥 7재 8내탄 9모은탄 10경고 11표시고리 12열선 13쇳물방울
GFX.sp=(L,t,x,y,z,sx,sy,r,g,b,a=1,rot=0,sd=0)=>{const S=SPR[L];if(S.n>=1500)return;const o=S.n++*12,v=S.a;v[o]=x;v[o+1]=y;v[o+2]=z;v[o+3]=sx;v[o+4]=sy;v[o+5]=r;v[o+6]=g;v[o+7]=b;v[o+8]=a;v[o+9]=t;v[o+10]=sd;v[o+11]=rot};
GFX.light=(x,y,z,r,R,g,b,w=1)=>{GFX.lt.push([x,y,z,r,R,g,b,w])};
GFX.clear=()=>{for(const m of GFX.meshes)m.n=0;for(const s of SPR)s.n=0;GFX.lt.length=0};
const SUN=norm([-.42,.78,.50]);
GFX.render=c=>{const W=GFX.W,Hh=GFX.H,D=(v,n,i)=>{gl.bindVertexArray(v);i?gl.drawArraysInstanced(gl.TRIANGLES,0,n,i):gl.drawArrays(gl.TRIANGLES,0,n)},full=()=>D(blank,3),fov=.5236,asp=W/Hh,pr=persp(fov,asp,4,520),vp=GFX.vp=mm(pr,look(c.eye,c.at));let tri=0,p;
  const R=26,tex1=2*R/sh.n,mx=Math.round(c.x/tex1/4)*tex1*4,mid=[mx,-.5,-2.2],lm=mm(orth(R,15,1,90),look(add(mid,mul(SUN,45)),mid));
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.depthMask(true);for(const m of GFX.meshes)if(m.n){gl.bindBuffer(gl.ARRAY_BUFFER,m.b);gl.bufferSubData(gl.ARRAY_BUFFER,0,m.a,0,m.n*16)}
  const id=()=>{gl.vertexAttrib4f(5,1,0,0,0);gl.vertexAttrib4f(6,0,1,0,0);gl.vertexAttrib4f(7,0,0,1,0);gl.vertexAttrib4f(8,1,1,1,0)};
  // 덩어리째 옮기고 돌리는 지형(4구역의 승강로) : 조각의 g가 덩어리 번호, c.gm[g]={m 행렬, a b 그 덩어리의 좌표로 보이는 폭}
  let gNow=0;const grp=s=>{const g=s.g&&c.gm?c.gm[s.g]:null,k=g?s.g:0;if(k!=gNow){gNow=k;if(!g)id();else for(let i=0;i<3;i++)gl.vertexAttrib4f(5+i,g.m[i],g.m[4+i],g.m[8+i],g.m[12+i])}},seen=(s,w)=>{if(s.g&&c.gm){const g=c.gm[s.g];return g&&s.x1>g.a&&s.x0<g.b}return s.x1>c.x-w&&s.x0<c.x+w};
  gl.bindFramebuffer(gl.FRAMEBUFFER,sh.f);gl.viewport(0,0,sh.n,sh.n);gl.clear(gl.DEPTH_BUFFER_BIT);p=P.dep;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,lm);if(p.u.uLM)gl.uniformMatrix4fv(p.u.uLM,false,lm);id();for(const s of GFX.fixed)if(s.shadow&&seen(s,R)){grp(s);D(s.v,s.n);tri+=s.n}if(gNow){gNow=0;id()}for(const m of GFX.meshes)if(m.n&&m.shadow){D(m.v,m.k,m.n);tri+=m.k*m.n}
  const ms=scene.mf||scene.f;gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.viewport(0,0,W,Hh);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const env=p=>{gl.uniform2fv(p.u.uGlow,c.glow);if(p.u.uSun2)gl.uniform2fv(p.u.uSun2,c.disc);gl.uniform1f(p.u.uMood,c.mood);const E=c.env;for(const[n,k]of[['uH0','h0'],['uH1','h1'],['uHg','hg'],['uKey','key'],['uRim','rim'],['uA0','a0'],['uA1','a1']])if(p.u[n])gl.uniform3fv(p.u[n],E[k]);gl.uniform4f(p.u.uMix,E.ash,E.disc,E.cloud??E.disc,E.wet||0);if(p.u.uEye)gl.uniform3fv(p.u.uEye,c.eye);{const w=c.water||[0,0,0,0,0,0,0];gl.uniform4f(p.u.uW,w[0],w[1],w[2],w[3]);gl.uniform4f(p.u.uW2,w[4],w[5],w[6],E.vac||0)}if(p.u.uT)gl.uniform1f(p.u.uT,c.t);bind(p,'uN',noise,2)};
  p=P.main;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,vp);gl.uniformMatrix4fv(p.u.uLM,false,lm);gl.uniform3fv(p.u.uEye,c.eye);gl.uniform3fv(p.u.uSun,SUN);gl.uniform1f(p.u.uShT,1);env(p);bind(p,'uSh',sh.t,0);bind(p,'uTx',tx,1);bind(p,'uBl',bloom[0].t,3);
  const lt=GFX.lt.filter(l=>Math.abs(l[0]-c.x)<28+l[3]).sort((a,b)=>b[7]-a[7]).slice(0,[4,6,8][GFX.q]);gl.uniform1i(p.u.uLn,lt.length);if(lt.length){gl.uniform4fv(p.u.uLp,lt.flatMap(l=>l.slice(0,4)));gl.uniform3fv(p.u.uLc,lt.flatMap(l=>l.slice(4,7)))}
  for(const m of GFX.meshes)if(m.n){D(m.v,m.k,m.n);tri+=m.k*m.n}id();const hw=10*asp+4;for(const s of GFX.fixed)if(s.far||seen(s,hw*1.35)){grp(s);D(s.v,s.n);tri+=s.n}if(gNow){gNow=0;id()}
  const tn=Math.tan(fov/2);p=P.sky;gl.useProgram(p.p);gl.uniform3f(p.u.uRay,tn*asp,tn,(c.at[1]-c.eye[1])/(c.eye[2]-c.at[2]));gl.uniform1f(p.u.uRoll,c.roll||0);env(p);full();
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.depthMask(false);p=P.sp;gl.useProgram(p.p);gl.uniformMatrix4fv(p.u.uVP,false,vp);gl.uniform1f(p.u.uT,c.t);bind(p,'uN',noise,2);gl.bindVertexArray(sprV);for(let i=0;i<3;i++){const S=SPR[i];if(!S.n)continue;if(i==2)gl.disable(gl.DEPTH_TEST);gl.bindBuffer(gl.ARRAY_BUFFER,sprB);gl.bufferSubData(gl.ARRAY_BUFFER,0,S.a,0,S.n*12);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,S.n)}
  gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);if(scene.mf){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,scene.mf);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,scene.f);gl.blitFramebuffer(0,0,W,Hh,0,0,W,Hh,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.bindFramebuffer(gl.READ_FRAMEBUFFER,scene.mf);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT])}
  p=P.dn;gl.useProgram(p.p);let s=scene.t;bloom.forEach((b,i)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);gl.uniform1f(p.u.uK,i?0:1);bind(p,'uA',s,0);full();s=b.t});
  p=P.up;gl.useProgram(p.p);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);for(let i=bloom.length-2;i>=0;i--){const b=bloom[i];gl.bindFramebuffer(gl.FRAMEBUFFER,b.f);gl.viewport(0,0,b.w,b.h);bind(p,'uA',bloom[i+1].t,0);full()}gl.disable(gl.BLEND);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,Hh);p=P.fn;gl.useProgram(p.p);bind(p,'uA',scene.t,0);bind(p,'uO',bloom[0].t,1);gl.uniform4f(p.u.uK,GFX.fade,GFX.flash,0,0);{const h=GFX.hole;if(h){const q=GFX.at(h[0],h[1],h[2]);gl.uniform4f(p.u.uH,q[0],1-q[1],h[3]/20.1,h[4])}else gl.uniform4f(p.u.uH,0,0,1,0)}gl.uniform1f(p.u.uT,c.t);full();gl.bindVertexArray(null);GFX.tri=tri/3|0};
// 월드 좌표 → 화면 비율(0~1)
GFX.at=(x,y,z=0)=>{const a=GFX.vp,w=a[3]*x+a[7]*y+a[11]*z+a[15];return[(a[0]*x+a[4]*y+a[8]*z+a[12])/w*.5+.5,.5-(a[1]*x+a[5]*y+a[9]*z+a[13])/w*.5]};}
