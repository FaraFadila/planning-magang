import { addDays, formatLong, formatShort, formatTime, fromKey, mondayOfWeek } from '../../lib/dates'
import type { LogEntry, Settings } from '../../storage/types'

/** Jam default log: ikut jam kerja hari itu, atau 08.00–17.00. */
export function defaultHours(date: string, settings: Settings) {
  return settings.workHours[fromKey(date).getDay()] ?? { start: '08:00', end: '17:00' }
}

/** Format tanggal untuk ditempel di web kampus: 08/01/2027 */
export function campusDate(k: string) {
  const [y, m, d] = k.split('-')
  return `${d}/${m}/${y}`
}

export function entriesOfWeek(logs: LogEntry[], week: number, startDate: string) {
  const mon = mondayOfWeek(week, startDate), sun = addDays(mon, 6)
  return logs.filter((l) => l.date >= mon && l.date <= sun).sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start))
}

export function weekRangeLabel(week: number, startDate: string) {
  const mon = mondayOfWeek(week, startDate)
  return `${formatShort(mon)} – ${formatShort(addDays(mon, 6))} ${fromKey(addDays(mon, 6)).getFullYear()}`
}

/** Teks rekap mingguan yang siap disalin ke laporan. */
export function weeklyRecapText(entries: LogEntry[], week: number, startDate: string) {
  const lines = [`Minggu ke-${week} (${weekRangeLabel(week, startDate)})`, '']
  if (!entries.length) lines.push('Belum ada log minggu ini.')
  entries.forEach((l, i) => {
    lines.push(`${i + 1}. ${formatLong(l.date)} | ${formatTime(l.start)}–${formatTime(l.end)}`)
    lines.push(`Kegiatan: ${l.kegiatan}`)
    if (l.matakuliah) lines.push(`Matakuliah: ${l.matakuliah}`)
    if (l.dipelajari) lines.push(`Yang dipelajari: ${l.dipelajari}`)
    if (l.kendala) lines.push(`Kendala: ${l.kendala}`)
    lines.push('')
  })
  return lines.join('\n').trim()
}
