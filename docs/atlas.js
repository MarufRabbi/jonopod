import { names, ids, profiles } from './data.js'
import { season, budget, hazard } from './engine.js'
import { icon } from './icons.js'
const $ = (s) => document.querySelector(s)
const root = $('#scape'),
  canvas = $('#flat'),
  gl = $('#godot'),
  l = $('#labels')
const ctx = canvas.getContext('2d')
let width = 0,
  height = 0,
  factor = 1,
  scale = 1,
  dx = 0,
  dy = 0,
  zoom = 1,
  x,
  y,
  z,
  hover = -1,
  ui,
  geo,
  paths,
  land,
  objects,
  ready = false
const pointers = new Map()
const lim = (v, a, b) => Math.max(a, Math.min(b, v))
const img = async (src) => {
  let a = new Image()
  a.src = src
  await a.decode()
  return a
}
export const layers = [
  ['map', ['Atlas', 'মানচিত্র']],
  ['road', ['Transport', 'পরিবহন'], 'access'],
  ['coin', ['Economy', 'অর্থনীতি'], 'income'],
  ['people', ['Population', 'জনসংখ্যা'], 'pop'],
  ['risk', ['Hazards', 'ঝুঁকি'], 'risk'],
  ['leaf', ['Environment', 'পরিবেশ'], 'nature'],
  ['lotus', ['Culture', 'সংস্কৃতি'], 'culture'],
]
export let renderer = 'Canvas'
export async function boot(state) {
  ui = state
  const offline = window.jonopodOffline
  const [map, places, geometry] = await Promise.all([
    img(offline?.terrain ?? 'art/map.webp'),
    img(offline?.sprite ?? 'art/places.webp'),
    offline?.atlas ?? fetch('atlas.json').then((r) => r.json()),
  ])
  geo = geometry
  land = map
  objects = places
  paths = geo.regions.map((d) => {
    let p = new Path2D()
    for (let ring of d.p) {
      p.moveTo(...ring[0])
      for (let [a, b] of ring) p.lineTo(a, b)
      p.closePath()
    }
    return p
  })
  new ResizeObserver(() => resize()).observe(root)
  resize()
  gestures()
  if (!state.lite) godot().catch((err) => console.warn('Using Canvas', err))
}
async function godot() {
  if (!document.createElement('canvas').getContext('webgl2')) return
  const load = (src) => fetch(src).then((r) => r.arrayBuffer())
  const script = document.createElement('script')
  const promise = new Promise((ok, fail) => {
    script.onload = ok
    script.onerror = fail
  })
  script.src = 'godot.js'
  document.head.appendChild(script)
  const [a, b] = await Promise.all([load('art/map.webp'), load('art/places.webp'), promise])
  window.atlasRegions = JSON.stringify(geo)
  window.atlasTerrain = new Uint8Array(a)
  window.atlasPlaces = new Uint8Array(b)
  const engine = new Engine({
    canvas: gl,
    canvasResizePolicy: 0,
    executable: 'godot',
    focusCanvas: false,
    unloadAfterInit: true,
    onExit: () => {
      ready = false
      root.classList.remove('live')
      renderer = 'Canvas'
      draw()
    },
  })
  await engine.startGame()
  let count = 0
  const id = setInterval(() => {
    if (window.atlasLive) {
      ready = true
      renderer = 'Godot 4.7.2'
      clearInterval(id)
      root.classList.add('live')
      window.atlasTerrain = window.atlasPlaces = window.atlasRegions = null
    } else if (++count > 200) clearInterval(id)
  }, 50)
  gl.addEventListener('webglcontextlost', () => {
    ready = false
    root.classList.remove('live')
    renderer = 'Canvas'
    draw()
  })
}
function resize() {
  const prev = scale
  width = root.clientWidth
  height = root.clientHeight
  factor = Math.min(devicePixelRatio, 1.65, 3960 / width)
  centre()
  dx *= scale / prev
  dy *= scale / prev
  for (let cv of [canvas, gl]) {
    cv.width = Math.round(width * factor)
    cv.height = Math.round(height * factor)
  }
  draw()
}
export function reset() {
  zoom = 1
  dx = dy = 0
  draw()
}
export function follow(id) {
  if (!geo) return
  if (zoom <= 1.001) reset()
  else focus(id)
}
export function focus(id) {
  if (!geo) return
  let pt = profiles[ids.indexOf(id)]?.xy || geo.regions[id].xy
  zoom = Math.max(1.55, zoom)
  dx = (1800 - pt[0]) * scale * zoom
  dy = (900 - pt[1]) * scale * zoom
  draw()
}
export function magnify(f, cx, cy) {
  let mult = lim(zoom * f, 1, 5) / zoom
  const center = centre()
  dx = dx * mult + (cx === undefined ? 0 : (cx - center[0]) * (1 - mult))
  dy = dy * mult + (cy === undefined ? 0 : (cy - center[1]) * (1 - mult))
  zoom *= mult
  if (zoom <= 1.0001) reset()
  else draw()
}
function centre() {
  let right = ui.narrow || ui.hidden ? 0 : $('#card').offsetWidth + 14
  let left = ui.narrow ? 6 : 70
  let low = ui.narrow && !ui.hidden ? 70 : 0
  let area = width - left - right
  scale = Math.min((height - low) / 1655, area / 1520)
  return [left + area * 0.5, (height - low) * 0.505]
}
function measure() {
  const [cx, cy] = centre()
  z = scale * zoom
  const roomX = width < 740 ? width * 0.17 : width * 0.13
  dx = lim(dx, -650 * z - roomX, 650 * z + roomX)
  dy = lim(dy, -720 * z - height * 0.18, 720 * z + height * 0.18)
  x = cx + dx
  y = cy + dy
}
const xy = ([a, b]) => [x + (a - 1800) * z, y + (b - 900) * z]
function values() {
  const { state: s, layer } = ui
  if (!layer) return []
  const k = layers[layer][2]
  return s.towns.map((d, i) =>
    k === 'risk' ? hazard(s, i) : k === 'income' ? budget(s).income[i] : k === 'pop' ? d.pop : d[k],
  )
}
export const hues = ['#ac563d', '#e1a833', '#317864']
export function bands(k, v) {
  const [a, b] = { income: [18, 25], pop: [40, 90], risk: [25, 45] }[k] || [50, 65]
  return k === 'risk' ? (v >= b ? 0 : v >= a ? 1 : 2) : v >= b ? 2 : v >= a ? 1 : 0
}
export function draw() {
  if (!geo || !width) return
  measure()
  const { state: s, active, layer, still } = ui,
    vals = values(),
    k = layers[layer][2]
  const overlay = vals.map((v, i) => [ids[i], hues[bands(k, v)] + 'ae'])
  const routes = layer === 1 ? s.routes : []
  const camera = {
    x,
    y,
    z,
    w: width,
    h: height,
    active,
    hover,
    still,
    season: season(s),
    overlay,
    routes,
  }
  window.atlasCamera = JSON.stringify(camera)
  window.atlasRevision = (window.atlasRevision || 0) + 1
  if (!ready) {
    ctx.setTransform(factor, 0, 0, factor, 0, 0)
    ctx.clearRect(0, 0, width, height)
    ctx.save()
    ctx.translate(x - 1800 * z, y - 900 * z)
    ctx.scale(z, z)
    const X = [-6000, -1150, -150, 390, 3210, 3750, 4750, 9600],
      Y = [-3800, -400, 2200, 5600],
      U = [0, 40, 230, 590, 3410, 3770, 3960, 4000],
      V = [0, 100, 2700, 2800]
    for (let a = 0; a < X.length - 1; a++)
      for (let b = 0; b < 3; b++) {
        ctx.drawImage(
          land,
          U[a],
          V[b],
          U[a + 1] - U[a],
          V[b + 1] - V[b],
          X[a],
          Y[b],
          X[a + 1] - X[a] + 1,
          Y[b + 1] - Y[b] + 1,
        )
      }
    function mark(idx, color, stroke, line = 2) {
      if (idx < 0) return
      ctx.fillStyle = color
      ctx.fill(paths[idx])
      ctx.lineWidth = line / z
      ctx.strokeStyle = stroke
      ctx.stroke(paths[idx])
    }
    for (const [i, c] of overlay) mark(i, c, '#f9edbb')
    mark(hover, '#ffefb657', '#fff3c4')
    mark(active, '#ffd45d70', '#603d25', 5)
    mark(active, 'transparent', '#ffdb78', 2.75)
    routes.forEach((j, i) => {
      let [u, v] = profiles[i].xy,
        [a, b] = profiles[j].xy
      ctx.beginPath()
      ctx.moveTo(u, v)
      ctx.quadraticCurveTo((a + u) / 2 + (b - v) * 0.3, (b + v) / 2 - (a - u) * 0.3, a, b)
      ctx.strokeStyle = '#183c38'
      ctx.lineWidth = 5 / z
      ctx.stroke()
      ctx.setLineDash([7 / z, 6 / z])
      ctx.lineWidth = 2.5 / z
      ctx.strokeStyle = '#fff2af'
      ctx.stroke()
      ctx.setLineDash([])
    })
    for (let [i, a, b, w] of [
      [6, 1690, 1595, 93],
      [7, 2012, 1554, 76],
      [8, 1348, 1650, 65],
    ]) {
      let size = w * lim(0.54 / z, 0.6, 1.45)
      ctx.drawImage(
        objects,
        (i % 3) * 240 + 3,
        482,
        234,
        237,
        a - size / 2,
        b - size / 2,
        size,
        size,
      )
    }
    ctx.restore()
  }
  labels(vals)
}
const ambient = [
  [854, 764, 'INDIA', 'ভারত', 'country'],
  [2000, 367, 'MEGHALAYA', 'মেঘালয়', 'country minor'],
  [2158, 892, 'TRIPURA', 'ত্রিপুরা', 'country minor'],
  [2700, 1510, 'MYANMAR', 'মিয়ানমার', 'country'],
  [1785, 1465, 'Bay of Bengal', 'বঙ্গোপসাগর', 'sea'],
  [1571, 621, 'Jamuna', 'যমুনা', 'river', -82],
  [1506, 903, 'Padma', 'পদ্মা', 'river', 12],
  [1945, 1060, 'Meghna', 'মেঘনা', 'river', 59],
  [2080, 688, 'Surma', 'সুরমা', 'river', -4],
]
function labels(vals) {
  let html = '',
    bn = ui.bn ? 1 : 0
  const put = (pt, body, cl, attr = '', extra = '') => {
    let [a, b] = xy(pt)
    if (a < -130 || b < -90 || a > width + 130 || b > height + 100) return
    const tag = attr ? 'button' : 'span'
    html += `<${tag} ${attr} class="${cl}" style="left:${a}px;top:${b}px;${extra}">${body}</${tag}>`
  }
  for (let [a, b, en, bd, c, rot = 0] of ambient) {
    if (
      (z < 0.45 && en === 'Surma') ||
      (z < 0.42 && en === 'Meghna') ||
      (z < 0.37 && en === 'TRIPURA') ||
      (z < 0.31 && c.includes('river')) ||
      (z < 0.25 && c.includes('minor'))
    )
      continue
    put([a, b], bn ? bd : en, 'ambient ' + c, '', `--rot:${rot}deg`)
  }
  let ix = [55, 38, 3]
  if (z > 0.48) ix.push(5, 10, 11, 13, 21, 50, 62)
  if (z > 0.83)
    ix.push(...geo.regions.map((_, i) => i).filter((i) => !ids.includes(i) && !ix.includes(i)))
  const taken = profiles.map((p) => [...xy(p.xy), ui.narrow ? 54 : 76, ui.narrow ? 47 : 60])
  for (let id of ix) {
    if (id === ui.active) continue
    let pt = { 55: [1485, 355], 38: [1846, 550], 3: [1796, 1160] }[id] || geo.regions[id].xy
    const [a, b] = xy(pt)
    if (taken.some(([u, v, w, h]) => Math.abs(u - a) < w && Math.abs(v - b) < h)) continue
    taken.push([a, b, ui.bn ? 60 : 76, 23])
    put(pt, names[id][bn], 'small-town', `data-id="${id}"`)
  }
  const size = lim(z * 170, ui.narrow ? 43 : 58, 87)
  for (let i of [4, 3, 2, 1, 0]) {
    const id = ids[i],
      selected = ui.active === id
    let badge = ui.layer
      ? `<b style="background:${hues[bands(layers[ui.layer][2], vals[i])]}">${ui.num(Math.round(vals[i]))}</b>`
      : ''
    const issue = ui.state.towns[i].storm ? `<i class="warning">${icon('risk')}</i>` : ''
    put(
      profiles[i].xy,
      `<span class="place" style="background-position:${(i % 3) * 50}% ${Math.floor(i / 3) * 50}%"></span><strong>${names[id][bn]}${badge}</strong>${issue}`,
      'town ' + (selected ? 'current' : ''),
      `data-id="${id}" aria-pressed="${selected}"`,
      `--s:${(size + (selected ? 12 : 0)) * (ui.layer ? 0.74 : 1)}px`,
    )
  }
  const labelId = hover !== -1 && !ids.includes(hover) ? hover : ui.active
  if (!ids.includes(labelId)) {
    let [a, b] = xy(geo.regions[labelId].xy)
    const pad = Math.min(width * 0.46, 16 + names[labelId][bn].length * 5)
    if (a >= 0 && a <= width && b >= 0 && b <= height) {
      const left = lim(a, pad, width - pad),
        top = lim(b, 18, height - 18)
      html += `<span class="hint" style="left:${left}px;top:${top}px">${names[labelId][bn]}</span>`
    }
  }
  l.innerHTML = html
}
function hit(a, b) {
  const u = (a - x) / z + 1800,
    v = (b - y) / z + 900
  ctx.save()
  ctx.resetTransform()
  let id = paths.findIndex((p) => ctx.isPointInPath(p, u, v))
  ctx.restore()
  return id
}
function gestures() {
  let sx, sy, drag, chosen, lastPinch
  const dist = () => {
    let [[a, b], [c, d]] = [...pointers.values()]
    return Math.hypot(a - c, b - d)
  }
  root.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    const node = e.target.closest('button[data-id]')
    chosen = node ? +node.dataset.id : null
    sx = e.clientX
    sy = e.clientY
    root.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId, [sx, sy])
    drag = pointers.size > 1
    if (drag) lastPinch = dist()
  })
  root.addEventListener('pointermove', (e) => {
    let a = e.clientX,
      b = e.clientY
    if (!pointers.has(e.pointerId)) {
      if (e.pointerType !== 'mouse' || document.querySelector('dialog').open) return
      const id = e.target.closest('button[data-id]') ? -1 : hit(a, b - root.offsetTop)
      root.style.cursor = id < 0 ? 'grab' : 'pointer'
      if (hover !== id) {
        hover = id
        draw()
      }
      return
    }
    let [u, v] = pointers.get(e.pointerId)
    pointers.set(e.pointerId, [a, b])
    if (pointers.size > 1) {
      let newD = dist()
      magnify(newD / Math.max(1, lastPinch))
      lastPinch = newD
      return
    }
    if (!drag && Math.hypot(a - sx, b - sy) > 5) drag = true
    if (drag) {
      dx += a - u
      dy += b - v
      draw()
    }
  })
  root.addEventListener('pointerup', (e) => {
    if (!pointers.has(e.pointerId)) return
    pointers.delete(e.pointerId)
    if (!drag) {
      const id = chosen ?? hit(e.clientX, e.clientY - root.offsetTop)
      if (id !== -1) ui.select(id)
    }
  })
  root.addEventListener('pointercancel', (e) => pointers.delete(e.pointerId))
  root.addEventListener('pointerleave', () => {
    hover = -1
    draw()
  })
  root.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault()
      magnify(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY - root.offsetTop)
    },
    { passive: false },
  )
  root.addEventListener('click', (e) => {
    if (e.detail === 0 && e.target.closest('[data-id]'))
      ui.select(+e.target.closest('[data-id]').dataset.id)
  })
}
