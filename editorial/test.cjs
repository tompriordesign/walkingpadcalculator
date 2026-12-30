const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require('node:vm')
const js=['models','diagram','app'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n');
const nodes={},document={getElementById:id=>nodes[id]||={events:{},addEventListener(k,fn){this.events[k]=fn},classList:{toggle(){}},showModal(){},focus(){},setAttribute(){}},addEventListener(){},querySelectorAll(){return []}};
vm.runInNewContext(js+'\n'+`
assert.equal($('callSteps').textContent,'2,000 steps');
for (let n of [15,30,45,60,10]) {
 preset(n);
 assert.equal(v.minutes,n);
 assert.equal(plan.reduce((s,x)=>s+x,0),n);
 assert.equal($('callSteps').textContent,fmt(Math.round(n*200/3))+' steps');
 assert(invitation().includes(n+'-minute'));
}
preset(45);
$('callSpeed').events.input({target:{value:'2.5'}});
assert.equal($('callSteps').textContent,'3,125 steps');
$('callLength').events.input({target:{value:'50'}});
assert.equal($('callSteps').textContent,'3,750 steps');
assert($('out').innerHTML.includes('3,750'));
v={...defaults};preset(30);
assert(!/UK listing|View at |<strong class="price">/.test($('cards').innerHTML));
assert.equal(estimate(defaults).steps,4000);
assert.equal(estimate(defaults).total,4000);
assert.equal(estimate(defaults).remaining,6000);
assert.equal(estimate(defaults).uses,192);
assert.equal(estimate(defaults).per.toFixed(2),'1.04');
assert(Math.abs(estimate(defaults).net-112.5)<1e-6);
assert.equal(estimate({...defaults,minutes:0}).net,0);
assert.equal(estimate({...defaults,minutes:0}).steps,0);
assert.equal(matches({budget:200}).length,2);
assert.equal(matches({budget:200,need:'fold'}).length,0);
assert.equal(matches({budget:450,need:'fold',load:125})[0].id,'a1');
assert.equal(matches({budget:450,need:'long',height:13})[0].id,'a1');
assert.equal(matches({budget:99999,need:'run'})[0].id,'r2');
assert.equal(matches({budget:450,need:'hill',load:160})[0].id,'5l');
assert.equal(matches({budget:450,width:50}).length,0);
assert.equal(matches({budget:200,height:10.5}).length,1);
assert.equal(matches({budget:350,load:182}).length,0);
assert.equal(matches({budget:350,load:159})[0].id,'q1');
assert.equal(estimate({...defaults,usual:4200}).total,8200);
assert.equal(matches({budget:375,need:['long'],height:13,fullLength:true})[0].id,'c2');
assert.equal(matches({budget:375,need:['long','fold'],height:13,fullLength:true}).length,0);
assert.equal(matches({budget:650,need:['long','hill']}).length,0);
assert.equal(matches({budget:650,need:['long','run','fold']})[0].id,'r2');
assert.ok(fitNotes(pad('c2'),{height:13,fullLength:true}).includes('Only fits unfolded'));
assert.ok(fitNotes(pad('a1'),{width:60,load:110,height:14}).includes('5.3 cm spare'));
assert.ok(fitNotes(pad('a1'),{width:60,load:110,height:14}).includes('26 kg below'));
for (const t of ['cost','steps','kcal']){mode=t;renderControls();assert(!/NaN|undefined/.test($('out').innerHTML))}
for(const t of [0,1,2]){quiz(t);assert(!/undefined|NaN/.test(body.innerHTML))}
for(const p of pads){detail(p,true);assert(!/undefined|NaN/.test(body.innerHTML));chosen.add(p.id)}
for(const fn of [table,method,math,results]){fn();assert(!/NaN|undefined/.test(body.innerHTML))}
for(const f of ['all','value','fold','hill']){filter=f;renderCards();assert(!/NaN|undefined/.test($('cards').innerHTML))}
// Check every view and sheet against the exact record that drives the finder.
for(const p of pads){
 currentPad=p;
 for(const key of ['footprint','belt','storage']){
  currentView=key;drawPad();
  const dims=key==='belt'?p.belt:key==='storage'?p.fold||p.open:p.open.slice(0,2);
  assert.ok($('drawing-info').innerHTML.includes(dims.join(' × ')+' cm'));
  assert.ok($('drawing-info').innerHTML.includes(p.url));
  const svg=$('drawing').innerHTML;
  assert(!/NaN|undefined|Infinity/.test(svg));
  for(const n of dims)assert(svg.includes('>'+n+' cm</text>'));
  assert(svg.includes('<title>'+full(p)));
  assert(!/height="-|width="-/.test(svg));
 }
 const sheet=sheetDiagram(p);
 assert.ok(sheet.includes(full(p)) && sheet.includes(p.belt.join(' × ')) && sheet.includes((p.fold||p.open).join(' × ')));
 assert(!/NaN|undefined|Infinity/.test(sheet));
 const ids=[...sheet.matchAll(/ id="([^"]+)"/g)].map(v=>v[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const m of sheet.matchAll(/url[(]#([^)]+)[)]/g))assert(ids.includes(m[1]));
 openSheet(p);
 assert(body.innerHTML.includes(p.url));
 assert(!fittingPads(p.open[1]).includes(p));
 assert(fittingPads(p.open[1]+.1).includes(p));
}
currentPad=pad('c2');
assert.equal(fittingPads(50).length,0);
assert.equal(fittingPads(51.8).length,3);
assert.equal(fittingPads(60).length,5);
assert.equal(fittingPads(72.1).length,6);
assert.ok(widthMessage(currentPad,51.8).includes('exactly'));
assert.ok(widthMessage(currentPad,60).includes('8.2 cm spare'));
assert.ok(widthMessage(currentPad,51.4).includes('0.4 cm too wide'));
$('desk').valueAsNumber=60;
$('checkWidth').events.submit({preventDefault(){}});
assert.equal(deskWidth,60);
$('seeWidths').events.click();
assert.equal($('cards').innerHTML.split('<article').length-1,5);
assert.ok(!$('cards').innerHTML.includes('WalkingPad R2'));
filter='fold';renderCards();
assert.equal($('cards').innerHTML.split('<article').length-1,2);
$('desk').events.input();
assert.equal(widthFilter,false);
assert.equal(deskWidth,null);
assert.equal($('cards').innerHTML.split('<article').length-1,3);
$('whichPad').events.change({target:{value:'q2'}});
assert.ok($('drawing-info').innerHTML.includes('108.2 × 50 × 10 cm'));
detail(pad('c2'),true);
assert.ok(body.innerHTML.includes('12.5 cm open')&&body.innerHTML.includes('13.6 cm folded'));
assert.equal(matches({width:60,budget:Infinity}).length,fittingPads(60).length);
assert.equal(matches({height:13,fullLength:true,need:'fold',budget:9999}).some(p=>p.id==='c2'),false);
assert.equal(matches({height:13,fullLength:true,budget:9999}).some(p=>p.id==='c2'),true);

` ,{document,assert})
const html=fs.readFileSync('dist/index.html','utf8');
for(const x of html.matchAll(/(?:href|src)="([^"]+)"/g)){if(x[1][0]==='#'){assert(html.includes('id="'+x[1].slice(1)+'"'))}else if(!x[1].startsWith('https:'))assert(fs.existsSync('dist/'+x[1]))}
const library=JSON.parse(fs.readFileSync('editorial/guides.json','utf8'));
assert.equal(library.length,24);
assert(!/Help me choose|Find a pad|Buy now|amazon\.|[£]/i.test(html.split('<details id="equipment">')[0]));
for(const article of library){
 const path='guides/'+article.slug+'/';
 assert(fs.readFileSync('dist/guides/index.html','utf8').includes('href="/'+path+'"'));
 const page=fs.readFileSync('dist/'+path+'index.html','utf8');
 assert(page.includes('<h1>'+article.title+'</h1>'));
 assert(html.includes('id="'+article.anchor.slice(1)+'"'));
 assert(!page.includes('{{priceTable}}'));
 assert(!page.includes('undefined'));
 assert(fs.readFileSync('dist/sitemap.xml','utf8').includes(path));
}
console.log('All four walking presets, pace settings, 24 articles and invitation text passed.');
console.log('All 18 technical views, 6 dimension sheets, desk checks, calculator, finder and asset checks passed');

const site='https://www.walkingpadcalculator.com/';
const dir='dist/';
const pages=fs.readdirSync('dist',{recursive:true}).filter(f=>f.endsWith('index.html'));
const titles=new Set();
for(const page of pages){
 const html=fs.readFileSync(dir+page,'utf8');
 assert(!/\{\{|undefined|\bNaN\b/.test(html),page);
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,page);
 assert.equal((html.match(/<h1\b/g)||[]).length,1,page);
 const title=html.match(/<title>(.+?)<\/title>/)[1];
 assert(!titles.has(title),page);titles.add(title);
 const base=site+page.slice(0,-10);
 assert(html.includes('rel="canonical" href="'+base+'"'),page);
 for(const data of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g))JSON.parse(data[1]);
 for(const a of html.matchAll(/(?:src|href)="([^"]+)"/g)){
  const url=new URL(a[1],base);
  if(url.origin+'/'!==site) continue;
  const file=dir+url.pathname.slice(1)+(url.pathname.endsWith('/')?'index.html':'');
  assert(fs.existsSync(file),file+' missing from '+page);
  if(url.hash)assert(fs.readFileSync(file,'utf8').includes('id="'+url.hash.slice(1)+'"'),page+' links to '+url.href);
 }
}
console.log('Checked',pages.length,'pages including local links, fragments, titles, structured data and canonical URLs.');
const timerFields=[8000,6200,2.4,60].map(valueAsNumber=>({valueAsNumber,validity:{valid:true}}));
let recalc;
const stub={addEventListener(){},querySelectorAll(){return timerFields}};
const estimate={},timer={...stub,addEventListener(_,fn){recalc=fn}};
const ids={menuButton:stub,nav:stub,estimate,timer};
vm.runInNewContext(fs.readFileSync('dist/reading.js','utf8'),{document:{...stub,getElementById:id=>ids[id]},window:stub});
for(const [goal,done,pace,length,out] of [[8000,6200,2.4,60,'27 minutes'],[8000,6200,2.4,70,'32 minutes'],[5000,0,2.4,60,'75 minutes'],[5000,6000,2.4,60,'already reached'],[1,0,4.5,60,'1 minute for 1 more step']]){
 [goal,done,pace,length].forEach((n,i)=>timerFields[i].valueAsNumber=n);
 recalc();
 assert(estimate.textContent.includes(out),estimate.textContent);
}
const stats=fs.readFileSync('dist/stats.js','utf8');
vm.runInNewContext(stats.replace("const enabled=true","const enabled=false"),{});
const origin=new URL(site).origin;
const ctx={URL,document:{getElementById:()=>null,createElement:()=>({}),head:{appendChild(){}}},window:{},location:new URL(site),navigator:{}};
vm.runInNewContext(stats,ctx);
for(const navigator of [{doNotTrack:'1'},{globalPrivacyControl:true}]){
 const window={};vm.runInNewContext(stats,{...ctx,window,navigator});assert(!window.va);
}
vm.runInNewContext(stats,{location:new URL('http://localhost/')});
const handler=ctx.window.vaq[0][1];
assert.equal(handler({type:'pageview',url:site+'guides/?q=example#section'}).url,origin+'/guides/');
assert.equal(handler({type:'event',url:site}),null);
console.log('Step timer, privacy signals and URL filtering checks passed.');
