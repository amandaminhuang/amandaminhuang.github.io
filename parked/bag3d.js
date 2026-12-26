// The little X-ray bag at the top: a 3D model built from formulas and drawn with plain WebGL, no libraries.
// It looks like an X-ray because surfaces seen edge-on absorb more, so they are drawn darker (see the shader).
{
const cv=document.getElementById('bag3d'),gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true});
if(!gl)cv.closest('a').classList.add('flat');else{
const pw=(v,e)=>Math.sign(v)*Math.abs(v)**e,norm=v=>{const l=Math.hypot(...v)||1;return v.map(a=>a/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const parts=[];
function mesh(nu,nv,f,color,base,edge){const v=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)v.push(...f(i/nu,j/nv));
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);parts.push({vb,ib,n:ix.length,color,base,edge})}
// A rounded box (superellipsoid): small e = boxy, e of 1 = an egg. tilt turns it around z.
const box=(c,[a,b,d],e1,e2,tilt,...look)=>mesh(48,64,(u,w)=>{const p=(u-.5)*Math.PI,t=w*2*Math.PI,cp=Math.cos(p),sp=Math.sin(p),ct=Math.cos(t),st=Math.sin(t),k=Math.cos(tilt),s=Math.sin(tilt);
 const P=[a*pw(cp,e1)*pw(ct,e2),b*pw(cp,e1)*pw(st,e2),d*pw(sp,e1)],N=norm([pw(cp,2-e1)*pw(ct,2-e2)/a,pw(cp,2-e1)*pw(st,2-e2)/b,pw(sp,2-e1)/d]),r=([x,y,z])=>[x*k-y*s,x*s+y*k,z];const q=r(P);return[q[0]+c[0],q[1]+c[1],q[2]+c[2],...r(N)]},...look);
const tube=(path,r,seg,...look)=>mesh(seg,10,(u,w)=>{const p=path(u),q=path(u+.001),T=norm(q.map((v,i)=>v-p[i])),A=norm(cross(T,Math.abs(T[1])>.9?[1,0,0]:[0,1,0])),B=cross(T,A),t=w*2*Math.PI,n=A.map((v,i)=>v*Math.cos(t)+B[i]*Math.sin(t));return[...p.map((v,i)=>v+n[i]*r),...n]},...look);
const TEAL=[.05,.44,.56],NAVY=[.05,.13,.27],BLUE=[.13,.29,.62],PINK=[.72,.1,.5],BW=1.3,BH=.68,BD=.58;
// What is inside
box([-.55,-.12,.05],[.19,.38,.045],.2,.25,.16,PINK,.3,.7);box([-.55,.06,.05],[.1,.1,.055],.6,1,.16,PINK,.35,.6);
box([.08,-.13,-.12],[.27,.38,.03],.15,.18,-.1,BLUE,.2,.7);box([.08,-.05,-.12],[.1,.12,.035],.8,1,-.1,NAVY,.22,.5);
box([.68,-.16,.1],[.25,.35,.085],.12,.12,.2,NAVY,.24,.6);
tube(u=>{const t=u*Math.PI*7;return[.32+.17*Math.cos(t)*(1-.3*u),-.42+.05*Math.sin(t*1.7),.24+.17*Math.sin(t)]},.011,150,NAVY,.35,.5);
// The bag itself
box([0,0,0],[BW,BH,BD],.62,.42,0,TEAL,.035,.62);box([0,0,0],[BW*.97,BH*.95,BD*.94],.62,.42,0,TEAL,.02,.3);
const ring=(x,g=1.015)=>u=>{const t=u*2*Math.PI;return[x,BH*g*pw(Math.sin(t),.62),BD*g*pw(Math.cos(t),.62)]};
for(const x of[-.52,.52]){tube(ring(x-.05),.017,90,TEAL,.35,.5);tube(ring(x+.05),.017,90,TEAL,.35,.5)}
tube(u=>[(u-.5)*2.3,BH*1.01*(1-Math.abs((u-.5)*1.76)**4.700)**.21,0],.02,70,NAVY,.35,.5);
for(const z of[-1,1]){tube(u=>{const t=u*Math.PI;return[-.52*pw(Math.cos(t),.8),.42+.86*pw(Math.sin(t),.75),z*(.5-.24*Math.sin(t))]},.036,70,TEAL,.3,.7);
 for(const x of[-.52,.52])box([x,.46,z*.52],[.075,.06,.035],.4,.4,0,NAVY,.5,.45)}
for(const x of[-1.3,1.3])tube(u=>{const t=u*2*Math.PI;return[x+Math.sign(x)*.03,.18+.085*Math.sin(t),.085*Math.cos(t)]},.02,30,NAVY,.45,.5);
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},pr=gl.createProgram();
gl.attachShader(pr,sh(gl.VERTEX_SHADER,'attribute vec3 p,n;uniform mat3 r;uniform vec2 s;varying vec3 N,V;void main(){vec3 q=r*(p-vec3(0.,.22,0.));N=r*n;V=vec3(0.,0.,5.4)-q;gl_Position=vec4(q.xy*s,-q.z*.1,5.4-q.z);}'));
gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,'precision mediump float;uniform vec3 c;uniform vec2 a;varying vec3 N,V;void main(){float e=1.-abs(dot(normalize(N),normalize(V)));float o=clamp(a.x+a.y*pow(e,2.6),0.,1.);gl_FragColor=vec4(c*o,o);}'));
gl.linkProgram(pr);gl.useProgram(pr);const L=n=>gl.getUniformLocation(pr,n),U={r:L('r'),s:L('s'),c:L('c'),a:L('a')},ap=gl.getAttribLocation(pr,'p'),an=gl.getAttribLocation(pr,'n');
gl.enableVertexAttribArray(ap);gl.enableVertexAttribArray(an);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
let ry=-.5,rx=.28,vy=0,raf=0,last=0,seen=false,held=null,moved=false;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function draw(){const d=Math.min(2,devicePixelRatio||1),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT);
 const a=Math.cos(ry),b=Math.sin(ry),c=Math.cos(rx),s=Math.sin(rx),f=5.4/1.62;gl.uniformMatrix3fv(U.r,false,[a,s*b,-c*b,0,c,s,b,-s*a,c*a]);gl.uniform2f(U.s,f*Math.min(1,h/w),f*Math.min(1,w/h));
 for(const m of parts){gl.bindBuffer(gl.ARRAY_BUFFER,m.vb);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(an,3,gl.FLOAT,false,24,12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.ib);gl.uniform3fv(U.c,m.color);gl.uniform2f(U.a,m.base,m.edge);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0)}}
