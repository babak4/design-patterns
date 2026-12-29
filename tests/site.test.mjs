import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import {root,read,site,globals,page} from './load.mjs';
const {CATALOG,LEVELS,LESSONS,GAMES,best,patchAll,refactorFirst,passed,effort,target,newRun,choices,play}=site;

test('the levels list every pattern once',()=>assert.deepEqual([...LEVELS.flatMap(l=>[...l.ids])].sort(),[...CATALOG.map(c=>c.id)].sort()));
for(const c of CATALOG.filter(c=>c.ready)){
 test(`${c.id} has a lesson, a page and all three languages`,()=>{
  const l=LESSONS[c.id];assert.ok(l);assert.ok(fs.existsSync(path.join(root,c.id,'index.html')),'run npm run pages');
  assert.ok(read(`${c.id}/index.html`).includes(`data-pattern="${c.id}"`));
  for(const lang of ['js','ts','py']){assert.ok(l.code.bad[lang]);assert.ok(l.code.good[lang]);assert.ok(l.note[lang])}
 });
}
// Shared links: chat apps and social sites fetch the image by its full address
const SITE='https://babak4.github.io/design-patterns/';
for(const [name,file] of [['home','index.html'],...CATALOG.filter(c=>c.ready).map(c=>[c.id,`${c.id}/index.html`])]){
 test(`${name} has a 1200x630 preview image, and its page points at it`,()=>{
  const png=path.join(root,'share',`${name}.png`);
  assert.ok(fs.existsSync(png),`share/${name}.png is missing: see "Add a pattern" in the README`);
  const head=fs.readFileSync(png).subarray(0,24);
  assert.equal(head.subarray(0,8).toString('hex'),'89504e470d0a1a0a','a PNG');
  assert.equal(head.subarray(12,16).toString(),'IHDR');
  assert.deepEqual([head.readUInt32BE(16),head.readUInt32BE(20)],[1200,630]);
  const metas=[...read(file).matchAll(/<meta property="og:image" content="([^"]*)">/g)].map(m=>m[1]);
  assert.deepEqual(metas,[`${SITE}share/${name}.png`],'run npm run pages');
 });
}
for(const [id,g] of Object.entries(GAMES)){
 const show=r=>`${effort(r)} effort, ${r.broke} broken`;
 test(`${id} game: job 1 rewards the pattern, job 2 rewards leaving it out`,t=>{
  const [a,b]=g.jobs;
  for(const j of g.jobs)t.diagnostic(`${j.name}: best ${show(best(g,j))}; target ${target(g,j)}; patching ${show(patchAll(g,j))}; refactoring first ${show(refactorFirst(g,j))}`);
  assert.ok(passed(g,a,refactorFirst(g,a)));assert.ok(!passed(g,a,patchAll(g,a)));
  assert.ok(passed(g,b,patchAll(g,b)));assert.ok(!passed(g,b,refactorFirst(g,b)));
 });
}

// Every route through a job, one run at a time
const walk=(g,j,visit,run=newRun(j))=>{
 visit(run);
 if(run.i<j.requests.length)for(const o of choices(g,j,run))walk(g,j,visit,play(run,o));
};
test('every game draws its own picture: labels and a "refactored" mark at every state',()=>{
 for(const [id,g] of Object.entries(GAMES)){
  assert.equal(typeof g.nodes,'function',`${id} needs nodes`);assert.equal(typeof g.mark,'function',`${id} needs mark`);
  for(const j of g.jobs)walk(g,j,({s})=>{
   const n=[...g.nodes(s)],at=`${id}, ${JSON.stringify(s)}`;
   assert.ok(n.length>0,at);assert.ok(n.every(x=>typeof x=='string'&&x.trim()),at);assert.equal(new Set(n).size,n.length,at);
  });
 }
});

test('observer game: the totals stay as they were',()=>{
 const g=GAMES.observer,[a,b]=g.jobs;
 assert.deepEqual([effort(best(g,a)),target(g,a),effort(patchAll(g,a))],[31,43,57]);
 assert.deepEqual([effort(best(g,b)),target(g,b),effort(patchAll(g,b)),effort(refactorFirst(g,b))],[6,10,6,19]);
});

test('strategy quiz: stops before the £60 express order runs, and asks what it costs',()=>{
 const {quiz:q,cues,still}=LESSONS.strategy;
 assert.ok(q,'strategy needs a quiz');
 assert.ok(still<q.at,'with reduced motion the lesson opens on this frame, so it mustn’t show the answer');
 assert.equal(q.at,24.5);assert.deepEqual([...q.options],['£12','£0','£4','It will crash']);assert.equal(q.answer,1);
 assert.ok(q.text&&q.hint&&q.right&&q.wrong);
 assert.ok(!cues.filter(([at])=>at<=q.at).pop()[1].on?.includes('run'),'nothing is running when it stops');
 assert.ok(cues.find(([at])=>at>q.at)[1].on.includes('run'),'the order runs straight after');
});

