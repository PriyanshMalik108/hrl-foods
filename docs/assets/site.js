/* HRL Foods website: plain script, no libraries. Product data comes from assets/data.js (window.HRL). */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const {packs,pages,steps,frames}=window.HRL, calm=matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('calm');
const by=Object.fromEntries(packs.map(p=>[p.slug,p]));
const store={get(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const toast=t=>{let e=$('.toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),2600)};

/* navigation */
const mbs=$$('[data-m]');
const setMega=id=>{mbs.forEach(b=>b.setAttribute('aria-expanded',b.dataset.m===id));$$('.mega').forEach(m=>m.classList.toggle('open',m.id===id))};
mbs.forEach(b=>b.onclick=()=>setMega(b.getAttribute('aria-expanded')==='true'?'':b.dataset.m));
addEventListener('keydown',e=>{if(e.key==='Escape')setMega('');if((e.ctrlKey||e.metaKey)&&e.key==='k'){e.preventDefault();openFind()}});
document.addEventListener('click',e=>{if(!e.target.closest('header'))setMega('')});
const menu=$('#menu'),find=$('#find'),fi=$('#findq'),fl=$('#find ul');
$('.burger').onclick=()=>menu.showModal();
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()}));
const idx=[...packs.map(p=>({t:'Haryana King '+p.name,h:`rice-${p.slug}.html`,k:p.best+' '+p.text,c:p.color,g:'Pack'})),...pages.map(p=>({t:p[1],h:p[0],k:p[2],g:'Page'}))];
const drawFind=()=>{const q=fi.value.toLowerCase().trim().split(/\s+/);fl.replaceChildren(...idx.filter(i=>q.every(w=>(i.t+' '+i.k).toLowerCase().includes(w))).slice(0,14).map(i=>{const li=document.createElement('li'),a=document.createElement('a');a.href=i.h;const d=document.createElement('i');d.className='dot';d.style.setProperty('--c',i.c||'#d79a2c');const s=document.createElement('small');s.textContent=i.g;a.append(d,i.t,s);li.append(a);return li}));if(!fl.children.length){const li=document.createElement('li');li.textContent='Nothing found. Try a dish, such as biryani or khichdi.';fl.append(li)}};
const openFind=()=>{drawFind();find.showModal();fi.focus()};
$$('[data-find]').forEach(b=>b.onclick=openFind);fi.oninput=drawFind;

/* enquiry list, kept in this browser */
let bag=store.get('hrl-list',[]).filter(s=>by[s]);
const drawBag=()=>{$$('.bag b').forEach(b=>b.textContent=bag.length||'');$$('[data-add]').forEach(b=>{const on=bag.includes(b.dataset.add);b.setAttribute('aria-pressed',on);b.textContent=on?'In your enquiry':'Add to enquiry'})};
document.addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(!b)return;const s=b.dataset.add,i=bag.indexOf(s);i<0?bag.push(s):bag.splice(i,1);store.set('hrl-list',bag);drawBag();toast(i<0?`${by[s].name} added to your enquiry`:`${by[s].name} removed`)});

/* sound: a soft rustle made in the browser, off until asked for */
let ac=null,snd=false;const rustle=(d=.18)=>{if(!snd)return;ac??=new AudioContext();const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()<.10?(Math.random()*2-1):0)*(1-i/n)**2;const q=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();f.type='highpass';f.frequency.value=2600;g.gain.value=.5;q.buffer=b;q.connect(f).connect(g).connect(ac.destination);q.start()};
const sb=$('.snd');sb.onclick=()=>{snd=!snd;sb.setAttribute('aria-pressed',snd);toast(snd?'Rice sounds on':'Rice sounds off');rustle(.4)};

/* every button throws a few grains */
const burst=(x,y,n=12)=>{if(calm)return;for(let i=0;i<n;i++){const e=document.createElement('i');e.className='gr'+(i%4?'':' g');document.body.append(e);const a=Math.random()*6.283,r=50+Math.random()*90,r0=Math.random()*360;e.animate([{transform:`translate(${x-9}px,${y}px) rotate(${r0}deg) scale(.4)`,opacity:1},{transform:`translate(${x-9+Math.cos(a)*r}px,${y+Math.sin(a)*r*.7-34}px) rotate(${r0+260}deg)`,opacity:1,offset:.45,easing:'ease-in'},{transform:`translate(${x-9+Math.cos(a)*r*1.35}px,${y+Math.sin(a)*r*.7+120}px) rotate(${r0+560}deg)`,opacity:0}],{duration:760+Math.random()*320,easing:'cubic-bezier(.1,.7,.4,1)'}).onfinish=()=>e.remove()}};
document.addEventListener('click',e=>{const b=e.target.closest('button,.btn,.card,.tile,summary,.hp');if(!b||b.closest('.game'))return;const r=b.getBoundingClientRect();burst(e.clientX||r.left+r.width/2,e.clientY||r.top+r.height/2,b.matches('.btn')?14:7);rustle()});
const fine=matchMedia('(hover:hover) and (pointer:fine)').matches&&!calm;
if(fine){$$('.btn').forEach(b=>{b.onpointermove=e=>{const r=b.getBoundingClientRect();b.style.setProperty('--mx',(e.clientX-r.left-r.width/2)*.16+'px');b.style.setProperty('--my',(e.clientY-r.top-r.height/2)*.22+'px')};b.onpointerleave=()=>{b.style.removeProperty('--mx');b.style.removeProperty('--my')}});
 const c=document.createElement('div');c.className='cur';c.setAttribute('aria-hidden','true');document.body.append(c);let x=0,y=0,cx=0,cy=0,r=0,on=false;const mv=()=>{r=0;cx+=(x-cx)*.22;cy+=(y-cy)*.22;c.style.transform=`translate(${cx}px,${cy}px)`;if(on&&Math.abs(x-cx)+Math.abs(y-cy)>.3)r=requestAnimationFrame(mv)};
 addEventListener('pointermove',e=>{x=e.clientX;y=e.clientY;const t=e.target.closest?.('[data-cursor],.range .card,.picks .card'),was=on;on=!!t&&!e.target.closest('.gui:not(.off)');if(on){c.textContent=t.dataset.cursor||'View';if(!was){cx=x;cy=y}if(!r)r=requestAnimationFrame(mv)}c.classList.toggle('on',on)},{passive:true});
 const tr=$('.trio');if(tr)$('.hero').addEventListener('pointermove',e=>{tr.style.setProperty('--px',(e.clientX/innerWidth-.5).toFixed(3));tr.style.setProperty('--py',(e.clientY/innerHeight-.5).toFixed(3))},{passive:true})}
