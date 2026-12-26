// Stars, kept in this browser only. There are no accounts and nothing is sent anywhere.
const GOALS=[['finish','Finish the lesson'],['predict','Predict the break'],['survive','Survive the change requests']];
let stars={};
try{stars=JSON.parse(localStorage.getItem('patterns-stars'))||{}}catch{}
const has=(id,goal)=>!!stars[id]?.[goal];
const complete=id=>GOALS.every(([g])=>has(id,g));
function win(id,goal){
 if(has(id,goal))return;
 (stars[id]??={})[goal]=1;
 try{localStorage.setItem('patterns-stars',JSON.stringify(stars))}catch{}
 drawGoals(goal);
}
function resetStars(){stars={};try{localStorage.removeItem('patterns-stars')}catch{}}
const starSvg=(got,cls='')=>`<svg class="star ${got?'got':''} ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.8.8-5 4.7 1.3 6.7L12 17.6l-6 3.3 1.3-6.7-5-4.7 6.8-.8z"/></svg>`;
function drawGoals(fresh){
 const ul=document.getElementById('goals');if(!ul||!cur)return;
 ul.innerHTML=GOALS.filter(([g])=>g=='finish'||g=='predict'&&cur.quiz||g=='survive'&&GAMES[cur.id])
  .map(([g,name])=>{const got=has(cur.id,g);
   return `<li>${starSvg(got,g==fresh?'new':'')}<span>${g=='survive'?`<a href="#challenge" data-jump>${name}</a>`:name}<span class="sr">${got?', star won':', not yet won'}</span></span></li>`}).join('');
}