// The cheapest way through a job when the refactor happens at request k, and at no other time
const refactorAt=(g,j,k)=>best(g,j,(r,o)=>r.s.tidy||(r.i==k-1?!!o.refactor:!o.refactor));
// The cheapest safe answer to each request, on one side of the refactor
const each=(g,j,tidy)=>{
 let r=newRun(j);if(tidy)r=play(r,choices(g,j,r).find(o=>o.refactor));
 return j.requests.map(()=>{const was=r;r=choices(g,j,r).filter(o=>!o.refactor&&!o.broke).map(o=>play(was,o)).sort((a,b)=>effort(a)-effort(b))[0];return effort(r)-effort(was)});
};
test('strategy game, job 1: the growing shop',()=>{
 const g=GAMES.strategy;assert.ok(g,'add games/strategy.js');const [a]=g.jobs;
 assert.deepEqual([...a.requests.map(q=>q.day)],['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday','Next Monday']);
 assert.deepEqual([...g.nodes(a.start)],['Standard','Express']);
 assert.deepEqual([...each(g,a,false)],[5,4,13,12,5,12,6,12]);
 assert.deepEqual([...each(g,a,true)],[5,2,9,7,2,9,2,5]);
 assert.equal(effort(patchAll(g,a)),69);assert.equal(effort(refactorFirst(g,a)),59);assert.equal(effort(best(g,a)),59);assert.equal(target(g,a),67);
 assert.equal(patchAll(g,a).patches,8);
 assert.deepEqual([1,2,3,4].map(k=>[effort(refactorAt(g,a,k)),passed(g,a,refactorAt(g,a,k))]),[[59,true],[64,true],[66,true],[79,false]]);
 assert.equal(a.moral,'Refactoring early cost more at first, and paid off once there were two ladders to keep in step. Leave it until the second ladder is built, and there isn’t enough work left to win it back.');
});
test('strategy game, job 2: the village bakery',()=>{
 const g=GAMES.strategy;assert.ok(g,'add games/strategy.js');const [,b]=g.jobs;
 assert.deepEqual([...g.nodes(b.start)],['Collect','Deliver']);
 assert.deepEqual([...each(g,b,false)],[3,3,2]);assert.deepEqual([...each(g,b,true)],[2,2,2]);
 assert.equal(effort(patchAll(g,b)),8);assert.equal(effort(refactorFirst(g,b)),24);assert.equal(target(g,b),12);
 assert.equal(patchAll(g,b).patches,2,'rewording the page is not a patch on Checkout');
});
test('strategy game: every trap counts as broken',()=>{
 const g=GAMES.strategy;assert.ok(g,'add games/strategy.js');const traps=new Set();
 for(const [n,j] of g.jobs.entries())walk(g,j,run=>{
  if(run.i>=j.requests.length)return;
  for(const o of choices(g,j,run).filter(o=>o.broke)){
   const after=play(run,o);assert.equal(after.broke,run.broke+1);assert.ok(!passed(g,j,after));
   traps.add(`job ${n+1}, request ${run.i+1}, ${run.s.tidy?'Strategy':'patching'}: ${effort(after)-effort(run)}`);
  }
 });
 // with the effort each one costs, the fix included
 assert.deepEqual([...traps].sort(),['job 1, request 2, Strategy: 6','job 1, request 2, patching: 6','job 1, request 8, patching: 12']);
});

test('every "refactored" mark draws something on the core box',()=>{
 const drawn=[];Object.assign(globals,{el:(tag,at,parent)=>drawn.push({tag,parent}),HOT:'#ffd60a'});
 for(const [id,g] of Object.entries(GAMES)){
  drawn.length=0;const box={};g.mark(box);
  assert.ok(drawn.length,id);assert.ok(drawn.every(d=>d.tag&&d.parent===box),id);
 }
});

// Adds up the line counts a detail quotes, such as "2 rules (3 lines each), a table (4 lines)"
const quoted=detail=>{
 let s=detail.replace(/\bOne line\b/g,'1 line').replace(/\bits line\b/g,'its 1 line'),n=0;
 const rules=+s.match(/each of the (\d+) (?:rules|jobs)/)?.[1];
 s=s.replace(/(\d+) lines? (?:in )?each/g,(_,k)=>{n+=rules*k;return ''});
 for(const [,k] of s.matchAll(/(\d+)[ -]lines?\b/g))n+=+k;
 return n;
};
test('strategy game: the lines quoted in each detail add up to the lines charged',()=>{
 const g=GAMES.strategy,seen=new Set();
 for(const j of g.jobs)walk(g,j,run=>{
  if(run.i>=j.requests.length)return;
  for(const o of choices(g,j,run).filter(o=>o.refactor||run.s.tidy)){
   assert.equal(quoted(o.detail),o.lines,o.detail);
   if(o.refactor){assert.match(o.detail,/1 line where an order uses it/);seen.add('refactor')}else seen.add(o.label);
  }
 });
 assert.ok(seen.has('refactor')&&seen.has('Write an Acme rule'));
});

test('state quiz: stops before the ambulance calls hold(), and asks what the green man does',()=>{
 const l=LESSONS.state;assert.ok(l,'add patterns/state.js');const {quiz:q,cues,still,chapters,end,caps}=l;
 assert.ok(q,'state needs a quiz');
 assert.ok(still<q.at,'with reduced motion the lesson opens on this frame, so it mustn’t show the answer');
 assert.equal(q.at,24.5);assert.deepEqual([...q.options],['Turn red','Stay green','Start flashing','It will crash']);assert.equal(q.answer,1);
 assert.equal(q.text,'People are crossing when an ambulance calls hold(). What will the green man do?');
 assert.equal(q.hint,'Which flags does hold() change? Which one does man() look at?');
 assert.ok(q.right&&q.wrong);
 assert.ok(!cues.filter(([at])=>at<=q.at).pop()[1].on?.length,'nothing is running when it stops');
 assert.ok(cues.find(([at])=>at>q.at)[1].on.includes('h'),'hold() runs straight after');
 assert.ok(caps.filter(([at])=>at<=q.at).every(([,c])=>!/still green|stays? (green|on)/i.test(c)),'no caption gives the answer away');
 assert.deepEqual([...chapters.map(c=>c[0]),end],[0,12,32,45,62,62]);
});

test('state game, job 1: the busy crossing',()=>{
 const g=GAMES.state;assert.ok(g,'add games/state.js');const [a]=g.jobs;
 assert.equal(a.slack,10);
 assert.deepEqual([...a.requests.map(q=>q.day)],['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday','Next Monday']);
 assert.ok(a.requests.every(q=>q.text.startsWith('“')&&q.text.endsWith('”')&&q.hint));
 assert.deepEqual([...g.nodes(a.start)],['Cars','Requested','Walk']);
 assert.deepEqual([...each(g,a,false)],[10,17,9,13,9,7,8,12]);
 assert.deepEqual([...each(g,a,true)],[7,5,3,6,9,2,3,5]);
 assert.equal(effort(patchAll(g,a)),85);assert.equal(effort(refactorFirst(g,a)),62);assert.equal(effort(best(g,a)),62);assert.equal(target(g,a),72);
 assert.equal(patchAll(g,a).patches,8);
 assert.deepEqual([1,2,3].map(k=>[effort(refactorAt(g,a,k)),passed(g,a,refactorAt(g,a,k))]),[[62,true],[70,true],[86,false]]);
 // the refactor costs more the longer it is left: lines, then states to test
 let r=newRun(a);const cost=[];
 for(const q of a.requests){
  const o=choices(g,a,r).find(o=>o.refactor);cost.push([o.lines,o.tests]);
  r=play(r,choices(g,a,r).filter(o=>!o.refactor&&!o.broke)[0]);
 }
 assert.deepEqual(cost,[[19,3],[23,4],[26,5],[27,5],[30,6],[33,6],[33,6],[34,6]]);
});
test('state game, job 2: the light switch',()=>{
 const g=GAMES.state;assert.ok(g,'add games/state.js');const [,b]=g.jobs;
 assert.equal(b.slack,4);assert.equal(g.core,'Crossing');assert.equal(b.core,'Lamp');
 assert.deepEqual([...g.nodes(b.start)],['Off','On']);
 assert.deepEqual([...each(g,b,false)],[2,3,2]);assert.deepEqual([...each(g,b,true)],[2,2,2]);
 const o=choices(g,b,newRun(b)).find(o=>o.refactor);assert.deepEqual([o.lines,o.tests],[11,2]);
 assert.equal(effort(patchAll(g,b)),7);assert.equal(effort(refactorFirst(g,b)),19);assert.equal(target(g,b),11);
 assert.equal(patchAll(g,b).patches,2,'a second switch is not a patch on the lamp');
});
test('state game: every trap counts as broken',()=>{
 const g=GAMES.state;assert.ok(g,'add games/state.js');const traps=new Set();
 for(const [n,j] of g.jobs.entries())walk(g,j,run=>{
  if(run.i>=j.requests.length)return;
  for(const o of choices(g,j,run).filter(o=>o.broke)){
   const after=play(run,o);assert.equal(after.broke,run.broke+1);assert.ok(!passed(g,j,after));
   traps.add(`job ${n+1}, request ${run.i+1}, ${run.s.tidy?'State':'patching'}: ${effort(after)-effort(run)}`);
  }
 });
 assert.deepEqual([...traps].sort(),['job 1, request 2, patching: 17','job 1, request 8, State: 5']);
});
test('state game: the lines quoted in each detail add up to the lines charged',()=>{
 const g=GAMES.state;assert.ok(g,'add games/state.js');let seen=0;
 for(const j of g.jobs)walk(g,j,run=>{
  if(run.i>=j.requests.length)return;
  for(const o of choices(g,j,run)){assert.equal(quoted(o.detail),o.lines,o.detail);seen++}
 });
 assert.ok(seen>100);
});

