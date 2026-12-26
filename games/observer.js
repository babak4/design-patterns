// Line counts follow the JavaScript example in patterns/observer.js:
//  naming every device: signature + field + call in Sensor, plus each line that builds a Sensor
//  Observer: one subscribe line
// Re-tests: changing Sensor means checking every device wired to it. Subscribing means checking only the new one.
{
const add=(name,where)=>s=>s.tidy
 ?[{label:`Subscribe the ${name.toLowerCase()}`,detail:'One new line in the app.',lines:1,tests:1,set:{devices:[...s.devices,name]},result:`Sensor never knew anything changed. Only the ${name.toLowerCase()} needs testing.`}]
 :[{label:`Wire the ${name.toLowerCase()} into Sensor`,detail:'A new argument, a new field, a new call, and the line that builds it.',lines:4,tests:s.devices.length+1,patch:1,set:{devices:[...s.devices,name]},result:`It works. You opened Sensor again, so all ${s.devices.length+1} devices need testing again.`}];

addGame('observer',{
 core:'Sensor',
 nodes:s=>[...s.devices,...(s.office?['Office']:[])],
 mark:c=>[0,1,2].forEach(k=>el('rect',{x:-54,y:4+k*14,width:108,height:8,rx:4,fill:HOT},c)),   // the list
 intro:'You look after the sensor code, and the requests keep coming. Patch it as you go, or stop and refactor to Observer. Every line you change costs 1 effort, and so does everything you have to test again. Take both jobs without breaking anything.',
 refactor:s=>({label:'Refactor to Observer first',detail:'Rewrite Sensor around a list, then come back to this request.',lines:10+2*s.devices.length,tests:s.devices.length,set:{tidy:true},
  result:'Sensor now keeps a list and names nobody. That was a big change. Now back to the request.'}),
 jobs:[
 {name:'Job 1: the smart home',brief:'A new product with a keen owner who has lots of ideas.',slack:12,
  start:{devices:['Display','Fan'],tidy:false},
  requests:[
  {day:'Monday',text:'“Can we have a chart of the readings?”',hint:'The owner is full of ideas. Is this likely to be the last new device?',options:add('Chart')},
  {day:'Tuesday',text:'“The office wants a sensor too. Just a display, no fan or chart.”',hint:'What happens when Sensor calls a fan that isn’t there?',options:s=>s.tidy
   ?[{label:'Build a second sensor and subscribe a display',detail:'Two lines in the office app.',lines:2,tests:1,set:{office:true},result:'The office list has one name on it. Nothing is missing, because nothing was promised.'}]
   :[{label:'Pass nothing for the missing devices, and check before each call',detail:'Two calls in Sensor get a check, and there’s one new line for the office.',lines:3,tests:s.devices.length,patch:1,set:{office:true},result:'It works. Sensor now has checks for devices that only one of its homes has.'},
     {label:'Pass nothing for the missing devices',detail:'One line. Sensor can stay as it is.',lines:1,tests:0,broke:1,fix:{lines:2,tests:s.devices.length},patch:1,set:{office:true},result:'The office sensor crashes on its first reading, because there’s no fan to call. You rush out the missing checks.'}]},
  {day:'Wednesday',text:'“It needs an alarm for when it goes over 30°.”',hint:'That’s another new device. Count how many times you’ve opened Sensor.',options:add('Alarm')},
  {day:'Thursday',text:'“Switch the chart off overnight, please.”',hint:'Think back to the lesson. What did a switched-off chart do to everyone after it?',options:s=>s.tidy
   ?[{label:'Unsubscribe the chart, then switch it off',detail:'Two lines in the app.',lines:2,tests:1,result:'The chart leaves the list before it goes quiet. The alarm still hears everything.'},
     {label:'Just switch the chart off',detail:'One line in the app.',lines:1,tests:0,broke:1,fix:{lines:1,tests:1},result:'It’s still on the list, so it throws at midnight and the alarm behind it hears nothing. Observer doesn’t save you if you forget to unsubscribe.'}]
   :[{label:'Check the chart is on before calling it',detail:'One check in Sensor, and one line to switch the chart off.',lines:2,tests:s.devices.length,patch:1,result:'It works, for the chart. The next device that needs switching off will need its own check.'},
     {label:'Just switch the chart off',detail:'One line in the app.',lines:1,tests:0,broke:1,fix:{lines:1,tests:s.devices.length},patch:1,result:'At midnight the chart throws, and the alarm behind it hears nothing. You add the check in a hurry.'}]},
  {day:'Friday',text:'“Save every reading to a log.”',hint:'A log is one more thing that wants to hear about readings.',options:add('Log')},
  {day:'Saturday',text:'“Let people add their own devices from their phone, while it’s running.”',hint:'You can’t write a name into the code if you don’t know it yet.',options:s=>s.tidy
   ?[{label:'Subscribe whatever they add',detail:'One line in the phone app.',lines:1,tests:1,set:{devices:[...s.devices,'Phone']},result:'The list was built for this. Sensor doesn’t care who joins, or when.'}]
   :[{label:'Add a list of extras to Sensor',detail:'A list, a way to add to it, and a loop, next to the calls already there.',lines:6,tests:s.devices.length,patch:1,set:{devices:[...s.devices,'Phone']},result:'It works. Look closely and you’ve just written half of Observer, beside the old code.'}]},
  {day:'Sunday',text:'“We’ve stopped selling the fan. Take it out.”',hint:'How many places mention the fan?',options:s=>{const left=s.devices.filter(d=>d!='Fan');return s.tidy
   ?[{label:'Delete the line that subscribes the fan',detail:'One line in the app.',lines:1,tests:0,set:{devices:left},result:'One line gone. Everything else is exactly as it was.'}]
   :[{label:'Take the fan out of Sensor',detail:'Its argument, field and call, and both lines that build a Sensor.',lines:5,tests:left.length,patch:1,set:{devices:left},result:'It works, after one more trip through Sensor and one more full round of testing.'}]}},
  ],
  moral:'Refactoring early cost the most on day one and paid for itself by the end of the week. The later you leave it, the less there is left to win back.'},
 {name:'Job 2: the fridge thermometer',brief:'One sensor and one small screen, sealed inside a fridge door.',slack:4,
  start:{devices:['Display'],tidy:false},
  requests:[
  ['Monday','“Show one decimal place.”','Round the number differently in the display','One line in Display. Sensor isn’t involved.','Who needs to know about this change? Only the display.'],
  ['Tuesday','“Take a reading every 10 seconds, not every 60.”','Change the timer','One line in the app.','Does this add anyone who needs to hear about readings?'],
  ['Wednesday','“Show Fahrenheit for the American model.”','Convert the number in the display','One line in Display.','There’s still one sensor and one screen.'],
  ].map(([day,text,label,detail,hint])=>({day,text,hint,options:()=>[{label,detail,lines:1,tests:1,result:'Done. One line changed and one thing to test.'}]})),
  moral:'One sensor talking to one screen didn’t need a list. The direct call was the better design here, and knowing when to leave a pattern out is part of knowing the pattern.'},
 ]});
}
