/**
 * Kucing yang berjalan bolak-balik di kotak taman sidebar.
 * Kode gambar & gerakannya disalin dari sidebar-kucing.html (hanya diberi tipe TypeScript
 * dan dibungkus jadi fungsi supaya bisa dimulai/dihentikan oleh React).
 * Klik kotak = elus kucing (melompat + hati). 30 fps, berhenti saat tab tidak terlihat.
 */
export type Kind = { b: string; m: string; a: string; d?: string; tail: string; belly?: string; flower?: boolean; scarf?: string }
type Cat = { c: Kind; i: number; x: number; y: number; f: number; ph: number; sit: number; hop: number; walk: boolean }
type Heart = { x: number; y: number; l: number; o: number }

const HP = '(max-width:819.98px)'

export function startSidebarCat(cv: HTMLCanvasElement, garden: HTMLElement, kind?: Kind) {
  const g = cv.getContext('2d')!
  const LINE = '#8c6660', TAU = Math.PI * 2, clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
  let W = 0, H = 0, S = 1, dpr = 1, T = 0, hearts: Heart[] = []
  const ptr = { on: false, x: 0, y: 0 }
  function sakura(c: CanvasRenderingContext2D, x: number, y: number, r: number, rot: number, col: string) {
    c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = col; c.strokeStyle = '#dd8ba0'; c.lineWidth = Math.max(.7, r * .11)
    for (let i = 0; i < 5; i++) { c.rotate(TAU / 5); c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-r * .75, -r * .45, -r * .5, -r * 1.05, -r * .1, -r); c.lineTo(0, -r * .86); c.lineTo(r * .1, -r); c.bezierCurveTo(r * .5, -r * 1.05, r * .75, -r * .45, 0, 0); c.fill(); c.stroke() }
    c.fillStyle = '#e8718f'; c.beginPath(); c.arc(0, 0, r * .2, 0, TAU); c.fill(); c.restore()
  }
  function el(x: number, y: number, a: number, b: number) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU) }
  function fs(f: string) { g.fillStyle = f; g.fill(); g.strokeStyle = LINE; g.lineWidth = 1.7; g.stroke() }
  function inked(path: () => void, fill: string, pattern: () => void) { // isi, pola di dalam bentuk, lalu garis luar
    g.save(); path(); g.fillStyle = fill; g.fill(); g.clip(); pattern(); g.restore(); path(); g.strokeStyle = LINE; g.lineWidth = 1.7; g.stroke() }
  function tail(p: number[], col: string) { g.beginPath(); g.moveTo(p[0], p[1]); g.bezierCurveTo(p[2], p[3], p[4], p[5], p[6], p[7]); g.strokeStyle = LINE; g.lineWidth = 10.4; g.stroke(); g.strokeStyle = col; g.lineWidth = 7; g.stroke() }
  function marks(k: Kind, x: number, y: number, rx: number, ry: number) { // pola di badan
    if (k.belly) { g.fillStyle = k.belly; el(x + 4, y + ry * .85, rx * .8, ry * .6); g.fill() }
    if (k.m === 'calico' || k.m === 'cow') { g.fillStyle = k.a; el(x - rx * .55, y - ry * .5, rx * .5, ry * .65); g.fill(); g.fillStyle = k.d!; el(x + rx * .3, y - ry * .8, rx * .34, ry * .55); g.fill() }
    if (k.m === 'tabby') { g.strokeStyle = k.a; g.lineWidth = 3.2; for (let i = -1; i < 2; i++) { g.beginPath(); g.moveTo(x + i * 9 - 3, y - ry - 1); g.quadraticCurveTo(x + i * 9 - 5, y - ry * .5, x + i * 9 - 3, y - ry * .15); g.stroke() } }
    if (k.m === 'tux') { g.fillStyle = k.a; el(x + rx * .6, y + ry * .45, rx * .5, ry * .7); g.fill() }
  }
  function head(k: Kind, x: number, y: number, lx: number, ly: number, mode: string) {
    g.save(); g.translate(x, y)
    const ear = k.m === 'point' ? k.a : k.b;
    [-1, 1].forEach((s) => { g.beginPath(); g.moveTo(s * 16, -4); g.quadraticCurveTo(s * 17.5, -18, s * 13, -19.5); g.quadraticCurveTo(s * 8, -19, s * 3, -11); g.closePath(); fs((k.m === 'calico' && s > 0) ? k.d! : (k.m === 'calico' || k.m === 'cow') && s < 0 ? k.a : ear)
      g.fillStyle = '#f7b4bd'; g.beginPath(); g.moveTo(s * 13.6, -9); g.lineTo(s * 12.8, -15.4); g.lineTo(s * 8, -11.5); g.closePath(); g.fill() })
    inked(() => { g.beginPath(); g.moveTo(0, -14); g.bezierCurveTo(12, -14.5, 19, -7, 18.6, 2); g.bezierCurveTo(18, 11, 9, 13.5, 0, 13.5); g.bezierCurveTo(-9, 13.5, -18, 11, -18.6, 2); g.bezierCurveTo(-19, -7, -12, -14.5, 0, -14); g.closePath() }, k.b, () => {
      if (k.m === 'calico') { g.fillStyle = k.a; el(-13, -9, 11, 10); g.fill(); g.fillStyle = k.d!; el(14, -11, 10, 9); g.fill() }
      if (k.m === 'cow') { g.fillStyle = k.a; el(-12, -10, 11, 9); g.fill(); el(12, -10, 11, 9); g.fill() }
      if (k.m === 'tabby') { g.strokeStyle = k.a; g.lineWidth = 2.8; [-5, 0, 5].forEach((a) => { g.beginPath(); g.moveTo(a, -15); g.lineTo(a * .8, -8.5); g.stroke() }); g.fillStyle = k.belly!; el(lx, 8.5, 9, 6.5); g.fill() }
      if (k.m === 'tux') { g.fillStyle = k.a; el(lx, 8, 8.5, 8); g.fill(); el(lx, -3, 2.4, 9); g.fill() }
      if (k.m === 'point') { g.fillStyle = '#d9b9a5'; el(lx, 5, 9, 7.5); g.fill() }
    })
    g.fillStyle = '#f9a9b6b8'; el(-11 + lx * .6, 6 + ly * .5, 3.4, 2.1); g.fill(); el(11 + lx * .6, 6 + ly * .5, 3.4, 2.1); g.fill()
    const dark = '#46302f'; g.strokeStyle = dark; g.lineWidth = 1.8;
    [-1, 1].forEach((s) => { const ex = s * 7 + lx, ey = 1.4 + ly
      if (mode === 'sleep' || mode === 'blink') { g.beginPath(); g.arc(ex, ey - 1, 2.7, .25, Math.PI - .25); g.stroke() }
      else if (mode === 'happy') { g.beginPath(); g.arc(ex, ey + 1.6, 2.7, Math.PI + .25, -.25); g.stroke() }
      else { g.fillStyle = k.m === 'tux' ? '#2f2021' : dark; el(ex, ey, 2.2, 2.8); g.fill(); g.fillStyle = '#fff'; el(ex + .7, ey - 1, .85, .95); g.fill() } })
    g.fillStyle = '#e8788c'; el(lx, 5 + ly, 1.6, 1.1); g.fill(); g.strokeStyle = k.m === 'tux' ? '#6d4a48' : LINE; g.lineWidth = 1.3; g.beginPath(); g.arc(lx - 2, 6.6 + ly, 2, .1, Math.PI - .3); g.stroke(); g.beginPath(); g.arc(lx + 2, 6.6 + ly, 2, .3, Math.PI - .1); g.stroke()
    if (k.flower) { sakura(g, 13, -13, 7.5, .2, '#ffb3c4'); g.fillStyle = '#ffd968'; el(13, -13, 2.3, 2.3); g.fill() }
    g.restore()
  }
  function scarf(k: Kind, x: number, y: number, w: number) { if (!k.scarf) return; g.beginPath(); g.ellipse(x, y, w, 4.3, 0, 0, TAU); fs(k.scarf); g.beginPath(); g.roundRect(x - w * .65, y, 7, 12, 3); fs(k.scarf) }
  function drawCat(a: Cat) {
    const k = a.c, z = S, hp = a.hop > 0 ? Math.sin(Math.min(1, a.hop / .45) * Math.PI) * 15 : 0
    g.save(); g.translate(a.x, a.y); g.scale(z, z); g.fillStyle = '#6f9a5633'; el(0, 1, 25 - hp * .4, 5); g.fill(); g.translate(0, -hp); g.scale(a.f, 1)
    g.lineCap = g.lineJoin = 'round'
    const lookX = a.f * clamp((ptr.x - a.x) / 50, -1, 1) * 3, lookY = clamp((ptr.y - (a.y - 34 * z)) / 60, -1, 1) * 1.8, near = ptr.on
    const mode = a.hop > 0 ? 'happy' : ((T + a.i * 1.3) % 4.1 < .13 ? 'blink' : 'open')
    if (a.walk || a.hop > 0) {
      const p = a.ph, b = Math.abs(Math.sin(p)) * 1.6
      tail([-19, -19 - b, -33, -21, -27, -38, -35 + Math.sin(p * .5) * 4, -46], k.tail)
      const leg = (x: number, o: number, f: string) => { const s = Math.sin(p + o) * 5.5; g.beginPath(); g.moveTo(x - 4, -11); g.lineTo(x - 4 + s, -2.6); g.quadraticCurveTo(x + s, 1.6, x + 4.6 + s, -2.6); g.lineTo(x + 4, -11); fs(f) }
      const lc = k.m === 'point' || k.m === 'tux' ? k.a : k.b
      leg(-9, Math.PI, lc); leg(14, 0, lc)
      inked(() => el(0, -17 - b, 23.5, 12.8), k.b, () => marks(k, 0, -17 - b, 23.5, 12.8))
      leg(-16, 0, lc); leg(8, Math.PI, lc)
      scarf(k, 15, -19 - b, 12); head(k, 19, -31 - b, 3, 0, mode)
    } else if (a.sit > 9) {
      const b = Math.sin(T * 1.7 + a.i) * .7
      inked(() => el(-3, -12 - b / 2, 25, 12.5 + b / 2), k.b, () => marks(k, -3, -12, 25, 12.5))
      tail([-24, -8, -30, 2, -14, 1, -3, -2], k.tail); scarf(k, 13, -7, 12); head(k, 15, -13, 0, 1, 'sleep')
      g.scale(a.f, 1); g.fillStyle = '#7d5a6a'; g.font = '600 11px Mali'; const q = (T * .5 + a.i * .3) % 1; g.globalAlpha = Math.sin(q * Math.PI); g.fillText('z', a.f * 24, -30 - q * 12); g.globalAlpha = 1
    } else {
      tail([-10, -5, -27, -1, -29, -12, -24 + Math.sin(T * 2 + a.i) * 3, -21], k.tail)
      inked(() => { g.beginPath(); g.moveTo(-9, -28); g.bezierCurveTo(-17, -18, -19, -1, -12, 0); g.lineTo(12, 0); g.bezierCurveTo(19, -1, 16, -18, 10, -28); g.closePath() }, k.b, () => {
        if (k.m === 'tux' || k.belly) { g.fillStyle = k.belly || k.a; el(2, -10, 8, 14); g.fill() } if (k.m === 'calico' || k.m === 'cow') { g.fillStyle = k.a; el(-14, -12, 9, 9); g.fill() } if (k.m === 'tabby') { g.strokeStyle = k.a; g.lineWidth = 3; [-16, -10].forEach((y) => { g.beginPath(); g.moveTo(-18, y); g.lineTo(-10, y + 1); g.moveTo(18, y); g.lineTo(12, y + 1); g.stroke() }) } })
      const pc = k.m === 'point' || k.m === 'tux' ? k.a : k.b; el(-4.6, -2, 5.2, 3.6); fs(pc); el(5.6, -2, 5.2, 3.6); fs(pc)
      scarf(k, 0, -25, 12.5); head(k, 1, -37, near ? lookX : Math.sin(T * .6 + a.i) * 2, near ? lookY : 0, mode)
    }
    g.restore()
  }

  const kucing: Cat = { c: kind ?? { b: '#f8c07e', m: 'tabby', a: '#dd8f48', tail: '#f8c07e', belly: '#fff4e2', flower: true }, i: 0, x: 0, y: 0, f: 1, ph: 0, sit: 0, hop: 0, walk: true }
  let arah = 1, putaran = 0, jeda = 0
  const tepi = () => Math.min(46 * S, W * .3)
  function step(dt: number) {
    T += dt; const k = kucing; if (k.hop > 0) k.hop -= dt
    if (jeda > 0) { jeda -= dt; k.walk = false; k.sit += dt; if (jeda <= 0) { k.sit = 0; arah *= -1 } }
    else { k.walk = true; k.f = arah; k.x += arah * 34 * S * dt; k.ph += dt * 6.6
      if ((arah > 0 && k.x >= W - tepi()) || (arah < 0 && k.x <= tepi())) { k.x = clamp(k.x, tepi(), W - tepi()); putaran++; jeda = 0.9; k.sit = 0 /* mondar-mandir terus: berhenti sebentar di ujung lalu berbalik */ } }
    hearts = hearts.filter((h) => (h.l -= dt) > 0); hearts.forEach((h) => { h.y -= 26 * dt; h.x += Math.sin(T * 5 + h.o) * .4 })
  }
  function draw() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); kucing.y = H - (matchMedia(HP).matches ? 2 : 20); drawCat(kucing)
    hearts.forEach((h) => { g.save(); g.globalAlpha = Math.min(1, h.l * 1.5); g.translate(h.x, h.y); g.fillStyle = '#f4768f'; g.strokeStyle = '#b8436a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(0, 6); g.bezierCurveTo(-9, 0, -7, -7, -3, -7); g.quadraticCurveTo(0, -7, 0, -4); g.quadraticCurveTo(0, -7, 3, -7); g.bezierCurveTo(7, -7, 9, 0, 0, 6); g.fill(); g.stroke(); g.restore() })
  }
  const diam = matchMedia('(prefers-reduced-motion:reduce)').matches; if (diam) kucing.walk = false
  function elus() { const k = kucing; k.hop = .45; if (k.sit > 9) { k.sit = 0; jeda = 1.2 } for (let i = 0; i < 4; i++) hearts.push({ x: k.x + (i - 1.5) * 13, y: k.y - 62 * S - Math.random() * 12, l: 1.1 + Math.random() * .4, o: i }); if (diam) { draw(); hearts = [] } }
  const onMove = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); ptr.on = true; ptr.x = e.clientX - r.left; ptr.y = e.clientY - r.top }
  const onLeave = () => { ptr.on = false }
  garden.addEventListener('click', elus); garden.addEventListener('pointermove', onMove); garden.addEventListener('pointerleave', onLeave)
  function resize() { const r = cv.getBoundingClientRect(); if (!r.width) return; const l = W; W = r.width; H = r.height; S = matchMedia(HP).matches ? .95 : 1.2; dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; kucing.x = l ? clamp(kucing.x * W / l, tepi(), W - tepi()) : W * .4; draw() }
  const ro = new ResizeObserver(resize); ro.observe(cv); resize()
  let last = 0, raf = 0
  function loop(t: number) { raf = requestAnimationFrame(loop); if (document.hidden || t - last < 31) return; const dt = Math.min(.05, (t - last) / 1000); last = t; step(dt); draw() } // 30 fps, hemat baterai
  if (!diam) raf = requestAnimationFrame(loop)

  return {
    /** Kucing melompat kecil (dipanggil saat pindah menu, seperti di file asli). */
    hop() { kucing.hop = .45; if (diam) draw() },
    stop() { cancelAnimationFrame(raf); ro.disconnect(); garden.removeEventListener('click', elus); garden.removeEventListener('pointermove', onMove); garden.removeEventListener('pointerleave', onLeave) },
  }
}
