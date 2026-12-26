import { addDays, formatShort, mondayOf, todayKey } from '../lib/dates'
import Icon from './Icon'

/** Panah ganti minggu: "‹ 21 Des – 27 Des ›". Tidak bisa maju melewati minggu ini. */
export default function WeekNav({ monday, onChange, tone = 'text-soft' }: { monday: string; onChange: (monday: string) => void; tone?: string }) {
  const isThisWeek = monday === mondayOf(todayKey())
  return (
    <div className="flex items-center justify-between gap-1">
      <button type="button" className={`icon-btn ${tone} hover:bg-white/60`} onClick={() => onChange(addDays(monday, -7))} aria-label="Minggu sebelumnya">
        <Icon name="left" />
      </button>
      <span className="text-sm font-extrabold">
        {isThisWeek ? 'Minggu ini' : `${formatShort(monday)} – ${formatShort(addDays(monday, 6))}`}
      </span>
      <button type="button" className={`icon-btn ${tone} hover:bg-white/60 disabled:opacity-30`} onClick={() => onChange(addDays(monday, 7))} disabled={isThisWeek} aria-label="Minggu berikutnya">
        <Icon name="right" />
      </button>
    </div>
  )
}

/** 7 tanggal (Senin–Minggu) mulai dari monday. */
export const weekDays = (monday: string) => Array.from({ length: 7 }, (_, i) => addDays(monday, i))

/** "3,8" — angka desimal gaya Indonesia. */
export const fmt1 = (n: number) => n.toFixed(1).replace('.', ',').replace(',0', '')
