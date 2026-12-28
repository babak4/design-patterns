// Draws the home page or a lesson page.
// On the website each pattern has its own page: /observer/ sets data-pattern on <body>.
// In the Claude preview everything is one page and lessons open from the hash: #observer
const ROOT=document.body.dataset.root||'',ONE_PAGE=!document.querySelector('meta[name=site]');
const link=id=>ONE_PAGE?'#'+(id||'patterns'):id?ROOT+id+'/':ROOT||'./';
const ready=CATALOG.filter(c=>c.ready).map(c=>c.id);

$('app').innerHTML=`
<main id="home" hidden>
 <div class="top"><div><h1>Design patterns</h1><p>See what breaks without each one, then make the same change with it in place.</p></div>
 <div class="pick"><span>Show examples in</span><div class="seg langs" role="group" aria-label="Example language"></div></div></div>
 <div class="seg filters" id="filters" role="group" aria-label="Filter by kind"></div>
 <div id="levels"></div><p class="foot-note" id="resetbox"></p>
</main>
<main id="lesson" hidden>
 <a id="back">All patterns</a>
 <div class="head"><h1 id="name"></h1><div class="seg langs" role="group" aria-label="Example language"></div></div>
 <ul id="goals" aria-label="Stars"></ul>
 <nav id="chap" aria-label="Chapters"></nav>
 <div class="play">
  <section><svg id="stage" role="img"></svg><p id="cap" aria-live="polite"></p>
   <div class="bar">
    <div class="steps"><button id="prevstep" class="step" type="button" aria-label="Previous step" title="Previous step"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6v12M18 6l-8 6 8 6z"/></svg></button><button id="nextstep" class="step" type="button" aria-label="Next step" title="Next step"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6v12M6 6l8 6-8 6z"/></svg></button></div>
    <button id="play">Play</button><input id="seek" type="range" min="0" step="0.01" value="0" aria-label="Position in the animation"></div>
   <div id="ask" hidden></div><div id="lab" hidden></div></section>
  <aside aria-label="Example code"><pre id="code" tabindex="0" role="group" aria-label="Code"></pre><p id="touch"></p></aside>
 </div>
 <section class="sum"><h2 id="sumh"></h2><div class="rows" id="rows"></div></section>
 <section class="challenge" id="challenge" hidden><h2>Survive the change requests</h2><p id="intro"></p>
  <div id="game"><div id="scene"><svg id="sceneart" viewBox="0 0 480 330" role="img"></svg>
   <dl class="tally"><div><dt>Effort</dt><dd id="n-effort">0</dd></div><div><dt>Lines</dt><dd id="n-lines">0</dd></div><div><dt>Re-tests</dt><dd id="n-tests">0</dd></div><div><dt>Broken</dt><dd id="n-broke">0</dd></div></dl></div>
   <div id="turn"></div></div></section>
 <div class="tips" id="tips"></div><a id="nxt"></a>
</main>
<footer><p>© 2026 Babak Tourani. Free for your own learning and for classroom teaching. Commercial use, company training and sharing changed versions need written permission. The short code examples are free to use in any project.</p></footer>`;

