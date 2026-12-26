import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
import {root,read,site} from './load.mjs';
const {CATALOG,LEVELS,LESSONS,GAMES,best,patchAll,refactorFirst,passed,effort,target,newRun,choices,play}=site;

test('the levels list every pattern once',()=>assert.deepEqual([...LEVELS.flatMap(l=>[...l.ids])].sort(),[...CATALOG.map(c=>c.id)].sort()));
for(const c of CATALOG.filter(c=>c.ready)){
 test(`${c.id} has a lesson, a page and all three languages`,()=>{
  const l=LESSONS[c.id];assert.ok(l);assert.ok(fs.existsSync(path.join(root,c.id,'index.html')),'run npm run pages');
  assert.ok(read(`${c.id}/index.html`).includes(`data-pattern="${c.id}"`));
  for(const lang of ['js','ts','py']){assert.ok(l.code.bad[lang]);assert.ok(l.code.good[lang]);assert.ok(l.note[lang])}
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
 assert.deepEqual([...each(g,a,true)],[5,2,9,7,2,7,2,5]);
 assert.equal(effort(patchAll(g,a)),69);assert.equal(effort(refactorFirst(g,a)),57);assert.equal(effort(best(g,a)),57);assert.equal(target(g,a),65);
 assert.deepEqual([1,2,3,4].map(k=>[effort(refactorAt(g,a,k)),passed(g,a,refactorAt(g,a,k))]),[[57,true],[62,true],[64,true],[77,false]]);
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
   traps.add(`job ${n+1}, request ${run.i+1}, ${run.s.tidy?'Strategy':'patching'}`);
  }
 });
 assert.deepEqual([...traps].sort(),['job 1, request 2, Strategy','job 1, request 2, patching','job 1, request 8, patching']);
});
