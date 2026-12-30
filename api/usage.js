'use strict';
// Same-origin, write-only counts. Never store request bodies or log visitor data.
const {get,head,put,BlobNotFoundError,BlobPreconditionFailedError}=require('@vercel/blob');
const {parse,render}=require('../editorial/report.cjs');
const events=['calculator',...['first-week','weekly-planner','step-check','space-check']
 .flatMap(file=>['open:'+file,'download:'+file])];
const origins=['https://www.walkingpadcalculator.com','https://walkingpadcalculator.com'];
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'});
const ukDay=now=>clock.format(now).split('/').reverse().join('-');
const report='walking-report.html';
async function count(index,day) {
 for(let attempt=0;attempt<5;attempt++){
  // Fetch the storage version first. Response ETags from the content CDN can
  // refer to a compressed representation rather than the stored file.
  const meta=await head(report).catch(err=>{
   if(err instanceof BlobNotFoundError)return null;
   throw err;
  });
  const existing=meta?await get(report,{access:'private',useCache:false,headers:{'accept-encoding':'identity'}}):null;
  if(meta&&(!meta.etag||existing?.statusCode!==200))throw Error('Invalid report response');
  const data=existing?parse(await new Response(existing.stream).text()):{};
  const etag=meta?.etag;
  // A retry always reads a fresh version. Accommodate stores returning a
  // quoted entity tag but expecting the bare value on a conditional PUT.
  const version=attempt>=2&&etag?etag.replace(/^"(.*)"$/,'$1'):etag;
  const oldest=new Date(Date.parse(day)-89*86400000).toISOString().slice(0,10);
  for(const d of Object.keys(data))if(d<oldest)delete data[d];
  if(!data[day])data[day]=Array(events.length).fill(0);
  data[day][index]++;
  try{
   await put(report,render(data),{
    access:'private',addRandomSuffix:false,cacheControlMaxAge:60,contentType:'text/html; charset=utf-8',
    ...(existing?{allowOverwrite:true,ifMatch:version}:{allowOverwrite:false})
   });
   return;
  }catch(err){
   // A simultaneous first write can also fail because the file now exists.
   if(attempt===4||existing&&!(err instanceof BlobPreconditionFailedError))throw err;
   await new Promise(resolve=>setTimeout(resolve,35*(attempt+1)+Math.random()*70));
  }
 }
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 const end=code=>{res.statusCode=code;res.end()};
 if(req.method!=='POST'){res.setHeader('Allow','POST');return end(405)}
 const h=req.headers;
 if(process.env.VERCEL_ENV!=='production'||!origins.includes(h.origin)||
    h['sec-fetch-site']&&h['sec-fetch-site']!=='same-origin')return end(403);
 if(h['sec-gpc']==='1'||h.dnt==='1')return end(204);
 if(!/^text\/plain(?:;|$)/i.test(h['content-type']||'')||Number(h['content-length'])>40)return end(400);
 const index=events.indexOf(req.body);
 if(index<0)return end(400);
 try{await count(index,ukDay(new Date()));return end(204)}
 catch(err){console.error('Could not update aggregate report',err?.constructor?.name);return end(503)}
};