function tips(){
 const T=$('tips');T.replaceChildren();
 for(const [a,b] of [['Reach for it when',cur.use],['Leave it out when',cur.skip],['Watch out for',cur.watch],[`In ${LANGS.find(l=>l.id==lang).name}`,cur.note[lang]]]){const d=h('div');d.append(h('h3',a),h('p',b));T.append(d)}
 // a lesson can point to a next step, which gets a row of its own
 if(cur.next){const d=h('div',null,'next');d.append(h('h3',cur.next.title),h('p',cur.next.text));T.append(d)}
}
let kind='All';
function home(){
 const card=c=>{const live=complete(c.id),n=GOALS.filter(([g])=>has(c.id,g)).length;
  return `<${c.ready?`a href="${link(c.id)}"`:'div'} class="card${live?' live':''}"><svg class="art" viewBox="0 0 300 150" style="background:${c.bg}" aria-hidden="true">${c.art}</svg><div><h3>${c.name}</h3><span class="kind">${c.kind}</span><p>${c.line}</p><div class="foot">${c.ready?`<b>${live?'Play again':n?'Continue':'Start lesson'}</b><span class="stars" role="img" aria-label="${n} of 3 stars">${GOALS.map(([g])=>starSvg(has(c.id,g))).join('')}</span>`:'<b>Coming soon</b>'}</div></div></${c.ready?'a':'div'}>`};
 $('levels').innerHTML=LEVELS.map((l,i)=>{const cards=l.ids.map(id=>CATALOG.find(c=>c.id==id)).filter(c=>kind=='All'||c.kind==kind);
  return cards.length?`<section class="level"><h2>Level ${i+1}<small>${l.name}</small></h2><div class="grid">${cards.map(card).join('')}</div></section>`:''}).join('');
 const box=$('resetbox');box.textContent='';
 if(Object.keys(stars).length){box.append('Your stars are saved in this browser. ');let sure=false;const b=h('button','Clear my stars');b.onclick=()=>{if(!sure){sure=true;b.textContent='Really clear them?';return}resetStars();home()};box.append(b)}
}
function build(){narrow=innerWidth<640;$('stage').replaceChildren();cur.build($('stage'),narrow)}
function open(id){
 cancelAnimationFrame(raf);playing=false;cur=LESSONS[id]||null;lastCode='';followed=[];
 $('home').hidden=!!cur;$('lesson').hidden=!cur;scrollTo(0,0);
 if(ONE_PAGE)document.title=cur?cur.name+' pattern':'Design patterns, animated';
 if(!cur){inLab=false;document.body.style.setProperty('--g','#2450d8');home();return}
 $('name').textContent=cur.name;$('stage').setAttribute('aria-label',cur.alt);$('seek').max=cur.end-.01;$('back').href=link();
 $('chap').replaceChildren(...cur.chapters.map(([s,n])=>{const b=h('button',n);b.onclick=()=>go(s,true);return b}));
 $('sumh').textContent=`The same changes, with and without ${cur.name}`;
 const row=(c,a,b,k)=>{const d=h('div',null,k),A=h('p',a,'a'),B=h('p',b,'b');A.dataset.l='Without';B.dataset.l=`With ${cur.name}`;d.append(h('p',c,'c'),A,B);return d};
 $('rows').replaceChildren(row('What you need to do','Without the pattern',`With ${cur.name}`,'h'),...cur.compare.map(r=>row(...r)));
 tips();drawGoals();startGame(id);fit();
 const n=ready[(ready.indexOf(id)+1)%ready.length];
 $('nxt').href=link(n);$('nxt').textContent='Go to '+CATALOG.find(c=>c.id==n).name;
 reserve();build();go(calm()?cur.still:0,!calm());
}

document.querySelectorAll('.langs').forEach(g=>LANGS.forEach(l=>{const b=h('button',l.name);b.dataset.l=l.id;b.onclick=()=>setLang(l.id);g.append(b)}));
for(const k of ['All','Creational','Structural','Behavioural']){const b=h('button',k);b.setAttribute('aria-pressed',k==kind);b.onclick=()=>{kind=k;[...$('filters').children].forEach(x=>x.setAttribute('aria-pressed',x==b));home()};$('filters').append(b)}
setLang(lang);
$('play').onclick=()=>{if(playing){playing=false;label()}else if(atStop())go(chapEnd(t),true);else go(t,true)};
$('seek').oninput=e=>go(+e.target.value,false);
$('prevstep').onclick=()=>step(-1);$('nextstep').onclick=()=>step(1);
$('goals').onclick=e=>{if(e.target.closest('[data-jump]')){e.preventDefault();$('challenge').scrollIntoView({behavior:calm()?'auto':'smooth'})}};
const refit=()=>{if(!cur)return;fit();if(onScreen)follow(onScreen,true)};
addEventListener('resize',()=>{
 if(cur&&(innerWidth<640)!==narrow){build();draw()}
 refit();
});
document.fonts?.ready.then(refit);                                    // the web fonts can change where the header wraps
const route=()=>open(document.body.dataset.pattern||location.hash.slice(1));
if(ONE_PAGE)addEventListener('hashchange',route);
addEventListener('pageshow',e=>{if(e.persisted&&!cur){try{stars=JSON.parse(localStorage.getItem('patterns-stars'))||{}}catch{}home()}});
route();
