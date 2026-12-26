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

// A stand-in page: just enough to run the shared engine and draw a picture without a browser.
// page.run(code) reaches anything the loaded files declare.
export function page(...scripts){
 const node=tag=>{let text='';return{tag,attrs:{},children:[],style:{},writes:0,
  setAttribute(k,v){this.attrs[k]=String(v)},getAttribute(k){return this.attrs[k]??null},append(...c){this.children.push(...c)},replaceChildren(...c){this.children=c},focus(){},
  get textContent(){return text},set textContent(v){text=String(v);this.writes++},
  get firstChild(){return this.children[0]},get lastChild(){return this.children.at(-1)}}};
 const byId={};
 const p={structuredClone,requestAnimationFrame:()=>0,cancelAnimationFrame(){},performance:{now:()=>p.clock||0},document:{createElement:node,createElementNS:(ns,tag)=>node(tag),
  getElementById:i=>byId[i]??=node(i),querySelector:i=>byId[i]??=node(i),querySelectorAll:()=>[],body:{style:{setProperty(){}}}}};
 vm.runInNewContext(['js/engine.js',...scripts].map(read).join('\n')+';this.run=code=>eval(code)',p);
 return p;
}
