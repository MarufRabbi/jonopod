import { notes, peaks } from './places.js'
import {
  profiles,
  labels,
  names,
  ids,
  metric,
  projectTypes,
  policies,
  banglaMonths,
  months,
  seasons,
  keys,
} from './data.js'
import { stories } from './stories.js'
import * as E from './engine.js'
import * as A from './atlas.js'
import { logo, icon, compass } from './icons.js'
const $ = (s) => document.querySelector(s),
  modal = $('dialog')
const offline = window.jonopodOffline
window.atlasPaused = document.hidden
const read = (k) => {
  try {
    return localStorage.getItem('jp-' + k)
  } catch {
    return null
  }
}
function store(k, v) {
  try {
    localStorage.setItem('jp-' + k, v)
    return true
  } catch {
    return false
  }
}
const load = (k) => {
  try {
    return E.restore(read(k))
  } catch {
    return null
  }
}
let s = load('auto') || E.fresh(),
  ui = {
    state: s,
    bn: read('language') === 'bn',
    active: 12,
    layer: 0,
    hidden: false,
    narrow: false,
    still: read('still') === 'yes' || matchMedia('(prefers-reduced-motion: reduce)').matches,
    lite:
      Boolean(offline) ||
      read('lite') === 'yes' ||
      new URLSearchParams(location.search).has('lite'),
    num,
    select,
  }
let candidate = null
let large = read('size') === 'yes',
  panel = '',
  tab = 0,
  speed = 0,
  timer,
  ttl,
  sound = false,
  ac,
  expanded = false,
  menu = false
let bn = ui.bn,
  id = ui.active,
  i = 0,
  p = profiles[i],
  d = s.towns[i],
  b = E.budget(s)
const t = (en, bd) => (bn ? bd : en),
  tr = (a) => a[bn ? 1 : 0],
  name = (k) => tr(names[k]),
  town = (k) => name(ids[k])
function num(v) {
  return bn ? String(v).replace(/[0-9]/g, (d) => '০১২৩৪৫৬৭৮৯'[d]) : String(v)
}
const signed = (n) => (n > 0 ? '+' : '') + num(n)
const money = (v) => (bn ? `৳${num(v)} কোটি` : `Tk ${num(v)} Cr`),
  lakh = (v) => `${num(v.toFixed(1))} ${t('lakh', 'লাখ')}`
const titleMap = {
  map: ['Atlas', 'মানচিত্র'],
  build: ['Projects', 'প্রকল্প'],
  trade: ['Trade', 'বাণিজ্য'],
  policy: ['Policies', 'নীতি'],
  stories: ['Stories', 'গল্প'],
  reports: ['Reports', 'প্রতিবেদন'],
  gear: ['Settings', 'সেটিংস'],
  save: ['Save game', 'গেম সংরক্ষণ'],
  search: ['Districts', 'জেলাসমূহ'],
  flag: ['Campaign', 'অভিযান'],
  info: ['Field guide', 'নির্দেশিকা'],
  reset: ['New game', 'নতুন খেলা'],
  profile: ['District profile', 'জেলার পরিচয়'],
  ledger: ['Treasury', 'কোষাগার'],
}
const icons = {
  pop: 'people',
  jobs: 'jobs',
  access: 'road',
  nature: 'leaf',
  culture: 'lotus',
  trust: 'heart',
  income: 'coin',
  health: 'heart',
  risk: 'risk',
}
const btn = (action, ico, label, cl = '', text = '') =>
  `<button data-act="${action}" title="${label}" aria-label="${label}" class="${cl}">${ico ? icon(ico) : ''}${text}</button>`
const small = (a, ico, title, c = '') => btn(a, ico, title, 'square ' + c)
const line = (a, b, c = '') => `<div class="line ${c}"><span>${a}</span><strong>${b}</strong></div>`
const date = (n, full = true) =>
  `${tr(banglaMonths[n % 12])} ${num(1434 + Math.floor(n / 12))}${full ? ' · ' + western(n) : ''}`
const western = (n) => `${tr(months[n % 12])} ${num(2027 + Math.floor((n + 3) / 12))}`
const period = (n) => (bn ? date(n, false) : western(n))
const hero = (n) =>
  `<div class="hero" style="background-position:${(n % 2) * 100}% ${Math.floor(n / 2) * 50}%"></div>`
const effects = (fx) =>
  Object.entries(fx)
    .map(
      ([k, v]) => `<span class="${v < 0 ? 'loss' : 'gain'}">${tr(metric[k])} ${signed(v)}</span>`,
    )
    .join(' ')
