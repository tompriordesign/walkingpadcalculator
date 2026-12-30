// Send only fixed action names, never calculator values, searches or form fields.
(() => {
 if(!['www.walkingpadcalculator.com','walkingpadcalculator.com'].includes(location.hostname))return;
 const preference='wpc-statistics-off',used='wpc-calculator-day';
 const signal=()=>navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true;
 const get=key=>{try{return localStorage.getItem(key)}catch{return null}};
 const save=(key,value)=>{try{
  if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);
  return true;
 }catch{return false}};
 let disabled=signal()||get(preference)==='1';
 const optOut=document.getElementById('statChoice'),status=document.getElementById('statStatus');
 function showChoice(){
  if(!optOut)return;
  document.getElementById('statPanel').hidden=false;
  optOut.hidden=signal();
  optOut.textContent=disabled?'Allow statistics':'Turn off statistics';
  status.textContent=signal()?'Your browser has asked us to skip statistics.':
    disabled?'Statistics are off in this browser.':'Statistics are on in this browser.';
 }
 if(optOut)optOut.addEventListener('click',()=>{
  disabled=!disabled;
  const success=save(preference,disabled?'1':null);
  if(disabled)save(used,null);
  showChoice();
  if(!success)status.textContent+=' Your browser won’t save this choice. You can also use Do Not Track or Global Privacy Control.';
  else if(!disabled)location.reload();
 });
 window.addEventListener('storage',event=>{
  if(event.key===preference||event.key===null){disabled=signal()||get(preference)==='1';showChoice()}
 });
 showChoice();
 if(disabled)return;
 window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
 window.va('beforeSend',event=>{
  if(disabled||signal()||event.type!=='pageview')return null;
  const url=new URL(event.url,location.origin);
  if(url.origin!==location.origin)return null;
  return {...event,url:url.origin+url.pathname};
 });
 const script=document.createElement('script');
 script.src='/_vercel/insights/script.js';
 script.defer=true;
 document.head.appendChild(script);

 async function post(action){
  if(disabled||signal())return false;
  try{
   const reply=await fetch('/api/usage/',{method:'POST',body:action,keepalive:true,credentials:'omit',
    cache:'no-store',referrerPolicy:'no-referrer',mode:'same-origin'});
   return reply.status===204;
  }catch{return false}
 }
 const today=()=>new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',dateStyle:'short'}).format(new Date());
 const last=get(used);
 if(last&&last!==today())save(used,null);
 let counted='',pending=false;
 async function firstUse(){
  if(pending||disabled)return;
  const date=today();
  if(counted===date||get(used)===date)return;
  pending=true;
  const submit=async()=>{
   if(get(used)===date||disabled)return;
   if(await post('calculator')&&!disabled){counted=date;save(used,date)}
  };
  try{
   if(navigator.locks)await navigator.locks.request('wpc-first-use',submit);
   else await submit();
  }catch{/* Analytics must never interrupt the calculator. */}
  finally{pending=false}
 }
 function click(event){
  if(!event.isTrusted||event.defaultPrevented||disabled)return;
  if(event.type==='auxclick'&&event.button!==1)return;
  const button=event.target.closest('[data-minutes]');
  if(button&&event.type==='click'){firstUse();return}
  const link=event.target.closest('a[href]');
  if(!link)return;
  const url=new URL(link.href,location.href);
  if(url.origin!==location.origin)return;
  const match=/^\/downloads\/(first-week|weekly-planner|step-check|space-check)\.pdf$/.exec(url.pathname);
  if(match)post((link.hasAttribute('download')?'download:':'open:')+match[1]);
 }
 document.addEventListener('click',click);
 document.addEventListener('auxclick',click);
 document.addEventListener('input',event=>{
  if(!event.isTrusted||disabled||!event.target.matches('#callSpeed,#callLength,#calculator input[data-key],#calculator input[data-num],#timer input,[data-calculation] input'))return;
  if(event.target.value===''||!event.target.validity.valid)return;
  if(event.target.closest('[data-calculation]')&&document.querySelector('[data-calculation] input:invalid'))return;
  if(event.target.closest('#timer')&&document.querySelector('#timer input:invalid'))return;
  firstUse();
 });
 document.addEventListener('change',e=>{
  if(e.isTrusted&&e.target.id==='pickPrice'&&e.target.value)firstUse();
 });
 document.addEventListener('submit',e=>{
  if(e.isTrusted&&e.target.id==='schedule'&&!document.getElementById('applyDay')?.disabled)firstUse();
 },true);
})();