/* opening curtain, once a visit */
try{if(!calm&&$('.hero')&&!sessionStorage.getItem('hrl-in')){sessionStorage.setItem('hrl-in','1');const d=document.createElement('div');d.className='curt';document.body.append(d);fetch('img/hrl_logo.svg').then(r=>r.text()).then(t=>d.innerHTML=t);setTimeout(()=>d.remove(),2700)}}catch{}

/* the grain: a rendered image sequence drawn on a canvas */
const sets={}; // each film is one JSON file: a list of WebP pictures in base64
const getSet=(src,n)=>sets[src]??={src,n,imgs:Array(n),users:[],on:false};
const loadSet=async S=>{if(S.on)return;S.on=true;try{const list=await (await fetch(S.src)).json(),order=[];for(const st of[12,4,2,1])for(let i=0;i<S.n;i+=st)if(!order.includes(i))order.push(i);
 let n=0;const next=async()=>{while(n<order.length){const i=order[n++],b=Uint8Array.from(atob(list[i]),c=>c.charCodeAt(0));try{S.imgs[i]=await createImageBitmap(new Blob([b],{type:'image/webp'}));S.users.forEach(s=>s.dirty())}catch{}}};for(let k=0;k<4;k++)next()}catch{S.on=false}};
const nearest=(S,i)=>{for(let d=0;d<S.n;d++){if(S.imgs[i-d])return S.imgs[i-d];if(S.imgs[i+d])return S.imgs[i+d]}};
const FN=frames;
class Seq{constructor(c,o={}){this.c=c;this.x=c.getContext('2d');this.o=o;this.f=o.start||0;this.to=this.f;this.vis=false;this.S=getSet(o.src||'img/grain-frames.json',o.n||FN);this.S.users.push(this);
 new ResizeObserver(()=>{const r=Math.min(devicePixelRatio||1,1.6);c.width=c.clientWidth*r;c.height=c.clientHeight*r;this.dirty()}).observe(c);
 new IntersectionObserver(e=>{this.vis=e[0].isIntersecting;if(this.vis){loadSet(this.S);this.kick()}},{rootMargin:'400px'}).observe(c)}
 dirty(){this.d=true;this.kick()}
 set(f){this.to=Math.max(0,Math.min(this.S.n-1,f));this.kick()}
 kick(){if(!this.r&&this.vis)this.r=requestAnimationFrame(()=>this.tick())}
 tick(){this.r=0;const g=this.to-this.f;this.f=calm||Math.abs(g)<.3?this.to:this.f+g*.22;const i=Math.round(this.f);if(i!==this.last||this.d){this.last=i;this.d=false;this.draw(i)}if(this.f!==this.to)this.kick()}
 draw(i){const im=nearest(this.S,i),{c,x}=this;x.clearRect(0,0,c.width,c.height);if(!im)return;const p=c.width<c.height*1.05,k=(this.o.fit||1)*(p?Math.max(c.width/im.width*1.22,c.height/im.height*.55):Math.max(c.width/im.width*.86,c.height/im.height)),w=im.width*k,h=im.height*k,cx=c.width*(p?.5:(this.o.cx||.5)),cy=c.height*(p?(this.o.py||.5):(this.o.cy||.5));x.imageSmoothingQuality='high';x.drawImage(im,cx-w/2,cy-h/2,w,h)}}
const jour=$('.jour');
if(jour){const s=new Seq($('canvas',jour),{cx:.62,cy:.47,py:.4}),caps=$$('.caps li',jour),rs=$$('.ruler a',jour),stops=[0,.15,.33,.42,.62,.8];let q=0;
 const on=()=>{q=0;const r=jour.getBoundingClientRect(),h=r.height-innerHeight,p=Math.max(0,Math.min(1,-r.top/h));s.set(p*(FN-1)*1.04);let k=0;stops.forEach((v,i)=>{if(p>=v-.01)k=i});caps.forEach((c,i)=>c.classList.toggle('on',i===k));rs.forEach((c,i)=>c.classList.toggle('on',i===k))};
 addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(on)},{passive:true});on();
 rs.forEach((a,i)=>a.onclick=e=>{e.preventDefault();const h=jour.offsetHeight-innerHeight;scrollTo({top:jour.offsetTop+h*(stops[i]+.03),behavior:calm?'auto':'smooth'})})}
