import { peaks } from './places.js'
import { ids, names, profiles, keys, projectTypes, policies } from './data.js'
import { stories } from './stories.js'
const cap = (n, min = 0, max = 100) => Math.max(min, Math.min(n, max))
export const total = (a, fn) => a.reduce((n, v) => n + fn(v), 0)
export const mean = (s, k) => Math.round(total(s.towns, (d) => d[k]) / 5)
export const season = (s) => Math.floor((s.turn % 12) / 2)
export function hazard(s, i) {
  const d = s.towns[i]
  let q =
    profiles[i].risk + [1, 28, 4, 0, -8, -6][season(s)] + (i === 3 && season(s) === 0 ? 22 : 0)
  return cap(Math.round(q + (54 - d.nature) / 2 - (s.laws.includes(0) ? 12 : 0)), 3, 88)
}
export function fresh(seed = 1434) {
  const towns = profiles.map((p) => ({
    ...Object.fromEntries(keys.map((k, i) => [k, p.stats[i]])),
    pop: p.pop,
    built: [],
    storm: false,
  }))
  return {
    version: 1,
    seed,
    turn: 0,
    money: 300,
    towns,
    works: [],
    laws: [],
    routes: [1, 0, 0, 0, 0],
    partner: null,
    delayed: [],
    log: [],
    event: 0,
    decisions: 0,
    chapter: 0,
    last: null,
  }
}
function roll(s) {
  s.seed = (Math.imul(s.seed, 1664525) + 1013904223) >>> 0
  return s.seed / 4294967296
}
function add(s, i, fx) {
  for (const [k, v] of Object.entries(fx)) s.towns[i][k] = cap(s.towns[i][k] + v)
}
function record(s, type, args) {
  s.log.unshift({ turn: s.turn, type, ...args })
  s.log.length = Math.min(s.log.length, 90)
}
export const free = (s, i, k) =>
  !s.towns[i].built.includes(k) && !s.works.some((x) => x.i === i && x.k === k)
