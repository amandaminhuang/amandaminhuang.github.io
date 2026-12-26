{
const $=i=>document.getElementById(i),stage=$('stage'),note=$('note');
// d = desktop [centre x%, centre y%, width%], m = phone, r = tilt, s = hover label, x:0 = only one image.
// act = what a click does (see ACTS below). g = which group in GROUPS (data.js, counting from 0) it stands for.
// tie = the item it is chained to: pull one and the other follows.
const ITEMS=[
{n:'g-casa',g:0,d:[31.5,42,11],m:[12,24,22],r:-8},
{n:'g-tax',g:4,d:[42,37.5,14.5],m:[32,23,27],r:-4},
{n:'g-qa',g:1,d:[52.5,25,7],m:[49,17,13],r:4},
{n:'g-kit',g:5,d:[61.5,28,9.5],m:[66,18,17],r:7},
{n:'g-wli',g:3,d:[53,50,8.6],m:[51,36,16],r:-7},
{n:'g-harvest',g:7,d:[62.5,49.5,5.8],m:[66,38,11],r:-5,tie:'g-ycs'},
{n:'g-ycs',g:2,d:[70.5,46.5,6.6],m:[80,35.5,12.5],r:8},
{n:'g-apple',g:6,d:[76.5,32,8],m:[88,20,14],r:9},
{n:'id',t:'ID card',s:'My Resume',d:[6.5,32,10],m:[15,80,23],r:-5,act:'resume'},
{n:'buds',t:'Earphones',s:'Press Play',d:[8.5,78,13],m:[41,81,25],r:12,act:'play'},
{n:'phone',t:'Phone',s:'Contact Me',d:[93,28,7.6],m:[62,80,16],r:3,x:0,act:'contact'},
{n:'book',t:'Book',s:"On Earth We're Briefly Gorgeous",d:[91,75,15],m:[84,80,31],r:9}];
ITEMS.forEach(o=>{if(o.g!==undefined){o.t=GROUPS[o.g][0];o.s=o.t;o.role=GROUPS[o.g][1]}});
let z=5,open=null;const esc=s=>s.replace(/&/g,'&amp;');
const inner=o=>o.x===0?`<img src="img/${o.n}.webp" alt="">`:`<img class="x" src="img/${o.n}-x.webp" alt=""><img class="c" src="img/${o.n}.webp" alt="">`;
ITEMS.forEach(o=>{const b=o.el=document.createElement('button');b.type='button';b.className='it';b.setAttribute('aria-label',o.t+': '+(o.role||o.s));b.innerHTML=inner(o)+`<span class="tag">${esc(o.s)}${o.role?`<small>${esc(o.role)}</small>`:''}</span>`;b.style.setProperty('--r',o.r+'deg');stage.append(b);o.x0=o.y0=0;drag(o)});
const mq=matchMedia('(max-width:700px)'),place=()=>ITEMS.forEach(o=>{const [x,y,w]=mq.matches?o.m:o.d;Object.assign(o.el.style,{left:x+'%',top:y+'%',width:w+'%'});move(o,0,0)});
function move(o,x,y){o.x0=x;o.y0=y;o.el.style.setProperty('--dx',x+'px');o.el.style.setProperty('--dy',y+'px');if(o.mate)tug(o)}
// The chained pair. Past the end of the chain, whichever one you are moving pulls the other along.
const pairs=ITEMS.filter(o=>o.tie).map(a=>{const b=ITEMS.find(o=>o.n===a.tie),svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','tie');svg.innerHTML='<image href="img/link.webp" preserveAspectRatio="none"/>'.repeat(22);stage.insertBefore(svg,ITEMS[0].el);a.mate=b;b.mate=a;return a.pair=b.pair={a,b,svg}});
function hook(o){const w=stage.clientWidth,h=stage.clientHeight,t=o.r*Math.PI/180,k=o.el.offsetHeight*.47;return[parseFloat(o.el.style.left)*w/100+o.x0+Math.sin(t)*k,parseFloat(o.el.style.top)*h/100+o.y0-Math.cos(t)*k]}
function tug(o){const m=o.mate;if(!o.el.style.left||!m.el.style.left)return;const L=Math.max(62,stage.clientWidth*.125);let p=hook(o),q=hook(m),x=q[0]-p[0],y=q[1]-p[1],d=Math.hypot(x,y);
 if(d>L&&!o.homing){cancelAnimationFrame(m.raf);m.homing=false;m.x0-=x*(1-L/d);m.y0-=y*(1-L/d);m.el.style.setProperty('--dx',m.x0+'px');m.el.style.setProperty('--dy',m.y0+'px');q=hook(m);d=L}
 const A=o===o.pair.a?p:q,B=o===o.pair.a?q:p,sag=Math.sqrt(Math.max(0,L*L-d*d))*.42+4,C=[(A[0]+B[0])/2,(A[1]+B[1])/2+sag],P=t=>[(1-t)**2*A[0]+2*t*(1-t)*C[0]+t*t*B[0],(1-t)**2*A[1]+2*t*(1-t)*C[1]+t*t*B[1]];
 // Walk the curve so every link is the same length.
 const S=[A];let len=[0];for(let i=1;i<=80;i++){S.push(P(i/80));len.push(len[i-1]+Math.hypot(S[i][0]-S[i-1][0],S[i][1]-S[i-1][1]))}
 const all=[...o.pair.svg.children],n=all.length,at=v=>{let i=1;while(i<80&&len[i]<v)i++;const f=(v-len[i-1])/(len[i]-len[i-1]||1);return[S[i-1][0]+(S[i][0]-S[i-1][0])*f,S[i-1][1]+(S[i][1]-S[i-1][1])*f]};
 all.forEach((e,i)=>{const u=at(len[80]*i/n),v=at(len[80]*(i+1)/n),l=Math.hypot(v[0]-u[0],v[1]-u[1]),th=Math.max(6,stage.clientWidth*.0078);e.setAttribute('width',l+1);e.setAttribute('height',th);e.setAttribute('y',-th/2);e.setAttribute('transform',`translate(${u[0]} ${u[1]}) rotate(${Math.atan2(v[1]-u[1],v[0]-u[0])*180/Math.PI})`)})}
// Redraw whenever the figures change size, which includes their pictures finishing loading.
const sized=new ResizeObserver(()=>pairs.forEach(p=>tug(p.a)));pairs.forEach(p=>{sized.observe(p.a.el);sized.observe(p.b.el)});sized.observe(stage)
function keep(o){const s=stage.getBoundingClientRect(),cx=s.width*parseFloat(o.el.style.left)/100,cy=s.height*parseFloat(o.el.style.top)/100;return[Math.min(s.width-cx,Math.max(-cx,o.x0)),Math.min(s.height-cy,Math.max(-cy,o.y0))]}
// Tidy up: each item drifts home, a beat after the one before. Grabbing an item mid-drift stops it.
function drift(o,wait){cancelAnimationFrame(o.raf);o.homing=true;const x=o.x0,y=o.y0,far=Math.hypot(x,y);if(far<1||matchMedia('(prefers-reduced-motion:reduce)').matches)return move(o,0,0);
 const time=Math.min(1700,900+far),t0=performance.now()+wait,go=t=>{const p=Math.min(1,Math.max(0,(t-t0)/time)),e=p<.5?4*p**3:1-(2-2*p)**3/2;move(o,x*(1-e),y*(1-e));if(p<1)o.raf=requestAnimationFrame(go);else o.homing=false};o.raf=requestAnimationFrame(go)}
function drag(o){const e=o.el;let s=null,moved=false,vx=0,vy=0,lt=0;
 e.addEventListener('pointerdown',v=>{cancelAnimationFrame(o.raf);o.homing=false;s=[v.clientX-o.x0,v.clientY-o.y0,v.clientX,v.clientY];moved=false;vx=vy=0;lt=v.timeStamp;e.setPointerCapture(v.pointerId);e.style.zIndex=++z;e.classList.add('drag')});
 e.addEventListener('pointermove',v=>{if(!s)return;if(!moved&&Math.hypot(v.clientX-s[2],v.clientY-s[3])<6)return;moved=true;const x=v.clientX-s[0],y=v.clientY-s[1],k=Math.max(8,v.timeStamp-lt);vx=(x-o.x0)/k*16;vy=(y-o.y0)/k*16;lt=v.timeStamp;move(o,x,y)});
 const end=v=>{if(!s)return;s=null;e.classList.remove('drag');if(v.timeStamp-lt>80)vx=vy=0;const go=()=>{vx*=.92;vy*=.92;move(o,o.x0+vx,o.y0+vy);const k=keep(o);if(k[0]!==o.x0)vx*=-.5;if(k[1]!==o.y0)vy*=-.5;move(o,...k);if(Math.abs(vx)+Math.abs(vy)>.3)o.raf=requestAnimationFrame(go)};if(moved)go()};
 e.addEventListener('pointerup',end);e.addEventListener('pointercancel',end);
 e.addEventListener('click',v=>{if(moved&&v.detail){moved=false;return}show(o)})}
// Slide a label sideways if it would run off the screen.
function fit(o){const t=o.el.querySelector('.tag');t.style.setProperty('--tx','0px');const r=t.getBoundingClientRect(),W=document.documentElement.clientWidth;t.style.setProperty('--tx',Math.max(8-r.left,Math.min(0,W-8-r.right))+'px')}
ITEMS.forEach(o=>['pointerenter','focus','pointerup'].forEach(e=>o.el.addEventListener(e,()=>fit(o))));
function show(o){const was=open;hide();if(was===o&&!o.act)return;open=o;o.el.classList.add('on');o.el.style.zIndex=++z;if(o.act)ACTS[o.act](o)}
function hide(){note.hidden=true;if(open)open.el.classList.remove('on');open=null}
const cv=$('cv'),MAIL='amanda.huang@yale.edu';
const ACTS={
 contact(){note.innerHTML=`<button class="close" aria-label="Close">×</button><h2 id="nt">Contact Me</h2><p>Always happy to connect!</p><div class="links"><a class="act" href="mailto:${MAIL}">${MAIL}</a><a class="act" href="https://linkedin.com/in/amandaminhuang" target="_blank" rel="noopener">LinkedIn</a></div>`;note.hidden=false;note.querySelector('.close').onclick=hide},
 resume(){const f=cv.querySelector('iframe');if(!f.src&&!mq.matches)f.src='./resume.pdf#toolbar=0&view=FitH';cv.showModal()},
 play(o){hide();tune(o)}};
cv.querySelector('button').onclick=()=>cv.close();cv.onclick=e=>{if(e.target===cv)cv.close()};cv.onclose=hide;
// Earphones: a soft four-chord loop made in the browser. To use a real song, save it as site/song.mp3 and
// swap the body of tune() for an Audio('song.mp3') that plays and pauses.
let ac=null,timer=0;
function tune(o){const tag=o.el.querySelector('.tag'),say=t=>{tag.textContent=t;o.el.setAttribute('aria-label','Earphones: '+t)};
 if(ac){clearInterval(timer);ac.close();ac=null;o.el.classList.remove('play');say('Press Play');return}
 ac=new AudioContext();const out=ac.createBiquadFilter(),vol=ac.createGain();out.type='lowpass';out.frequency.value=1100;vol.gain.value=.16;out.connect(vol).connect(ac.destination);
 const hit=(n,t,len,v)=>{const s=ac.createOscillator(),g=ac.createGain();s.type='triangle';s.frequency.value=440*2**((n-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.03);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(g).connect(out);s.start(t);s.stop(t+len)};
 const CH=[[53,57,60,64],[52,55,59,62],[50,53,57,60],[48,52,55,59]];let bar=0,next=ac.currentTime+.05;
 const fill=()=>{while(next<ac.currentTime+1.5){const c=CH[bar++%4];hit(c[0]-12,next,2.6,.9);c.forEach((n,i)=>hit(n,next+i*.04,2.6,.4));[0,2,3,1,2].forEach((k,i)=>hit(c[k]+12,next+.35*(i+1),.9,.3));next+=2.6}};
 fill();timer=setInterval(fill,400);o.el.classList.add('play');say('Pause')}
addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
$('tidy').onclick=()=>{hide();ITEMS.filter(o=>o.x0||o.y0).forEach((o,i)=>drift(o,i*70))};mq.addEventListener('change',place);place();
}
