'use strict';

const marks = Array.from({length:60}, (_,i) => {
  const angle = i*Math.PI/30;
  const point = r => [190+r*Math.sin(angle),190-r*Math.cos(angle)].map(n => +n.toFixed(1)).join(' ');
  return 'M'+point(180)+'L'+point(i%5 ? 174 : 167);
}).join('');

const body = `<div class="walk-break">
  <div class="wb-face">
    <svg viewBox="0 0 380 380" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx="190" cy="190" r="188" stroke-width="2"/>
      <path d="${marks}" stroke-width="1.7" stroke-linecap="round"/>
      <g stroke-width="9" transform="rotate(-90 190 190)">
        <circle cx="190" cy="190" r="154" stroke="var(--pink)"/>
        <circle id="wbArc" cx="190" cy="190" r="154" pathLength="100" stroke-dasharray="100" stroke="var(--accent)"/>
      </g>
      <circle id="wbPin" cx="190" cy="36" r="8" fill="var(--pink)" stroke-width="2.5"/>
    </svg>
    <img src="/mark.svg" alt="" width="92" height="68">
    <span role="timer" aria-label="Time remaining"><span id="wbValue" aria-hidden="true">10:00</span><span id="wbSpoken" class="sr">10 minutes</span></span>
    <span id="wbState">Ready</span>
  </div>
  <form class="wb-controls" id="wbForm" autocomplete="off">
    <fieldset id="wbChoice">
      <legend>How long have you got?</legend>
      <div class="wb-options">${[5,10,15,20].map(n => `<button type="button" data-min="${n}" aria-pressed="${n===10}">${n} min</button>`).join('')}</div>
      <label>Set your own time <span><input id="wbMin" type="number" inputmode="numeric" min="1" max="180" step="1" required value="10"> min</span></label>
    </fieldset>
    <div class="wb-buttons">
      <button id="wbGo" type="submit">Start</button>
      <button type="button" id="wbReset">Reset</button>
    </div>
    <p>The timer finishes quietly. It doesn’t start or stop your walking pad.</p>
    <span id="wbNotice" class="sr" role="status" aria-atomic="true"></span>
    <noscript>Turn on JavaScript to use the timer.</noscript>
  </form>
</div>`;

module.exports = {body};