const mill=$('.mill');
if(mill){const s=new Seq($('canvas',mill),{fit:.98}),bs=$$('button',mill),out=$('output',mill);const pick=i=>{bs.forEach((b,k)=>b.classList.toggle('on',k===i));s.set(steps[i]);out.textContent=$('h3',bs[i]).textContent;mill.classList.toggle('done',i===bs.length-1)};pick(0);bs.forEach((b,i)=>b.onclick=()=>{pick(i);if(innerWidth>760)b.scrollIntoView({block:'center',behavior:calm?'auto':'smooth'})});
 let q=0;addEventListener('scroll',()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;const m=innerHeight*.52;let b=0,d=1e9;bs.forEach((e,i)=>{const r=e.getBoundingClientRect(),x=Math.abs((r.top+r.bottom)/2-m);if(x<d){d=x;b=i}});pick(b)})},{passive:true})}

/* logo built from rice grains */
const mks=$$('.mark');
if(mks.length&&!calm){const add=s=>new Promise((y,x)=>{const k=document.createElement('script');k.src=s;k.onload=y;k.onerror=x;document.head.append(k)});const near=new IntersectionObserver(e=>{if(!e.some(x=>x.isIntersecting))return;near.disconnect();Promise.all([add('assets/logo-grains.js'),add('assets/logo3d.js?2')]).then(()=>mks.forEach(m=>{const au=m.classList.contains('auto'),b=au?m:$('.pin',m),q=HRLMark(b,au?{auto:1,fw:.72,fh:.72}:{fw:.84,text:$('.say',m)});if(!q)return;m.classList.add('live');if(au){m.onclick=()=>q.replay();return}let k=0;const on=()=>{k=0;const r=m.getBoundingClientRect(),p=Math.max(0,Math.min(1,(innerHeight*.35-r.top)/(r.height-innerHeight*1.05)));q.set(p*1.12);m.classList.toggle('on',p>.8)};addEventListener('scroll',()=>{if(!k)k=requestAnimationFrame(on)},{passive:true});on()})).catch(()=>{})},{rootMargin:'900px'});mks.forEach(m=>near.observe(m))}
if(!calm)addEventListener('pointermove',e=>{const f=$('.hero .foil,.irhero .foil');if(f)f.style.setProperty('--fx',Math.round(e.clientX/innerWidth*100)+'%')},{passive:true});

/* globe made of rice: 72 rendered views, dragged like a real one */
const gb=$('.gbox');
if(gb){const G=getSet('img/globe-frames.json',72),c=$('canvas',gb),x=c.getContext('2d');let a=0,t=0,vis=false,r=0,idle=true,last=-1,sx=null,sa=0;const u={dirty(){last=-1;k()}};G.users.push(u);
 const k=()=>{if(!r&&vis)r=requestAnimationFrame(tick)},tick=()=>{r=0;if(idle&&!calm)t+=.045;a+=(t-a)*.09;const i=((Math.round(a)%72)+72)%72;if(i!==last){last=i;const im=nearest(G,i);x.clearRect(0,0,c.width,c.height);if(im)x.drawImage(im,0,0,c.width,c.height)}if(idle&&!calm||Math.abs(t-a)>.02)k()};
 new ResizeObserver(()=>{const d=Math.min(devicePixelRatio||1,1.6);c.width=c.clientWidth*d;c.height=c.clientHeight*d;last=-1;k()}).observe(c);new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis){loadSet(G);k()}},{rootMargin:'300px'}).observe(gb);
 gb.onpointerdown=e=>{sx=e.clientX;sa=t;idle=false;gb.setPointerCapture(e.pointerId)};gb.onpointermove=e=>{if(sx!==null){t=sa+(e.clientX-sx)*.09;k()}};gb.onpointerup=gb.onpointercancel=()=>{sx=null;setTimeout(()=>{if(sx===null){idle=true;k()}},2500)};
 const bs=$$('.gl .chips button'),h=$('.hello');bs.forEach(b=>b.onclick=()=>{idle=false;bs.forEach(q=>q.setAttribute('aria-pressed',q===b));let f=+b.dataset.f;f+=72*Math.round((t-f)/72);t=f;k();$('b',h).textContent=b.dataset.h;$('span',h).textContent=b.dataset.t;h.classList.remove('pop');void h.offsetWidth;h.classList.add('pop')})}

/* services glide sideways as you scroll */
const hs=$('.hs');
if(hs){const tr=$('.track',hs);let q=0;const on=()=>{q=0;if(innerWidth<=760)return;const r=hs.getBoundingClientRect(),h=r.height-innerHeight,p=Math.max(0,Math.min(1,-r.top/h));tr.style.transform=`translate3d(${-p*(tr.scrollWidth-innerWidth)}px,0,0)`};addEventListener('scroll',()=>{if(!q)q=requestAnimationFrame(on)},{passive:true});addEventListener('resize',on);on()}

