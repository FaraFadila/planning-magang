import { useEffect, useRef, type ReactNode } from 'react'
import Backup from '../features/backup/Backup'
import { hrefOf, type Route } from '../lib/router'
import { startSidebarCat } from './sidebarCat'
import './sidebarKucing.css'
import { EAR_SVG, MENU_ICON_SVG, PAW_SVG } from './sidebarSvgs'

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
 * Laptop (≥820px): sidebar melayang di kiri dengan telinga kucing, taman kecil berisi kucing, dan Backup.
 * HP: menu melayang di bawah, kucingnya berjalan di atas menu.
 */
export default function Layout({ route, children }: { route: Route; children: ReactNode }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const garden = useRef<HTMLButtonElement>(null)
  const cat = useRef<ReturnType<typeof startSidebarCat> | null>(null)

  useEffect(() => {
    if (!canvas.current || !garden.current) return
    const c = startSidebarCat(canvas.current, garden.current)
    cat.current = c
    return () => c.stop()
  }, [])

  // Pindah menu → kucing melompat kecil (seperti di file desain)
  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    cat.current?.hop()
  }, [route])

  return (
    <>
      <aside className="side">
        <Svg html={EAR_SVG} />
        <Svg html={EAR_SVG.replace('class="ear l"', 'class="ear r"')} />
        <div className="logo">Menu</div>
        <nav className="menu" aria-label="Menu utama">
          {NAV.map((n) => (
            <a key={n.route} href={hrefOf(n.route)} aria-current={n.route === route ? 'page' : undefined}>
              <Svg html={MENU_ICON_SVG[n.route]} />
              <span>{n.label}</span>
              <Svg html={PAW_SVG} />
            </a>
          ))}
        </nav>
        <button ref={garden} className="side-garden" type="button" aria-label="Elus kucing">
          <canvas ref={canvas} />
        </button>
        <Backup compact />
      </aside>
      <main className={`mx-auto min-w-0 px-3 pt-2.5 pb-[calc(170px+env(safe-area-inset-bottom))] md:ml-[254px] md:pt-11 md:pr-6 md:pb-6 md:pl-0 max-w-[1440px]`}>{children}</main>
    </>
  )
}
