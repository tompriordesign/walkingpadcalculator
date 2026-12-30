// Production only. No event listeners for clicks, searches or calculator inputs.
(() => {
 const enabled=true;
 if(!enabled)return;
 if(!['www.walkingpadcalculator.com','walkingpadcalculator.com'].includes(location.hostname)||
    navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true)return;
 window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};
 window.va('beforeSend',event=>{
  if(event.type!=='pageview')return null;
  const url=new URL(event.url,location.origin);
  if(url.origin!==location.origin)return null;
  return {...event,url:url.origin+url.pathname};
 });
 const script=document.createElement('script');
 script.src='/_vercel/insights/script.js';
 script.defer=true;
 document.head.appendChild(script);
})();