test('factory method quiz: stops before the replacement is made, and asks what Mia gets',()=>{
 const l=LESSONS['factory-method'];assert.ok(l,'add patterns/factory-method.js');const {quiz:q,cues,still,chapters,end,caps}=l;
 assert.ok(still<q.at,'with reduced motion the lesson opens on this frame, so it mustn’t show the answer');
 assert.equal(q.at,24.5);assert.deepEqual([...q.options],['A new electric car','A wind-up car','A robot','Nothing, it crashes']);assert.equal(q.answer,1);
 assert.equal(q.text,'Mia’s electric car breaks, and she sends it back. What will she get?');
 assert.equal(q.hint,'Which line in replace() makes the toy, and was it edited?');
 assert.ok(q.right&&q.wrong);
 const then=cues.filter(([at])=>at<=q.at).pop()[1];
 assert.ok(!then.on?.length,'nothing is running when it stops');
 assert.deepEqual([...then.show],['robot','eo','es'],'the edits for change 2 are on show');
 assert.ok(cues.find(([at])=>at>q.at)[1].on.includes('a-r'),'replace() runs straight after');
 assert.ok(caps.filter(([at])=>at<=q.at&&at>=12).every(([,c])=>!/wind-up|replace\(\)|missed|forg[eo]t/i.test(c)),'no caption gives the answer away');
 assert.ok(!cues.filter(([at])=>at<=q.at).some(([,c])=>/replace|miss/i.test(c.touch||'')),'nor does a note under the code');
 const below=[...l.compare.flat(),l.use,l.skip,l.watch,...Object.values(l.note),l.next.title,l.next.text].join(' ');
 assert.doesNotMatch(below,/wind-up/i,'nor does the text below the animation');
 assert.deepEqual([...chapters.map(c=>c[0]),end],[0,12,32,45,62,62]);
});
test('factory method: each change stays marked, with its note, for at least 2 seconds',()=>{
 const l=LESSONS['factory-method'];assert.ok(l,'add patterns/factory-method.js');const {cues,caps}=l;
 const live=cues.filter(([at],i)=>cues[i+1]?.[0]!==at),marks=[];
 live.forEach(([at,c],i)=>{
  if(!c.edit)return;
  const key=c.edit+c.touch,last=marks.at(-1),end=live[i+1][0],ran=!!c.on?.length;
  if(last?.key==key&&last.end==at)Object.assign(last,{end,ran:last.ran||ran});else marks.push({key,from:at,end,ran,touch:c.touch});
 });
 assert.equal(marks.length,4);
 for(const m of marks){
  assert.ok(m.end-m.from>1.999,`marked from ${m.from} only until ${m.end}`);assert.ok(m.touch);assert.ok(m.ran);
  assert.ok(caps.some(([at,c])=>c.startsWith('Change')&&at<=m.from&&m.from-at<2),`no caption announces the change at ${m.from}`);
 }
});
test('factory method: the code lines are short enough for the panel',()=>{
 const l=LESSONS['factory-method'];assert.ok(l,'add patterns/factory-method.js');
 for(const v of ['bad','good'])for(const [lang,src] of Object.entries(l.code[v]))for(const line of src.split('\n')){
  const text=line.split('§')[0].trimEnd();assert.ok(text.length<=48,`${v} ${lang}: ${text}`);
 }
});

test('factory method game, job 1: the growing toy factory',()=>{
 const g=GAMES['factory-method'];assert.ok(g,'add games/factory-method.js');const [a]=g.jobs;
 assert.equal(a.slack,14);assert.equal(g.core,'Factory');
 assert.deepEqual([...a.requests.map(q=>q.day)],['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday','Next Monday']);
 assert.ok(a.requests.every(q=>q.text.startsWith('“')&&q.text.endsWith('”')&&q.hint));
 assert.deepEqual([...g.nodes(a.start)],['Car','Robot']);
 assert.deepEqual([...each(g,a,false)],[12,12,10,16,16,4,20,16]);
 assert.deepEqual([...each(g,a,true)],[7,4,8,16,5,4,8,4]);
 assert.equal(effort(patchAll(g,a)),106);assert.equal(effort(refactorFirst(g,a)),80);assert.equal(effort(best(g,a)),80);assert.equal(target(g,a),94);
 assert.equal(patchAll(g,a).patches,8);
 // the split between lines and re-tests, which the ending quotes
 assert.deepEqual([refactorFirst(g,a).lines,refactorFirst(g,a).tests],[42,38]);
 assert.deepEqual([patchAll(g,a).lines,patchAll(g,a).tests],[30,76]);
 assert.deepEqual([1,2,3].map(k=>[effort(refactorAt(g,a,k)),passed(g,a,refactorAt(g,a,k))]),[[80,true],[92,true],[100,false]]);
 // the refactor costs more the longer it is left: lines, then a re-test of every toy in every job
 let r=newRun(a);const cost=[];
 for(const q of a.requests){
  const o=choices(g,a,r).find(o=>o.refactor);cost.push([o.lines,o.tests]);
  r=play(r,choices(g,a,r).filter(o=>!o.refactor&&!o.broke)[0]);
 }
 assert.deepEqual(cost,[[18,6],[22,9],[22,9],[24,12],[24,12],[24,12],[24,12],[28,16]]);
 assert.deepEqual([...g.nodes(r.s)],['E-car','Robot 2','Train']);
 });
