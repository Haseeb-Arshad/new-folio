/**
 * Photogram objects: things you would lay on cyanotype paper.
 * Every path lives in a 100×100 box and is drawn counter-clockwise so the
 * pieces union cleanly with the nonzero fill rule (holes run clockwise).
 */

export type ShapeKey = 'fern' | 'leaf' | 'daisy' | 'star' | 'key' | 'heart' | 'moon' | 'sprig'

export type Shape = {
  key: ShapeKey
  label: string
  d: string
  /** Colour of the real object, shown before the print is exposed. */
  color: string
  detail?: { d: string; color: string }
}

type P = { x: number; y: number }
const n = (v: number) => Math.round(v * 100) / 100

function lens(a: P, b: P, w: number) {
  const mx = (a.x + b.x) / 2
  const my = (a.y + b.y) / 2
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const nx = -dy / len
  const ny = dx / len
  return `M${n(a.x)} ${n(a.y)} Q${n(mx + nx * w * 2)} ${n(my + ny * w * 2)} ${n(b.x)} ${n(b.y)} Q${n(mx - nx * w * 2)} ${n(my - ny * w * 2)} ${n(a.x)} ${n(a.y)}Z`
}

function circle(cx: number, cy: number, r: number, hole = false) {
  const s = hole ? 1 : 0
  return `M${n(cx - r)} ${n(cy)} A${r} ${r} 0 1 ${s} ${n(cx + r)} ${n(cy)} A${r} ${r} 0 1 ${s} ${n(cx - r)} ${n(cy)}Z`
}

function ellipse(cx: number, cy: number, rx: number, ry: number, deg: number) {
  const t = (deg * Math.PI) / 180
  const ax = cx - Math.cos(t) * rx
  const ay = cy - Math.sin(t) * rx
  const bx = cx + Math.cos(t) * rx
  const by = cy + Math.sin(t) * rx
  return `M${n(ax)} ${n(ay)} A${rx} ${ry} ${n(deg)} 1 0 ${n(bx)} ${n(by)} A${rx} ${ry} ${n(deg)} 1 0 ${n(ax)} ${n(ay)}Z`
}

function rect(x: number, y: number, w: number, h: number) {
  return `M${x} ${y} V${y + h} H${x + w} V${y}Z`
}

/** A stroke of constant width along a polyline, as a filled outline. */
function ribbon(pts: P[], width: number) {
  const right: P[] = []
  const left: P[] = []
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)]
    const b = pts[Math.min(pts.length - 1, i + 1)]
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const rx = -(b.y - a.y) / len
    const ry = (b.x - a.x) / len
    right.push({ x: p.x + (rx * width) / 2, y: p.y + (ry * width) / 2 })
    left.push({ x: p.x - (rx * width) / 2, y: p.y - (ry * width) / 2 })
  })
  const all = [...right, ...left.reverse()]
  return 'M' + all.map((p) => `${n(p.x)} ${n(p.y)}`).join(' L') + 'Z'
}

function curve(a: P, b: P, bend: number, steps = 24) {
  const pts: P[] = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    pts.push({ x: a.x + (b.x - a.x) * t + Math.sin(t * Math.PI) * bend, y: a.y + (b.y - a.y) * t })
  }
  return pts
}

function along(pts: P[], t: number): P {
  const i = Math.min(pts.length - 2, Math.floor(t * (pts.length - 1)))
  const f = t * (pts.length - 1) - i
  return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * f, y: pts[i].y + (pts[i + 1].y - pts[i].y) * f }
}

