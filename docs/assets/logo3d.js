/* The HRL Foods logo, built from rice grains (WebGL2). Grain positions come from logo-grains.js. */
window.HRLMark=(box,o={})=>{
const L=window.HRLLOGO,cv=box.querySelector('canvas'),im=box.querySelector('img');
const gl=cv.getContext('webgl2',{antialias:true,alpha:true,premultipliedAlpha:false});
if(!gl)return null;
const VS=`#version 300 es
in vec3 a;in vec3 n;in vec4 g;in vec4 r;uniform float p,t,mk,oy;uniform vec2 v,s,m;uniform vec3 c[4];out vec3 N;out vec3 K;out float D;
mat3 rot(vec3 k,float q){float x=cos(q),y=sin(q);return mat3(x+k.x*k.x*(1.-x),k.y*k.x*(1.-x)+k.z*y,k.z*k.x*(1.-x)-k.y*y,k.x*k.y*(1.-x)-k.z*y,x+k.y*k.y*(1.-x),k.z*k.y*(1.-x)+k.x*y,k.x*k.z*(1.-x)+k.y*y,k.y*k.z*(1.-x)-k.x*y,x+k.z*k.z*(1.-x));}
void main(){vec2 T=g.xy-s*.5;int ci=int(g.w+.5);bool tx=ci==3;
float d=(T.x/s.x+.5)*.34+(T.y/s.y+.5)*.10+r.x*.12,e=clamp((p-d)/.44,0.,1.);e=1.-pow(1.-e,3.);float q=1.-e;
vec3 c0=vec3((r.x-.5)*v.x*1.25,(r.y-.5)*v.y*1.45-p*18.-oy*v.y*.5*0.,(r.z-.5)*110.);
c0+=vec3(sin(t*.31+r.w*40.),cos(t*.27+r.x*50.),sin(t*.23+r.y*30.))*5.;
vec3 P=mix(c0,vec3(T,0.),e);float w=q*e*4.;P.xy+=vec2(sin(r.w*6.283),cos(r.w*6.283))*w*9.;P.z+=w*26.*(r.y+.2);
vec2 mv=T-m;float dd=length(mv)+.001,pu=mk*exp(-dd*dd/260.)*e;P.xy+=mv/dd*pu*15.;P.z+=pu*(16.+30.*r.x);
float G=(1.-smoothstep(.0,1.,p))*.42;float cg=cos(G),sg=sin(G);
vec3 L=tx?vec3(1.22,.50,.44):vec3(2.32,.80,.68);L=mix(vec3(3.1,.86,.72)*(.8+.5*r.z),L,e);
vec3 ax=normalize(r.xyz-.5+vec3(.001));mat3 R=rot(ax,q*(5.+4.*r.w)+q*t*(.25+.4*r.x)+pu*(2.+4.*r.w));
float an=g.z;mat3 Z=mat3(cos(an),sin(an),0.,-sin(an),cos(an),0.,0.,0.,1.);
vec3 X=R*(Z*(a*L))+P;N=R*(Z*normalize(n/L));
X=vec3(X.x*cg+X.z*sg,X.y,-X.x*sg+X.z*cg);N=vec3(N.x*cg+N.z*sg,N.y,-N.x*sg+N.z*cg);
float w1=1.-X.z/420.;gl_Position=vec4(X.x*2./v.x,-X.y*2./v.y+oy*w1,-X.z/400.*w1,w1);
vec3 ri=mix(vec3(.97,.94,.86),vec3(.90,.85,.73),r.w);K=mix(ri,c[ci],smoothstep(.62,1.,e)*(1.-min(1.,pu*.0)));D=e;}`;
const FS=`#version 300 es
precision highp float;in vec3 N;in vec3 K;in float D;out vec4 o;void main(){vec3 n=normalize(N);if(n.z<0.)n.z=-n.z;vec3 l=normalize(vec3(-.45,-.75,.75));float df=max(dot(n,l),0.),sp=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),38.);
float rim=pow(1.-n.z,2.5);vec3 c=K*(.60+(1.-D)*.16+.52*df)+vec3(1.,.97,.9)*sp*.42-K*rim*.22;o=vec4(c,1.);}`;
const sh=(k,s)=>{const x=gl.createShader(k);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))console.log(gl.getShaderInfoLog(x));return x};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));
['a','n','g','r'].forEach((k,i)=>gl.bindAttribLocation(pr,i,k));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;gl.useProgram(pr);
const U={};['p','t','mk','v','s','m','c','oy'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
/* one slender grain */
const S=10,Q=8,V=[],I=[];for(let i=0;i<=S;i++){const x=i/S*2-1,R=Math.pow(Math.max(0,1-Math.pow(Math.abs(x),2.5)),.62),x2=Math.min(.999,Math.abs(x)+.02),R2=Math.pow(Math.max(0,1-Math.pow(x2,2.5)),.62),sl=(R-R2)/.02*Math.sign(x);for(let j=0;j<Q;j++){const q=j/Q*6.28318,y=Math.cos(q),z=Math.sin(q),l=Math.hypot(1,sl);V.push(x,y*R,z*R,sl/l,y/l,z/l)}}
for(let i=0;i<S;i++)for(let j=0;j<Q;j++){const a=i*Q+j,b=i*Q+(j+1)%Q;I.push(a,b,b+Q,a,b+Q,a+Q)}
const vao=gl.createVertexArray();gl.bindVertexArray(vao);const buf=(d,t=gl.ARRAY_BUFFER)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,gl.STATIC_DRAW)};
buf(new Float32Array(V));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);buf(new Uint16Array(I),gl.ELEMENT_ARRAY_BUFFER);
const n=L.n,A=new Float32Array(n*8);let z=7;const rnd=()=>(z=(z*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){A.set([L.g[i*4]/50,L.g[i*4+1]/50,L.g[i*4+2]/1000,L.g[i*4+3],rnd(),rnd(),rnd(),rnd()],i*8)}
buf(A);[2,3].forEach((k,i)=>{gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,4,gl.FLOAT,false,32,i*16);gl.vertexAttribDivisor(k,1)});
gl.uniform2f(U.s,L.w,L.h);gl.uniform3fv(U.c,L.c.flatMap(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255)));gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
let W=0,H=0,un=1,p=0,want=0,see=false,mx=0,my=0,mk=0,mw=0,raf=0;
const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;if(!W)return;cv.width=W*d;cv.height=H*d;gl.viewport(0,0,cv.width,cv.height);if(o.text){const free=o.text.offsetTop,r0=20;o.cy=(r0+(free-r0*2)/2)/H;o.fh=Math.max(.15,(free-r0*2)*.9/H);im.style.top=o.cy*100+'%'}un=Math.max(L.w/(W*(o.fw||.8)),L.h/(H*(o.fh||.6)));gl.uniform2f(U.v,W*un,H*un);gl.uniform1f(U.oy,(.5-(o.cy||.5))*2);im.style.width=L.w/un+'px';im.style.height=L.h/un+'px'};
const draw=now=>{raf=0;if(!see)return;if(o.auto)want=Math.min(1,want+Math.min(.05,(now-(draw.l||now))/4200));draw.l=now;p+=(want-p)*(o.auto?1:.14);if(Math.abs(want-p)<.0004)p=want;mk+=(mw-mk)*.12;
gl.uniform1f(U.p,p);gl.uniform1f(U.t,now/1000);gl.uniform1f(U.mk,mk);gl.uniform2f(U.m,mx,my);const op=Math.max(0,Math.min(1,(p-.93)/.06))*Math.max(0,1-mk*5);im.style.opacity=op;cv.style.opacity=1-Math.max(0,Math.min(1,(op-.55)/.4));
gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);if(op<1)gl.drawElementsInstanced(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0,n);
if(!(p===1&&mk<.004&&mw===0&&op===1))go();else mk=0};
const go=()=>{if(!raf&&see)raf=requestAnimationFrame(draw)};
const at=e=>{const r=cv.getBoundingClientRect();mx=(e.clientX-r.left-W/2)*un;my=(e.clientY-r.top-H*(o.cy||.5))*un;mw=p>.97?1:0;go()};
box.addEventListener('pointermove',at,{passive:true});box.addEventListener('pointerdown',at,{passive:true});['pointerleave','pointercancel'].forEach(k=>box.addEventListener(k,()=>{mw=0;go()}));box.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse'){mw=0;go()}});
const ro=new ResizeObserver(()=>{size();go()});ro.observe(cv);if(o.text)ro.observe(o.text);new IntersectionObserver(e=>{see=e[0].isIntersecting;go()}).observe(cv);box.classList.add('live');
return{set(v){want=Math.max(0,Math.min(1,v));go()},replay(){want=p=0;draw.l=0;go()}}};
