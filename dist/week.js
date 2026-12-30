(() => {
  'use strict'
  const key = 'wpc-week-v1'
  const blank = () => Array(7).fill(null)
  const example = () => [10,null,10,null,10,null,null]
  const isExample = plan => plan.join() === example().join()
  const uk = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',year:'numeric',month:'2-digit',day:'2-digit'})
  const day = new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',day:'numeric',month:'short'})
  const weekday = new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',weekday:'long'})
  const fmt = new Intl.NumberFormat('en-GB')
  const sum = list => list.reduce((n,v)=>n+(v||0),0)
  const minutes = n => `${fmt.format(n)} ${n===1?'minute':'minutes'}`
  const valid = n => n===null || (Number.isInteger(n) && n>=0 && n<=1440)
  const usable = list => Array.isArray(list) && list.length===7 && list.every(valid)

  // UK calendar dates expressed at UTC midnight avoid daylight-saving offsets.
  function calendar(now) {
    const [d,m,y] = uk.format(now).split('/').map(Number)
    const today = Date.UTC(y,m-1,d)
    const offset = (new Date(today).getUTCDay()+6)%7
    const days = Array.from({length:7},(_,i)=>new Date(today+(i-offset)*86400000))
    const week = days[0].toISOString().slice(0,10)
    const start = days[0].getUTCFullYear()===days[6].getUTCFullYear() ? '' : ' '+days[0].getUTCFullYear()
    const title = `${day.format(days[0])}${start} – ${day.format(days[6])} ${days[6].getUTCFullYear()}`
    return {days,offset,week,title}
  }

  function decode(raw,week) {
    try {
      const saved = JSON.parse(raw)
      if (saved?.week===week && usable(saved.plan) && usable(saved.log)) return {plan:saved.plan,log:saved.log}
    } catch {}
    return null
  }

  function summary(dates,plan,log) {
    const walked = log.filter(n=>n>0).length
    const result = [`A week of walks · ${dates.title}`]
    if (walked) result.push(`I walked for ${minutes(sum(log))} across ${walked} ${walked===1?'day':'days'}.`)
    else result.push(log.every(n=>n===null) ? 'No walks logged yet.' : '0 minutes logged.')
    if (sum(plan)) result.push(`${isExample(plan)?'Example plan':'Planned'} · ${minutes(sum(plan))}`)
    result.push('')
    dates.days.forEach((date,i)=>{
      const notes = []
      if (plan[i]) notes.push(`${plan[i]} min planned`)
      if (log[i]!==null) notes.push(`${log[i]} min logged`)
      if (notes.length) result.push(`${weekday.format(date)} · ${notes.join(', ')}`)
    })
    return result.join('\n').trim()
  }

  function progress(plan,log) {
    const total = sum(plan), actual = sum(log), n = log.filter(v=>v>0).length
    const days = `${n} ${n===1?'day':'days'} of walking`
    if (!total) return n ? `${days} this week.` : 'Log a walk whenever you like.'
    if (actual===0) return 'Add your first walk in the log column.'
    if (actual===total) return `${days}. Right on plan.`
    return `${days} · ${minutes(Math.abs(total-actual))} ${actual>total?'over the plan':'left in the plan'}.`
  }

  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined') module.exports = {calendar,decode,example,summary,progress}
    return
  }
  const root = document.getElementById('weekPlanner')
  if (!root) return
  const one = selector => root.querySelector(selector)
  const all = selector => Array.from(root.querySelectorAll(selector))
  const el = name => one(`[data-${name}]`)
  const plans = all('[data-plan]'), logs = all('[data-log]'), picks = all('[data-pick]')
  const fields = [...plans,...logs]
  const copy = el('copy'), save = el('save'), clear = el('clear')
  const storage = el('storage'), notice = el('copy-status')
  const confirmation = one('.wk-confirm')
  let dates = calendar(new Date())
  let plan = example(), log = blank(), preset = 10
  let undo = null, saved = false, raw = null
  let revision = 0, conflict = false

  function storageMessage(message) {
    storage.textContent = message || (saved
      ? 'Changes save automatically in this browser. This copy clears when the planner next runs after Sunday.'
      : 'Optional. Keep this week’s plan and log here until the planner next runs after Sunday.')
    clear.textContent = raw===null ? 'Clear week' : 'Delete saved week'
    save.hidden = saved
    save.disabled = conflict
  }

  function restore() {
    saved = conflict = false
    raw = null
    try {
      raw = localStorage.getItem(key)
      if (raw!==null) {
        const data = decode(raw,dates.week)
        if (data) {
          plan = data.plan
          log = data.log
          saved = true
        } else {
          localStorage.removeItem(key)
          raw = null
        }
      }
      storageMessage()
    } catch {
      storageMessage('Your browser blocked access to saved walks. You can still log walks and copy a summary here.')
    }
  }

  // A second tab may have removed or edited the week since we last saw it.
  function unchanged() {
    if (localStorage.getItem(key)===raw) return true
    saved = false
    conflict = true
    storageMessage('The saved copy changed in another tab. Copy your summary and reload this page to see it.')
    return false
  }

  function write() {
    try {
      if (!unchanged()) return
      const next = JSON.stringify({week:dates.week,plan,log})
      localStorage.setItem(key,next)
      raw = next
      saved = true
      storageMessage()
    } catch {
      saved = false
      storageMessage(raw===null
        ? 'Your browser couldn’t save this week. Copy a summary before leaving.'
        : 'Your changes couldn’t be saved. The earlier copy may still be in this browser.')
    }
  }

  function showDates() {
    el('range').textContent = dates.title
    all('time').forEach((time,i)=>{
      time.dateTime = dates.days[i].toISOString().slice(0,10)
      time.textContent = day.format(dates.days[i])+(i===dates.offset?' · Today':'')
      if (i===dates.offset) time.setAttribute('aria-current','date')
      else time.removeAttribute('aria-current')
    })
  }

  function render() {
    const total = sum(plan), actual = sum(log)
    el('total-plan').textContent = fmt.format(total)
    el('total-log').textContent = fmt.format(actual)
    el('progress').textContent = progress(plan,log)
    one('.wk-track').hidden = total===0
    one('.wk-track span').style.width = `${total ? Math.min(100,100*actual/total) : 0}%`
    el('example').hidden = !isExample(plan)
    el('undo').hidden = !undo
    picks.forEach((pick,i)=>{pick.checked = !!plan[i]})
    all('[data-length]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.length===preset)))
    const invalid = fields.some(x=>x.hasAttribute('aria-invalid'))
    const error = one('.wk-error')
    error.hidden = !invalid
    error.textContent = invalid ? 'Use whole minutes from 0 to 1440, or leave a box empty. Totals use the last valid entry.' : ''
    copy.disabled = invalid
    save.disabled = invalid || conflict
  }

  function syncInputs() {
    plans.forEach((box,i)=>{box.value = plan[i] ?? ''; box.removeAttribute('aria-invalid')})
    logs.forEach((box,i)=>{box.value = log[i] ?? ''; box.removeAttribute('aria-invalid')})
  }

  function dismiss() {
    revision++
    el('summary').hidden = true
    el('summary').value = ''
    notice.textContent = ''
    confirmation.hidden = true
  }

  function changed() {
    dismiss()
    if (saved) write()
    render()
  }

  function checkDate() {
    const next = calendar(new Date())
    if (next.week===dates.week) {
      if (next.offset!==dates.offset) { dates = next; showDates() }
      return false
    }
    // Keep a copyable summary in this tab during rollover, never in storage.
    const roll = one('.wk-roll')
    roll.hidden = false
    one('.wk-roll p').textContent = 'A new week has started. Last week’s summary is available until you leave this page.'
    one('.wk-roll details').hidden = false
    one('.wk-roll textarea').value = summary(dates,plan,log)
    dates = next
    plan = example()
    log = blank()
    preset = 10
    undo = null
    dismiss()
    restore()
    showDates()
    syncInputs()
    render()
    return true
  }

  function changePlan(next,length) {
    undo = {plan:plan.slice(),preset}
    plan = next
    preset = length
    plans.forEach((box,i)=>{box.value = plan[i] ?? ''; box.removeAttribute('aria-invalid')})
    changed()
  }

  all('[data-length]').forEach(button=>button.addEventListener('click',()=>{
    if (checkDate()) return
    const n = +button.dataset.length
    changePlan(plan.map(v=>v?n:null),n)
  }))
  el('blank').addEventListener('click',()=>{
    if (checkDate()) return
    changePlan(blank(),preset)
    picks[0].focus()
  })
  el('undo').addEventListener('click',()=>{
    if (checkDate() || !undo) return
    changePlan(undo.plan,undo.preset)
    undo = null
    el('undo').hidden = true
    one('[aria-pressed=true]').focus()
  })
  picks.forEach((box,i)=>box.addEventListener('change',()=>{
    if (checkDate()) return
    undo = {plan:plan.slice(),preset}
    plan[i] = box.checked ? preset : null
    plans[i].value = plan[i] ?? ''
    plans[i].removeAttribute('aria-invalid')
    changed()
  }))
  fields.forEach(box=>box.addEventListener('input',()=>{
    if (checkDate()) return
    const value = box.value.trim()
    const n = value==='' ? null : Number(value)
    if (!/^\d*$/.test(value) || !valid(n)) {
      box.setAttribute('aria-invalid','true')
      dismiss()
      render()
      return
    }
    box.removeAttribute('aria-invalid')
    if (box.hasAttribute('data-plan')) {
      plan[+box.dataset.plan] = n
      undo = null
    } else log[+box.dataset.log] = n
    changed()
  }))

  save.addEventListener('click',()=>{
    if (checkDate()) return
    confirmation.hidden = true
    write()
    if (saved) clear.focus()
  })
  clear.addEventListener('click',()=>{
    if (checkDate()) return
    const remove = raw!==null
    one('#wkQuestion').textContent = remove
      ? 'Delete the copy in this browser and clear all planned and logged minutes?'
      : 'Clear all planned and logged minutes for this week?'
    el('remove').textContent = remove ? 'Delete and clear' : 'Clear week'
    confirmation.hidden = false
    el('keep').focus()
  })
  function keep() {
    confirmation.hidden = true
    clear.focus()
  }
  el('keep').addEventListener('click',keep)
  root.addEventListener('keydown',event=>{
    if (event.key==='Escape' && !confirmation.hidden) keep()
  })
  el('remove').addEventListener('click',()=>{
    if (checkDate()) return
    if (raw!==null) {
      try {
        if (!unchanged()) { keep(); return }
        localStorage.removeItem(key)
      } catch {
        keep()
        storageMessage('Your browser couldn’t delete the saved copy. Your walks are still here.')
        return
      }
    }
    raw = undo = null
    saved = false
    plan = blank()
    log = blank()
    preset = 10
    storageMessage('Week cleared. Saving is off.')
    syncInputs()
    changed()
    picks[0].focus()
  })
  copy.addEventListener('click',async()=>{
    if (checkDate()) return
    const text = summary(dates,plan,log)
    const request = ++revision
    try {
      await navigator.clipboard.writeText(text)
      if (request!==revision) return
      notice.textContent = 'Summary copied. Paste it wherever you like.'
      el('summary').hidden = true
    } catch {
      if (request!==revision) return
      const field = el('summary')
      field.value = text
      field.hidden = false
      notice.textContent = 'Select and copy the summary below.'
      field.focus()
      field.select()
    }
  })
  restore()
  showDates()
  syncInputs()
  render()
  root.hidden = false
  setInterval(checkDate,60000)
  document.addEventListener('visibilitychange',()=>{if (!document.hidden) checkDate()})
  window.addEventListener('pageshow',checkDate)
})()
