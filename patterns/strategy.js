{
const M=['Standard','Express','Pickup','Bike'];           // delivery methods
const GATE=['total over £50?','standard?','express?','pickup?','bike?'];
const RULE=['£4 flat','£6 + £2 per kg','Free','£1 + £1 per km'];
const cost=(m,total,free)=>m==0?(free&&total>50?0:4):[0,12,0,5][m];   // 3 kg, 4 km
let N,L;
const blank=()=>({good:0,bad:0,bike:0,free:0,total:60,gates:GATE.map(()=>({hi:0,ans:''})),x:0,y:0,s:0,price:'',pop:0,should:'',slot:[0,0,0,0],std:0,flash:0,shake:0});
const rowY=(S,i)=>{const n=3+S.bike+S.free,first=L.my-(n-1)/2*L.gap;return first+(i==0?0:i-1+S.free)*L.gap};

// One order walking down the if/else ladder, x seconds in. Returns when it finishes.
function ladder(S,x,m,free){
 const rows=[...(free?[0]:[]),1,2,3,4],hit=free&&S.total>50?0:m+1,n=rows.indexOf(hit),exit=(n+1)*.65;
 for(let j=0;j<=n;j++){const g=S.gates[rows[j]],k=x-j*.65;if(k>.3)g.ans=j==n?'yes':'no';if(j==n?k>.2:k>.2&&k<.7)g.hi=1}
 const j=clamp(Math.floor(x/.65),0,n),y1=rowY(S,rows[j]),y0=j?rowY(S,rows[j-1]):y1-50;
 S.x=L.col;S.y=lerp(y0,y1,inOut(p(x,j*.65,.3)));S.s=p(x,0,.2);
 const a=inOut(p(x,exit,.5)),b=inOut(p(x,exit+.5,.4));
 if(x>exit){S.y=lerp(rowY(S,hit),L.py,b);S.x=lerp(lerp(L.col,L.exit,a),L.px,b);S.s=1-p(x,exit+.75,.15)}
 if(x>exit+.8){S.price='£'+(hit==0?0:cost(m,S.total,0));S.pop=back(p(x,exit+.8,.4))}
 return exit+.8;
}
// One order through the machine, with cartridge m swapped in for prevM
function machine(S,x,m,prevM,free){
 S.slot=S.slot.map((_,i)=>i==m?inOut(p(x,prevM==m?-9:.3,.6)):i==prevM?1-inOut(p(x,0,.5)):0);
 const a=inOut(p(x,1.1,.8));S.x=lerp(L.inx,L.mx,a);S.y=L.gy;S.s=p(x,.8,.2)*(1-p(x,1.85,.1));
 S.shake=kick(x,1.9);
 if(x>2.2){S.price='£'+cost(m,S.total,free);S.pop=back(p(x,2.2,.4))}
 return 2.2;
}

addLesson({id:'strategy',name:'Strategy',ground:[11,104,114],end:62,still:23.5,
alt:'A parcel being priced for delivery, first by a ladder of conditions, then by a machine with swappable rules',
chapters:[[0,'The use case'],[12,'What goes wrong'],[32,'With Strategy'],[45,'Same changes again'],[62,'Try it']],
caps:[[0,'A shop prices delivery in several ways. The obvious code is one function with a branch for each.'],
 [5.4,'It works. Each order walks down the branches until one matches.'],
 [12,'Change 1: add a bike courier. You open the function every other method relies on, and make it longer.'],
 [20.6,'Change 2: standard delivery is free over £50. The new check goes in at the top.'],
 [26.6,'Now express is free too, and the shop loses £12 an order. One misplaced line broke a method nobody meant to touch.'],
 [32,'Strategy gives each rule its own class. Checkout has one slot, and uses whichever rule is plugged in.'],
 [38.6,'Swap the rule and Checkout doesn’t notice.'],
 [45,'Change 1: the bike courier is a new class. No existing code is edited.'],
 [51,'Change 2: the free delivery check goes inside Standard, the only rule it’s about.'],
 [57,'Express still costs £12. The new check can’t reach it.']],
quiz:{at:24.5,text:'A £60 order wants express delivery, which costs £12. What will the shop charge?',
 options:['£12','£0','£4','It will crash'],answer:1,
 hint:'Read the function from the top. Which line does this order meet first?',
 right:'Yes. The order is over £50, so the first line returns £0. It never reaches the express branch.',
 wrong:'Not quite. Watch which line the order meets first.'},
cues:[[0,{code:'bad',show:['r0']}],[1.8,{code:'bad',show:['r0'],on:['run','g0']}],[5.4,{code:'bad',show:['r1'],on:['run','g1']}],[9.5,{code:'bad',show:['r1']}],
 [14,{code:'bad',show:['bike','r3'],edit:['+bike'],touch:'1 new branch inside the shared function'}],[16,{code:'bad',show:['bike','r3'],on:['run','g3']}],
 [20.6,{code:'bad',show:['bike','r1']}],[22.4,{code:'bad',show:['bike','free','r1'],edit:['+free'],touch:'1 new check, ahead of every branch'}],
 [24.6,{code:'bad',show:['bike','free','r1'],on:['run','+free']}],[26.2,{code:'bad',show:['bike','free','r1'],on:['+free'],touch:'Express never reaches its own branch.'}],
 [32,{code:'good',show:['r0']}],[34.2,{code:'good',show:['r0'],on:['run','use','s0']}],[38.6,{code:'good',show:['r1'],on:['run','use','s1']}],[43,{code:'good',show:['r1']}],
 [46,{code:'good',show:['bike','r3'],edit:['+bike'],touch:'0 edits to existing code, and 1 new class'}],[48,{code:'good',show:['bike','r3'],on:['run','use','s3']}],
 [51.6,{code:'good',show:['bike','free','r0'],edit:['+free'],touch:'1 edit, inside Standard only'}],[53.6,{code:'good',show:['bike','free','r0'],on:['run','use','s0']}],
 [57,{code:'good',show:['bike','free','r1'],on:['run','use','s1']}],[60.5,{code:'good',show:['bike','free','r1']}]],
compare:[['Add a bike courier','Add a branch to the function that prices every order.','Write one new class. Checkout stays as it was.'],
 ['Make standard free over £50','Put the check in the wrong place and express goes free as well.','Edit Standard. The change can’t reach Express.'],
 ['Test the express price','Go through Checkout, and past every branch before it.','Create an Express and call its cost method directly.']],
use:'There are several ways to do one job, they change at different times, or the choice is made while the program runs.',
skip:'There are two short branches that rarely change. A plain if is easier to read than three classes.',
watch:'Something still has to choose the rule. Keep that choice in one place, such as a lookup table, or the if and else ladder will grow back there.',
note:{js:'A rule with one method can be a plain function. Passing a compare function to array.sort is already Strategy.',
 ts:'A type such as (order: Order) => number can replace the interface when each rule is a single function.',
 py:'Functions work as rules here too. The key argument of sorted is Strategy, and typing.Protocol can describe the shape if you want type checks.'},
code:{bad:{js:`
=== checkout
class Checkout {
  deliveryCost(order, method) {
    if (order.total > 50) return 0; §+free
    if (method === 'standard') { §g0
      return 4; §g0
    } else if (method === 'express') { §g1
      return 6 + order.kg * 2; §g1
    } else if (method === 'pickup') { §g2
      return 0; §g2
    } else if (method === 'bike') { §+bike g3
      return 1 + order.km; §+bike g3
    }
    throw new Error('Unknown method');
  }
}
=== app
const order = { total: 60, kg: 3, km: 4 };
const checkout = new Checkout();
checkout.deliveryCost(order, 'standard'); §+r0 run
checkout.deliveryCost(order, 'express'); §+r1 run
checkout.deliveryCost(order, 'pickup'); §+r2 run
checkout.deliveryCost(order, 'bike'); §+r3 run`,ts:`
=== checkout
class Checkout {
  deliveryCost(order: Order, method: string): number {
    if (order.total > 50) return 0; §+free
    if (method === 'standard') { §g0
      return 4; §g0
    } else if (method === 'express') { §g1
      return 6 + order.kg * 2; §g1
    } else if (method === 'pickup') { §g2
      return 0; §g2
    } else if (method === 'bike') { §+bike g3
      return 1 + order.km; §+bike g3
    }
    throw new Error('Unknown method');
  }
}
=== app
const order: Order = { total: 60, kg: 3, km: 4 };
const checkout = new Checkout();
checkout.deliveryCost(order, 'standard'); §+r0 run
checkout.deliveryCost(order, 'express'); §+r1 run
checkout.deliveryCost(order, 'pickup'); §+r2 run
checkout.deliveryCost(order, 'bike'); §+r3 run`,py:`
=== checkout
class Checkout:
    def delivery_cost(self, order, method):
        if order.total > 50: §+free
            return 0 §+free
        if method == "standard": §g0
            return 4 §g0
        elif method == "express": §g1
            return 6 + order.kg * 2 §g1
        elif method == "pickup": §g2
            return 0 §g2
        elif method == "bike": §+bike g3
            return 1 + order.km §+bike g3
        raise ValueError("Unknown method")
=== app
order = Order(total=60, kg=3, km=4)
checkout = Checkout()
checkout.delivery_cost(order, "standard") §+r0 run
checkout.delivery_cost(order, "express") §+r1 run
checkout.delivery_cost(order, "pickup") §+r2 run
checkout.delivery_cost(order, "bike") §+r3 run`},
good:{js:`
=== checkout
class Checkout {
  constructor(delivery) {
    this.delivery = delivery;
  }
  deliveryCost(order) {
    return this.delivery.cost(order); §use
  }
}
=== delivery
class Standard { §s0
  cost(order) { return 4; } §-free s0
  cost(order) { return order.total > 50 ? 0 : 4; } §+free s0
}
class Express { §s1
  cost(order) { return 6 + order.kg * 2; } §s1
}
class Pickup { §s2
  cost(order) { return 0; } §s2
}
class Bike { §+bike s3
  cost(order) { return 1 + order.km; } §+bike s3
} §+bike
=== app
const order = { total: 60, kg: 3, km: 4 };
const checkout = new Checkout(new Standard()); §+r0 run
const checkout = new Checkout(new Express()); §+r1 run
const checkout = new Checkout(new Pickup()); §+r2 run
const checkout = new Checkout(new Bike()); §+r3 run
checkout.deliveryCost(order); §run`,ts:`
=== checkout
interface Delivery {
  cost(order: Order): number;
}
class Checkout {
  constructor(private delivery: Delivery) {}

  deliveryCost(order: Order): number {
    return this.delivery.cost(order); §use
  }
}
=== delivery
class Standard implements Delivery { §s0
  cost(order: Order) { return 4; } §-free s0
  cost(order: Order) { return order.total > 50 ? 0 : 4; } §+free s0
}
class Express implements Delivery { §s1
  cost(order: Order) { return 6 + order.kg * 2; } §s1
}
class Pickup implements Delivery { §s2
  cost(order: Order) { return 0; } §s2
}
class Bike implements Delivery { §+bike s3
  cost(order: Order) { return 1 + order.km; } §+bike s3
} §+bike
=== app
const order: Order = { total: 60, kg: 3, km: 4 };
const checkout = new Checkout(new Standard()); §+r0 run
const checkout = new Checkout(new Express()); §+r1 run
const checkout = new Checkout(new Pickup()); §+r2 run
const checkout = new Checkout(new Bike()); §+r3 run
checkout.deliveryCost(order); §run`,py:`
=== checkout
class Checkout:
    def __init__(self, delivery):
        self.delivery = delivery

    def delivery_cost(self, order):
        return self.delivery.cost(order) §use
=== delivery
class Standard: §s0
    def cost(self, order): §s0
        return 4 §-free s0
        return 0 if order.total > 50 else 4 §+free s0

class Express: §s1
    def cost(self, order): §s1
        return 6 + order.kg * 2 §s1

class Pickup: §s2
    def cost(self, order): §s2
        return 0 §s2

class Bike: §+bike s3
    def cost(self, order): §+bike s3
        return 1 + order.km §+bike s3
=== app
order = Order(total=60, kg=3, km=4)
checkout = Checkout(Standard()) §+r0 run
checkout = Checkout(Express()) §+r1 run
checkout = Checkout(Pickup()) §+r2 run
checkout = Checkout(Bike()) §+r3 run
checkout.delivery_cost(order) §run`}},

build(s,narrow){
 L=narrow?{w:480,h:560,my:232,gap:74,gh:60,gw:300,gx:250,col:50,exit:436,px:240,py:505,gy:190,mx:240,mw:236,mh:200,inx:50,gpx:421,gpy:190,ps:.75,cw:204,ch:78,rack:[[128,410],[352,410],[128,502],[352,502]],f:21}
  :{w:960,h:530,my:282,gap:88,gh:72,gw:380,gx:370,col:110,exit:620,px:795,py:282,gy:200,mx:470,mw:340,mh:230,inx:110,gpx:830,gpy:200,ps:1,cw:212,ch:88,rack:[[126,450],[362,450],[598,450],[834,450]],f:26};
 set(s,{viewBox:`0 0 ${L.w} ${L.h}`});N={gates:[],carts:[]};
 N.order=el('text',{x:L.w/2,y:narrow?26:38,'text-anchor':'middle','font-size':narrow?20:24,fill:'#fff'},s);
 N.track=el('path',{d:`M${L.inx} ${L.gy}H${L.gpx}`,stroke:'#fff','stroke-width':8,'stroke-linecap':'round'},s);
 N.parcel=el('g',{},s);el('rect',{x:-26,y:-26,width:52,height:52,rx:8,fill:HOT},N.parcel);el('path',{d:'M-26 -6H26M0 -26V-6',stroke:INK,'stroke-width':5},N.parcel);
 GATE.forEach((n,i)=>{const g=el('g',{},s),r=el('rect',{x:-L.gw/2,y:-L.gh/2,width:L.gw,height:L.gh,rx:16},g);
  el('text',{x:-L.gw/2+20,y:9,'font-size':L.f,fill:INK},g,n);N.gates.push({g,r,a:el('text',{x:L.gw/2-20,y:9,'text-anchor':'end','font-size':L.f,fill:INK},g)})});
 N.mach=el('g',{},s);el('rect',{x:-L.mw/2,y:-L.mh/2,width:L.mw,height:L.mh,rx:26,fill:INK},N.mach);
 el('text',{y:-L.mh/2+42,'text-anchor':'middle','font-size':L.f+2,fill:'#fff'},N.mach,'Checkout');
 el('rect',{x:-L.cw/2-6,y:-L.ch/2+14,width:L.cw+12,height:L.ch+12,rx:16,fill:'none',stroke:'#fff','stroke-width':3,'stroke-dasharray':'7 7'},N.mach);
 M.forEach((n,i)=>{const g=el('g',{},s),r=el('rect',{x:-L.cw/2,y:-L.ch/2,width:L.cw,height:L.ch,rx:12},g);
  el('text',{y:-6,'text-anchor':'middle','font-size':24,fill:INK},g,n);N.carts.push({g,r,x:el('text',{y:22,'text-anchor':'middle','font-size':18,fill:INK},g)})});
 N.price=el('g',{},s);el('rect',{x:-78,y:-48,width:156,height:96,rx:48,fill:'#fff',stroke:INK,'stroke-width':6},N.price);
 N.pt=el('text',{y:20,'text-anchor':'middle','font-size':58,fill:INK},N.price);
 N.should=el('text',{'text-anchor':'middle','font-size':24,fill:'#fff'},s);
},
draw(S){
 const g=S.good,b=1-g;
 N.order.textContent=`Order: £${S.total}, 3 kg, 4 km`;
 put(N.parcel,S.x,S.y,S.s);
 N.gates.forEach((q,i)=>{const vis=i==0?S.free:i==4?S.bike:1;put(q.g,L.gx,rowY(S,i),b*vis>0?.9+.1*vis:0,b*vis);set(q.r,{fill:q.k=S.gates[i].hi?HOT:S.flash&&(i==S.flash-1)?EDIT:'#fff'});q.a.textContent=S.gates[i].ans});
 set(N.track,{opacity:g*.55});put(N.mach,L.mx+S.shake*6,L.gy,g>0?.92+.08*g:0,g);
 N.carts.forEach((c,i)=>{const k=S.slot[i],r=L.rack[i],vis=g*(i==3?S.bike:1);
  put(c.g,lerp(r[0],L.mx,k)+S.shake*6*k,lerp(r[1],L.gy+20,k),vis>0?.8+.2*vis:0,Math.min(1,vis));
  set(c.r,{fill:k>.5?HOT:i==0&&S.std&&S.flash==9?EDIT:'#fff'});c.x.textContent=i==0&&S.std?'Free over £50, else £4':RULE[i]});
 const x=g>.5?L.gpx:L.px,y=g>.5?L.gpy:L.py;
 N.pt.textContent=S.price;put(N.price,x,y,Math.max(0,S.pop)*L.ps);
 N.should.textContent=S.should;const low=L.w<500;set(N.should,low?{x:g>.5?x:x+72,y:g>.5?y:y+8,'text-anchor':'start',opacity:S.pop>0?1:0}:{x,y:y+84,'text-anchor':'middle',opacity:S.pop>0?1:0});
},
frame(t){
 const S=blank();S.good=inOut(p(t,31.8,.6));
 if(t<32){
  S.bike=inOut(p(t,14,.7));S.free=inOut(p(t,22.4,.7));
  if(t>=14&&t<16)S.flash=5;if(t>=22.4&&t<24.6)S.flash=1;
  const r=lastOf([[1.8,0,0],[5.4,1,0],[16,3,0],[24.6,1,1]],t);
  if(r&&!(t>12&&t<16)&&!(t>20.6&&t<24.6))ladder(S,t-r[0],r[1],r[2]);
  if(t>26.1){S.bad=p(t,26.1,.4)*(1-p(t,31.6,.4));S.should='should be £12'}
 }else{
  S.bike=back(p(t,46,.6));S.free=0;S.std=t>=51.6?1:0;if(t>=51.6&&t<53.6)S.flash=9;
  const r=lastOf([[34.2,0,-1],[39,1,0],[48,3,1],[53.6,0,3],[57,1,0]],t);
  if(r)machine(S,t-r[0],r[1],r[2],t>=51.6);
 }
 return S;
},
lab:(()=>{let m,c;
 const go=()=>{m.at=c};
 return{
 init(box){c=0;m={good:0,meth:1,prev:1,total:60,rule:0,free:0,at:.2,g:0};
  choice(box,'Version',['Without','With Strategy'],i=>m.good==i,i=>{m.good=i;m.prev=m.meth;go()});
  choice(box,'Delivery method',M,i=>m.meth==i,i=>{m.prev=m.meth;m.meth=i;go()});
  choice(box,'Order total',['£30','£60'],i=>m.total==[30,60][i],i=>{m.total=[30,60][i];m.prev=m.meth;go()});
  choice(box,'Free standard over £50',['Off','On'],i=>m.rule==i,i=>{m.rule=i;m.prev=m.meth;go()})},
 frame(dt){c+=dt;const S=blank(),near=(v,w)=>Math.abs(w-v)<.01||!dt?w:v+(w-v)*Math.min(1,dt*9);
  m.g=near(m.g,m.good);m.free=near(m.free,m.rule);S.good=m.g;S.bike=1;S.total=m.total;S.free=m.free;S.std=m.rule;
  const x=c-m.at;
  m.end=m.good?machine(S,x,m.meth,m.prev,m.rule):ladder(S,x,m.meth,m.rule);
  m.wrong=!m.good&&m.rule&&m.total>50&&cost(m.meth,m.total,1)>0;m.done=x>m.end;
  if(m.done&&m.wrong){S.bad=p(x,m.end,.4);S.should='should be £'+cost(m.meth,m.total,1)}
  return S},
 cue(){const show=['bike','r'+m.meth];if(m.rule)show.push('free');const early=!m.good&&m.rule&&m.total>50;
  return{code:m.good?'good':'bad',show,swap:[['total: 60','total: '+m.total],['total=60','total='+m.total]],on:m.good?['run','use','s'+m.meth]:['run',early?'+free':'g'+m.meth]}},
 say(){const v=cost(m.meth,m.total,m.rule);
  if(!m.done)return 'Pick a method, an order and whether the free delivery rule is in place.';
  if(m.wrong)return `${M[m.meth]} should cost £${v}. The free delivery check caught the order first, so you charged £0.`;
  return `${M[m.meth]} costs £${v}. `+(m.rule?m.good?'The free delivery check lives in Standard, so only Standard uses it.':'Now try express with a £60 order.':'Turn on free standard delivery and see what else changes.')},
 }})()
});
}
