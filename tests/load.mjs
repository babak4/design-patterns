// The site uses plain scripts, so the tests load them the way a browser would: into one shared scope
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
export const root=path.join(import.meta.dirname,'..');
export const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const dir=d=>fs.existsSync(path.join(root,d))?fs.readdirSync(path.join(root,d)).filter(f=>f.endsWith('.js')).map(f=>`${d}/${f}`):[];
const files=['js/catalog.js','js/rules.js',...dir('patterns'),...dir('games')];
const ctx={structuredClone};
vm.runInNewContext("const LESSONS={};const addLesson=l=>LESSONS[l.id]=l;"+files.map(read).join('\n')+';this.out={CATALOG,LEVELS,LESSONS,GAMES,best,patchAll,refactorFirst,passed,target,effort,newRun,choices,play}',ctx);
export const site=ctx.out;
export const globals=ctx;                        // for stand-ins for page helpers that games call later