// The two routes the game doesn't offer, one shared makeToy(kind) function moved to at the start, costed by the
// game's own rules. The requests are followed along the Factory Method route, which shows what each one changes.
const shared=(g,job,table)=>{
 let run=newRun(job);const P=job.start.jobs.length,K=job.start.toys.length;
 run=play(run,choices(g,job,run).find(o=>o.refactor));
 // a line in each job, then the function: a chain of ifs (K + 2), or a table (K + 2) and a 1-line makeToy()
 let lines=P+K+2+(table?1:0),tests=P*K;
 for(const q of job.requests){
  const before=run.s,o=choices(g,job,run).find(o=>!o.refactor&&!o.broke),after=(run=play(run,o)).s;
  if(String(after.toys)==String(before.toys)){lines+=o.lines;tests+=o.tests;continue}   // inside the jobs
  lines++;                                                                             // a toy: one line
  // in a table only that toy is tested, in every job. In a chain of ifs every toy goes through the edit.
  tests+=table?(after.toys.length<before.toys.length?0:after.jobs.length):after.jobs.length*after.toys.length;
 }
 return{lines,tests};
};
test('factory method game, job 1: the ending gives all three totals and says the lookup table is cheapest',()=>{
 const g=GAMES['factory-method'],[a]=g.jobs;
 const chain=shared(g,a,false),table=shared(g,a,true),pattern=refactorFirst(g,a);
 assert.deepEqual([chain.lines,chain.tests],[22,82]);
 assert.deepEqual([table.lines,table.tests],[23,38]);
 assert.deepEqual([effort(chain),effort(pattern),effort(table)],[104,80,61]);
 assert.match(a.moral,new RegExp(`\\b${effort(chain)} as a chain of ifs`));
 assert.match(a.moral,new RegExp(`\\b${effort(table)} if it looks the class up in a table`));
 assert.match(a.moral,new RegExp(`Factory Method costs ${effort(pattern)}\\b`));
 assert.match(a.moral,/lookup table is cheapest here/);
 assert.match(a.moral,/own steps/);assert.match(a.moral,/other people’s code must add new kinds/);
 // nothing in the lesson may recommend the pattern for what the table does as well
 const l=LESSONS['factory-method'];
 assert.match(l.use,/own steps/);assert.match(l.use,/other people’s code/);
 assert.match(l.caps.find(c=>c[0]==39)[1],/own steps/);
});
test('factory method game, job 2: the kite stall',()=>{
 const g=GAMES['factory-method'];assert.ok(g,'add games/factory-method.js');const [,b]=g.jobs;
 assert.equal(b.slack,4);assert.equal(b.core,'Stall');
 assert.deepEqual([...g.nodes(b.start)],['Kite']);
 assert.deepEqual([...each(g,b,false)],[2,0,2]);assert.deepEqual([...each(g,b,true)],[2,0,2]);
 const o=choices(g,b,newRun(b)).find(o=>o.refactor);assert.deepEqual([o.lines,o.tests],[6,1]);
 assert.equal(effort(patchAll(g,b)),4);assert.equal(effort(refactorFirst(g,b)),11);assert.equal(target(g,b),8);
 assert.match(b.moral,/plain new is right/);
});
test('factory method game: every trap counts as broken',()=>{
 const g=GAMES['factory-method'];assert.ok(g,'add games/factory-method.js');const traps=new Set();
 for(const [n,j] of g.jobs.entries())walk(g,j,run=>{
  if(run.i>=j.requests.length)return;
  for(const o of choices(g,j,run).filter(o=>o.broke)){
   const after=play(run,o);assert.equal(after.broke,run.broke+1);assert.ok(!passed(g,j,after));
   traps.add(`job ${n+1}, request ${run.i+1}, ${run.s.tidy?'Factory Method':'patching'}: ${effort(after)-effort(run)}`);
  }
 });
 assert.deepEqual([...traps].sort(),['job 1, request 1, Factory Method: 7','job 1, request 2, patching: 12']);
});
test('factory method game: the lines quoted in each detail add up to the lines charged',()=>{
 const g=GAMES['factory-method'];assert.ok(g,'add games/factory-method.js');let seen=0;
 for(const j of g.jobs)walk(g,j,run=>{
  if(run.i>=j.requests.length)return;
  for(const o of choices(g,j,run)){assert.equal(quoted(o.detail),o.lines,o.detail);seen++}
 });
 assert.ok(seen>100);
});

// The Factory Method sandbox without a browser. Groups, in order: version, toy, the three switches, the one switch.
const workshop=()=>{
 const p=page('patterns/factory-method.js'),groups=[];
 p.groups=groups;p.matchMedia=()=>({matches:false});
 p.run("choice=(box,title,o,get,pick)=>{groups.push({pick,get})};actions=(box,title,o,pick)=>{this.job=pick};cur=LESSONS['factory-method'];cur.lab.init()");
 const lab=p.run('cur.lab');
 const [version,toy,three,one]=groups;
 return{p,lab,version:version.pick,toy:toy.pick,three:three.pick,one:one.pick,job:j=>p.job(j),red:()=>lab.frame(5).bad>0};
};
test('factory method sandbox: there is always something to say, and every highlight is on screen',()=>{
 const w=workshop();let seed=11;const random=n=>(seed=seed*16807%2147483647)%n;
 for(let i=0;i<300;i++){
  const k=random(9);
  if(k<3)w.job(k);else if(k==3)w.version(random(2));else if(k==4)w.toy(random(2));else if(k==5)w.one(0);else w.three(k-6);
  assert.ok(w.lab.say());assert.doesNotMatch(w.lab.say(),/undefined|null|NaN/);
  assert.deepEqual([...missing(w.p,w.lab.cue())],[]);
 }
});
test('factory method sandbox: red only when a job hands out the old car after cars went electric elsewhere',()=>{
 for(const e of [0,1,2,3,4,5,6,7])for(const j of [0,1,2])for(const toy of [0,1]){
  const w=workshop();w.toy(toy);[0,1,2].forEach(i=>{if(e>>i&1)w.three(i)});w.job(j);
  const wrong=!toy&&e>0&&!(e>>j&1),at=`switches ${e}, job ${j}, toy ${toy}`;
  assert.equal(w.red(),wrong,at);assert.equal(/^Wrong car/.test(w.lab.say()),wrong,at);
 }
 for(const on of [0,1])for(const j of [0,1,2])for(const toy of [0,1]){
  const w=workshop();w.version(1);w.toy(toy);if(on)w.one(0);w.job(j);assert.ok(!w.red());
 }
});

