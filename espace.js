// L'univers : un seul shader dessine le ciel, la planète, ses anneaux et le trou noir X.
const ESPACE=(()=>{
const cv=document.getElementById("ciel"),gl=cv.getContext("webgl",{antialias:false,alpha:false,powerPreference:"low-power"});
const FS=`precision highp float;uniform vec2 R;uniform float lava,T,r,typ,sd,ring,prog,bh,dim,jour,nuit;uniform vec2 c,b;uniform vec3 A,B,C,D,H,Z;
float h1(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float no(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fb(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*no(p);p=p*2.03+7.1;a*=.5;}return s;}
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec3 star(vec2 p,float k,float th){vec2 i=floor(p*k),f=fract(p*k)-.5;float q=h2(i);if(q<th)return vec3(0);vec2 o=(vec2(h2(i+3.),h2(i+9.))-.5)*.7;float d=length(f-o),m=(q-th)/(1.-th);float tw=.75+.25*sin(T*(1.+m*2.)+q*90.);return mix(vec3(1.,.82,.66),vec3(.74,.85,1.),h2(i+5.))*tw*(.25+m*m*1.2)*smoothstep(.13+.1*m,0.,d);}
void main(){vec2 p=(gl_FragCoord.xy-.5*R)/min(R.x,R.y);vec2 q=p+c*.06;
 float m=fb(vec3(q*1.6+sd,sd)),m2=fb(vec3(q*3.4-sd,2.));vec3 ciel=mix(Z,H,smoothstep(0.,1.,gl_FragCoord.y/R.y));float band=exp(-pow((q.y-q.x*.55+.12)*1.9,2.));
 vec3 col=vec3(.012,.013,.02)+mix(A,D,m2)*pow(m,3.)*band*.55+vec3(.9,.8,.7)*pow(m2,4.)*band*.35;col*=1.-.75*smoothstep(.45,.75,fb(vec3(q*2.7+9.,5.)))*band;
 col+=star(q,26.,.86)+star(q+4.,60.,.9)*.6+star(q+9.,120.,.86)*.35*(.4+band);
 col=mix(ciel+col*.8,col,nuit);col=mix(col,ciel+vec3(1.,.97,.92)*.5*smoothstep(.5,.78,fb(vec3(q.x*1.5+T*.006,q.y*4.2,sd))),jour);
 if(bh>0.){vec2 e=(p-b)/bh;float d=length(e);col*=1.-jour*.93*exp(-max(0.,d-1.)*.42);if(d<14.){vec2 f=mat2(.94,.34,-.34,.94)*e;float rr=length(vec2(f.x,f.y*4.6));float g=fb(vec3(atan(f.y*4.6,f.x)*2.,rr*2.-T*.5,1.));float disc=smoothstep(1.35,1.7,rr)*smoothstep(4.2,1.7,rr)*(.55+.9*g);float halo=smoothstep(.22,0.,abs(d-1.22))*.95+.10/(.4+d*d);vec3 hot=mix(vec3(1.,.42,.12),vec3(1.,.93,.8),clamp(1.9-rr*.45,0.,1.));float front=step(f.y,0.);vec3 k=hot*halo;float hole=smoothstep(1.06,1.,d);col=mix(col,vec3(0),hole)+k*(1.-hole);col+=hot*disc*(front>0.?1.:1.-smoothstep(1.2,1.,d))*(1.+.5*sign(f.x)*min(1.,abs(f.x)));}}
 vec2 e=(p-c)/r;float d=length(e);vec2 f=mat2(.93,-.36,.36,.93)*e;float rr=length(vec2(f.x,f.y*3.6));vec3 rc=mix(B,C,.4)*(.45+.55*no(vec3(rr*26.,sd,1.)))*smoothstep(1.32,1.38,rr)*smoothstep(2.15,2.05,rr)*(1.-.8*smoothstep(.03,.0,abs(rr-1.78)))*ring;float ra=clamp(length(rc)*1.3,0.,.9)*step(.01,ring);vec3 L=normalize(vec3(-.62,.5,.48));
 float back=step(0.,f.y);float sh=smoothstep(.9,1.05,length(e-dot(e,-L.xy)*-L.xy/max(dot(L.xy,L.xy),.01)))+step(dot(e,-L.xy),0.);rc*=mix(.18,1.,clamp(sh,0.,1.));
 if(back>.5)col=mix(col,rc,ra);
 float at=exp(-max(d-1.,0.)*13.)*step(.985,d);float lit=clamp(dot(normalize(vec3(e,.25)),L)+.35,0.,1.);col+=D*at*lit*.8;
 if(d<1.){vec3 n=vec3(e,sqrt(1.-d*d));float a=T*.03+sd;vec3 s=vec3(cos(a)*n.x+sin(a)*n.z,n.y,-sin(a)*n.x+cos(a)*n.z);s=vec3(s.x,s.y*.95+s.x*.3,s.z);vec3 k;float sp=0.;
  if(typ<.5){float w=fb(s*2.6+sd);float y=s.y*5.5+w*1.7+fb(vec3(s.x*2.,s.y*14.,s.z*2.))*1.1;k=mix(A,B,.5+.5*sin(y*2.));k=mix(k,C,pow(.5+.5*sin(y*3.7+1.),3.)*.75);float o=length((s-normalize(vec3(.5,-.35,.75)))*vec3(1.,1.9,1.));k=mix(k,C*1.05,smoothstep(.34,.2,o)*(.55+.45*sin(o*48.+w*7.)));}
  else if(typ<1.5){float w=fb(s*2.4+sd),v=fb(s*7.+w*2.);float cr=smoothstep(.09,.0,abs(fb(s*3.2+sd*2.)-.5));k=mix(A,B,smoothstep(.3,.7,w))*(.55+.8*v);float dx=fb(s*7.+w*2.+L*.05)-v;k*=1.-dx*6.;k+=C*cr*cr*(.25+lava*(1.05+.5*sin(T*.8+w*20.)));sp=-cr;}
  else{float w=fb(s*2.1+sd)+.35*fb(s*6.)-.17;float ld=smoothstep(.5,.54,w);k=mix(A*(.6+w),mix(B,C,smoothstep(.55,.75,w)),ld);float cl=smoothstep(.5,.75,fb(s*3.1+vec3(T*.012,sd,fb(s*4.)*1.4)));k=mix(k,vec3(.95),cl*.85);sp=(1.-ld)*(1.-cl);}
  float di=dot(n,L);float day=smoothstep(-.12,.35,di);vec3 o=k*(day*1.15+.012+jour*.42+(1.-nuit)*(1.-jour)*.06);if(typ>.5&&typ<1.5)o+=C*sp*sp*.55*(1.-day)*lava;
  if(sp>0.)o+=vec3(1.,.95,.85)*pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.),28.)*sp*.7;
  vec3 z=s*22.;vec3 iz=floor(z);float ci=h1(iz+sd);float gr=smoothstep(.42,.62,fb(s*3.+3.));float li=step(1.-prog*.62,ci)*gr*smoothstep(.55,.05,length(fract(z)-.5));o+=vec3(1.,.8,.5)*li*(1.-day)*2.2*n.z;
  float fr=pow(1.-n.z,3.);o+=D*fr*smoothstep(-.35,.5,di)*.9;col=mix(col,o,smoothstep(1.,.992,d));}
 if(back<.5)col=mix(col,rc,ra);
 col=mix(mix(col*dim,mix(col,ciel,min(1.,(1.-dim)*1.35)),jour),ciel*.55+col*dim*.6,(1.-nuit)*(1.-jour)*(1.-dim));col=1.-exp(-col*1.35);col+=(h2(gl_FragCoord.xy+T)-.5)*.012;gl_FragColor=vec4(pow(col,vec3(.88)),1.);}`;
if(!gl){const r=()=>{};return{planete:r,go:r,met:r,on:r,cible:()=>({}),v:{x:0,y:0}}}
const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(x));return x};
const pg=gl.createProgram();gl.attachShader(pg,sh(gl.VERTEX_SHADER,"attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}"));gl.attachShader(pg,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pg);gl.useProgram(pg);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.bindAttribLocation(pg,0,"a");gl.vertexAttribPointer(gl.getAttribLocation(pg,"a"),2,gl.FLOAT,false,0,0);
const U={};for(const n of["lava","R","T","r","typ","sd","ring","prog","bh","dim","jour","nuit","c","b","A","B","C","D","H","Z"])U[n]=gl.getUniformLocation(pg,n);
const PAL=[[["#1d3f8f","#8fb7e8","#f3ead8","#7db4ff"],["#0f5a6b","#74c9c4","#fdf3dc","#7fe9e4"],["#59361f","#d9a066","#fff0d2","#ffcb8a"],["#23263a","#7d86ad","#eef0ff","#b9c4ff"]],
[["#5b2f1c","#b0623a","#ff7a2a","#ff9a66"],["#3a3b46","#8a8590","#ffb14a","#ffd09a"],["#2a1a2c","#7b3b52","#ff4d5e","#ff8f9a"],["#1a2230","#44607c","#58d0ff","#8fdcff"]],
[["#0b4a5e","#3f7d4a","#c9b57a","#7fe6d0"],["#143a7a","#7a5a2e","#e2d2a4","#8fc4ff"],["#0c5a45","#2f8f56","#e6efb0","#9dffc0"],["#5a1f16","#a8452a","#f0b27a","#ffb08a"]],
[["#6b1f3c","#c4617f","#f6cbb8","#ffa9c6"],["#0d5a3a","#6fae3a","#e4ef9a","#b9ff9a"],["#0a4f8c","#3d9150","#d9c07a","#8fd6ff"]],
[["#7a5312","#e2b64c","#fff1c4","#ffd98a"],["#5a3f1a","#c99a4a","#ffe9b0","#ffcf80"],["#3a3520","#a59a55","#f7f0c0","#efe6a0"]],
[["#4a3526","#8f6d4e","#c08a50","#e8c49a"],["#33302c","#77706a","#b5653a","#d9c3ae"]],[["#3a2415","#9a5a2a","#ffd9a0","#ffb070"]]],TYP=[0,1,2,2,0,1,0],ANN={"0-1":1,"2-2":1,"1-3":1,"4-0":1,"3-2":1};
const hex=h=>[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,1.8));
// couleur d'écran, ramenée à la valeur avant l'exposition finale du shader
const fond=h=>[1,3,5].map(i=>-Math.log(1-Math.min(.985,Math.pow(parseInt(h.slice(i,i+2),16)/255,1/.88)))/1.35);
const v={x:0,y:.1,r:.33,bx:.3,by:.62,bh:.014,dim:1,prog:0},w={...v};let P={m:0,v:0},on=true,t0=performance.now(),der=0,saut=true;
function taille(){const k=Math.min(1.4,devicePixelRatio||1),W=Math.round(innerWidth*k),H=Math.round(innerHeight*k);if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}}
function f(t){requestAnimationFrame(f);if(!on||document.hidden)return;const calme=matchMedia("(prefers-reduced-motion:reduce)").matches;if(t-der<(Math.abs(w.r-v.r)+Math.abs(w.x-v.x)>.002?15:31))return;const dt=Math.min(.05,(t-der)/1000);der=t;taille();const e=saut||calme?1:1-Math.exp(-dt*6);saut=false;for(const k in v)v[k]+=(w[k]-v[k])*e;
 const c=PAL[P.m][P.v];gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,calme?10:(t-t0)/1000);gl.uniform1f(U.r,v.r);gl.uniform1f(U.typ,TYP[P.m]);gl.uniform1f(U.lava,P.m==1?1:0);gl.uniform1f(U.sd,1.7+P.v*3.1+P.m*1.3);gl.uniform1f(U.ring,ANN[P.m+"-"+P.v]?1:0);gl.uniform1f(U.prog,v.prog);gl.uniform1f(U.bh,v.bh);gl.uniform1f(U.dim,v.dim);const a=THEME.ciel;gl.uniform1f(U.jour,a.clair);gl.uniform1f(U.nuit,a.haut?0:1);gl.uniform3fv(U.H,fond(a.haut||"#000000"));gl.uniform3fv(U.Z,fond(a.bas||"#000000"));gl.uniform2f(U.c,v.x,v.y);gl.uniform2f(U.b,v.bx,v.by);"ABCD".split("").forEach((n,i)=>gl.uniform3fv(U[n],hex(c[i])));gl.drawArrays(gl.TRIANGLES,0,3)}
requestAnimationFrame(f);
return{planete(m,n,prog){P={m,v:n};w.prog=prog;v.prog=prog;w.bh=m==6?.115:[.013,.022,.036,.06][n]},go(o){Object.assign(w,o)},met(o){Object.assign(v,o);Object.assign(w,o)},on(x){on=x},cible:()=>({...w}),v}
})();
