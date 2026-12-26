// Bantuan tanggal. Semua tanggal disimpan sebagai teks "YYYY-MM-DD" (waktu lokal).

const pad = (n: number) => String(n).padStart(2, '0')

export function toKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
export function fromKey(k: string): Date {
  const [y, m, d] = k.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const todayKey = () => toKey(new Date())

export function addDays(k: string, n: number): string {
  const d = fromKey(k)
  d.setDate(d.getDate() + n)
  return toKey(d)
}

/** Senin dari minggu yang memuat tanggal k. */
export function mondayOf(k: string): string {
  const d = fromKey(k)
  const day = (d.getDay() + 6) % 7 // Senin = 0
  return addDays(k, -day)
}

export const DAY_NAMES = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

/** "Jumat, 8 Januari 2027" */
export function formatLong(k: string): string {
  const d = fromKey(k)
  return `${DAY_NAMES[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}
/** "8 Jan" */
export function formatShort(k: string): string {
  const d = fromKey(k)
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`
}
/** "08:00" -> "08.00" (gaya penulisan jam Indonesia) */
export const formatTime = (t?: string) => (t ? t.replace(':', '.') : '')

/** Label deadline yang ramah: "Hari ini", "Besok", "Kemarin", atau "8 Jan". */
export function relativeDay(k: string): string {
  const t = todayKey()
  if (k === t) return 'Hari ini'
  if (k === addDays(t, 1)) return 'Besok'
  if (k === addDays(t, -1)) return 'Kemarin'
  return formatShort(k)
}

/** Minggu ke-berapa sejak mulai magang (Minggu ke-1 = minggu yang memuat tanggal mulai). */
export function weekNumber(dateKey: string, startKey: string): number {
  const a = fromKey(mondayOf(startKey)).getTime()
  const b = fromKey(mondayOf(dateKey)).getTime()
  return Math.round((b - a) / (7 * 864e5)) + 1
}
/** Senin dari Minggu ke-n. */
export function mondayOfWeek(n: number, startKey: string): string {
  return addDays(mondayOf(startKey), (n - 1) * 7)
}

export function greeting(h = new Date().getHours()): string {
  return 'Selamat ' + (h < 4 || h >= 18 ? 'malam' : h < 11 ? 'pagi' : h < 15 ? 'siang' : 'sore') + '!'
}

export const newId = () => crypto.randomUUID()