// The picture without a browser: every node under another, and the groups that hold a given word
const all=e=>[e,...e.children.flatMap(all)];
// placed groups holding the word, leaving out the one that holds the whole picture
const groups=(svg,word)=>all(svg.children[0]).slice(1).filter(e=>e.attrs.transform!=null&&all(e).some(c=>word.test(c.textContent)));
const at=e=>e.attrs.transform.match(/translate\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);
const shown=e=>e.attrs.opacity!='0';

test('factory method sandbox: the wrong car badge sits on the bench of the job that made it',()=>{
 for(const narrow of [false,true])for(const job of [0,1,2])for(const before of [null,(job+1)%3]){
  const w=workshop(),lesson=w.p.run("LESSONS['factory-method']"),svg=w.p.document.createElementNS(null,'svg');
  lesson.build(svg,narrow);
  w.three((job+1)%3);                                                     // cars go electric in another job
  if(before!=null)w.job(before);
  w.job(job);assert.ok(w.red());lesson.draw(w.lab.frame(5));
  const badges=groups(svg,/wrong/).filter(shown),where=`${narrow?'narrow':'wide'}, job ${job}, after ${before}`;
  assert.equal(badges.length,1,where);
  const [x,y]=at(badges[0]);
  // benches: side by side when wide, one above the other when narrow
  const bench=narrow?Math.floor((y-10)/134):Math.floor((x-18)/314);
  assert.equal(bench,job,`${where}: badge at ${x} ${y}`);
 }
});
test('factory method sandbox: choosing a toy clears the red page and the badge, as the other settings do',()=>{
 for(const toy of [0,1]){
  const w=workshop(),lesson=w.p.run("LESSONS['factory-method']"),svg=w.p.document.createElementNS(null,'svg');
  lesson.build(svg,false);
  w.three(1);w.job(0);assert.ok(w.red());
  w.toy(toy);lesson.draw(w.lab.frame(5));
  assert.ok(!w.red());assert.equal(groups(svg,/wrong/).filter(shown).length,0);assert.doesNotMatch(w.lab.say(),/^Wrong car/);
  assert.equal(w.lab.cue().on.length,0);
 }
});
test('factory method: "Same changes again" runs all three jobs for robots, each with its own highlight',()=>{
 const {cues,caps}=LESSONS['factory-method'];
 const ran=cues.filter(([at])=>at>=45&&at<51).flatMap(([,c])=>c.on||[]);
 for(const tag of ['a-o-bot','a-r-bot','a-s-bot'])assert.ok(ran.includes(tag),`${tag} never runs before change 2`);
 assert.ok(caps.some(([at])=>at==51),'change 2 still has its caption');
});
test('factory method: the two factories never touch, resting, plugged in or swapping places',()=>{
 for(const narrow of [false,true]){
  const p=page('patterns/factory-method.js'),lesson=p.run("LESSONS['factory-method']"),svg=p.document.createElementNS(null,'svg');
  lesson.build(svg,narrow);lesson.draw(lesson.frame(50));              // placed, so they can be found
  const plug=word=>groups(svg,word).filter(e=>e.children.some(c=>word.test(c.textContent)))[0];
  const car=plug(/^CarFactory$/),bot=plug(/^RobotFactory$/);assert.ok(car&&bot);
  // a factory's box with its two prongs on top, and the outline round it
  const box=e=>{const [x,y]=at(e),r=e.children.filter(c=>c.tag=='rect').at(-1),w=+r.attrs.width/2+2,h=+r.attrs.height/2;
   return{l:x-w,r:x+w,t:y-h-14,b:y+h+2}};
  const size=+svg.attrs.viewBox.split(' ')[2],height=+svg.attrs.viewBox.split(' ')[3];
  for(let t=45.6;t<62;t+=.02){
   lesson.draw(lesson.frame(t));if(!shown(bot))continue;
   const a=box(car),b=box(bot),gap=Math.max(b.l-a.r,a.l-b.r,b.t-a.b,a.t-b.b),where=`${narrow?'narrow':'wide'} at ${t.toFixed(2)}`;
   assert.ok(gap>=8,`${where}: gap ${gap.toFixed(1)}`);
   for(const q of [a,b])assert.ok(q.l>=0&&q.r<=size&&q.b<=height,`${where}: cut off`);
  }
 }
});
test('factory method: the notes say what passing the class in needs, and the lesson doesn’t claim too much',()=>{
 const l=LESSONS['factory-method'];
 assert.match(l.note.js,/constructor/);assert.match(l.note.js,/new this\.Toy\(\)/);
 assert.match(l.note.py,/__init__/);
 assert.match(l.watch,/choose which factory/);
 const said=[...l.caps.map(c=>c[1]),...l.compare.flat(),...l.cues.map(([,c])=>c.touch||'')].join(' ');
 assert.doesNotMatch(said,/nothing else is edited|no existing code is edited/i,'something still has to choose the factory');
});

test('the next step is shown with the tips only for a lesson that has one',()=>{
 assert.ok(LESSONS['factory-method'].next?.title.includes('Abstract Factory'));
 for(const id of ['observer','strategy','state'])assert.equal(LESSONS[id].next,undefined,id);
});

// The names a cue highlights that no line on screen carries, in any language
const missing=(p,cue)=>['js','ts','py'].flatMap(lang=>{
 p.cue=cue;const tags=new Set(p.run(`lang='${lang}';codeLines(cue)`).flatMap(l=>l.tags||[]));
 return[...cue.on||[],...cue.edit||[]].filter(n=>!tags.has(n)).map(n=>`${lang}: ${n}`);
});
test('every cue highlights lines that are on screen, in every language',()=>{
 for(const id of Object.keys(LESSONS)){
  const p=page(`patterns/${id}.js`);
  for(const [at,cue] of p.run(`cur=LESSONS['${id}'];cur.cues`))assert.deepEqual([...missing(p,cue)],[],`${id} at ${at}`);
 }
});

