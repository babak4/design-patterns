// Shared engine: languages, home page, player and code panel.
// To add a language: add it to LANGS, then add its key to every lesson's `code`.
// To add a pattern: see README.md.
const LANGS=[{id:'js',name:'JavaScript'},{id:'ts',name:'TypeScript'},{id:'py',name:'Python'}];
const INK='#15131f',HOT='#ffd60a',EDIT='#ffa3c7',RED=[196,46,24];

const LESSONS={};
const addLesson=l=>LESSONS[l.id]=l;

// ---------- Drawing helpers, shared by every lesson ----------
const $=i=>document.getElementById(i);
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const p=(t,start,dur)=>clamp((t-start)/dur);
const inOut=x=>x<.5?4*x**3:1-((-2*x+2)**3)/2;
const back=x=>x<=0?0:1+2.7*(x-1)**3+1.7*(x-1)**2;
const kick=(t,at)=>t<at?0:Math.exp(-5*(t-at))*Math.sin(16*(t-at));
const lerp=(a,b,k)=>a+(b-a)*k;
const mix=(a,b,k)=>`rgb(${a.map((v,i)=>Math.round(lerp(v,b[i],k)))})`;
const lastOf=(list,t)=>list.filter(x=>x[0]<=t).pop();
const set=(e,at)=>{for(const k in at)e.setAttribute(k,at[k])};
const el=(tag,at,parent,text)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);set(e,at);if(text!=null)e.textContent=text;parent.append(e);return e};
const h=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
const put=(e,x,y,s=1,o=1)=>set(e,{transform:`translate(${x} ${y}) scale(${s})`,opacity:s>0?o:0});

