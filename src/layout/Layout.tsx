import type { ReactNode } from 'react'
import Icon, { type IconName } from '../components/Icon'
import Backup from '../features/backup/Backup'
import { hrefOf, type Route } from '../lib/router'

const NAV: { route: Route; label: string; icon: IconName }[] = [
  { route: 'beranda', label: 'Beranda', icon: 'home' },
  { route: 'tugas', label: 'Tugas', icon: 'tasks' },
  { route: 'jadwal', label: 'Jadwal', icon: 'calendar' },
  { route: 'log', label: 'Log', icon: 'log' },
  { route: 'catatan', label: 'Catatan', icon: 'note' },
]

/**
 * Laptop (≥820px): sidebar di kiri.
 * HP: navigasi menempel di bawah layar, tiap tombol tinggi 50px.
 */
export default function Layout({ route, children }: { route: Route; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-[1440px] md:grid md:grid-cols-[184px_minmax(0,1fr)]">
      <nav
        aria-label="Menu utama"
        className="fixed inset-x-0 bottom-0 z-40 flex gap-0.5 border-t-2 border-line bg-paper px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] md:sticky md:top-0 md:h-dvh md:flex-col md:gap-1 md:border-0 md:bg-transparent md:px-3.5 md:py-6"
      >
        <div className="hidden px-2.5 pb-4 font-display text-[17px] whitespace-nowrap md:block">Planner Magang</div>
        {NAV.map((n) => {
          const on = n.route === route
          return (
            <a
              key={n.route}
              href={hrefOf(n.route)}
              aria-current={on ? 'page' : undefined}
              className={`flex min-h-[50px] flex-1 flex-col items-center justify-center gap-px rounded-xl py-1 text-xs font-bold transition-colors md:min-h-11 md:flex-none md:flex-row md:justify-start md:gap-2.5 md:px-3 md:text-[15px] ${
                on ? 'bg-sakura' : 'hover:bg-blush'
              }`}
            >
              <Icon name={n.icon} className="size-[21px]" />
              {n.label}
            </a>
          )
        })}
        <div className="mt-auto hidden px-1 md:block">
          <p className="mb-1 px-1 text-sm font-extrabold text-soft">Backup data</p>
          <Backup compact />
        </div>
      </nav>
      <main className="min-w-0 px-3 pt-2.5 pb-[calc(92px+env(safe-area-inset-bottom))] md:pt-[18px] md:pr-[22px] md:pb-10 md:pl-1">{children}</main>
    </div>
  )
}