/* grain pictures for the canvas toys */
const pic=s=>{const i=new Image();i.src=`img/grain/${s}.webp`;return i};
/* your name, in rice */
const nm=$('.nm');
if(nm){const c=$('.nmc canvas',nm),x=c.getContext('2d'),inp=$('#nm-i'),W=pic('raw'),Gd=pic('golden');let P=[],D=1,w=0,h=0,mx=-1e4,my=0,vis=false,r=0,txt='Basmati';try{txt=localStorage.getItem('hrl-name')||txt}catch{}if(txt!=='Basmati')inp.value=txt;
 const form=()=>{if(!w)return;const o=document.createElement('canvas');o.width=w;o.height=h;const q=o.getContext('2d',{willReadFrequently:true});let fs=h*.66;const F=()=>{q.font=`700 ${fs}px Mukta,"Noto Sans",sans-serif`;q.letterSpacing=fs*.035+'px'};F();while(q.measureText(txt).width>w*.88&&fs>20){fs*=.94;F()}q.textAlign='center';q.textBaseline='middle';q.fillText(txt,w/2,h*.52);
 const d=q.getImageData(0,0,w,h).data,L=[],g=Math.max(3.6,Math.min(8,fs/36));for(let yy=0;yy<h;yy+=g)for(let xx=(yy/g|0)%2*g/2;xx<w;xx+=g)if(d[((yy|0)*w+(xx|0))*4+3]>120)L.push([xx+(Math.random()-.5)*g*.7,yy+(Math.random()-.5)*g*.7]);
 for(let i=L.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[L[i],L[j]]=[L[j],L[i]]}const M=Math.min(L.length,innerWidth<760?1100:2300);while(P.length<M)P.push({x:Math.random()*w,y:-Math.random()*h,vx:0,vy:0,a:Math.random()*6.28,va:0,ta:0});P.length=M;const len=g*2.7*Math.sqrt(L.length/M);P.forEach((p,i)=>{p.tx=L[i][0];p.ty=L[i][1];p.ta=(Math.random()-.5)*2.4+(Math.random()<.5?0:3.14);p.l=len*(.85+Math.random()*.3);p.g=i%17===0});wake()};
 const wake=()=>{if(!r&&vis)r=requestAnimationFrame(tick)};
 const tick=()=>{r=0;let e=0;x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,w,h);for(const p of P){const dx=p.x-mx,dy=p.y-my,d2=dx*dx+dy*dy;if(d2<5200){const f=(1-d2/5200)*3.4,d=Math.sqrt(d2)||1;p.vx+=dx/d*f;p.vy+=dy/d*f;p.va+=(Math.random()-.5)*.24}p.vx=(p.vx+(p.tx-p.x)*.032)*.84;p.vy=(p.vy+(p.ty-p.y)*.032)*.84;p.va=(p.va+(p.ta-p.a)*.03)*.86;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;e+=Math.abs(p.vx)+Math.abs(p.vy)+Math.abs(p.va)*6;const im=p.g?Gd:W;if(im.width){const co=Math.cos(p.a)*D,si=Math.sin(p.a)*D;x.setTransform(co,si,-si,co,p.x*D,p.y*D);x.drawImage(im,-p.l/2,-p.l*.13,p.l,p.l*.26)}}if(e/P.length>.05)wake()};
 new ResizeObserver(()=>{w=c.clientWidth;h=c.clientHeight;D=Math.min(devicePixelRatio||1,2);c.width=w*D;c.height=h*D;(document.fonts?.ready||Promise.resolve()).then(form)}).observe(c);new IntersectionObserver(e=>{vis=e[0].isIntersecting;wake()}).observe(c);W.onload=Gd.onload=wake;
 c.onpointermove=e=>{const b=c.getBoundingClientRect();mx=e.clientX-b.left;my=e.clientY-b.top;wake()};c.onpointerleave=()=>{mx=-1e4;wake()};
 let tm=0;inp.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{txt=inp.value.trim()||'Basmati';try{localStorage.setItem('hrl-name',txt)}catch{}form();rustle(.3)},180)};
 $('[data-nm=toss]',nm).onclick=()=>{P.forEach(p=>{p.vx=(Math.random()-.5)*90;p.vy=(Math.random()-.7)*80;p.va=(Math.random()-.5)*3});wake();rustle(.6)};
 const sv=$('[data-nm=save]',nm);if(self===top){sv.hidden=false;sv.onclick=()=>{const o=document.createElement('canvas');o.width=c.width;o.height=c.height;const q=o.getContext('2d');q.fillStyle='#0a1650';q.fillRect(0,0,o.width,o.height);q.drawImage(c,0,0);const a=document.createElement('a');a.download='my-name-in-rice.png';a.href=o.toDataURL('image/png');a.click()}}}

