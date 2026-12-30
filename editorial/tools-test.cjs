'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { average, episode, asTime } = require('../dist/measure.js');
const { routes } = require('./tools.cjs');
const read = path => fs.readFileSync('dist/'+path,'utf8');
for (const route of routes) {
  assert(read('sitemap.xml').includes('https://www.walkingpadcalculator.com/'+route+'</loc>'));
  assert(read('index.html').includes('href="'+route+'"'));
  assert(read(route+'index.html').includes('href="/tools/"'));
}

// Pause positions are episode timestamps, walking time uses actual playback speed.
const whole = episode(45,0,1.5,2.4,60);
assert.equal(whole.pause,'22 min 30 sec');
assert.equal(whole.steps,2000);
assert.equal(asTime(whole.seconds),'30 min');
const partial = episode(45,15,1.5,2.4,60);
assert.equal(partial.pause,'30 min');
assert.equal(partial.steps,1333);
assert.equal(partial.distance,0.8);
assert.equal(asTime(partial.seconds),'20 min');
assert.equal(asTime(episode(45,45,1,2.4,60).seconds),'0 min');
assert.equal(asTime(episode(1,0,1.75,2.4,60).seconds),'34 sec');
assert.equal(asTime(59.9),'1 min');
assert.deepEqual(average(6.5,10,false),{cm:65,steps:1538,rounded:65,usable:true});
assert.deepEqual(average(0.12,200,true),average(6,10,false));
for(const cm of [29,30,100,101])assert.equal(average(cm,100,false).usable,cm>=30&&cm<=100);

// Load the real homepage script twice with a single result from the measurement page.
const home = ['models','diagram','app'].map(file=>read(file+'.js')).join('\n');
let saved = '65';
function openCalculator(hash='#steps'){
  const nodes = {};
  const stub = {addEventListener(){},classList:{toggle(){}},setAttribute(){},scrollIntoView(){}};
  const document = {...stub,querySelectorAll:()=>[],getElementById:id=>nodes[id]??={...stub}};
  const sessionStorage = {
    getItem(name){assert.equal(name,'wpc-next-step');return saved},
    removeItem(name){assert.equal(name,'wpc-next-step');saved=null}
  };
  vm.runInNewContext(home,{document,window:{...stub,location:{hash}},sessionStorage});
  return nodes.callSteps.textContent;
}
assert.equal(openCalculator(),'1,846 steps');
assert.equal(saved,null);
assert.equal(openCalculator(),'2,000 steps');
saved='120';
assert.equal(openCalculator(),'2,000 steps');
saved='65';
assert.equal(openCalculator(''),'2,000 steps');

// Simulate a backgrounded tab with no timer callbacks, then a pause and restart.
const controls = {};
function control(id){
  return controls[id]??={addEventListener(event,fn){this[event]=fn},setAttribute(){},querySelectorAll:()=>[]};
}
let clock = 0;
const document = { ...control('document'), getElementById:control, title:'Walking break timer' };
const window = control('window');
vm.runInNewContext(read('timer.js'), {document,window,Date:{now:()=>clock},clearTimeout(){},setTimeout(){}});
const submit = () => controls.wbForm.submit({preventDefault(){}});
Object.assign(controls.wbMin,{valueAsNumber:5,validity:{valid:true}});
controls.wbMin.input();
submit();
clock += 60500;
document.visibilitychange();
assert.equal(controls.wbValue.textContent,'04:00');
submit();
clock += 120000;
window.pageshow();
assert.equal(controls.wbValue.textContent,'04:00');
submit();
clock += 240000;
document.visibilitychange();
assert.equal(controls.wbValue.textContent,'00:00');
assert.equal(controls.wbGo.textContent,'Start again');
controls.wbReset.click();
assert.equal(controls.wbValue.textContent,'05:00');
assert.equal(document.title,'Walking break timer');
console.log('Tool discovery, podcast timings, step length transfer and timer checks passed.');