test('state: each change stays marked, with its note, for at least 2 seconds',()=>{
 const {cues,caps}=LESSONS.state;
 const live=cues.filter(([at],i)=>cues[i+1]?.[0]!==at);          // of two at the same moment, the later one shows
 const marks=[];
 live.forEach(([at,c],i)=>{
  if(!c.edit)return;
  const key=c.edit+c.touch,last=marks.at(-1),end=live[i+1][0],ran=!!c.on?.length;
  if(last?.key==key&&last.end==at)Object.assign(last,{end,ran:last.ran||ran});else marks.push({key,from:at,end,ran,touch:c.touch});
 });
 assert.equal(marks.length,4);
 for(const m of marks){
  assert.ok(m.end-m.from>1.999,`marked from ${m.from} only until ${m.end}`);assert.ok(m.touch);
  assert.ok(m.ran,`the first call runs while the change at ${m.from} is still marked`);
  assert.ok(caps.some(([at,c])=>c.startsWith('Change')&&at<=m.from&&m.from-at<2),`no caption announces the change at ${m.from}`);
 }
});

// The State sandbox without a browser: pick a version, then call 'p', 't', 'h' or 'r'
const sandbox=()=>{
 const p=page('patterns/state.js');
 p.run("choice=(box,title,o,get,pick)=>{this.version=pick};actions=(box,title,o,pick)=>{this.call=pick};cur=LESSONS.state;cur.lab.init()");
 const lab=p.run('cur.lab');
 return{p,lab,version:p.version,call:k=>p.call('pthr'.indexOf(k))};
};
test('state sandbox: there is always something to say, and every highlight is on screen',()=>{
 const {p,lab,version,call}=sandbox();let seed=11;const random=n=>(seed=seed*16807%2147483647)%n;
 for(const good of [0,1])for(let i=0;i<50;i++){
  version(good);assert.ok(lab.say());
  let done='';
  for(let j=0;j<12;j++){
   const k='ptttphr'[random(7)];done+=k;call(k);const at=`${good?'State':'flags'} ${done}`;
   assert.ok(lab.say(),at);assert.doesNotMatch(lab.say(),/undefined|moved (\w+) to \1\b/,at);
   assert.deepEqual([...missing(p,lab.cue())],[],at);
  }
 }
});
test('state sandbox: letting an ambulance pass when none was held says so',()=>{
 const {lab,version,call}=sandbox();
 version(1);call('r');
 assert.equal(lab.say(),'release() set the crossing to Cars, though no ambulance was held. State didn’t check.');
 version(1);call('p');call('r');assert.match(lab.say(),/moved Requested to Cars/);
});

test('state: the ring names one move from Walk to Cars until Flashing comes between them',()=>{
 for(const narrow of [false,true]){
  const p=page('patterns/state.js'),lesson=p.run('LESSONS.state'),svg=p.document.createElementNS(null,'svg');
  lesson.build(svg,narrow);
  const all=e=>[e,...e.children.flatMap(all)];
  const ticks=t=>{lesson.draw(lesson.frame(t));return all(svg).filter(e=>e.textContent=='tick'&&e.attrs.opacity!='0').length};
  assert.equal(ticks(40),2);assert.equal(ticks(50),3);assert.equal(ticks(35),2);
 }
});

test('state game: the picture is a Crossing in job 1 and a Lamp in job 2',()=>{
 const p=page('js/rules.js','js/game.js','games/state.js');
 for(const [j,name] of [[0,'Crossing'],[1,'Lamp']]){
  p.run(`G={game:GAMES.state,j:${j},run:newRun(GAMES.state.jobs[${j}])};scene()`);
  const art=p.document.getElementById('sceneart');
  assert.ok(art.attrs['aria-label'].startsWith(name+' with '),art.attrs['aria-label']);
  const all=e=>[e,...e.children.flatMap(all)];
  assert.ok(all(art).some(e=>e.textContent==name),name);
 }
});

// WebKit drops a click if the pressed button's text is replaced between mouse down and mouse up
test('the Play button is written only when its label changes, so Pause can be clicked',()=>{
 const p=page();
 p.run("paint=()=>{};cur={frame(){},end:20,chapters:[[0,'One'],[10,'Two']],caps:[[0,'']],cues:[[0,{}]]};playing=true");
 const button=p.document.getElementById('play');
 p.run('for(let i=1;i<=60;i++)loop(i*16)');
 assert.equal(button.textContent,'Pause');assert.equal(button.writes,1);
 p.run('playing=false;label()');assert.equal(button.textContent,'Play');assert.equal(button.writes,2);
 const at=p.run('t');p.run('for(let i=61;i<=70;i++)loop(i*16)');assert.equal(p.run('t'),at);
});

test('the sandbox caption is written only when it changes',()=>{
 const p=page();p.words='One';
 p.run('paint=()=>{};inLab=true;cur={lab:{frame(){},cue(){},say:()=>words}}');
 const cap=p.document.getElementById('cap');
 p.run('loop(0);loop(16);loop(32)');assert.equal(cap.writes,1);
 p.words='Two';p.run('loop(48);loop(64)');assert.equal(cap.writes,2);assert.equal(cap.textContent,'Two');
});

// The player for one lesson without a browser, with nothing painted
const player=id=>{
 const p=page('js/progress.js',`patterns/${id}.js`);
 p.run(`GAMES={};paint=()=>{};cur=Object.assign({},LESSONS['${id}'],{lab:{init(){},frame(){},cue(){},say(){}}});cur.build(document.createElementNS(null,'svg'),false);steps=stepsOf(cur);go(0,false)`);
 const at=()=>p.run('t');
 return{p,at,steps:[...p.run('steps')],lesson:p.run('cur'),step:d=>{p.run(`step(${d})`);return at()},
  seek:x=>p.run(`seekTo(${x})`),asking:()=>p.run('asking'),lab:()=>p.run('inLab'),playing:()=>p.run('playing'),
  has:goal=>p.run(`has('${id}','${goal}')`),win:goal=>p.run(`win('${id}','${goal}')`),
  prevOff:()=>p.document.getElementById('prevstep').getAttribute('aria-disabled')};
};
const near=(a,b)=>Math.abs(a-b)<1e-6;

