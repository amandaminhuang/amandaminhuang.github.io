// The groups keychain: a small rope simulation (Verlet integration), no libraries.
// Each group in GROUPS (data.js) names one of these charms; pictures are img/charm-<name>.webp.
// w,h = size in drawing units. hook = the spot on the picture (0 to 1) the chain holds. r = tilt.
// ring = which split ring it hangs from. at = where the hook rests. Later charms sit in front.
const CHARMS={
tax:{w:80,h:138,hook:[.5,.05],r:3,ring:0,at:[192,536]},
ycs:{w:94,h:233,hook:[.36,.01],r:1,ring:0,at:[270,556]},
qa:{w:130,h:270,hook:[.45,.012],r:-1,ring:1,at:[336,346]},
harvest:{w:84,h:251,hook:[.5,.01],r:-1,ring:1,at:[368,560]},
pathways:{w:60,h:169,hook:[.2,.04],r:4,ring:2,at:[442,590]},
van:{w:146,h:107,hook:[.985,.34],r:-32,ring:2,at:[512,494]},
wli:{w:116,h:116,hook:[.5,.02],r:3,ring:2,at:[428,362],rim:1},
casa:{w:186,h:235,hook:[.487,.02],r:3,ring:0,at:[240,362]}};
{
const box=document.getElementById('keys'),list=document.getElementById('rows'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>s.replace(/&/g,'&amp;'),deg=180/Math.PI,LINK=11;
// Split rings: p = where each sits on the carabiner, len = how far it hangs, sq = how side-on we see it.
const PIVOT=[318,24],RINGS=[{p:[309,240],len:70,sq:.62},{p:[338,250],len:78,sq:.5},{p:[364,243],len:68,sq:.7}];
const G=2400,STEP=1/120;

// --- Simulation. A node keeps its last position, so speed is just the difference. w = how easily it is pushed.
const node=(x,y,w,gx=0)=>({x,y,px:x,py:y,w,gx});
const nodes=[],sticks=[],join=(a,b,d)=>sticks.push([a,b,d]);
const body={x:0,y:0,vx:0,vy:0,a:0,va:0,tx:0,ty:0};
RINGS.forEach(r=>{r.top=node(...r.p,0);r.end=node(r.p[0],r.p[1]+r.len,.12);nodes.push(r.end);join(r.top,r.end,r.len)});
const items=GROUPS.map((g,i)=>{const c=CHARMS[g[2]],R=RINGS[c.ring],s=R.end,dx=c.at[0]-s.x,dy=c.at[1]-s.y,L=Math.hypot(dx,dy),n=Math.max(1,Math.round(L/LINK)),lean=G*dx/dy;
 // lean is a gentle sideways pull that keeps the charms fanned out enough to read.
 const rope=[s];for(let k=1;k<=n;k++){const e=node(s.x+dx*k/n,s.y+dy*k/n,k===n?.25:1,k===n?lean*2:lean);nodes.push(e);join(rope[k-1],e,L/n);rope.push(e)}
 const hook=rope[n],mid=node(hook.x,hook.y+c.h*.5,.25);nodes.push(mid);join(hook,mid,c.h*.5);
 return{i,g,c,R,rope,hook,mid,L,z:Object.keys(CHARMS).indexOf(g[2])}});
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
const charm=({g,c})=>`<g class="art"><image href="img/charm-${g[2]}.webp" x="${-c.w*c.hook[0]}" y="${-c.h*c.hook[1]}" width="${c.w}" height="${c.h}"/>${c.rim?`<circle cy="${c.h/2-2}" r="${c.w/2-1}" fill="none" stroke="#5d626d" stroke-width="5"/><circle cy="${c.h/2-2}" r="${c.w/2-1}" fill="none" stroke="url(#steel)" stroke-width="3.6"/><path d="M-36 34A46 46 0 0 1 14 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>`:''}</g>`;
box.innerHTML=`<svg viewBox="90 0 480 826" role="img" aria-label="A carabiner keychain with a charm for each group in the list">
<defs><linearGradient id="steel" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#8b909b"/><stop offset=".6" stop-color="#eef0f3"/><stop offset="1" stop-color="#6d727d"/></linearGradient><clipPath id="front"><rect x="-60" y="-20" width="60" height="140"/></clipPath></defs>
${RINGS.map(r=>`<g class="rg">${ring(r)}</g>`).join('')}
${items.map(t=>`<g class="ch" data-i="${t.i}">${t.rope.slice(1).map(()=>'<g class="ln"><image href="img/link.webp" preserveAspectRatio="none" x="-.7" y="-5.6" height="11.2"/></g>').join('')}</g>`).join('')}
<g class="cb"><image href="img/carabiner.webp" x="232" y="0" width="172" height="276"/></g>
${RINGS.map(r=>`<g class="rg over"><g clip-path="url(#front)">${ring(r)}</g></g>`).join('')}
${[...items].sort((a,b)=>a.z-b.z).map(t=>`<g class="ch pc" data-i="${t.i}">${charm(t)}${jump()}</g>`).join('')}</svg><div class="tag" hidden></div><p>Drag the carabiner, or tug a charm.</p>`;
const svg=box.querySelector('svg'),tag=box.querySelector('.tag'),cb=box.querySelector('.cb'),rg=[...box.querySelectorAll('.rg')];
items.forEach(t=>{const e=box.querySelectorAll(`.ch[data-i="${t.i}"]`);t.links=[...e[0].children];t.pic=e[1];t.links.forEach(l=>l.firstChild.setAttribute('width',t.L/t.links.length+1.4))});
const put=(e,x,y,a)=>e.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(2)})`);
function draw(){
 cb.setAttribute('transform',`translate(${body.x.toFixed(2)} ${body.y.toFixed(2)}) rotate(${(body.a*deg).toFixed(2)} ${PIVOT})`);
 rg.forEach((e,i)=>{const r=RINGS[i%3];put(e,r.top.x,r.top.y,Math.atan2(r.end.y-r.top.y,r.end.x-r.top.x)*deg-90)});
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

// --- Names. Pointing at a charm lights up its row, and the other way round.
list.innerHTML=GROUPS.map(([a,b],i)=>`<li data-i="${i}"><span>${esc(a)}</span><i></i><span>${esc(b)}</span></li>`).join('');
let on=null;
function pick(i,label){if(i===on&&!label===tag.hidden)return;on=i;[svg,list].forEach(r=>{r.classList.toggle('has',i!==null);r.querySelectorAll('[data-i]').forEach(e=>e.classList.toggle('on',e.dataset.i===i))});tag.hidden=!label||i===null;if(!tag.hidden){tag.dataset.i=i;tag.textContent=GROUPS[i][0]+' · '+GROUPS[i][1];draw()}}
const at=e=>{const t=e.target.closest('.pc,li');return t?t.dataset.i:null};
svg.addEventListener('pointerover',e=>{if(!grab)pick(at(e),true)});svg.addEventListener('pointerleave',e=>{if(!grab&&e.pointerType==='mouse')pick(null)});
const row=e=>{const i=at(e);if(i!==null&&i!==on&&!still){items[i].mid.px-=5;wake()}pick(i)};
list.addEventListener('pointerover',row);list.addEventListener('click',e=>pick(at(e)));list.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')pick(null)});

// --- Dragging
const pt=e=>{const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());return[p.x,p.y]};
svg.addEventListener('pointerdown',e=>{const c=e.target.closest('.pc'),b=e.target.closest('.cb,.rg');if(!c&&!b)return;e.preventDefault();const [x,y]=pt(e);
 grab=b?{body:1,sx:x-body.x,sy:y-body.y}:{it:items[c.dataset.i],x,y};grab.id=e.pointerId;if(c){const m=grab.it.mid;grab.dx=m.x-x;grab.dy=m.y-y;grab.x=m.x;grab.y=m.y;pick(c.dataset.i,true)}else pick(null);
 svg.setPointerCapture(e.pointerId);svg.classList.add('drag');seen=true;wake()});
svg.addEventListener('pointermove',e=>{if(!grab||e.pointerId!==grab.id)return;const [x,y]=pt(e);if(grab.body)[body.tx,body.ty]=reach(x-grab.sx,y-grab.sy);else{grab.x=x+grab.dx;grab.y=y+grab.dy}wake()});
const drop=e=>{if(!grab||e.pointerId!==grab.id)return;grab=null;body.tx=body.ty=0;svg.classList.remove('drag');wake()};
svg.addEventListener('pointerup',drop);svg.addEventListener('pointercancel',drop);
draw();
}