// ---------- Language ----------
let lang='js';
try{const s=localStorage.getItem('patterns-lang');if(LANGS.some(l=>l.id==s))lang=s}catch{}
function setLang(id){
 lang=id;try{localStorage.setItem('patterns-lang',id)}catch{}
 document.querySelectorAll('.langs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l==id));
 if(cur){lastCode='';reserve();tips();draw()}
}

// ---------- Code panel ----------
// "=== name" starts a file. After § come tags: +x shows the line only when x is on,
// -x only when x is off, and any other tag is a name that a cue can highlight.
let lastCode='';
const codeLines=cue=>cur.code[cue.code][lang].trim().split('\n').map(raw=>{
 if(raw.startsWith('==='))return{file:raw.slice(4)+'.'+lang};
 const [text,tagText='']=raw.split('§'),tags=tagText.trim().split(/\s+/),show=cue.show||[];
 if(tags.some(g=>g[0]=='+'&&!show.includes(g.slice(1))||g[0]=='-'&&show.includes(g.slice(1))||cue.hide?.includes(g)))return null;
 return{text:(cue.swap||[]).reduce((s,[a,b])=>s.replace(a,b),text.trimEnd()),tags};
}).filter(Boolean);
// Reserve room for the longest version, so the page doesn't jump as code comes and goes.
// The stylesheet uses it, as a panel beside the animation is also held to a height that fits the window.
const reserve=()=>{$('code').style.setProperty('--room',Math.max(...cur.cues.map(([,c])=>codeLines(c).reduce((n,l)=>n+(l.file?45:21.6),12)))+'px')};
// The stretch of code to show in a panel `view` high: all the highlighted lines, if they fit. If not, what is running
// matters most, so it starts at the first running line, or the first edited one when nothing runs, and takes in whatever
// else fits with it: the other running lines first, then the nearest edits.
function stretch(marks,view){
 const first=marks.find(m=>m.on)||marks[0],far=m=>Math.abs(m.top-first.top);
 let {top,bottom}=first;
 for(const m of [...marks].sort((a,b)=>b.on-a.on||far(a)-far(b))){
  const from=Math.min(top,m.top),to=Math.max(bottom,m.bottom);
  if(to-from<=view){top=from;bottom=to}
 }
 return[top,bottom];
}
// Where to scroll to show it, in a panel that is scrolled to `now` and can scroll as far as `max`.
// It stays put if that stretch is comfortably in view already.
function scrollFor(marks,now,view,max){
 const [top,bottom]=stretch(marks,view);
 const spare=view-(bottom-top),fits=spare>=0,room=fits?Math.min(44,spare/2):44;    // room to leave at the edges
 if(fits&&(top-now>=room||now<=0)&&(now+view-bottom>=room||now>=max))return now;
 return clamp(top-(fits?Math.max(room,spare/3):room),0,Math.max(0,max));
}
// Beside the animation the panel gets the room left below the header, so all of it, note included, is on screen before
// any scrolling. Measured when a lesson opens and when the window changes size, never while it plays.
const fit=()=>{const play=document.querySelector('.play');play.style.setProperty('--above',play.getBoundingClientRect().top+scrollY+'px')};
// Moves the panel, never the page, and only when the highlight changes, or the room for code does, so reading by hand
// isn't fought. A sideways scroll bar and a longer note both take height from the code.
// `again` looks once more at the same highlight, for when the window changes size.
let onScreen=null,followed=[];
function follow(cue,again){
 const code=$('code'),lines=[...code.firstChild.children],marked=lines.filter(s=>s.className=='on'||s.className=='edit');
 const file=[cur.id,lang,cue.code].join(),mark=marked.map(s=>lines.indexOf(s)+s.className).join();
 const other=file!==followed[0],view=code.clientHeight;if(!other&&mark===followed[1]&&view===followed[2]&&!again)return;followed=[file,mark,view];
 if(!marked.length&&!other)return;
 const marks=marked.map(s=>({top:s.offsetTop,bottom:s.offsetTop+s.offsetHeight,on:s.className=='on'}));
 // with nothing highlighted, a different program starts at its top
 const top=marks.length?scrollFor(marks,code.scrollTop,view,code.scrollHeight-view):0;
 code.scrollTo({top,behavior:calm()?'auto':'smooth'});
}
function showCode(cue){
 const key=JSON.stringify([cue,lang]);if(key===lastCode)return;lastCode=key;onScreen=cue;
 const on=cue.on||[],edit=cue.edit||[],box=h('div',null,'in');
 for(const {file,text,tags} of codeLines(cue)){
  if(file){box.append(h('span',file,'file'));continue}
  const s=h('span',text);
  if(edit.some(e=>tags.includes(e)))s.className='edit';else if(on.some(e=>tags.includes(e)))s.className='on';
  box.append(s);
 }
 $('code').replaceChildren(box);
 $('touch').textContent=cue.touch||'Imports are left out to keep the examples short.';
 $('touch').className=cue.touch?'edit':'';
 follow(cue);
}

// ---------- Player ----------
let cur=null,t=0,playing=false,prev=0,narrow=false,inLab=false,raf=0;
const chapEnd=x=>{const c=cur.chapters.find(c=>c[0]>x+.001);return c?c[0]:cur.end};
const chapAt=x=>cur.chapters.filter(c=>c[0]<=x+.001).pop();
// The last moments of a step or a chapter can already be getting ready for what comes next
const LEAD=.6;
// When the code panel changes. Of two cues at the same moment, the later one shows.
const changes=cues=>{
 const live=cues.filter(([at],i)=>cues[i+1]?.[0]!==at);
 return live.filter(([,c],i)=>!i||JSON.stringify(c)!==JSON.stringify(live[i-1][1])).map(c=>c[0]);
};
// Where the chapter ending at e comes to rest, for Play and the step buttons alike: LEAD early, as the stage is clearing
// after that, unless a highlight starts then. The last chapter has nothing to clear it for.
const restAt=(e,{cues,end})=>e<end&&!changes(cues).some(s=>s>e-LEAD&&s<e)?e-LEAD:e-.01;
const atStop=()=>t>=restAt(chapEnd(t),cur)-.02;                      // at the chapter's rest, or past it
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
// Written only when it changes: WebKit drops a click if a button's text is replaced while it's held down
function label(){
 const s=playing?'Pause':atStop()?'Next: '+cur.chapters.find(c=>c[0]>t+.001)[1]:'Play',b=$('play');if(b.textContent!==s)b.textContent=s;
 // aria-disabled rather than disabled, so the button keeps keyboard focus
 const back=$('prevstep'),off=String(t<=.001);if(back.getAttribute('aria-disabled')!==off)back.setAttribute('aria-disabled',off);
}
function paint(S,cue){
 document.body.style.setProperty('--g',mix(cur.ground,RED,S.bad||0));
 cur.draw(S);showCode(cue);
}
function draw(){
 if(inLab){paint(cur.lab.frame(0),cur.lab.cue());return}
 paint(cur.frame(t),lastOf(cur.cues,t)[1]);
 const c=lastOf(cur.caps,t)[1];if($('cap').textContent!==c)$('cap').textContent=c;
 $('seek').value=t;marks(chapAt(t)[1]);
}
const marks=n=>{for(const b of $('chap').children)b.setAttribute('aria-current',b.textContent===n)};
function loop(now){
 const dt=Math.min(.1,Math.max(0,now-prev)/1000);prev=now;
 if(inLab){paint(cur.lab.frame(dt),cur.lab.cue());const c=cur.lab.say();if($('cap').textContent!==c)$('cap').textContent=c}   // aria-live: write only what's new
 else{if(!playing)return;const e=restAt(chapEnd(t),cur),was=t,q=cur.quiz;t=Math.min(e,t+dt);if(t>=e){playing=false;if(chapEnd(t)==cur.end)win(cur.id,'finish')}
  if(q&&was<q.at&&t>=q.at&&!has(cur.id,'predict')){t=q.at;playing=false;draw();ask(q);return}
  draw();label()}
 raf=requestAnimationFrame(loop);
}
function run(){cancelAnimationFrame(raf);prev=performance.now();raf=requestAnimationFrame(loop)}
function mode(lab){inLab=lab;asking=false;$('ask').hidden=true;$('cap').hidden=false;$('lab').hidden=!lab;document.querySelector('.bar').hidden=lab}
function go(x,play){
 if(x>=cur.end){mode(true);playing=false;$('lab').replaceChildren();cur.lab.init($('lab'));marks('Try it');run();return}
 mode(false);t=x;playing=play;draw();label();if(play)run();
}
const seekTo=x=>go(x,false);

// ---------- Step buttons: one highlight at a time ----------
// A step rests just before the code panel changes, so the highlighted lines and what they did show together.
// Where a new caption or the end of a chapter is less than LEAD ahead, it rests before that instead,
// as the frame would be showing the next thing already. One cue, one stop: chapter ends are always stops.
function stepsOf(lesson){
 const {cues,caps,chapters,end}=lesson,starts=changes(cues),ends=chapters.slice(1).map(c=>c[0]);
 const steps=ends.map(e=>restAt(e,lesson));
 starts.slice(1).forEach((next,i)=>{
  const from=starts[i];if(ends.some(e=>e>from&&e<=next))return;          // it had its stop at the chapter end
  const cap=caps.find(([at])=>at>from&&at<next&&at>next-LEAD-.001);
  steps.push((cap?cap[0]:next)-.01);
 });
 caps.forEach(([at],i)=>{const next=caps[i+1]?.[0]??end;if(!steps.some(s=>s>=at&&s<next))steps.push(next-.01)});
 return[...new Set(steps)].sort((a,b)=>a-b);
}
// d is 1 for the next stop, -1 for the one before. It pauses, and asks the quiz just as playing does.
function step(d){
 const steps=stepsOf(cur),to=d>0?steps.find(s=>s>t+.001):[0,...steps].filter(s=>s<t-.001).pop(),q=cur.quiz;
 if(to==null){if(d>0)go(cur.end,true);return}
 if(d>0&&q&&t<q.at&&to>=q.at&&!has(cur.id,'predict')){go(q.at,false);ask(q);return}
 go(to,false);
 if(d>0&&atStop()&&chapEnd(t)==cur.end)win(cur.id,'finish');
}

// ---------- Predict the break: the animation stops just before the failure ----------
let asking=false;
function ask(q){
 asking=true;const box=$('ask'),opts=h('div',null,'opts'),line=h('div',null,'line'),say=h('p'),hint=h('button','Give me a hint','quiet'),skip=h('button','Skip','quiet');
 say.setAttribute('aria-live','polite');
 document.querySelector('.bar').hidden=true;$('cap').hidden=true;box.hidden=false;
 const on=()=>go(q.at+.001,true);
 // Stepping can put an answer where the button just clicked was, so a quick second click is ignored
 const shown=performance.now(),ready=()=>performance.now()-shown>600;
 hint.onclick=()=>{if(ready()){say.textContent=q.hint;hint.remove()}};skip.onclick=()=>{if(ready())on()};
 q.options.forEach((o,i)=>{const b=h('button',o);b.onclick=()=>{
  if(!ready())return;
  const ok=i==q.answer,next=h('button','Watch what happens','solid');next.onclick=on;
  [...opts.children].forEach(x=>x.disabled=true);b.classList.add(ok?'right':'wrong');
  say.textContent=ok?q.right:q.wrong;line.replaceChildren(say,next);next.focus({preventScroll:true});if(ok)win(cur.id,'predict')};opts.append(b)});
 line.append(say,hint,skip);const t=h('h2',q.text);t.tabIndex=-1;box.replaceChildren(t,opts,line);t.focus({preventScroll:true});
}

// Sandbox controls: a labelled row of choices, or of on/off switches
function choice(box,title,opts,get,pick){
 const g=h('div',null,'grp'),s=h('div',null,'seg');g.append(h('span',title),s);
 const sync=()=>[...s.children].forEach((b,i)=>b.setAttribute('aria-pressed',get(i)));
 opts.forEach((o,i)=>{const b=h('button',o);b.onclick=()=>{pick(i);sync()};s.append(b)});
 sync();box.append(g);
 return g;                                                        // so a sandbox can hide a row that doesn't apply
}
// Sandbox buttons that do something each time, rather than choose a setting
function actions(box,title,opts,pick){
 const g=h('div',null,'grp'),s=h('div',null,'seg act');g.append(h('span',title),s);
 opts.forEach((o,i)=>{const b=h('button',o);b.type='button';b.onclick=()=>pick(i);s.append(b)});
 box.append(g);
}

