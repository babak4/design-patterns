{
// The same rules as the JavaScript example, so the animation and the sandbox can't drift from it.
// Each call returns the names of the lines that ran. flash is change 1; change 2 is calling hold().
function model(good,flash){
 const m={waiting:false,walking:false,flashing:false,held:false,state:'Cars',
  man:()=>good?{Walk:'green',Flashing:'flashing'}[m.state]||'red':m.flashing?'flashing':m.walking?'green':'red',
  press(){
   if(good){const cars=m.state=='Cars';if(cars)m.state='Requested';return['press',cars?'cars':'base-press']}
   if(m.walking)return['p-walk'];if(m.flashing)return['p-flash'];if(m.held)return['p-held'];
   m.waiting=true;return['p-set']},
  tick(){
   if(good){const from=m.state,to={Requested:'Walk',Walk:flash?'Flashing':'Cars',Flashing:'Cars'}[from];if(to)m.state=to;
    return['tick',to?{Requested:'req',Walk:'walk',Flashing:'fl'}[from]:'base-tick']}
   if(m.held)return['t-held'];
   if(m.walking){m.walking=false;m.flashing=flash;return['t-walk']}
   if(m.flashing){m.flashing=false;return['t-flash']}
   if(m.waiting){m.waiting=false;m.walking=true;return['t-wait']}
   return[]},
  hold(){if(good)m.state='Held';else m.held=true;return good?['h','held']:['h']},
  release(){if(good)m.state='Cars';else m.held=false;return['r']}};
 return m;
}
const APP={press:['a-press'],tick:[],hold:['a-hold'],release:['a-rel']};
// What there is to see after a call
const snap=(m,good,at,call,ran=[])=>({at,call,ran,man:m.man(),want:good?m.state=='Requested':m.waiting&&m.man()=='red',
 held:good?m.state=='Held':m.held,state:m.state,flags:{waiting:m.waiting,walking:m.walking,flashing:m.flashing,held:m.held}});

// The story: each run starts a fresh crossing and makes these calls at these times.
// A run that brings a change marks the edited lines, with a note, from its start until its second call.
const RUNS=[
 {at:0,calls:[[2,'press'],[4.4,'tick'],[7.8,'tick']]},
 {at:13.6,flash:true,change:{edit:['+flash'],touch:'1 new flag, and edits in all three methods'},calls:[[15.4,'press'],[16.4,'tick'],[18,'tick'],[19.4,'tick']]},
 {at:20.8,flash:true,hold:true,change:{edit:['+hold'],touch:'1 new flag, 2 new methods, and checks in press and tick'},calls:[[22,'press'],[23,'tick'],[24.8,'hold'],[28.4,'tick']]},
 {at:32,good:true,calls:[[34,'press'],[35.8,'tick'],[39.4,'tick']]},
 {at:45.6,good:true,flash:true,change:{edit:['+flash'],touch:'1 new class, and 1 line changed in Walk'},calls:[[46.8,'press'],[47.9,'tick'],[49.1,'tick'],[50.3,'tick']]},
 {at:51,good:true,flash:true,hold:true,change:{edit:['+hold'],touch:'1 new class and 2 new methods. No other state was edited.'},calls:[[52.2,'press'],[53.2,'tick'],[55,'hold'],[57.4,'tick'],[59.6,'release']]},
];
const STEPS=RUNS.flatMap(r=>{const m=model(r.good,r.flash);
 return[{...snap(m,r.good,r.at),run:r},...r.calls.map(([at,call])=>{const ran=[...m[call](),...APP[call]];return{...snap(m,r.good,at,call,ran),run:r}})]});
// The ambulance drives in, then either goes through or is stuck at the line
const AMB=[{from:23.6,hold:24.8,stuck:true,end:32},{from:53.8,hold:55,go:55.6,end:62}];
const ambAt=(a,t)=>{const base=x=>x<a.hold?.6*inOut(p(x,a.from,a.hold-a.from)):a.stuck?lerp(.6,1,inOut(p(x,a.hold,1.2))):.6;
 return a.go!=null&&t>a.go?lerp(base(a.go),2,p(t,a.go,1.8)):base(t)};

// Where the car is: 0 is off the left, 1 is the stop line, 2 is off the right
function carAt(steps,t){
 let u=.3,at=0,stop=false;
 const drive=to=>{const d=(to-at)*.65;at=to;
  if(!stop)u=(u+d)%2;else if(u<=1)u=Math.min(1,u+d);else{u+=d;if(u>=2)u=Math.min(1,u-2)}};
 for(const s of steps){if(s.at>t)break;drive(s.at);stop=s.man!='red'||s.held}
 drive(t);return u;
}
// Where the three walkers are: 0 is the near kerb, 1 is across
function peopleAt(steps,t){
 let go=null,stop=null,loop=null,want=null;
 for(const s of steps){
  if(s.at>t)break;
  if(!s.call){go=stop=loop=want=null;continue}
  if(s.man!='red'){if(go==null||stop!=null){go=s.at;stop=loop=null}if(s.held&&loop==null)loop=s.at}
  else if(go!=null&&stop==null)stop=s.at;
  want=s.want?want??s.at:null;
 }
 return[0,1,2].map(i=>{
  if(go==null||want!=null)return{k:0,o:want==null?0:p(t,want+i*.1,.3)};
  const walked=x=>{const k=clamp((x-go-i*.55)/1.9);return loop!=null&&x>loop?(clamp((loop-go-i*.55)/1.9)+(x-loop)/1.9)%1:k};
  if(stop==null)return{k:walked(t),o:1};
  const k=walked(stop);return{k:k?Math.min(1,k+(t-stop)*1.6):0,o:1-p(t,stop+1.2,.4)};
 });
}
// Everything draw() needs about the crossing at time t
function view(steps,t){
 const s=steps.filter(x=>x.at<=t).pop(),call=steps.filter(x=>x.at<=t&&x.call).pop(),age=call&&call.at>=s.at?t-call.at:9;
 return{man:s.man,blink:Math.floor(t*3)%2,flags:s.flags,state:s.state,car:carAt(steps,t),people:peopleAt(steps,t),
  call:age<1.3?call.call+'()':'',pop:back(p(age,0,.3)),press:age<.35&&call.call=='press'};
}

const SHOW=r=>r.hold?['flash','hold','amb']:r.flash?['flash','t3']:[];
const cue=(at,c)=>[at,c];
const CUES=[
 ...STEPS.map(s=>cue(s.at,{code:s.run.good?'good':'bad',show:SHOW(s.run),on:s.ran,...s.run.calls.findIndex(c=>c[0]==s.at)<1?s.run.change:null})),
 cue(24,{code:'bad',show:SHOW({hold:1})}),
 cue(26.4,{code:'bad',show:SHOW({hold:1}),on:['man'],touch:'walking is still true, so man() still says green.'}),
].sort((a,b)=>a[0]-b[0]);                       // at the same moment, the later entry wins

const FLAGS=['waiting','walking','flashing','held'],STATES=['Cars','Requested','Walk','Flashing','Held'];
let N,L;

addLesson({id:'state',name:'State',ground:[92,56,163],end:62,still:23.6,model,
alt:'A pedestrian crossing with a button, a green man, a car and an ambulance, run first by true or false flags, then by one state at a time',
chapters:[[0,'The use case'],[12,'What goes wrong'],[32,'With State'],[45,'Same changes again'],[62,'Try it']],
caps:[[0,'A crossing has a button and a green man. The obvious code is one class, with a true or false flag for each thing going on.'],
 [5.4,'It works. Press, the timer turns the man green, and later turns it red again.'],
 [12,'Change 1: flash the green man before the lights change back. That takes a new flag, and edits in all three methods.'],
 [20.6,'Change 2: hold the crossing for an ambulance. hold() sets another flag, and press and tick check it.'],
 [26.4,'The ambulance is waiting, and people are still told to cross. hold() set held, but walking is still true.'],
 [32,'With State, each thing the crossing can be doing is a class. Crossing holds exactly one, and passes press and tick to it.'],
 [39,'It looks like Strategy. But there, something outside picks the rule. Here the crossing moves itself on.'],
 [45,'Change 1: flashing is a new class. The only other edit is one line in Walk.'],
 [51,'Change 2: hold() puts the crossing in a new state, Held, where the man is red.'],
 [56.2,'The man turned red at once. The crossing left Walk, so nothing is left saying green.']],
quiz:{at:24.5,text:'People are crossing when an ambulance calls hold(). What will the green man do?',
 options:['Turn red','Stay green','Start flashing','It will crash'],answer:1,
 hint:'Which flags does hold() change? Which one does man() look at?',
 right:'Yes. hold() only sets held. walking is still true, so man() says green, and tick() now returns before it can change that.',
 wrong:'Not quite. Look at what man() reads, and whether hold() changes it.'},
cues:CUES,
compare:[['Flash before changing back','Add a flag, and edit press, tick and man.','Write a Flashing class, and change one line in Walk.'],
 ['Hold for an ambulance','Add a flag and two methods, and check the flag in press and tick.','Add a Held class and two methods. No other state changes.'],
 ['See what the crossing is doing','Read every flag, and work out which mix you’re in.','Look at one field, crossing.state.']],
use:'What an object does depends on what happened before, and each mode has its own behaviour. It’s shaped like Strategy, but with Strategy something outside picks the rule, and with State the object moves itself on.',
skip:'There are two modes and little to do in each, so one flag is enough. One mode field instead of several flags also fixes this bug. State is worth it when each state also has its own behaviour or data.',
watch:'State doesn’t check your transitions, so you can still move to the wrong state. And this crossing is simplified: a real one would give people time to clear the road.',
note:{js:'A state can be a plain object with its own press and tick functions. Libraries such as XState go further, and have you list the allowed moves.',
 ts:'If one mode field is enough, a union type such as \'cars\' | \'walk\' lets the compiler catch a misspelt mode.',
 py:'A name is only looked up when a method runs, so one state class can create another that is defined further down. For a single mode field, use an Enum.'},
code:{bad:{js:`
=== crossing
class Crossing {
  waiting = false;
  walking = false;
  flashing = false; §+flash
  held = false; §+hold

  press() {
    if (this.walking) return; §p-walk
    if (this.flashing) return; §+flash p-flash
    if (this.held) return; §+hold p-held
    this.waiting = true; §p-set
  }
  tick() {
    if (this.held) return; §+hold t-held
    if (this.walking) { §t-walk
      this.walking = false; §t-walk
      this.flashing = true; §+flash t-walk
    } else if (this.flashing) { §+flash t-flash
      this.flashing = false; §+flash t-flash
    } else if (this.waiting) { §t-wait
      this.waiting = false; §t-wait
      this.walking = true; §t-wait
    }
  }
  man() {
    if (this.flashing) return 'flashing'; §+flash man
    return this.walking ? 'green' : 'red'; §man
  }
  hold() { §+hold h
    this.held = true; §+hold h
  } §+hold h
  release() { §+hold r
    this.held = false; §+hold r
  } §+hold r
}
=== app
const crossing = new Crossing();
crossing.press(); §a-press
crossing.tick();
crossing.tick(); §-amb
crossing.tick(); §+t3 -amb
crossing.hold(); §+amb a-hold
crossing.tick(); §+amb
crossing.release(); §+amb a-rel`,ts:`
=== crossing
class Crossing {
  waiting = false;
  walking = false;
  flashing = false; §+flash
  held = false; §+hold

  press() {
    if (this.walking) return; §p-walk
    if (this.flashing) return; §+flash p-flash
    if (this.held) return; §+hold p-held
    this.waiting = true; §p-set
  }
  tick() {
    if (this.held) return; §+hold t-held
    if (this.walking) { §t-walk
      this.walking = false; §t-walk
      this.flashing = true; §+flash t-walk
    } else if (this.flashing) { §+flash t-flash
      this.flashing = false; §+flash t-flash
    } else if (this.waiting) { §t-wait
      this.waiting = false; §t-wait
      this.walking = true; §t-wait
    }
  }
  man(): string {
    if (this.flashing) return 'flashing'; §+flash man
    return this.walking ? 'green' : 'red'; §man
  }
  hold() { §+hold h
    this.held = true; §+hold h
  } §+hold h
  release() { §+hold r
    this.held = false; §+hold r
  } §+hold r
}
=== app
const crossing = new Crossing();
crossing.press(); §a-press
crossing.tick();
crossing.tick(); §-amb
crossing.tick(); §+t3 -amb
crossing.hold(); §+amb a-hold
crossing.tick(); §+amb
crossing.release(); §+amb a-rel`,py:`
=== crossing
class Crossing:
    def __init__(self):
        self.waiting = False
        self.walking = False
        self.flashing = False §+flash
        self.held = False §+hold

    def press(self):
        if self.walking: §p-walk
            return §p-walk
        if self.flashing: §+flash p-flash
            return §+flash p-flash
        if self.held: §+hold p-held
            return §+hold p-held
        self.waiting = True §p-set

    def tick(self):
        if self.held: §+hold t-held
            return §+hold t-held
        if self.walking: §t-walk
            self.walking = False §t-walk
            self.flashing = True §+flash t-walk
        elif self.flashing: §+flash t-flash
            self.flashing = False §+flash t-flash
        elif self.waiting: §t-wait
            self.waiting = False §t-wait
            self.walking = True §t-wait

    def man(self):
        if self.flashing: §+flash man
            return "flashing" §+flash man
        return "green" if self.walking else "red" §man
 §+hold
    def hold(self): §+hold h
        self.held = True §+hold h
 §+hold
    def release(self): §+hold r
        self.held = False §+hold r
=== app
crossing = Crossing()
crossing.press() §a-press
crossing.tick()
crossing.tick() §-amb
crossing.tick() §+t3 -amb
crossing.hold() §+amb a-hold
crossing.tick() §+amb
crossing.release() §+amb a-rel`},
good:{js:`
=== crossing
class Crossing {
  state = new Cars();
  press() { this.state.press(this); } §press
  tick() { this.state.tick(this); } §tick
  man() { return this.state.man; }
  hold() { this.state = new Held(); } §+hold h
  release() { this.state = new Cars(); } §+hold r
}
=== states
class State {
  man = 'red';
  press(c) {} §base-press
  tick(c) {} §base-tick
}
class Cars extends State {
  press(c) { c.state = new Requested(); } §cars
}
class Requested extends State {
  tick(c) { c.state = new Walk(); } §req
}
class Walk extends State {
  man = 'green';
  tick(c) { c.state = new Cars(); } §-flash walk
  tick(c) { c.state = new Flashing(); } §+flash walk
}
class Flashing extends State { §+flash
  man = 'flashing'; §+flash
  tick(c) { c.state = new Cars(); } §+flash fl
} §+flash
class Held extends State {} §+hold held
=== app
const crossing = new Crossing();
crossing.press(); §a-press
crossing.tick();
crossing.tick(); §-amb
crossing.tick(); §+t3 -amb
crossing.hold(); §+amb a-hold
crossing.tick(); §+amb
crossing.release(); §+amb a-rel`,ts:`
=== crossing
class Crossing {
  state: State = new Cars();
  press() { this.state.press(this); } §press
  tick() { this.state.tick(this); } §tick
  man() { return this.state.man; }
  hold() { this.state = new Held(); } §+hold h
  release() { this.state = new Cars(); } §+hold r
}
=== states
class State {
  man = 'red';
  press(c: Crossing) {} §base-press
  tick(c: Crossing) {} §base-tick
}
class Cars extends State {
  press(c: Crossing) { c.state = new Requested(); } §cars
}
class Requested extends State {
  tick(c: Crossing) { c.state = new Walk(); } §req
}
class Walk extends State {
  man = 'green';
  tick(c: Crossing) { c.state = new Cars(); } §-flash walk
  tick(c: Crossing) { c.state = new Flashing(); } §+flash walk
}
class Flashing extends State { §+flash
  man = 'flashing'; §+flash
  tick(c: Crossing) { c.state = new Cars(); } §+flash fl
} §+flash
class Held extends State {} §+hold held
=== app
const crossing = new Crossing();
crossing.press(); §a-press
crossing.tick();
crossing.tick(); §-amb
crossing.tick(); §+t3 -amb
crossing.hold(); §+amb a-hold
crossing.tick(); §+amb
crossing.release(); §+amb a-rel`,py:`
=== crossing
class Crossing:
    def __init__(self):
        self.state = Cars()

    def press(self):
        self.state.press(self) §press

    def tick(self):
        self.state.tick(self) §tick

    def man(self):
        return self.state.man
 §+hold
    def hold(self): §+hold h
        self.state = Held() §+hold h
 §+hold
    def release(self): §+hold r
        self.state = Cars() §+hold r
=== states
class State:
    man = "red"
    def press(self, crossing): §base-press
        pass §base-press
    def tick(self, crossing): §base-tick
        pass §base-tick

class Cars(State):
    def press(self, crossing): §cars
        crossing.state = Requested() §cars

class Requested(State):
    def tick(self, crossing): §req
        crossing.state = Walk() §req

class Walk(State):
    man = "green"
    def tick(self, crossing): §walk
        crossing.state = Cars() §-flash walk
        crossing.state = Flashing() §+flash walk
 §+flash
class Flashing(State): §+flash
    man = "flashing" §+flash
    def tick(self, crossing): §+flash fl
        crossing.state = Cars() §+flash fl
 §+hold
class Held(State): §+hold held
    pass §+hold held
=== app
crossing = Crossing()
crossing.press() §a-press
crossing.tick()
crossing.tick() §-amb
crossing.tick() §+t3 -amb
crossing.hold() §+amb a-hold
crossing.tick() §+amb
crossing.release() §+amb a-rel`}},

build(s,narrow){
 L=narrow?{w:480,h:560,top:112,low:240,lanes:[144,208],zx:262,zw:80,car:.75,amb:.72,sig:388,sy:8,bx:450,cx:84,cy:44,title:[18,296],
   flag:{w:208,h:96,at:[[124,364],[356,364],[124,480],[356,480]],f:23},node:{w:124,h:48,f:21,at:[[74,422],[240,326],[406,422],[240,522],[240,422]]},arrow:19}
  :{w:960,h:530,top:98,low:248,lanes:[132,214],zx:590,zw:110,car:1,amb:1,sig:746,sy:4,bx:822,cx:120,cy:48,title:[40,304],
   flag:{w:196,h:128,at:[[150,400],[370,400],[590,400],[810,400]],f:28},node:{w:176,h:52,f:25,at:[[190,410],[480,328],[770,410],[480,492],[480,410]]},arrow:20};
 set(s,{viewBox:`0 0 ${L.w} ${L.h}`});N={flags:[],nodes:[],people:[]};
 const {top,low,zx,zw}=L;
 el('rect',{x:0,y:top-26,width:L.w,height:low-top+52,fill:'#fff',opacity:.2},s);
 el('rect',{x:0,y:top,width:L.w,height:low-top,fill:INK},s);
 el('path',{d:`M0 ${(top+low)/2}H${zx-16}M${zx+zw+16} ${(top+low)/2}H${L.w}`,stroke:'#fff','stroke-width':4,'stroke-dasharray':'22 18',opacity:.5},s);
 for(let y=top+8;y<low-10;y+=22)el('rect',{x:zx,y,width:zw,height:12,fill:'#fff'},s);
 el('path',{d:`M${zx-10} ${top+4}V${low-4}`,stroke:'#fff','stroke-width':6},s);
 // the signal: a red man above a green one, and the button beside it
 const sig=el('g',{transform:`translate(${L.sig} ${L.sy})`},s);
 el('rect',{x:-4,y:88,width:8,height:top-L.sy-88,fill:INK},sig);el('rect',{x:-32,y:0,width:64,height:92,rx:14,fill:INK,stroke:'#fff','stroke-width':3},sig);
 const man=(y,legs)=>{const g=el('g',{transform:`translate(0 ${y})`},sig);el('circle',{cy:-13,r:6},g);
  el('path',{d:legs,fill:'none','stroke-width':6,'stroke-linecap':'round','stroke-linejoin':'round'},g);return g};
 N.red=man(26,'M0 -5V6M-9 8V-4H9V8M0 6L-5 17M0 6L5 17');N.green=man(68,'M1 -5L-1 6M-12 3L-5 -4H4L12 1M-1 6L-10 17M-1 6L7 11L8 17');
 const btn=el('g',{transform:`translate(${L.bx} ${top-30})`},s);el('rect',{x:-4,y:0,width:8,height:30,fill:INK},btn);
 el('rect',{x:-22,y:-24,width:44,height:40,rx:9,fill:'#fff',stroke:INK,'stroke-width':4},btn);N.btn=el('circle',{cy:-4,r:11,fill:INK},btn);
 // a car and an ambulance
 const wheels=(g,x)=>[-x,x].forEach(cx=>el('circle',{cx,cy:22,r:11,fill:'#fff',stroke:INK,'stroke-width':5},g));
 N.car=el('g',{},s);el('rect',{x:-46,y:-14,width:92,height:36,rx:14,fill:'#5aa0ff'},N.car);el('path',{d:'M-28 -14L-16 -32H18L32 -14Z',fill:'#5aa0ff'},N.car);
 el('path',{d:'M-18 -16L-10 -27H0V-16ZM8 -16V-27H15L22 -16Z',fill:INK},N.car);wheels(N.car,27);
 N.amb=el('g',{},s);el('rect',{x:-66,y:-30,width:100,height:52,rx:8,fill:'#fff'},N.amb);el('path',{d:'M34 -16H52L66 4V22H34Z',fill:'#fff'},N.amb);
 el('path',{d:'M40 -10H50L58 3H40Z',fill:INK},N.amb);el('rect',{x:-66,y:4,width:132,height:8,fill:'#1faa59'},N.amb);
 el('text',{x:-16,y:-6,'text-anchor':'middle','font-size':24,fill:INK},N.amb,'999');
 N.lamp=el('rect',{x:-6,y:-42,width:28,height:14,rx:6},N.amb);wheels(N.amb,40);
 [0,1,2].forEach(()=>{const g=el('g',{},s);el('circle',{cy:-16,r:9,fill:HOT,stroke:INK,'stroke-width':3},g);
  el('rect',{x:-10,y:-7,width:20,height:26,rx:9,fill:HOT,stroke:INK,'stroke-width':3},g);N.people.push(g)});
 N.call=el('g',{},s);el('rect',{x:-70,y:-26,width:140,height:50,rx:25,fill:HOT},N.call);N.ct=el('text',{y:8,'text-anchor':'middle','font-size':24,fill:INK},N.call);
 // without: a row of switches
 N.without=el('g',{},s);
 el('text',{x:L.title[0],y:L.title[1],'font-size':20,fill:'#fff'},N.without,'Flags in Crossing');
 const F=L.flag;
 FLAGS.forEach(n=>{const g=el('g',{},N.without),r=el('rect',{x:-F.w/2,y:-F.h/2,width:F.w,height:F.h,rx:18},g);
  el('text',{y:-F.h/2+F.f+6,'text-anchor':'middle','font-size':F.f,fill:INK},g,n);
  const pill=el('rect',{x:-F.w/2+22,y:F.h/2-40,width:58,height:28,rx:14,stroke:INK,'stroke-width':3},g),knob=el('circle',{cy:F.h/2-26,r:9,fill:INK},g);
  N.flags.push({g,r,pill,knob,v:el('text',{x:F.w/2-22,y:F.h/2-18,'text-anchor':'end','font-size':22,fill:INK},g)})});
 // with: a ring of states, one of them lit
 N.with=el('g',{},s);const A=L.node,[cars,req,walk,fl,held]=A.at,hw=A.w/2,hh=A.h/2;
 el('text',{x:L.title[0],y:L.title[1],'font-size':20,fill:'#fff'},N.with,'crossing.state');
 el('path',{d:`M${cars[0]} ${cars[1]-hh}Q${cars[0]} ${req[1]} ${req[0]-hw} ${req[1]}M${req[0]+hw} ${req[1]}Q${walk[0]} ${req[1]} ${walk[0]} ${walk[1]-hh}M${walk[0]} ${walk[1]+hh}Q${walk[0]} ${fl[1]} ${fl[0]} ${fl[1]}Q${cars[0]} ${fl[1]} ${cars[0]} ${cars[1]+hh}`,
  fill:'none',stroke:'#fff','stroke-width':4,opacity:.7},N.with);
 const ix=narrow?44:92,iy=narrow?50:46;
 const moves=[['press',-1,-1],['tick',1,-1],['tick',1,1],['tick',-1,1]].map(([n,dx,dy])=>el('text',{x:held[0]+dx*(held[0]-cars[0]-ix),y:held[1]+dy*iy+6,'text-anchor':'middle','font-size':L.arrow,fill:'#fff'},N.with,n));
 N.last=moves[3];                                                          // from Flashing back to Cars
 N.back=el('g',{},N.with);el('path',{d:`M${held[0]-hw} ${held[1]}H${cars[0]+hw+4}m10 -7l-10 7l10 7`,fill:'none',stroke:'#fff','stroke-width':3,'stroke-dasharray':'6 5'},N.back);
 if(!narrow)el('text',{x:(held[0]+cars[0])/2,y:held[1]-10,'text-anchor':'middle','font-size':18,fill:'#fff'},N.back,'release()');
 STATES.forEach((n,i)=>{const g=el('g',{},N.with),r=el('rect',{x:-hw,y:-hh,width:A.w,height:A.h,rx:hh,stroke:'#fff','stroke-width':3},g);
  N.nodes.push({g,r,t:el('text',{y:A.f*.35,'text-anchor':'middle','font-size':A.f},g,n)})});
},
draw(S){
 const g=S.good,{top,low,zx,zw}=L,lit=S.man=='green'||S.man=='flashing'&&!S.blink;
 set(N.red.firstChild,{fill:S.man=='red'?'#ff5a3c':'#4a4660'});set(N.red.lastChild,{stroke:S.man=='red'?'#ff5a3c':'#4a4660'});
 set(N.green.firstChild,{fill:lit?'#3ddc84':'#4a4660'});set(N.green.lastChild,{stroke:lit?'#3ddc84':'#4a4660'});
 set(N.btn,{fill:S.press?HOT:INK,r:S.press?13:11});
 const along=(u,stop)=>u<=1?lerp(-100,stop,u):lerp(stop,L.w+100,u-1);
 put(N.car,along(S.car,zx-16-46*L.car),L.lanes[0],L.car);
 put(N.amb,along(S.amb??0,zx-16-66*L.amb),L.lanes[1],L.amb,S.amb==null?0:1);
 set(N.lamp,{fill:S.blink?'#5aa0ff':'#1d4fd8'});
 N.people.forEach((q,i)=>{const {k,o}=S.people[i];put(q,zx+zw*(.22+.28*i),lerp(top-20,low+16,k),o>0?1:0,o)});
 N.ct.textContent=S.call;put(N.call,L.cx,L.cy,S.call?S.pop:0);
 set(N.without,{opacity:1-g});set(N.with,{opacity:g});
 const F=L.flag;
 N.flags.forEach((q,i)=>{const n=FLAGS[i],vis=i<2?1:i==2?S.has.flash:S.has.hold,on=S.flags[n],[x,y]=F.at[i];
  put(q.g,x,y,vis>0?.8+.2*vis:0,Math.min(1,vis));set(q.r,{fill:S.pink==n?EDIT:on?HOT:'#fff'});
  set(q.pill,{fill:on?INK:'#fff'});set(q.knob,{cx:-F.w/2+(on?66:36),fill:on?HOT:INK});q.v.textContent=on?'true':'false'});
 N.nodes.forEach((q,i)=>{const n=STATES[i],vis=i<3?1:i==3?S.has.flash:S.has.hold,on=S.state==n,fill=on?HOT:S.pink==n?EDIT:null;
  put(q.g,...L.node.at[i],vis>0?(on?1.08:.8+.2*Math.min(1,vis)):0,Math.min(1,vis));
  set(q.r,{fill:fill||INK,stroke:fill?INK:'#fff'});set(q.t,{fill:fill?INK:'#fff'})});
 set(N.back,{opacity:S.has.hold});set(N.last,{opacity:Math.min(1,S.has.flash)});
},
frame(t){
 const good=t>=32,S=view(STEPS,t),a=AMB.find(a=>t>=a.from&&t<a.end);
 S.good=inOut(p(t,32,.6));S.amb=a?ambAt(a,t):null;
 S.has={flash:back(p(t,good?45.6:13.6,.6)),hold:back(p(t,good?51:20.8,.6))};
 const shown=lastOf([[0,''],[13.6,'flashing'],[15,''],[20.8,'held'],[22,''],[45.6,'Flashing'],[46.8,''],[51,'Held'],[52.2,'']],t);
 S.pink=shown[1];
 S.bad=p(t,25.8,.4)*(1-p(t,32,.4));
 return S;
},

lab:(()=>{let m,c,text;
 const CALLS=['press','tick','hold','release'];
 const reset=good=>{m={good,crossing:model(good,true),steps:[],amb:null,ran:[],red:null};m.steps.push(snap(m.crossing,good,c=0))};
 const words=(call,from,s)=>{
  const g=m.good,ran=m.ran;
  if(call=='press')return g?from=='Cars'?'Cars.press moved the crossing to Requested. Move the timer on.':`press() does nothing in ${from}.`
   :ran[0]=='p-set'?'press() set waiting to true. Move the timer on.':`press() returned early, because ${{'p-walk':'walking','p-flash':'flashing','p-held':'held'}[ran[0]]} is true.`;
  if(call=='tick'){
   if(g)return s.state==from?`${from} ignores the timer.`:`${from}.tick moved the crossing to ${s.state}.`;
   return{'t-held':'tick() returned at once, because held is true.','t-walk':s.man=='flashing'?'walking is off and flashing is on.':'walking is off, so the man is red.',
    't-flash':'flashing is off, so the man is red.','t-wait':'walking is on, so the man is green.'}[ran[0]]||'Nothing was waiting, so tick() did nothing.'}
  if(call=='hold')return s.man=='red'?g?'The crossing is in Held, so the man is red and the ambulance goes through.':'The man was already red, so the ambulance gets through. Try calling it while the man is green.'
   :`The ambulance is stuck: the man is still ${s.man}. hold() set held, but never cleared ${s.flags.walking?'walking':'flashing'}.`;
  if(g)return from=='Held'?'release() put the crossing back to Cars.':from=='Cars'?'release() set the crossing to Cars, though no ambulance was held. State didn’t check.'
   :`release() moved ${from} to Cars, with no ambulance held. State doesn’t check your transitions.`;
  return s.man=='red'?'release() set held to false.':`release() only set held to false. The man is still ${s.man}.`;
 };
 const act=call=>{const from=m.crossing.state,ran=m.crossing[call]();m.ran=[...ran,...APP[call]];
  const s=snap(m.crossing,m.good,c,call,m.ran);m.steps.push(s);text=words(call,from,s);
  if(call=='hold'){const stuck=s.man!='red';m.amb={from:c,hold:c+1,stuck,go:stuck?null:c+1.5}}
  if(call=='release'&&m.amb)m.amb.go??=c;
  m.red=s.held&&s.man!='red'?m.red??c:null};
 return{
 act,
 init(box){reset(0);text='Press the button, move the timer on, and call the ambulance while people cross. Then try the other version.';
  choice(box,'Version',['Without','With State'],i=>m.good==i,i=>{reset(i);text='A new crossing. Press the button, move the timer on, then call the ambulance.'});
  actions(box,'What happens',['Press the button','Move the timer on','Call the ambulance','Let it pass'],i=>act(CALLS[i]))},
 frame(dt){c+=dt;
  // with motion reduced, show one still picture for each click instead of moving
  const still=calm(),last=m.steps[m.steps.length-1],S=view(m.steps,still?last.at+1.2:c),a=m.amb;
  S.good=m.good;S.has={flash:1,hold:1};S.pink='';S.amb=a?ambAt(a,c):null;S.bad=m.red==null?0:p(c,m.red,.4);
  if(still){S.blink=0;S.call=last.call?last.call+'()':'';S.pop=1;S.amb=!a?null:a.stuck&&a.go==null?1:last.held?1.6:null;S.bad=m.red==null?0:1}
  if(S.amb>=2)S.amb=null;
  return S},
 cue:()=>({code:m.good?'good':'bad',show:['flash','hold','amb'],on:m.ran}),
 say:()=>text}})()
});
}
