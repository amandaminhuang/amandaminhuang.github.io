// The carabiner keychain: a small rope simulation (Verlet integration), no libraries.
// keychain(box, {charms, items, view, rings, hint}) draws one. Each item is {charm, name, role} for a label on
// hover, or {charm, name, href} for a charm that is a link with its name always showing.
// w,h = size in drawing units. hook = the spot on the picture (0 to 1) the chain holds. r = tilt.
// ring = which split ring it hangs from. at = where the hook rests. Later charms sit in front.
const LINK_CHARMS={
featured:{img:'star-charm',w:84,h:83,hook:[0.41,.07],r:0,ring:0,at:[206,394]},
full:{img:'folder',w:112,h:94,hook:[.5,.1],r:4,ring:2,at:[440,392]},
me:{img:'bag',w:128,h:113,hook:[.5,.02],r:0,ring:1,at:[322,520]},
contact:{img:'phone',w:68,h:116,hook:[.5,.03],r:-3,ring:0,at:[212,562]},
resume:{img:'id',w:74,h:146,hook:[.56,.012],r:0,ring:2,at:[434,562]}};
const CONTACT_CHARMS={
linkedin:{img:'linkedin-charm',w:112,h:130,hook:[.5,.09],r:-2,ring:0,at:[238,396]},
resume:{img:'id',w:86,h:170,hook:[.56,.012],r:1,ring:2,at:[416,398]}};
let keychains=0;
const CHARMS={
tax:{w:80,h:138,hook:[.5,.05],r:3,ring:0,at:[192,536]},
ycs:{w:94,h:233,hook:[.36,.01],r:1,ring:0,at:[270,556]},
qa:{w:130,h:270,hook:[.45,.012],r:-1,ring:1,at:[336,346]},
harvest:{w:84,h:251,hook:[.5,.01],r:-1,ring:1,at:[368,560]},
pathways:{w:60,h:169,hook:[.2,.04],r:4,ring:2,at:[442,590]},
van:{w:146,h:107,hook:[.985,.34],r:-32,ring:2,at:[512,494]},
wli:{w:116,h:116,hook:[.5,.02],r:3,ring:2,at:[428,362],rim:1},
casa:{w:186,h:235,hook:[.487,.02],r:3,ring:0,at:[240,362]}};
function keychain(box,{charms:CHARMS,items:LIST,view,hint,rings=[0,1,2]}){
const uid=++keychains;
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>s.replace(/&/g,'&amp;'),deg=180/Math.PI,LINK=11;
// Split rings: p = where each sits on the carabiner, len = how far it hangs, sq = how side-on we see it.
const PIVOT=[318,24],ALL=[{p:[309,240],len:70,sq:.62},{p:[338,250],len:78,sq:.5},{p:[364,243],len:68,sq:.7}],RINGS=rings.map(i=>ALL[i]);
const G=2400,STEP=1/120;

// --- Simulation. A node keeps its last position, so speed is just the difference. w = how easily it is pushed.
const node=(x,y,w,gx=0)=>({x,y,px:x,py:y,w,gx});
const nodes=[],sticks=[],join=(a,b,d)=>sticks.push([a,b,d]);
const body={x:0,y:0,vx:0,vy:0,a:0,va:0,tx:0,ty:0};
RINGS.forEach(r=>{r.top=node(...r.p,0);r.end=node(r.p[0],r.p[1]+r.len,.12);nodes.push(r.end);join(r.top,r.end,r.len)});
const items=LIST.map((g,i)=>{const c=CHARMS[g.charm],R=ALL[c.ring],s=R.end,dx=c.at[0]-s.x,dy=c.at[1]-s.y,L=Math.hypot(dx,dy),n=Math.max(1,Math.round(L/LINK)),lean=G*dx/dy;
 // lean is a gentle sideways pull that keeps the charms fanned out enough to read.
 const rope=[s];for(let k=1;k<=n;k++){const e=node(s.x+dx*k/n,s.y+dy*k/n,k===n?.25:1,k===n?lean*2:lean);nodes.push(e);join(rope[k-1],e,L/n);rope.push(e)}
 const hook=rope[n],mid=node(hook.x,hook.y+c.h*.5,.25);nodes.push(mid);join(hook,mid,c.h*.5);
 return{i,g,c,R,rope,hook,mid,L,z:Object.keys(CHARMS).indexOf(g.charm)}});
let grab=null; // {body:1} or {it}, with the pointer in drawing units
function step(){
 const k=grab&&grab.body?700:grab?260:75,damp=grab?2*Math.sqrt(k)*.8:7,ax=(body.tx-body.x)*k-body.vx*damp,ay=(body.ty-body.y)*k-body.vy*damp;
 body.vx+=ax*STEP;body.vy+=ay*STEP;body.x+=body.vx*STEP;body.y+=body.vy*STEP;
 body.va+=(-95*Math.sin(body.a)+Math.max(-9000,Math.min(9000,ax))*.004*Math.cos(body.a)-4.5*body.va)*STEP;body.a+=body.va*STEP;
 const cs=Math.cos(body.a),sn=Math.sin(body.a);
 RINGS.forEach(r=>{const x=r.p[0]-PIVOT[0],y=r.p[1]-PIVOT[1];r.top.x=PIVOT[0]+body.x+x*cs-y*sn;r.top.y=PIVOT[1]+body.y+x*sn+y*cs});
 for(const n of nodes){const vx=(n.x-n.px)*.988,vy=(n.y-n.py)*.988;n.px=n.x;n.py=n.y;n.x+=vx+n.gx*STEP*STEP;n.y+=vy+G*STEP*STEP}
 if(grab&&grab.it){const m=grab.it.mid;m.x+=(grab.x-m.x)*.25;m.y+=(grab.y-m.y)*.25}
 for(let j=0;j<14;j++){for(const [a,b,d] of sticks){const x=b.x-a.x,y=b.y-a.y,l=Math.hypot(x,y)||1e-6,f=(l-d)/l/(a.w+b.w);a.x+=x*f*a.w;a.y+=y*f*a.w;b.x-=x*f*b.w;b.y-=y*f*b.w}
  for(const t of items){const s=t.rope[0],h=t.hook,x=h.x-s.x,y=h.y-s.y,l=Math.hypot(x,y);if(l>t.L){h.x-=x*(1-t.L/l);h.y-=y*(1-t.L/l)}}}
 // Pull a charm past the end of its chain and the carabiner comes along.
 if(grab&&grab.it){const m=grab.it.mid,x=grab.x-m.x,y=grab.y-m.y,l=Math.hypot(x,y);[body.tx,body.ty]=l>12?reach(x*.7,y*.7):[0,0]}
}
const reach=(x,y)=>{const l=Math.hypot(x,y)||1,m=260*(1-Math.exp(-l/260));return[x/l*m,y/l*m]}; // rubber band
for(let i=0;i<1500;i++)step(); // settle before anyone sees it

// --- Drawing. The back of each ring goes behind the carabiner and its front half over it, so it reads as threaded.
const ring=r=>{const h=r.len+9,w=h*RATIO*r.sq;return `<image href="img/ring.webp" x="${-w/2}" y="-5" width="${w}" height="${h}" preserveAspectRatio="none"/>`},RATIO=0.817;
const jump=(s=15)=>`<image href="img/jump.webp" x="${-s/2}" y="${-s/2}" width="${s}" height="${s}"/>`;
const charm=({g,c})=>`<g class="art"><image href="img/${c.img||'charm-'+g.charm}.webp" x="${-c.w*c.hook[0]}" y="${-c.h*c.hook[1]}" width="${c.w}" height="${c.h}"/>${c.rim?`<circle cy="${c.h/2-2}" r="${c.w/2-1}" fill="none" stroke="#5d626d" stroke-width="5"/><circle cy="${c.h/2-2}" r="${c.w/2-1}" fill="none" stroke="url(#steel${uid})" stroke-width="3.6"/><path d="M-36 34A46 46 0 0 1 14 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>`:''}${g.href?label(g,c):''}</g>`,
label=(g,c)=>{const w=g.name.length*11.4+30,x=c.w*(.5-c.hook[0]),y=c.h*(1-c.hook[1])+10;return `<g class="lb" transform="translate(${x} ${y}) rotate(${-c.r})"><rect x="${-w/2}" width="${w}" height="40" rx="20"/><text y="28" text-anchor="middle">${esc(g.name)}</text></g>`};
box.innerHTML=`<svg viewBox="${view}" role="group" aria-label="A carabiner keychain">
<defs><linearGradient id="steel${uid}" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#8b909b"/><stop offset=".6" stop-color="#eef0f3"/><stop offset="1" stop-color="#6d727d"/></linearGradient><clipPath id="front${uid}"><rect x="-60" y="-20" width="60" height="140"/></clipPath></defs>
${RINGS.map(r=>`<g class="rg">${ring(r)}</g>`).join('')}
${items.map(t=>`<g class="ch" data-i="${t.i}">${t.rope.slice(1).map(()=>'<g class="ln"><image href="img/link.webp" preserveAspectRatio="none" x="-.7" y="-5.6" height="11.2"/></g>').join('')}</g>`).join('')}
<g class="cb"><image href="img/carabiner.webp" x="232" y="0" width="172" height="276"/></g>
${RINGS.map(r=>`<g class="rg over"><g clip-path="url(#front${uid})">${ring(r)}</g></g>`).join('')}
${[...items].sort((a,b)=>a.z-b.z).map(t=>`<g class="ch pc" data-i="${t.i}">${t.g.href?`<a href="${t.g.href}"${t.g.blank?' target="_blank" rel="noopener"':''} aria-label="${esc(t.g.name)}">${charm(t)}</a>`:charm(t)}${jump()}</g>`).join('')}</svg><div class="tag" hidden></div>${hint?`<p>${hint}</p>`:''}`;
const svg=box.querySelector('svg'),tag=box.querySelector('.tag'),cb=box.querySelector('.cb'),rg=[...box.querySelectorAll('.rg')];
items.forEach(t=>{const e=box.querySelectorAll(`.ch[data-i="${t.i}"]`);t.links=[...e[0].children];t.pic=e[1];t.links.forEach(l=>l.firstChild.setAttribute('width',t.L/t.links.length+1.4))});
const put=(e,x,y,a)=>e.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(2)})`);
function draw(){
 cb.setAttribute('transform',`translate(${body.x.toFixed(2)} ${body.y.toFixed(2)}) rotate(${(body.a*deg).toFixed(2)} ${PIVOT})`);
 rg.forEach((e,i)=>{const r=RINGS[i%RINGS.length];put(e,r.top.x,r.top.y,Math.atan2(r.end.y-r.top.y,r.end.x-r.top.x)*deg-90)});
 for(const t of items){t.links.forEach((e,k)=>{const a=t.rope[k],b=t.rope[k+1];put(e,a.x,a.y,Math.atan2(b.y-a.y,b.x-a.x)*deg)});
  put(t.pic,t.hook.x,t.hook.y,Math.atan2(t.mid.y-t.hook.y,t.mid.x-t.hook.x)*deg-90+t.c.r)}
 if(!tag.hidden){const b=box.getBoundingClientRect(),p=items[tag.dataset.i].pic.getBoundingClientRect(),w=tag.offsetWidth/2;tag.style.left=Math.max(w+8,Math.min(document.documentElement.clientWidth-w-8,p.left+p.width/2))-b.left+'px';tag.style.top=p.bottom-b.top+4+'px'}
}
// Runs only while something is moving, and only while it is on screen.
let raf=0,last=0,debt=0,calm=0,seen=false;
function frame(t){debt=Math.min(.05,debt+(t-last)/1000);last=t;while(debt>=STEP){step();debt-=STEP}draw();
 let e=Math.abs(body.vx)+Math.abs(body.vy);for(const n of nodes)e=Math.max(e,(Math.abs(n.x-n.px)+Math.abs(n.y-n.py))*60);calm=e<1.2&&!grab?calm+1:0;
 raf=calm>20||!seen?0:requestAnimationFrame(frame)}
const wake=()=>{calm=0;if(!raf&&seen){last=performance.now();raf=requestAnimationFrame(frame)}};
let hello=!still;
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen){if(hello&&e.intersectionRatio>.45){hello=false;body.vx=520}wake()}},{threshold:[0,.5]}).observe(svg);

// --- Labels
let on=null;
function pick(i){if(i===on)return;on=i;const g=i===null?null:LIST[i],show=g&&!g.href;svg.classList.toggle('has',!!show);svg.querySelectorAll('[data-i]').forEach(e=>e.classList.toggle('on',e.dataset.i===i));
 tag.hidden=!show;if(show){tag.dataset.i=i;tag.textContent=g.name+' · '+g.role;draw()}}
const at=e=>{const t=e.target.closest('.pc');return t?t.dataset.i:null};
svg.addEventListener('pointerover',e=>{if(!grab)pick(at(e))});svg.addEventListener('pointerleave',e=>{if(!grab&&e.pointerType==='mouse')pick(null)});

// --- Dragging
const pt=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return[p.x,p.y]};
svg.addEventListener('pointerdown',e=>{const c=e.target.closest('.pc'),b=e.target.closest('.cb,.rg');if(e.button||!c&&!b)return;e.preventDefault();const [x,y]=pt(e);
 grab=b?{body:1,sx:x-body.x,sy:y-body.y}:{it:items[c.dataset.i],x,y};grab.id=e.pointerId;grab.px=e.clientX;grab.py=e.clientY;if(c){const m=grab.it.mid;grab.dx=m.x-x;grab.dy=m.y-y;grab.x=m.x;grab.y=m.y;pick(c.dataset.i)}else pick(null);
 svg.setPointerCapture(e.pointerId);svg.classList.add('drag');seen=true;wake()});
svg.addEventListener('pointermove',e=>{if(!grab||e.pointerId!==grab.id)return;if(Math.hypot(e.clientX-grab.px,e.clientY-grab.py)>6)grab.moved=true;const [x,y]=pt(e);if(grab.body)[body.tx,body.ty]=reach(x-grab.sx,y-grab.sy);else{grab.x=x+grab.dx;grab.y=y+grab.dy}wake()});
const drop=e=>{if(!grab||e.pointerId!==grab.id)return;
 // A press that never moved is a click, so follow the link. A drag is not.
 if(e.type==='pointerup'&&grab.it&&!grab.moved){const a=grab.it.pic.querySelector('a');if(a){const url=a.getAttribute('href');if(a.getAttribute('target')||e.metaKey||e.ctrlKey)open(url,'_blank','noopener');else location.href=url}}
 grab=null;body.tx=body.ty=0;svg.classList.remove('drag');wake()};
svg.addEventListener('pointerup',drop);svg.addEventListener('pointercancel',drop);
svg.addEventListener('click',e=>{if(e.detail)e.preventDefault()}); // the mouse is handled above; the keyboard uses the real link
draw();
return{kick(v){if(!still){body.vx=v;seen=true;wake()}}};
}
