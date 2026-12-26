import { useState } from 'react'
import WeekNav, { fmt1, weekDays } from '../../components/WeekNav'
import { DAY_NAMES, formatLong, fromKey, mondayOf, todayKey } from '../../lib/dates'
import type { MoodEntry } from '../../storage/types'
import { useData } from '../../store/DataContext'
import { MOOD_STICKER_LABELS, MOOD_STICKERS } from './moodStickers'
import './moodStickers.css'

type Rating = MoodEntry['rating']
const RATINGS: Rating[] = [1, 2, 3, 4, 5]
export const MOOD_LABEL: Record<Rating, string> = { 1: 'Berat', 2: 'Kurang', 3: 'Biasa', 4: 'Baik', 5: 'Senang' }

/** Stiker kucing sesuai mood (tanpa animasi) untuk rekap mingguan. SVG dari mood-opsi-lain.html opsi C. */
export function MoodFace({ rating, className = 'size-10' }: { rating: Rating; className?: string }) {
  return <span className={`mood-mini block ${className}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: MOOD_STICKERS[rating - 1] ?? '' }} />
}

/** Kartu mood: pilih 1–5, catatan kecil opsional, rekap & rata-rata per minggu. */
export default function MoodCard() {
  const { moods, put } = useData()
  const today = todayKey()
  const entry = moods.find((m) => m.id === today)
  const [note, setNote] = useState(entry?.note ?? '')
  const [saved, setSaved] = useState(false)
  const [monday, setMonday] = useState(mondayOf(today))

  const choose = (rating: Rating) => put('moods', { id: today, rating, note: note.trim() || undefined })
  const saveNote = () => {
    if (!entry || (entry.note ?? '') === note.trim()) return
    put('moods', { ...entry, note: note.trim() || undefined })
    setSaved(true)
    setTimeout(() => setSaved(false), 1800)
  }

  const days = weekDays(monday)
  const week = days.map((d) => moods.find((m) => m.id === d))
  const rated = week.filter((m): m is MoodEntry => !!m)
  const avg = rated.length ? rated.reduce((a, m) => a + m.rating, 0) / rated.length : 0
  const withNotes = rated.filter((m) => m.note)

  return (
    <section className="card border-peach-line bg-peach" aria-labelledby="mood-h">
      <h2 id="mood-h" className="mb-2 text-[19px]">Mood hari ini</h2>
      {/* Struktur & animasi mengikuti mood-opsi-lain.html opsi C: hanya mood yang dipilih yang bergerak. */}
      <fieldset className="mood-picker min-w-0">
        <legend className="sr-only">Pilih mood hari ini</legend>
        <div className="moods">
          {RATINGS.map((r) => (
            <label key={r}>
              <input type="radio" name="mood-today" value={r} checked={entry?.rating === r} onChange={() => choose(r)} />
              <span className={`mood-card m${r}`}>
                <span className="block" dangerouslySetInnerHTML={{ __html: MOOD_STICKERS[r - 1] }} />
                <b>{MOOD_STICKER_LABELS[r - 1]}</b>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {entry && (
        <div className="pop-in mt-3">
          <label htmlFor="mood-note" className="label">Catatan kecil <span className="font-bold text-soft">(boleh dikosongkan)</span></label>
          <div className="flex gap-2">
            <input
              id="mood-note"
              className="field border-peach-line"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onBlur={saveNote}
              onKeyDown={(e) => e.key === 'Enter' && saveNote()}
              placeholder="Misal: dipuji mentor 😊"
              autoComplete="off"
              maxLength={140}
            />
            <button type="button" className="btn bg-[#b0643a] hover:bg-[#93502c]" onClick={saveNote}>Simpan</button>
          </div>
          {saved && <p role="status" className="mt-1 text-sm font-bold text-leaf">Catatan tersimpan.</p>}
        </div>
      )}

      <div className="mt-4 border-t-[1.5px] border-dashed border-peach-line pt-2">
        <WeekNav monday={monday} onChange={setMonday} tone="text-peach-ink" />
        <ol className="mt-1 grid grid-cols-7 gap-1" aria-label="Mood per hari">
          {days.map((d, i) => {
            const m = week[i]
            return (
              <li key={d} className="flex flex-col items-center gap-0.5" aria-label={`${DAY_NAMES[fromKey(d).getDay()]}: ${m ? `${m.rating} (${MOOD_LABEL[m.rating]})` : 'belum diisi'}`}>
                {m ? <MoodFace rating={m.rating} className="size-8" /> : <span className="flex size-8 items-center justify-center rounded-full border-2 border-dashed border-peach-line" aria-hidden="true" />}
                <span className={`text-xs font-bold ${d === today ? 'text-rose' : 'text-peach-ink'}`}>{DAY_NAMES[fromKey(d).getDay()].slice(0, 3)}</span>
              </li>
            )
          })}
        </ol>
        <p className="mt-2 text-sm font-bold text-peach-ink">
          {rated.length ? `Rata-rata mood: ${fmt1(avg)} / 5 (dari ${rated.length} hari)` : 'Belum ada mood yang diisi minggu ini.'}
        </p>
        {withNotes.length > 0 && (
          <ul className="mt-2 grid gap-1 text-sm">
            {withNotes.map((m) => (
              <li key={m.id} className="flex items-start gap-2 rounded-lg bg-white/60 px-2 py-1.5">
                <MoodFace rating={m.rating} className="mt-0.5 size-5 shrink-0" />
                <span className="min-w-0 break-words"><b>{formatLong(m.id).split(',')[0]}:</b> {m.note}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
