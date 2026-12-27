// Writes index.html and one page per ready pattern, so titles and descriptions sit in the HTML
// for search engines and link previews. Run it after changing js/catalog.js: npm run pages
// With --preview it writes preview/index.html, one page that opens lessons from the hash (#observer).
import fs from 'node:fs';import path from 'node:path';import vm from 'node:vm';
const root=path.join(import.meta.dirname,'..'),ctx={};
vm.runInNewContext(fs.readFileSync(path.join(root,'js/catalog.js'),'utf8')+';this.CATALOG=CATALOG',ctx);
const ready=ctx.CATALOG.filter(c=>c.ready);
const has=f=>fs.existsSync(path.join(root,f));
const SITE='https://babak4.github.io/design-patterns/';          // shared links need the full address
const attr=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const meta=(key,value,kind='property')=>`<meta ${kind}="${key}" content="${attr(value)}">`;
// What chat apps and social sites show for a shared link. The pictures are drawn by tools/share.html.
const share=({title,text,id,alt})=>[
 meta('description',text,'name'),
 meta('og:type','website'),
 meta('og:site_name','Design patterns, animated'),
 meta('og:url',SITE+(id?id+'/':'')),
 meta('og:title',title),
 meta('og:description',text),
 meta('og:image',`${SITE}share/${id||'home'}.png`),
 meta('og:image:width','1200'),
 meta('og:image:height','630'),
 meta('og:image:alt',alt),
 meta('twitter:card','summary_large_image','name'),
].join('\n');
const page=({title,text,alt,up='',id='',lessons=[],preview})=>`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
${preview?meta('claude:search',text,'name'):`<meta name="site" content="pages">
${share({title,text,id,alt})}`}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Familjen+Grotesk:wght@500;700&family=JetBrains+Mono:wght@500&display=swap">
<link rel="stylesheet" href="${up}css/site.css">
</head><body${id?` data-pattern="${id}"`:''}${up?` data-root="${up}"`:''}>
<div id="app"><main><h1>${title}</h1><p>${text}</p><noscript><p>This site needs JavaScript for its animations.</p></noscript></main></div>
${['js/catalog.js','js/rules.js','js/engine.js','js/progress.js','js/game.js',...lessons.flatMap(l=>[`patterns/${l}.js`,`games/${l}.js`].filter(has)),'js/app.js'].map(s=>`<script src="${up}${s}"></script>`).join('\n')}
</body></html>
`;
const write=(f,s)=>{fs.mkdirSync(path.dirname(path.join(root,f)),{recursive:true});fs.writeFileSync(path.join(root,f),s);console.log('wrote',f)};
const count=['No','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'][ready.length]??ready.length;
const soFar=ready.length<ctx.CATALOG.length?`${count} lessons so far, with more on the way.`:`${count} lessons.`;
const about=`Design patterns as short interactive animations. See what breaks without each one, make the same change with it in place, then play the challenge. ${soFar} Examples in JavaScript, TypeScript and Python.`;
if(process.argv.includes('--preview'))write('preview/index.html',page({title:'Design patterns, animated',text:about,lessons:ready.map(c=>c.id),preview:true}));
else{
 write('index.html',page({title:'Design patterns, animated',text:about,
  alt:'Design patterns, animated. See what breaks without each one, then make the same change with it in place.'}));
 for(const c of ready)write(`${c.id}/index.html`,page({title:`${c.name} pattern, animated`,text:`${c.line} An interactive lesson on the ${c.name} design pattern, with examples in JavaScript, TypeScript and Python.`,up:'../',id:c.id,lessons:[c.id],
  alt:`${c.name}, from Design patterns, animated. ${c.line}`}));
}