/* beat the sorter */
const gm=$('.game');
if(gm){const c=$('canvas',gm),x=c.getContext('2d'),W=[pic('raw'),pic('steam')],B=pic('brown'),ui=$('.gui',gm),g=i=>$('#'+i);let w=0,h=0,D=1,L=[],run=false,t0=0,sp=0,s=0,m=0,best=store.get('hrl-best',0),r=0,lt=0,pops=[];g('g-b').textContent=best;
 new ResizeObserver(()=>{w=c.clientWidth;h=c.clientHeight;D=Math.min(devicePixelRatio||1,2);c.width=w*D;c.height=h*D;if(!run)idle()}).observe(c);
 const add=(px)=>{const bad=Math.random()<.17;L.push({x:px??-60,y:34+Math.random()*(h-68),a:Math.random()*6.28,va:(Math.random()-.5)*.02,l:58+Math.random()*16,bad,v:.86+Math.random()*.3,im:bad?B:W[Math.random()*2|0]})};
 const draw=()=>{x.setTransform(D,0,0,D,0,0);x.clearRect(0,0,w,h);for(const p of L){const co=Math.cos(p.a)*D,si=Math.sin(p.a)*D;x.setTransform(co,si,-si,co,p.x*D,p.y*D);if(p.im.width){if(p.bad)x.filter='none';x.drawImage(p.im,-p.l/2,-p.l*.1,p.l,p.l*.2)}}x.setTransform(D,0,0,D,0,0);pops=pops.filter(q=>(q.t+=.05)<1);for(const q of pops){x.globalAlpha=1-q.t;x.strokeStyle=q.ok?'#f2c866':'#ff8a8a';x.lineWidth=4;x.beginPath();x.arc(q.x,q.y,16+q.t*46,0,6.3);x.stroke();x.globalAlpha=1}};
 const idle=()=>{L=[];for(let i=0;i<34;i++)add(Math.random()*w);let k=0;const go=()=>{draw();if(k++<30&&!run)requestAnimationFrame(go)};go()};
 const tick=n=>{const dt=Math.min(40,n-lt)/16.7;lt=n;const el=(n-t0)/1000,left=Math.max(0,30-el);g('g-t').textContent=Math.ceil(left);sp+=dt*(.13+el*.006)*Math.max(.7,w/900);while(sp>1){sp--;add()}const v=(2.6+el*.09)*Math.max(.6,w/1000);for(const p of L){p.x+=v*p.v*dt;p.a+=p.va*dt}L=L.filter(p=>{if(p.x<w+60)return true;if(p.bad){m++;g('g-m').textContent=m}return false});draw();if(left>0)r=requestAnimationFrame(tick);else over()};
 const over=()=>{run=false;const pts=Math.max(0,s-m);const nb=pts>best;if(nb){best=pts;store.set('hrl-best',best);g('g-b').textContent=best}g('g-msg').textContent=`You scored ${pts}. `+(nb?'A new best.':pts>12?'The mill could use you.':'The machine wins this round.');g('g-go').textContent='Play again';ui.classList.remove('off')};
 g('g-go').onclick=()=>{L=[];s=m=0;g('g-s').textContent=g('g-m').textContent=0;sp=0;for(let i=0;i<8;i++)add(Math.random()*w*.4);run=true;ui.classList.add('off');t0=lt=performance.now();r=requestAnimationFrame(tick)};
 c.onpointerdown=e=>{if(!run)return;const b=c.getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top;let k=-1,d=44;L.forEach((p,i)=>{const q=Math.hypot(p.x-px,p.y-py)-(p.bad?8:0);if(q<d){d=q;k=i}});if(k<0)return;const p=L.splice(k,1)[0];pops.push({x:p.x,y:p.y,t:0,ok:p.bad});if(p.bad){s++;g('g-s').textContent=s;burst(e.clientX,e.clientY,6);rustle(.1)}else{m++;g('g-m').textContent=m}}}

/* design a bag */
const bv=$('#bagsvg');
if(bv){const g=i=>$('#'+i),E={hrl:'logo',paddy:'M0 56C-4 10 6 -20 26 -48M4 26C-16 22 -26 8 -26 -8 -8 -4 2 8 5 22M8 2C-10 -6 -16 -20 -12 -36 4 -28 12 -14 11 -2M8 14C28 12 40 0 42 -18 24 -14 12 -4 9 10M18 -26C36 -26 48 -36 52 -50 36 -52 24 -44 20 -32',sun:'M-30 26A32 32 0 1 1 30 26M-62 40H62M0 -26V-52M-34 -14-52 -32M34 -14 52 -32M-40 14H-66M40 14H66',pot:'M-46 -6H46V22C46 40 30 50 0 50S-46 40-46 22ZM-46 6H-62M46 6H62M-16 -20C-24 -32 -8 -38 -16 -52M16 -20C8 -32 24 -38 16 -52'};
 const pat=Array.from({length:14},(_,i)=>`<path d="M${i*24+2} 415l10-9 10 9-10 9z"/>`).join('');g('b-pat').innerHTML=pat;let st=store.get('hrl-bag',{c:'#0a1f7a',d:0,e:'hrl'});
 const d=()=>{g('b-c').setAttribute('fill',st.c);if(!E[st.e])st.e='hrl';g('b-em').innerHTML=st.e==='hrl'?'<rect x="-64" y="-62" width="128" height="116" rx="16" fill="#fff" stroke="none"/><image href="img/hrl_logo.svg" x="-52" y="-52" width="104" height="96"/>':`<path d="${E[st.e]}"/>`;const n=g('bg-n').value.trim()||'Your brand';const t=g('b-n');t.textContent=n;t.setAttribute('font-size',Math.min(38,480/Math.max(8,n.length)));g('b-v').textContent=g('bg-v').value;g('b-w').textContent='Net weight '+g('bg-w').value;$$('.sw button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===st.c));$$('#bg-e button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.e===st.e));store.set('hrl-bag',st)};
 $$('.sw button').forEach(b=>b.onclick=()=>{st.c=b.dataset.c;d()});$$('#bg-e button').forEach(b=>b.onclick=()=>{st.e=b.dataset.e;d()});['bg-n','bg-v','bg-w'].forEach(i=>g(i).oninput=d);d();
 $('.bagbox').onpointermove=e=>{const r=bv.parentElement.getBoundingClientRect();bv.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*46+'deg');bv.style.setProperty('--rx',-((e.clientY-r.top)/r.height-.5)*16+'deg')};
 g('bg-send').onclick=()=>store.set('hrl-plan-text',`Bag idea: "${g('b-n').textContent}", ${g('bg-v').value}, ${g('bg-w').value}, colour ${st.c}, ${st.e} emblem`)}

/* investor pages: document search, year tabs, section menu */
$$('[data-dfind]').forEach(i=>i.oninput=()=>{const q=i.value.toLowerCase().trim(),root=i.closest('.irb>section')||i.closest('.irb,.w'),L=$$('[data-d]',root);let n=0;L.forEach(l=>{l.hidden=!l.dataset.d.includes(q);if(!l.hidden)n++});$('[data-dnone]',root).hidden=!!n;$$('.sub',root).forEach(h=>h.hidden=!$('li:not([hidden])',h.nextElementSibling));if(!i.closest('.irb>section'))$$('.irb>section',root).forEach(s=>s.hidden=!!q&&!$('li:not([hidden])',s))});
$$('.ytabs button').forEach(b=>b.onclick=()=>{$$('.ytabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('[data-yp]').forEach(p=>p.hidden=p.dataset.yp!==b.dataset.y)});
const sd=$$('.side a');if(sd.length){const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting)sd.forEach(a=>a.classList.toggle('on',a.hash==='#'+x.target.id))}),{rootMargin:'-20% 0px -65%'});$$('.irb>section[id]').forEach(s=>io.observe(s))}

