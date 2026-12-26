// Line counts follow the JavaScript example in patterns/strategy.js, where n is the number of methods:
//  a branch in deliveryCost: 2 lines, the condition and the return
//  a rule class: 3 lines (class, cost method, closing brace), and 1 more once it also gives an arrival time
//  the lookup table that chooses a rule, such as { bike: new Bike() }: 1 line per rule, and 2 for its braces.
//   The lesson only mentions this table under "watch", but leaving it out would flatter the pattern.
//  the refactor also changes 5 lines in Checkout, and 1 where an order uses it: new Checkout(rule).
//   An arrival method adds 3 more to Checkout, so 8 and 1.
//   The ladder lines the refactor removes aren't counted separately, because they move into the rules.
//  an arrival time before the refactor: a second ladder, 2 lines a method and 4 around them
// So a new rule is 3 + 1 lines (4 + 1 with arrivals), and the refactor is 8 + 4n (11 + 5n with arrivals).
// Re-tests: editing a ladder means checking every method in it. Editing a rule means checking only that rule.
// With arrivals there are two things to check for each method.
// Acme is a customer, not a method, so a table keyed by method can't choose its rule: the line that chooses
// a rule changes too. So Acme costs 6 lines (class 4, table 1, choosing 1) and 3 re-tests: its price, its
// arrival time, and one ordinary order, to check that it still gets its own rule.
{
const names=s=>[...s.methods];
const each=s=>s.arrivals?2*s.methods.length:s.methods.length;          // everything in Checkout
const without=(s,name)=>s.methods.filter(m=>m!=name);

const add=(name,word)=>s=>{const methods=[...s.methods,name],both=s.arrivals;return[s.tidy
 ?{label:`Write a ${name} rule`,detail:`A new class of ${both?4:3} lines, and 1 line in the lookup table.`,lines:both?5:4,tests:both?2:1,set:{methods},
   result:`No existing rule was opened, so only ${name} needs testing.`}
 :{label:`Add a ${word} branch to ${both?'both ladders':'Checkout'}`,detail:both?'Two lines for the price, and two for the arrival time.':'Two lines in the shared function: the check and the price.',lines:both?4:2,tests:(both?2:1)*methods.length,patch:1,set:{methods},
   result:`It works. You opened code that every method goes through, so ${both?'every price and arrival time needs':`all ${methods.length} prices need`} testing again.`}]};

// A change to one method's price
const price=(rule,ladder,tidy)=>s=>[s.tidy
 ?{label:`Change the ${rule} rule`,detail:tidy||`One line in ${rule}.`,lines:1,tests:1,result:'One rule changed, so there’s one rule to test.'}
 :{label:ladder,detail:s.arrivals?'One line in the price ladder.':'One line in the price function.',lines:1,tests:s.methods.length,patch:1,
   result:`The edit was small, but it’s inside the function that prices everything, so ${s.methods.length==2?'both':'all '+s.methods.length} prices need testing.`}];

addGame('strategy',{
 core:'Checkout',
 nodes:names,
 mark:c=>{                                                             // one slot, with a rule plugged in
  el('rect',{x:-48,y:4,width:96,height:38,rx:10,fill:'none',stroke:'#fff','stroke-width':3,'stroke-dasharray':'7 7'},c);
  el('rect',{x:-39,y:11,width:78,height:24,rx:6,fill:HOT},c)},
 intro:'You look after the delivery prices, and the requests keep coming. Patch Checkout as you go, or stop and refactor to Strategy. Every line you change costs 1 effort, and so does everything you have to test again. Take both jobs without breaking anything.',
 refactor:s=>{const n=s.methods.length;return{label:'Refactor to Strategy first',
  detail:`A class for each of the ${n} rules (${s.arrivals?4:3} lines each), a lookup table to choose one (${n+2} lines), ${s.arrivals?8:5} lines in Checkout so it uses whichever rule it’s given, and 1 line where an order uses it.`,
  lines:s.arrivals?11+5*n:8+4*n,tests:each(s),set:{tidy:true},
  result:`Each rule now lives on its own, and Checkout names none of them. That was a big change: every rule moved, so everything needs testing again. Now back to the request.`}},
 jobs:[
 {name:'Job 1: the growing shop',brief:'An online shop with standard and express delivery, and an owner who wants it to grow.',slack:8,
  start:{methods:['Standard','Express'],arrivals:false,tidy:false},
  requests:[
  {day:'Monday',text:'“Can we deliver by bike courier?”',hint:'A new way to deliver. Is it likely to be the last one?',options:add('Bike','bike')},
  {day:'Tuesday',text:'“Make standard delivery free on orders over £50.”',hint:'Only one method should become free. Which code does only that method’s order pass through?',options:s=>s.tidy
   ?[{label:'Change the Standard rule',detail:'One line in Standard.',lines:1,tests:1,result:'Only Standard changed, so only Standard needs testing.'},
     {label:'Check the total in Checkout, before it uses the rule',detail:'One line in Checkout.',lines:1,tests:0,broke:1,fix:{lines:2,tests:s.methods.length},
      result:'Every method is free over £50 now. Strategy doesn’t stop a check going in the wrong place. You move it into Standard and test every rule.'}]
   :[{label:'Check the total inside the standard branch',detail:'One line, in the standard branch.',lines:1,tests:s.methods.length,patch:1,
      result:`It works. You edited the shared function, so all ${s.methods.length} methods need testing again.`},
     {label:'Check the total at the top of the function',detail:'One line, before the first branch.',lines:1,tests:0,broke:1,fix:{lines:2,tests:s.methods.length},patch:1,
      result:'Express and bike are free too, and the shop loses money on every big order. You move the check into the standard branch in a hurry, and test every method.'}]},
  {day:'Wednesday',text:'“Show people when each order will arrive.”',hint:'When an order arrives depends on how it’s sent, just like the price.',options:s=>{const n=s.methods.length;return[s.tidy
   ?{label:'Give each rule an arrival time',detail:`One line in each of the ${n} rules, and a 3-line method in Checkout.`,lines:n+3,tests:n,set:{arrivals:true},
     result:'Each price and its arrival time now sit together in one class.'}
   :{label:'Add a second ladder for arrival times',detail:`A new function: two lines for each of the ${n} methods, and 4 lines around them.`,lines:2*n+4,tests:n,patch:1,set:{arrivals:true},
     result:'It works. There are now two ladders with the same branches, and they have to be kept in step.'}]}},
  {day:'Thursday',text:'“Offer parcel lockers too.”',hint:'Count the places that need to hear about a new method now.',options:add('Lockers','locker')},
  {day:'Friday',text:'“Express should cost £3 more at weekends.”',hint:'A small change. What else shares the code you’d be editing?',options:price('Express','Change the express branch')},
  {day:'Saturday',text:'“Acme, our biggest customer, gets its own price and arrival time.”',hint:'Acme’s terms apply however the parcel is sent. How is that different from free delivery for one method?',options:s=>{const methods=[...s.methods,'Acme'];return[s.tidy
   ?{label:'Write an Acme rule',detail:'A new class of 4 lines, 1 line in the lookup table, and 1 line where the rule is chosen.',lines:6,tests:3,set:{methods},
     result:'Acme is just one more rule, and no existing rule was opened. The line that chooses a rule was, so check that other orders still get theirs.'}
   :{label:'Check for Acme at the top of each ladder',detail:'One line in the price ladder and one in the arrival ladder.',lines:2,tests:2*methods.length,patch:1,set:{methods},
     result:'It works. The top is the right place this time, because Acme’s terms cover every method. Both ladders changed, so everything in them needs testing again.'}]}},
  {day:'Sunday',text:'“The bike courier has put their price up.”',hint:'Which line has to change, and what else shares its function or class?',options:price('Bike','Change the bike branch')},
  {day:'Next Monday',text:'“We’ve stopped using parcel lockers. Take them out.”',hint:'How many places mention lockers?',options:s=>{const methods=without(s,'Lockers'),left=2*methods.length;return s.tidy
   ?[{label:'Delete the Lockers rule',detail:'Its class of 4 lines, and its line in the lookup table.',lines:5,tests:0,set:{methods},
      result:'One class and one line gone. Nothing else knew about lockers, so there’s nothing to test.'}]
   :[{label:'Take lockers out of both ladders',detail:'Two lines from the price ladder, and two from the arrival ladder.',lines:4,tests:left,patch:1,set:{methods},
      result:'It works, after one more trip through both ladders and a test of everything in them.'},
     {label:'Remove the locker price',detail:'Two lines from the price ladder.',lines:2,tests:0,broke:1,fix:{lines:2,tests:left},patch:1,set:{methods},
      result:'The page still shows an arrival time for lockers, a delivery nobody can buy. You go back, take out the other branch and test both ladders.'}]}},
  ],
  moral:'Refactoring early cost more at first, and paid off once there were two ladders to keep in step. Leave it until the second ladder is built, and there isn’t enough work left to win it back.'},
 {name:'Job 2: the village bakery',brief:'Collect your bread for free, or have it delivered for £3. That’s all the bakery offers.',slack:4,
  start:{methods:['Collect','Deliver'],arrivals:false,tidy:false},
  requests:[
  {day:'Monday',text:'“Delivery has to go up to £3.50.”',hint:'There are two ways to get your bread. Is that likely to change?',options:price('Deliver','Change the price in the delivery branch')},
  {day:'Tuesday',text:'“Make delivery free on orders over £20.”',hint:'Collecting is free already. How much is there to get wrong?',options:price('Deliver','Check the total in the delivery branch')},
  {day:'Wednesday',text:'“On the page, say ‘Pick up in the shop’ instead of ‘Collect’.”',hint:'Does Checkout care what the page calls it?',options:()=>[
   {label:'Change the words on the page',detail:'One line in the page. Checkout isn’t touched.',lines:1,tests:1,result:'Done. Checkout never knew.'}]},
  ],
  moral:'Each price change was slightly cheaper with Strategy, but three small requests never pay back a refactor.'},
 ]});
}
