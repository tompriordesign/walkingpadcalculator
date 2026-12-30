'use strict'

// The exported HTML is also the source for the next report. Its data block
// carries a checksum so a partial save or accidental edit fails loudly.
const { createHash } = require('node:crypto')
const marker = '<!--walking-pad-daily-v1:'
const dayMs = 86_400_000
const guideTitles = [
  'Your first week with a walking pad',
  'A week of walks',
  'How long is your step?',
  'Will it fit?'
]
const periods = [
  ['week', '7 days', 7],
  ['month', '30 days', 30],
  ['all', 'All dates', Infinity]
]
const numbers = new Intl.NumberFormat('en-GB')
const date = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' })
const fmt = n => numbers.format(n)
const stamp = key => Date.parse(key + 'T00:00:00Z')
const digest = data => createHash('sha256').update(data).digest('hex')

function checkedRows(rows) {
  const bad = () => { throw new TypeError('Invalid walking pad report data') }
  if (!rows || typeof rows !== 'object' || ![Object.prototype, null].includes(Object.getPrototypeOf(rows))) bad()
  const result = {}
  for (const key of Reflect.ownKeys(rows)) {
    if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key) || key.startsWith('0000')) bad()
    const time = stamp(key)
    if (!Number.isFinite(time) || new Date(time).toISOString().slice(0, 10) !== key) bad()
    const descriptor = Object.getOwnPropertyDescriptor(rows, key)
    const values = descriptor.value
    if (!descriptor.enumerable || !Array.isArray(values) || values.length !== 9 || Reflect.ownKeys(values).length !== 10) bad()
    // Copy only validated primitives. Never serialise a supplied object's toJSON.
    result[key] = Array.from({ length: 9 }, (_, i) => {
      const item = Object.getOwnPropertyDescriptor(values, i)
      if (!item?.enumerable || !Number.isSafeInteger(item.value) || item.value < 0 || Object.is(item.value, -0)) bad()
      return item.value
    })
  }
  return result
}

function parse(html) {
  const bad = () => { throw new Error('Missing or damaged walking pad report data') }
  if (typeof html !== 'string') bad()
  const start = html.indexOf(marker)
  if (start < 0 || start !== html.lastIndexOf(marker)) bad()
  const end = html.indexOf('-->', start)
  if (end === -1) bad()
  const block = html.slice(start + marker.length, end)
  const json = block.slice(65)
  if (block.slice(0, 65) !== digest(json) + ':') bad()
  const rows = checkedRows(JSON.parse(json))
  if (JSON.stringify(rows) !== json) bad()
  return rows
}

function dayRecord(key, entries, latest) {
  const time = stamp(key)
  const counts = entries.map(BigInt)
  const [active, a, b, c, d, e, f, g, h] = counts
  return { key, time, age: (latest - time) / dayMs, counts, active, opens: a+c+e+g, clicks: b+d+f+h }
}

// Keep totals exact even when several individually safe integers are added.
function average(total, count) {
  if (!count) return '–'
  const n = BigInt(count)
  const tenths = (total * 10n + n / 2n) / n
  if (total && !tenths) return '&lt;0.1'
  return fmt(tenths / 10n) + (tenths % 10n ? '.' + (tenths % 10n) : '')
}

function summary(records, [key, label, length]) {
  const days = records.filter(r => r.age < length)
  const totals = Array(9).fill(0n)
  let opens = 0n, clicks = 0n
  for (const d of days) {
    d.counts.forEach((n, i) => { totals[i] += n })
    opens += d.opens
    clicks += d.clicks
  }
  const n = days.length
  const start = days[n-1]
  const last = days[0]
  const dates = n === 0 ? 'No dates recorded yet.' :
    `${n > 1 ? date.format(start.time) + ' – ' : ''}${date.format(last.time)} · ${fmt(n)} recorded ${n === 1 ? 'day' : 'days'}`
  const display = count => n ? fmt(count) : '–'
  return `<section class="period ${key}" aria-label="${label}">
  <p class="range">${dates}</p>
  <dl class="totals">
    <div><dt>Average daily calculator browsers</dt><dd>${average(totals[0], n)}</dd></div>
    <div><dt>Preview opens</dt><dd>${display(opens)}</dd></div>
    <div><dt>Download clicks</dt><dd>${display(clicks)}</dd></div>
  </dl>
  <h2>Guides &amp; planners</h2>
  <table aria-label="Guide activity by file">
    <colgroup><col style="width:54%"><col><col></colgroup>
    <thead><tr><th scope="col">PDF guide</th><th scope="col">Preview opens</th><th scope="col">Download clicks</th></tr></thead>
    <tbody>${guideTitles.map((title,i) => `<tr><th scope="row">${title}</th><td>${display(totals[i*2+1])}</td><td>${display(totals[i*2+2])}</td></tr>`).join('')}</tbody>
  </table></section>`
}

