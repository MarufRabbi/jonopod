import { notes } from '../docs/places.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as E from '../docs/engine.js'
import { ids, names, keys, profiles } from '../docs/data.js'
import { stories } from '../docs/stories.js'
const copy = (s) => E.restore(JSON.stringify(s))
test('All 64 map nodes and 8 divisions have two names, neighbors and a regional good', () => {
  const geo = JSON.parse(readFileSync(new URL('../docs/atlas.json', import.meta.url)))
  assert.equal(geo.regions.length, 64)
  assert.equal(names.length, 64)
  assert.equal(new Set(names.map((a) => a[2])).size, 8)
  names.forEach(([en, bn, div, g, g2], i) => {
    const r = geo.regions[i]
    assert.ok(
      r.p.length &&
        r.adjoins.length &&
        en &&
        bn &&
        g &&
        g2 &&
        notes[i].length === 4 &&
        notes[i].every(Boolean),
    )
    assert.ok(r.name[0] === en[0] || i === 44)
    for (const v of r.adjoins) assert.ok(geo.regions[v].adjoins.includes(i))
  })
  assert.deepEqual(
    ids.map((i) => names[i][0]),
    ['Dhaka', 'Chattogram', 'Sylhet', 'Rajshahi', 'Khulna'],
  )
})
test('Construction, delayed effects, cost guards and cutbacks', () => {
  let s = E.fresh(),
    old = s.towns[0].access
  assert.ok(E.build(s, 0, 0))
  assert.equal(s.money, 235)
  assert.ok(!E.build(s, 0, 3))
  E.advance(s)
  assert.equal(s.towns[0].access, old)
  E.advance(s)
  assert.equal(s.towns[0].access, old + 12)
  assert.equal(E.build(s, 0, 0), false)
  s.money = 0
  assert.ok(!E.build(s, 0, 1) && !E.decide(s, 0) && !E.route(s, 0, 2))
  s.towns.forEach((d) => {
    d.built = [0, 1, 2, 3, 4, 5]
    d.jobs = d.access = d.health = d.culture = 0
  })
  s.laws = [0, 1, 2]
  E.advance(s)
  assert.equal(s.money, 0)
  assert.equal(s.laws.length, 0)
})
test('Freight affects both endpoints and the selected partner changes income', () => {
  let s = E.fresh(),
    before = E.budget(s)
  assert.ok(!E.route(s, 0, 0) && !E.setPartner(s, 12))
  E.route(s, 0, 4)
  let ledger = E.budget(s)
  assert.ok(ledger.income[1] < before.income[1] && ledger.income[4] > before.income[4])
  E.setPartner(s, 44)
  assert.equal(E.budget(s).income[0], ledger.income[0] + 3)
  assert.equal(E.partnerRate({ ...s, turn: 2 }), 7)
  assert.equal(E.partnerRate(s, 0), 4)
  s.towns[4].storm = true
  assert.ok(E.shipment(s, 4).load < before.flows[4].load)
})
test('All 15 stories, 30 branches, two languages, follow-ups and saves', () => {
  assert.equal(stories.length, 15)
  for (let i = 0; i < stories.length; i++)
    for (let j = 0; j < 2; j++) {
      let e = stories[i],
        o = e.options[j],
        s = E.fresh()
      for (const pair of [e.title, e.story, o.name, o.follow]) assert.ok(pair[0] && pair[1])
      s.event = i
      assert.ok(E.decide(s, j))
      assert.ok(!E.decide(s, j))
      assert.equal(s.money, 300 - o.cost)
      E.advance(s)
      s = copy(s)
      assert.equal(s.delayed.length, 1)
      E.advance(s)
      assert.ok(s.log.some((x) => x.type === 'after' && x.id === i && x.b === j))
    }
})
test('Seeded outcomes survive 480 monthly saves and weather visits all seasons', () => {
  let a = E.fresh(),
    b = copy(a),
    seasons = new Set()
  for (let n = 0; n < 480; n++) {
    seasons.add(E.season(a))
    for (let s of [a, b]) {
      E.decide(s, n % 2)
      E.advance(s)
      for (const d of s.towns) for (const k of keys) assert.ok(d[k] >= 0 && d[k] <= 100)
    }
    b = copy(b)
  }
  assert.deepEqual(a, b)
  assert.equal(seasons.size, 6)
})
test('An ordinary campaign can finish with starting resources, then continue', () => {
  let s = E.fresh()
  for (let n = 0; n < 65; n++) {
    E.decide(s, 0)
    if (n === 2) E.setPartner(s, 44)
    if (n === 5) E.toggle(s, 2)
    if (n === 12) E.toggle(s, 1)
    if (n === 22) E.toggle(s, 0)
    for (const k of [2, 1, 0, 3, 4, 5]) for (let i = 0; i < profiles.length; i++) E.build(s, i, k)
    E.advance(s)
  }

  assert.equal(s.chapter, 8)
  assert.ok(s.money >= 0)
})
test('Invalid saves are rejected', () => {
  for (let v of [
    { version: 2 },
    { event: 77 },
    { money: -2 },
    { turn: 'x' },
    { routes: [2, 4] },
    { towns: [] },
    { works: [{ k: 10 }] },
    { log: [{ type: 'fake' }] },
  ]) {
    assert.throws(() => copy({ ...E.fresh(), ...v }))
  }
})