/* the court of packs */
const court=$('.court[data-court]');
if(court){let cur=0,ang=0;const box=$('.ringbox',court),ring=$('.ring',court),rail=$$('.rail button',court),set=(k,v)=>$(`[data-f=${k}]`,court).textContent=v,N=packs.length,ST=360/N;
 let tgt=0,raf=0;const spin=()=>{raf=0;const g=tgt-ang;ang=calm||Math.abs(g)<.02?tgt:ang+g*.12;ring.style.setProperty('--a',ang+'deg');if(ang!==tgt)raf=requestAnimationFrame(spin)},go=t=>{tgt=t;if(!raf)raf=requestAnimationFrame(spin)};
 const show=(i,mv=true,keep)=>{cur=((i%N)+N)%N;const p=packs[cur];if(!keep){let t=-cur*ST;t+=360*Math.round((tgt-t)/360);go(t)}court.style.setProperty('--c',p.color);court.classList.toggle('dark',!!p.dark);
 set('name',p.name);set('text',p.text);set('best',p.best);set('grain',p.grain||'Specification on request');set('shown',p.shown);$('[data-f=link]',court).href=`rice-${p.slug}.html`;$('[data-add]',court).dataset.add=p.slug;drawBag();
 rail.forEach((b,k)=>b.setAttribute('aria-pressed',k===cur));if(mv){const r=rail[cur],bx=r.parentElement;bx.scrollTo({left:r.offsetLeft-bx.offsetLeft-bx.clientWidth/2+41,behavior:calm?'auto':'smooth'});rustle(.12)}};
 let sx=null,sa=0,lx=0,v=0;box.onpointerdown=e=>{sx=e.clientX;sa=tgt;lx=sx;v=0;box.setPointerCapture(e.pointerId)};box.onpointermove=e=>{if(sx===null)return;v=e.clientX-lx;lx=e.clientX;go(sa+(e.clientX-sx)*.11);const k=((Math.round(-tgt/ST)%N)+N)%N;if(k!==cur)show(k,true,true)};
 const end=()=>{if(sx===null)return;sx=null;const t=tgt+v*1.2;show(Math.round(-t/ST))};box.onpointerup=box.onpointercancel=end;
 rail.forEach((b,i)=>b.onclick=()=>show(i));$('[data-prev]',court).onclick=()=>show(cur-1);$('[data-next]',court).onclick=()=>show(cur+1);
 court.addEventListener('keydown',e=>{if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)});show(0,false)}

/* find your rice */
const card=(p,why)=>{const a=document.createElement('a');a.className='card'+(p.dark?' dark':'');a.href=`rice-${p.slug}.html`;a.style.setProperty('--c',p.color);const i=new Image();i.src=`img/packs/${p.slug}.webp`;i.alt='';const h=document.createElement('h3');h.textContent=p.name;const t=document.createElement('p');t.textContent=why||p.best;a.append(i,h,t);return a};
const ff=$('#finder');
if(ff){const M={biryani:['shahi-biryani','royal','biryani','premium'],pulao:['pulao-bemisal','pulao','special','classic'],fried:['special','select','pulao','mogra-special'],daily:['rozana','rozana-gold','rozana-delight','mini-mogra'],khichdi:['rozana','mini-mogra','rozana-gold','mini-mogra-ii'],sweet:['gobindo-bhog'],bulk:['dubar','mini-dubar','tibar','mini-mogra-ii']};
 const bs=$$('.chips button',ff),out=$('.picks',ff);const go=k=>{bs.forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));out.replaceChildren(...M[k].map(s=>card(by[s])))};bs.forEach(b=>b.onclick=()=>go(b.dataset.k));go('biryani')}
const rf=$('#rangef');
if(rf){const cs=$$('.range .card'),bs=$$('button',rf),n=$('#rangen');bs.forEach(b=>b.onclick=()=>{bs.forEach(x=>x.setAttribute('aria-pressed',x===b));let c=0;cs.forEach(k=>{k.hidden=b.dataset.g!=='all'&&k.dataset.g!==b.dataset.g;if(!k.hidden)c++});n.textContent=c+' packs'})}

/* grain lab */
const lab=$('.lab');
if(lab){let cooked=false,type='raw';const d=()=>$$('.lab li').forEach(l=>{const r=+l.dataset.raw,c=+l.dataset.cooked||r*2,v=cooked?c:r;$('.bar',l).firstElementChild.style.setProperty('--l',v/24*100+'%');$('.mm',l).textContent=cooked?l.dataset.ct:l.dataset.rt;const im=$('img',l);im.src=`img/grain/${l.dataset.fix||type}.webp`});
 $$('[data-cook]').forEach(b=>b.onclick=()=>{cooked=b.dataset.cook==='1';$$('[data-cook]').forEach(x=>x.setAttribute('aria-pressed',x===b));d()});$$('[data-type]').forEach(b=>b.onclick=()=>{type=b.dataset.type;$$('[data-type]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#typet').textContent=b.dataset.t;d()});d()}

