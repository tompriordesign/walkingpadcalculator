'use strict'
// From the repository root, run node editorial/week-test.cjs.
const assert = require('node:assert/strict')
const { calendar, decode, example, summary, progress } = require('../dist/week.js')
const { body } = require('./week.cjs')
const at = value => calendar(new Date(value))
const empty = Array(7).fill(null)
const dates = at('2026-12-30T10:00Z')
assert.equal(dates.title,'28 Dec 2026 – 3 Jan 2027')
assert.equal(dates.offset,2)
for (const [before,after,monday] of [
  ['2026-03-29T22:59Z','2026-03-29T23:00Z','2026-03-30'],
  ['2026-10-25T23:59Z','2026-10-26T00:00Z','2026-10-26'],
  ['2027-01-03T23:59Z','2027-01-04T00:00Z','2027-01-04']
]) {
  assert.equal(at(before).offset,6)
  assert.equal(at(after).offset,0)
  assert.equal(at(after).week,monday)
}
const walks = {plan:example(),log:[12,null,0,18,null,null,null]}
const stored = JSON.stringify({week:dates.week,...walks})
assert.deepEqual(decode(stored,dates.week),walks)
assert.equal(decode(stored,'2027-01-04'),null)
for (const log of [[1],['9',...empty.slice(1)],[1441,...empty.slice(1)],[-1,...empty.slice(1)],[1.5,...empty.slice(1)]]) {
  assert.equal(decode(JSON.stringify({week:dates.week,plan:example(),log}),dates.week),null)
}
assert.equal(decode('malformed',dates.week),null)
assert.match(summary(dates,example(),empty),/No walks logged yet/)
assert.match(summary(dates,example(),walks.log),/30 minutes across 2 days/)
assert.match(summary(dates,example(),walks.log),/Wednesday · 10 min planned, 0 min logged/)
assert.doesNotMatch(summary(dates,empty,empty),/planned/)
assert.match(progress(example(),walks.log),/Right on plan/)
assert.match(progress(example(),[31,...empty.slice(1)]),/1 minute over/)
assert.match(progress(empty,walks.log),/2 days of walking/)
for (const attr of ['pick','plan','log']) {
  assert.equal(body.match(new RegExp(`data-${attr}=`, 'g')).length,7)
}
console.log('Weekly planner dates, storage validation, summaries and totals passed.')