for(const id of Object.keys(LESSONS)){
 test(`${id} steps: in order, covering each highlight, each chapter end and every caption`,t=>{
  const {steps,lesson:{cues,caps,chapters,end}}=player(id);
  t.diagnostic(steps.map(s=>s.toFixed(2)).join(' '));
  assert.ok(steps.every((s,i)=>s>(steps[i-1]??0)&&s<end),'ordered, inside the lesson');
  const live=cues.filter(([at],i)=>cues[i+1]?.[0]!==at);
  let from=0;
  for(const [i,[at,c]] of live.entries()){
   const next=live[i+1]?.[0]??end;
   if(!c.on?.length&&!c.edit)continue;
   const k=steps.findIndex((s,j)=>j>=from&&s>=at&&s<next);
   assert.ok(k>=0||JSON.stringify(live[i+1]?.[1])===JSON.stringify(c),`no stop for the cue at ${at}`);
   if(k>=0)from=k;
  }
  for(const e of chapters.slice(1).map(c=>c[0]))assert.ok(steps.some(s=>s>e-.62&&s<e),`no stop at the chapter end ${e}`);
  assert.ok(near(steps.at(-1),end-.01));
  for(const [i,[at]] of caps.entries())assert.ok(steps.some(s=>s>=at&&s<(caps[i+1]?.[0]??end)),`the caption at ${at} is never seen`);
 });

 test(`${id} stepping: forward and back through every stop, the finish star, then Try it`,()=>{
  const l=player(id);l.win('predict');
  assert.equal(l.prevOff(),'true');assert.equal(l.step(-1),0);
  const ends=l.lesson.chapters.slice(1).map(c=>c[0]),button=l.p.document.getElementById('play');
  let offered=0;
  for(const s of l.steps){assert.ok(!l.has('finish')||near(s,l.steps.at(-1)));assert.equal(l.step(1),s);assert.equal(l.prevOff(),'false');
   if(button.textContent.startsWith('Next: ')){assert.ok(ends.some(e=>s<e&&s>e-.62));offered++}}
  assert.equal(offered,ends.length,'Play offers the next chapter at every chapter end');
  assert.ok(l.has('finish'));assert.ok(!l.lab());
  for(const s of [...l.steps.slice(0,-1).reverse(),0])assert.equal(l.step(-1),s);
  assert.equal(l.prevOff(),'true');
  for(const s of l.steps)l.step(1);
  l.step(1);assert.ok(l.lab(),'next after the last stop opens Try it');
 });

 test(`${id} stepping: it stops to ask before the answer shows, until the star is won`,()=>{
  const l=player(id),q=l.lesson.quiz,seen=[];
  while(!l.asking()&&!l.lab()){seen.push(l.at());l.step(1)}
  assert.ok(l.asking());assert.equal(l.at(),q.at);assert.ok(seen.every(s=>s<q.at));assert.equal(l.playing(),false);
  // skipped, then round again: it asks again, as playing does
  l.seek(seen.at(-1));assert.ok(!l.asking());l.step(1);assert.ok(l.asking());
  // dragging past doesn't ask
  l.seek(q.at+1);assert.ok(!l.asking());assert.equal(l.at(),q.at+1);
  l.win('predict');l.seek(seen.at(-1));l.step(1);assert.ok(!l.asking());assert.equal(l.at(),l.steps.find(s=>s>seen.at(-1)));
 });
}

// What the screenshots showed: frames caught while the next thing was arriving
test('a step never rests while a chapter clears the stage or a caption moves on',()=>{
 const has=(steps,t)=>steps.some(s=>near(s,t));
 const o=player('observer'),failed=o.lesson.frame(o.steps.filter(s=>s<31).at(-1));
 assert.equal(failed.bad,1);assert.equal(failed.cross,1);
 const s=player('strategy'),shop=s.lesson.frame(s.steps.filter(x=>x<32).at(-1));
 assert.equal(shop.good,0);assert.equal(shop.bad,1);
 assert.ok(has(s.steps,50.99),'before the caption for change 2, while Bike is highlighted');
 const c=player('state').steps;
 assert.ok(has(c,20.59),'before the caption for change 2');
 assert.ok(!has(c,13.59)&&!has(c,45.59),'no second stop on the last chapter’s highlight under the next one’s caption');
});

test('stepping from the middle of a step finishes it, or goes back to the last stop before',()=>{
 const l=player('observer');
 l.seek(5.5);assert.ok(near(l.step(1),6.29));l.seek(5.5);assert.ok(near(l.step(-1),4.79));
});

// The quiz appears where the step buttons were, under a pointer that may still be clicking
test('a quick second click on a step button can’t answer or skip the quiz',()=>{
 const l=player('observer');while(!l.asking())l.step(1);
 const [,options,line]=l.p.document.getElementById('ask').children,skip=line.children.at(-1),answer=options.children[0];
 l.p.clock=200;answer.onclick();skip.onclick();assert.ok(l.asking());assert.ok(!answer.disabled);
 l.p.clock=700;skip.onclick();assert.ok(!l.asking());
});

test('stepping while playing pauses first, and Play carries on from there',()=>{
 const l=player('observer');
 l.p.run('go(5.5,true)');l.p.run('loop(100)');assert.ok(l.playing());
 const s=l.step(1);assert.equal(l.playing(),false);assert.equal(l.p.document.getElementById('play').textContent,'Play');
 l.p.run('loop(200)');assert.equal(l.at(),s);
 l.p.run('go(t,true);loop(300)');assert.ok(l.at()>s&&l.at()<s+.2);
 l.seek(10.99);assert.equal(l.p.document.getElementById('play').textContent,'Next: What goes wrong');
});

// Play the animation from x until it stops by itself
const playFrom=(l,x)=>{l.p.clock=0;l.p.run(`go(${x},true)`);for(let ms=100;l.playing()&&ms<1e5;ms+=100)l.p.run(`loop(${ms})`);return l.at()};
for(const id of Object.keys(LESSONS))test(`${id}: Play stops where the step buttons do at each chapter end`,()=>{
 const l=player(id);l.win('predict');                                // so the quiz doesn't interrupt
 const {chapters}=l.lesson,button=l.p.document.getElementById('play');
 for(const [i,[end,next]] of chapters.slice(1).entries()){
  const stop=l.steps.filter(s=>s<end).pop();
  assert.ok(near(playFrom(l,chapters[i][0]),stop),`Play stopped at ${l.at()}, the steps at ${stop}`);
  assert.equal(button.textContent,'Next: '+next);
  // dragged or paused after the stop, there is nothing left worth playing
  for(const x of [stop,(stop+end)/2,end-.01]){l.seek(x);assert.equal(button.textContent,'Next: '+next,`at ${x}`)}
  l.seek(stop-.1);assert.equal(button.textContent,'Play');
 }
 assert.ok(l.has('finish'));
});

