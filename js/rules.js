// The rules of "Survive the change requests". No page code here, so the tests can run it directly.
// Effort = lines changed + things to re-test. Each pattern's jobs live in games/.
// A game also draws its own picture: nodes(state) lists the labels around the core,
// and mark(box) draws what the core looks like once refactored.
const GAMES={};
const addGame=(id,g)=>GAMES[id]=g;
const newRun=job=>({s:structuredClone(job.start),i:0,lines:0,tests:0,broke:0,patches:0,log:[]});
const effort=r=>r.lines+r.tests;

// What can be done now: the answers to this request, plus refactoring first if that hasn't happened
function choices(game,job,run){
 const list=job.requests[run.i].options(run.s);
 return run.s.tidy?list:[...list,{...game.refactor(run.s),refactor:true}];
}
function play(run,opt){
 const r=structuredClone({...run,log:[]});r.log=[...run.log,opt.label];
 r.lines+=opt.lines+(opt.fix?.lines||0);r.tests+=opt.tests+(opt.fix?.tests||0);
 if(opt.broke)r.broke++;
 if(opt.patch)r.patches++;
 Object.assign(r.s,structuredClone(opt.set||{}));
 if(opt.refactor)r.patches=0;else r.i++;
 return r;
}
const better=(a,b)=>!b||a.broke<b.broke||a.broke==b.broke&&effort(a)<effort(b)?a:b;
// Try every route and keep the best. allow(run, option) limits which routes count.
function best(game,job,allow=()=>true,run=newRun(job)){
 if(run.i>=job.requests.length)return run;
 return choices(game,job,run).filter(o=>allow(run,o)).reduce((top,o)=>better(best(game,job,allow,play(run,o)),top),null);
}
const patchAll=(g,j)=>best(g,j,(r,o)=>!o.refactor);
const refactorFirst=(g,j)=>best(g,j,(r,o)=>r.i>0||r.s.tidy||!!o.refactor);
const target=(g,j)=>effort(best(g,j))+j.slack;
const passed=(g,j,r)=>r.broke==0&&effort(r)<=target(g,j);
