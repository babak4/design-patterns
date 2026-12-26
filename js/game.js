// The page side of "Survive the change requests". The rules are in rules.js.
let G=null;
const plural=(n,w)=>`${n} ${w}${n==1?'':'s'}`;
const button=(text,fn,cls)=>{const b=h('button',text,cls);b.type='button';b.onclick=fn;return b};
const costText=o=>{const l=o.lines+(o.fix?.lines||0),t=o.tests+(o.fix?.tests||0);return `${l+t} effort: ${plural(l,'line')}, ${plural(t,'re-test')}`};

function startGame(id){
 const game=GAMES[id];$('challenge').hidden=!game;if(!game){G=null;return}
 G={id,game,j:0,run:newRun(game.jobs[0]),done:[],costs:false};
 $('intro').textContent=game.intro;brief();
}
function turn(...parts){
 const T=$('turn');T.replaceChildren(...parts);
 const focus=T.querySelector('[tabindex]');if(focus&&G.started)focus.focus({preventScroll:true});
}
const title=(tag,text,cls)=>{const e=h(tag,text,cls);e.tabIndex=-1;return e};

function brief(){
 const job=G.game.jobs[G.j];G.run=newRun(job);scene();
 turn(title('h3',job.name),h('p',job.brief,'say'),h('p',`${plural(job.requests.length,'request')} to get through. The star needs nothing broken and ${target(G.game,job)} effort or less.`),
  button('Take the job',()=>{G.started=true;request()},'solid push'));
}
function request(){
 const job=G.game.jobs[G.j],req=job.requests[G.run.i],opts=h('div',null,'opts'),line=h('div',null,'line');
 for(const o of choices(G.game,job,G.run)){
  const b=button('',()=>choose(o));b.append(o.label,h('span',o.detail));if(G.costs)b.append(h('span',costText({...o,fix:null}),'cost'));opts.append(b);
 }
 const say=h('p'),hint=button('Hint',()=>{say.textContent=req.hint;hint.remove()},'quiet');say.setAttribute('aria-live','polite');
 const cost=button(G.costs?'Hide costs':'Show costs',()=>{G.costs=!G.costs;request()},'quiet');
 line.append(hint,cost,say);scene();
 turn(h('p',`${req.day}, request ${G.run.i+1} of ${job.requests.length}`),title('h3',req.text,'say'),opts,line);
}
function choose(o){
 const job=G.game.jobs[G.j],before=G.run;G.run=play(before,o);scene(o.broke);
 const over=G.run.i>=job.requests.length;
 turn(title('h3',o.broke?'Something broke':o.refactor?'Refactored':'Done','say'),h('p',o.result),h('p',`That cost ${costText(o)}.`),
  button(o.refactor?'Back to the request':over?'See how you did':'Next request',over?finish:request,'solid push'));
}
function finish(){
 const {game}=G,job=game.jobs[G.j],r=G.run,ok=passed(game,job,r),a=patchAll(game,job),b=refactorFirst(game,job),max=Math.max(effort(r),effort(a),effort(b));
 G.done[G.j]=ok;scene();
 const bars=h('div',null,'bars');
 for(const [n,x,c] of [['You',r,'you'],['Patching every time',a],['Refactoring first',b]]){
  const d=h('div',null,c),s=h('span'),i=h('i');s.append(h('span',n),h('b',String(effort(x))));i.style.width=effort(x)/max*100+'%';d.append(s,i);bars.append(d)}
 const why=ok?'Nothing broke, and you kept the effort down.':r.broke?`${plural(r.broke,'thing')} broke along the way. Try again without the shortcuts.`:`Nothing broke, but it took ${effort(r)} effort. Aim for ${target(game,job)} or less.`;
 const line=h('div',null,'line push'),last=G.j==game.jobs.length-1,all=game.jobs.every((_,i)=>G.done[i]);
 if(!last)line.append(button('Next job',()=>{G.j++;brief()},'solid'));
 else if(!all)line.append(button('Go back to '+game.jobs[G.done.findIndex(x=>!x)].name.split(':')[0],()=>{G.j=G.done.findIndex(x=>!x);brief()},'solid'));
 line.append(button('Play this job again',brief,'quiet'));
 if(all)win(G.id,'survive');
 turn(title('h3',ok?all?'Star won: you survived both jobs':'Job survived':'Not this time','say'),h('p',why),h('p','Total effort, lower is better'),bars,h('p',job.moral),line);
}

// Picture of the code: plasters pile up on the core each time it is patched
let seen=new Set(),plasters=0;
function scene(broke){
 const {s,patches}=G.run,box=$('scene'),v=$('sceneart'),nodes=G.game.nodes(s),now=new Set(nodes),core=G.game.jobs[G.j].core||G.game.core;
 box.className=broke?'broke':s.tidy?'tidy':'';v.replaceChildren();
 v.setAttribute('aria-label',`${core} with ${nodes.join(', ')}. ${s.tidy?'Refactored.':plural(patches,'patch').replace('patchs','patches')+'.'}`);
 const at=nodes.map((n,i)=>{const a=-Math.PI/2+(i+.5)*2*Math.PI/nodes.length;return[240+178*Math.cos(a),165+122*Math.sin(a)]});
 at.forEach(([x,y])=>el('path',{d:`M240 165L${x} ${y}`,stroke:INK,'stroke-width':s.tidy?5:8,'stroke-dasharray':s.tidy?'2 11':'none','stroke-linecap':'round'},v));
 nodes.forEach((n,i)=>{const g=el('g',{transform:`translate(${at[i]})`},v),q=el('g',{class:seen.has(n)?'':'pop'},g);
  const w=n.length>8?114:100;                                             // room for a long name, such as Requested
  el('rect',{x:-w/2,y:-22,width:w,height:44,rx:12,fill:'#fff',stroke:INK,'stroke-width':4},q);el('text',{y:7,'text-anchor':'middle','font-size':20},q,n)});
 const c=el('g',{transform:`translate(240 165) rotate(${broke?-7:0})`},v);
 el('rect',{x:-78,y:-52,width:156,height:104,rx:18,fill:INK},c);const t=el('text',{y:s.tidy?-14:9,'text-anchor':'middle','font-size':28},c,core);t.style.fill='#fff';
 if(s.tidy)G.game.mark(c);
 [[-60,-40,-28],[58,38,-24],[56,-42,30],[-58,40,26],[0,-50,4],[4,50,-6],[-76,0,84],[76,2,-82]].slice(0,patches).forEach(([x,y,r],k)=>{
  const g=el('g',{transform:`translate(${x} ${y}) rotate(${r})`},c),q=el('g',{class:k>=plasters?'pop':''},g);
  el('rect',{x:-30,y:-10,width:60,height:20,rx:10,fill:EDIT,stroke:INK,'stroke-width':3},q);el('rect',{x:-9,y:-10,width:18,height:20,fill:'#fff',stroke:INK,'stroke-width':3},q)});
 seen=now;plasters=patches;
 const r=G.run;['effort','lines','tests','broke'].forEach(k=>$('n-'+k).textContent=k=='effort'?effort(r):r[k]);
}
