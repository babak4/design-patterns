// Runs every code example, in every language, before and after the change requests,
// and checks it does what the animation says it does.
import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {execFileSync} from 'node:child_process';import {createRequire} from 'node:module';import vm from 'node:vm';
import {root,site} from './load.mjs';
import cases from './cases.mjs';

const pick=(src,show)=>src.trim().split('\n').filter(l=>!l.startsWith('===')).map(l=>l.split('§'))
 .filter(([,g=''])=>!g.trim().split(/\s+/).some(x=>x[0]=='+'&&!show.includes(x.slice(1))||x[0]=='-'&&show.includes(x.slice(1))))
 .map(a=>a[0].trimEnd()).join('\n');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'patterns-'));
fs.writeFileSync(path.join(tmp,'package.json'),'{"type":"module"}');
test.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
const tsc=createRequire(import.meta.url).resolve('typescript/bin/tsc');
const python=process.platform=='win32'?'python':'python3';

// Runs a State example in this process: the calls are letters, and the result is what man() showed after each
const calls={p:'press',t:'tick',h:'hold',r:'release'};
const play=(src,events)=>{const c=vm.runInNewContext(src+';new Crossing()');return[...events].map(e=>{c[calls[e]]();return c.man()}).join(' ')};
const crossingCode=(version,show)=>pick(site.LESSONS.state.code[version].js,show).split('const crossing =')[0];
// Random calls, the same every run. release() only follows hold(), as an ambulance would call it.
let seed=7;const random=n=>(seed=seed*16807%2147483647)%n;
const events=hold=>{let held=false;return Array.from({length:30},()=>{const e=hold?(held?'ptr'[random(3)]:'ptttph'[random(6)]):'pt'[random(2)];if(e=='h')held=true;if(e=='r')held=false;return e}).join('')};

test('state: with hold() corrected, both versions behave alike on random input',()=>{
 const lesson=site.LESSONS.state;assert.ok(lesson,'add patterns/state.js');
 for(const show of [[],['flash'],['flash','hold']]){
  const bad=crossingCode('bad',show),fixed=bad.replace('this.held = true;','this.held = true; this.waiting = this.walking = this.flashing = false;');
  if(show.includes('hold'))assert.notEqual(fixed,bad);
  for(let i=0;i<200;i++){const e=events(show.includes('hold'));assert.equal(play(fixed,e),play(crossingCode('good',show),e),`${show} ${e}`)}
 }
});
test('state: the animation and sandbox follow the code, whatever is pressed',()=>{
 const lesson=site.LESSONS.state;assert.ok(lesson,'add patterns/state.js');
 const any=()=>Array.from({length:30},()=>'ptttphr'[random(7)]).join('');   // release() at any time too
 for(const good of [false,true])for(const flash of [false,true])for(let i=0;i<200;i++){
  const e=any(),m=lesson.model(good,flash),shown=[...e].map(k=>{m[calls[k]]();return m.man()}).join(' ');
  assert.equal(shown,play(crossingCode(good?'good':'bad',flash?['flash','hold']:['hold']),e),`${good?'good':'bad'} ${flash} ${e}`);
 }
});

test('factory method: the animation and sandbox follow the code, whatever is switched',()=>{
 const lesson=site.LESSONS['factory-method'];assert.ok(lesson,'add patterns/factory-method.js');
 const stand="class Car{kind='wind'}class ElectricCar{kind='electric'}class Robot{kind='robot'}";
 const made=(version,show,expr)=>vm.runInNewContext(stand+pick(lesson.code[version].js,show).split(/^const (?:factory|cars) =/m)[0]+';'+expr);
 const jobs=['order(K)','replace("Mia",K)','sample(K)'];
 for(let e=0;e<8;e++)for(const kind of ['car','robot'])for(const j of [0,1,2]){
  const flags=['eo','er','es'].filter((_,i)=>e>>i&1),m=lesson.model(false,Object.fromEntries(flags.map(f=>[f,1])));
  assert.equal(m.make(j,kind),made('bad',['robot',...flags],'new Factory().'+jobs[j].replace('K',`"${kind}"`)).kind,`bad ${flags} ${kind} ${j}`);
 }
 for(const electric of [0,1])for(const kind of ['car','robot'])for(const j of [0,1,2]){
  const m=lesson.model(true,{electric}),call=['order()','replace("Mia")','sample()'][j];
  assert.equal(m.make(j,kind),made('good',['robot',...electric?['electric']:[]],`new ${kind=='car'?'Car':'Robot'}Factory().${call}`).kind,`good ${electric} ${kind} ${j}`);
 }
});

for(const [id,lesson] of Object.entries(site.LESSONS)){
 const c=cases[id];
 test(`${id} has test cases`,()=>assert.ok(c,`add ${id} to tests/cases.mjs`));
 if(!c)continue;
 for(const {version,show,calls,expect} of c.runs)for(const lang of ['js','ts','py'])
  test(`${id}, ${version}, [${show}]${calls?' '+calls:''}, ${lang}`,()=>{
   const code=pick(lesson.code[version][lang],show);
   const src=c.setup[lang]+'\n'+c.wrap[lang](calls?c.app[lang](code,calls):code);
   let file=path.join(tmp,`${id}-${version}-${show.join('_')}${calls?'-'+calls:''}.${lang}`);fs.writeFileSync(file,src);
   if(lang=='ts'){
    try{execFileSync(process.execPath,[tsc,'--strict','--target','es2022','--module','es2022','--lib','es2022,dom','--outDir',path.join(tmp,'out'),file],{cwd:root,stdio:'pipe'})}catch(e){assert.fail(String(e.stdout))}
    fs.writeFileSync(path.join(tmp,'out','package.json'),'{"type":"module"}');
    file=path.join(tmp,'out',path.basename(file,'.ts')+'.js');
   }
   assert.equal(execFileSync(lang=='py'?python:process.execPath,[file],{encoding:'utf8'}).trim(),expect);
  });
}
