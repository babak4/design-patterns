// Line counts follow the JavaScript example in patterns/factory-method.js, where P is the number of jobs in the
// factory (it starts with 3) and K the number of kinds of toy (it starts with 2: car and robot).
// One re-test is one toy in one job.
// Patching, without the pattern:
//  a new kind of toy: a check in every job, 1 line each. A change of class: that line in every job.
//  gift(): a method of 4 + K lines: its name, the car it starts with, K - 1 checks, the wrapping, return and brace
//  the safety check: 1 line in every job
// With Factory Method:
//  a new kind of toy: a factory class of 3 lines, and 1 line in the lookup table that picks a factory, such as
//   { duck: new DuckFactory() }. The lesson doesn't need the table, but leaving it out would flatter the pattern.
//  gift() is 5 lines, as it asks makeToy(). The safety check is still 1 line in every job.
// The refactor: in every job, its name (no more kind) and the line that makes the toy (2P), 1 line for makeToy(),
//  a factory class for each kind (3K), the lookup table (K + 2) and 1 line where a job is called. The checks
//  it removes aren't counted, because they move into the factories. Everything is tested again (P x K).
// Re-tests: an edit inside a job means testing that job with every toy. An edit inside a factory means testing
// that toy in every job.
// The moral also quotes two routes the game doesn't offer, both with one shared makeToy(kind) function that every
// job calls, moved to at the start and counted the same way. In both, gift(), the safety check and the paint cost
// what they do with Factory Method, and the checks the move removes aren't counted.
//  A chain of ifs inside makeToy(): moving costs P lines in the jobs and K + 2 for the function, and P x K
//   re-tests (13 in all). A new kind, a change of class or a kind removed is 1 line, and every toy in every job
//   is tested again. In all 104: 22 lines and 82 re-tests.
//  A lookup table, const TOYS = { car: Car, robot: Robot }: moving costs P lines in the jobs, K + 2 for the
//   table and 1 for makeToy(), and P x K re-tests (14 in all). A new kind or a change of class is 1 line and that
//   toy tested in every job (P). Removing a kind is 1 line and no re-tests. In all 61: 23 lines and 38 re-tests.
//  Factory Method costs 80: 42 lines and 38 re-tests.
// The kite stall: one toy, made in one place. Its refactor is the line in sell() (1), makeToy() (1),
//  a KiteStall class (3) and 1 line where the stall is set up: 6 lines and 1 re-test.
{
const jobs=s=>s.jobs.length,kinds=s=>s.toys.length;
const jobNames=s=>s.jobs.map(j=>j+'()').join(', ');
const swap=(s,from,to)=>s.toys.map(k=>k==from?to:k);

// A change that patching makes in every job
const everyJob=(s,label,detail,set,result)=>({label,detail,lines:jobs(s),tests:jobs(s)*kinds({...s,...set}),patch:1,set,result});

// A new kind of toy. Factory Method: a factory and its line in the table, and only the new toy to test.
const newKind=(s,name,trap)=>{const toys=[...s.toys,name],one=name.toLowerCase();
 if(!s.tidy)return[everyJob(s,`Add a ${one} check to every job`,`1 line in each of the ${jobs(s)} jobs.`,{toys},
  `It works. Every job was opened, so every toy in every job needs testing again.`)];
 const good={label:`Write a ${name}Factory, and add it to the table`,detail:'A 3-line class, and 1 line in the lookup table.',lines:4,tests:jobs(s),set:{toys},
  result:`No job was opened, so only the ${one} needs testing, once in each job.`};
 return trap?[good,{label:`Write a ${name}Factory class`,detail:'Just the 3-line class.',lines:3,tests:0,broke:1,fix:{lines:1,tests:jobs(s)},set:{toys},
  result:`The first ${one} order finds nothing in the lookup table, and the factory stops with an error. You add its line, and test the ${one} in every job.`}]:[good]};

addGame('factory-method',{
 core:'Factory',
 nodes:s=>[...s.toys],
 mark:c=>{                                                              // a plug in its socket: the part that changes
  el('rect',{x:-30,y:8,width:60,height:16,rx:5,fill:'none',stroke:'#fff','stroke-width':3},c);
  for(const x of [-20,10])el('rect',{x,y:16,width:10,height:14,rx:2,fill:HOT},c);
  el('rect',{x:-30,y:27,width:60,height:18,rx:6,fill:HOT},c)},
 intro:'You look after the code for a toy factory, then for a kite stall, and the requests keep coming. Patch it as you go, or stop and refactor to Factory Method. Every line you change costs 1 effort, and so does everything you have to test again: one toy in one job. Take both jobs without breaking anything.',
 refactor:s=>{
  if(s.stall)return{label:'Refactor to Factory Method first',detail:'1 line in sell() so it asks makeToy(), 1 line for makeToy(), a 3-line KiteStall class, and 1 line where the stall is set up.',
   lines:6,tests:1,set:{tidy:true},result:'sell() now asks makeToy(), and KiteStall says which kite. Test it. Now back to the request.'};
  const P=jobs(s),K=kinds(s);return{label:'Refactor to Factory Method first',
  detail:`2 lines in each of the ${P} jobs, its name and the line that makes the toy. Then 1 line for makeToy(), a factory class for each of the ${K} toys (${3*K} lines in all), a lookup table of ${K+2} lines, and 1 line where a job is called.`,
  lines:2*P+1+3*K+(K+2)+1,tests:P*K,set:{tidy:true},
  result:'Each toy now has its own factory, and the jobs name none of them. That was a big change: every job moved, so every toy in every job needs testing again. Now back to the request.'}},
 jobs:[
 {name:'Job 1: the growing toy factory',brief:'A toy factory that makes cars and robots, for orders, replacements and shop samples.',slack:14,
  start:{toys:['Car','Robot'],jobs:['order','replace','sample'],tidy:false},
  requests:[
  {day:'Monday',text:'“Make bath ducks too.”',hint:'A new kind of toy. Is it likely to be the last one?',options:s=>newKind(s,'Duck',true)},
  {day:'Tuesday',text:'“Cars go electric.”',hint:'Count every job that makes a car. Which ones are they?',options:s=>{const toys=swap(s,'Car','E-car');
   if(s.tidy)return[{label:'Change the car that CarFactory makes',detail:'1 line in CarFactory.',lines:1,tests:jobs(s),set:{toys},
     result:'Every job asks CarFactory, so they all changed together. Test a car in each job.'}];
   return[everyJob(s,'Change the car in every job',`1 line in each of the ${jobs(s)} jobs.`,{toys},'It works. Every job changed, so every toy in every job needs testing again.'),
    {label:'Change the car in order() and sample()',detail:'1 line in order() and 1 line in sample().',lines:2,tests:0,broke:1,fix:{lines:1,tests:jobs(s)*kinds(s)},patch:1,set:{toys},
     result:'Mia sends back a broken electric car and gets a wind-up one, with no error. You fix replace() in a hurry, and test every toy in every job.'}]}},
  {day:'Wednesday',text:'“Offer gift orders: the toy is made and wrapped.”',hint:'A new job that makes a toy. What does it need to know about each kind?',options:s=>{const list=[...s.jobs,'gift'],set={jobs:list},K=kinds(s);
   return[s.tidy
    ?{label:'Add a gift() job',detail:'A new method of 5 lines that asks makeToy().',lines:5,tests:K,set,
      result:'gift() works with every factory at once. Test it with each toy.'}
    :{label:'Add a gift() job',detail:`A new method of ${4+K} lines, with its own checks for each kind of toy.`,lines:4+K,tests:K,patch:1,set,
      result:'It works. There’s now a fourth copy of the checks, and every new toy has to reach it too.'}]}},
  {day:'Thursday',text:'“Safety-check every toy before it leaves.”',hint:'Is this about which toy is made, or about what every job does with it?',options:s=>[s.tidy
   ?{label:'Check the toy in every job',detail:`1 line in each of the ${jobs(s)} jobs.`,lines:jobs(s),tests:jobs(s)*kinds(s),
     result:'Every job changed, so every toy in every job needs testing. Factory Method saved nothing here.'}
   :everyJob(s,'Check the toy in every job',`1 line in each of the ${jobs(s)} jobs.`,{},
     'It works. Every job changed, so every toy in every job needs testing. Factory Method would have saved nothing here.')]},
  {day:'Friday',text:'“We have a new robot. Make that one instead.”',hint:'How many places name the robot’s class?',options:s=>{const toys=swap(s,'Robot','Robot 2');return[s.tidy
   ?{label:'Change the robot that RobotFactory makes',detail:'1 line in RobotFactory.',lines:1,tests:jobs(s),set:{toys},
     result:'Every job gets the new robot. Test a robot in each.'}
   :everyJob(s,'Change the robot in every job',`1 line in each of the ${jobs(s)} jobs.`,{toys},'It works, after one more trip through every job.')]}},
  {day:'Saturday',text:'“Paint the samples silver, not gold.”',hint:'Which job paints, and does it matter which toy it paints?',options:s=>[{
   label:'Change the paint in sample()',detail:'1 line in sample().',lines:1,tests:kinds(s),...s.tidy?{}:{patch:1},
   result:'One line in one job, tested with each toy. It costs the same either way, so Factory Method saves nothing here.'}]},
  {day:'Sunday',text:'“Start making wooden trains.”',hint:'Another kind of toy. How many places need to hear about it now?',options:s=>newKind(s,'Train')},
  {day:'Next Monday',text:'“Stop making bath ducks.”',hint:'Where is the duck named?',options:s=>{const toys=s.toys.filter(k=>k!='Duck');return[s.tidy
   ?{label:'Delete DuckFactory and its line in the table',detail:'A 3-line class, and 1 line in the lookup table.',lines:4,tests:0,set:{toys},
     result:'Nothing else knew about ducks, so there’s nothing to test.'}
   :everyJob(s,'Take the duck check out of every job',`1 line in each of the ${jobs(s)} jobs.`,{toys},'It works, but you’ve opened every job again, so the other toys need testing.')]}},
  ],
  moral:'Here Factory Method beats patching, but the game leaves out something simpler: one shared makeToy(kind) function that every job calls. Started at the beginning, it would cost 104 as a chain of ifs, or 61 if it looks the class up in a table. Factory Method costs 80. So the lookup table is cheapest here, because these toys differ only in which class they make. Factory Method earns its extra code when each kind needs its own steps to make it, or when other people’s code must add new kinds.'},
 {name:'Job 2: the kite stall',core:'Stall',brief:'A stall that sells one kind of kite, made in one place.',slack:4,
  start:{toys:['Kite'],jobs:['sell'],stall:true,tidy:false},
  requests:[
  {day:'Monday',text:'“The kites keep snapping. Sell a stronger one.”',hint:'How many places make a kite?',options:s=>[s.tidy
   ?{label:'Change the kite that KiteStall makes',detail:'1 line in KiteStall.',lines:1,tests:1,set:{toys:['Strong kite']},result:'Done. One line, and one thing to test.'}
   :{label:'Make the stronger kite in sell()',detail:'1 line in sell().',lines:1,tests:1,patch:1,set:{toys:['Strong kite']},result:'Done. There’s one place that makes a kite, so one line was enough.'}]},
  {day:'Tuesday',text:'“We might sell balloons one day.”',hint:'Is there a balloon to make yet?',options:()=>[
   {label:'Leave the code alone',detail:'0 lines, as there are no balloons yet.',lines:0,tests:0,result:'Done. When balloons arrive you’ll know what they need. Until then there’s nothing to build.'}]},
  {day:'Wednesday',text:'“Put the stall’s name on the box.”',hint:'Is this about which toy is made?',options:s=>[{
   label:'Print the name in sell()',detail:'1 line in sell().',lines:1,tests:1,...s.tidy?{}:{patch:1},result:'Done. It has nothing to do with which kite is made.'}]},
  ],
  moral:'A plain new is right here: one kind of toy, made in one place. Factory Method would add 6 lines and a re-test for a balloon that may never come.'},
 ]});
}
