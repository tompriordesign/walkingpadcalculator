'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {parse,render}=require('./report.cjs');
const {BlobNotFoundError,BlobPreconditionFailedError}=require('@vercel/blob');
const origin='https://www.walkingpadcalculator.com';
const script=fs.readFileSync('dist/stats.js','utf8');
const storage=new Map(),sent=[];
const next=()=>new Promise(resolve=>setImmediate(resolve));
function tab(){
 const callbacks={},button={addEventListener(_,f){this.click=f}};
 const document={getElementById:id=>id==='statChoice'?button:{},addEventListener:(k,f)=>callbacks[k]=f,
  createElement:()=>({}),head:{appendChild(){}},querySelector:()=>null};
 const window={addEventListener(){}};
 vm.runInNewContext(script,{document,window,URL,location:new URL(origin),navigator:{},
  localStorage:{setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k),removeItem:k=>storage.delete(k)},
  fetch:async(url,opts)=>{assert.equal(url,'/api/usage/');assert.equal(opts.credentials,'omit');assert.equal(opts.referrerPolicy,'no-referrer');sent.push(opts.body);return {status:204}}
 });
 return {callbacks,button,window};
}
const click=(file,download)=>({type:'click',isTrusted:true,target:{closest:s=>s==='a[href]'?{href:origin+'/downloads/'+file+'.pdf',hasAttribute:()=>download}:null}});
const input={isTrusted:true,target:{matches:()=>true,validity:{valid:true},value:'999',closest:()=>null}};
async function testClient(){
 const tabA=tab(),a=tabA.callbacks;
 assert.deepEqual(sent,[]);
 a.click({...click('space-check',true),isTrusted:false});
 a.click(click('other',true));
 a.input({...input,target:{...input.target,matches:()=>false}});
 assert.deepEqual(sent,[]);
 a.input(input);a.input(input);await next();
 a.click({type:'click',isTrusted:true,target:{closest:()=>true}});
 tab().callbacks.input(input);
 assert.deepEqual(sent,['calculator']);
 for(const name of ['first-week','weekly-planner','step-check','space-check']){
  a.click(click(name,false));a.click(click(name,true));
  assert.deepEqual(sent.slice(-2),['open:'+name,'download:'+name]);
 }
 tabA.button.click();
 assert(!tab().window.va);
 a.click(click('first-week',true));await next();
 assert.equal(sent.length,9);
 assert.equal(tabA.window.vaq[0][1]({type:'pageview',url:origin}),null);
 assert.deepEqual([...storage.keys()],['wpc-statistics-off']);
}
async function testAPI(){
 let html='',version=0,conflict=false;
 const code=fs.readFileSync('api/usage.js','utf8');
 const fake={
  BlobNotFoundError,BlobPreconditionFailedError,
  head:async()=>{if(!html)throw new BlobNotFoundError();return {etag:String(version)}},
  get:async(file,opts)=>{
   assert.equal(file,'walking-report.html');assert.equal(opts.access,'private');assert.equal(opts.useCache,false);
   return html?{blob:{etag:'W/"different"'},stream:new Response(html).body,statusCode:200}:null;
  },
  put:async(file,body,opts)=>{
   assert.equal(opts.access,'private');assert.equal(opts.addRandomSuffix,false);
   if(conflict){conflict=false;version++;throw new BlobPreconditionFailedError()}
   if(html)assert.equal(opts.ifMatch,String(version));else assert.equal(opts.allowOverwrite,false);
   html=body;version++;
  }
 };
 const target={exports:{}};
 const env={VERCEL_ENV:'production'};
 // Use the same realm for ordinary JS objects as the report parser.
 Function('module','require','process',code)(target,id=>id==='@vercel/blob'?fake:require('./report.cjs'),{env});
 const send=async(body,extra={},method='POST')=>{
  const res={setHeader(){},end(){}};
  await target.exports({body,method,headers:{origin,'content-type':'text/plain;charset=UTF-8',...extra}},res);
  return res.statusCode;
 };
 assert.equal(await send('calculator',{},'GET'),405);
 assert.equal(await send('calculator',{origin:'https://example.org'}),403);
 assert.equal(await send('calculator',{dnt:'1'}),204);
 assert.equal(await send('calculator:999'),400);
 assert.equal(await send('open:unspecified'),400);
 assert.equal(await send('calculator',{'content-type':'application/json'}),400);
 assert.equal(version,0);
 assert.equal(await send('calculator'),204);
 conflict=true;
 for(const type of sent.slice(1))assert.equal(await send(type),204);
 const rows=parse(html);
 assert.equal(Object.keys(rows).length,1);
 assert.deepEqual(Object.values(rows)[0],Array(9).fill(1));
 assert(!html.includes('<script'));assert(!html.includes('999@'));
 assert.throws(()=>parse('<!doctype html>'));
 assert.throws(()=>render({'invalid':Array(9).fill(0)}));
 assert.deepEqual(parse(render(rows)),rows);
 assert.equal(await send('open:first-week'),204);
 assert.equal(Object.values(parse(html))[0][1],2);
 console.log('Client deduplication, opt-out, nine action types, endpoint restrictions, concurrent writes and private report passed.');
}
testClient().then(testAPI).catch(e=>{console.error(e);process.exitCode=1});
