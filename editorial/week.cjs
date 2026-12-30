'use strict'
const names = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
function dayRow(day,i) {
  const input = (key,label) => `<input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" data-${key}="${i}" aria-label="${day} ${label} minutes" placeholder="–">`
  return `<tr>
    <th scope="row"><label><input type="checkbox" data-pick="${i}" aria-label="Plan a walk on ${day}" autocomplete="off">
      <span>${day}<time></time></span></label></th>
    <td>${input('plan','planned')}</td>
    <td>${input('log','logged')}</td>
  </tr>`
}
const body = `<noscript>Turn on JavaScript to plan your walks here, or use the printable weekly planner.</noscript>
<div class="weekly" id="weekPlanner" hidden>
  <div class="wk-roll" hidden>
    <p role="status"></p>
    <details hidden><summary>See last week’s summary</summary>
      <textarea readonly rows="5" aria-label="Last week’s summary"></textarea>
    </details>
  </div>
  <div class="wk-page">
    <div class="wk-overview">
      <h2 data-range></h2>
      <p class="wk-caption">Monday to Sunday, UK time</p>
      <div class="wk-count" aria-live="polite" aria-atomic="true">
        <dl>
          <div><dt>Minutes planned</dt><dd data-total-plan>0</dd></div>
          <div><dt>Minutes logged</dt><dd data-total-log>0</dd></div>
        </dl>
        <div class="wk-track" aria-hidden="true"><span></span></div>
        <p data-progress></p>
      </div>
      <h3>Pick your walks</h3>
      <p data-example>Here’s an example with three short walks. Change any day or <button type="button" data-blank>start blank</button>.</p>
      <p>Choose a length for all ticked days. You can change the minutes beside any day and log each walk as you go.</p>
      <fieldset>
        <legend>Minutes per ticked day</legend>
        ${[5,10,15,20,30].map(n=>`<button type="button" aria-pressed="false" data-length="${n}">${n}</button>`).join('')}
      </fieldset>
      <button type="button" data-undo hidden>Undo plan change</button>
    </div>
    <div class="wk-list">
      <table>
        <caption class="sr">Walks this week, in minutes</caption>
        <thead><tr><th scope="col">Day</th><th scope="col">Plan <span>(min)</span></th><th scope="col">Log <span>(min)</span></th></tr></thead>
        <tbody>${names.map(dayRow).join('')}</tbody>
      </table>
      <p class="wk-error" role="alert" hidden></p>
    </div>
  </div>
  <div class="wk-actions">
    <div>
      <button type="button" data-copy class="btn primary">Copy weekly summary</button>
      <p role="status" data-copy-status></p>
    </div>
    <div>
      <button type="button" class="btn light" data-save>Save in this browser</button>
      <button type="button" data-clear>Clear week</button>
      <p role="status" data-storage></p>
    </div>
  </div>
  <div class="wk-confirm" hidden>
    <p id="wkQuestion"></p>
    <button type="button" data-keep class="btn light">Keep my week</button>
    <button type="button" data-remove class="btn dark" aria-describedby="wkQuestion">Clear week</button>
  </div>
  <textarea data-summary aria-label="Weekly summary to copy" readonly rows="6" hidden></textarea>
</div>`
module.exports = {body}
