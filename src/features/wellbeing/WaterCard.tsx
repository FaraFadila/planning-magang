import { useState } from 'react'
import WeekNav, { fmt1, weekDays } from '../../components/WeekNav'
import { DAY_NAMES, fromKey, mondayOf, todayKey } from '../../lib/dates'
import { useData } from '../../store/DataContext'

const MAX_GLASSES = 20

/** Gambar gelas; full = sudah diminum. */
function Glass({ full }: { full: boolean }) {
  return (
    <svg viewBox="0 0 24 30" className="h-8 w-6.5" aria-hidden="true">
      <path d="M3 3h18l-2.2 23.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8z" className={full ? 'fill-[#9fd3ee]' : 'fill-white'} />
      {full && <path d="M5.2 10h13.6" className="stroke-white/80" strokeWidth="1.6" strokeLinecap="round" />}
      <path d="M3 3h18l-2.2 23.2a2 2 0 0 1-2 1.8H7.2a2 2 0 0 1-2-1.8z" fill="none" className={full ? 'stroke-[#4f93b8]' : 'stroke-lake-line'} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}

/** Kartu minum air: ketuk gelas untuk menambah, plus rekap per minggu. */
export default function WaterCard() {
  const { water, settings, put, saveSettings } = useData()
  const today = todayKey()
  const [monday, setMonday] = useState(mondayOf(today))
  const target = settings.waterTarget
  const count = water.find((w) => w.id === today)?.glasses ?? 0
  const setCount = (n: number) => put('water', { id: today, glasses: Math.max(0, Math.min(MAX_GLASSES, n)) })
  const shown = Math.min(MAX_GLASSES, Math.max(target, count))

  const days = weekDays(monday)
  const values = days.map((d) => water.find((w) => w.id === d)?.glasses ?? 0)
  const recorded = values.filter((v) => v > 0)
  const avg = recorded.length ? recorded.reduce((a, b) => a + b, 0) / recorded.length : 0
  const scale = Math.max(target, ...values)

  return (
    <section className="card border-lake-line bg-lake" aria-labelledby="water-h">
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h2 id="water-h" className="text-[19px]">Minum air</h2>
        <span className={`text-sm font-extrabold ${count >= target ? 'text-leaf' : 'text-lake-ink'}`}>
          {count} / {target} gelas{count >= target && ' · target tercapai!'}
        </span>
      </div>

      <div className="flex flex-wrap gap-0.5" role="group" aria-label="Gelas hari ini">
        {Array.from({ length: shown }, (_, i) => {
          const full = i < count
          return (
            <button
              key={i}
              type="button"
              onClick={() => setCount(count === i + 1 ? i : i + 1)}
              className="flex size-11 items-center justify-center rounded-lg transition-transform hover:bg-white/60 active:scale-90"
              aria-label={full && count === i + 1 ? `Batalkan gelas ke-${i + 1}` : `Tandai ${i + 1} gelas`}
              aria-pressed={full}
            >
              <Glass full={full} />
            </button>
          )
        })}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button type="button" className="btn bg-[#3f7fa3] hover:bg-[#2f6a8c]" onClick={() => setCount(count + 1)} disabled={count >= MAX_GLASSES}>+1 gelas</button>
        <button type="button" className="btn-ghost border-lake-line" onClick={() => setCount(count - 1)} disabled={count === 0}>Batal 1</button>
      </div>

      <div className="mt-4 border-t-[1.5px] border-dashed border-lake-line pt-2">
        <WeekNav monday={monday} onChange={setMonday} tone="text-lake-ink" />
        <ol className="mt-1 grid grid-cols-7 gap-1" aria-label="Gelas per hari">
          {days.map((d, i) => {
            const v = values[i]
            const future = d > today
            return (
              <li key={d} className="flex flex-col items-center gap-1" aria-label={`${DAY_NAMES[fromKey(d).getDay()]}: ${future ? 'belum' : `${v} gelas`}`}>
                <span className="text-xs font-extrabold tabular-nums">{future ? '' : v}</span>
                <span className="relative flex h-16 w-full max-w-7 items-end overflow-hidden rounded-md bg-white/70">
                  <span
                    className={`w-full rounded-md transition-[height] duration-300 ${v >= target ? 'bg-[#6fb6dc]' : 'bg-[#a9d6ee]'}`}
                    style={{ height: `${scale ? (v / scale) * 100 : 0}%` }}
                  />
                </span>
                <span className={`text-xs font-bold ${d === today ? 'text-rose' : 'text-lake-ink'}`}>{DAY_NAMES[fromKey(d).getDay()].slice(0, 3)}</span>
              </li>
            )
          })}
        </ol>
        <p className="mt-2 text-sm font-bold text-lake-ink">
          {recorded.length ? `Rata-rata ${fmt1(avg)} gelas/hari (dari ${recorded.length} hari tercatat)` : 'Belum ada catatan minum minggu ini.'}
        </p>
        <div className="mt-2 flex items-center gap-2 text-sm font-bold">
          Target harian
          <button type="button" className="icon-btn border-2 border-lake-line bg-white/70 text-ink" onClick={() => saveSettings({ ...settings, waterTarget: Math.max(1, target - 1) })} aria-label="Kurangi target">−</button>
          <span className="w-16 text-center tabular-nums">{target} gelas</span>
          <button type="button" className="icon-btn border-2 border-lake-line bg-white/70 text-ink" onClick={() => saveSettings({ ...settings, waterTarget: Math.min(MAX_GLASSES, target + 1) })} aria-label="Tambah target">+</button>
        </div>
      </div>
    </section>
  )
}
