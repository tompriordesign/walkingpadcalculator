'use strict';
function quantity(id,label,value,unit,min,max,step=1){
 const mode=step===1?'numeric':'decimal';
 return `<label class="measure-quantity" for="${id}"><span id="${id}-caption">${label}</span>
 <span><input id="${id}" type="number" inputmode="${mode}" required min="${min}" max="${max}" step="${step}" value="${value}"><span id="${id}-unit">${unit}</span></span></label>`;
}
function options(group,label,choices){
 return `<fieldset class="measure-options"><legend>${label}</legend><div>${choices.map(([key,name],i)=>`<label><input type="radio" name="${group}" value="${key}"${i===0?' checked':''}><span>${name}</span></label>`).join('')}</div></fieldset>`;
}
const podcast=`<div class="measure-work" id="episode" data-calculation>
<div class="measure-choices">
<div class="measure-pair">
${quantity('duration','Episode length',45,'min',1,600)}
${quantity('heard','Already played',0,'min',0,45)}
</div>
${options('playback','Playback speed',[['1','1×'],['1.25','1.25×'],['1.5','1.5×'],['1.75','1.75×'],['2','2×']])}
<div class="measure-pair">
${quantity('walking-rate','Walking speed',2.4,'km/h',0.1,10,0.1)}
${quantity('footfall','Step length',60,'cm',10,150)}
</div>
<button type="button" class="link measure-reset">Reset example</button>
</div>
<div class="measure-paper"><i class="spot headphones" aria-hidden="true"></i>
<div aria-live="polite" aria-atomic="true"><p class="measure-error" hidden></p>
<div class="measure-output">
<p>Time left to walk</p><strong id="listening"></strong><p id="distance-walked"></p>
<div class="measure-rule" id="breakdown"><b>Fancy two shorter walks?</b><p id="split"></p></div>
</div></div></div></div>
<details class="measure-help"><summary>How the listening time works</summary>
<p>Use the minutes on the episode’s progress bar. We subtract the part you’ve played, then divide the remaining minutes by playback speed. A 45-minute episode at 1.5× leaves 30 minutes of walking if you start at the beginning.</p><p>Distance assumes you keep the same walking speed. Steps use that distance divided by your step length. Pauses and skipped introductions will change the estimate.</p></details>`;

const length=`<div class="measure-work" id="footsteps" data-calculation>
<div class="measure-choices">
${options('surface','Where are you measuring?',[['floor','On the floor'],['pad','On a walking pad']])}
<p id="method-hint"></p>
<div class="measure-pair">
${quantity('travel','Distance',6.2,'m',0.01,100000,0.01)}
${quantity('steps-counted','Steps counted',10,'steps',1,100000)}
</div>
<button type="button" class="link measure-reset">Reset example</button>
</div>
<div class="measure-paper"><i class="spot shoes" aria-hidden="true"></i>
<div aria-live="polite" aria-atomic="true"><p class="measure-error" hidden></p>
<div class="measure-output"><p>Your average step</p><strong id="step-result"></strong><p id="per-km"></p>
<div class="measure-rule"><p id="carry-hint"></p><a class="link" id="carry-step" href="/#steps">Use this in the calculator</a></div>
</div></div></div></div>
<details class="measure-help"><summary>What counts as a step?</summary><p>If you start on your left heel, count your right foot landing as one and your left foot landing again as two. That pair makes a stride.</p><p>Divide the distance in centimetres by the number of steps. For example, 6.2 metres is 620 cm. Over ten steps that’s 62 cm each. A longer measured walk reduces the effect of a rounded distance reading.</p></details>`;
module.exports={podcast,'step-length':length};
