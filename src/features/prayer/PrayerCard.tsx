import { useEffect, useState } from 'react'
import { useData } from '../../store/DataContext'
import { CITIES, clock, nextPrayer, prayerTimes } from './times'

function countdown(ms: number) {
  const m = Math.max(0, Math.ceil(ms / 60000))
  const h = Math.floor(m / 60)
  return h ? `${h} jam ${m % 60} menit lagi` : `${m} menit lagi`
}

const notifSupported = typeof window !== 'undefined' && 'Notification' in window

/** Kartu jadwal sholat hari ini + hitung mundur + tombol izinkan notifikasi. */
export default function PrayerCard() {
  const { settings, saveSettings } = useData()
  const [now, setNow] = useState(() => new Date())
  const [perm, setPerm] = useState(notifSupported ? Notification.permission : 'denied')

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30 * 1000)
    return () => clearInterval(id)
  }, [])

  const city = settings.prayerCity
  const list = prayerTimes(city, now)
  const next = nextPrayer(city, now)

  const askPermission = async () => setPerm(await Notification.requestPermission())

  return (
    <section className="card border-lilac-line bg-lilac" aria-labelledby="prayer-h">
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h2 id="prayer-h" className="text-[19px]">Jadwal sholat</h2>
        <label className="text-sm font-bold text-lilac-ink">
          <span className="sr-only">Kota</span>
          <select
            className="min-h-11 rounded-lg bg-transparent px-1 font-extrabold hover:bg-white/60"
            value={city.name}
            onChange={(e) => saveSettings({ ...settings, prayerCity: CITIES.find((c) => c.name === e.target.value) ?? city })}
          >
            {CITIES.map((c) => <option key={c.name}>{c.name}</option>)}
          </select>
        </label>
      </div>
      <p className="mb-2 font-bold">
        {next.label} pukul {clock(next.time)} <span className="text-lilac-ink">· {countdown(next.time.getTime() - now.getTime())}</span>
      </p>
      <ol className="grid grid-cols-5 gap-1">
        {list.map((p) => {
          const isNext = p.key === next.key && p.time.getTime() === next.time.getTime()
          const past = p.time < now
          return (
            <li key={p.key} className={`flex flex-col items-center rounded-xl border-2 py-2 ${isNext ? 'border-lilac-ink/50 bg-white' : 'border-transparent bg-white/50'} ${past ? 'opacity-60' : ''}`} aria-current={isNext ? 'time' : undefined}>
              <span className="text-xs font-extrabold text-lilac-ink">{p.label}</span>
              <time className="font-extrabold tabular-nums">{clock(p.time)}</time>
            </li>
          )
        })}
      </ol>
      <div className="mt-3 text-sm">
        {!notifSupported ? (
          <p className="text-lilac-ink">Browser ini tidak mendukung notifikasi. Pengingat tetap muncul sebagai banner.</p>
        ) : perm === 'granted' ? (
          <p className="font-bold text-leaf">Notifikasi aktif. Pengingat muncul selama web ini terbuka.</p>
        ) : perm === 'denied' ? (
          <p className="text-lilac-ink">Notifikasi diblokir di pengaturan browser. Pengingat tetap muncul sebagai banner selama web ini terbuka.</p>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className="btn bg-[#6b5a94] hover:bg-[#574878]" onClick={askPermission}>Aktifkan notifikasi</button>
            <span className="text-lilac-ink">Pengingat hanya muncul selama web ini terbuka.</span>
          </div>
        )}
      </div>
    </section>
  )
}