test('a highlight that starts just before a chapter ends is still played and stepped to',()=>{
 const p=page('js/progress.js');
 p.run("GAMES={};paint=()=>{};cur={id:'x',frame(){},end:20,chapters:[[0,'One'],[10,'Two'],[20,'Try it']],caps:[[0,'']],cues:[[0,{}],[9.7,{on:['a']}]]}");
 assert.ok(near(p.run('stepsOf(cur)[0]'),9.69));assert.ok(near(p.run('stepsOf(cur)[1]'),9.99));
 p.run('go(0,true);for(let ms=100;playing;ms+=100)loop(ms)');
 assert.ok(near(p.run('t'),9.99));assert.equal(p.document.getElementById('play').textContent,'Next: Two');
});

// A highlighted line: running (yellow) unless it says it was edited (pink)
const run=(top,height=20)=>({top,bottom:top+height,on:true}),edited=top=>({top,bottom:top+20,on:false});
test('the code panel scrolls only as far as it has to, to show the highlighted lines',()=>{
 const f=page().run('scrollFor');        // (highlighted lines, scrolled to, panel height, furthest it scrolls)
 assert.equal(f([run(300)],200,400,1000),200,'comfortably in view, so it stays');
 assert.equal(f([run(0)],0,400,1000),0,'no room to ask for above the first line');
 assert.equal(f([run(1380)],1000,400,1000),1000,'nor below the last');
 assert.equal(f([run(600,40)],0,400,1000),480,'further down: a third of the spare room goes above');
 assert.equal(f([run(300)],600,400,1000),300-380/3,'back up');
 for(const [top,height] of [[580,40],[180,40],[590,20]])assert.notEqual(f([run(top,height)],200,400,1000),200,`${top} is at an edge, or past it`);
 assert.equal(f([run(300,390)],0,400,1000),295,'only just fits, so it all shows');
 assert.equal(f([run(300,600)],0,400,1000),256,'more than fits, so its start shows');
 assert.equal(f([run(300,600)],256,400,1000),256);
 assert.equal(f([run(980)],0,400,600),600,'never past the end');
 assert.equal(f([run(300)],0,400,0),0,'nothing to scroll');
 assert.equal(f([edited(300),run(500)],0,400,1000),240,'all of them fit, so all show');
});
test('when the highlighted lines can’t all fit, what is running comes first',()=>{
 const f=page().run('scrollFor');
 assert.equal(f([edited(0),run(800),run(820)],0,400,1000),680,'the running lines, not the edit above them');
 assert.equal(f([edited(0),edited(600),run(800),edited(1300)],0,1000/2.5,2000),540,'and the edit near them that fits too');
 assert.equal(f([edited(200),run(500),run(800)],0,400,1000),460,'running lines stay together before an edit joins them');
 assert.equal(f([run(300),run(1200)],900,400,2000),300-380/3,'running lines too far apart: the first');
 assert.equal(f([edited(500),edited(1300)],0,400,2000),500-380/3,'nothing running: the first edit');
});

// Before any scrolling the panel starts below the header, and its end and note have to be on screen
test('the panel is told how much of the page is above it, wherever the page is scrolled to',()=>{
 const p=page(),play=p.document.querySelector('.play'),set={};
 play.style.setProperty=(k,v)=>{set[k]=v};play.getBoundingClientRect=()=>({top:125});p.scrollY=100;
 p.run('fit()');assert.deepEqual(set,{'--above':'225px'});
});

// The code panel without a browser: 20px lines in a panel 200px high
const panel=(reduced=false)=>{
 const p=page(),code=p.document.getElementById('code'),moves=[];
 p.matchMedia=()=>({matches:reduced});
 Object.assign(code,{clientHeight:200,scrollTop:0,scrollTo({top,behavior}){code.scrollTop=top;moves.push([top,behavior])},
  replaceChildren(box){code.children=[box];box.children.forEach((s,i)=>Object.assign(s,{offsetTop:i*20,offsetHeight:20}));code.scrollHeight=box.children.length*20}});
 const lines=Array.from({length:60},(_,i)=>`line ${i} § l${i}`).join('\n');
 p.lines=lines;p.run("cur={id:'x',code:{a:{js:lines,py:lines},b:{js:lines,py:lines}}}");
 const show=cue=>{p.cue=cue;p.run('showCode(cue)');return moves.splice(0)};
 return{p,code,moves,show};
};
test('the code panel follows the highlight, and leaves reading by hand alone until it changes',()=>{
 const {code,show}=panel();
 assert.deepEqual(show({code:'a',on:['l40']}).map(m=>m[1]),['smooth']);
 const at=code.scrollTop;assert.ok(at<800&&at+200>820,'line 40 shows');
 code.scrollTop=0;
 assert.deepEqual(show({code:'a',on:['l40'],touch:'A note'}),[],'same highlight');
 assert.equal(code.scrollTop,0);
 show({code:'a'});assert.equal(code.scrollTop,0,'nothing highlighted');
 show({code:'a',on:['l40']});assert.equal(code.scrollTop,at,'highlighted again');
 const shows=i=>code.scrollTop<=i*20&&code.scrollTop+200>=i*20+20;
 show({code:'a',edit:['l2'],on:['l50']});assert.ok(shows(50)&&!shows(2),'too far apart to fit, so the running line shows');
 show({code:'a',edit:['l50'],on:['l2']});assert.ok(shows(2),'the same lines, but now the other one is running');
 show({code:'a',edit:['l46'],on:['l50']});assert.ok(shows(46)&&shows(50),'near enough for both');
 show({code:'a',on:['l40']});show({code:'b'});assert.equal(code.scrollTop,0,'other code starts at its top');
});
// A sideways scroll bar, or a longer note, takes height from the panel while the same lines stay highlighted
test('the code panel looks again when it loses height, even if the highlight is the same',()=>{
 const {code,show}=panel(),shows=i=>code.scrollTop<=i*20&&code.scrollTop+code.clientHeight>=i*20+20;
 show({code:'a',on:['l20','l27']});assert.ok(shows(20)&&shows(27));
 code.clientHeight=176;show({code:'a',on:['l20','l27'],touch:'A note'});assert.ok(shows(20)&&shows(27),'the last one isn’t left under the bar');
});
test('the code panel jumps without animation when motion is reduced, and follows a change of language',()=>{
 const {p,code,show,moves}=panel(true);
 assert.deepEqual(show({code:'a',on:['l40']}).map(m=>m[1]),['auto']);
 code.scrollTop=0;p.run("lang='py';showCode(cue)");assert.equal(moves.length,1);assert.ok(code.scrollTop>600);
 // after the window changes size, it looks again
 code.scrollTop=0;p.run('follow(cue,true)');assert.ok(code.scrollTop>600);
});