export function build(s, i, k) {
  const p = projectTypes[k]
  if (!p || !s.towns[i] || !free(s, i, k) || s.money < p.cost || s.works.some((x) => x.i === i))
    return false
  s.money -= p.cost
  s.works.push({ i, k, due: s.turn + p.time })
  record(s, 'build', { i, k })
  return true
}
export function decide(s, b) {
  const e = stories[s.event],
    opt = e?.options[b]
  if (!opt || opt.cost > s.money) return false
  s.money -= opt.cost
  add(s, e.place, opt.fx)
  s.delayed.push({ id: s.event, b, due: s.turn + 2 })
  record(s, 'decision', { id: s.event, b })
  s.event = null
  s.decisions++
  return true
}
export function route(s, i, to) {
  if (!s.towns[i] || !s.towns[to] || i === to || s.routes[i] === to || s.money < 8) return false
  s.money -= 8
  s.routes[i] = to
  record(s, 'route', { i, to })
  return true
}
export function setPartner(s, id) {
  if (
    !Number.isInteger(id) ||
    id < 0 ||
    id >= 64 ||
    ids.includes(id) ||
    id === s.partner ||
    s.money < 12
  )
    return false
  s.partner = id
  s.money -= 12
  record(s, 'partner', { id })
  return true
}
export function toggle(s, k) {
  if (!policies[k]) return false
  if (s.laws.includes(k)) s.laws = s.laws.filter((x) => x !== k)
  else if (s.chapter >= 2) s.laws.push(k)
  else return false
  return true
}
// Each town originates a consignment. Destination accessibility and weather affect both ends.
export function shipment(s, i) {
  const to = s.routes[i],
    a = s.towns[i],
    b = s.towns[to],
    m = s.turn % 12
  const ripe = [0, 0, m < 7 ? 9 : 0, m < 4 ? 22 : -9, m > 4 ? 8 : 0][i]
  const disruption = (a.storm ? 18 : 0) + (b.storm ? 12 : 0)
  const output = 12 + a.jobs * 0.54 + a.health * 0.16 + ripe + (a.built.includes(5) ? 10 : 0)
  const distance = Math.hypot(...profiles[i].xy.map((v, j) => v - profiles[to].xy[j]))
  const capacity =
    (a.access + b.access) * 0.53 +
    (s.laws.includes(1) ? 12 : 0) -
    disruption -
    (season(s) === 1 ? 7 : 0)
  const load = Math.round(cap(Math.min(capacity, output), 4))
  const fees = Math.ceil(distance / 240)
  return {
    to,
    load,
    fees,
    output: Math.round(output),
    capacity: Math.round(capacity),
    value: Math.max(1, Math.round(load / 5) - fees),
  }
}
export function partnerRate(s, id = s.partner) {
  if (id === null) return 0
  const months = peaks[names[id][3]]
  return !months ? 4 : months.includes(s.turn % 12) ? 7 : 3
}
export function budget(s) {
  const flows = s.routes.map((_, i) => shipment(s, i))
  const income = s.towns.map(
    (d, i) =>
      Math.round((d.jobs + d.health + d.culture) / 22) +
      flows[i].value +
      total(flows, (x) => (x.to === i ? Math.floor(x.load / 13) : 0)) +
      (i === 0 ? partnerRate(s) : 0),
  )
  const gross = total(income, (x) => x)
  const upkeep = total(s.towns, (d) => 12 + d.built.length)
  const laws = total(s.laws, (k) => policies[k].cost)
  return { income, flows, gross, upkeep, laws, net: gross - upkeep - laws }
}
export const goals = [
  [['Hear a local voice', 'স্থানীয় মতামত শুনুন'], (s) => s.decisions >= 1, 'stories'],
  [
    ['Complete a project', 'একটি প্রকল্প শেষ করুন'],
    (s) => s.towns.some((d) => d.built.length),
    'build',
  ],
  [
    ['Raise average employment to 65', 'গড় কর্মসংস্থান ৬৫ করুন'],
    (s) => mean(s, 'jobs') >= 65,
    'build',
  ],
  [['Choose a partner district', 'একটি সহযোগী জেলা বাছুন'], (s) => s.partner !== null, 'trade'],
  [
    ['Raise average environment to 62', 'গড় পরিবেশ ৬২ করুন'],
    (s) => mean(s, 'nature') >= 62,
    'build',
  ],
  [
    ['Ship 300 units in a month', 'মাসে ৩০০ একক পণ্য পাঠান'],
    (s) => total(s.last?.flows || [], (x) => x.load) >= 300,
    'trade',
  ],
  [['Reach 70 public trust', 'জনআস্থা ৭০ করুন'], (s) => mean(s, 'trust') >= 70, 'policy'],
  [
    [
      'After 12 months, reach 65 in wellbeing and culture',
      '১২ মাস বা পরে জনকল্যাণ ও সংস্কৃতি ৬৫ করুন',
    ],
    (s) => s.turn >= 12 && mean(s, 'health') >= 65 && mean(s, 'culture') >= 65,
    'reports',
  ],
]
// The campaign evaluates freight from the month just closed. The UI previews the open month.
export function progress(s, ledger = budget(s)) {
  const built = total(s.towns, (d) => d.built.length)
  return (
    [
      [[s.decisions, 1]],
      [[built, 1]],
      [[mean(s, 'jobs'), 65]],
      [[Number(s.partner !== null), 1]],
      [[mean(s, 'nature'), 62]],
      [[total(ledger.flows, (f) => f.load), 300]],
      [[mean(s, 'trust'), 70]],
      [
        [s.turn, 12],
        [mean(s, 'health'), 65],
        [mean(s, 'culture'), 65],
      ],
    ][s.chapter] || []
  )
}
export function advance(s) {
  const ledger = budget(s)
  s.turn++
  s.last = ledger
  s.money += ledger.net
  if (s.money < 0) {
    s.money = 0
    s.laws = []
    s.towns.forEach((_, i) => add(s, i, { trust: -5 }))
    record(s, 'cuts', {})
  }
  for (const t of s.works.filter((t) => t.due <= s.turn)) {
    add(s, t.i, projectTypes[t.k].fx)
    s.towns[t.i].built.push(t.k)
    record(s, 'done', { i: t.i, k: t.k })
  }
  s.works = s.works.filter((t) => t.due > s.turn)
  for (const t of s.delayed.filter((t) => t.due <= s.turn)) {
    let e = stories[t.id]
    add(s, e.place, e.options[t.b].after)
    record(s, 'after', { id: t.id, b: t.b })
  }
  s.delayed = s.delayed.filter((t) => t.due > s.turn)
  // Resolve lagged effects from the completed month's freight, then draw next weather.
  ledger.flows.forEach(({ to, load }, i) => {
    if (load >= 60 && s.turn % 3 === 0) {
      add(s, i, { jobs: 1 })
      add(s, to, { health: 1 })
    }
    if (load < 32) add(s, to, { trust: -1 })
    if (s.laws.includes(1) && load > 55 && s.turn % 3 === 0) add(s, i, { nature: -1 })
  })
  s.towns.forEach((d, i) => {
    d.storm = roll(s) * 100 < hazard(s, i)
    if (d.storm) {
      add(s, i, { trust: -1, health: d.nature >= 65 ? 0 : -1 })
      record(s, 'shock', { i, season: season(s) })
    }
    if (s.laws.includes(2)) add(s, i, { trust: 1, culture: 1 })
    if (d.health > 70 && s.turn % 4 === 0) add(s, i, { jobs: 1 })
    if (d.nature < 35 && s.turn % 3 === 0) add(s, i, { health: -1 })
    d.pop = Math.max(1, Math.round(d.pop * (1 + (d.jobs + d.health - 102) / 24000) * 1000) / 1000)
  })
  if (s.event === null && s.turn % 2 === 0) s.event = s.decisions % stories.length
  if (goals[s.chapter]?.[1](s)) {
    record(s, 'goal', { k: s.chapter })
    s.chapter++
    s.money += 30
  }
  return ledger
}
const int = (v, m = 1e9) => Number.isInteger(v) && v >= 0 && v < m
function subset(arr, max) {
  return Array.isArray(arr) && new Set(arr).size === arr.length && arr.every((n) => int(n, max))
}
export function restore(raw) {
  const s = JSON.parse(raw),
    story = (id) => int(id, stories.length)
  const known = (t) =>
    ({
      goal: int(t.k, 8),
      route: int(t.i, 5) && int(t.to, 5),
      partner: int(t.id, 64),
      cuts: true,
      shock: int(t.i, 5) && int(t.season, 6),
      build: int(t.i, 5) && int(t.k, 6),
      done: int(t.i, 5) && int(t.k, 6),
      decision: story(t.id) && int(t.b, 2),
      after: story(t.id) && int(t.b, 2),
    })[t.type] === true
  if (
    s.version !== 1 ||
    !int(s.seed, 2 ** 32) ||
    !int(s.money) ||
    !int(s.turn) ||
    !int(s.chapter, 9) ||
    !int(s.decisions) ||
    !(s.event === null || story(s.event)) ||
    !(s.partner === null || (int(s.partner, 64) && !ids.includes(s.partner))) ||
    !subset(s.laws, 3) ||
    !Array.isArray(s.towns) ||
    s.towns.length !== 5 ||
    !s.towns.every(
      (d) =>
        keys.every((k) => int(d[k], 101)) &&
        Number.isFinite(d.pop) &&
        d.pop > 0 &&
        subset(d.built, 6) &&
        typeof d.storm === 'boolean',
    ) ||
    s.routes.length !== 5 ||
    !s.routes.every((n, i) => int(n, 5) && i !== n) ||
    !Array.isArray(s.works) ||
    new Set(s.works.map((t) => t.i)).size !== s.works.length ||
    !s.works.every(
      (t) =>
        int(t.i, 5) &&
        int(t.k, 6) &&
        int(t.due) &&
        t.due > s.turn &&
        t.due <= s.turn + projectTypes[t.k].time &&
        !s.towns[t.i].built.includes(t.k),
    ) ||
    !s.delayed.every(
      (t) => story(t.id) && int(t.b, 2) && int(t.due) && t.due > s.turn && t.due <= s.turn + 2,
    ) ||
    !s.log.every((t) => int(t.turn) && known(t)) ||
    !(
      s.last === null ||
      (['net', 'gross', 'upkeep', 'laws'].every((k) => Number.isInteger(s.last[k])) &&
        s.last.flows.length === 5 &&
        s.last.flows.every((x) => int(x.load, 101)))
    )
  )
    throw Error('Invalid save')
  return s
}