/* cooking guide */
const ck=$('#cook');
if(ck){let left=0,iv=0,mins=0;const g=i=>$('#'+i),fmt=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
 const d=()=>{const n=+g('ck-n').value,a=+g('ck-a').value,sella=g('ck-t').value==='sella',drain=g('ck-m').value==='drain';const w=n*a,cups=Math.round(w/185*4)/4;mins=sella?(drain?12:18):(drain?8:12);
 g('ck-no').textContent=n+(n===1?' person':' people');g('o-r').textContent=w>=1000?(w/1000).toFixed(2).replace(/0$/,'')+' kg':w+' g';g('o-c').textContent=`about ${cups} cup${cups===1?'':'s'}, dry`;g('o-w').textContent=drain?(w*6/1000).toFixed(1)+' l':(w*(sella?2.1:1.75)/1000).toFixed(2)+' l';g('o-wn').textContent=drain?'plenty of salted water, then drain':'all of it is absorbed';g('o-s').textContent=sella?'60 min':'20–30 min';g('o-t').textContent=mins+' min';if(!iv)g('ck-clock').textContent=fmt(mins*60)};
 $$('input,select',ck).forEach(e=>e.oninput=d);d();
 g('ck-go').onclick=()=>{const b=g('ck-go');if(iv){clearInterval(iv);iv=0;b.textContent='Start timer';d();return}left=mins*60;const end=Date.now()+left*1000;b.textContent='Stop timer';iv=setInterval(()=>{left=Math.max(0,Math.round((end-Date.now())/1000));g('ck-clock').textContent=fmt(left);if(!left){clearInterval(iv);iv=0;b.textContent='Start timer';toast('Heat off. Rest the rice for 10 minutes.')}},250)}}
const rs=$('#serves');
if(rs){const base=+rs.dataset.base,d=()=>{const k=+rs.value/base;$('#servesn').textContent=rs.value;$$('[data-q]').forEach(e=>{let v=+e.dataset.q*k;v=v>=50?Math.round(v/5)*5:Math.round(v*4)/4;e.textContent=String(v).replace('.25','¼').replace('.5','½').replace('.75','¾').replace(/^0(?=[¼½¾])/,'')})};rs.oninput=d;d()}

/* container planner */
const cp=$('#plan');
if(cp){const CAP=25000;let rows=store.get('hrl-plan',[['premium',5,8],['rozana',10,10],['dubar',30,7]]).filter(r=>by[r[0]]);const tb=$('#planrows'),sizes=[1,5,10,20,25,30,50];let planText='';$('#psend').onclick=()=>store.set('hrl-plan-text',planText);
 const opt=(v,t,s)=>{const o=document.createElement('option');o.value=v;o.textContent=t;o.selected=s;return o};
 const sum=()=>{let kg=0;const L=rows.map(([s,z,t])=>{const bags=Math.round(t*1000/z);kg+=bags*z;return `${by[s].name}, ${z} kg bags: ${bags.toLocaleString('en-IN')} bags (${t} t)`});const pc=kg/CAP*100;$('.box i').style.width=Math.min(100,pc)+'%';$('#pt').textContent=(kg/1000).toFixed(1)+' t';const st=pc>104?`Over one 20-foot container by about ${((kg-CAP)/1000).toFixed(1)} t. Plan a second container or trim a line.`:pc>=96?'A full 20-foot container.':`About ${((CAP-kg)/1000).toFixed(1)} t of space left in a 20-foot container.`;$('#ps').textContent=st;store.set('hrl-plan',rows);planText=(L.length?'Container plan ('+(kg/1000).toFixed(1)+' t):\n'+L.join('\n'):'');rows.forEach((r,i)=>{const o=$(`[data-b="${i}"]`);if(o)o.textContent=Math.round(r[2]*1000/r[1]).toLocaleString('en-IN')})};
 const draw=()=>{tb.replaceChildren(...rows.map((r,i)=>{const tr=document.createElement('tr'),td=(...n)=>{const c=document.createElement('td');c.append(...n);tr.append(c);return c};const a=document.createElement('select');a.id='pl-r'+i;a.ariaLabel='Rice';packs.forEach(p=>a.append(opt(p.slug,p.name,p.slug===r[0])));a.onchange=()=>{r[0]=a.value;sum()};const b=document.createElement('select');b.id='pl-s'+i;b.ariaLabel='Bag size';sizes.forEach(z=>b.append(opt(z,z+' kg',z===r[1])));b.onchange=()=>{r[1]=+b.value;sum()};const t=document.createElement('input');t.type='number';t.id='pl-t'+i;t.min=0;t.max=50;t.step=.5;t.value=r[2];t.ariaLabel='Tonnes';t.oninput=()=>{r[2]=Math.max(0,+t.value||0);sum()};const n=document.createElement('b');n.dataset.b=i;const x=document.createElement('button');x.type='button';x.className='ic';x.textContent='×';x.ariaLabel='Remove line';x.onclick=()=>{rows.splice(i,1);draw()};[a,b,t].forEach(e=>e.className='pf');td(a);td(b);td(t);td(n);td(x);return tr}));sum()};
 $('#padd').onclick=()=>{if(rows.length<8){rows.push(['royal',5,2]);draw()}else toast('Eight lines is the most for one plan')};draw()}

