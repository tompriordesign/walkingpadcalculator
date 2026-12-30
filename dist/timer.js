(() => {
  'use strict';
  const get = name => document.getElementById('wb'+name);
  const form = get('Form'), minutes = get('Min'), choices = get('Choice');
  const presets = choices.querySelectorAll('[data-min]');
  const originalTitle = document.title;
  let state = 'ready', duration = 600000, left = duration, end, timeout;

  function paint() {
    const seconds = Math.ceil(left/1000), m = Math.floor(seconds/60), s = seconds%60;
    const display = String(m).padStart(2,'0')+':'+String(s).padStart(2,'0');
    const spoken = [m && m+' minute'+(m===1 ? '' : 's'), (s || !m) && s+' second'+(s===1 ? '' : 's')].filter(Boolean).join(' ');
    const elapsed = 1-left/duration;
    get('Value').textContent = display;
    get('Spoken').textContent = spoken;
    get('Pin').setAttribute('transform','rotate('+elapsed*360+' 190 190)');
    get('Arc').setAttribute('stroke-dashoffset',-100*elapsed);
    document.title = state==='ready' ? originalTitle : state==='done' ? 'Time’s up · Walking break' :
      display+(state==='paused' ? ' paused' : '')+' · Walking break';
    return spoken;
  }

  function change(next, message) {
    state = next;
    choices.disabled = state==='running' || state==='paused';
    get('State').textContent = {ready:'Ready', running:'Time left', paused:'Paused', done:'Time’s up'}[state];
    get('Go').textContent = {ready:'Start', running:'Pause', paused:'Resume', done:'Start again'}[state];
    const spoken = paint();
    get('Notice').textContent = message ? message+(next==='done' ? '' : ' '+spoken+' left.') : '';
  }

  function tick() {
    if (state!=='running') return;
    clearTimeout(timeout);
    left = Math.max(0,end-Date.now());
    if (!left) return change('done','Time’s up. Your walking break has finished.');
    paint();
    timeout = setTimeout(tick,left%1000 || 1000);
  }

  function select(message) {
    const n = minutes.valueAsNumber;
    for (const preset of presets) preset.setAttribute('aria-pressed',n===Number(preset.dataset.min));
    if (!minutes.validity.valid) return;
    duration = left = n*60000;
    change('ready',message);
  }

  for (const preset of presets) preset.addEventListener('click',() => {
    minutes.value = preset.dataset.min;
    select('Timer set.');
  });
  minutes.addEventListener('input',() => select());
  get('Reset').addEventListener('click',() => {
    clearTimeout(timeout);
    minutes.value = String(duration/60000);
    select('Timer reset.');
  });
  form.addEventListener('submit',event => {
    event.preventDefault();
    if (state==='running') {
      clearTimeout(timeout);
      left = Math.max(0,end-Date.now());
      if (left) change('paused','Paused.');
      else tick();
      return;
    }
    const resume = state==='paused';
    if (!resume) duration = left = minutes.valueAsNumber*60000;
    end = Date.now()+left;
    change('running',resume ? 'Resumed.' : 'Timer started.');
    tick();
  });
  document.addEventListener('visibilitychange',tick);
  window.addEventListener('pageshow',tick);
})();
