'use strict';
(() => {
 const el=id=>document.getElementById(id);
 const menu=el('menuButton'),nav=el('nav');
 function toggle(open){
  nav.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
 }
 menu.addEventListener('click',()=>toggle(!nav.classList.contains('open')));
 document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&nav.classList.contains('open')){toggle(false);menu.focus()}
 });
 const query=el('query');
 if(query){
  const text=s=>s.toLowerCase().replace(/[,’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const groups=Array.from(document.querySelectorAll('.shelf'));
  const entries=Array.from(document.querySelectorAll('.shelf li'),li=>({
   li,keywords:text([li.closest('.shelf').querySelector('h2').textContent,li.querySelector('strong').textContent,li.querySelector('em').textContent,li.dataset.keywords].join(' '))
  }));
  function search(){
   const words=text(query.value).split(' ').filter(Boolean);
   let count=0;
   for(const {li,keywords} of entries){
    li.hidden=!words.every(w=>keywords.includes(w));
    if(!li.hidden)count++;
   }
   groups.forEach(group=>group.hidden=!group.querySelector('li:not([hidden])'));
   el('clear').hidden=!query.value;
   el('matches').textContent=!words.length?'':count?count+(count===1?' note':' notes')+' found':'No notes found. Try a shorter search, or clear the box to see everything.';
  }
  function reset(){query.value='';search()}
  el('clear').addEventListener('click',()=>{reset();query.focus()});
  document.querySelector('.topics').addEventListener('click',e=>{if(e.target.closest('a'))reset()});
  query.addEventListener('input',search);
  document.querySelector('.lookup').hidden=false;
  window.addEventListener('pageshow',search);
  search();
 }
 const timer=el('timer');
 if(timer){
  const fields=Array.from(timer.querySelectorAll('input'));
  const fmt=(value,decimals=0)=>value.toLocaleString('en-GB',{maximumFractionDigits:decimals});
  function recalc(){
   const result=el('estimate'),bad=fields.find(f=>!f.validity.valid);
   if(bad){result.textContent=bad.closest('label').textContent+' needs a value from '+bad.min+' to '+bad.max+' in steps of '+bad.step+'.';return}
   const [goal,done,pace,length]=fields.map(f=>f.valueAsNumber);
   const left=Math.max(0,goal-done);
   if(!left){result.textContent='You’ve already reached your goal for today.';return}
   const metres=left*length/100;
   const mins=Math.ceil((left*length*60)/(Math.round(pace*10)*10000));
   result.textContent='About '+fmt(mins)+(mins===1?' minute':' minutes')+' for '+fmt(left)+(left===1?' more step':' more steps')+' ('+(metres>=1000?fmt(metres/1000,2)+' km':fmt(metres,2)+' m')+').';
  }
  timer.addEventListener('input',recalc);
  window.addEventListener('pageshow',recalc);
  recalc();timer.hidden=false;
 }
})();
