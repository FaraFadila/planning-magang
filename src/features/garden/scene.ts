// Taman sakura + kucing, dipindahkan dari planner-kucing-demo.html.
// Digambar di <canvas> supaya ringan: latar dilukis sekali, lalu hanya
// kucing, bunga, dan kelopak yang digambar ulang (maks. 30 fps).

export interface GardenFlower {
  id: string
  /** true = bunga mekar (tugas selesai minggu ini), false = kuncup (tugas hari ini yang belum selesai) */
  bloom: boolean
}

type Coat = { b: string; m: 'calico' | 'tabby' | 'plain' | 'tux' | 'point' | 'cow'; a?: string; d?: string; tail: string; belly?: string; scarf?: string }
type Cat = { c: Coat; i: number; u: number; v: number; x: number; y: number; f: number; ph: number; sit: number; wait: number; hop: number; walk: boolean; tx: number; ty: number }
type Bit = { x: number; y: number; vx: number; vy: number; l: number; r: number }
type Petal = { x: number; y: number; r: number; o: number }

const LINE = '#8c6660'
const TAU = Math.PI * 2
const MAX_FLOWERS = 40
const FLOWER_COLORS = ['#ff9db5', '#fff3b8', '#c9b6f0', '#ffb98f', '#ffffff']
const rng = (s: number) => () => ((s = (Math.imul(s ^ (s >>> 15), 1 | s) + 0x6d2b79f5) | 0), ((s ^ (s >>> 14)) >>> 0) / 4294967296)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))

const COATS: Coat[] = [
  { b: '#fffaf4', m: 'calico', a: '#f3b069', d: '#75605c', tail: '#f3b069' },
  { b: '#f8c07e', m: 'tabby', a: '#dd8f48', tail: '#f8c07e', belly: '#fff4e2' },
  { b: '#c9c4c8', m: 'tabby', a: '#96909a', tail: '#c9c4c8', belly: '#fbf8f8' },
  { b: '#fffdfb', m: 'plain', tail: '#fffdfb', scarf: '#8fc1e3' },
  { b: '#7d6d72', m: 'tux', a: '#fffaf6', tail: '#7d6d72', scarf: '#f28ba4' },
  { b: '#fbeedd', m: 'point', a: '#b58f7c', tail: '#b58f7c' },
  { b: '#fffaf4', m: 'cow', a: '#f6bd7a', d: '#f6bd7a', tail: '#f6bd7a' },
]

function sakura(c: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number, col: string) {
  c.save()
  c.translate(x, y)
  c.rotate(rot)
  c.fillStyle = col
  c.strokeStyle = '#dd8ba0'
  c.lineWidth = Math.max(0.7, r * 0.11)
  for (let i = 0; i < 5; i++) {
    c.rotate(TAU / 5)
    c.beginPath()
    c.moveTo(0, 0)
    c.bezierCurveTo(-r * 0.75, -r * 0.45, -r * 0.5, -r * 1.05, -r * 0.1, -r)
    c.lineTo(0, -r * 0.86)
    c.lineTo(r * 0.1, -r)
    c.bezierCurveTo(r * 0.5, -r * 1.05, r * 0.75, -r * 0.45, 0, 0)
    c.fill()
    c.stroke()
  }
  c.fillStyle = '#e8718f'
  c.beginPath()
  c.arc(0, 0, r * 0.2, 0, TAU)
  c.fill()
  c.restore()
}

/** Gabungan lingkaran dengan satu garis luar. */
function puffs(c: CanvasRenderingContext2D, pts: number[][], fill: string, stroke?: string, lw = 0) {
  if (stroke) {
    c.fillStyle = stroke
    pts.forEach((p) => { c.beginPath(); c.arc(p[0], p[1], p[2] + lw, 0, TAU); c.fill() })
  }
  c.fillStyle = fill
  pts.forEach((p) => { c.beginPath(); c.arc(p[0], p[1], p[2], 0, TAU); c.fill() })
}

export class GardenScene {
  private g: CanvasRenderingContext2D
  private W = 0
  private H = 0
  private S = 1
  private dpr = 1
  private T = 0
  private bg: HTMLCanvasElement | null = null
  private cats: Cat[]
  private ptr = { on: false, x: 0, y: 0 }
  private flowers: GardenFlower[] = []
  private bloom = new Map<string, number>()
  private petals: Petal[] = []
  private bits: Bit[] = []
  private visible = true
  private last = 0
  private raf = 0
  private calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  private cleanup: (() => void)[] = []

