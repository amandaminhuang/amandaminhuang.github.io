// The carabiner as a quick menu. At the top of the front page it hangs open on the left. Once you scroll, it floats
// up and takes the place of the name in the top bar, and a click drops the charms again. Every charm is also a plain link in the top bar.
{
const home=document.body.dataset.page==='home',to=id=>(home?'':'index.html')+'#'+id;
const box=document.createElement('nav'),btn=document.createElement('button');box.id='keys';box.setAttribute('aria-label','Quick menu');
btn.id='clip';btn.type='button';btn.title='Jump to a section';btn.setAttribute('aria-controls','keys');
document.querySelector('.top').after(btn,box);
const chain=keychain(box,{charms:LINK_CHARMS,view:'90 0 450 776',items:[
{charm:'featured',name:'Featured Work',href:to('work')},{charm:'full',name:'Full Work',href:'work.html'+(home?'':'#work')},
{charm:'me',name:'Me',href:to('me')},{charm:'contact',name:'Contact',href:to('hello')},{charm:'resume',name:'Resume',href:'./resume.pdf',blank:true}]});
const roomy=matchMedia('(min-width:1000px) and (min-height:600px)');let state='';
function set(s){if(s===state)return;const was=state;state=s;box.className=s;btn.className=s;document.querySelector('.top').classList.toggle('clipped',s==='shut'||s==='open');btn.setAttribute('aria-expanded',s==='open');btn.setAttribute('aria-label',s==='open'?'Close quick menu':'Open quick menu');if(was&&s!=='away')chain.kick(s==='open'?-420:300)}
const rest=()=>scrollY>=90?'shut':home&&roomy.matches?'hang':'away';
btn.onclick=()=>set(state==='open'?rest():'open');
addEventListener('scroll',()=>{if(state!=='open'||rest()==='hang')set(rest());spy()},{passive:true});roomy.addEventListener('change',()=>set(rest()));
addEventListener('keydown',e=>{if(e.key==='Escape'&&state==='open'){set(rest());btn.focus()}});
document.addEventListener('pointerdown',e=>{if(state==='open'&&!box.contains(e.target)&&e.target!==btn)set(rest())});
// Close after a charm is picked, but not after a drag.
let from=null;box.addEventListener('pointerdown',e=>from=e.target.closest('.pc')&&[e.clientX,e.clientY],true);
box.addEventListener('pointerup',e=>{if(from&&state==='open'&&Math.hypot(e.clientX-from[0],e.clientY-from[1])<=6)setTimeout(()=>set(rest()),0);from=null});
box.addEventListener('click',e=>{if(!e.detail&&state==='open')set(rest())});
// Mark the section you are in on the top bar.
const spots=home?['work','me','hello'].map(id=>[document.getElementById(id),document.querySelector(`.top a[href="#${id}"]`)]):[];
function spy(){const end=scrollY+innerHeight>=document.documentElement.scrollHeight-4;let on=null;spots.forEach(([s,a])=>{if(end||s.getBoundingClientRect().top<innerHeight*.4)on=a});spots.forEach(([,a])=>a===on?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}
set(rest());spy();
}
