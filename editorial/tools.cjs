'use strict';
const tools=[
 {id:'week',name:'Weekly walking planner',title:'A week of walks',spot:'tea',
  seo:'Weekly walking planner and walking log | Walking Pad Calculator',
  teaser:'Plan a few walks, log the ones you do and see your week take shape.',
  lead:'What would fit around the week you’ve got? Start with a rough plan and fill in the minutes you actually walk as you go.',
  note:'walking-pad-work-calendar',pdf:'weekly-planner',related:'timer'},
 {id:'timer',name:'Walking break timer',title:'A little walking break',spot:'dog',
  seo:'Walking break timer | Quiet countdown for a walking pad',
  teaser:'Set a quiet countdown for the gap between two meetings.',
  lead:'Five minutes before your next call? Pick a length for your walk and let the clock keep track.',
  note:'ten-minute-walking-pad-routine',pdf:'first-week',related:'week'},
 {id:'podcast',name:'Podcast walk calculator',title:'One episode on foot',spot:'headphones',
  seo:'Podcast walking calculator | Playback speed, walking time and steps',
  teaser:'See how many steps you’ll take before the episode ends, even at 1.5× speed.',
  lead:'Tell us where you are in the episode and how fast you listen. We’ll work out how long the rest will take and where to pause for two shorter walks.',
  note:'walking-pad-podcast-routine',related:'step-length'},
 {id:'step-length',name:'Step length calculator',title:'Find your step length',spot:'shoes',
  seo:'Step length calculator | Measure your steps on the floor or a walking pad',
  teaser:'Measure a few steps to get a more personal estimate from the main calculator.',
  lead:'A step goes from one foot to the other. Count both feet over a distance you can measure, then try your numbers below.',
  note:'measure-step-length-walking-pad',pdf:'step-check',related:'podcast'}
];
const more=[
 ['/#steps','Steps, distance and calories','Start with the minutes you have.'],
 ['/guides/steps-to-minutes/#timer','Steps to minutes','Work back from the steps you’ve got left.'],
 ['/#cost','Cost per walk','See how often you’d need to use a pad.'],
 ['/#equipment','Desk width checker','Check the gap between your desk legs against six walking pads.']
];
const kit='<img class="kit" alt="An open notebook and pencil beside a teal stopwatch and a yellow measuring tape." width="900" height="530" src="/kit.webp">';
const url=id=>'/tools/'+id+'/';
const trail=`<section class="tool-trail" aria-labelledby="toolbox">
<div><h2 id="toolbox"><a href="tools/">Walking tools <span aria-hidden="true">→</span></a></h2>
<div>${tools.map(t=>`<a href="tools/${t.id}/">${t.name}</a>`).join('')}</div></div>
${kit.replace('src="/','loading="lazy" src="')}</section>`;
const pairings={
 'walking-pad-podcast-routine':['podcast','Work out your podcast walk'],
 'walking-pad-watching-tv':['podcast','Turn an episode into a walk'],
 'measure-step-length-walking-pad':['step-length','Calculate your step length'],
 'walking-pad-tracker-step-count':['step-length','Check your step length'],
 'walking-pad-steps-in-30-minutes':['step-length','Find the length of your own step'],
 'walking-pad-work-calendar':['week','Map out your week'],
 'walking-pad-after-the-novelty-wears-off':['week','Try planning a week of walks'],
 'sharing-a-walking-pad':['week','Plan a week to share'],
 'ten-minute-walking-pad-routine':['timer','Set a ten-minute timer'],
 'one-long-walk-or-short-walks':['timer','Time a short walk']
};
function companion(g){
 const item=pairings[g.slug];
 return item?`<p><a class="link" data-tool href="${url(item[0])}">${item[1]}</a></p>`:'';
}
function build({page,find,site,downloads,enc}){
 const index=`<main class="wrap directory tool-index" id="main">
<div class="shelf-intro"><div><h1>Walking tools</h1><p>Plan the week, time a break or find out how far you’ll get before the credits roll.</p></div>${kit}</div>
<ul class="tool-list">${tools.map(t=>`<li><a href="${url(t.id)}"><i class="spot ${t.spot}" aria-hidden="true"></i><div><h2>${t.name} <span aria-hidden="true">→</span></h2><p>${t.teaser}</p></div></a></li>`).join('\n')}</ul>
<section class="sums"><h2>More to work out</h2><ul>${more.map(([href,name,why])=>`<li><a href="${href}"><strong>${name}</strong><span>${why}</span></a></li>`).join('')}</ul></section>
</main>`;
 const schema={'@type':'CollectionPage',name:'Walking tools',url:site+'tools/',mainEntity:{'@type':'ItemList',itemListElement:tools.map((t,i)=>({'@type':'ListItem',position:i+1,name:t.name,url:site+url(t.id).slice(1)}))}};
 page('tools/','Walking pad tools | Weekly planner, timer and calculators','Free tools for walking at home. Plan and log your week, set a quiet timer, measure your step length or work out a podcast walk.',index,schema);
 for(const t of tools){
  const calculator=t.id==='step-length'||t.id==='podcast';
  const mod=calculator?'measure':t.id;
  const fragment=calculator?require('./measure.cjs')[t.id]:require('./'+t.id+'.cjs').body;
  const linked=tools.find(o=>o.id===t.related);
  const links=`<aside class="beside"><h2>Alongside your walk</h2><div>
<a href="/guides/${t.note}/">${enc(find(t.note).title)}</a>
${t.pdf?`<a href="/downloads/${t.pdf}.pdf" download>${enc(downloads[t.pdf][0])} (PDF)</a>`:''}
<a href="${url(linked.id)}">${linked.name}</a></div></aside>`;
  const html=`<main class="wrap tool-page tool-${t.id}" id="main">
<div class="tool-lead"><a class="link" href="/tools/">← All walking tools</a><h1>${t.title}</h1><p>${t.lead}</p></div>
<div class="tool-surface">${fragment.includes('<noscript>')?'':'<noscript>Turn on JavaScript to use this tool. The walking notes and printables below work without it.</noscript>'}
${fragment}</div>
${links}</main>`;
  const app={'@type':'WebApplication',name:t.name,url:site+url(t.id).slice(1),applicationCategory:'LifestyleApplication',operatingSystem:'Any',offers:{'@type':'Offer',price:0,priceCurrency:'GBP'}};
  page(url(t.id).slice(1),t.seo,t.lead,html,app,mod);
 }
}
module.exports={trail,companion,build,routes:['tools/',...tools.map(t=>url(t.id).slice(1))]};
