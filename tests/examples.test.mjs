// Runs every code example, in every language, before and after the change requests,
// and checks it does what the animation says it does.
import test from 'node:test';import assert from 'node:assert/strict';
import fs from 'node:fs';import os from 'node:os';import path from 'node:path';
import {execFileSync} from 'node:child_process';import {createRequire} from 'node:module';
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

for(const [id,lesson] of Object.entries(site.LESSONS)){
 const c=cases[id];
 test(`${id} has test cases`,()=>assert.ok(c,`add ${id} to tests/cases.mjs`));
 if(!c)continue;
 for(const {version,show,expect} of c.runs)for(const lang of ['js','ts','py'])
  test(`${id}, ${version}, [${show}], ${lang}`,()=>{
   const src=c.setup[lang]+'\n'+c.wrap[lang](pick(lesson.code[version][lang],show));
   let file=path.join(tmp,`${id}-${version}-${show.join('_')}.${lang}`);fs.writeFileSync(file,src);
   if(lang=='ts'){
    try{execFileSync(process.execPath,[tsc,'--strict','--target','es2022','--module','es2022','--lib','es2022,dom','--outDir',path.join(tmp,'out'),file],{cwd:root,stdio:'pipe'})}catch(e){assert.fail(String(e.stdout))}
    fs.writeFileSync(path.join(tmp,'out','package.json'),'{"type":"module"}');
    file=path.join(tmp,'out',path.basename(file,'.ts')+'.js');
   }
   assert.equal(execFileSync(lang=='py'?python:process.execPath,[file],{encoding:'utf8'}).trim(),expect);
  });
}
