import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { dayPart, type DayPart } from '../../lib/dates'
import { useData } from '../../store/DataContext'
import { onCelebrate } from '../garden/events'
import { startHero, type Sky } from '../garden/heroScene'
import { doneThisWeek, isForToday } from '../tasks/logic'
import './scene.css'

/** Tema taman mengikuti jam: pagi & siang = terang, sore = jingga, malam = gelap. */
const skyOf = (p: DayPart): Sky => (p === 'pagi' ? 'siang' : p)

/** Bagian hari sekarang; dicek ulang tiap 30 detik supaya tema & sapaan ganti sendiri. */
export function useDayPart() {
  const [part, setPart] = useState<DayPart>(() => dayPart())
  useEffect(() => {
    const id = setInterval(() => setPart(dayPart()), 30 * 1000)
    return () => clearInterval(id)
  }, [])
  return part
}

/** Bunga taman = tugas selesai minggu ini (mekar) + tugas hari ini yang belum selesai (kuncup). Reset tiap Senin. */
export function useGardenFlowers() {
  const { tasks } = useData()
  return useMemo(
    () =>
      tasks
        .filter((t) => doneThisWeek(t) || (t.status !== 'selesai' && isForToday(t)))
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
        .map((t) => ({ id: t.id, done: t.status === 'selesai' })),
    [tasks],
  )
}

/**
 * Halaman bergaya taman (desain beranda-baru.html & desain halaman Tugas/Jadwal/Log):
 * taman sakura selebar layar di atas, judul + keterangan + tombol, lalu isi halaman.
 */
export default function ScenePage({ title, sub, actions, big = false, className = '', children }: {
  title: ReactNode
  sub?: ReactNode
  actions?: ReactNode
  /** true = taman tinggi seperti Beranda */
  big?: boolean
  className?: string
  children: ReactNode
}) {
  const part = useDayPart()
  const sky = skyOf(part)
  const flowers = useGardenFlowers()
  const canvas = useRef<HTMLCanvasElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof startHero> | null>(null)

  useEffect(() => {
    const s = startHero(canvas.current!, host.current!, sky)
    scene.current = s
    const off = onCelebrate((id) => s.celebrate(id))
    return () => { off(); s.destroy() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  useEffect(() => { scene.current?.setFlowers(flowers) }, [flowers])
  useEffect(() => { scene.current?.setSky(sky) }, [sky])
  // Warna halaman ikut suasana (hanya selama halaman bergaya taman terbuka)
  useEffect(() => {
    document.body.dataset.sky = sky
    return () => { delete document.body.dataset.sky }
  }, [sky])

  return (
    <div className={`scene ${big ? '' : 'page'} ${className}`}>
      <div className="hero" ref={host}>
        <canvas ref={canvas} role="img" aria-label={`Taman sakura dengan kucing-kucing yang mengikuti kursor. ${flowers.filter((f) => f.done).length} bunga mekar, ${flowers.filter((f) => !f.done).length} kuncup.`} />
        <div className="hello">
          <h1>{title}</h1>
          {sub && <p>{sub}</p>}
        </div>
        {actions && <div className="hero-actions">{actions}</div>}
      </div>
      {children}
    </div>
  )
}

/** Pilihan bergaya pil putih di atas taman (mis. Hari ini / Semua). */
export function HeroTabs<T extends string>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: [T, string][]; label: string }) {
  return (
    <div className="hero-tabs" role="group" aria-label={label}>
      {options.map(([v, t]) => (
        <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)}>{t}</button>
      ))}
    </div>
  )
}
