import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../../components/Icon'
import { todayKey } from '../../lib/dates'
import { useData } from '../../store/DataContext'
import { clock, prayerTimes } from './times'

/** Berapa lama setelah masuk waktu, pengingat masih boleh muncul (misal baru buka web). */
const WINDOW_MS = 15 * 60 * 1000
const CHECK_EVERY_MS = 20 * 1000
const shownKey = (date: string, prayer: string) => `planner-magang:prayer-shown:${date}:${prayer}`

/**
 * Pengingat sholat. Dipasang sekali di App, jadi jalan di halaman mana pun.
 * Hanya bekerja selama web ini terbuka di browser (tab boleh di belakang).
 * Saat masuk waktu: banner di atas halaman + notifikasi browser (kalau diizinkan). Tanpa suara.
 */
export default function PrayerReminder() {
  const { settings } = useData()
  const [banner, setBanner] = useState<{ label: string; time: string } | null>(null)

  useEffect(() => {
    const check = () => {
      const now = Date.now()
      const date = todayKey()
      for (const p of prayerTimes(settings.prayerCity)) {
        const diff = now - p.time.getTime()
        const key = shownKey(date, p.key)
        if (diff >= 0 && diff < WINDOW_MS && !sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, '1') // supaya tidak muncul berulang
          const time = clock(p.time)
          setBanner({ label: p.label, time })
          if ('Notification' in window && Notification.permission === 'granted') {
            try {
              new Notification(`Waktunya sholat ${p.label}`, { body: `Sudah masuk waktu ${p.label} (${time}) untuk ${settings.prayerCity.name}.`, icon: '/favicon.svg', silent: true, tag: key })
            } catch {
              // Chrome di Android tidak mengizinkan cara ini; banner tetap tampil.
            }
          }
        }
      }
    }
    check()
    const id = setInterval(check, CHECK_EVERY_MS)
    return () => clearInterval(id)
  }, [settings.prayerCity])

  if (!banner) return null
  // Dipasang langsung di <body> supaya tidak tertutup taman (kanvas) di atas halaman.
  return createPortal(
    <div role="alert" className="pop-in fixed inset-x-3 top-3 z-[60] mx-auto flex max-w-md items-center gap-3 rounded-2xl border-2 border-lilac-line bg-lilac p-3 pl-4 shadow-lg shadow-ink/10">
      <span className="text-2xl" aria-hidden="true">🕌</span>
      <p className="min-w-0 flex-1">
        <b className="block font-display text-[17px]">Waktunya sholat {banner.label}</b>
        <span className="text-sm text-lilac-ink">Sudah masuk waktu {banner.label} ({banner.time}).</span>
      </p>
      <button type="button" className="icon-btn text-lilac-ink hover:bg-white/60" onClick={() => setBanner(null)} aria-label="Tutup pengingat">
        <Icon name="close" />
      </button>
    </div>,
    document.body,
  )
}