  private cv: HTMLCanvasElement

  constructor(cv: HTMLCanvasElement, host: HTMLElement) {
    this.cv = cv
    this.g = cv.getContext('2d')!
    this.cats = COATS.map((c, i) => ({ c, i, u: (i + 0.7) / 8, v: [0.35, 0.8, 0.15, 0.6, 0.95, 0.3, 0.7][i], x: 0, y: 0, f: i % 2 ? 1 : -1, ph: i, sit: 2 + i, wait: 1 + i * 0.8, hop: 0, walk: false, tx: 0, ty: 0 }))

    const setPtr = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect()
      this.ptr.on = true
      this.ptr.x = e.clientX - r.left
      this.ptr.y = e.clientY - r.top
    }
    const onDown = (e: PointerEvent) => {
      setPtr(e)
      this.cats.forEach((c) => { if (Math.hypot(c.x - this.ptr.x, c.y - 20 * this.S - this.ptr.y) < 36 * this.S) c.hop = 0.45 })
      if (this.calm) this.draw()
    }
    const onLeave = () => {
      this.ptr.on = false
      this.cats.forEach((c, i) => { c.wait = 1 + i; c.tx = c.x; c.ty = c.y })
    }
    host.addEventListener('pointermove', setPtr)
    host.addEventListener('pointerdown', onDown)
    host.addEventListener('pointerleave', onLeave)
    const ro = new ResizeObserver(() => this.resize())
    ro.observe(cv)
    const io = new IntersectionObserver((e) => (this.visible = e[0].isIntersecting))
    io.observe(cv)
    this.cleanup.push(() => {
      host.removeEventListener('pointermove', setPtr)
      host.removeEventListener('pointerdown', onDown)
      host.removeEventListener('pointerleave', onLeave)
      ro.disconnect()
      io.disconnect()
    })
    this.resize()
    if (this.calm) { this.petals = []; this.cats.forEach((c) => (c.sit = 3)); this.draw() }
    else this.raf = requestAnimationFrame(this.loop)
  }

  destroy() {
    cancelAnimationFrame(this.raf)
    this.cleanup.forEach((f) => f())
  }

  setFlowers(list: GardenFlower[]) {
    this.flowers = list.slice(0, MAX_FLOWERS)
    for (const f of this.flowers) if (!this.bloom.has(f.id)) this.bloom.set(f.id, f.bloom ? 1 : 0)
    if (this.calm) { this.flowers.forEach((f) => this.bloom.set(f.id, f.bloom ? 1 : 0)); this.draw() }
  }

  /** Kelopak berhamburan + kucing melompat saat tugas selesai. */
  celebrate(id: string) {
    if (this.calm) return
    const i = this.flowers.findIndex((f) => f.id === id)
    if (i < 0) return
    const [x, y] = this.spot(i)
    const S = this.S
    for (let n = 0; n < 16; n++) {
      const a = Math.random() * TAU, v = (40 + Math.random() * 70) * S
      this.bits.push({ x, y: y - 30 * S, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50 * S, l: 1.3, r: Math.random() * 6 })
    }
    this.cats.forEach((c, n) => { c.hop = 0.45 + n * 0.05; c.sit = 0 })
  }

  private loop = (t: number) => {
    this.raf = requestAnimationFrame(this.loop)
    if (!this.visible || document.hidden || t - this.last < 31) return
    const dt = Math.min(0.05, (t - this.last) / 1000)
    this.last = t
    this.step(dt)
    this.draw()
  }

  private yMin = () => this.H * 0.68
  private yMax = () => this.H * 0.96
  private xMax = () => this.W - 100 * this.S

  /** Posisi bunga ke-i di rumput depan (sebar pakai rasio emas). */
  private spot(i: number): [number, number] {
    return [lerp(0.05, 0.8, (i * 0.382 + 0.09) % 1) * this.W, lerp(this.H * 0.71, this.H * 0.965, (i * 0.618 + 0.35) % 1)]
  }

  private resize() {
    const r = this.cv.getBoundingClientRect(), ow = this.W, oh = this.H
    if (!r.width || (r.width === this.W && r.height === this.H)) return
    this.W = r.width
    this.H = r.height
    this.S = this.H / 350
    if (this.W < 600) this.S *= 0.86
    this.dpr = Math.min(2, devicePixelRatio || 1)
    this.cv.width = this.W * this.dpr
    this.cv.height = this.H * this.dpr
    this.paintBackground()
    this.cats.forEach((a) => {
      if (ow) { a.x *= this.W / ow; a.y *= this.H / oh }
      else { a.x = lerp(30 * this.S, this.xMax(), a.u); a.y = lerp(this.yMin(), this.yMax(), a.v) }
      a.tx = a.x
      a.ty = a.y
    })
    this.petals = this.calm ? [] : Array.from({ length: Math.round(clamp(this.W / 45, 9, 26)) }, (_, i) => ({ x: Math.random() * this.W, y: Math.random() * this.H, r: 3 + Math.random() * 2.6, o: i }))
    this.draw()
  }

  private paintBackground() {
    const { W, H, S, dpr } = this
    const bg = document.createElement('canvas')
    bg.width = W * dpr
    bg.height = H * dpr
    const c = bg.getContext('2d')!
    c.scale(dpr, dpr)
    c.lineJoin = c.lineCap = 'round'
    const R = rng(11), hz = H * 0.47, sh = H * 0.6
    let q = c.createLinearGradient(0, 0, 0, hz)
    q.addColorStop(0, '#c9e6f8'); q.addColorStop(1, '#fdf1f3')
    c.fillStyle = q
    c.fillRect(0, 0, W, hz + 2)
    for (let x = -30 * S; x < W + 60 * S; x += 150 * S) {
      const y = hz - 34 * S - R() * 16 * S, p: number[][] = []
      for (let i = 0; i < 5; i++) p.push([x + i * 26 * S, y + Math.abs(i - 2) * 7 * S, (24 - Math.abs(i - 2) * 4 + R() * 6) * S])
      puffs(c, p, '#ffffff')
    }
    ;([['#cbe7b4', 34, 190, 0.4], ['#b2d998', 20, 130, 2.1]] as const).forEach(([f, a, l, o]) => {
      c.beginPath()
      c.moveTo(-5, hz + 6)
      for (let x = -5; x <= W + 5; x += 6) c.lineTo(x, hz - (a * 0.55 + a * 0.6 * Math.sin(x / (l * S) + o)) * S)
      c.lineTo(W + 5, hz + 6)
      c.closePath()
      c.fillStyle = f; c.fill()
      c.strokeStyle = '#8db876'; c.lineWidth = 1.2; c.stroke()
    })
    for (let x = 0; x < W; x += (20 + R() * 26) * S) {
      if (R() < 0.13) {
        const w = 24 * S, y = hz + 2 * S
        c.lineWidth = 1.2; c.strokeStyle = LINE; c.fillStyle = '#fffaf3'
        c.fillRect(x, y - 13 * S, w, 13 * S); c.strokeRect(x, y - 13 * S, w, 13 * S)
        c.beginPath(); c.moveTo(x - 4 * S, y - 13 * S); c.lineTo(x + 4 * S, y - 23 * S); c.lineTo(x + w - 4 * S, y - 23 * S); c.lineTo(x + w + 4 * S, y - 13 * S); c.closePath()
        c.fillStyle = R() < 0.5 ? '#ec9a9a' : '#92bfe0'; c.fill(); c.stroke()
        c.fillStyle = '#9ccbe4'; c.fillRect(x + 5 * S, y - 9 * S, 5 * S, 5 * S); c.fillRect(x + 14 * S, y - 9 * S, 5 * S, 5 * S)
        x += 20 * S
      } else {
        const r = (8 + R() * 6) * S, k = R() < 0.5
        puffs(c, [[x, hz - r * 0.6, r], [x + r * 0.9, hz - r * 0.35, r * 0.75], [x - r * 0.9, hz - r * 0.35, r * 0.7]], k ? '#f9c3cf' : '#a8d28c', k ? '#df93a5' : '#7fae68', 1)
      }
    }
    q = c.createLinearGradient(0, hz, 0, sh)
    q.addColorStop(0, '#aedaf0'); q.addColorStop(1, '#d8f0fa')
    c.fillStyle = q
    c.fillRect(0, hz, W, sh - hz + 20 * S)
    c.strokeStyle = '#ffffffcc'; c.lineWidth = 2 * S
    for (let i = 0; i < W / 26; i++) { const x = R() * W, y = lerp(hz + 6 * S, sh - 2 * S, R()); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (10 + R() * 26) * S, y); c.stroke() }
    c.beginPath(); c.moveTo(-5, H + 5); c.lineTo(-5, sh)
    for (let x = -5; x <= W + 5; x += 8) c.lineTo(x, sh + Math.sin(x / (70 * S)) * 4 * S + Math.sin(x / (23 * S)) * 1.6 * S)
    c.lineTo(W + 5, H + 5); c.closePath()
    c.fillStyle = '#cfe8ac'; c.fill(); c.strokeStyle = '#8db876'; c.lineWidth = 1.6; c.stroke()
    // hamparan kelopak
    c.save(); c.clip()
    for (let i = 0; i < W / (95 * S); i++) {
      const x = R() * W, y = lerp(sh + 22 * S, H, R()), r = (36 + R() * 56) * S
      c.fillStyle = i % 3 ? '#f9d0d9' : '#fbdde3'
      c.beginPath()
      for (let a = 0; a <= TAU; a += 0.2) { const k = 1 + 0.16 * Math.sin(a * 5 + i) + 0.1 * Math.sin(a * 3 + i * 2); c.lineTo(x + Math.cos(a) * r * k, y + Math.sin(a) * r * 0.27 * k) }
      c.fill()
    }
    c.restore()
    c.strokeStyle = '#97c275'; c.lineWidth = 1.5 * S
    for (let i = 0; i < W / 15; i++) { const x = R() * W, y = lerp(sh + 10 * S, H, R()); c.beginPath(); c.moveTo(x - 3 * S, y - 5 * S); c.lineTo(x, y); c.lineTo(x + 3 * S, y - 6 * S); c.stroke() }
    // pohon sakura di kanan
    const X = (u: number) => W - u * S, Y = (v: number) => v * S, reach = Math.min(1, (W * (W < 600 ? 0.36 : 0.5)) / (430 * S))
    const br = [[46, 82, 180, 26, 330, 58, 8], [46, 50, 200, 4, 430, 22, 7], [46, 122, 130, 84, 205, 108, 6]]
    const at = (b: number[], t: number): [number, number] => { const u = 1 - t, k = reach; return [X(u * u * b[0] + 2 * u * t * b[2] * k + t * t * b[4] * k), Y(u * u * b[1] + 2 * u * t * b[3] + t * t * b[5])] }
    const cl: number[][] = []
    br.forEach((b) => { for (let t = 0.05; t <= 1; t += 0.085) { const p = at(b, t); for (let j = 0; j < 3; j++) cl.push([p[0] + (R() - 0.5) * 44 * S, p[1] + (R() - 0.62) * 34 * S, (13 + R() * 13) * S * (1 - t * 0.3)]) } })
    for (let i = 0; i < 16; i++) cl.push([X(R() * 150 - 10), Y(R() * 50 - 12), (20 + R() * 16) * S])
    puffs(c, cl, '#fbcbd6', '#e79fb1', 1.3)
    c.fillStyle = '#fde0e6'
    cl.forEach((p, i) => { if (i % 2) { c.beginPath(); c.arc(p[0] - p[2] * 0.2, p[1] - p[2] * 0.25, p[2] * 0.5, 0, TAU); c.fill() } })
    ;([['#71504c', 2.6], ['#a98078', 0]] as const).forEach(([s, e]) => br.forEach((b) => {
      for (let i = 0; i < 14; i++) { const a = at(b, i / 14), z = at(b, (i + 1) / 14); c.strokeStyle = s; c.lineWidth = (lerp(b[6], 2, i / 14) + e) * S; c.beginPath(); c.moveTo(...a); c.lineTo(...z); c.stroke() }
    }))
    c.beginPath(); c.moveTo(X(92), sh + 44 * S); c.bezierCurveTo(X(62), sh + 10 * S, X(70), Y(130), X(78), Y(-10)); c.lineTo(X(18), Y(-10)); c.bezierCurveTo(X(24), Y(130), X(26), sh, X(-14), sh + 46 * S); c.bezierCurveTo(X(20), sh + 36 * S, X(60), sh + 38 * S, X(92), sh + 44 * S); c.closePath()
    c.fillStyle = '#a98078'; c.fill(); c.strokeStyle = '#71504c'; c.lineWidth = 2 * S; c.stroke()
    c.strokeStyle = '#8f6962'; c.lineWidth = 1.6 * S
    ;[[50, 70, 54, 150], [40, 120, 36, 190], [60, 150, 58, 205]].forEach((l) => { c.beginPath(); c.moveTo(X(l[0]), Y(l[1])); c.quadraticCurveTo(X(l[0] + 4), Y((l[1] + l[3]) / 2), X(l[2]), Y(l[3])); c.stroke() })
    puffs(c, cl.slice(-16), '#fbcbd6', '#e79fb1', 1.3)
    cl.forEach((p, i) => {
      if (R() < 0.78) sakura(c, p[0] + (R() - 0.5) * p[2], p[1] + (R() - 0.5) * p[2], (6 + R() * 4.5) * S, R() * 6, i % 3 ? '#fff1f4' : '#fbb9c8')
      if (R() < 0.16) { c.save(); c.translate(p[0], p[1] + p[2] * 0.8); c.rotate(R() * 3); c.fillStyle = '#9dcf77'; c.strokeStyle = '#6b9a4d'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, 7 * S, 3 * S, 0, 0, TAU); c.fill(); c.stroke(); c.restore() }
    })
    this.bg = bg
  }

  /* ---------- kucing ---------- */
  private el(x: number, y: number, a: number, b: number) { this.g.beginPath(); this.g.ellipse(x, y, a, b, 0, 0, TAU) }
  private fs(f: string) { const g = this.g; g.fillStyle = f; g.fill(); g.strokeStyle = LINE; g.lineWidth = 1.7; g.stroke() }
  /** Isi, pola di dalam bentuk, lalu garis luar. */
  private inked(path: () => void, fill: string, pattern: () => void) {
    const g = this.g
    g.save(); path(); g.fillStyle = fill; g.fill(); g.clip(); pattern(); g.restore()
    path(); g.strokeStyle = LINE; g.lineWidth = 1.7; g.stroke()
  }
  private tail(p: number[], col: string) {
    const g = this.g
    g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7])
    g.strokeStyle = LINE; g.lineWidth = 10.4; g.stroke(); g.strokeStyle = col; g.lineWidth = 7; g.stroke()
  }
  private marks(k: Coat, x: number, y: number, rx: number, ry: number) {
    const g = this.g
    if (k.belly) { g.fillStyle = k.belly; this.el(x + 4, y + ry * 0.85, rx * 0.8, ry * 0.6); g.fill() }
    if (k.m === 'calico' || k.m === 'cow') { g.fillStyle = k.a!; this.el(x - rx * 0.55, y - ry * 0.5, rx * 0.5, ry * 0.65); g.fill(); g.fillStyle = k.d!; this.el(x + rx * 0.3, y - ry * 0.8, rx * 0.34, ry * 0.55); g.fill() }
    if (k.m === 'tabby') { g.strokeStyle = k.a!; g.lineWidth = 3.2; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(x + i * 9 - 3, y - ry - 1); g.quadraticCurveTo(x + i * 9 - 5, y - ry * 0.5, x + i * 9 - 3, y - ry * 0.15); g.stroke() } }
    if (k.m === 'tux') { g.fillStyle = k.a!; this.el(x + rx * 0.6, y + ry * 0.45, rx * 0.5, ry * 0.7); g.fill() }
  }
  private head(k: Coat, x: number, y: number, lx: number, ly: number, mode: string) {
    const g = this.g, el = this.el.bind(this)
    g.save(); g.translate(x, y)
    const ear = k.m === 'point' ? k.a! : k.b
    ;[-1, 1].forEach((s) => {
      g.beginPath(); g.moveTo(s * 16, -4); g.quadraticCurveTo(s * 17.5, -18, s * 13, -19.5); g.quadraticCurveTo(s * 8, -19, s * 3, -11); g.closePath()
      this.fs(k.m === 'calico' && s > 0 ? k.d! : (k.m === 'calico' || k.m === 'cow') && s < 0 ? k.a! : ear)
      g.fillStyle = '#f7b4bd'; g.beginPath(); g.moveTo(s * 13.6, -9); g.lineTo(s * 12.8, -15.4); g.lineTo(s * 8, -11.5); g.closePath(); g.fill()
    })
    this.inked(() => { g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(12, -14.5, 19, -7, 18.6, 2); g.bezierCurveTo(18, 11, 9, 13.5, 0, 13.5); g.bezierCurveTo(-9, 13.5, -18, 11, -18.6, 2); g.bezierCurveTo(-19, -7, -12, -14.5, 0, -14); g.closePath() }, k.b, () => {
      if (k.m === 'calico') { g.fillStyle = k.a!; el(-13, -9, 11, 10); g.fill(); g.fillStyle = k.d!; el(14, -11, 10, 9); g.fill() }
      if (k.m === 'cow') { g.fillStyle = k.a!; el(-12, -10, 11, 9); g.fill(); el(12, -10, 11, 9); g.fill() }
      if (k.m === 'tabby') { g.strokeStyle = k.a!; g.lineWidth = 2.8; [-5, 0, 5].forEach((a) => { g.beginPath(); g.moveTo(a, -15); g.lineTo(a * 0.8, -8.5); g.stroke() }); g.fillStyle = k.belly!; el(lx, 8.5, 9, 6.5); g.fill() }
      if (k.m === 'tux') { g.fillStyle = k.a!; el(lx, 8, 8.5, 8); g.fill(); el(lx, -3, 2.4, 9); g.fill() }
      if (k.m === 'point') { g.fillStyle = '#d9b9a5'; el(lx, 5, 9, 7.5); g.fill() }
    })
    g.fillStyle = '#f9a9b6b8'; el(-11 + lx * 0.6, 6 + ly * 0.5, 3.4, 2.1); g.fill(); el(11 + lx * 0.6, 6 + ly * 0.5, 3.4, 2.1); g.fill()
    const dark = '#46302f'
    g.strokeStyle = dark; g.lineWidth = 1.8
    ;[-1, 1].forEach((s) => {
      const ex = s * 7 + lx, ey = 1.4 + ly
      if (mode === 'sleep' || mode === 'blink') { g.beginPath(); g.arc(ex, ey - 1, 2.7, 0.25, Math.PI - 0.25); g.stroke() }
      else if (mode === 'happy') { g.beginPath(); g.arc(ex, ey + 1.6, 2.7, Math.PI + 0.25, -0.25); g.stroke() }
      else { g.fillStyle = k.m === 'tux' ? '#2f2021' : dark; el(ex, ey, 2.2, 2.8); g.fill(); g.fillStyle = '#fff'; el(ex + 0.7, ey - 1, 0.85, 0.95); g.fill() }
    })
    g.fillStyle = '#e8788c'; el(lx, 5 + ly, 1.6, 1.1); g.fill()
    g.strokeStyle = k.m === 'tux' ? '#6d4a48' : LINE; g.lineWidth = 1.3
    g.beginPath(); g.arc(lx - 2, 6.6 + ly, 2, 0.1, Math.PI - 0.3); g.stroke()
    g.beginPath(); g.arc(lx + 2, 6.6 + ly, 2, 0.3, Math.PI - 0.1); g.stroke()
    g.restore()
  }
  private scarf(k: Coat, x: number, y: number, w: number) {
    if (!k.scarf) return
    const g = this.g
    g.beginPath(); g.ellipse(x, y, w, 4.3, 0, 0, TAU); this.fs(k.scarf)
    g.beginPath(); g.roundRect(x - w * 0.65, y, 7, 12, 3); this.fs(k.scarf)
  }
  private drawCat(a: Cat) {
    const g = this.g, k = a.c, S = this.S, T = this.T, ptr = this.ptr
    const z = S * lerp(0.8, 1.18, (a.y - this.yMin()) / (this.yMax() - this.yMin()))
    const hp = a.hop > 0 ? Math.sin(Math.min(1, a.hop / 0.45) * Math.PI) * 15 : 0
    g.save(); g.translate(a.x, a.y); g.scale(z, z)
    g.fillStyle = '#6f9a5633'; this.el(0, 1, 25 - hp * 0.4, 5); g.fill()
    g.translate(0, -hp); g.scale(a.f, 1)
    g.lineCap = g.lineJoin = 'round'
    const lookX = a.f * clamp((ptr.x - a.x) / 50, -1, 1) * 3, lookY = clamp((ptr.y - (a.y - 34 * z)) / 60, -1, 1) * 1.8
    const mode = a.hop > 0 ? 'happy' : (T + a.i * 1.3) % 4.1 < 0.13 ? 'blink' : 'open'
    const lc = k.m === 'point' || k.m === 'tux' ? k.a! : k.b
    if (a.walk || a.hop > 0) {
      const p = a.ph, b = Math.abs(Math.sin(p)) * 1.6
      this.tail([-19, -19 - b, -33, -21, -27, -38, -35 + Math.sin(p * 0.5) * 4, -46], k.tail)
      const leg = (x: number, o: number, f: string) => { const s = Math.sin(p + o) * 5.5; g.beginPath(); g.moveTo(x - 4, -11); g.lineTo(x - 4 + s, -2.6); g.quadraticCurveTo(x + s, 1.6, x + 4.6 + s, -2.6); g.lineTo(x + 4, -11); this.fs(f) }
      leg(-9, Math.PI, lc); leg(14, 0, lc)
      this.inked(() => this.el(0, -17 - b, 23.5, 12.8), k.b, () => this.marks(k, 0, -17 - b, 23.5, 12.8))
      leg(-16, 0, lc); leg(8, Math.PI, lc)
      this.scarf(k, 15, -19 - b, 12); this.head(k, 19, -31 - b, 3, 0, mode)
    } else if (a.sit > 9) {
      const b = Math.sin(T * 1.7 + a.i) * 0.7
      this.inked(() => this.el(-3, -12 - b / 2, 25, 12.5 + b / 2), k.b, () => this.marks(k, -3, -12, 25, 12.5))
      this.tail([-24, -8, -30, 2, -14, 1, -3, -2], k.tail); this.scarf(k, 13, -7, 12); this.head(k, 15, -13, 0, 1, 'sleep')
      g.scale(a.f, 1); g.fillStyle = '#7d5a6a'; g.font = '600 11px Mali'
      const q = (T * 0.5 + a.i * 0.3) % 1
      g.globalAlpha = Math.sin(q * Math.PI); g.fillText('z', a.f * 24, -30 - q * 12); g.globalAlpha = 1
    } else {
      this.tail([-10, -5, -27, -1, -29, -12, -24 + Math.sin(T * 2 + a.i) * 3, -21], k.tail)
      this.inked(() => { g.beginPath(); g.moveTo(-9, -28); g.bezierCurveTo(-17, -18, -19, -1, -12, 0); g.lineTo(12, 0); g.bezierCurveTo(19, -1, 16, -18, 10, -28); g.closePath() }, k.b, () => {
        if (k.m === 'tux' || k.belly) { g.fillStyle = k.belly || k.a!; this.el(2, -10, 8, 14); g.fill() }
        if (k.m === 'calico' || k.m === 'cow') { g.fillStyle = k.a!; this.el(-14, -12, 9, 9); g.fill() }
        if (k.m === 'tabby') { g.strokeStyle = k.a!; g.lineWidth = 3; [-16, -10].forEach((y) => { g.beginPath(); g.moveTo(-18, y); g.lineTo(-10, y + 1); g.moveTo(18, y); g.lineTo(12, y + 1); g.stroke() }) }
      })
      this.el(-4.6, -2, 5.2, 3.6); this.fs(lc); this.el(5.6, -2, 5.2, 3.6); this.fs(lc)
      this.scarf(k, 0, -25, 12.5)
      this.head(k, 1, -37, ptr.on ? lookX : Math.sin(T * 0.6 + a.i) * 2, ptr.on ? lookY : 0, mode)
    }
    g.restore()
  }

  /* ---------- bunga tugas, kelopak ---------- */
  private drawFlower(i: number) {
    const g = this.g, S = this.S, f = this.flowers[i]
    const [x, y] = this.spot(i), b = this.bloom.get(f.id) ?? 0
    const e = b < 1 ? 1 - Math.pow(1 - b, 3) * Math.cos(b * 9) : 1, sw = Math.sin(this.T * 1.3 + i) * 0.05
    g.save(); g.translate(x, y); g.scale(S * 1.15, S * 1.15); g.rotate(sw); g.lineCap = 'round'
    g.strokeStyle = '#6fa052'; g.lineWidth = 2.6
    const hh = 15 + 13 * e
    g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(3, -hh * 0.5, 0, -hh); g.stroke()
    g.fillStyle = '#93c86c'; g.strokeStyle = '#6fa052'; g.lineWidth = 1.2
    ;[-1, 1].forEach((s) => { g.beginPath(); g.ellipse(s * 6, -6, 6, 2.7, -s * 0.5, 0, TAU); g.fill(); g.stroke() })
    if (e > 0.12) {
      sakura(g, 0, -hh, 12 * e, 0, FLOWER_COLORS[i % 5])
      g.fillStyle = '#ffd968'; this.el(0, -hh, 3.2 * e, 3.2 * e); g.fill(); g.strokeStyle = '#d9a53c'; g.lineWidth = 1; g.stroke()
    } else {
      this.el(0, -hh - 2, 3.8, 5.2); g.fillStyle = '#f7b3c1'; g.fill(); g.strokeStyle = '#d77f95'; g.lineWidth = 1.3; g.stroke()
    }
    g.restore()
  }
  private petalShape(x: number, y: number, r: number, rot: number, a: number) {
    const g = this.g
    g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(1, 0.62); g.fillStyle = '#f79db2'
    g.beginPath(); g.moveTo(0, -r); g.bezierCurveTo(r, -r * 0.6, r * 0.8, r * 0.8, 0, r); g.bezierCurveTo(-r * 0.8, r * 0.8, -r, -r * 0.6, 0, -r); g.fill()
    g.restore()
  }

  private step(dt: number) {
    this.T += dt
    const { S, ptr } = this, cats = this.cats, n = cats.length
    cats.forEach((a) => {
      if (ptr.on) {
        const an = (a.i / n) * TAU + 0.5, r = (58 + (a.i % 3) * 30) * S
        a.tx = clamp(ptr.x + Math.cos(an) * r * 1.35, 30 * S, this.xMax())
        a.ty = clamp(clamp(ptr.y + 18 * S, this.yMin(), this.yMax()) + Math.sin(an) * r * 0.5, this.yMin(), this.yMax())
      } else if (!a.walk && (a.wait -= dt) < 0) {
        a.wait = 4 + Math.random() * 9
        a.tx = lerp(30 * S, this.xMax(), Math.random())
        a.ty = lerp(this.yMin(), this.yMax(), Math.random())
      }
      const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy)
      if (a.hop > 0) a.hop -= dt
      a.walk = a.walk ? d > 5 * S : d > 20 * S
      if (a.walk) {
        const v = Math.min(d * 2.6, (ptr.on ? 165 + a.i * 9 : 48) * S)
        a.x += (dx / d) * v * dt; a.y += (dy / d) * v * dt; a.ph += dt * (4 + (v / S) * 0.075)
        if (Math.abs(dx) > 4) a.f = Math.sign(dx)
        a.sit = 0
      } else {
        a.sit += dt
        if (ptr.on) { a.sit = Math.min(a.sit, 2); if (Math.abs(ptr.x - a.x) > 12 * S) a.f = Math.sign(ptr.x - a.x) }
      }
    })
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const a = cats[i], b = cats[j], dx = b.x - a.x, dy = (b.y - a.y) * 2, d = Math.hypot(dx, dy) || 1, m = 46 * S
      if (d < m) {
        const k = ((m - d) / d) * 0.5 * Math.min(1, dt * 5)
        a.x -= dx * k; b.x += dx * k
        a.y = clamp(a.y - dy * k * 0.5, this.yMin(), this.yMax()); b.y = clamp(b.y + dy * k * 0.5, this.yMin(), this.yMax())
      }
    }
    this.flowers.forEach((f) => { const b = this.bloom.get(f.id) ?? 0; this.bloom.set(f.id, clamp(b + (f.bloom ? dt * 1.1 : -dt * 2), 0, 1)) })
    this.petals.forEach((p) => { p.x -= (12 + p.r * 3) * S * dt + Math.sin(this.T + p.o) * 0.3; p.y += (13 + p.r * 2) * S * dt; if (p.y > this.H + 8 || p.x < -10) { p.x = Math.random() * this.W * 1.2; p.y = -10 } })
    this.bits = this.bits.filter((b) => (b.l -= dt) > 0)
    this.bits.forEach((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 110 * S * dt })
  }

  private draw() {
    const g = this.g
    if (!this.bg) return
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(this.bg, 0, 0); g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
    const items: [number, () => void][] = this.cats.map((a) => [a.y, () => this.drawCat(a)])
    this.flowers.forEach((_, i) => items.push([this.spot(i)[1], () => this.drawFlower(i)]))
    items.sort((a, b) => a[0] - b[0]).forEach((i) => i[1]())
    this.petals.forEach((p) => this.petalShape(p.x, p.y, p.r * this.S, this.T * 0.8 + p.o, 0.9))
    this.bits.forEach((b) => this.petalShape(b.x, b.y, 5 * this.S, b.r + this.T * 3, Math.min(1, b.l)))
  }
}