function fern() {
  const rach = curve({ x: 50, y: 99 }, { x: 52, y: 3 }, 5)
  const parts = [ribbon(rach, 1.8)]
  const count = 15
  for (let i = 0; i < count; i++) {
    const t = 0.1 + (i / (count - 1)) * 0.84
    const p = along(rach, t)
    const side = i % 2 ? 1 : -1
    const len = 30 * Math.pow(1 - t, 0.7) * (0.72 + 0.28 * Math.min(1, t * 5))
    const ang = ((62 - t * 26) * Math.PI) / 180
    const tip = { x: p.x + side * Math.sin(ang) * len, y: p.y - Math.cos(ang) * len }
    parts.push(lens(p, tip, len * 0.16 + 0.5))
  }
  parts.push(lens(along(rach, 0.95), { x: 52, y: 1 }, 1.4))
  return parts.join('')
}

function daisy() {
  const cx = 50
  const cy = 38
  const parts = [ribbon(curve({ x: cx, y: cy + 8 }, { x: 44, y: 99 }, -5), 2.4), circle(cx, cy, 9)]
  const petals = 16
  for (let i = 0; i < petals; i++) {
    const deg = (i / petals) * 360
    const t = (deg * Math.PI) / 180
    parts.push(ellipse(cx + Math.cos(t) * 21, cy + Math.sin(t) * 21, 14, 4.4, deg))
  }
  return { d: parts.join(''), center: circle(cx, cy, 8.4) }
}

function star() {
  const pts: string[] = []
  for (let k = 0; k < 10; k++) {
    const t = ((-90 - k * 36) * Math.PI) / 180
    const r = k % 2 ? 19 : 46
    pts.push(`${n(50 + Math.cos(t) * r)} ${n(53 + Math.sin(t) * r)}`)
  }
  return 'M' + pts.join(' L') + 'Z'
}

function sprig() {
  const stem = curve({ x: 54, y: 99 }, { x: 46, y: 8 }, -7)
  const parts = [ribbon(stem, 1.8)]
  const leaves = 9
  for (let i = 0; i < leaves; i++) {
    const t = 0.16 + (i / (leaves - 1)) * 0.74
    const p = along(stem, t)
    const side = i % 2 ? 1 : -1
    const deg = side > 0 ? -40 : 220
    const rad = (deg * Math.PI) / 180
    parts.push(ellipse(p.x + Math.cos(rad) * 7.5, p.y + Math.sin(rad) * 7.5, 7.5, 4.2, deg))
  }
  parts.push(ellipse(46.5, 5.5, 5, 3.4, -80))
  return parts.join('')
}

const daisyParts = daisy()

export const shapes: Shape[] = [
  { key: 'fern', label: 'Fern', d: fern(), color: '#4f7a3a' },
  {
    key: 'leaf',
    label: 'Leaf',
    d: `M50 6 C28 22 20 54 50 94 C80 54 72 22 50 6Z` + rect(48.9, 88, 2.2, 11),
    color: '#5e8c4a',
    detail: { d: ribbon(curve({ x: 50, y: 90 }, { x: 50, y: 16 }, 0, 6), 1.1), color: '#3f6531' },
  },
  { key: 'daisy', label: 'Daisy', d: daisyParts.d, color: '#f4f1ea', detail: { d: daisyParts.center, color: '#e8b04b' } },
  { key: 'star', label: 'Star', d: star(), color: '#f2c94c' },
  {
    key: 'key',
    label: 'Key',
    d: circle(28, 50, 17) + circle(28, 50, 7, true) + rect(43, 46, 50, 8) + rect(76, 54, 6, 10) + rect(86, 54, 6, 7),
    color: '#b8913a',
  },
  {
    key: 'heart',
    label: 'Heart',
    d: 'M50 88 C18 66 6 44 18 28 C28 15 46 18 50 32 C54 18 72 15 82 28 C94 44 82 66 50 88Z',
    color: '#d9534f',
  },
  { key: 'moon', label: 'Moon', d: 'M50 10 A40 40 0 0 0 50 90 A56 56 0 0 1 50 10Z', color: '#b9bdc7' },
  { key: 'sprig', label: 'Sprig', d: sprig(), color: '#7a8f4e' },
]

export const shapeByKey = Object.fromEntries(shapes.map((s) => [s.key, s])) as Record<ShapeKey, Shape>
