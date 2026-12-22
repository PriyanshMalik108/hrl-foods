/* HRL Foods website: plain script, no libraries. Product data comes from assets/data.js (window.HRL). */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const {packs,pages,steps,frames}=window.HRL, calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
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

const cr=$('.crown');
if(cr){const q=new Seq($('canvas',cr),{src:'img/crown-frames.json',n:64,fit:.80,cy:.36,py:.36});let k=0;const on=()=>{k=0;const r=cr.getBoundingClientRect(),h=r.height-innerHeight,p=Math.max(0,Math.min(1,-r.top/h));q.set(p*70);cr.classList.toggle('on',p>.72)};addEventListener('scroll',()=>{if(!k)k=requestAnimationFrame(on)},{passive:true});on()}
if(!calm)addEventListener('pointermove',e=>{const f=$('.hero .foil,.irhero .foil');if(f)f.style.setProperty('--fx',Math.round(e.clientX/innerWidth*100)+'%')},{passive:true});

/* investor pages: document search, year tabs, section menu */
$$('[data-dfind]').forEach(i=>i.oninput=()=>{const q=i.value.toLowerCase().trim(),root=i.closest('.irb>section')||i.closest('.irb,.w'),L=$$('[data-d]',root);let n=0;L.forEach(l=>{l.hidden=!l.dataset.d.includes(q);if(!l.hidden)n++});$('[data-dnone]',root).hidden=!!n;$$('.sub',root).forEach(h=>h.hidden=!$('li:not([hidden])',h.nextElementSibling));if(!i.closest('.irb>section'))$$('.irb>section',root).forEach(s=>s.hidden=!!q&&!$('li:not([hidden])',s))});
$$('.ytabs button').forEach(b=>b.onclick=()=>{$$('.ytabs button').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('[data-yp]').forEach(p=>p.hidden=p.dataset.yp!==b.dataset.y)});
const sd=$$('.side a');if(sd.length){const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting)sd.forEach(a=>a.classList.toggle('on',a.hash==='#'+x.target.id))}),{rootMargin:'-20% 0px -65%'});$$('.irb>section[id]').forEach(s=>io.observe(s))}

/* the court of packs */
const court=$('.court[data-court]');
if(court){let cur=0;const im=$('.pk img',court),rail=$$('.rail button',court),set=(k,v)=>$(`[data-f=${k}]`,court).textContent=v;
 const show=(i,mv=true)=>{cur=(i+packs.length)%packs.length;const p=packs[cur];court.style.setProperty('--c',p.color);court.classList.toggle('dark',!!p.dark);im.src=`img/packs/${p.slug}.webp`;im.alt=`Haryana King ${p.name} pack`;if(mv){im.classList.remove('pop');void im.offsetWidth;im.classList.add('pop')}
 set('name',p.name);set('text',p.text);set('best',p.best);set('grain',p.grain||'Specification on request');set('shown',p.shown);$('[data-f=link]',court).href=`rice-${p.slug}.html`;$('[data-add]',court).dataset.add=p.slug;drawBag();
 rail.forEach((b,k)=>b.setAttribute('aria-pressed',k===cur));if(mv){const r=rail[cur],box=r.parentElement;box.scrollTo({left:r.offsetLeft-box.offsetLeft-box.clientWidth/2+41,behavior:calm?'auto':'smooth'})}};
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
 const plan=store.get('hrl-plan-text','');const usePlan=g('e-plan');usePlan.closest('label').hidden=!plan;
 const msg=()=>{const v=k=>g(k).value.trim();const t=[`${v('e-type')} enquiry for HRL Foods`,'',v('e-name')&&'Name: '+v('e-name'),v('e-org')&&'Company: '+v('e-org'),v('e-city')&&'City and country: '+v('e-city'),v('e-phone')&&'Phone: '+v('e-phone'),v('e-email')&&'Email: '+v('e-email'),bag.length&&'Packs: '+bag.map(s=>by[s].name).join(', '),plan&&usePlan.checked&&plan,v('e-msg')&&'\n'+v('e-msg')].filter((x,i)=>x||i===1).join('\n');g('e-out').value=t;g('e-mail').href='mailto:sales.international@hrlfoods.com?subject='+encodeURIComponent(v('e-type')+' enquiry')+'&body='+encodeURIComponent(t);g('e-wa').href='https://wa.me/919871410029?text='+encodeURIComponent(t);store.set('hrl-draft',Object.fromEntries(K.map(k=>[k,g(k).value])))};
 ef.addEventListener('input',e=>{if(e.target.id!=='e-out')msg()});ef.addEventListener('submit',e=>e.preventDefault());g('e-copy').onclick=async()=>{try{await navigator.clipboard.writeText(g('e-out').value);toast('Copied. Paste it into an email or WhatsApp.')}catch{g('e-out').select();toast('Press Ctrl+C to copy')}};drawP();msg()}

/* hero film */
const hv=$('.hero video');
if(hv){const b=$('.pause');const lab=()=>{b.textContent=hv.paused?'▶':'❚❚';b.ariaLabel=hv.paused?'Play film':'Pause film'};b.onclick=()=>{hv.paused?hv.play():hv.pause()};hv.onplay=hv.onpause=lab;if(calm)hv.pause();lab();new IntersectionObserver(e=>{if(calm||hv.dataset.u)return;e[0].isIntersecting?hv.play().catch(()=>{}):hv.pause()}).observe(hv);b.addEventListener('click',()=>hv.dataset.u=hv.paused?'':'1')}
drawBag();
}
