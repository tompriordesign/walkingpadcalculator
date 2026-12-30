'use strict';
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const fmt=n=>n.toLocaleString('en-GB',{maximumFractionDigits:2});
const money=n=>'£'+(Number.isInteger(n)?fmt(n):n.toFixed(2));
const icons={
 sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 calc:'M7 2.5h10q2 0 2 2v15q0 2-2 2H7q-2 0-2-2v-15q0-2 2-2ZM8.5 7h7m-7 4h.2m3.2 0h.2m3.2 0h.2m-7 3.5h.2m3.2 0h.2m3.3 0V18m-6.9 0h.2m3.2 0h.2',
 compare:'M4 5h5q1 0 1 1v13q0 1-1 1H4q-1 0-1-1V6q0-1 1-1ZM15 3h5q1 0 1 1v15q0 1-1 1h-5q-1 0-1-1V4q0-1 1-1Z',
 shield:'M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8.5 11.8l2.4 2.4 4.8-5',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM3 10h18M8 3v4m8-4v4M8.5 15l2.3 2.3 4.7-4.7',
 layers:'M12 2 2 7l10 5 10-5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 lock:'M6 10h12q2 0 2 2v7q0 2-2 2H6q-2 0-2-2v-7q0-2 2-2ZM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',
 menu:'M3 6h18M3 12h18M3 18h18',close:'M5 5l14 14M5 19 19 5',chevron:'M6 9l6 6 6-6',plus:'M4 12h16M12 4v16',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1.4 7',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 11v5m0-9v.2',
 print:'M6 8V3h12v5M6 17H4q-2 0-2-2v-5q0-2 2-2h16q2 0 2 2v5q0 2-2 2h-2M6 14h12v7H6Zm11-3h1',
 steps:'M3 10q0-6 3-6t4 6l-.5 5-5 .5Zm1.7 8.5 4.6-.5q.6 3-2 3.4t-2.6-2.9ZM21 6q0-5-3-5t-4 5l.5 5 5 .5Zm-1.7 8.5-4.6-.5q-.6 3 2 3.4t2.6-2.9Z',
 pound:'M18 6a5 5 0 0 0-9 2v7q0 4-3 5h13M5 12h10',
 flame:'M12 2q6 4 4 9l3-2c4 9-2 13-7 13s-11-4-7-13l3 2q0-5 4-9ZM12 14q-6 7 0 8 6-1 0-8Z',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
 check:'M4 12l5 5L20 6',hill:'M2 19h20L15 5 9 14l-2-3Z',desk:'M2 7h20v3H2ZM5 10v10m14-10v10M3 20h5m8 0h5',
 ruler:'M2 15 15 2l7 7L9 22ZM6 11l3 3m1-7 3 3m1-7 3 3',
 fold:'M3 15h18v4H3ZM3 12 16 3l2 3-8 6Z'};