function frame(t){const k=Math.min(.05,(t-last)/1000);last=t;if(!held){const cruise=still?0:.55;vy+=(cruise-vy)*Math.min(1,k*1.6);ry+=vy*k;rx+=(.28-rx)*Math.min(1,k*2)}draw();raf=seen&&(!still||held||Math.abs(vy)>.01)?requestAnimationFrame(frame):0}
const wake=()=>{if(!raf&&seen){last=performance.now();raf=requestAnimationFrame(frame)}};
new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen){draw();wake()}}).observe(cv);new ResizeObserver(draw).observe(cv);
// Drag to spin it; a plain click follows the link down to the full bag.
cv.addEventListener('pointerdown',e=>{held=[e.clientX,e.clientY,e.timeStamp];moved=false;cv.setPointerCapture(e.pointerId);wake()});
cv.addEventListener('pointermove',e=>{if(!held)return;const x=e.clientX-held[0],y=e.clientY-held[1];if(!moved&&Math.hypot(x,y)<5)return;moved=true;ry+=x*.011;rx=Math.max(-.7,Math.min(1.1,rx+y*.008));vy=x*.011/Math.max(.008,(e.timeStamp-held[2])/1000);vy=Math.max(-9,Math.min(9,vy));held=[e.clientX,e.clientY,e.timeStamp]});
const up=()=>{held=null;wake()};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.closest('a').addEventListener('click',e=>{if(moved){e.preventDefault();moved=false}});cv.closest('a').addEventListener('dragstart',e=>e.preventDefault());
}}
