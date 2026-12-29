{
// The three jobs, in the order they're drawn, with the letter each one's tags use
const X=['o','r','s'],METHOD=['order()','replace(owner)','sample()'],CALL=['order()','replace()','sample()'],TITLE=['Orders','Replacements','Samples'];
const NAME={wind:'wind-up car',electric:'electric car',robot:'robot'};

// The same rules as the JavaScript example, so the animation and the sandbox can't drift from it.
// Without: flags eo, er and es say which job's line now makes an electric car. With: one flag, electric.
function model(good,flags){
 const make=(job,kind)=>kind=='robot'?'robot':(good?flags.electric:flags['e'+X[job]])?'electric':'wind';
 return{make,
  had:kind=>make(0,kind),                                   // Mia's toy came from an order
  tags:(job,kind)=>{const x=X[job],bot=kind=='robot';
   return['a-'+x+(bot?'-bot':''),'make-'+x,'do-'+x,good?bot?'rob-f':'car-f':bot?'if-'+x:'make-'+x]}};
}

// The story: each run starts with empty benches and makes these calls at these times.
// A run that brings a change marks the edited lines, with a note, from its start until its second call.
const RUNS=[
 {at:0,flags:{},calls:[[2,0],[4.8,1],[7.8,2]]},
 {at:12.6,flags:{robot:1},change:{edit:['+robot'],touch:'A kind setting and a robot check, in all three jobs'},calls:[[14.6,0,'robot'],[16.4,1,'robot'],[18.2,2,'robot']]},
 {at:20.8,flags:{robot:1,eo:1,es:1},change:{edit:['+eo','+es'],touch:'New car in order() and in sample()'},calls:[[22,0],[23.1,2],[25.2,1]],broke:23.9},
 {at:32,good:true,flags:{},calls:[[34,0],[36.4,1],[38.8,2]]},
 {at:45.6,good:true,flags:{robot:1},change:{edit:['+robot'],touch:'1 new class. No existing job is edited.'},calls:[[47,0,'robot'],[48.4,1,'robot'],[49.8,2,'robot']]},
 {at:51.6,good:true,flags:{robot:1,electric:1},change:{edit:['+electric'],touch:'1 line changed, in CarFactory'},calls:[[53.4,0],[55.4,1],[57.8,2]]},
];
// What happens in each run: calls, and Mia's broken toy arriving
for(const r of RUNS){
 const m=model(r.good,r.flags);
 r.events=r.calls.map(([at,job,kind='car'])=>({at,job,kind,toy:m.make(job,kind),ran:m.tags(job,kind),...job==1&&{had:m.had(kind),came:r.broke}}));
 if(r.broke)r.events.push({at:r.broke,had:m.had('car'),broke:true});
 r.events.sort((a,b)=>a.at-b.at);
}

// Everything draw() needs about the benches at time t: the flags say what the cards show
function view(good,flags,events,t){
 const past=events.filter(e=>e.at<=t),calls=past.filter(e=>!e.broke),call=calls.at(-1),came=past.filter(e=>e.had).at(-1);
 const age=call?t-call.at:9,kind=call?.kind||'car',before=calls.at(-2)?.kind||'car';
 const jobs=[0,1,2].map(j=>{
  const e=calls.filter(c=>c.job==j).at(-1);if(!e)return null;
  // on replacements the broken toy arrives first, and the new one follows
  return{toy:e.toy,age:t-e.at-(j==1&&e.came==null?.35:0)};
 });
 return{jobs,had:came?{toy:came.had,age:t-(came.came??came.at)}:null,
  run:age<1.3?call.job:-1,kind,swap:kind==before?1:inOut(p(age,0,.4)),
  cards:[0,1,2].map(j=>[good||flags['e'+X[j]]?good?'':'new ElectricCar()':'new Car()',flags.robot?'or new Robot()':'']),
  car:flags.electric?'new ElectricCar()':'new Car()',bot:flags.robot?1:0};
}

const STEPS=RUNS.flatMap(r=>{
 const code=r.good?'good':'bad',show=Object.keys(r.flags),first=r.calls[1]?.[0];
 return[[r.at,{code,show,...r.change}],...r.events.map(e=>[e.at,{code,show,on:e.ran||[],...e.at<first?r.change:null}])];
});
const CUES=[...STEPS,
 [26.6,{code:'bad',show:Object.keys(RUNS[2].flags),on:['make-r'],touch:'replace() still makes the old car.'}],
].sort((a,b)=>a[0]-b[0]);

let N,L;

// ---------- Artwork ----------
// Each toy is told apart by its shape: a key, a plug and a lightning bolt, or a square head with an aerial
function toyArt(parent){
 const g=el('g',{},parent),line={stroke:INK,'stroke-width':4,'stroke-linejoin':'round','stroke-linecap':'round'},paint=[];
 const fill=(e,colour)=>{paint.push([e,colour]);return e};
 const wheels=to=>[-26,28].forEach(cx=>{el('circle',{cx,cy:16,r:12,fill:'#fff',...line},to);el('circle',{cx,cy:16,r:3,fill:INK},to)});
 const wind=el('g',{},g);
 el('path',{d:'M32 -10V-34',...line,'stroke-width':9},wind);
 // the key: one solid metal wing, like a wing nut, with no holes that could pass for eyes
 el('path',{d:'M26 -30L6 -34Q2 -35 3 -39L8 -54Q9 -58 13 -57L32 -46L51 -57Q55 -58 56 -54L61 -39Q62 -35 58 -34L38 -30Z',fill:'#c4c2d1',...line},wind);
 fill(el('path',{d:'M-52 14V-10H-30L-22 -34H6L14 -10H46Q52 -10 52 -4V14Z',...line},wind),'#ff9f7a');
 el('path',{d:'M-18 -28H2V-14H-22Z',fill:'#fff',...line,'stroke-width':3},wind);wheels(wind);
 const electric=el('g',{},g);
 el('path',{d:'M-50 2Q-70 2 -68 -16Q-66 -32 -76 -36',fill:'none',...line,'stroke-width':5},electric);
 el('path',{d:'M-86 -50V-58M-74 -50V-58',...line,'stroke-width':5},electric);el('rect',{x:-90,y:-50,width:20,height:18,rx:5,fill:'#fff',...line},electric);
 fill(el('path',{d:'M-52 14V0Q-48 -12 -32 -14Q-18 -38 8 -36Q30 -34 38 -14Q54 -10 54 4V14Z',...line},electric),'#8fd3ff');
 el('path',{d:'M-18 -16Q-10 -29 6 -28Q20 -27 26 -16Z',fill:'#fff',...line,'stroke-width':3},electric);
 el('path',{d:'M6 -13L-10 6H0L-6 22L14 0H3L12 -13Z',fill:'#fff',...line,'stroke-width':3},electric);wheels(electric);
 const robot=el('g',{},g);
 el('path',{d:'M0 -44V-56M-30 -4H-42V12M30 -4H42V12M-12 22V28M12 22V28',fill:'none',...line,'stroke-width':6},robot);
 el('circle',{cy:-58,r:6,fill:'#fff',...line},robot);
 fill(el('rect',{x:-22,y:-46,width:44,height:32,rx:7,...line},robot),'#e5dcff');
 for(const cx of [-9,9])el('circle',{cx,cy:-31,r:5,fill:INK},robot);
 fill(el('rect',{x:-30,y:-12,width:60,height:36,rx:8,...line},robot),'#e5dcff');
 el('path',{d:'M-14 2H14M-14 12H14',...line},robot);
 // a crack across a toy that has come back broken
 const crack=el('path',{d:'M-4 -44L8 -22L-8 -6L10 10L2 30',fill:'none',stroke:'#fff','stroke-width':6,'stroke-linejoin':'bevel'},g);
 const shapes={wind,electric,robot};
 return{g,show(toy,gold,broken){
  for(const k in shapes)set(shapes[k],{opacity:k==toy?1:0});
  for(const [e,c] of paint)set(e,{fill:gold?'#f0ab00':c});
  set(crack,{opacity:broken?1:0});
 }};
}

addLesson({id:'factory-method',name:'Factory Method',ground:[22,104,80],end:62,still:23.85,model,
alt:'A toy factory with three jobs: orders, replacements and samples. First each job makes its own toy, then all three ask one place for it',
chapters:[[0,'The use case'],[12,'What goes wrong'],[32,'With the pattern'],[45,'Same changes again'],[62,'Try it']],
caps:[[0,'A toy factory has three jobs: orders, replacements and samples. With one toy, writing new Car() in each is perfectly fine.'],
 [5.4,'Each job makes a car, then does its own part: boxes it, puts the owner’s name on it, or paints it gold.'],
 [12,'Change 1: make robots too. Every job must be told which toy to make, and gets a check of its own.'],
 [20.6,'Change 2: cars go electric. You change the car in orders, and in samples.'],
 [23.9,'Mia’s electric car breaks, and she sends it back.'],
 [26.4,'She sent back an electric car and got a wind-up one. No error, just the wrong toy: replace() still made the old car.'],
 [29.2,'One shared makeToy(kind) function would fix this bug too, and is often enough.'],
 [32,'With Factory Method, the jobs are written once, in Factory. Each asks makeToy() for a toy, and a subclass says which.'],
 [39,'What that adds: each kind can have its own steps for making it, and a new kind is added without editing a job.'],
 [45,'Change 1: robots are a new RobotFactory, three lines long. No existing job is edited.'],
 [51,'Change 2: cars go electric. That’s one line, in CarFactory.'],
 [55.6,'All three jobs ask CarFactory, so they’re all right at once. Mia gets an electric car back.']],
quiz:{at:24.5,text:'Mia’s electric car breaks, and she sends it back. What will she get?',
 options:['A new electric car','A wind-up car','A robot','Nothing, it crashes'],answer:1,
 hint:'Which line in replace() makes the toy, and was it edited?',
 right:'Yes. Only order() and sample() were changed. replace() still makes the old car, and nothing warns you.',
 wrong:'Not quite. Look at the line in replace() that makes the toy.'},
cues:CUES,
compare:[['Add robots','Give every job a kind setting and a check.','Write a 3-line RobotFactory. No existing job is edited.'],
 ['Make cars electric','Edit every job that makes a car, and hope none is missed.','Change one line in CarFactory, and all three jobs follow.'],
 ['Add another kind of toy','Add one more check to every job.','Add one more factory. The jobs stay as they are.']],
use:'Several jobs share the work around making something, and each kind needs its own steps to make it, or other people’s code must add new kinds.',
skip:'There’s one kind of thing, or one place that makes it. If the only trouble is that new is repeated, one shared makeToy(kind) function also fixes it, and is often all you need.',
watch:'Every new kind of toy needs its own factory class, and some code still has to choose which factory to use. And nothing stops someone writing new Car() somewhere else.',
note:{js:'You can often just pass the class in, as in new Factory(ElectricCar). A constructor keeps it as this.Toy, and each job writes new this.Toy(). No subclasses needed.',
 ts:'Marking Factory and makeToy() as abstract makes the compiler insist that every factory says what it makes.',
 py:'makeToy() is written make_toy() here. Classes are values, so you can often just pass one in, as in Factory(ElectricCar). __init__ keeps it as self.toy_class, and each job calls self.toy_class().'},
next:{title:'Next step: Abstract Factory',
 text:'Some things come in families that must match, such as an electric car and its charger. An Abstract Factory is one object with a method for each member, such as makeToy() and makeCharger(). There is one factory for each family, so asking the same one for both gives a pair that fits. It’s more code again, so wait until you have things that must match.'},
code:{bad:{js:`
=== factory
class Factory {
  order() { §-robot
  order(kind = 'car') { §+robot
    const toy = new Car(); §-robot make-o
    let toy = new Car(); §+robot -eo make-o
    let toy = new ElectricCar(); §+robot +eo make-o
    if (kind === 'robot') toy = new Robot(); §+robot if-o
    toy.boxed = true; §do-o
    return toy;
  }
  replace(owner) { §-robot
  replace(owner, kind = 'car') { §+robot
    const toy = new Car(); §-robot make-r
    let toy = new Car(); §+robot -er make-r
    let toy = new ElectricCar(); §+robot +er make-r
    if (kind === 'robot') toy = new Robot(); §+robot if-r
    toy.owner = owner; §do-r
    return toy;
  }
  sample() { §-robot
  sample(kind = 'car') { §+robot
    const toy = new Car(); §-robot make-s
    let toy = new Car(); §+robot -es make-s
    let toy = new ElectricCar(); §+robot +es make-s
    if (kind === 'robot') toy = new Robot(); §+robot if-s
    toy.colour = 'gold'; §do-s
    return toy;
  }
}
=== app
const factory = new Factory();
factory.order(); §a-o
factory.replace('Mia'); §a-r
factory.sample(); §a-s
factory.order('robot'); §+robot a-o-bot
factory.replace('Mia', 'robot'); §+robot a-r-bot
factory.sample('robot'); §+robot a-s-bot`,ts:`
=== factory
class Factory {
  order() { §-robot
  order(kind = 'car') { §+robot
    const toy = new Car(); §-robot make-o
    let toy: Toy = new Car(); §+robot -eo make-o
    let toy: Toy = new ElectricCar(); §+robot +eo make-o
    if (kind === 'robot') toy = new Robot(); §+robot if-o
    toy.boxed = true; §do-o
    return toy;
  }
  replace(owner: string) { §-robot
  replace(owner: string, kind = 'car') { §+robot
    const toy = new Car(); §-robot make-r
    let toy: Toy = new Car(); §+robot -er make-r
    let toy: Toy = new ElectricCar(); §+robot +er make-r
    if (kind === 'robot') toy = new Robot(); §+robot if-r
    toy.owner = owner; §do-r
    return toy;
  }
  sample() { §-robot
  sample(kind = 'car') { §+robot
    const toy = new Car(); §-robot make-s
    let toy: Toy = new Car(); §+robot -es make-s
    let toy: Toy = new ElectricCar(); §+robot +es make-s
    if (kind === 'robot') toy = new Robot(); §+robot if-s
    toy.colour = 'gold'; §do-s
    return toy;
  }
}
=== app
const factory = new Factory();
factory.order(); §a-o
factory.replace('Mia'); §a-r
factory.sample(); §a-s
factory.order('robot'); §+robot a-o-bot
factory.replace('Mia', 'robot'); §+robot a-r-bot
factory.sample('robot'); §+robot a-s-bot`,py:`
=== factory
class Factory:
    def order(self): §-robot
    def order(self, kind="car"): §+robot
        toy = Car() §-eo make-o
        toy = ElectricCar() §+eo make-o
        if kind == "robot": §+robot if-o
            toy = Robot() §+robot if-o
        toy.boxed = True §do-o
        return toy

    def replace(self, owner): §-robot
    def replace(self, owner, kind="car"): §+robot
        toy = Car() §-er make-r
        toy = ElectricCar() §+er make-r
        if kind == "robot": §+robot if-r
            toy = Robot() §+robot if-r
        toy.owner = owner §do-r
        return toy

    def sample(self): §-robot
    def sample(self, kind="car"): §+robot
        toy = Car() §-es make-s
        toy = ElectricCar() §+es make-s
        if kind == "robot": §+robot if-s
            toy = Robot() §+robot if-s
        toy.colour = "gold" §do-s
        return toy
=== app
factory = Factory()
factory.order() §a-o
factory.replace("Mia") §a-r
factory.sample() §a-s
factory.order("robot") §+robot a-o-bot
factory.replace("Mia", "robot") §+robot a-r-bot
factory.sample("robot") §+robot a-s-bot`},
good:{js:`
=== factory
class Factory {
  order() {
    const toy = this.makeToy(); §make-o
    toy.boxed = true; §do-o
    return toy;
  }
  replace(owner) {
    const toy = this.makeToy(); §make-r
    toy.owner = owner; §do-r
    return toy;
  }
  sample() {
    const toy = this.makeToy(); §make-s
    toy.colour = 'gold'; §do-s
    return toy;
  }
  makeToy() { throw new Error('Which toy?'); }
}
=== toys
class CarFactory extends Factory {
  makeToy() { return new Car(); } §-electric car-f
  makeToy() { return new ElectricCar(); } §+electric car-f
}
class RobotFactory extends Factory { §+robot
  makeToy() { return new Robot(); } §+robot rob-f
} §+robot
=== app
const cars = new CarFactory();
cars.order(); §a-o
cars.replace('Mia'); §a-r
cars.sample(); §a-s
const robots = new RobotFactory(); §+robot
robots.order(); §+robot a-o-bot
robots.replace('Mia'); §+robot a-r-bot
robots.sample(); §+robot a-s-bot`,ts:`
=== factory
abstract class Factory {
  order() {
    const toy = this.makeToy(); §make-o
    toy.boxed = true; §do-o
    return toy;
  }
  replace(owner: string) {
    const toy = this.makeToy(); §make-r
    toy.owner = owner; §do-r
    return toy;
  }
  sample() {
    const toy = this.makeToy(); §make-s
    toy.colour = 'gold'; §do-s
    return toy;
  }
  abstract makeToy(): Toy;
}
=== toys
class CarFactory extends Factory {
  makeToy() { return new Car(); } §-electric car-f
  makeToy() { return new ElectricCar(); } §+electric car-f
}
class RobotFactory extends Factory { §+robot
  makeToy() { return new Robot(); } §+robot rob-f
} §+robot
=== app
const cars = new CarFactory();
cars.order(); §a-o
cars.replace('Mia'); §a-r
cars.sample(); §a-s
const robots = new RobotFactory(); §+robot
robots.order(); §+robot a-o-bot
robots.replace('Mia'); §+robot a-r-bot
robots.sample(); §+robot a-s-bot`,py:`
=== factory
class Factory:
    def order(self):
        toy = self.make_toy() §make-o
        toy.boxed = True §do-o
        return toy

    def replace(self, owner):
        toy = self.make_toy() §make-r
        toy.owner = owner §do-r
        return toy

    def sample(self):
        toy = self.make_toy() §make-s
        toy.colour = "gold" §do-s
        return toy

    def make_toy(self):
        raise NotImplementedError
=== toys
class CarFactory(Factory):
    def make_toy(self): §car-f
        return Car() §-electric car-f
        return ElectricCar() §+electric car-f
 §+robot
class RobotFactory(Factory): §+robot
    def make_toy(self): §+robot rob-f
        return Robot() §+robot rob-f
=== app
cars = CarFactory()
cars.order() §a-o
cars.replace("Mia") §a-r
cars.sample() §a-s
robots = RobotFactory() §+robot
robots.order() §+robot a-o-bot
robots.replace("Mia") §+robot a-r-bot
robots.sample() §+robot a-s-bot`}},

build(s,narrow){
 // bench: the middle of each job's bench, where its new toy stands. from: where its toy is made, without the pattern
 L=narrow?{w:480,h:590,narrow,pw:272,ph:128,bench:[0,1,2].map(i=>[336,72+i*134]),pill:[0,1,2].map(i=>[100,50+i*134]),title:[0,1,2].map(i=>[100,22+i*134]),
   card:[0,1,2].map(i=>[100,104+i*134]),cw:180,ch:60,toy:.72,out:[66,0],in:[-74,0],one:.82,label:62,tag:[12,34,.65],drop:60,
   shared:[240,434],sw:240,plug:[240,500],rest:[[80,556],[400,556]],fw:146}
  :{w:960,h:530,narrow,pw:296,ph:208,bench:[166,480,794].map(x=>[x,200]),pill:[166,480,794].map(x=>[x,68]),title:[166,480,794].map(x=>[x,30]),
   card:[166,480,794].map(x=>[x,392]),cw:260,ch:84,toy:1,out:[66,0],in:[-78,0],one:1.2,label:86,tag:[10,47,1],drop:34,
   shared:[480,366],sw:300,plug:[480,438],rest:[[192,488],[768,488]],fw:264};
 set(s,{viewBox:`0 0 ${L.w} ${L.h}`});N={jobs:[],toys:[]};
 s=N.all=el('g',{},s);                                             // everything, so it can be moved as one
 const mid={'text-anchor':'middle'},small=narrow?17:19;
 const text=(to,x,y,size,fill,value)=>el('text',{x,y,'font-size':size,fill,...mid},to,value);
 const box=(to,w,h,at)=>el('rect',{x:-w/2,y:-h/2,width:w,height:h,...at},to);
 const [sx,sy]=L.shared;
 // with the pattern: one pipe from makeToy() to every bench
 N.pipes=el('g',{},s);
 // narrow: up the left edge, and past each empty card to its bench
 el('path',{d:narrow?`M${sx-L.sw/2} ${sy}H5V${L.card[0][1]}`+L.card.map(([x,y])=>`M5 ${y}H${x-L.cw/2}M${x+L.cw/2} ${y}H${L.bench[0][0]-L.pw/2}`).join('')
   :`M${sx} ${sy}V316M${L.bench[0][0]} ${L.bench[0][1]+100}V316H${L.bench[2][0]}V${L.bench[2][1]+100}`,
  fill:'none',stroke:'#fff','stroke-width':6,'stroke-linejoin':'round',opacity:.75},N.pipes);
 // without: a card for each job, saying what it creates
 [0,1,2].forEach(j=>{
  const [bx,by]=L.bench[j],[cx,cy]=L.card[j];
  el('rect',{x:bx-L.pw/2,y:by-(narrow?62:96),width:L.pw,height:L.ph,rx:18,fill:'#fff',opacity:.17},s);
  text(s,...L.title[j],small+1,'#fff',TITLE[j]);
  const pill=el('g',{transform:`translate(${L.pill[j]})`},s),pr=box(pill,narrow?180:220,40,{rx:20,fill:'#fff'});
  text(pill,0,7,narrow?19:21,INK,METHOD[j]);
  const card=el('g',{},s);
  el('path',{d:narrow?`M${cx+L.cw/2} ${cy}H${bx-L.pw/2}`:`M${cx} ${by+112}V${cy-L.ch/2}`,stroke:'#fff','stroke-width':4,'stroke-dasharray':'3 7','stroke-linecap':'round'},card);
  const c=el('g',{transform:`translate(${cx} ${cy})`},card),cr=box(c,L.cw,L.ch,{rx:14,fill:'#fff',stroke:INK,'stroke-width':4});
  const size=narrow?17:23;
  N.jobs.push({pr,card,cr,a:text(c,0,0,size,INK),b:text(c,0,0,size,INK)});
  // with the pattern the card's place is left empty on the narrow layout, where there's room to show it
  if(narrow){const e=el('g',{},N.pipes);el('rect',{x:cx-L.cw/2,y:cy-L.ch/2,width:L.cw,height:L.ch,rx:14,fill:'none',stroke:'#fff','stroke-width':3,'stroke-dasharray':'8 8'},e);
   text(e,cx,cy+6,17,'#fff','asks makeToy()')}
 });
 // the shop window's awning
 const [ax,ay]=L.bench[2],top=ay-(narrow?62:96),aw=L.pw/8;
 for(let i=0;i<8;i++){const x=ax-L.pw/2+i*aw,drop=narrow?9:18;
  el('path',{d:`M${x} ${top}h${aw}v${drop}q${-aw/2} ${drop} ${-aw} 0z`,fill:i%2?'#fff':'#ffa98f'},s)}
 // makeToy(), and the factories that plug into it
 N.shared=el('g',{},s);
 const slot=el('g',{transform:`translate(${sx} ${sy})`},N.shared);N.sr=box(slot,L.sw,narrow?52:60,{rx:16,fill:'#fff',stroke:INK,'stroke-width':4});
 text(slot,0,narrow?7:9,narrow?22:28,INK,'makeToy()');
 const plug=name=>{const g=el('g',{},N.shared),h=narrow?54:66;
  for(const x of [-40,26])el('rect',{x,y:-h/2-14,width:14,height:18,rx:3,fill:INK},g);
  const r=box(g,L.fw,h,{rx:14,fill:'#fff',stroke:INK,'stroke-width':4});
  text(g,0,-5,narrow?18:21,INK,name);
  return{g,r,t:text(g,0,narrow?18:23,narrow?17:20,INK)}};
 N.car=plug('CarFactory');N.bot=plug('RobotFactory');
 // toys: one on each bench, and the broken one that came back
 const label=(j,x)=>text(s,L.bench[j][0]+x,L.bench[j][1]+L.label,narrow?16:19,'#fff');
 // the box an order goes into, drawn behind its toy
 N.box=el('g',{},s);
 el('rect',{x:-100,y:-70,width:180,height:106,rx:10,fill:'#d9a066',stroke:INK,'stroke-width':5},N.box);
 el('rect',{x:-90,y:-60,width:160,height:86,rx:6,fill:'#ffffff55'},N.box);
 el('path',{d:'M-10 -70V-78M-10 -78C-30 -96 -42 -74 -10 -78C22 -74 10 -96 -10 -78',fill:'#fff',stroke:INK,'stroke-width':4,'stroke-linejoin':'round'},N.box);
 N.toys=[0,1,2].map(j=>({art:toyArt(s),label:label(j,j==1?L.out[0]:0)}));
 N.old={art:toyArt(s),label:label(1,L.in[0])};
 // Mia's name tag, and the sparkle on a gold sample
 N.tag=el('g',{},s);el('path',{d:'M-16 -4L-30 -18',stroke:'#fff','stroke-width':3},N.tag);
 el('path',{d:'M-18 -2L-4 -16H44V14H-4Z',fill:'#fff',stroke:INK,'stroke-width':4,'stroke-linejoin':'round'},N.tag);
 el('circle',{cx:-4,cy:-1,r:3.5,fill:INK},N.tag);text(N.tag,20,6,18,INK,'Mia');
 N.gold=el('g',{},s);for(const [x,y,k] of [[-64,-34,1],[62,-40,.7],[70,8,.5]])
  el('path',{d:'M0 -18L5 -5L18 0L5 5L0 18L-5 5L-18 0L-5 -5Z',fill:'#fff',stroke:INK,'stroke-width':3,transform:`translate(${x} ${y}) scale(${k})`},N.gold);
 N.wrong=el('g',{},s);
 const badge=(w,h,lines)=>{const g=el('g',{},N.wrong);el('rect',{x:-w/2,y:-h/2,width:w,height:h,rx:16,fill:INK,stroke:'#fff','stroke-width':3},g);
  lines.forEach((words,i)=>text(g,0,6+(i-(lines.length-1)/2)*18,17,'#fff',words));return g};
 N.badge=[badge(132,32,['✕ wrong car']),badge(76,46,['✕ wrong','car'])];
},
draw(S){
 const g=S.good,narrow=L.narrow,fill=(on,edit)=>edit?EDIT:on?HOT:'#fff';
 N.jobs.forEach((q,j)=>{
  const [a,b]=S.cards[j],two=!!b;
  // on the job's name, running wins over edited, so it's clear which job is being called
  set(q.pr,{fill:fill(S.run==j,S.pink[j]&&S.run!=j)});set(q.cr,{fill:fill(S.run==j,S.pink[j])});set(q.card,{opacity:1-g});
  q.a.textContent=a;q.b.textContent=b;
  set(q.a,{y:two?narrow?-4:-6:7});set(q.b,{y:narrow?18:24});
 });
 // without makeToy() at the bottom, the picture sits lower, in the middle of the stage
 set(N.all,{transform:`translate(0 ${(1-g)*L.drop})`});
 set(N.pipes,{opacity:g});set(N.shared,{opacity:g});
 set(N.sr,{fill:fill(g>.5&&S.run>=0,false)});
 // the factory in use slides up and plugs in
 const using=S.kind=='robot'?1:0;
 [N.car,N.bot].forEach((q,i)=>{
  const k=i==using?S.swap:1-S.swap,x=lerp(L.rest[i][0],L.plug[0],k),y=lerp(L.rest[i][1],L.plug[1],k),vis=i?S.bot:1;
  put(q.g,x,y,vis>0?.85+.15*Math.min(1,vis):0,Math.min(1,vis)*g);
  set(q.r,{fill:fill(S.run>=0&&i==using,S.pinkPlug[i])});q.t.textContent=i?'new Robot()':S.car;
 });
 S.jobs.forEach((e,j)=>{
  const q=N.toys[j],[bx,by]=L.bench[j],dx=j==1?L.out[0]:0,size=(j==1?1:L.one)*L.toy;
  if(!e){put(q.art.g,0,0,0);q.label.textContent='';return}
  // out of the card that made it, or out of makeToy(), and on to the bench
  const from=g>.5?L.shared:L.card[j],k=inOut(p(e.age,0,.6)),gold=j==2&&e.age>.7;
  put(q.art.g,lerp(from[0],bx+dx,k),lerp(from[1],by+(narrow?6:0),k),e.age>0?lerp(.3,size,k):0,p(e.age,0,.15));
  q.art.show(e.toy,gold);q.label.textContent=e.age>.6?(gold?'gold ':'')+NAME[e.toy]:'';
 });
 const [ox,oy]=L.bench[0],order=S.jobs[0];
 put(N.box,ox,oy+(narrow?6:0),order?back(p(order.age,.6,.4))*(narrow?.62:1.05):0);
 const [rx,ry]=L.bench[1],rep=S.jobs[1],had=S.had;
 if(had){const k=inOut(p(had.age,0,.45));
  put(N.old.art.g,lerp(rx-L.pw/2+20,rx+L.in[0],k),ry+(narrow?8:6),L.toy*.82,p(had.age,0,.2));
  N.old.art.show(had.toy,false,true);set(N.old.art.g,{transform:N.old.art.g.getAttribute('transform')+' rotate(-9)'});
  N.old.label.textContent='sent back';
 }else{put(N.old.art.g,0,0,0);N.old.label.textContent=''}
 const [tx,ty,ts]=L.tag;put(N.tag,rx+L.out[0]+tx,ry+ty,rep?back(p(rep.age,.7,.4))*ts:0);
 const s=S.jobs[2],[gx,gy]=L.bench[2];
 put(N.gold,gx,gy,s?back(p(s.age,.7,.4))*(narrow?.7:1):0);
 // on the bench of the job that made the wrong car. Wide: along the foot of the bench, under its labels.
 // Narrow: between the two toys on replacements, and beside the toy on the others, clear of the box and awning
 const job=S.bench??1,[wx,wy]=L.bench[job],beside=narrow&&job!=1;
 N.badge.forEach((g,i)=>set(g,{opacity:i==(beside?1:0)?1:0}));
 put(N.wrong,...narrow?beside?[wx+96,wy+4]:[wx-30,wy-47]:[wx+(job==1?L.out[0]:0),wy+112],back(p(S.wrong,0,.4)));
},
frame(t){
 const run=RUNS.filter(r=>r.at<=t).at(-1),S=view(run.good,run.flags,run.events,t),good=!!run.good;
 S.good=inOut(p(t,32,.6));
 // edited places stay pink until the second call, as their lines do
 const marked=run.change&&t<run.calls[1][0];
 S.pink=[0,1,2].map(j=>marked&&!good&&(run.flags.eo?!!run.flags['e'+X[j]]:true));
 S.pinkPlug=[marked&&good&&!!run.flags.electric,marked&&good&&!run.flags.electric];
 if(good&&run.flags.robot)S.bot=run.at==45.6?back(p(t,45.6,.6)):1;
 S.wrong=run.at==20.8?t-26:0;S.bench=1;
 S.bad=p(t,26,.4)*(1-p(t,32,.4));
 return S;
},

lab:(()=>{let m,c,text;
 const list=a=>a.length>1?a.slice(0,-1).join(', ')+' and '+a.at(-1):a[0];
 const flags=()=>m.good?{robot:1,...m.one&&{electric:1}}:{robot:1,...Object.fromEntries(X.map((x,j)=>['e'+x,m.three[j]]).filter(f=>f[1]))};
 const clear=words=>{m.events=[];m.wrong=null;text=words};
 const electric=()=>CALL.filter((_,j)=>m.three[j]);
 const switched=()=>m.good?m.one?'CarFactory now makes electric cars. Try the jobs.':'CarFactory makes wind-up cars again. Try the jobs.'
  :electric().length?`Cars have gone electric in ${list(electric())}. Try the jobs.`:'Every job makes a wind-up car again.';
 const words=(job,toy)=>{
  const who=CALL[job];
  if(toy=='robot')return m.good?'RobotFactory’s makeToy() made the robot. The job itself was the same as for a car.':`${who} made a robot. Its robot check ran, so the car it makes doesn’t matter.`;
  if(m.good)return m.one?`${who} asked CarFactory, so it got an electric car. All three jobs ask the same place, so they can’t disagree.`
   :`${who} asked CarFactory, and got a wind-up car. That’s right: cars haven’t gone electric yet.`;
  const done=electric(),left=CALL.filter((_,j)=>!m.three[j]);
  if(!done.length)return `${who} made a wind-up car, which is right: cars haven’t gone electric yet.`;
  if(toy=='wind')return `Wrong car. Cars have gone electric in ${list(done)}, but ${who} was never changed, so it made a wind-up one. Nothing warned you.`;
  return `${who} made an electric car. `+(left.length?`${list(left)} still ${left.length>1?'make':'makes'} wind-up cars.`:'You changed all three, so they agree.');
 };
 const act=job=>{
  const x=model(m.good,flags()),toy=x.make(job,m.kind);
  m.events.push({at:c,job,kind:m.kind,toy,ran:x.tags(job,m.kind),...job==1&&{had:x.had(m.kind)}});
  m.wrong=!m.good&&toy=='wind'&&m.three.some(Boolean)?c:null;m.bench=job;
  text=words(job,toy);
 };
 return{
 init(box){
  c=0;m={good:0,kind:'car',three:[0,0,0],one:0};
  clear('Make some toys, then make cars go electric and try each job again.');
  let one,three;
  const show=()=>{if(one){one.hidden=!m.good;three.hidden=!!m.good}};
  choice(box,'Version',['Without','With Factory Method'],i=>m.good==i,i=>{m.good=i;show();clear('Make a toy. Then make cars go electric and see what each job hands out.')});
  choice(box,'Toy',['Car','Robot'],i=>(m.kind=='robot')==i,i=>{m.kind=i?'robot':'car';clear(`Now press a job to make a ${m.kind}.`)});
  three=choice(box,'Cars go electric in',CALL,i=>!!m.three[i],i=>{m.three[i]^=1;clear(switched())});
  one=choice(box,'Cars go electric in',['CarFactory'],()=>!!m.one,()=>{m.one^=1;clear(switched())});
  show();
  actions(box,'Make a toy',['Order','Replace','Sample'],act);
 },
 frame(dt){c+=dt;
  // with motion reduced, show the finished picture for each click instead of moving
  const still=calm(),last=m.events.at(-1),t=still&&last?last.at+5:c,S=view(m.good,flags(),m.events,t);
  S.good=m.good;S.pink=[false,false,false];S.pinkPlug=[false,false];
  S.wrong=m.wrong==null?0:(still?5:c-m.wrong-.6);S.bench=m.bench;
  S.bad=m.wrong==null?0:still?1:p(c,m.wrong+.6,.4);
  return S},
 cue:()=>({code:m.good?'good':'bad',show:Object.keys(flags()),on:m.events.at(-1)?.ran||[]}),
 say:()=>text}})()
});
}