const settingsLabel = () => t('Switch to Bangla', 'English')
function toast(msg) {
  const el = $('#note')
  el.innerHTML = msg
  el.classList.add('show')
  clearTimeout(ttl)
  ttl = setTimeout(() => el.classList.remove('show'), 3200)
}
function tone(two = false) {
  if (!sound) return
  try {
    ac ??= new AudioContext()
    if (ac.state === 'suspended') ac.resume()
    for (let f of two ? [392, 587.33, 783.99] : [493.88]) {
      let o = ac.createOscillator(),
        g = ac.createGain(),
        at = ac.currentTime + (f === 587.33 ? 0.1 : f === 783.99 ? 0.23 : 0)
      o.type = 'sine'
      o.frequency.value = f
      g.gain.setValueAtTime(0.0001, at)
      g.gain.exponentialRampToValueAtTime(0.065, at + 0.008)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.55)
      o.connect(g)
      g.connect(ac.destination)
      o.start(at)
      o.stop(at + 0.62)
    }
  } catch {
    sound = false
  }
}
function select(n, center = false) {
  ui.active = n
  ui.hidden = false
  expanded = ui.narrow
  menu = false
  if (ids.includes(n)) tab = ids.indexOf(n)
  close()
  render()
  if (center) A.focus(n)
  else A.follow(n)
  tone()
}
function top() {
  let se = E.season(s)
  const resource = (a, ic, label, value, ex = '') =>
    btn(
      a,
      ic,
      label + ' ' + value,
      'resource ' + a,
      `<span><small>${label}</small><b>${value}</b></span>${ex}`,
    )
  $('#top').innerHTML =
    `<button class="brand" data-act="info" aria-label="${tr(titleMap.info)}">${logo}<span>${bn ? 'জনপদ<small>JONOPOD</small>' : 'Jonopod<small>BANGLADESH</small>'}</span></button>
 <div class="calendar">${icon(['sun', 'risk', 'water', 'crop', 'water', 'lotus'][se])}<div><b>${bn ? date(s.turn, false) : western(s.turn)}</b><small><span class="alt">${bn ? western(s.turn) : date(s.turn, false)} <em>·</em> </span>${tr(seasons[se])}</small></div></div>
 <div class="resources">
 ${resource('ledger', 'coin', t('Treasury', 'কোষাগার'), money(s.money), `<em class="${b.net < 0 ? 'negative' : ''}">${signed(b.net)}</em>`)}
 ${resource('reports', 'people', t('Population', 'জনসংখ্যা'), lakh(E.total(s.towns, (d) => d.pop)))}
 ${resource('reports', 'heart', tr(metric.trust), num(E.mean(s, 'trust')) + '%')}
 </div><div class="utils">
 ${btn('lang', 'language', settingsLabel(), 'lang', bn ? 'EN' : 'BN')}
 ${small('save', 'save', tr(titleMap.save), 'utility')}
 ${small('sound', sound ? 'sound' : 'mute', t('Sound', 'শব্দ'), 'utility')}
 ${small('gear', 'gear', tr(titleMap.gear))}</div>`
}
function left() {
  let layer = A.layers[ui.layer],
    k = layer[2]
  $('#tools').innerHTML = `<div class="strip ${menu ? 'open' : ''}">
 ${small('search', 'search', tr(titleMap.search))}
 <div class="separator"></div>
 ${small('layers', 'layers', t('Map layers', 'মানচিত্রের স্তর'), 'layer-menu')}
 <div class="layer-list">${A.layers.map(([ic, label], j) => btn('layer:' + j, ic, tr(label), 'layer ' + (ui.layer === j ? 'selected' : ''), `<span>${tr(label)}</span>`)).join('')}</div></div>
 <div class="zoom">${small('plus', 'plus', t('Zoom in', 'বড় করুন'))}${small('minus', 'minus', t('Zoom out', 'ছোট করুন'))}${small('focus', 'focus', t('Reset map', 'পুরো মানচিত্র'))}</div>
 <div class="compass">${compass}</div>
 ${ui.layer ? `<button class="legend" data-act="layer:0"><strong>${tr(layer[1])} · ${k === 'pop' ? t('lakh', 'লাখ') : k === 'income' ? t('Tk Cr', '৳ কোটি') : t('score / 100', 'মান / ১০০')}</strong><div>${(k === 'risk' ? [...A.hues].reverse() : A.hues).map((c, i) => `<i style="background:${c}"></i>${[t('Low', 'কম'), t('Mid', 'মাঝারি'), t('High', 'বেশি')][i]}`).join('')}</div>${icon('close')}</button>` : ''}`
}
function card() {
  const el = $('#card')
  el.className =
    (ui.hidden ? 'hide ' : '') + (expanded ? 'expanded ' : '') + (i < 0 ? 'limited' : '')
  if (ui.hidden) {
    el.innerHTML = btn('uncollapse', 'pin', name(id), 'uncollapse', name(id))
    return
  }
  const div = tr(labels[names[id][2]]) + t(' Division', ' বিভাগ')
  const heading = `<div class="heading"><div><h1>${name(id)}</h1><small>${icon('pin')}${div}</small></div>
 <div class="switch">${small('prev', 'prev', t('Previous district', 'আগের জেলা'))}${small('next', 'next', t('Next district', 'পরের জেলা'))}</div></div>`
  const worked = s.works.find((x) => x.i === i)
  const rows = (ks, cls) =>
    `<div class="${cls}">${ks.map((k) => `<div class="stat ${k}">${icon(icons[k])}<div><small>${tr(metric[k])}</small><b>${k === 'pop' ? lakh(d.pop) : k === 'income' ? money(b.income[i]) : num(d[k]) + '%'}</b></div></div>`).join('')}</div>`
  const more = `<button class="local" data-act="profile">${icon('crop')}<span>${names[id][bn ? 4 : 3]} · ${p ? tr(p.craft) : notes[id][bn ? 3 : 2]}</span>${icon('next')}</button>`
  const scores =
    i < 0
      ? ''
      : `<button class="indicators" data-act="profile">${['access', 'nature', 'culture'].map((k) => `<div class="score ${k}">${icon(icons[k])}<span>${tr(metric[k])}</span><div class="bar"><i style="width:${d[k]}%"></i></div><b>${num(d[k])}</b></div>`).join('')}</button>`
  const action =
    i < 0
      ? `<div class="limited-text"><b>${t('Regional partner', 'আঞ্চলিক সহযোগী')}</b><p>${t('Supply Dhaka with a monthly shipment. Only one district can hold this contract at a time.', 'মাসে একবার ঢাকায় পণ্য পাঠান। একবারে একটি জেলার সঙ্গে চুক্তি করা যাবে।')}</p>${line(t('Income this month', 'এই মাসের আয়'), '+' + money(E.partnerRate(s, id)))}</div>`
      : `${rows(['pop', 'income', 'jobs', 'trust'], 'stats')}${scores}`
  const cta =
    i < 0
      ? s.partner === id
        ? t('Current partner', 'বর্তমান সহযোগী')
        : t('Review contract', 'চুক্তি করুন') + ' · ' + money(12)
      : worked
        ? tr(projectTypes[worked.k].title) + ' · ' + num(worked.due - s.turn) + t(' mo', ' মাস')
        : t('Develop district', 'উন্নয়ন প্রকল্প')
  el.innerHTML = `<div class="mini">${btn('expand', 'pin', name(id), '', `<b>${name(id)}</b><small>${i < 0 ? div : tr(metric.trust) + ' ' + num(d.trust) + '%'}</small>${icon(expanded ? 'down' : 'up')}`)}
 ${btn(i < 0 ? 'profile' : 'build', i < 0 ? 'info' : 'build', i < 0 ? tr(titleMap.profile) : tr(titleMap.build), 'primary', i < 0 ? tr(titleMap.profile) : tr(titleMap.build))}</div>
 <div class="sheet">${hero(i < 0 ? 5 : i)}${small('collapse', 'close', t('Hide panel', 'প্যানেল বন্ধ'), 'dismiss')}
 <div class="sheet-content">${heading}
 ${d?.storm ? `<button data-act="profile" class="alert">${icon('risk')} ${t('Weather disruption', 'আবহাওয়ার কারণে বিঘ্ন')}</button>` : ''}
 ${action}${more}
 <button data-act="${i < 0 ? 'partner' : 'build'}" class="primary" ${i < 0 && (s.partner === id || s.money < 12) ? 'disabled' : ''}>${icon(i < 0 ? 'trade' : 'build')}<span>${cta}</span>${icon('arrow')}</button>
 </div></div>`
}
function task() {
  let goal = E.goals[s.chapter]
  const track = E.progress(s, b)
  const pct = Math.round(100 * Math.min(1, ...track.map(([x, target]) => x / target)))
  $('#task').innerHTML =
    `<button data-act="flag" class="objective">${icon(goal ? 'flag' : 'check')}<div><small>${goal ? t('Chapter', 'অধ্যায়') + ' ' + num(s.chapter + 1) + ' / ' + num(8) : t('Free play', 'মুক্ত খেলা')}</small><b>${goal ? tr(goal[0]) : t('Campaign complete', 'অভিযান সম্পন্ন')}</b>${goal ? `<span class="meter"><i style="width:${pct}%"></i></span>` : ''}</div>${icon('next')}</button>`
}
function bottom() {
  $('footer').innerHTML =
    `<nav>${['map', 'build', 'trade', 'policy', 'stories', 'reports'].map((k) => btn(k, k, tr(titleMap[k]), (panel === k || (!panel && k === 'map') ? 'active ' : '') + (k === 'stories' && s.event !== null ? 'news' : ''), `<span>${tr(titleMap[k])}</span>`)).join('')}</nav>
 <div class="turns"><div class="speed">
 ${small('play', speed ? 'pause' : 'play', speed ? t('Pause', 'বিরতি') : t('Play', 'চালান'))}
 ${btn('faster', '', t('Speed', 'গতি'), 'square', num(speed || 1) + '×')}</div>
 ${btn('turn', '', t('Next month', 'পরের মাস'), 'advance', t('Next month', 'পরের মাস') + icon('forward'))}</div>`
}
function render() {
  s = ui.state
  bn = ui.bn
  id = ui.active
  i = ids.indexOf(id)
  d = s.towns[i]
  p = profiles[i]
  b = E.budget(s)
  document.documentElement.lang = bn ? 'bn' : 'en'
  document.title = t('Jonopod · Bangladesh', 'জনপদ · বাংলাদেশ')
  document.body.className =
    (large ? 'large ' : '') +
    (ui.still ? 'still ' : '') +
    (ui.layer ? 'thematic ' : '') +
    (expanded ? 'detail' : '')
  top()
  left()
  card()
  task()
  bottom()
  A.draw()
}
function offer(act, text, disabled = false, cl = 'primary') {
  return `<button data-act="${act}" class="${cl}" ${disabled ? 'disabled' : ''}>${text}</button>`
}
const action = (act, cost, label) => offer(act, label || money(cost), s.money < cost)
function tabs() {
  return `<div class="tabs">${ids.map((_, k) => offer('tab:' + k, town(k), false, k === tab ? 'chosen' : '')).join('')}</div>`
}
function projectView() {
  let twn = s.towns[tab],
    current = s.works.find((x) => x.i === tab)
  return (
    tabs() +
    `<p>${t('One worksite per district. Completed projects cost Tk 1 Cr per month to maintain.', 'প্রতি জেলায় একবারে একটি প্রকল্প। শেষ হলে প্রতি মাসে রক্ষণাবেক্ষণ খরচ ১ কোটি টাকা।')}</p>` +
    projectTypes
      .map((v, k) => {
        const built = twn.built.includes(k),
          busy = current?.k === k
        return `<article>${icon(v.icon)}<div><b>${tr(v.title)} · ${num(v.time)} ${t('mo', 'মাস')}</b><div class="effects">${effects(v.fx)}</div></div>${offer('buy:' + k, built ? t('Built', 'সম্পন্ন') : busy ? num(current.due - s.turn) + t(' mo left', ' মাস বাকি') : money(v.cost), built || !!current || s.money < v.cost)}</article>`
      })
      .join('')
  )
}
function trade() {
  let f = b.flows[tab]
  const freight = E.total(b.flows, (x) => x.load)
  const advice =
    f.capacity < f.output
      ? t(
          'Capacity limits this route. Improve connectivity at either end or try the freight subsidy.',
          'পরিবহন সীমিত। দুই প্রান্তে যোগাযোগ উন্নত করুন বা পণ্য পরিবহনে ভর্তুকি দিন।',
        )
      : t(
          'Production limits this route. Invest in jobs, wellbeing or solar cold storage.',
          'উৎপাদন সীমিত। কর্মসংস্থান, জনকল্যাণ বা সৌর হিমাগারে বিনিয়োগ করুন।',
        )
  return (
    tabs() +
    `${line(t('Total freight this month', 'এই মাসের মোট পণ্য'), num(freight) + (s.chapter === 5 ? ' / ' + num(300) : '') + t(' units', ' একক'))}<article class="accent">${icon('trade')}<div><b>${town(tab)} → ${town(f.to)}</b><p>${tr(profiles[tab].good)} · ${num(f.load)} ${t('units', 'একক')}</p></div><b>+${money(f.value)}</b></article>
 ${line(t('Output / route capacity', 'উৎপাদন / পরিবহন ক্ষমতা'), num(f.output) + ' / ' + num(f.capacity))}
 <p>${advice}</p>
 ${line(t('Transport cost included', 'পরিবহন খরচ অন্তর্ভুক্ত'), money(f.fees))}
 <p>${t('Change the destination for Tk 8 Cr. Both districts earn revenue. Capacity falls in bad weather.', '৮ কোটি টাকায় গন্তব্য বদলান। দুই জেলাই আয় করে। খারাপ আবহাওয়ায় পরিবহন ক্ষমতা কমে।')}</p>
 <div class="tabs">${ids.map((_, j) => (j !== tab ? offer('send:' + j, town(j), s.money < 8 || j === f.to, j === f.to ? 'chosen' : '') : '')).join('')}</div>
 <h3>${t('Supply contract', 'সরবরাহ চুক্তি')}</h3>
 <p>${s.partner === null ? t('Choose one of the other 59 districts to supply Dhaka. Pay Tk 12 Cr to sign. An in-season delivery earns Tk 7 Cr, other months Tk 3 Cr. Year-round products earn Tk 4 Cr.', 'অন্য ৫৯টি জেলার একটি বেছে নিন। চুক্তির খরচ ১২ কোটি। মৌসুমে আয় ৭ কোটি, অন্য মাসে ৩ কোটি। সারা বছরের পণ্যে মাসে ৪ কোটি।') : name(s.partner) + ' → ' + town(0) + ' · ' + names[s.partner][bn ? 4 : 3] + ' (+' + money(E.partnerRate(s)) + ')'}</p>
 ${offer('suppliers', t('Choose partner district', 'সহযোগী জেলা বাছুন'))} ${offer('showroutes', t('View routes', 'পথ দেখুন'), false, 'secondary')}`
  )
}
function policy() {
  let locked = s.chapter < 2
  return (
    `<p>${locked ? t('Complete the first two chapters to unlock policies.', 'প্রথম দুই অধ্যায় শেষ হলে নীতি চালু করা যাবে।') : t('Applies to all five districts. Costs recur monthly.', 'পাঁচ জেলার জন্য প্রযোজ্য। প্রতি মাসে খরচ হবে।')}</p>` +
    policies
      .map(
        (v, k) =>
          `<article>${icon(v.icon)}<div><b>${tr(v.title)} · ${money(v.cost)}</b><p>${tr(v.desc)}</p></div>${offer('law:' + k, locked ? t('Locked', 'বন্ধ') : s.laws.includes(k) ? t('Repeal', 'বাতিল') : t('Enact', 'চালু'), locked, s.laws.includes(k) ? 'secondary' : 'primary')}</article>`,
      )
      .join('') +
    ledger()
  )
}
function storyView() {
  const e = stories[s.event],
    after = s.log.filter((o) => ['decision', 'after'].includes(o.type))
  return (
    (e
      ? `<div class="scene">${hero(e.place)}</div><h3>${town(e.place)} · ${tr(e.title)}</h3><p>${tr(e.story)}</p>
 ${e.options.map((o, j) => `<article><div><b>${tr(o.name)}</b><div class="effects">${effects(o.fx)}</div></div>${action('choose:' + j, o.cost, o.cost ? money(o.cost) : t('Free', 'বিনামূল্যে'))}</article>`).join('')}
 <p>${t('Choose one option. Residents will report back in two months.', 'একটি সিদ্ধান্ত নিন। দুই মাস পর জানবেন কী ঘটল।')}</p>`
      : `<p>${t('The next story arrives in', 'নতুন গল্প আসবে')} ${num(2 - (s.turn % 2))} ${t(s.turn % 2 ? 'month.' : 'months.', 'মাস পরে।')}</p>${offer('turn', t('Next month', 'পরের মাস'))}`) +
    (after.length
      ? `<h3>${t('Local journal', 'স্থানীয় খবর')}</h3>${after.slice(0, 12).map(logEntry).join('')}`
      : '')
  )
}
function logEntry(o) {
  let e = stories[o.id],
    v = e?.options[o.b],
    k = o.k,
    text = ''
  switch (o.type) {
    case 'decision':
      text = tr(e.title) + ' · ' + tr(v.name)
      break
    case 'after':
      text = tr(e.title) + ' · ' + tr(v.follow) + ' ' + effects(v.after)
      break
    case 'done':
    case 'build':
      text =
        town(o.i) +
        ' · ' +
        tr(projectTypes[k].title) +
        (o.type === 'done' ? t(' completed', ' সম্পন্ন') : t(' started', ' শুরু'))
      break
    case 'route':
      text = town(o.i) + ' → ' + town(o.to)
      break
    case 'goal':
      text = t('Chapter complete', 'অধ্যায় সম্পন্ন') + ' · ' + tr(E.goals[k][0]) + ' +' + money(30)
      break
    case 'cuts':
      text = t(
        'Budget shortfall. Policies suspended, trust −5.',
        'বাজেট ঘাটতি। নীতি স্থগিত, জনআস্থা −৫।',
      )
      break
    case 'partner':
      text = name(o.id) + ' → ' + town(0) + ' · ' + names[o.id][bn ? 4 : 3]
      break
    case 'shock':
      text =
        town(o.i) +
        ' · ' +
        tr(seasons[o.season]) +
        ' · ' +
        t('Weather disrupted transport.', 'আবহাওয়ায় পরিবহন ব্যাহত।')
      break
  }
  return `<div class="log"><small>${period(o.turn)}</small><span>${text}</span></div>`
}
function ledger() {
  return `<h3>${t('Monthly forecast', 'মাসিক হিসাব')}</h3>
 ${line(t('Districts & trade', 'জেলা ও বাণিজ্য'), money(b.gross))}${line(t('Services & maintenance', 'সেবা ও রক্ষণাবেক্ষণ'), '−' + money(b.upkeep))}${line(t('Policy spending', 'নীতির ব্যয়'), '−' + money(b.laws))}${line(t('Operating balance', 'নিট পরিবর্তন'), signed(b.net) + t(' Cr', ' কোটি'), b.net >= 0 ? 'gain' : 'loss')}
 ${s.last ? line(t('Last operating balance', 'গত মাস'), signed(s.last.net) + t(' Cr', ' কোটি')) : ''}
 <p>${t('This balance excludes one-time purchases and chapter rewards. A shortfall suspends all policies and costs each district 5 trust.', 'অর্থ ফুরিয়ে গেলে সব নীতি স্থগিত হবে আর প্রতি জেলায় জনআস্থা ৫ কমবে।')}</p>`
}
function profile() {
  return `<div class="scene">${hero(i < 0 ? 5 : i)}</div><h3>${name(id)} · ${tr(labels[names[id][2]])} ${t('Division', 'বিভাগ')}</h3>
 ${line(t('Local produce', 'স্থানীয় পণ্য'), names[id][bn ? 4 : 3])}
 ${
   p
     ? `${line(t('River', 'নদী'), tr(p.river))}${line(tr(metric.culture), tr(p.craft))}<p>${tr(p.note)}</p>
 ${line(tr(metric.risk), num(E.hazard(s, i)) + '%')}
 ${keys.map((k) => line(tr(metric[k]), num(d[k]) + ' / ' + num(100))).join('')}
 <p>${t('Shipment', 'পণ্য পরিবহন')} · ${tr(p.good)} → ${town(s.routes[i])}</p>
 ${offer('build', tr(titleMap.build))} ${offer('trade', tr(titleMap.trade), false, 'secondary')}`
     : `${line(t('River', 'নদী'), notes[id][bn ? 1 : 0])}
 ${line(tr(metric.culture), notes[id][bn ? 3 : 2])}
 ${line(t('Peak delivery', 'সরবরাহের মৌসুম'), peak(id))}
 ${line(t('This month', 'এই মাস'), money(E.partnerRate(s, id)))}
 <p>${t('This district can supply Dhaka. Select an illustrated district for local projects, weather and stories.', 'এই জেলা ঢাকায় পণ্য পাঠাতে পারে। প্রথম পাঁচ জেলায় স্থানীয় প্রকল্প, আবহাওয়া ও গল্পও আছে।')}</p>
 ${offer('partner', s.partner === id ? t('Current partner', 'বর্তমান সহযোগী') : t('Review contract', 'চুক্তি করুন') + ' · ' + money(12), s.partner === id || s.money < 12)}`
 }`
}
function reports() {
  return `<h3>${t('Five-district averages', 'পাঁচ জেলার গড়')}</h3>
 ${keys.map((k) => line(tr(metric[k]), num(E.mean(s, k)) + ' / ' + num(100))).join('')}
 ${line(t('Freight this month', 'এই মাসের পণ্য'), num(E.total(b.flows, (f) => f.load)) + ' ' + t('units', 'একক'))}
 ${ledger()}
 <h3>${t('Activity log', 'ঘটনাপঞ্জি')}</h3>
 ${s.log.slice(0, 32).map(logEntry).join('') || t('Decisions and monthly changes will appear here.', 'সিদ্ধান্ত ও মাসিক পরিবর্তন এখানে দেখা যাবে।')}`
}
function campaign() {
  const n = s.chapter
  if (n === E.goals.length) {
    const won = s.log.find((x) => x.type === 'goal' && x.k === 7)
    return `<div class="scene">${hero(5)}</div><h3>${t('Campaign complete', 'অভিযান সম্পূর্ণ')}</h3>
  <p>${t('All eight chapters are complete. Keep developing the five districts and see how your decisions unfold in free play.', 'আটটি অধ্যায় শেষ। মুক্ত খেলায় পাঁচ জেলার উন্নয়ন চালিয়ে যান।')}</p>
  ${won ? line(t('Completed in', 'সমাপ্তি'), period(won.turn)) : ''}
  ${line(t('Projects completed', 'সম্পন্ন প্রকল্প'), num(E.total(s.towns, (d) => d.built.length)) + ' / ' + num(30))}
  ${line(t('Local decisions', 'স্থানীয় সিদ্ধান্ত'), num(s.decisions))}
  ${line(tr(metric.trust), num(E.mean(s, 'trust')) + '%')}
  <div class="actions">${offer('close', t('Continue in free play', 'মুক্ত খেলা চালিয়ে যান'))} ${offer('reports', tr(titleMap.reports), false, 'secondary')}</div>`
  }
  const track = E.progress(s, b)
  const ready = track.every(([x, target], j) => x + Number(n === 7 && j === 0) >= target)
  const tips = [
    t(
      'Hear from residents and choose a response in Stories.',
      'গল্পে স্থানীয় মানুষের কথা শুনে সিদ্ধান্ত নিন।',
    ),
    s.works.length
      ? t(
          'Construction is under way. Advance to finish the work.',
          'কাজ চলছে। শেষ করতে পরের মাসে যান।',
        )
      : t('Choose any district and start a project.', 'যেকোনো জেলায় একটি প্রকল্প নিন।'),
    t(
      'Producer cooperatives add 10 employment points locally. You need an average of 65 across five districts.',
      'সমবায়ে স্থানীয় কর্মসংস্থান ১০ বাড়ে। পাঁচ জেলায় গড়ে ৬৫ দরকার।',
    ),
    t(
      'Open Trade and choose one of the 59 regional partners.',
      'বাণিজ্যে ৫৯টি জেলার একটি বেছে নিন।',
    ),
    t(
      'Restore canals and wetlands to improve the environment by 13 points locally.',
      'খাল ও জলাভূমি পুনরুদ্ধারে পরিবেশ ১৩ বাড়ে।',
    ),
    t(
      'Check the five routes in Trade. Freight subsidies boost capacity. Solar cold storage boosts production.',
      'পাঁচটি পথ দেখুন। ভর্তুকি পরিবহন ক্ষমতা বাড়ায়। সৌর হিমাগার উৎপাদন বাড়ায়।',
    ),
    t(
      'Community grants raise trust every month. Clinics also help.',
      'অনুদান প্রতি মাসে আস্থা বাড়ায়। চিকিৎসাকেন্দ্রও সহায়ক।',
    ),
    t(
      'Clinics improve wellbeing. Apprenticeships and community grants support culture.',
      'চিকিৎসাকেন্দ্র জনকল্যাণ বাড়ায়। শিক্ষানবিশি ও অনুদান সংস্কৃতির সহায়ক।',
    ),
  ]
  const labels = [
    t('Decisions', 'সিদ্ধান্ত'),
    tr(titleMap.build),
    tr(metric.jobs),
    t('Contracts', 'চুক্তি'),
    tr(metric.nature),
    t('Freight forecast', 'পণ্যের পূর্বাভাস'),
    tr(metric.trust),
    t('Months', 'মাস'),
    tr(metric.health),
    tr(metric.culture),
  ]
  const link = ready || (n === 1 && s.works.length) ? 'turn' : n === 7 ? 'build' : E.goals[n][2]
  const target = track
    .map(([x, v], j) => line(labels[n + j], num(x) + ' / ' + num(v), x >= v ? 'gain' : ''))
    .join('')
  return (
    `<div class="accent goal"><small>${t('Chapter', 'অধ্যায়')} ${num(n + 1)} / ${num(8)} · +${money(30)}</small>
 <h3>${tr(E.goals[n][0])}</h3>${target}
 <p>${ready ? t('Advance one month to check the goal. Scores can still change with the weather.', 'লক্ষ্য যাচাই করতে পরের মাসে যান। আবহাওয়ায় ফল বদলাতে পারে।') : tips[n]}</p>
 <div class="actions">${offer(link, link === 'turn' ? t('Next month', 'পরের মাস') : tr(titleMap[link]))}
 ${[5, 7].includes(n) ? offer('policy', tr(titleMap.policy), false, 'secondary') : ''}</div></div>
 <p>${t('One chapter can be completed each month. Free play follows chapter 8.', 'প্রতি মাসে একটি অধ্যায় শেষ করা যায়। আটটির পর মুক্ত খেলা।')}</p>` +
    E.goals
      .map(
        ([v], k) =>
          `<article class="chapter ${k === n ? 'here' : ''}"><b>${k < n ? icon('check') : num(k + 1)}</b><div>${tr(v)}</div></article>`,
      )
      .join('')
  )
}
function settings() {
  return (
    [
      ['lang', t('Language', 'ভাষা'), settingsLabel()],
      ['sound', t('Sound', 'শব্দ'), sound],
      ['motion', t('Reduced motion', 'স্থির দৃশ্য'), ui.still],
      ['size', t('Large text', 'বড় লেখা'), large],
      ['lite', t('Lightweight mode · reloads game', 'হালকা মোড · আবার খুলবে'), ui.lite],
    ]
      .filter(([key]) => key !== 'lite' || !offline)
      .map(([a, b, c]) =>
        line(
          b,
          offer(
            a,
            typeof c === 'string' ? c : c ? t('On', 'চালু') : t('Off', 'বন্ধ'),
            false,
            'secondary',
          ),
        ),
      )
      .join('') +
    `<div class="actions">${['info', 'save', 'flag', 'reset'].map((k) => offer(k, tr(titleMap[k]), false, 'secondary')).join('')}</div><small>Jonopod v0.3 · ${A.renderer}</small>`
  )
}
function guide() {
  return `<h3>${t('Jonopod', 'জনপদ')} · ${t('River, land, people', 'নদী, মাটি, মানুষ')}</h3>
 <p>${t('You coordinate a fictional 2027 development fund. Start with Stories, choose a local response and advance one month. The currency is taka (Tk). One crore (Cr) is 10 million and one lakh is 100,000. Open the flag to see your next goal.', '২০২৭ সালের এক কাল্পনিক উন্নয়ন তহবিল আপনার হাতে। গল্প খুলে স্থানীয় সমস্যা নিয়ে সিদ্ধান্ত নিন, এক মাস এগিয়ে যান। পতাকা ছুঁয়ে পরের লক্ষ্য দেখুন।')}</p>
 <p>${t('Tap an illustrated district to plan a project. Trade links carry goods between districts. Other districts can supply Dhaka. Reports show how your choices affect lives and the budget.', 'ছবিযুক্ত জেলায় চাপ দিয়ে প্রকল্প নিন। বাণিজ্যপথে পণ্য যায় এক জেলা থেকে অন্য জেলায়। অন্য জেলাগুলো ঢাকায় পণ্য পাঠাতে পারে। সিদ্ধান্তের প্রভাব দেখতে প্রতিবেদন খুলুন।')}</p>
 <p>${t('Drag to pan. Pinch or scroll to zoom. Space advances a month, + and − zoom, Escape closes a window. Play advances automatically and stops for new stories.', 'টেনে মানচিত্র সরান। দুই আঙুল বা মাউসের চাকা দিয়ে বড় করুন। স্পেস চাপলে এক মাস এগোবে, + ও − দিয়ে জুম, এস্কেপ দিয়ে জানালা বন্ধ করুন। চালালে নতুন গল্পে সময় থামবে।')}</p>
 <p>${t('Indicators, people, dates of events and money are fictional. Treasury and population cover five districts only. The six seasons affect weather risk and freight. Scores run from 0 to 100. A higher hazard score means more risk.', 'সূচক, চরিত্র, ঘটনার সময় ও অর্থের হিসাব কাল্পনিক। কোষাগার ও জনসংখ্যা শুধু পাঁচ জেলার। ছয় ঋতু আবহাওয়ার ঝুঁকি ও পরিবহনে প্রভাব ফেলে। সূচক ০ থেকে ১০০। ঝুঁকির মান যত বেশি, বিপদ তত বেশি।')}</p>
 ${offer('flag', tr(titleMap.flag))} ${offer('stories', tr(titleMap.stories), false, 'secondary')}
 ${offline ? `<details><summary>${t('Credits', 'কৃতজ্ঞতা')}</summary>${offline.credits}</details>` : `<p><a href="credits.html" target="_blank" rel="noopener">${t('Map, art & software credits', 'মানচিত্র, শিল্প ও সফটওয়্যারের উৎস')} ↗</a></p>`}`
}
function saves() {
  let saved = load('slot')
  return `<p>${t('Progress saves automatically in this browser. Keep a separate checkpoint or download your game to use on a different device.', 'এই ব্রাউজারে অগ্রগতি স্বয়ংক্রিয়ভাবে সংরক্ষিত হয়। আলাদা কপি রাখুন বা অন্য যন্ত্রে খেলতে ফাইল নামিয়ে নিন।')}</p>
 ${line(t('Checkpoint', 'সংরক্ষিত কপি'), saved ? period(saved.turn) : '—')}
 <div class="actions">${offer('savegame', saved ? t('Replace checkpoint', 'কপি বদলান') : t('Save checkpoint', 'কপি রাখুন'))}
 ${offer('load', t('Load checkpoint', 'কপি খুলুন'), !saved, 'secondary')}
 ${offer('download', t('Download save', 'ফাইল নামান'), false, 'secondary') + offer('upload', t('Import save', 'ফাইল খুলুন'), false, 'secondary')}</div>`
}
const aliases = {
  3: 'Barisal',
  5: 'Bogra',
  8: 'Chittagong',
  10: 'Comilla',
  21: 'Jessore',
  22: 'Jhalokati',
  25: 'Khagrachari',
  30: 'Laxmipur',
  35: 'Maulvibazar',
  45: 'Netrakona',
}
const normalize = (value) =>
  value
    .toLowerCase()
    .normalize()
    .replace(/[’‘'\s.-]/g, '')
const peak = (k) =>
  peaks[names[k][3]]?.map((m) => tr((bn ? banglaMonths : months)[m])).join(', ') ||
  t('Year round', 'সারা বছর')
const districts = (partners) =>
  names
    .map((_, k) => k)
    .filter((k) => !partners || !ids.includes(k))
    .sort((a, b) => name(a).localeCompare(name(b), bn ? 'bn' : 'en'))
function search(partners) {
  const intro = partners
    ? `<p>${t('Review a contract before paying Tk 12 Cr. Only one partner can supply Dhaka at a time.', '১২ কোটি টাকা দেওয়ার আগে চুক্তি দেখে নিন। এক সময়ে একটি জেলা ঢাকায় সরবরাহ করতে পারে।')}</p>`
    : ''
  return (
    intro +
    `<input type="search" placeholder="${t('Find a district', 'জেলা খুঁজুন')}" aria-label="${tr(titleMap.search)}" id="query">
 <p id="empty" hidden>${t('No districts found. Try a shorter name.', 'জেলা পাওয়া যায়নি। নামের কিছু অংশ লিখুন।')}</p>
 <div class="results">${districts(partners)
   .map((k) => {
     const v = names[k],
       active = partners && s.partner === k
     const details = active
       ? t('Current partner', 'বর্তমান অংশীদার')
       : partners
         ? v[bn ? 4 : 3] + ' · +' + money(E.partnerRate(s, k))
         : tr(labels[v[2]])
     return `<button data-act="${partners ? 'supply' : 'visit'}:${k}" data-q="${normalize(v[0] + '|' + v[1] + '|' + (aliases[k] || ''))}" ${active ? 'disabled' : ''}>${icon(ids.includes(k) ? 'map' : 'crop')}<span>${name(k)}</span><small>${details}</small></button>`
   })
   .join('')}</div>`
  )
}
function contract() {
  const k = candidate
  const previous =
    s.partner === null
      ? ''
      : t('This replaces the contract with ', 'এটি আগের চুক্তি বদলাবে · ') + name(s.partner) + '.'
  const short = s.money < 12
  return `<h3>${name(k)} → ${town(0)}</h3>
 ${line(t('Local produce', 'স্থানীয় পণ্য'), names[k][bn ? 4 : 3])}
 ${line(t('Peak delivery', 'সরবরাহের মৌসুম'), peak(k))}
 ${line(t('Income this month', 'এ মাসের আয়'), '+' + money(E.partnerRate(s, k)))}
 <p>${previous} ${t('A seasonal delivery earns Tk 7 Cr in peak months and Tk 3 Cr otherwise. A year-round product earns Tk 4 Cr each month.', 'মৌসুমি পণ্যে ভরা মৌসুমে ৭ কোটি, অন্য সময় ৩ কোটি। সারা বছরের পণ্যে প্রতি মাসে ৪ কোটি।')}</p>
 ${short ? `<p class="loss">${t('You need another ', 'আরও প্রয়োজন ')}${money(12 - s.money)}</p>` : ''}
 <div class="actions">${offer('sign', t('Sign contract', 'চুক্তি করুন') + ' · ' + money(12), short || k === s.partner)}${offer('suppliers', t('Back to partners', 'অংশীদার তালিকা'), false, 'secondary')}</div>`
}
const renderers = {
  contract,
  build: projectView,
  trade,
  policy,
  stories: storyView,
  reports,
  flag: campaign,
  ledger,
  info: guide,
  profile,
  gear: settings,
  save: saves,
  search: () => search(false),
  suppliers: () => search(true),
  reset: () =>
    `<p>${t('Restart in April 2027? This replaces the autosave. Your manual checkpoint stays intact.', 'এপ্রিল ২০২৭ থেকে আবার শুরু করবেন? স্বয়ংক্রিয় কপি বদলে যাবে। আলাদা সংরক্ষিত কপি থাকবে।')}</p>${offer('restart', tr(titleMap.reset))} ${offer('close', t('Cancel', 'বাতিল'), false, 'secondary')}`,
}
function open(k, retain = false) {
  window.atlasPaused = true
  const past = retain ? modal.querySelector('.content')?.scrollTop || 0 : 0
  pause()
  panel = k
  let head = k === 'suppliers' ? 'search' : k === 'contract' ? 'trade' : k
  modal.innerHTML = `<div class="dialog-top">${icon({ ledger: 'coin', profile: 'pin', reset: 'flag' }[head] || head)}<h2 id="panel-title">${tr(titleMap[head])}</h2><span>${money(s.money)}</span>${small('close', 'close', t('Close', 'বন্ধ'))}</div>
 <div class="content">${renderers[k]()}<div class="fine">${t('Fictional simulation · Five districts', 'কাল্পনিক সিমুলেশন · পাঁচ জেলা')}</div></div>`
  $('#note').classList.remove('show')
  if (!modal.open) modal.showModal()
  document.body.classList.add('dialog-shown')
  modal.querySelector('.content').scrollTop = past
  if (k === 'search' || k === 'suppliers') {
    let input = $('#query')
    input.oninput = () => {
      const q = normalize(input.value)
      modal.querySelectorAll('[data-q]').forEach((el) => (el.hidden = !el.dataset.q.includes(q)))
      $('#empty').hidden = !!modal.querySelector('[data-q]:not([hidden])')
    }
    if (!ui.narrow) input.focus()
  }
  bottom()
}
function close() {
  panel = ''
  modal.close()
  window.atlasPaused = document.hidden
  document.body.classList.remove('dialog-shown')
  bottom()
}
modal.addEventListener('cancel', (e) => {
  e.preventDefault()
  close()
})
modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    const r = modal.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      close()
  }
})
function pause() {
  clearInterval(timer)
  speed = 0
  bottom()
}
function run(mult) {
  pause()
  speed = mult
  timer = setInterval(turn, 5500 / mult)
  bottom()
}
function save() {
  if (!store('auto', JSON.stringify(s)))
    toast(
      t(
        'Use Download save. Browser storage is unavailable.',
        'ব্রাউজারে সংরক্ষণ সম্ভব হয়নি। ফাইল নামিয়ে রাখুন।',
      ),
    )
}
function turn() {
  if (panel) close()
  let old = s.chapter,
    ev = s.event
  E.advance(s)
  save()
  tone(true)
  const fresh = s.log.filter((x) => x.turn === s.turn)
  if (speed && ((ev === null && s.event !== null) || old !== s.chapter)) pause()
  render()
  if (old !== s.chapter && s.chapter === E.goals.length) {
    open('flag')
    return
  }
  const news =
    fresh.find((x) => x.type === 'goal') ||
    fresh.find((x) => ['after', 'done', 'cuts'].includes(x.type))
  toast(news ? logEntry(news) : period(s.turn) + ' · ' + signed(s.last.net) + t(' Cr', ' কোটি'))
}
function replace(v) {
  ui.state = s = v
  ui.layer = 0
  select(12)
  expanded = false
  render()
  A.reset()
  save()
}
$('#upload').onchange = async (e) => {
  let f = e.target.files[0]
  if (!f) return
  e.target.value = ''
  try {
    if (f.size > 350000) throw Error()
    replace(E.restore(await f.text()))
    toast(t('Game loaded', 'খেলা খুলেছে'))
  } catch {
    close()
    toast(t('Invalid save file', 'সংরক্ষিত ফাইল সঠিক নয়'))
  }
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]')
  if (!el || el.disabled) return
  let [a, j] = el.dataset.act.split(':')
  j = +j
  if (!['sound', 'turn'].includes(a)) tone()
  if (a !== 'layers') menu = false
  if (renderers[a]) {
    if (['build', 'trade'].includes(a) && i >= 0) tab = i
    left()
    open(a)
    return
  }
  switch (a) {
    case 'lang':
      ui.bn = !bn
      store('language', ui.bn ? 'bn' : 'en')
      $('#note').classList.remove('show')
      break
    case 'size':
      large = !large
      store('size', large ? 'yes' : 'no')
      break
    case 'motion':
      ui.still = !ui.still
      store('still', ui.still ? 'yes' : 'no')
      break
    case 'lite':
      store('lite', ui.lite ? 'no' : 'yes')
      save()
      location.href = location.pathname
      return
    case 'sound':
      sound = !sound
      tone(true)
      break
    case 'expand':
      expanded = !expanded
      break
    case 'collapse':
      expanded = false
      ui.hidden = !ui.narrow
      break
    case 'uncollapse':
      ui.hidden = false
      break
    case 'prev':
    case 'next': {
      const group = i < 0 ? districts(true) : ids
      select(group[(group.indexOf(id) + (a === 'next' ? 1 : -1) + group.length) % group.length])
      return
    }
    case 'close':
      close()
      return
    case 'visit':
      select(j, true)
      return
    case 'map':
      ui.layer = 0
      expanded = false
      ui.hidden = false
      A.reset()
      break
    case 'plus':
      A.magnify(1.32)
      return
    case 'minus':
      A.magnify(0.76)
      return
    case 'focus':
      A.reset()
      return
    case 'layers':
      menu = !menu
      left()
      return
    case 'layer':
      ui.layer = j
      expanded = false
      break
    case 'turn':
      turn()
      return
    case 'play':
      if (speed) pause()
      else run(1)
      return
    case 'faster':
      run(speed === 2 ? 3 : speed === 3 ? 1 : 2)
      return
    case 'tab':
      tab = j
      open(panel)
      return
    case 'buy':
      if (E.build(s, tab, j)) {
        select(ids[tab])
        expanded = false
        toast(
          tr(projectTypes[j].title) +
            ' · ' +
            num(projectTypes[j].time) +
            t(projectTypes[j].time === 1 ? ' month' : ' months', ' মাস'),
        )
      }
      break
    case 'law':
      E.toggle(s, j)
      break
    case 'send':
      E.route(s, tab, j)
      ui.layer = 1
      break
    case 'showroutes':
      ui.layer = 1
      expanded = false
      close()
      A.reset()
      break
    case 'choose':
      if (E.decide(s, j)) {
        let item = s.log[0]
        select(ids[stories[item.id].place])
        expanded = false
        toast(logEntry(item))
      }
      break
    case 'supply':
    case 'partner':
      candidate = a === 'supply' ? j : id
      open('contract')
      return
    case 'sign':
      if (E.setPartner(s, candidate)) {
        select(12)
        expanded = false
        toast(logEntry(s.log[0]))
      }
      break
    case 'savegame': {
      const ok = store('slot', JSON.stringify(s))
      close()
      toast(ok ? t('Checkpoint saved', 'কপি সংরক্ষিত') : t('Use Download save', 'ফাইল নামান'))
      return
    }
    case 'load': {
      let v = load('slot')
      if (v) replace(v)
      return
    }
    case 'download': {
      let link = document.createElement('a')
      link.href = URL.createObjectURL(new Blob([JSON.stringify(s)], { type: 'application/json' }))
      link.download = 'Jonopod-' + s.turn + '.json'
      link.click()
      setTimeout(() => URL.revokeObjectURL(link.href), 1500)
      return
    }
    case 'upload':
      $('#upload').click()
      return
    case 'restart':
      replace(E.fresh())
      return
  }
  save()
  render()
  if (panel) open(panel, true)
})
document.addEventListener('keydown', (e) => {
  if (modal.open || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === ' ' && !e.target.closest('button')) {
    e.preventDefault()
    turn()
  }
  if (e.key === '+') A.magnify(1.32)
  if (e.key === '-') A.magnify(0.76)
  if (e.key === 'Escape') {
    expanded = false
    menu = false
    render()
  }
})
document.addEventListener('visibilitychange', () => {
  window.atlasPaused = document.hidden || modal.open
  if (document.hidden) pause()
})
function resize() {
  let narrow = matchMedia('(max-width: 850px), (max-height: 540px)').matches
  if (narrow !== ui.narrow) {
    expanded = false
    ui.hidden = false
    ui.narrow = narrow
  }
  render()
}
window.addEventListener('resize', resize)
resize()
A.boot(ui).catch((err) => {
  console.error(err)
  toast(t('Map failed to load. Refresh the page.', 'মানচিত্র আসেনি। আবার খুলুন।'))
})