function dailyTable(records) {
  if (!records.length) return '<p class="empty">Daily figures will appear here when the first activity is recorded.</p>'
  const max = records.reduce((peak, r) => r.active > peak ? r.active : peak, 0n)
  const body = records.map(({ key, time, active, age, opens, clicks }) => {
    const group = age < 7 ? 'recent' : age < 30 ? 'earlier' : 'archive'
    const percent = max === 0n ? 0 : Number(active * 10_000n / max) / 100
    return `<tr class="${group}"><th scope="row"><time datetime="${key}"><span>${weekday.format(time)}</span> ${date.format(time)}</time></th>
    <td><div class="count"><i aria-hidden="true" style="--share:${percent}%"></i>${fmt(active)}</div></td>
    <td>${fmt(opens)}</td><td>${fmt(clicks)}</td></tr>`
  }).join('\n')
  return `<table class="daily" aria-label="Daily calculator use and combined guide activity">
    <colgroup><col style="width:29%"><col style="width:31%"><col><col></colgroup>
    <thead><tr><th scope="col">UK date</th><th scope="col">Calculator browsers</th><th scope="col">Preview opens</th><th scope="col">Download clicks</th></tr></thead>
    <tbody>${body}</tbody></table>`
}

const shoe = `<svg aria-hidden="true" width="54" height="40" viewBox="0 0 92 68" fill="none" stroke="#bf0d47" stroke-width="2.85" stroke-linecap="round" stroke-linejoin="round">
<g transform="rotate(-8 48 39)">
<path d="M4 48Q4 43 10 42C24 42 30 39 39 29L54 9Q57 5 60 10L62 16Q70 22 76 13Q78 10 81 15L86 37Q87 41 82 43L45 56Q26 63 8 56Q3 54 4 48Z"/>
<path d="M5 48Q24 56 41 50L84 35M66 41Q67 32 82 24M54 14Q69 26 79 16M47 17L57 21M43 22L54 26M39 27L49 31M35 32L45 36M30 37L37 40M43 51L49 48"/>
</g><path d="M7 29L21 28M15 14L26 20M28 7L32 13M73 56L86 50M81 63L89 60"/></svg>`

