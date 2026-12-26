// Line counts follow the JavaScript example in patterns/state.js.
// The State version, less "class Crossing {" and its closing brace, which the refactor leaves alone:
//  in Crossing: the state field, press, tick and man (4 lines). Ambulances add hold and release (2), a beep adds sound (1)
//  the State class: 5 lines, and 1 more for its quiet sound
//  a class for each state: Cars, Requested and Pause 3 lines, Walk 4 (and 1 for its beep), Flashing 4, Held 1
//  a state that counts ticks: 1 more line
// So the refactor costs more the longer it's left: the lines above, and a re-test of every state.
// Patching: a flag costs its field, a line in press(), and whatever tick(), man(), hold() and release() need.
// Re-tests: patching a flag into Crossing means checking every state the crossing can be in.
// Changing a state means checking only the states whose behaviour changed.
// The trap with ambulances: hold() that only sets held is 9 lines. Clearing the other flags is 3 more.
// The light switch: a lamp with one flag becomes 3 lines in the lamp and two classes of 4 lines.
{
const SIZE={Cars:3,Requested:3,Pause:3,Walk:4,Flashing:4,Held:1};
const size=s=>4+(s.states.includes('Held')?2:0)+5+s.states.reduce((n,k)=>n+SIZE[k],0)+s.timed.length+(s.beep?3:0);
const count=s=>s.states.length;
const plus=(s,name,before)=>{const states=[...s.states];states.splice(before?states.indexOf(before):states.length,0,name);return states};
const without=(s,name)=>s.states.filter(k=>k!=name);
const one=o=>()=>[o];

// A change that patching makes inside Crossing: all the states have to be checked afterwards
const patched=(s,label,detail,lines,set,result)=>({label,detail,lines,tests:count({...s,...set}),patch:1,set,result});

addGame('state',{
 core:'Crossing',
 nodes:s=>[...s.states],
 mark:c=>[-30,0,30].forEach((x,i)=>                                     // several states, one of them lit
  el('circle',{cx:x,cy:22,r:i==1?13:9,fill:i==1?HOT:'none',stroke:i==1?HOT:'#fff','stroke-width':3},c)),
 intro:'You look after the code for a crossing, then for a lamp, and the requests keep coming. Patch it as you go, or stop and refactor to State. Every line you change costs 1 effort, and so does everything you have to test again. Take both jobs without breaking anything.',
 refactor:s=>{
  if(s.lamp)return{label:'Refactor to State first',detail:'3 lines in Lamp so it asks its state, a class of 4 lines for Off and one of 4 lines for On.',
   lines:11,tests:2,set:{tidy:true},result:'Off and On are now classes, and the flag is gone. Test both. Now back to the request.'};
  const n=count(s),own=s.states.reduce((t,k)=>t+SIZE[k],0)+s.timed.length+(s.beep?1:0),base=s.beep?6:5,crossing=size(s)-own-base;
  return{label:'Refactor to State first',
   detail:`A State class of ${base} lines, a class for each of the ${n} states (${own} lines in all), and ${crossing} lines in Crossing so it asks its state.`,
   lines:size(s),tests:n,set:{tidy:true},
   result:'Each state now has its own class, and the flags are gone. That was a big change: every behaviour moved, so every state needs testing again. Now back to the request.'}},
 jobs:[
 {name:'Job 1: the busy crossing',brief:'A crossing on a busy road, and a council that keeps thinking of things.',slack:10,
  start:{states:['Cars','Requested','Walk'],timed:[],beep:false,tidy:false},
  requests:[
  {day:'Monday',text:'“Flash the green man before the lights change back.”',hint:'The crossing has a new thing it can be doing. Is it likely to be the last?',options:s=>{const states=plus(s,'Flashing');return[s.tidy
   ?{label:'Write a Flashing state',detail:'A new class of 4 lines, and 1 line in Walk so it moves there next.',lines:5,tests:2,set:{states},
     result:'Walk now moves to Flashing, and Flashing moves to Cars. No other state was opened, so test those two.'}
   :patched(s,'Add a flashing flag','A new flag (1 line), 1 line in press(), 3 lines in tick() and 1 line in man().',6,{states},
     'It works. press(), tick() and man() all changed, so all 4 states need testing again.')]}},
  {day:'Tuesday',text:'“Hold the crossing for ambulances.”',hint:'An ambulance can call at any moment. What might be switched on when it does?',options:s=>{const states=plus(s,'Held');return s.tidy
   ?[{label:'Write a Held state',detail:'A class of 1 line, and 2 lines in Crossing: hold() and release().',lines:3,tests:2,set:{states},
      result:'Held ignores the button and the timer, and its man is red. No other state was opened, so test holding and releasing.'}]
   :[patched(s,'Add a held flag, and clear the others in hold()','1 line for the flag, 1 line in press(), 1 line in tick(), a 6-line hold() that clears the other flags, and a 3-line release().',12,{states},
      'It works. hold() has to know about every other flag, and all 5 states need testing again.'),
     {label:'Add a held flag',detail:'1 line for the flag, 1 line in press(), 1 line in tick(), a 3-line hold() and a 3-line release().',lines:9,tests:0,broke:1,fix:{lines:3,tests:5},patch:1,set:{states},
      result:'An ambulance arrives while people are crossing, and the green man stays on. You add 3 lines to hold() to clear the other flags, and test all 5 states.'}]}},
  {day:'Wednesday',text:'“Keep the green man on for longer.”',hint:'Something now has to count. Where would the count live, and what else would need to know about it?',options:s=>{const timed=['Walk'];return[s.tidy
   ?{label:'Make Walk count the ticks',detail:'2 lines in Walk: a counter, and a tick() that moves on at the second.',lines:2,tests:1,set:{timed},
     result:'Only Walk changed, so only Walk needs testing. Each new Walk starts counting from nothing.'}
   :patched(s,'Count the ticks in Crossing','A counter (1 line), 2 lines in tick() to count and reset, and 1 line in hold() to clear it.',4,{timed},
     'It works. The counter is one more thing for hold() to clear, and all 5 states need testing again.')]}},
  {day:'Thursday',text:'“Pause on red before the green man comes on.”',hint:'It’s another step in the sequence. Which code knows the sequence?',options:s=>{const states=plus(s,'Pause','Walk');return[s.tidy
   ?{label:'Write a Pause state',detail:'A new class of 3 lines, and 1 line in Requested so it goes there first.',lines:4,tests:2,set:{states},
     result:'Requested now moves to Pause, and Pause moves to Walk. Test those two.'}
   :patched(s,'Add a pausing flag','A new flag (1 line), 1 line in press(), a 3-line branch in tick(), 1 line changed so a request starts the pause, and 1 line in hold().',7,{states},
     'It works. The pause touched three methods, and all 6 states need testing again.')]}},
  {day:'Friday',text:'“Beep while the green man is on.”',hint:'Is this about how the crossing moves on, or something new that it says?',options:s=>[s.tidy
   ?{label:'Give each state a sound',detail:'1 line in State for quiet, 1 line in Walk for the beep, and 1 line in Crossing to ask the state.',lines:3,tests:6,set:{beep:true},
     result:'Walk beeps and the rest stay quiet. Every state now has a sound to check, so State saved nothing here.'}
   :patched(s,'Add a sound() method','A 3-line sound() that reads the walking flag.',3,{beep:true},
     'It works. It’s a new method that only reads a flag, but every one of the 6 states has a sound to check.')]},
  {day:'Saturday',text:'“Make the green man last longer still.”',hint:'How many places know how long the green man lasts?',options:s=>[s.tidy
   ?{label:'Change the count in Walk',detail:'1 line in Walk: wait for the third tick.',lines:1,tests:1,result:'Only Walk changed, so only Walk needs testing.'}
   :patched(s,'Change the count in tick()','1 line in tick(): wait for the third tick.',1,{},
     'One line, but it’s inside the method that runs the whole crossing, so all 6 states need testing again.')]},
  {day:'Sunday',text:'“Flash for longer.”',hint:'The flashing has to count too. Where would each version keep that count?',options:s=>{const timed=['Walk','Flashing'];return[s.tidy
   ?{label:'Make Flashing count the ticks',detail:'2 lines in Flashing: a counter, and a tick() that moves on at the second.',lines:2,tests:1,set:{timed},
     result:'Only Flashing changed, so only Flashing needs testing.'}
   :patched(s,'Count in the flashing branch too','2 lines in tick(), so the flashing branch counts as well.',2,{timed},
     'It works. One counter now serves two branches, and all 6 states need testing again.')]}},
  {day:'Next Monday',text:'“Take the pause out again.”',hint:'Which other code still mentions the pause?',options:s=>{const states=without(s,'Pause');return s.tidy
   ?[{label:'Delete the Pause class and point Requested at Walk',detail:'3 lines of Pause deleted, and 1 line in Requested.',lines:4,tests:1,set:{states},
      result:'Requested goes straight to Walk again, so test Requested.'},
     {label:'Delete the Pause class',detail:'Just its 3 lines.',lines:3,tests:0,broke:1,fix:{lines:1,tests:1},set:{states},
      result:'Requested still moves to Pause, which has gone. The next time someone presses the button, the timer moves on and the crossing crashes. You fix the line in Requested in a hurry.'}]
   :[patched(s,'Take the pause out of Crossing','Delete the flag (1 line), its 1 line in press(), the 3-line branch and 1 line in hold(), and change 1 line so a request starts the walk.',7,{states},
      'It works. The pause was spread over three methods, and all 5 states left need testing again.')]}},
  ],
  moral:'Refactoring early pays off here: it costs more on the day, and most changes after it are cheaper. Leave it late and there isn’t enough work left to win it back.'},
 {name:'Job 2: the light switch',core:'Lamp',brief:'A lamp with one switch. It’s on or it’s off.',slack:4,
  start:{states:['Off','On'],lamp:true,tidy:false},
  requests:[
  {day:'Monday',text:'“Can the lamp start switched on?”',hint:'There’s one lamp, and it’s on or off. Is there much to get wrong?',options:s=>[s.tidy
   ?{label:'Start in the On state',detail:'1 line in Lamp: the state it starts with.',lines:1,tests:1,result:'Done. One line, and one thing to check.'}
   :{label:'Start the flag as true',detail:'1 line in Lamp: the flag’s first value.',lines:1,tests:1,patch:1,result:'Done. One starting value, and one thing to check. State would cost the same here.'}]},
  {day:'Tuesday',text:'“The label should say ‘Lit’, not ‘On’.”',hint:'Who needs to know what the label says?',options:s=>[s.tidy
   ?{label:'Change the label in On',detail:'1 line in the On class.',lines:1,tests:1,result:'Done. Only On changed.'}
   :{label:'Change the words in label()',detail:'1 line in label().',lines:1,tests:2,patch:1,result:'Done. label() holds both words, so you check both.'}]},
  {day:'Wednesday',text:'“Add a second switch by the door.”',hint:'Does the lamp care which switch was pressed?',options:one(
   {label:'Have the new switch call press() too',detail:'1 line where the switches are set up.',lines:1,tests:1,result:'Done. The lamp never knew there were two.'})},
  ],
  moral:'State would make the new label cheaper to check, but with two states and one flag it never pays back the refactor.'},
 ]});
}
