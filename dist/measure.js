'use strict';
(() => {
 const fmt=(number,precision=0)=>number.toLocaleString('en-GB',{maximumFractionDigits:precision});
 const asTime=seconds=>{
  const total=Math.round(seconds);
  const minutes=Math.floor(total/60);
  const spare=total%60;
  return [minutes?fmt(minutes)+' min':'',spare?spare+' sec':''].filter(Boolean).join(' ')||'0 min';
 };
 const episode=(duration,heard,playback,speed,step)=>{
  const seconds=60*(duration-heard)/playback;
  const distance=seconds*speed/3600;
  const half=(duration+heard)/2;
  return {seconds,distance,steps:Math.round(distance*100000/step),
   pause:Math.floor(half)+' min'+(half%1?' 30 sec':'')};
 };
 const average=(distance,count,pad)=>{
  const cm=distance*(pad?100000:100)/count;
  return {cm,steps:Math.round(100000/cm),rounded:Math.round(cm),usable:cm>=30&&cm<=100};
 };
 if(typeof module!=='undefined'&&module.exports){module.exports={asTime,episode,average};return}
 const el=id=>document.getElementById(id);
 const root=document.querySelector('[data-calculation]');
 const chosen=name=>root.querySelector('input[name="'+name+'"]:checked').value;
 const val=id=>el(id).valueAsNumber;
 const output=root.querySelector('.measure-output'),error=root.querySelector('.measure-error');
 const prompts={duration:'Enter the full episode length in minutes, from 1 to 600.',heard:'Enter whole minutes from zero up to the length of the episode.',
  'walking-rate':'Use a walking speed between 0.1 and 10 km/h, to one decimal place.',
  footfall:'Use a whole step length from 10 to 150 cm.',
  'steps-counted':'Enter the number of steps as a whole number from 1 to 100,000.'};
 function result(message=''){
  output.hidden=!!message;error.hidden=!message;error.textContent=message;
 }
 function check(){
  const bad=root.querySelector('input:invalid');
  if(!bad)return true;
  result(prompts[bad.id]||'Enter a distance from '+bad.min+' to '+bad.max+' '+el('travel-unit').textContent+' in increments of '+bad.step+'.');
  return false;
 }
 function updatePodcast(){
  el('heard').max=String(val('duration')||0);
  if(!check())return;
  const speed=val('walking-rate'),rate=Number(chosen('playback'));
  const info=episode(val('duration'),val('heard'),rate,speed,val('footfall'));
  result();
  el('listening').textContent=asTime(info.seconds);
  el('distance-walked').textContent=info.seconds===0?'You’ve reached the end of this episode.':
   'About '+fmt(info.steps)+(info.steps===1?' step':' steps')+' over '+
   (info.distance<1?fmt(info.distance*1000,1)+' m':fmt(info.distance,2)+' km')+'.';
  el('breakdown').hidden=!info.seconds;
  el('split').textContent='Pause at '+info.pause+' in the episode. Each walk will take about '+asTime(info.seconds/2)+'.';
 }
 function updateStep(){
  if(!check())return;
  const info=average(val('travel'),val('steps-counted'),chosen('surface')==='pad');
  if(info.cm<10||info.cm>150){
   result('That gives '+(info.cm<0.1?'less than 0.1':fmt(info.cm,1))+' cm per step. Check the distance unit and count each footfall, then try again.');
   return;
  }
  result();
  el('step-result').textContent=fmt(info.cm,1)+' cm';
  el('per-km').textContent='About '+fmt(info.steps)+' steps per kilometre.';
  el('carry-step').hidden=!info.usable;
  el('carry-hint').textContent=info.usable?'The main calculator uses whole centimetres.':'The main calculator accepts step lengths from 30 to 100 cm. Check your count if that looks unexpected.';
  el('carry-step').textContent='Use '+info.rounded+' cm in the calculator';
 }
 const isStep=root.id==='footsteps';
 const update=isStep?updateStep:updatePodcast;
 const examples={floor:['6.2','10'],pad:['0.12','200']};
 let method='floor',values={};
 function switchMethod(reset){
  const selected=chosen('surface');
  if(!reset)values[method]=[el('travel').value,el('steps-counted').value];
  else values={};
  method=selected;
  const pad=method==='pad', pair=values[method]||examples[method];
  const travel=el('travel');
  travel.step=travel.min=pad?'0.001':'0.01';
  travel.max=pad?'100':'100000';
  travel.value=pair[0];el('steps-counted').value=pair[1];
  el('travel-unit').textContent=pad?'km':'m';
  el('method-hint').textContent=pad?
   'Use the change in kilometres on your pad and a separate count of your footfalls over the same walk. A step total calculated by the pad can give you its own estimate back.':
   'Mark your starting heel as zero. Walk ten steps, counting each footfall. Measure from that first mark to the heel of your final step.';
 }
 root.addEventListener('input',event=>{
  if(event.target.name==='surface')switchMethod(false);
  update();
 });
 root.querySelector('.measure-reset').addEventListener('click',()=>{
  for(const element of root.querySelectorAll('input')){
   if(element.type==='radio')element.checked=element.defaultChecked;
   else element.value=element.defaultValue;
  }
  if(isStep)switchMethod(true);
  update();
 });
 if(isStep){
  switchMethod(true);
  el('carry-step').addEventListener('click',event=>{
   if(el('carry-step').textContent==='Open the calculator')return;
   if(event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   const n=average(val('travel'),val('steps-counted'),method==='pad').rounded;
   try{sessionStorage.setItem('wpc-next-step',String(n))}
   catch{
    event.preventDefault();
    el('carry-hint').textContent='This browser won’t carry the number across. Enter '+n+' cm for Step length in the calculator.';
    el('carry-step').textContent='Open the calculator';
   }
  });
 }
 window.addEventListener('pageshow',update);
 update();
})();