/* enquiry form: writes the message, never sends by itself */
const ef=$('#enq');
if(ef){const g=i=>$('#'+i),K=['e-type','e-name','e-org','e-phone','e-email','e-city','e-msg'],dr=store.get('hrl-draft',{});K.forEach(k=>{if(dr[k])g(k).value=dr[k]});
 const packsEl=g('e-packs');const drawP=()=>{packsEl.replaceChildren(...bag.map(s=>{const b=document.createElement('button');b.type='button';b.textContent=by[s].name+'  ×';b.ariaLabel='Remove '+by[s].name;b.onclick=()=>{bag=bag.filter(x=>x!==s);store.set('hrl-list',bag);drawBag();drawP();msg()};return b}));if(!bag.length){const p=document.createElement('p');p.className='soft';p.textContent='No packs added yet. You can add them from any rice page.';packsEl.append(p)}};
 const plan=store.get('hrl-plan-text','');const usePlan=g('e-plan');usePlan.nextElementSibling.textContent=plan.startsWith('Bag')?'Include my bag idea':plan.startsWith('Catering')?'Include my catering plan':'Include my container plan';usePlan.closest('label').hidden=!plan;
 const msg=()=>{const v=k=>g(k).value.trim();const t=[`${v('e-type')} enquiry for HRL Foods`,'',v('e-name')&&'Name: '+v('e-name'),v('e-org')&&'Company: '+v('e-org'),v('e-city')&&'City and country: '+v('e-city'),v('e-phone')&&'Phone: '+v('e-phone'),v('e-email')&&'Email: '+v('e-email'),bag.length&&'Packs: '+bag.map(s=>by[s].name).join(', '),plan&&usePlan.checked&&plan,v('e-msg')&&'\n'+v('e-msg')].filter((x,i)=>x||i===1).join('\n');g('e-out').value=t;g('e-mail').href='mailto:sales.international@hrlfoods.com?subject='+encodeURIComponent(v('e-type')+' enquiry')+'&body='+encodeURIComponent(t);g('e-wa').href='https://wa.me/919871410029?text='+encodeURIComponent(t);store.set('hrl-draft',Object.fromEntries(K.map(k=>[k,g(k).value])))};
 ef.addEventListener('input',e=>{if(e.target.id!=='e-out')msg()});ef.addEventListener('submit',e=>e.preventDefault());g('e-copy').onclick=async()=>{try{await navigator.clipboard.writeText(g('e-out').value);toast('Copied. Paste it into an email or WhatsApp.')}catch{g('e-out').select();toast('Press Ctrl+C to copy')}};drawP();msg()}

/* films play only while they are on screen */
$$('video:not(.hero video,.land video)').forEach(v=>new IntersectionObserver(e=>{e[0].isIntersecting&&!calm?v.play().catch(()=>{}):v.pause()},{rootMargin:'100px'}).observe(v));
/* land film: photo first, footage fades in when it is really playing */
const ld=$('.land');
if(ld){const S=$$('.land .sc'),T=$$('.ltabs button:not(.lp)'),lp=$('.lp'),small=innerWidth<900||(navigator.connection&&navigator.connection.saveData);let n=0,tm,left=0,t0=0,see=true,stop=calm;const D=6500,bg=$('.land .big'),LN=['It begins in a green field.','Planted by hand, row by row.','The sun does the slow work.','Cut when the grain is ready.','Then it comes to our mill.'];
const vid=i=>{const s=S[i];let v=s.querySelector('video');if(!v){v=document.createElement('video');v.muted=v.loop=v.playsInline=true;v.preload='auto';v.setAttribute('aria-hidden','true');v.onplaying=()=>v.classList.add('go');v.onerror=()=>v.remove();v.src=small?s.dataset.sd:s.dataset.hd;s.append(v)}return v};
const run=ms=>{clearTimeout(tm);left=ms;t0=performance.now();tm=setTimeout(()=>go((n+1)%S.length),ms);vid(n).play().catch(()=>{});if(ms>3000)setTimeout(()=>{if(!stop&&see)vid((n+1)%S.length)},2500)};
const hold=()=>{clearTimeout(tm);left=Math.max(600,left-(performance.now()-t0));S.forEach(s=>{const v=s.querySelector('video');v&&v.pause()})};
const go=i=>{const o=S[n];n=i;bg.classList.add('sw');setTimeout(()=>{bg.textContent=LN[n];bg.classList.remove('sw')},calm?0:450);S.forEach(s=>s.classList.remove('was'));if(o!==S[i]){o.classList.add('was');setTimeout(()=>{if(S[n]!==o){o.classList.remove('was');const v=o.querySelector('video');v&&v.pause()}},1400)}S.forEach((s,k)=>s.classList.toggle('on',k===i));T.forEach((b,k)=>k===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));const v=S[i].querySelector('video');if(v)v.currentTime=0;left=D;t0=performance.now();if(!stop&&see)run(D)};
const lab=()=>{ld.classList.toggle('stop',stop||!see);lp.textContent=stop?'▶':'❚❚';lp.ariaLabel=stop?'Play film':'Pause film'};
T.forEach((b,i)=>b.onclick=()=>go(i));lp.onclick=()=>{stop=!stop;stop?hold():run(left||D);lab()};lab();left=D;
if(!stop)run(D);new IntersectionObserver(e=>{const k=e[0].isIntersecting;if(k===see)return;see=k;if(!stop)k?run(left||D):hold();lab()}).observe(ld)}
/* hero film */
const hv=$('.hero video');
if(hv){const b=$('.pause');const lab=()=>{b.textContent=hv.paused?'▶':'❚❚';b.ariaLabel=hv.paused?'Play film':'Pause film'};b.onclick=()=>{hv.paused?hv.play():hv.pause()};hv.onplay=hv.onpause=lab;if(calm)hv.pause();lab();new IntersectionObserver(e=>{if(calm||hv.dataset.u)return;e[0].isIntersecting?hv.play().catch(()=>{}):hv.pause()}).observe(hv);b.addEventListener('click',()=>hv.dataset.u=hv.paused?'':'1')}
drawBag();
}
