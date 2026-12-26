import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import Backup from '../features/backup/Backup'
import { hrefOf, type Route } from '../lib/router'
import './sidebarKucing.css'
import { MENU_ICON_SVG } from './sidebarSvgs'

const NAV: { route: Route; label: string }[] = [
  { route: 'beranda', label: 'Beranda' },
  { route: 'tugas', label: 'Tugas' },
  { route: 'jadwal', label: 'Jadwal' },
  { route: 'log', label: 'Log' },
  { route: 'catatan', label: 'Catatan' },
]

/** SVG dari file desain, ditempel apa adanya. */
const Svg = ({ html }: { html: string }) => <span className="contents" dangerouslySetInnerHTML={{ __html: html }} />

/**
 * Sidebar kucing (desain dari sidebar-kucing.html).
 * Laptop (≥820px): sidebar kaca bening setinggi layar, cekungan bening di menu aktif; Backup di bagian bawahnya.
 * HP: menu melayang di bawah.
 */
export default function Layout({ route, children }: { route: Route; children: ReactNode }) {
  // Latar sidebar laptop digambar sebagai SVG dengan "cekungan" bening di menu yang aktif.
  const side = useRef<HTMLElement>(null)
  const [panel, setPanel] = useState('')
  useLayoutEffect(() => {
    const el = side.current
    if (!el) return
    const draw = () => {
      const a = el.querySelector<HTMLElement>('.menu a[aria-current]')
      const W = el.offsetWidth, H = el.offsetHeight
      if (!a || !W || matchMedia('(max-width:819.98px)').matches) { setPanel(''); return }
      const R = 30, r = 20, c = 24, x1 = a.offsetLeft, y1 = a.offsetTop, y2 = y1 + a.offsetHeight
      setPanel(`M${R} 0H${W - R}A${R} ${R} 0 0 1 ${W} ${R}V${y1 - r}A${r} ${r} 0 0 1 ${W - r} ${y1}H${x1 + c}A${c} ${c} 0 0 0 ${x1} ${y1 + c}V${y2 - c}A${c} ${c} 0 0 0 ${x1 + c} ${y2}H${W - r}A${r} ${r} 0 0 1 ${W} ${y2 + r}V${H - R}A${R} ${R} 0 0 1 ${W - R} ${H}H${R}A${R} ${R} 0 0 1 0 ${H - R}V${R}A${R} ${R} 0 0 1 ${R} 0Z`)
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(el)
    return () => ro.disconnect()
  }, [route])

  return (
    <>
      <aside ref={side} className={`side ${panel ? 'has-panel' : ''}`}>
        {panel && (
          <>
            {/* kaca buram dipotong sesuai bentuk panel (cekungan menu aktif tetap bening) */}
            <div className="side-glass" style={{ clipPath: `path('${panel}')` }} aria-hidden="true" />
            <svg className="side-panel" aria-hidden="true"><path d={panel} /></svg>
          </>
        )}
        <div className="logo">Menu</div>
        <nav className="menu" aria-label="Menu utama">
          {NAV.map((n) => (
            <a key={n.route} href={hrefOf(n.route)} aria-current={n.route === route ? 'page' : undefined}>
              <Svg html={MENU_ICON_SVG[n.route]} />
              <span>{n.label}</span>
            </a>
          ))}
        </nav>
      </aside>
      <div className="side-backup"><Backup compact /></div>
      <main className={`mx-auto min-w-0 px-3 pt-2.5 pb-[calc(170px+env(safe-area-inset-bottom))] md:ml-[254px] md:pt-11 md:pr-6 md:pb-6 md:pl-0 max-w-[1440px]`}>{children}</main>
    </>
  )
}
