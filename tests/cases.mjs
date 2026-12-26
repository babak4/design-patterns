// For each pattern: stand-ins for the parts the lesson leaves out, how to capture a result,
// and what each version of the code should print.
const indent=s=>s.split('\n').map(l=>'    '+l).join('\n');
// The lesson's classes, with other calls in place of its app file: p press, t tick, h hold, r release
const called={p:'press',t:'tick',h:'hold',r:'release'};
const other=(start,end)=>(code,calls)=>{
 if(!code.includes(start))throw new Error('no app file');
 return code.slice(0,code.indexOf(start))+[start,...[...calls].map(k=>`crossing.${called[k]}()${end}`)].join('\n');
};
export default {
 observer:{
  setup:{
   js:`const log=[];let closed=false;
const device=(n,call)=>({[call](t){if(n=='c'&&closed)throw new Error('closed');log.push(n+t)},update(t){this[call](t)},close(){closed=true}});
const display=device('d','show'),chart=device('c','addPoint'),fan=device('f','adjust'),alarm=device('a','check');`,
   ts:`export {};const log:string[]=[];let closed=false;
class Display{show(t:number){log.push('d'+t)} update(t:number){this.show(t)}}
class Chart{addPoint(t:number){if(closed)throw new Error('closed');log.push('c'+t)} update(t:number){this.addPoint(t)} close(){closed=true}}
class Fan{adjust(t:number){log.push('f'+t)} update(t:number){this.adjust(t)}}
class Alarm{check(t:number){log.push('a'+t)} update(t:number){this.check(t)}}
const display=new Display(),chart=new Chart(),fan=new Fan(),alarm=new Alarm();`,
   py:`log=[]
class Device:
    def __init__(self,n): self.n=n; self.closed=False
    def show(self,t):
        if self.closed: raise RuntimeError('closed')
        log.append(self.n+str(t))
    add_point=adjust=check=update=show
    def close(self): self.closed=True
display,chart,fan,alarm=map(Device,'dcfa')`},
  wrap:{
   js:s=>s.replace(/^(sensor\.setTemp.*)$/m,"try{$1}catch{log.push('ERROR')}")+"\nconsole.log(log.join(' '));",
   ts:s=>s.replace(/^(sensor\.setTemp.*)$/m,"try{$1}catch{log.push('ERROR')}")+"\nconsole.log(log.join(' '));",
   py:s=>`try:\n${indent(s)}\nexcept RuntimeError: log.append('ERROR')\nprint(*log)`},
  runs:[
   {version:'bad',show:[],expect:'d23 c23 f23'},
   {version:'bad',show:['alarm','close'],expect:'d31 ERROR'},
   {version:'good',show:[],expect:'d23 c23 f23'},
   {version:'good',show:['alarm','close'],expect:'d31 f31 a31'}]},
 strategy:{
  setup:{js:'',ts:'export {};interface Order{total:number;kg:number;km:number}',py:'from types import SimpleNamespace as Order'},
  wrap:{
   js:s=>s.replace(/^(checkout\.\S.*?);$/m,'console.log($1);'),
   ts:s=>s.replace(/^(checkout\.\S.*?);$/m,'console.log($1);'),
   py:s=>s.replace(/^(checkout\.\S.*)$/m,'print($1)')},
  runs:[
   {version:'bad',show:['r0'],expect:'4'},{version:'bad',show:['r1'],expect:'12'},{version:'bad',show:['bike','r3'],expect:'5'},
   {version:'bad',show:['bike','free','r1'],expect:'0'},   // the bug the lesson is about
   {version:'good',show:['r0'],expect:'4'},{version:'good',show:['r1'],expect:'12'},{version:'good',show:['bike','r3'],expect:'5'},
   {version:'good',show:['bike','free','r0'],expect:'0'},{version:'good',show:['bike','free','r1'],expect:'12'}]},
 // What the green man shows after each call
 state:{
  setup:{js:'const log=[];',ts:'export {};const log:string[]=[];',py:'log=[]'},
  app:{js:other('const crossing = new Crossing();',';'),ts:other('const crossing = new Crossing();',';'),py:other('crossing = Crossing()','')},
  wrap:{
   js:s=>s.replace(/^(crossing\.\w+\(\));.*$/gm,'$1;log.push(crossing.man());')+"\nconsole.log(log.join(' '));",
   ts:s=>s.replace(/^(crossing\.\w+\(\));.*$/gm,'$1;log.push(crossing.man());')+"\nconsole.log(log.join(' '));",
   py:s=>s.replace(/^(crossing\.\w+\(\)).*$/gm,'$1; log.append(crossing.man())')+'\nprint(*log)'},
  runs:[
   {version:'bad',show:[],expect:'red green red'},
   {version:'bad',show:['flash','t3'],expect:'red green flashing red'},
   {version:'bad',show:['flash','hold','amb'],expect:'red green green green green'},   // the bug: green while held
   {version:'good',show:[],expect:'red green red'},
   {version:'good',show:['flash','t3'],expect:'red green flashing red'},
   {version:'good',show:['flash','hold','amb'],expect:'red green red red red'},
   // a press while held is ignored, and after release() the button works again
   {version:'bad',show:['flash','hold'],calls:'hptrtpt',expect:'red red red red red red green'},
   {version:'good',show:['flash','hold'],calls:'hptrtpt',expect:'red red red red red red green'}]},
};