function icon(n){return '<svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="'+icons[n]+'"/></svg>'}
all('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
let mode='steps', v={...defaults,minutes:30}, plan=[15,10,5], customPlan=false;
const controls={
 minutes:['Minutes a day',0,240,1,x=>x+' min'],
 speed:['Walking speed',2,6,.1,x=>x.toFixed(1)+' km/h'],
 days:['Days a week',1,7,1,x=>x+(x===1?' day':' days')],
 step:['Step length',30,100,1,x=>x+' cm'],
 weight:['Body weight',40,200,1,x=>x+' kg'],
 price:['Purchase price',50,1200,0.01,money],
 weeks:['Weeks in year one',1,52,1,x=>x+(x===1?' week':' weeks')],
 goal:['Daily step goal',1000,30000,1,fmt],
 usual:['Other daily steps',0,30000,1,fmt]
};
const unitText={minutes:'min',speed:'km/h',step:'cm',days:'days',goal:'steps',usual:'steps',weeks:'weeks',weight:'kg',price:'£'};
function range(k){
 const [name,min,max,step]=controls[k];
 const num=' min="'+min+'" max="'+max+'" step="'+step+'" value="'+v[k]+'"';
 const a11y=name+' ('+unitText[k]+')';
 return '<div class="range"><label for="r-'+k+'">'+name+'</label><input type="range" id="r-'+k+'" data-key="'+k+'" '+num+'><label class="field">'+(k==='price'?'<span>£</span>':'')+'<input type="number" id="n-'+k+'" aria-label="'+a11y+'" data-num="'+k+'" inputmode="'+(step<1?'decimal':'numeric')+'" '+num+' style="--digits:'+(k==='price'?5.8:(k==='goal'||k==='usual'?3.7:2.9))+'em">'+(k==='price'?'':'<span>'+unitText[k]+'</span>')+'</label></div>';
}
function paint(inp,keepNumber=false){
 const k=inp.dataset.key;
 if(!keepNumber)$('n-'+k).value=k==='speed'?v[k].toFixed(1):v[k];
 inp.setAttribute('aria-valuetext',controls[k][4](v[k]));
 inp.style.setProperty('--pct',100*(v[k]-Number(inp.min))/(Number(inp.max)-Number(inp.min))+'%');
}
function changeValue(k,n,editing=false){
 const r=$('r-'+k);
 r.value=String(n);v[k]=Number(r.value);paint(r,editing);
 if(k==='price') $('pickPrice').value=pads.find(p=>p.price===v.price)?.id||'';
 if(k==='minutes'&&!customPlan&&plan.reduce((x,y)=>x+y,0)!==v.minutes){
  const calls=Math.floor(v.minutes/2),light=Math.floor(v.minutes/3);
  plan=[calls,light,v.minutes-calls-light];
 }
 go();
}
document.addEventListener('input',e=>{
 const inp=e.target;
 if(inp.closest('#schedule')){refreshPlan();return}
 if(inp.dataset.key)changeValue(inp.dataset.key,inp.value);
 if(inp.dataset.num&&inp.value!==''&&inp.validity.valid)changeValue(inp.dataset.num,inp.value,true);
});
document.addEventListener('change',e=>{
 const inp=e.target;
 if(!inp.dataset.num)return;
 const k=inp.dataset.num,n=inp.valueAsNumber;
 changeValue(k,Number.isFinite(n)?n:v[k]);
});
document.addEventListener('focusout',e=>{
 const inp=e.target;
 if(inp.dataset&&inp.dataset.num&&inp.value===''&&$('r-'+inp.dataset.num))paint($('r-'+inp.dataset.num));
});

function schedule(){
 const rows=[['Calls','Listening or talking without notes'],['Light tasks','Reading or checking emails'],['Breaks','Time away from the keyboard']];
 show('Plan your walk','How much time have you got?', '<p>Think back to your last working day. Count only the minutes you could spend walking, and leave out any overlap. '+(customPlan?'These are your last entries. Applying them replaces the minutes in the calculator.':'Change the example times below.')+'</p><form id="schedule"><div class="nums">'+rows.map(([key,desc],i)=>'<label><div>'+key+' (min)<span>'+desc+'</span></div><input required type="number" name="m'+i+'" min="0" max="240" step="1" inputmode="numeric" value="'+plan[i]+'"></label>').join('')+'</div><div class="notice" id="sumPlan" role="status"></div><div class="quizfoot"><button type="button" class="link" data-action="close">Cancel</button><button id="applyDay" class="btn primary" type="submit">Use this time</button></div></form>');
 refreshPlan();
}
function refreshPlan(){
 const parts=Array.from(new FormData($('schedule')).values(),Number),total=parts.reduce((a,b)=>a+b,0);
 $('sumPlan').textContent=total>240?'This calculator covers up to 240 minutes per day.':total+' minutes · about '+fmt(estimate({...v,minutes:total}).steps)+' steps at '+fmt(v.speed)+' km/h';
 $('applyDay').disabled=total>240;
 return parts;
}
function renderControls(){
 const active={steps:['minutes','speed','step','days'],kcal:['minutes','speed','weight','days'],cost:['price','days','weeks']}[mode];
 const extra={steps:['usual','goal'],kcal:[],cost:[]}[mode];
 $('ranges').innerHTML=active.map(range).join('')+(mode==='cost'?'<label class="modelchoice">Use a listed price<span class="sort"><select id="pickPrice"><option value="">Custom price</option>'+pads.map(p=>'<option value="'+p.id+'" '+(p.price===v.price?'selected':'')+'>'+full(p)+' · '+money(p.price)+'</option>').join('')+'</select>'+icon('chevron')+'</span></label>':'<button class="link time" data-action="plan">'+icon('calendar')+'Add up calls, admin and breaks</button>');$('extra').innerHTML=extra.map(range).join('');
 $('advanced').hidden=!extra.length;
 all('[data-key]').forEach(r=>paint(r));
 all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 go();
}
function scale(ratio,labels){
 const limit=Math.min(Math.max(ratio,0),1);
 let ticks='';
 for(let i=0;i<=100;i++){
  const y=i%10===0?2:i%5===0?9:15;
  ticks+='<line x1="'+(i*5+1)+'" x2="'+(i*5+1)+'" y1="'+y+'" y2="33" stroke="'+(i<limit*100?'#bf0d47':'#e7c8c2')+'" stroke-width="'+(i%5===0?2:1.3)+'"/>';
 }
 return '<div class="measure" aria-hidden="true"><svg viewBox="0 0 502 35" preserveAspectRatio="none">'+ticks+'<path d="M'+(1+500*limit)+' 0v35" stroke="#5a142e" stroke-width="3"/></svg><div class="tracklabels"><span>0</span><span>'+labels[0]+'</span><span>'+labels[1]+'</span></div></div>';
}
function preset(minutes){
 mode='steps';v.minutes=Number(minutes);customPlan=false;
 const calls=Math.floor(v.minutes/2),light=Math.floor(v.minutes/3);
 plan=[calls,light,v.minutes-calls-light];renderControls();
}
function updateCall(steps){
 $('callSteps').textContent=fmt(steps)+' steps';
 $('callSteps').classList.toggle('long',steps>=10000);
 $('premise').textContent=[15,30,45,60].includes(v.minutes)?'On a walking pad, that’s about':'In '+v.minutes+(v.minutes===1?' minute':' minutes')+', that’s about';
 $('callPace').textContent='At '+fmt(v.speed)+' km/h with a '+fmt(v.step)+' cm step.';
 all('[data-minutes]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.minutes)===v.minutes)));
 for(const [id,label,key] of [['callSpeed','speedText','speed'],['callLength','lengthText','step']]){
  const field=$(id);
  field.value=v[key];field.setAttribute('aria-valuetext',controls[key][4](v[key]));
  if(field.style)field.style.setProperty('--pct',100*(v[key]-Number(field.min))/(Number(field.max)-Number(field.min))+'%');
  $(label).textContent=controls[key][4](v[key]);
 }
 $('stepNote').hidden=$('timeNote').hidden=mode!=='steps';
 $('shareWalk').hidden=mode!=='steps'||!v.minutes;
}
for(const [id,key] of [['callSpeed','speed'],['callLength','step']]){
 $(id).addEventListener('input',e=>{
   v[key]=Number(e.target.value);
   mode='steps';renderControls();
 });
}
function invitation(){
 return 'Fancy a '+v.minutes+'-minute catch-up on the phone? I’m going to have a walk while we chat. Join me if you like!';
}
function invite(){
 show('Walk together','Fancy a catch-up?','<p>Here’s a message you can edit and send to a friend.</p><textarea aria-label="Message to a friend" id="invitation" rows="4"></textarea><div class="flex">'+action('copyInvite','Copy message','btn primary')+'<span role="status" id="copyStatus"></span></div>');
 $('invitation').value=invitation();
}
async function copyInvite(){
 const input=$('invitation'), status=$('copyStatus');
 try{await navigator.clipboard.writeText(input.value);status.textContent='Copied'}
 catch{input.focus();input.select();status.textContent='Copy the selected message.'}
}
function go(){
 const {km,steps,total,met,gross,seated,net,uses,per,remaining}=estimate(v);
 updateCall(steps);
 let main,unit,other,otherUnit,copy,meas,note;
 if(mode==='steps'){
  main=fmt(steps);unit='steps per day';other=fmt(km)+' km';otherUnit='distance per day';
  const pct=100*total/v.goal;
  meas=scale(total/v.goal,[fmt(v.goal/2),fmt(v.goal)+' steps']);
  copy=(v.usual?'With '+fmt(v.usual)+' other steps, that’s <b>'+fmt(total)+' steps a day</b>. ':'That’s <b>'+fmt(Math.round(pct*10)/10)+'%</b> of a '+fmt(v.goal)+'-step day. ')+(v.days===1?'One walking day adds ':fmt(v.days)+' days on the pad would add ')+'<b>'+fmt(steps*v.days)+' steps a week</b>.';
  note=(v.usual?'The scale includes your other daily steps. ':'')+'For a closer estimate, walk 20 steps at your desk pace. Divide the distance in centimetres by 20 and enter it as your step length.';
 }else if(mode==='kcal'){
  main=fmt(Math.round(net));unit='extra kcal per day';other=fmt(Math.round(net*v.days));otherUnit='extra kcal per week';
  const ceiling=Math.max(100,Math.ceil(gross/100)*100);
  meas=scale(net/ceiling,[fmt(ceiling/2),fmt(ceiling)+' kcal']);
  copy='About <b>'+fmt(Math.round(gross))+' kcal</b> walking and <b>'+fmt(Math.round(seated))+' kcal</b> sitting at a computer for the same time. We show the difference, rounded after subtraction.';
  note='Estimate for adults aged 19–59 walking on a level belt. The Compendium groups speeds into bands, so small changes in pace can give the same result.';
 }else{
  main='£'+per.toFixed(2);unit='per walk in year one';other=fmt(uses);otherUnit='walks in year one';
  meas=scale(uses/365,['½ year','365 days']);
  copy=uses===1?'One walk in a year means paying the full purchase price for a single use.':'That’s one walk on <b>'+uses+' days</b> over a year. Using the pad twice as often each day would bring the cost down to <b>£'+(per/2).toFixed(2)+'</b> per walk.';
  note='Based on the purchase price alone. Electricity, delivery, maintenance and any resale value are excluded.';
 }
 $('out').innerHTML='<div class="readout"><div><strong class="'+(main.length>6?'long':'')+'">'+main+'</strong><span>'+unit+'</span></div><div><strong>'+other+'</strong><span>'+otherUnit+'</span></div></div>'+meas+'<p class="explain">'+copy+'</p>';
 $('caution').textContent=note;
 $('printinfo').innerHTML='<h3>Assumptions</h3><dl class="specs">'+(mode==='steps'?['minutes','speed','days','step','usual','goal']:mode==='kcal'?['minutes','speed','days','weight']:['days','price','weeks']).map(k=>spec(controls[k][0],controls[k][4](v[k]))).join('')+'</dl><p>www.walkingpadcalculator.com</p>';
}

let filter='all',chosen=new Set();
const modal=$('modal'),body=$('dialogBody'),pad=id=>pads.find(p=>p.id===id);
const full=p=>p.brand+' '+p.name;
const spec=(key,val)=>'<div><dt>'+key+'</dt><dd>'+val+'</dd></div>';
const ext=(url,title,cl='')=>'<a href="'+url+'" class="'+cl+'" target="_blank" rel="noopener noreferrer">'+title+'</a>';
const action=(key,text,cl='link',id='')=>'<button class="'+cl+'" data-action="'+key+'" data-id="'+id+'">'+text+'</button>';
const fields=[
 ['Price',p=>money(p.price)],['Belt',p=>p.belt.join(' × ')+' cm'],['User limit',p=>p.load+' kg'],['Machine weight',p=>p.weight+' kg'],
 ['In use',p=>p.open.join(' × ')+' cm'+(p.id==='r2'?' (rail up)':'')],['For storage',p=>p.fold?p.fold.join(' × ')+' cm folded'+(p.open[2]<p.fold[2]?'<br>'+p.open.join(' × ')+' cm open':''):p.open.join(' × ')+' cm¹'],
 ['Top speed',p=>p.id==='r2'?'6 km/h rail down, 12 km/h raised':p.speed+' km/h'],['Incline',p=>p.hill||'None verified']
];
function renderCards(){
 const key=$('sort').value;
 const arr=(widthFilter?fittingPads(deskWidth):pads).filter(p=>filter==='all'||(filter==='value'?p.price<200:!!p[filter])).sort((a,b)=>key==='width'?a.open[1]-b.open[1]:key==='length'?b.belt[0]-a.belt[0]:key==='load'?b.load-a.load:a[key]-b[key]);
 $('activeWidth').hidden=!widthFilter;
 $('activeWidth').innerHTML=widthFilter?'<span>'+arr.length+' '+(arr.length===1?'model':'models')+' narrower than '+fmt(deskWidth)+' cm with this filter</span>'+action('removeWidth','Clear width'):'';
 $('cards').innerHTML=arr.map(p=>'<article class="entry"><button class="diagram" data-action="explore" data-id="'+p.id+'" aria-label="Explore dimensions of '+full(p)+'" title="Explore dimensions">'+padDiagram(p)+'</button><div class="entry-text"><h3>'+action('model',full(p),'model-title',p.id)+'</h3><p>'+p.note+'</p>'+action('model','Full specifications','link',p.id)+'</div><dl class="specs">'+fields.slice(1,4).map(([k,f])=>spec(k,f(p))).join('')+'</dl><div class="entry-price"><label class="check"><input type="checkbox" data-select="'+p.id+'" aria-label="Compare '+full(p)+'" '+(chosen.has(p.id)?'checked':'')+'>Compare</label></div></article>').join('');
 if(!arr.length)$('cards').innerHTML='<p class="noresults">No pads meet both conditions. '+action('removeWidth','Remove the width limit')+'</p>';
 const allButton=all('[data-filter="all"]')[0];
 if(allButton)allButton.textContent=widthFilter?'All':'All six';
 all('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===filter)));
 tray();
}
function tray(){
 $('tray').hidden=!chosen.size;
 $('tray').innerHTML='<span>'+chosen.size+' selected</span>'+action('clear','Clear','clear')+'<button class="btn light" data-action="table" '+(chosen.size<2?'disabled':'')+'>'+(chosen.size<2?'Choose one more':'Compare '+chosen.size)+'</button>';
}
document.addEventListener('change',e=>{if(e.target.id==='pickPrice'){const p=pad(e.target.value);if(p)changeValue('price',p.price);else $('n-price').focus()}if(e.target.id==='sort')renderCards();const id=e.target.dataset.select;if(id){if(e.target.checked)chosen.add(id);else chosen.delete(id);tray()}});
function show(kind,title,html,wide=false){
 modal.classList.toggle('wide',wide);
 body.innerHTML='<div class="dtop"><div class="kicker">'+kind+'</div><button class="close" aria-label="Close" data-action="close">'+icon('close')+'</button></div><h2 id="dialogTitle" tabindex="-1">'+title+'</h2>'+html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;$('dialogTitle').focus({preventScroll:true});
}
modal.addEventListener('click',e=>{if(e.target===modal){const rect=modal.getBoundingClientRect();if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)modal.close()}});
function detail(p,back){
 show(p.brand,p.name,'<div class="row"><div>'+p.lead+'</div></div><div class="diagram">'+padDiagram(p)+'</div><p>'+p.note+'</p><p>'+action('explore','Explore dimensions','link',p.id)+'</p><dl class="specs">'+fields.map(([k,f])=>spec(k,f(p))).join('')+'</dl><p class="fine">Length × width × height. '+(!p.fold?'¹ No smaller size verified. Allow the full footprint. ':'')+'Diagram shows the body and belt to scale. Fittings are illustrative.</p><p class="fine">UK price checked 30 Dec 2026, before vouchers. Check the current price, exact variant and return costs with the manufacturer.</p><div class="flex">'+ext(p.url,'Source · '+p.brand+' UK','link')+(back?action('results','Back to matches','btn soft'):action('pick',chosen.has(p.id)?'Remove from comparison':'Add to comparison','btn soft',p.id))+'</div>');
}
function table(){
 const list=Array.from(chosen,pad);
 show('Side by side','Your comparison','<p>Measurements in length × width × height. Prices checked 30 Dec 2026.</p><div class="sheet" tabindex="0" role="region" aria-label="Walking pad comparison, scroll sideways for more"><table><thead><tr><th scope="col">Model</th>'+list.map(p=>'<th scope="col">'+full(p)+'</th>').join('')+'</tr></thead><tbody>'+[...fields,['Source',p=>ext(p.url,p.brand+' UK')]].map(([k,f])=>'<tr><th scope="row">'+k+'</th>'+list.map(p=>'<td>'+f(p)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="fine">¹ Where no separate folded size is confirmed, we use the full dimensions. Allow for clearance in use and check the manual.</p>'+action('close','Edit selection','btn soft'),true);
}
let stage=0,answers={};
const qs=[
 ['When would you walk?','Think about your last working day.',[
 ['desk','desk','While working','I have a standing desk.'],
 ['off','clock','Away from the desk','On breaks or in front of the TV.'],
 ['both','steps','A bit of both'],
 ['skip','info','I’m struggling to find the time']]]
];
const essentials=[
 ['fold','Fold in half for storage'],
 ['long','A belt at least 120 cm long'],
 ['hill','Manual or automatic incline'],
 ['run','A running mode with a raised rail','For use away from your desk.']
];
function quiz(n){
 stage=n;
 const label='Check your space · '+(n+1)+' of 3';
 const progress='<div class="progress" aria-hidden="true">'+[0,1,2].map(i=>'<div class="'+(i<=n?'done':'')+'"></div>').join('')+'</div>';
 const back='<button type="button" class="link" data-action="prev">Back</button>';
 if(n===0){
  const [title,help,opts]=qs[n], key='day';
  show(label,title,progress+'<p>'+help+'</p><div class="options">'+opts.map(([id,ic,text,desc])=>'<button aria-pressed="'+(String(answers[key])===id)+'" data-opt="'+id+'">'+icon(ic)+'<span>'+text+(desc?'<small>'+desc+'</small>':'')+'</span></button>').join('')+'</div><div class="quizfoot">'+(n?back:action('close','Cancel'))+'</div>');
 }else if(n===1){
  const options=essentials.map(([id,text,hint])=>'<label class="check"><input type="checkbox" name="need" value="'+id+'" '+(padNeeds(answers).includes(id)?'checked':'')+'><span>'+text+(hint?'<small>'+hint+'</small>':'')+'</span></label>').join('');
  show(label,'What’s essential?',progress+'<p>Tick everything you need. Leave the boxes blank if you just want to check the measurements.</p><form id="essentials"><div class="options" role="group" aria-labelledby="dialogTitle">'+options+'</div><div class="quizfoot">'+back+'<button type="submit" class="btn primary">Continue</button></div></form>');
 }else{
  const inputs=[['load','Heaviest user','Include anyone sharing the pad','kg'],['width','Desk gap','Between the feet at floor level','cm'],['length','Maximum machine length','Set aside space for clearance first','cm'],['height','Storage gap','Lowest point under the sofa or bed','cm']];
  const rows=inputs.filter(([k])=>k!=='width'||answers.day!=='off').map(([k,t,d,u])=>'<label><div>'+t+' ('+u+')<span>'+d+'</span></div><input type="number" inputmode="decimal" name="'+k+'" min="0.1" max="1000" step="0.1" placeholder="Optional" value="'+(answers[k]||'')+'"></label>').join('');
  const storage=padNeeds(answers).includes('fold')?'<p class="fine">You need a half-fold, so we check the folded height.</p>':'<div class="options"><label class="check"><input type="checkbox" name="fullLength" '+(answers.fullLength?'checked':'')+'><span>Also consider the C2 unfolded<small>It’s 13.6 cm high folded, or 12.5 cm if you have room for the full 144.5 cm length.</small></span></label></div>';
  const limit='<details '+(answers.budget?'open':'')+'><summary>Optional price limit'+icon('plus')+'</summary><div class="nums"><label><div>Maximum (£)<span>UK prices checked 30 December 2026</span></div><input type="number" min="0.01" step="0.01" inputmode="decimal" name="budget" value="'+(answers.budget||'')+'" placeholder="Any"></label></div></details>';
  show(label,'Check the fit',progress+'<p>Leave any measurement blank to skip it. For storage we check height only. Check the length and width of your storage space separately.</p><form id="fit"><div class="nums">'+rows+'</div>'+storage+limit+'<div class="quizfoot">'+back+'<button type="submit" class="btn primary">Check measurements</button></div></form>');
 }
}
function rememberFinder(form){
 const data=new FormData(form);
 if(form.id==='essentials'){
  answers.need=data.getAll('need');
  if(answers.need.includes('fold'))delete answers.fullLength;
 }else if(form.id==='fit'){
  for(const k of ['load','width','length','height','budget']){
   const value=Number(data.get(k));
   if(Number.isFinite(value)&&value>0)answers[k]=value;
   else delete answers[k];
  }
  answers.fullLength=data.has('fullLength');
 }
}
document.addEventListener('submit',e=>{if(e.target.id==='schedule'){e.preventDefault();const parts=refreshPlan();if($('applyDay').disabled)return;plan=parts;customPlan=true;v.minutes=plan.reduce((a,b)=>a+b,0);renderControls();modal.close();return}if(!['essentials','fit'].includes(e.target.id))return;
 e.preventDefault();
 rememberFinder(e.target);
 if(e.target.id==='essentials')quiz(2);else results();
});
function fitNotes(p,a){
 const lines=[];
 if(a.width&&a.day!=='off')lines.push(p.open[1]+' cm wide in a '+a.width+' cm gap. '+fitDelta(a.width,p.open[1])+' cm spare across both sides.');
 if(a.length)lines.push(p.open[0]+' cm long. '+fitDelta(a.length,p.open[0])+' cm spare within your limit.');
 if(a.height){
  const size=storageSize(p,a), folded=size===p.fold;
  const onlyOpen=p.fold&&!folded;
  lines.push((onlyOpen?'<b>Only fits unfolded.</b> ':'')+size[2]+' cm high '+(folded?'folded':'at full length')+'. '+fitDelta(a.height,size[2])+' cm above it. Allow '+size[0]+' × '+size[1]+' cm for storage.');
 }
 if(a.load)lines.push(p.load===a.load?'Exactly at the '+p.load+' kg limit.':fitDelta(p.load,a.load)+' kg below the '+p.load+' kg user limit.');
 return lines.map(text=>'<p>'+text+'</p>').join('');
}
function results(){
 if(answers.day==='skip'){
  show('Your result','Try a short walk first','<p>Over the next few days, jot down the calls, breaks or TV programmes you could walk through. Try the calculator with those minutes.</p><div class="flex">'+action('toCalc','Try the calculator','btn primary')+action('find','Start again','btn soft')+'</div>');return;
 }
 const list=matches(answers),failed=pads.filter(p=>!list.includes(p));
 const missing=[!answers.load?'user weight':'',!answers.width&&answers.day!=='off'?'desk gap':'',!answers.length?'machine length':'',!answers.height?'storage height':''].filter(Boolean);
 const requirements={fold:'a pad that folds in half',long:'a belt of at least 120 cm',hill:'an incline',run:'a running mode with a rail'};
 const selected=padNeeds(answers).map(k=>requirements[k]).filter(Boolean);
 const intro=(list.length?'Narrowest first.':'None of the six models meets every requirement.')+(selected.length?' You asked for '+new Intl.ListFormat('en-GB').format(selected)+'.':'')+(missing.length?' Checks skipped for '+missing.join(', ')+'.':'');
 let items=list.map((p,i)=>'<div class="mini"><div><strong>'+full(p)+'</strong><p>'+p.belt.join(' × ')+' cm belt'+(!answers.load?' · '+p.load+' kg limit':'')+'</p>'+fitNotes(p,answers)+'</div>'+action('match','Details','link',p.id)+'</div>').join('');

 if(failed.length)items+='<details '+(!list.length?'open':'')+'><summary>Why '+(list.length?'other':'these')+' models didn’t match'+icon('plus')+'</summary>'+failed.map(p=>'<p><b>'+full(p)+'</b> · '+exclusions(p,answers).map(t=>t.charAt(0).toUpperCase()+t.slice(1)).join('. ')+'.</p>').join('')+'</details>';
 const caution='These figures describe the machine alone. Check the manual for operating clearance at the sides and rear, and allow room to move the pad in and out of storage.';
 show('Your measurements',list.length?list.length+' possible '+(list.length===1?'match':'matches'):'No suitable match','<p>'+intro+'</p><p class="fine">'+caution+'</p>'+items+'<div class="flex">'+(list.length>1?action('listCompare','Compare matches','btn primary'):'')+action('edit','Edit answers','btn soft')+action('find','Start again')+'</div>');
}
const reference='<a href="https://pacompendium.com/" target="_blank" rel="noopener noreferrer">2024 Adult Compendium of Physical Activities</a>';
function math(){
 const e=estimate(v);
 show('Our method','How the numbers work','<div class="prose"><h3>Steps and distance</h3><p>'+fmt(v.minutes)+' minutes at '+fmt(v.speed)+' km/h gives '+fmt(e.km)+' km. Divide the distance in centimetres by the length of one step ('+v.step+' cm) and round to the nearest whole step. Weekly totals use '+v.days+' walking days.</p><p>A step is one footfall. A stride typically takes two steps. Our example starts at 60 cm per step, with no other steps counted. The ruler compares your daily total with a goal you can edit. Choose whichever goal suits you.</p><h3>Extra calories</h3><p>We use level treadmill walking ('+e.met+' METs at your chosen speed) and seated computer work (1.3 METs) from the '+reference+'. See the '+ext('https://pacompendium.com/walking/','treadmill values')+' and '+ext('https://pacompendium.com/occupation/','seated work values')+'. One MET is about 1 kcal per kilogram per hour.</p><p>The speed bands use the published values from codes 17346–17358. We subtract code 11582, then multiply the difference by your weight ('+v.weight+' kg) and walking time in hours, then round. The values are population estimates for adults aged 19–59. Your actual energy use can vary. </p><h3>Cost per use</h3><p>We divide the purchase price by the number of walking days a week multiplied by weeks of use. The scale shows how many days you would walk out of 365.</p></div>');
}
function method(){
 show('About this guide','How we compare','<div class="prose"><p>Walking Pad Calculator is an independent UK guide. We compare six models across three brands using the specifications each manufacturer publishes. We haven’t tested these machines in person.</p><h3>Why these six?</h3><p>They cover different desk sizes, price points, belt lengths and storage needs. This shortlist covers a small part of the UK market. There are no paid placements or commission links.</p><h3>What the finder checks</h3><p>We check your measurements and the features you select. You can also set a price limit. Where you give measurements, we exclude models that exceed your maximum machine length or fall below the required user capacity. The machine must be narrower than the desk gap and lower than the storage gap. For storage we check height only. Where a pad folds, we use its folded height unless you also have room to store it open. Allow for length, width and room to move it. We show narrower pads first.</p><p>We don’t rank noise or durability from advertising claims. The comparison list uses a common scale for all six footprints and belts. The larger drawings above the list resize to fit. Dimension lines show the figures in the UK listings. The casing, controls, folding parts and position of the belt are schematic. The R2 drawing omits the raised rail. The SpaceWalk 5L dimensions are converted from inches and rounded to 0.1 cm.</p><h3>UK manufacturer sources</h3><p>Prices and specifications checked on 30 December 2026. Prices include listed discounts and exclude voucher codes. Confirm the variant and the current price before ordering.</p><ul class="source-list">'+pads.map(p=>'<li>'+ext(p.url,full(p))+'</li>').join('')+'</ul>'+action('math','Calculator methodology','btn soft')+'</div>');
}
function toggleMenu(force){
 const open=$('nav').classList.toggle('open',force);const m=document.querySelector('.menu');m.setAttribute('aria-expanded',String(open));m.innerHTML=icon(open?'close':'menu');
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('nav').classList.contains('open'))toggleMenu(false)});
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');
 if(!b||b.dataset.action!=='menu')toggleMenu(false);
 if(!b)return;
 const {action:key,id,opt,filter:f,mode:m}=b.dataset;
 if(b.dataset.minutes){
  const previous=$('callSteps').textContent;
  preset(b.dataset.minutes);
  const result=$('callSteps');
  if(previous!==result.textContent&&result.animate&&window.matchMedia('(prefers-reduced-motion: no-preference)').matches){
   result.animate([{opacity:.72,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:230,easing:'cubic-bezier(.18,.78,.28,1)'});
  }
  return;
 }
 if(b.hash==='#equipment')$('equipment').open=true;
 if(b.hash==='#steps'&&mode!=='steps'){mode='steps';renderControls()}
 if(b.dataset.view){currentView=b.dataset.view;drawPad();return}
 if(b.hasAttribute('data-read')){
  const t=$(b.dataset.read);
  if(t){e.preventDefault();show(t.dataset.category,t.dataset.title,t.innerHTML,true)}
  return;
 }
 if(b.hasAttribute('data-tool')){
  if(modal.open)modal.close();
  activateTool(b.hash);return;
 }
 if(m){mode=m;renderControls();return}
 if(f){filter=f;renderCards();return}
 if(opt){
  if(stage===0){
   answers.day=opt;
   if(opt==='off')delete answers.width;
   if(opt==='skip'){results();return}
  }
  quiz(stage+1);return;
 }
 if(key==='prev' && b.form)rememberFinder(b.form);
 switch(key){
  case 'menu':toggleMenu();break;
  case 'close':modal.close();break;
  case 'share':invite();break;
  case 'copyInvite':copyInvite();break;
  case 'plan':schedule();break;
  case 'reset':v={...defaults,minutes:30};plan=[15,10,5];customPlan=false;renderControls();break;
  case 'print':document.body.classList.remove('print-sheet');window.print();break;
  case 'math':math();break;
  case 'method':method();break;
  case 'model':case 'match':detail(pad(id),key==='match');break;
  case 'pick':if(chosen.has(id))chosen.delete(id);else chosen.add(id);modal.close();renderCards();break;
  case 'clear':chosen.clear();renderCards();break;
  case 'table':table();break;
  case 'find':answers=deskWidth?{width:deskWidth}:{};quiz(0);break;
  case 'explore':explore(id);break;
  case 'sheet':openSheet(pad(id));break;
  case 'printSheet':{
   $('sheetPrint').innerHTML=sheetDiagram(pad(id));
   document.body.classList.add('print-sheet');
   const clean=()=>{document.body.classList.remove('print-sheet');$('sheetPrint').innerHTML=''};
   window.addEventListener('afterprint',clean,{once:true});
   window.print();
   break;
  }
  case 'removeWidth':widthFilter=false;renderCards();break;
  case 'prev':quiz(stage-1);break;
  case 'edit':quiz(2);break;
  case 'results':results();break;
  case 'toCalc':modal.close();mode='steps';renderControls();$('calculator').scrollIntoView();break;
  case 'listCompare':chosen=new Set(matches(answers).map(p=>p.id));renderCards();table();break;
 }
});
// The desk width is applied only once the visitor checks a measurement.
let currentPad=pad('c2'), currentView='footprint', deskWidth=null, widthFilter=false;
const fittingPads=n=>pads.filter(p=>p.open[1]<n);
function widthMessage(p,n){
 const delta=fitDelta(n,p.open[1]);
 if(!delta)return full(p)+' is exactly the width of the gap. There’s no space on either side.';
 if(delta<0)return full(p)+' is '+fmt(-delta)+' cm too wide.';
 return full(p)+' leaves '+fmt(delta)+' cm spare across both sides.';
}
function refreshWidth(){
 const result=$('fitResult'),jump=$('seeWidths');
 jump.textContent='See all six widths';
 if(!deskWidth){result.innerHTML='';return}
 const count=fittingPads(deskWidth).length;
 const lead=count===6?'All six pads are narrower.':!count?'None of the six is narrower.':count===1?'One pad is narrower.':count+' pads are narrower.';
 result.innerHTML='<strong>'+lead+'</strong> '+widthMessage(currentPad,deskWidth)+' Check the manual for operating clearance.';
 if(count>0&&count<6)jump.textContent=count===1?'See the matching pad':'Compare '+count+' narrower pads';
}
function drawPad(){
 const p=currentPad, store=currentView==='storage', active=currentView==='belt';
 const size=active?p.belt:store?p.fold||p.open:p.open.slice(0,2);
 const legend=active?'Walking surface':store?p.fold?'Folded':'Full size':'Floor space';
 const diff=active?fmt(fitDelta(p.open[1],p.belt[1]))+' cm of the total width sits outside the belt.':
  store?(p.fold?'Length × width × height when folded.':'No smaller storage size verified.'):
  p.id==='r2'?'The listed height of 103.2 cm is with the rail raised.':'Length × width, before operating clearance.';
 $('whichPad').value=p.id;
 $('drawing').innerHTML=machineView(p,currentView);
 $('drawing-info').innerHTML='<div><strong>'+legend+'</strong><span>'+size.join(' × ')+' cm</span></div><div class="basis"><span>'+diff+'</span><span class="source-pair">'+action('sheet','Dimension sheet','link',p.id)+ext(p.url,p.brand+' UK specs','link')+'</span></div>';
 all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(currentView===b.dataset.view)));
 refreshWidth();
}
function openSheet(p){
 const dims=spec('In use'+(p.id==='r2'?' (rail up)':''),p.open.join(' × ')+' cm')+spec('Walking belt',p.belt.join(' × ')+' cm')+spec(p.fold?'Folded':'Storage',(p.fold||p.open).join(' × ')+' cm');
 show('Dimension sheet',full(p),'<div class="printproof" tabindex="0" role="region" aria-label="Three dimension drawings, scroll sideways for more">'+sheetDiagram(p)+'</div><dl class="specs">'+dims+'</dl><p class="fine">Length × width × height. '+(p.fold?'':'No smaller storage size confirmed. ')+(p.id==='r2'?'The raised rail is omitted from the footprint drawing. ':'')+'Allow extra space for use as specified in the manual.</p><div class="flex">'+action('printSheet','Print sheet','btn primary',p.id)+ext(p.url,p.brand+' UK specs','btn soft')+'</div>',true);
}
function explore(id){
 $('equipment').open=true;
 if(modal.open)modal.close();
 currentPad=pad(id);currentView='footprint';drawPad();
 $('whichPad').focus({preventScroll:true});
 $('dimensions').scrollIntoView();
}
$('checkWidth').addEventListener('submit',e=>{
 e.preventDefault();
 const n=$('desk').valueAsNumber;
 if(!Number.isFinite(n)||n<=0)return;
 deskWidth=n;
 refreshWidth();
});
$('desk').addEventListener('input',()=>{
 if(!deskWidth)return;
 deskWidth=null;refreshWidth();
 if(widthFilter){widthFilter=false;renderCards()}
});
$('seeWidths').addEventListener('click',()=>{
 const n=fittingPads(deskWidth).length;
 widthFilter=!!deskWidth&&n>0&&n<6;
 filter='all';renderCards();
});
$('whichPad').addEventListener('change',e=>{currentPad=pad(e.target.value);drawPad()});
$('whichPad').innerHTML=pads.map(p=>'<option value="'+p.id+'">'+full(p)+'</option>').join('');
drawPad();

// Accept a single, explicitly requested result. Keep it out of URLs and analytics.
if(typeof window!=='undefined'){
 try{
  const value=sessionStorage.getItem('wpc-next-step');
  if(value!==null){
   sessionStorage.removeItem('wpc-next-step');
   const cm=Number(value);
   if(window.location.hash==='#steps'&&Number.isInteger(cm)&&cm>=30&&cm<=100)v.step=cm;
  }
 }catch{/* The ordinary calculator works even when browser storage is disabled. */}
}
renderControls();renderCards();

function activateTool(hash){
 if(['#equipment','#dimensions','#compare','#guide','#more'].includes(hash)){
  $('equipment').open=true;
  $(hash.slice(1)).scrollIntoView();
 }else if(hash==='#ten'||hash==='#steps'||hash==='#cost'){
  if(hash==='#ten')preset(10);
  else {mode=hash.slice(1);renderControls()}
  $('calculator').scrollIntoView();
 }
}
if(typeof window!=='undefined'){
 activateTool(window.location.hash);
 window.addEventListener('hashchange',()=>activateTool(window.location.hash));
 $('equipment').addEventListener('toggle',()=>{
  if(!$('equipment').open){chosen.clear();renderCards()}
 });
}
