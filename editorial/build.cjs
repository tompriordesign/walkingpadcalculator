// From the repository root run node editorial/build.cjs. No build dependencies.
const fs=require('node:fs'), vm=require('node:vm'),path=require('node:path');
const read=n=>fs.readFileSync(path.join('dist',n),'utf8');
const write=(name,s)=>{const p=path.join('dist',name);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,s)};
const toolbox=require('./tools.cjs');
const site='https://www.walkingpadcalculator.com/';
const guideData=JSON.parse(fs.readFileSync('editorial/guides.json','utf8'));
const {pads,padDiagram}=vm.runInNewContext(read('models.js')+'\n'+read('diagram.js')+'\n;({pads,padDiagram})');
const model=id=>pads.find(p=>p.id===id);
const label=p=>p.brand+' '+p.name;
const enc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
const link=g=>'guides/'+g.slug+'/';
const date='30 December 2026';
const icon=g=>g.spot?'<i aria-hidden="true" class="spot '+g.spot+'"></i>':'';
function prices(){
 return '<div class="table-scroll"><table><caption>First-year purchase cost per walk, over 48 weeks</caption><thead><tr><th scope="col">Pad</th><th scope="col">UK price</th><th scope="col">Once a week</th><th scope="col">Twice a week</th><th scope="col">Four times a week</th></tr></thead><tbody>'+pads.map(p=>'<tr><th scope="row">'+label(p)+'</th><td>£'+p.price+'</td>'+[48,96,192].map(count=>'<td>£'+(Math.round(p.price*100/count)/100).toFixed(2)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
for(const p of pads)if(guideData.some(g=>g.sourceIds.length===2&&g.sourceIds.includes(p.id))){
 const plan=padDiagram(p).replace('width="100%"','width="354" height="190"');
 write('plans/'+p.id+'.svg',plan);
}

const topics={
 everyday:['Everyday walks','tea','Walk to the next ad break, catch up with a friend or find time between the kettle and the first meeting.'],
 steps:['Steps & distance','shoes','Work backwards from a step count or see where a difference in pace takes you.'],
 desk:['At your desk','headphones','Find out which parts of your working day are easier on your feet.'],
 space:['Choosing a pad','dog','A tape measure, the space under the sofa and a few questions to ask before you buy.']
};
const downloads={
 'first-week':['Your first week with a walking pad','Try a few different walks and find one you’d happily do again. A gentle place to start if the box has only just arrived.','ten-minute-walking-pad-routine'],
 'weekly-planner':['A week of walks','Put the walks you fancy alongside the things already in your diary. Keep a spare copy for the weeks when everything moves.','walking-pad-work-calendar'],
 'step-check':['How long is your step?','Measure one step, do the sums on paper and keep your own figure handy for the calculator.','measure-step-length-walking-pad'],
 'space-check':['Will it fit?','Take the tape measure round the room once. Keep the desk gap, the space for walking and the storage measurements together.','office-chair-and-walking-pad']
};
const downloadFor={everyday:'first-week',desk:'weekly-planner',steps:'step-check',space:'space-check'};
const publisher={'@type':'Organization',name:'Walking Pad Calculator',url:site};
const logo='<a class="brand" href="/"><img src="/mark.svg" alt="" width="92" height="68"><span>Walking Pad<br>Calculator</span></a>';
const match='<img class="match" alt="An evening walk in front of the football on TV." src="/match.webp" width="1050" height="700">';
const head=`<header><div class="wrap bar">${logo}
<nav id="nav" aria-label="Main"><a href="/#calculator">Calculator</a><a href="/tools/">Tools</a><a href="/guides/">Walking notes</a><a href="/downloads/">Free downloads</a><a href="/#equipment">Pad sizes</a></nav>
<button class="menu" id="menuButton" aria-label="Menu" aria-controls="nav" aria-expanded="false"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h20M2 12h20M2 19h20"/></svg></button></div></header>`;
const foot=`<footer><div class="wrap"><div class="footlinks">${logo}<a href="/guides/">Walking notes</a><a href="/downloads/">Free downloads</a><a href="/#calculator">Calculator</a><a href="/privacy/">Privacy</a><a href="#top">Back to top</a></div><p class="stats-control" hidden id="statPanel">We count visits and use of tools and guides to improve the site. <span id="statStatus" role="status"></span> <button class="link" id="statChoice" type="button" hidden>Turn off statistics</button></p></div></footer>`;
function page(route,title,desc,body,schema,mod=''){
 const url=site+route;
 const kind=schema?.['@type']==='Article'?'article':'website';
 const data=schema?'<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',publisher,...schema})+'</script>':'';
 const current=mod?'tools/':route;
 const header=head.replace('href="/'+current+'"','href="/'+current+'" aria-current="'+(mod?'location':'page')+'"');
 write(route+'index.html',`<!doctype html>
<html lang="en-GB"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${enc(title)}</title>
<meta name="description" content="${enc(desc)}"><link rel="canonical" href="${url}">
<meta property="og:url" content="${url}"><meta property="og:type" content="${kind}">
<meta property="og:title" content="${enc(title)}"><meta property="og:description" content="${enc(desc)}">
<meta name="theme-color" content="#fff8ed"><meta name="referrer" content="origin">
<link rel="icon" type="image/svg+xml" href="/mark.svg"><link rel="stylesheet" href="/site.css">
${route.startsWith('tools/')?'<link rel="stylesheet" href="/tools.css">':''}
${mod?'<link rel="stylesheet" href="/'+mod+'.css"><script defer src="/'+mod+'.js"></script>':''}
${data}
<script src="/reading.js" defer></script><script src="/stats.js" defer></script></head>
<body id="top"><a href="#main" class="skip">Skip to content</a>${header}
${body}
${foot}</body></html>\n`);
}
const find=slug=>guideData.find(g=>g.slug===slug);
const topicGroup=t=>guideData.filter(g=>g.topic===t);
const summary=g=>`<strong>${enc(g.title)}</strong><em>${enc(g.why)}</em>`;
const indexLinks=guideData.filter(g=>g.spot&&!g.inline).map(g=>`<li><a href="${link(g)}">${icon(g)}${summary(g)}</a></li>`).join('\n');
const home=read('index.html')
 .replace(/<!-- tools -->[\s\S]*?<!-- end tools -->/,()=>'<!-- tools -->\n'+toolbox.trail+'\n<!-- end tools -->')
 .replace(/<!-- start guides -->[\s\S]*?<!-- end guides -->/,()=>`<!-- start guides -->
<section id="reading" aria-labelledby="reading-title">
<h2 id="reading-title">Walking notes</h2><ul class="journal">${indexLinks}</ul>
<div class="all-notes"><a href="guides/">Browse all ${guideData.length} walking notes</a><a href="downloads/">Free guides &amp; planners</a></div>
</section>
<!-- end guides -->`);
write('index.html',home);
toolbox.build({page,find,site,downloads,enc});
const indexItem=g=>`<li data-keywords="${enc(g.seo+' '+g.description+' '+(g.search||''))}"><a href="/${link(g)}">${summary(g)}</a></li>`;
const sections=Object.entries(topics).map(([key,[name,spot,description]])=>`
<section class="shelf" id="${key}" aria-labelledby="${key}-title">
<div><i class="spot ${spot}" aria-hidden="true"></i><h2 id="${key}-title">${enc(name)}</h2><p>${enc(description)}</p></div>
<ul>${topicGroup(key).map(indexItem).join('\n')}</ul></section>`).join('');
page('guides/','Walking pad guides | Steps, working from home and choosing a pad','Search walking notes about step counts, getting started, walking while working, buying second-hand and making space at home.',
`<main class="wrap directory" id="main">
<div class="shelf-intro"><div><h1>Walking notes</h1>
<p>What to try on your first walk, which calls to sit down for and where on earth to put the chair.</p></div>
<div class="lookup" hidden><label for="query">Search all ${guideData.length} notes</label><div><input type="search" id="query" autocomplete="off" placeholder="Try “5,000 steps” or “sofa”"><button type="button" class="link" id="clear" hidden>Clear</button></div></div></div>
<div class="topics"><a href="/tools/">Walking tools</a>${Object.entries(topics).map(([id,[name]])=>`<a href="#${id}">${enc(name)}</a>`).join('')}<a href="/downloads/">Free downloads</a></div>
<p id="matches" aria-live="polite"></p>${sections}
<p class="more-links"><a href="/downloads/">Take a look at the printable guides</a></p>
</main>`,{'@type':'CollectionPage',name:'Walking notes',url:site+'guides/',mainEntity:{'@type':'ItemList',itemListElement:guideData.map((g,i)=>({'@type':'ListItem',position:i+1,url:site+link(g),name:g.title}))}});
const pdfLink=id=>`/downloads/${id}.pdf`;
const papers=Object.entries(downloads).map(([id,[title,why,slug]])=>`<section class="paper" id="${id}">
<a class="thumbnail" href="${pdfLink(id)}" aria-label="Open ${enc(title)} as a PDF"><img width="450" height="637" loading="lazy" alt="" src="/downloads/${id}.jpg"></a>
<div><h2>${enc(title)}</h2><p>${enc(why)}</p>
<a class="get" href="${pdfLink(id)}" download>Download PDF</a>
<small>1 page · A4 · ${Math.ceil(fs.statSync('dist'+pdfLink(id)).size/1024)} KB</small>
<p class="supporting">Read <a href="/guides/${slug}/">${enc(find(slug).title)}</a></p></div></section>`).join('\n');
page('downloads/','Free walking pad guides and printable planners | A4 PDFs','Four free walking pad downloads. Get a first week guide, a weekly planner, a step length worksheet and a home measuring checklist.',
`<main class="wrap directory" id="main">
<div class="shelf-intro sheets"><div><h1>Free downloads</h1><p>Four little guides to keep by your desk or stick on the fridge. Fill them in on screen or print a copy. No email needed.</p></div><i class="spot dog" aria-hidden="true"></i></div>
<div class="papers">${papers}</div>
<p class="more-links"><a href="/tools/week/">Try the weekly planner online</a><a href="/tools/step-length/">Measure your step online</a></p>
</main>`,{'@type':'CollectionPage',name:'Walking pad printables',url:site+'downloads/',hasPart:Object.entries(downloads).map(([id,[name]])=>({'@type':'DigitalDocument',name,url:site+pdfLink(id).slice(1),encodingFormat:'application/pdf'}))});


const timer=`<section class="timer" id="timer" aria-labelledby="t-heading" hidden>
<h2 id="t-heading">Steps to minutes</h2>
<div class="time-fields">
<label>Daily goal<input type="number" min="1" max="100000" required value="8000" step="1" inputmode="numeric" id="target"></label>
<label>Steps so far<input type="number" min="0" max="100000" required value="6200" step="1" inputmode="numeric" id="done"></label>
<label>Speed (km/h)<input type="number" min="0.1" max="10" step="0.1" required value="2.4" inputmode="decimal" id="pace"></label>
<label>Step length (cm)<input type="number" min="10" max="150" required value="60" step="1" inputmode="numeric" id="length"></label>
</div><output id="estimate" aria-live="polite" aria-atomic="true"></output>
</section>`;
function picture(g){
 if(g.slug==='walking-pad-watching-tv')return match;
 if(g.slug==='walking-pad-under-sofa')return '<figure class="art"><img src="/clearance.svg" width="540" height="410" alt="Side views of the C2 at 12.5 cm open and 13.6 cm folded under a 13 cm gap"></figure>';
 if(g.sourceIds.length===2)return '<div class="art duo">'+g.sourceIds.map(id=>`<figure><img width="354" height="190" src="/plans/${id}.svg" alt="${label(model(id))} footprint of ${model(id).open.slice(0,2).join(' × ')} cm"><figcaption>${label(model(id))}</figcaption></figure>`).join('')+'</div>';
 return icon(g);
}
function sources(g){
 if(!g.sourceIds.length)return '';
 return `<div class="sources"><p>Based on manufacturers’ specifications and UK listings checked on ${date}. These pads haven’t been tested in person for this guide. The drawings use listed dimensions with illustrative casing details. Check the manual for operating clearances.</p><p>${g.sourceIds.map(id=>`<a href="${model(id).url}" rel="noopener noreferrer" target="_blank">${label(model(id))}</a>`).join(' · ')}</p></div>`;
}
for(const g of guideData){
 const group=topicGroup(g.topic),pos=group.indexOf(g);
 const related=[group[(pos+1)%group.length],group[(pos+group.length-1)%group.length]];
 if(g.slug==='how-long-to-walk-5000-steps')related[0]=find('steps-to-minutes');
 const sheet=downloadFor[g.topic];
 const content=g.body.replace('{{priceTable}}',prices()).replace('{{timer}}',timer).replaceAll('class="table-scroll"','class="table-scroll" role="region" aria-label="Scrollable table" tabindex="0"');
 const body=`<main class="story" id="main">
<a href="/guides/#${g.topic}" class="link crumb">← ${enc(topics[g.topic][0])}</a>
<article><h1>${enc(g.title)}</h1><p class="byline">Walking Pad Calculator · ${date}</p>
<div class="longread"><p class="intro">${enc(g.intro)}</p>
${picture(g)}${content}
${toolbox.companion(g)}<p><a class="link" data-tool href="/${g.anchor}">${enc(g.cta)}</a></p>${sources(g)}
<aside class="companion"><a href="/downloads/#${sheet}"><img src="/downloads/${sheet}.jpg" alt="" loading="lazy" width="108" height="153"><span>Free printable<strong>${enc(downloads[sheet][0])}</strong></span></a><a class="link" href="${pdfLink(sheet)}" download>Download PDF</a></aside>
<div class="also"><strong>More to read</strong>${related.map(x=>`<a href="/${link(x)}">${enc(x.title)}</a>`).join('')}<a href="/guides/">All walking notes</a></div>
</div></article></main>`;
 page(link(g),g.seo,g.description,body,{'@type':'Article',headline:g.title,description:g.description,mainEntityOfPage:site+link(g),author:publisher,datePublished:'2026-12-30'});
}
page('privacy/','Privacy | Walking Pad Calculator','How the calculator, walking notes and free downloads handle your information.',
`<main class="story" id="main"><h1>Privacy</h1><div class="longread">
<p class="intro">Your measurements and walking plans stay in your browser.</p>
<h2>Using the tools</h2><p>Calculations, the timer, the search box and the pad finder run in your browser. We don’t send the figures you type to a server or put them in a link. Reloading resets the calculator. If you copy a weekly summary or invitation, it goes onto your clipboard for you to share.</p>
<h2>Your week and your step length</h2><p>The <a class="link" href="/tools/week/">weekly planner</a> only saves your week if you ask it to. It uses local storage on this browser to keep the week’s start date and your planned and logged minutes. Anyone using this browser profile can see that saved week. You can remove it in the planner. When you next use the planner in a new UK week, it clears the previous week’s saved figures.</p>
<p>If you choose to use your measured step length in the main calculator, the site passes the number to it in this tab’s session storage. The calculator removes the stored number when it opens. We don’t send it to a server.</p>
<h2>Saving a guide</h2><p>Download any sheet without giving us a name or an email address. The copy you fill in is yours. We don’t receive what you write on it.</p>
<h2>Visits to the site</h2><p>We host this site on Vercel. Like any web host, it handles requests for pages and files, including your IP address. The fonts and illustrations are served here too.</p>
<p id="stats-notice">We count visits to see which pages readers find useful. Vercel Web Analytics can report the referring website, browser, device type and approximate location. We remove query strings and fragments from the page address. We don’t use analytics or advertising cookies.</p>
<h2 id="statistics">Calculator and guide statistics</h2>
<p>We count how many browsers use a calculator each day, including the podcast and step length calculators. We also count how often readers choose to preview or download each PDF. This helps us decide which tools and guides to improve. A download click can’t tell us whether you saved or printed a file.</p>
<p>When you use a calculator, we save just the UK date in your browser’s local storage. This stops another calculation in the same browser counting twice that day. The date is cleared on your next visit on a later day or if you turn statistics off. No personal identifier is assigned.</p>
<p>Our counter receives the type of action and, for a PDF, the guide name. It saves daily totals in a private file in Vercel’s London storage, with up to 90 days of figures. Older totals are removed when the report next updates. We don’t keep a list of individual actions or link them to you.</p>
<h2>Your choice</h2><p>Use the statistics control at the bottom of any page. Turning statistics off applies to both visit counts and tool use. We remember that choice in this browser until you change it or clear site data. We also respect Global Privacy Control and Do Not Track. Choosing to opt out won’t affect the tools or downloads.</p>
<p>You can read <a class="link" href="https://vercel.com/legal/privacy-policy" rel="noreferrer">Vercel’s privacy policy</a> for more information. If you follow a link to a manufacturer, their own privacy policy applies.</p>
</div></main>`);
const urls=[site,site+'guides/',site+'downloads/',...toolbox.routes.map(route=>site+route),...guideData.map(g=>site+link(g))];
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.map(url=>'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>\n');
console.log('Built',guideData.length,'articles, guide index, downloads and privacy pages.');