const css = `
:root{--berry:#520d2a;--jam:#b50c43;--blush:#ffe3dc;--line:#e6c7c1;--muted:#67414c;--serif:Georgia,'Times New Roman',serif;color:var(--berry);background:#fffaf4;font:100%/1.5 -apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif}
*{box-sizing:border-box}
body,dl,dd,h1,h2,p{margin:0}
body{max-width:62rem;margin:auto;padding:1.6rem clamp(.9rem,4vw,3rem) 3rem}
header,.brand,.count{display:flex;align-items:center}
header{justify-content:space-between;border-bottom:1px solid var(--line);padding-bottom:1rem;color:var(--muted);font-size:.9rem}
.brand{gap:.55rem;color:var(--berry);font:bold 1.22rem/.95 var(--serif)}
h1,h2{font-family:var(--serif);line-height:1.09;letter-spacing:-.035em}
h1{font-size:clamp(2.1rem,6vw,3.6rem);margin:1.8rem 0 .55rem}
h2{font-size:clamp(1.6rem,4vw,2rem);margin:2rem 0 .85rem}
p{color:var(--muted);max-width:76ch}
fieldset{border:0;padding:0;margin:1.25rem 0 0;min-width:0}
legend,input{position:absolute;width:1px;height:1px;clip-path:inset(50%);overflow:hidden}
label{display:inline-block;line-height:1.1;padding:.78rem 1.12rem;border-radius:2rem;border:1px solid var(--line);font-size:.95rem;font-weight:600;cursor:pointer;margin-right:.28rem}
label:hover{background:var(--blush)}
input:focus-visible+label{outline:3px solid var(--jam);outline-offset:3px}
input:checked+label{color:#fff;background:var(--berry);border-color:var(--berry)}
.period,#week:checked~.daily .earlier,#week:checked~.daily .archive,#month:checked~.daily .archive{display:none}
#week:checked~.week,#month:checked~.month,#all:checked~.all{display:block}
.range{font-size:.95rem;margin:.85rem 0 1.1rem}
.totals{display:grid;grid-template-columns:1.25fr 1fr 1fr;border-radius:1rem;background:var(--blush);padding:1.4rem 0}
.totals>div{display:flex;flex-direction:column-reverse;justify-content:flex-end;padding:0 clamp(.6rem,2.5vw,1.7rem);min-width:0}
.totals>div+div{border-left:1px solid #dbb3ae}
dt{font-size:.96rem;line-height:1.3;font-weight:600}
dd{font:bold clamp(2rem,5vw,3.3rem)/1.2 var(--serif);color:var(--jam);margin-bottom:.25rem}
table{width:100%;border-collapse:collapse;table-layout:fixed;font-variant-numeric:tabular-nums}
td,th,dt,dd{overflow-wrap:anywhere}
td,th{text-align:right;padding:.8rem .9rem;border-bottom:1px solid var(--line);line-height:1.35}
th:first-child{text-align:left}
thead th{font-weight:600;font-size:.9rem;color:var(--muted);background:#f9ede8}
tbody th{font-weight:500}
td{font-weight:600}
.daily th,.daily td{padding-block:.64rem}
.daily thead th{position:sticky;top:0;z-index:1}
.daily tbody tr:hover{background:#fff2ed}
time span{display:inline-block;min-width:2.4em;color:var(--muted)}
.count{gap:.75rem}
.count i{flex:1;display:block;background:#f1dcd7;height:.42rem;border-radius:2rem}
.count i:before{content:'';display:block;height:100%;width:var(--share);background:var(--jam);border-radius:inherit}
.notes{font-size:.93rem;line-height:1.5;margin-top:.9rem}
footer{border-top:1px solid var(--line);margin-top:2.4rem;padding-top:1rem;font-size:.86rem;color:var(--muted)}
@media(max-width:42rem){
  body{padding-top:1rem}
  header{font-size:.78rem}
  .brand{font-size:1rem;gap:.3rem}
  .brand svg{width:2.6rem}
  label{padding:.81rem .8rem;font-size:.87rem;margin-right:.16rem}
  .range{font-size:.82rem}
  .totals{padding:.9rem 0;grid-template-columns:1.25fr 1fr 1fr}
  dt{font-size:.8rem}
  th,td{padding:.7rem .26rem;font-size:.9rem}
  thead th{font-size:.79rem}
  time span{display:block;font-size:.79rem}
  .count{gap:.35rem}
  .notes{font-size:.88rem}
}
@media(max-width:25rem){
  .totals>div{padding:0 .45rem}
  label{padding-inline:.67rem}
  dt,thead th{font-size:.72rem}
  td,th{font-size:.81rem;padding-inline:.17rem}
  .daily col:first-child{width:23%!important}
  .count{display:block}
  .count i{margin-bottom:.32rem}
}
@media print{
  body{padding:0;font-size:10pt;background:white}
  label,legend,input{display:none}
  h2,thead{break-after:avoid}
  tr,.totals{break-inside:avoid}
  .daily thead th{position:static}
  .totals,.count i,thead th{print-color-adjust:exact}
}`

function render(rows) {
  const data = checkedRows(rows)
  const keys = Object.keys(data).sort().reverse()
  const latest = keys.length ? stamp(keys[0]) : null
  const days = keys.map(key => dayRecord(key, data[key], latest))
  const json = JSON.stringify(data)
  const controls = periods.map(([key, label], i) =>
    `<input type="radio" name="range" id="${key}"${i === 0 ? ' checked' : ''}><label for="${key}">${label}</label>`
  ).join('')
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
<title>Calculator and guides | Walking Pad Calculator</title>
<style>${css}</style>
</head>
<body>
<header><div class="brand">${shoe}Walking Pad<br>Calculator</div>Private report</header>
<main>
<h1>Calculator &amp; guides</h1>
<p>${days.length ? `Periods end on ${date.format(latest)}, the latest UK date recorded. The last day may be incomplete.` : 'This report is ready for its first day of activity.'}</p>
<fieldset>
<legend>Choose a date range</legend>
${controls}
${periods.map(period => summary(days, period)).join('\n')}
<p class="notes">Opens count visits to a guide preview. Download clicks count requests for a PDF. Repeat clicks can count again, and a click can’t tell us whether the file was saved.</p>
<h2>Day by day</h2>
${dailyTable(days)}
<p class="notes">Each browser that uses the calculator counts once per UK day. The same person can use several browsers or return on another day. The average covers recorded days only. Missing dates are left out.</p>
</fieldset>
</main>
<footer>Walking Pad Calculator · Private offline copy</footer>
${marker}${digest(json)}:${json}-->
</body>
</html>`
}

module.exports = { render, parse }
