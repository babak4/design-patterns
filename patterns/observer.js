{
const NAMES=['Display','Chart','Fan','Alarm'],TRIP=.8;
const fanSpeed=v=>v<=21?0:v<25?130:v<30?420:760;
let N,L;
const blank=()=>({n:3,temp:21,bad:0,good:0,shake:0,ring:0,digits:21,extra:[0,0],vals:[23,31],fan:0,alarm:0,cross:0,now:0,
 dev:NAMES.map((_,i)=>({in:1,dim:0,hit:0,wire:0,chip:0,slot:i})),msg:NAMES.map(()=>({k:-1,v:''}))});

addLesson({id:'observer',name:'Observer',ground:[36,80,216],end:62,still:26,
alt:'A temperature sensor connected to a display, a chart, a fan and an alarm',
chapters:[[0,'The use case'],[11,'What goes wrong'],[31,'With Observer'],[45,'Same changes again'],[62,'Try it']],
caps:[[0,'A sensor has to keep three devices up to date. The obvious code calls each one by name.'],
 [4.8,'It works. One new reading, three calls.'],
 [11,'Change 1: add an alarm. To reach it, you have to open up Sensor and edit it in three places.'],
 [18.6,'Change 2: the chart gets switched off. Sensor has no idea, so it still calls it.'],
 [25,'The chart throws an error, so the calls after it never run. It’s 31° and nobody told the fan or the alarm.'],
 [31,'Observer turns this around. Sensor keeps a list, and knows nothing about who is on it.'],
 [38.6,'When the reading changes, Sensor goes down the list and tells everyone.'],
 [45,'Change 1: add the alarm. It’s one new line in the app, and Sensor isn’t touched.'],
 [51,'Change 2: the chart unsubscribes before it switches off.'],
 [57.8,'Everyone still on the list hears about it. The fan speeds up and the alarm rings.']],
quiz:{at:22.9,text:'The chart is off, and 31° is about to go out. Who won’t get the reading?',
 options:['Only the chart','The chart, the fan and the alarm','Nobody will get it','Everybody will still get it'],answer:1,
 hint:'Look at the code. Sensor calls the devices one after another, in that order.',
 right:'Yes. The chart’s error stops setTemp, so every call after it is lost too.',
 wrong:'Not quite. Watch what the chart’s error does to the calls that come after it.'},
cues:[[0,{code:'bad'}],[4,{code:'bad',on:['set','temp']}],[5.2,{code:'bad',on:['c0']}],[6.3,{code:'bad',on:['c1']}],[7.4,{code:'bad',on:['c2']}],[9,{code:'bad'}],
 [14,{code:'bad',show:['alarm'],edit:['+alarm'],touch:'3 edits inside Sensor, and 1 wherever a Sensor is built'}],
 [18.6,{code:'bad',show:['alarm']}],[20,{code:'bad',show:['alarm','close'],on:['close']}],[21.5,{code:'bad',show:['alarm','close'],on:['set','temp']}],
 [23,{code:'bad',show:['alarm','close'],on:['c0']}],[24,{code:'bad',show:['alarm','close'],on:['c1']}],[24.8,{code:'bad',show:['alarm','close'],on:['c1'],touch:'Error here. The lines below it never run.'}],
 [31,{code:'good'}],[33.5,{code:'good',on:['s0','push']}],[35,{code:'good',on:['s1','push']}],[36.5,{code:'good',on:['s2','push']}],[38.6,{code:'good',on:['set','temp']}],[40.2,{code:'good',on:['loop']}],[43.2,{code:'good'}],
 [46,{code:'good',show:['alarm'],edit:['+alarm'],touch:'0 edits inside Sensor, and 1 new line in the app'}],
 [52,{code:'good',show:['alarm','close'],on:['unsub','filter']}],[54,{code:'good',show:['alarm','close'],on:['set','temp']}],[55.2,{code:'good',show:['alarm','close'],on:['loop']}],[58.5,{code:'good',show:['alarm','close']}]],
compare:[['Add an alarm','Edit Sensor in three places, then fix every line that builds a Sensor.','Add one subscribe line. Sensor stays as it was.'],
 ['Switch a device off while running','Sensor keeps calling it, and one failure stops every call after it.','The device unsubscribes and the others carry on.'],
 ['Test the sensor on its own','You need all four devices, or a stand-in for each.','Subscribe one stand-in and check what it hears.']],
use:'One thing changes, several others react, and that set of others can grow, shrink or change while the program runs.',
skip:'There is one listener and it will never change. A direct call is shorter and easier to follow.',
watch:'Listeners that never unsubscribe stay in memory. And in this simple loop, a subscriber that throws still stops the ones after it, so real versions often catch errors for each one.',
note:{js:'You already use this pattern: addEventListener in the browser and EventEmitter in Node are both Observer.',
 ts:'The Observer interface is the whole contract. Anything with a matching update method fits, with no need to extend a base class.',
 py:'A subscriber can be any callable, so many Python versions keep a list of functions. Django signals work on the same idea.'},
code:{bad:{js:`
=== sensor
class Sensor {
  constructor(display, chart, fan) { §-alarm
  constructor(display, chart, fan, alarm) { §+alarm
    this.display = display;
    this.chart = chart;
    this.fan = fan;
    this.alarm = alarm; §+alarm
  }

  setTemp(t) {
    this.temp = t; §temp
    this.display.show(t); §c0
    this.chart.addPoint(t); §c1
    this.fan.adjust(t); §c2
    this.alarm.check(t); §+alarm c3
  }
}
=== app
const sensor = new Sensor(
  display, chart, fan); §-alarm
  display, chart, fan, alarm); §+alarm
chart.close(); §+close close
sensor.setTemp(23); §-close set
sensor.setTemp(31); §+close set`,ts:`
=== sensor
class Sensor {
  temp = 21;

  constructor(
    private display: Display,
    private chart: Chart,
    private fan: Fan,
    private alarm: Alarm, §+alarm
  ) {}

  setTemp(t: number): void {
    this.temp = t; §temp
    this.display.show(t); §c0
    this.chart.addPoint(t); §c1
    this.fan.adjust(t); §c2
    this.alarm.check(t); §+alarm c3
  }
}
=== app
const sensor = new Sensor(
  display, chart, fan); §-alarm
  display, chart, fan, alarm); §+alarm
chart.close(); §+close close
sensor.setTemp(23); §-close set
sensor.setTemp(31); §+close set`,py:`
=== sensor
class Sensor:
    def __init__(self, display, chart, fan): §-alarm
    def __init__(self, display, chart, fan, alarm): §+alarm
        self.display = display
        self.chart = chart
        self.fan = fan
        self.alarm = alarm §+alarm

    def set_temp(self, t):
        self.temp = t §temp
        self.display.show(t) §c0
        self.chart.add_point(t) §c1
        self.fan.adjust(t) §c2
        self.alarm.check(t) §+alarm c3
=== app
sensor = Sensor(display, chart, fan) §-alarm
sensor = Sensor(display, chart, fan, alarm) §+alarm
chart.close() §+close close
sensor.set_temp(23) §-close set
sensor.set_temp(31) §+close set`},
good:{js:`
=== sensor
class Sensor {
  observers = [];

  subscribe(o) {
    this.observers.push(o); §push
  }

  unsubscribe(o) {
    this.observers = this.observers §filter
      .filter(x => x !== o); §filter
  }

  setTemp(t) {
    this.temp = t; §temp
    for (const o of this.observers) §loop
      o.update(t); §loop
  }
}
=== app
const sensor = new Sensor();
sensor.subscribe(display); §s0
sensor.subscribe(chart); §s1
sensor.subscribe(fan); §s2
sensor.subscribe(alarm); §+alarm s3
sensor.unsubscribe(chart); §+close unsub
chart.close(); §+close unsub
sensor.setTemp(23); §-close set
sensor.setTemp(31); §+close set`,ts:`
=== sensor
interface Observer {
  update(t: number): void;
}

class Sensor {
  temp = 21;
  private observers: Observer[] = [];

  subscribe(o: Observer): void {
    this.observers.push(o); §push
  }

  unsubscribe(o: Observer): void {
    this.observers = this.observers §filter
      .filter(x => x !== o); §filter
  }

  setTemp(t: number): void {
    this.temp = t; §temp
    for (const o of this.observers) §loop
      o.update(t); §loop
  }
}
=== app
const sensor = new Sensor();
sensor.subscribe(display); §s0
sensor.subscribe(chart); §s1
sensor.subscribe(fan); §s2
sensor.subscribe(alarm); §+alarm s3
sensor.unsubscribe(chart); §+close unsub
chart.close(); §+close unsub
sensor.setTemp(23); §-close set
sensor.setTemp(31); §+close set`,py:`
=== sensor
class Sensor:
    def __init__(self):
        self.observers = []

    def subscribe(self, o):
        self.observers.append(o) §push

    def unsubscribe(self, o):
        self.observers = [ §filter
            x for x in self.observers §filter
            if x is not o] §filter

    def set_temp(self, t):
        self.temp = t §temp
        for o in self.observers: §loop
            o.update(t) §loop
=== app
sensor = Sensor()
sensor.subscribe(display) §s0
sensor.subscribe(chart) §s1
sensor.subscribe(fan) §s2
sensor.subscribe(alarm) §+alarm s3
sensor.unsubscribe(chart) §+close unsub
chart.close() §+close unsub
sensor.set_temp(23) §-close set
sensor.set_temp(31) §+close set`}},

build(s,narrow){
 L=narrow?{w:480,h:550,sx:240,sy:178,r:78,ly:46,cw:110,ch:150,gap:118,g:.8,cy:463}:{w:960,h:530,sx:225,sy:205,r:118,ly:462,cw:310,ch:112,gap:128,g:.95,cx:795};
 set(s,{viewBox:`0 0 ${L.w} ${L.h}`});N={narrow,w:[],c:[],chips:[],m:[]};
 NAMES.forEach(()=>N.w.push(el('path',{fill:'none',stroke:'#fff','stroke-width':8,'stroke-linecap':'round',pathLength:1},s)));
 N.ring=el('circle',{cx:L.sx,cy:L.sy,fill:'none',stroke:HOT,'stroke-width':10},s);
 N.sensor=el('g',{},s);el('circle',{r:L.r,fill:'#fff'},N.sensor);
 const R=L.r-16;N.len=2*Math.PI*R;
 el('circle',{r:R,fill:'none',stroke:'#e4e2ec','stroke-width':12},N.sensor);
 N.arc=el('circle',{r:R,fill:'none','stroke-width':12,'stroke-linecap':'round',transform:'rotate(-90)'},N.sensor);
 N.temp=el('text',{'text-anchor':'middle',y:L.r*.2,'font-size':L.r*.66,fill:INK},N.sensor);
 el('text',{'text-anchor':'middle',y:L.r*.52,'font-size':narrow?17:22,fill:INK},N.sensor,'Sensor');
 const list=el('g',{transform:`translate(${L.sx} ${L.ly})`},s),cw=narrow?100:94;L.step=cw+8;
 N.title=el('text',{'text-anchor':'middle',y:-28,'font-size':20,fill:'#fff'},list);
 NAMES.forEach((_,i)=>el('rect',{x:(i-1.5)*L.step-cw/2,y:-18,width:cw,height:36,rx:9,fill:'none',stroke:'#fff','stroke-width':2,'stroke-dasharray':'5 6',opacity:.6},list));
 NAMES.forEach(n=>{const g=el('g',{},list),r=el('rect',{x:-cw/2-1,y:-19,width:cw+2,height:38,rx:10},g),x=el('text',{'text-anchor':'middle',y:7,'font-size':19},g,n);N.chips.push({g,r,x})});
 NAMES.forEach((name,i)=>{
  const g=el('g',{},s);N.c.push(g);
  el('rect',{x:-L.cw/2,y:-L.ch/2,width:L.cw,height:L.ch,rx:22,fill:'#fff'},g);
  el('text',narrow?{'text-anchor':'middle',y:-44,'font-size':20,fill:INK}:{x:-128,y:9,'font-size':28,fill:INK},g,name);
  const a=el('g',{transform:`translate(${narrow?'0 20':'76 0'}) scale(${L.g})`},g);
  if(i==0){el('rect',{x:-58,y:-42,width:116,height:84,rx:14,fill:INK},a);N.digits=el('text',{'text-anchor':'middle',x:3,y:17,'font-size':48,fill:'#fff'},a)}
  if(i==1){el('path',{d:'M-60 46H60',stroke:INK,'stroke-width':4,'stroke-linecap':'round'},a);
   N.bars=[20,21,20,22,21,0,0].map((v,k)=>{const b=el('rect',{x:-58+k*17,width:12,rx:3,fill:k>4?'#d93d22':'#2450d8'},a);if(v)set(b,{y:44-(v-13)*4.5,height:(v-13)*4.5});return b})}
  if(i==2){el('circle',{r:50,fill:'#e4e2ec'},a);N.blades=el('g',{},a);
   [0,120,240].forEach(r=>el('path',{d:'M0 0C-26 -10 -24 -44 4 -44C20 -42 14 -16 0 0Z',fill:INK,transform:`rotate(${r})`},N.blades));
   el('circle',{r:9,fill:HOT},a);el('circle',{r:50,fill:'none',stroke:INK,'stroke-width':5},a)}
  if(i==3){N.waves=el('path',{d:'M-48 -26C-58 -10 -58 8 -48 22M48 -26C58 -10 58 8 48 22',fill:'none',stroke:'#d93d22','stroke-width':6,'stroke-linecap':'round'},a);
   N.bell=el('g',{},a);el('circle',{cy:28,r:10,fill:INK},N.bell);N.dome=el('path',{d:'M-38 24C-26 14 -28 -6 -24 -20C-17 -44 17 -44 24 -20C28 -6 26 14 38 24Z'},N.bell)}
 });
 NAMES.forEach(()=>{const g=el('g',{},s);el('circle',{r:23,fill:HOT},g);N.m.push({g,x:el('text',{'text-anchor':'middle',y:8,'font-size':23,fill:INK},g)})});
 N.cross=el('g',{},s);el('circle',{r:27,fill:INK,stroke:'#fff','stroke-width':5},N.cross);el('path',{d:'M-9 -9L9 9M9 -9L-9 9',stroke:'#fff','stroke-width':6,'stroke-linecap':'round'},N.cross);
},

draw(S){
 const warm=clamp((S.temp-21)/9);
 N.temp.textContent=Math.round(S.temp)+'°';
 set(N.arc,{stroke:mix([36,80,216],[217,61,34],warm),'stroke-dasharray':`${N.len*clamp((S.temp-10)/26)} 9999`});
 put(N.sensor,L.sx+S.shake*8,L.sy);
 set(N.ring,{r:L.r+S.ring*50,opacity:S.ring>0&&S.ring<1?1-S.ring:0});
 N.title.textContent=S.good?'observers, a list filled at run time':'names written into Sensor’s code';
 S.dev.forEach((d,i)=>{
  const off=i-(S.n-1)/2;
  const x=N.narrow?240+off*L.gap:L.cx,y=N.narrow?L.cy:265+off*L.gap,mv=(1-d.in)*90+d.hit*14;
  put(N.c[i],N.narrow?x:x+mv,N.narrow?y+mv:y,1,d.in*(1-.5*d.dim));
  const o=i-1.5,b=N.narrow?[[x,y-L.ch/2],[x,y-L.ch/2-60],[L.sx+o*34,L.sy+L.r+70],[L.sx+o*34,L.sy+L.r-(Math.abs(o)>1?22:6)]]
   :[[x-L.cw/2,y],[x-L.cw/2-120,y],[L.sx+L.r+130,L.sy+o*48],[L.sx+L.r-(Math.abs(o)>1?28:7),L.sy+o*48]];
  set(N.w[i],{d:`M${b[0]} C${b[1]} ${b[2]} ${b[3]}`,'stroke-dasharray':`${d.wire} 9`,opacity:d.wire>0?1:0});
  const c=N.chips[i];put(c.g,(d.slot-1.5)*L.step,0,Math.max(0,d.chip));set(c.r,{fill:S.good?'#fff':INK});set(c.x,{fill:S.good?INK:'#fff'});
  const m=S.msg[i],k=1-inOut(clamp(m.k)),u=1-k,q=[0,1].map(a=>u**3*b[0][a]+3*u*u*k*b[1][a]+3*u*k*k*b[2][a]+k**3*b[3][a]);
  put(N.m[i].g,q[0],q[1],m.k>0&&m.k<1?Math.min(1,m.k*8,(1-m.k)*8):0);N.m[i].x.textContent=m.v;
  if(i===(S.failAt??1))put(N.cross,b[0][0]-(N.narrow?0:24),b[0][1]-(N.narrow?24:0),Math.max(0,S.cross));
 });
 N.digits.textContent=S.digits+'°';
 S.extra.forEach((g,k)=>{const a=Math.max(0,(S.vals[k]-13)*4.5*g);set(N.bars[5+k],{y:44-a,height:a})});
 set(N.blades,{transform:`rotate(${S.fan})`});
 set(N.waves,{opacity:S.alarm});set(N.dome,{fill:S.alarm?'#d93d22':INK});set(N.bell,{transform:`rotate(${S.alarm*16*Math.sin(S.now*28)})`});
},

frame(t){
 const S=blank(),good=t>=31,D=S.dev;S.good=good;S.now=t;
 for(const [a,x,y] of [[4,21,23],[21.5,23,31],[31.1,31,21],[39,21,23],[54,23,31]])if(t>=a)S.temp=lerp(x,y,inOut(p(t,a,.9)));
 for(const a of [4.8,22.3,39.8,54.8])if(t>=a&&t<a+1.1)S.ring=p(t,a,1.1);
 const al=good?inOut(p(t,46,.8)):inOut(p(t,12.4,.8))*(1-p(t,30.7,.3));
 S.n=3+al;
 D.forEach((d,i)=>{
  d.in=i==3?al:Math.min(1.1,back(p(t,.1+i*.15,.7)));
  const plug=good?[33.5,35,36.5,47.4][i]:[.8,1,1.2,14.6][i];
  d.wire=inOut(p(t,plug,.8));d.chip=back(p(t,plug+.7,.45));
  if(!good){const g=1-p(t,30.5,.5);d.wire*=g;d.chip*=g}
 });
 D[1].dim=good?inOut(p(t,53,.6)):p(t,20,.5)*(1-p(t,30.5,.5));
 if(good){const u=inOut(p(t,52,.8));D[1].wire*=1-u;D[1].chip*=1-u;D[2].slot-=inOut(p(t,52.6,.6));D[3].slot-=inOut(p(t,52.6,.6))}
 const waves=good?[[[40.2,41,41.8],23],[[55.2,null,56,56.8],31]]:[[[5.2,6.3,7.4],23],[[23,24],31]];
 waves.forEach(([times,v],w)=>times.forEach((a,i)=>{
  if(a==null)return;const k=(t-a)/TRIP;if(k>0&&k<1)S.msg[i]={k,v};if(k<1)return;
  D[i].hit+=kick(t,a+TRIP);if(!good&&w==1&&i==1)return;
  if(i==0)S.digits=v;if(i==1)S.extra[w]=back(p(t,a+TRIP,.6));if(i==3)S.alarm=1;
 }));
 const I=x=>x<0?0:x<1?x*x/2:x-.5;
 S.fan=130*(I(t-8.2)-I(t-31))+130*I(t-42.6)+630*I(t-56.8);
 S.shake=good?0:kick(t,14);
 S.cross=good?0:back(p(t,24.8,.4))*(1-p(t,30.5,.5));S.bad=p(t,24.8,.4)*(1-p(t,30.8,.6));
 return S;
},

lab:(()=>{let m,c,text;
 const READ=[19,23,27,31],and=a=>new Intl.ListFormat('en-GB').format(a);
 const land=(j)=>{j.done=1;if(j.fail){m.failAt=j.i;m.cross=c;text=`${NAMES[j.i]} is off, but Sensor called it anyway and it threw.${j.i<3?' '+and(NAMES.slice(j.i+1))+' never got the reading.':''}`;return}
  const v=j.v;m.hit[j.i]=c;if(j.i==0)m.digits=v;if(j.i==1){m.vals=[m.vals[1],v];m.g=c}if(j.i==2)m.speed=fanSpeed(v);if(j.i==3)m.alarm=v>30?1:0};
 const flush=()=>{m.q.forEach(j=>j.done||land(j));m.q=[]};
 const send=v=>{flush();m.cross=null;m.from=m.temp;m.temp=v;m.at=c;let k=0;
  for(let i=0;i<4;i++){if(!m.on[i]&&m.good)continue;m.q.push({i,v,at:c+.8+.6*k++,fail:!m.on[i]});if(!m.on[i])break}
  const told=NAMES.filter((_,i)=>m.on[i]),out=NAMES.filter((_,i)=>!m.on[i]);
  text=m.good?(told.length?`Sensor told ${and(told)}.`:'The list is empty, so there was nobody to tell.')+(out.length?` ${and(out)} ${out.length>1?'aren’t':'isn’t'} on the list, so nothing broke.`:''):'Sensor calls each device by name, in order.'};
 return{
 init(box){c=0;m={good:0,on:[1,1,1,1],temp:21,from:21,at:-9,digits:21,vals:[21,21],g:-9,speed:0,angle:0,alarm:0,q:[],hit:[-9,-9,-9,-9],w:[1,1,1,1],cross:null};
  text='Switch a device off, then send a reading. Try it both ways.';
  choice(box,'Version',['Without','With Observer'],i=>m.good==i,i=>{flush();m.good=i;m.cross=null;text=i?'Now switching a device off also unsubscribes it. Send a reading.':'Sensor calls all four by name. Switch one off and send a reading.'});
  choice(box,'Devices on',NAMES,i=>!!m.on[i],i=>{flush();m.cross=null;m.on[i]^=1});
  choice(box,'Send a reading',READ.map(v=>v+'°'),i=>m.temp==READ[i],i=>send(READ[i]))},
 frame(dt){c+=dt;const S=blank();S.n=4;S.good=m.good;S.now=c;
  S.temp=lerp(m.from,m.temp,inOut(p(c,m.at,.6)));S.ring=p(c,m.at+.4,1);
  m.q.forEach(j=>{const k=(c-j.at)/TRIP;if(k>0&&k<1)S.msg[j.i]={k,v:j.v};if(k>=1&&!j.done)land(j)});
  m.angle+=m.speed*dt;S.fan=m.angle;S.digits=m.digits;S.alarm=m.alarm;S.vals=m.vals;S.extra=[1,back(p(c,m.g,.5))];
  let slot=0;S.dev.forEach((d,i)=>{const want=m.on[i]||!m.good?1:0;m.w[i]+=(want-m.w[i])*(dt?Math.min(1,dt*9):1);if(Math.abs(want-m.w[i])<.01)m.w[i]=want;
   d.wire=d.chip=m.w[i];d.dim=m.on[i]?0:1;d.hit=kick(c,m.hit[i]);d.slot=slot;slot+=m.w[i]});
  if(m.cross!=null){S.cross=back(p(c,m.cross,.4));S.bad=p(c,m.cross,.4);S.failAt=m.failAt}
  return S},
 cue(){const a=m.q.find(j=>!j.done&&c>=j.at),show=['alarm'],swap=[['23',m.temp]],hide=m.good?m.on.map((v,i)=>v?'':'s'+i).filter(Boolean):[];if(m.cross!=null)return{code:'bad',show,swap,on:['c'+m.failAt],touch:'Error here. Any lines below it never run.'};
  return{code:m.good?'good':'bad',show,swap,hide,on:a?[m.good?'loop':'c'+a.i]:[]}},
 say:()=>text}})()
});
}