test('Freight progress uses the live forecast and awards the goal once at settlement', () => {
  const s = E.fresh()
  s.chapter = 5
  s.last = E.budget(s)
  s.towns.forEach((t) => {
    t.access = t.jobs = t.health = 90
    t.built = [5]
  })
  const current = E.budget(s)
  const expected = E.total(current.flows, (f) => f.load)
  assert.ok(expected >= 300)
  assert.equal(E.goals[5][1](s), false)
  assert.deepEqual(E.progress(s), [[expected, 300]])
  for (const f of current.flows) assert.equal(f.load, Math.min(f.output, f.capacity, 100))
  E.advance(s)
  assert.equal(s.chapter, 6)
  assert.equal(s.money, 300 + current.net + 30)
  assert.deepEqual(E.progress(s), [[E.mean(s, 'trust'), 70]])
})
test('Progress tracks all three final chapter requirements and free play', () => {
  const s = E.fresh()
  s.chapter = 7
  s.turn = 10
  s.towns.forEach((t) => {
    t.health = t.culture = 80
  })
  assert.deepEqual(E.progress(s), [
    [10, 12],
    [80, 65],
    [80, 65],
  ])
  E.advance(s)
  assert.equal(s.chapter, 7)
  E.advance(s)
  assert.equal(s.chapter, 8)
  assert.deepEqual(E.progress(s), [])
  for (let n = 0; n < 10; n++) E.advance(s)
  assert.equal(s.log.filter((x) => x.type === 'goal').length, 1)
})
test('All district contracts charge once and can be replaced without stacking', () => {
  const s = E.fresh()
  const baseline = E.budget(s).gross
  for (let id = 0; id < 64; id++) {
    s.money = 12
    assert.equal(E.setPartner(s, id), !ids.includes(id))
    if (ids.includes(id)) continue
    assert.equal(s.money, 0)
    assert.equal(E.budget(s).gross, baseline + E.partnerRate(s, id))
    s.money = 30
    assert.equal(E.setPartner(s, id), false)
    assert.equal(s.money, 30)
  }
})
test('Save validation rejects impossible work queues and accepts old freight records', () => {
  const s = E.fresh()
  E.advance(s)
  s.last.flows.forEach((f) => {
    delete f.capacity
    delete f.output
  })
  assert.deepEqual(copy(s), s)
  assert.ok(E.build(s, 2, 3))
  const w = s.works[0]
  for (let works of [[w, w], [{ ...w, due: 1 }], [{ ...w, due: 10 }]]) {
    assert.throws(() => copy({ ...s, works }))
  }
  assert.throws(() => copy({ ...s, delayed: [{ id: 0, b: 1, due: 1 }] }))
})
