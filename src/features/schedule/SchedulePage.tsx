import { useState, type FormEvent } from 'react'
import ConfirmDelete from '../../components/ConfirmDelete'
import Icon from '../../components/Icon'
import Modal from '../../components/Modal'
import { addDays, DAY_NAMES, formatDayMonth, formatLong, formatRange, formatTime, fromKey, mondayOf, newId, todayKey } from '../../lib/dates'
import ScenePage from '../scene/ScenePage'
import './jadwal.css'
import type { Meeting, WorkDay } from '../../storage/types'
import { useData } from '../../store/DataContext'

function MeetingForm({ meeting, onSave, onDelete }: { meeting: Meeting; onSave: (m: Meeting) => void; onDelete?: () => void }) {
  const [m, setM] = useState(meeting)
  const set = (k: keyof Meeting) => (e: { target: { value: string } }) => setM({ ...m, [k]: e.target.value })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!m.title.trim() || !m.start) return
    onSave({ ...m, title: m.title.trim(), place: m.place?.trim() || undefined, end: m.end || undefined })
  }
  return (
    <form onSubmit={submit} className="grid gap-3">
      <div>
        <label className="label" htmlFor="mf-title">Nama meeting / acara</label>
        <input id="mf-title" className="field" value={m.title} onChange={set('title')} required autoComplete="off" placeholder="Misal: Review sama mentor" />
      </div>
      <div>
        <label className="label" htmlFor="mf-date">Tanggal</label>
        <input id="mf-date" type="date" className="field" value={m.date} onChange={set('date')} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="mf-start">Mulai</label>
          <input id="mf-start" type="time" className="field" value={m.start} onChange={set('start')} required />
        </div>
        <div>
          <label className="label" htmlFor="mf-end">Selesai (opsional)</label>
          <input id="mf-end" type="time" className="field" value={m.end ?? ''} onChange={set('end')} />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="mf-place">Tempat / keterangan (opsional)</label>
        <input id="mf-place" className="field" value={m.place ?? ''} onChange={set('place')} autoComplete="off" placeholder="Misal: Ruang rapat, link Zoom" />
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        {onDelete ? <ConfirmDelete onConfirm={onDelete} /> : <span />}
        <button className="btn">Simpan</button>
      </div>
    </form>
  )
}

/** Daftar jam kerja + meeting untuk satu tanggal. Dipakai di Beranda dan halaman Jadwal. */
export function DayAgenda({ date, onEdit }: { date: string; onEdit: (m: Meeting) => void }) {
  const { meetings, settings } = useData()
  const work = settings.workHours[fromKey(date).getDay()]
  const list = meetings.filter((m) => m.date === date).sort((a, b) => a.start.localeCompare(b.start))

  return (
    <div>
      <p className="mb-2 flex items-center gap-2 font-bold">
        <Icon name="clock" className="size-[18px] text-lake-ink" />
        {work ? `Jam kerja ${formatTime(work.start)}–${formatTime(work.end)}` : 'Tidak ada jam kerja magang'}
      </p>
      {list.length === 0 ? (
        <p className="text-lake-ink">Belum ada meeting.</p>
      ) : (
        <ol>
          {list.map((m) => (
            <li key={m.id} className="pop-in">
              <button type="button" onClick={() => onEdit(m)} className="grid w-full grid-cols-[52px_1fr] gap-3 rounded-lg py-2 text-left hover:bg-white/50" aria-label={`Edit meeting ${m.title}`}>
                <time className="font-extrabold tabular-nums">{formatTime(m.start)}</time>
                <span className="min-w-0">
                  <b className="break-words">{m.title}</b>
                  {(m.end || m.place) && (
                    <small className="block text-sm text-lake-ink">
                      {m.end && `s/d ${formatTime(m.end)}`}
                      {m.end && m.place && ' · '}
                      {m.place}
                    </small>
                  )}
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}

/** Hook kecil: state untuk modal tambah/edit meeting. */
export function useMeetingEditor() {
  const { put, remove } = useData()
  const [editing, setEditing] = useState<{ m: Meeting; isNew: boolean } | null>(null)
  const openNew = (date: string) => setEditing({ m: { id: newId(), date, start: '09:00', title: '' }, isNew: true })
  const openEdit = (m: Meeting) => setEditing({ m, isNew: false })
  const modal = editing && (
    <Modal className="modal-hijau" title={editing.isNew ? 'Tambah jadwal' : 'Edit jadwal'} onClose={() => setEditing(null)}>
      <MeetingForm
        meeting={editing.m}
        onSave={(m) => { put('meetings', m); setEditing(null) }}
        onDelete={editing.isNew ? undefined : () => { remove('meetings', editing.m.id); setEditing(null) }}
      />
    </Modal>
  )
  return { openNew, openEdit, modal }
}

export function TodayScheduleCard() {
  const { openNew, openEdit, modal } = useMeetingEditor()
  const today = todayKey()
  return (
    <section className="card border-lake-line bg-lake" aria-labelledby="sched-h">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h2 id="sched-h" className="text-[19px]">Jadwal hari ini</h2>
        <button type="button" className="icon-btn -my-2 -mr-2 text-lake-ink hover:bg-white/60" onClick={() => openNew(today)} aria-label="Tambah meeting hari ini">
          <Icon name="plus" />
        </button>
      </div>
      <DayAgenda date={today} onEdit={openEdit} />
      {modal}
    </section>
  )
}

const PAW = (
  <svg viewBox="0 0 20 20" aria-hidden="true"><ellipse cx="10" cy="13.5" rx="4.8" ry="4" /><ellipse cx="3.8" cy="9" rx="2" ry="2.5" /><ellipse cx="7.8" cy="5" rx="2" ry="2.6" /><ellipse cx="12.3" cy="5" rx="2" ry="2.6" /><ellipse cx="16.3" cy="9" rx="2" ry="2.5" /></svg>
)

/** Kotak "Jam kerja per hari": sakelar tapak kucing + jam mulai/selesai. */
function WorkHoursEditor() {
  const { settings, saveSettings } = useData()
  const order = [1, 2, 3, 4, 5, 6, 0] // Senin dulu
  const setDay = (d: number, v: WorkDay) => {
    const wh = [...settings.workHours]
    wh[d] = v
    saveSettings({ ...settings, workHours: wh })
  }
  return (
    <section className="tile t-jam" aria-labelledby="wh-h">
      <h2 id="wh-h">Jam kerja per hari</h2>
      <ul>
        {order.map((d) => {
          const w = settings.workHours[d]
          return (
            <li key={d} className={w ? 'on' : ''}>
              <button
                type="button"
                role="switch"
                aria-checked={!!w}
                aria-label={`Magang hari ${DAY_NAMES[d]}`}
                className="paw-switch"
                onClick={() => setDay(d, w ? null : { start: '08:00', end: '17:00' })}
              >
                <span className="knob">{PAW}</span>
              </button>
              <b>{DAY_NAMES[d]}</b>
              {w ? (
                <span className="times">
                  <input type="time" value={w.start} onChange={(e) => setDay(d, { ...w, start: e.target.value })} aria-label={`Jam mulai ${DAY_NAMES[d]}`} />
                  –
                  <input type="time" value={w.end} onChange={(e) => setDay(d, { ...w, end: e.target.value })} aria-label={`Jam selesai ${DAY_NAMES[d]}`} />
                </span>
              ) : (
                <span className="off">Libur</span>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0) }
/** Posisi di garis waktu: "jam ke-n" dikali tinggi satu jam. Tingginya (--hour) diatur di jadwal.css,
 *  supaya di laptop garis waktunya mengecil/membesar mengikuti tinggi layar. */
const atHour = (h: number) => `calc(var(--hour) * ${h})`

/** Garis waktu satu hari: jam magang sebagai latar, meeting sebagai kartu sesuai jamnya. */
function DayTimeline({ date, onEdit, onAdd }: { date: string; onEdit: (m: Meeting) => void; onAdd: () => void }) {
  const { meetings, settings } = useData()
  const work = settings.workHours[fromKey(date).getDay()]
  const list = meetings.filter((m) => m.date === date).sort((a, b) => a.start.localeCompare(b.start))
  const span = list.map((m) => ({ m, s: toMin(m.start), e: Math.max(toMin(m.start) + 30, m.end ? toMin(m.end) : toMin(m.start) + 60) }))
  const startH = Math.min(8, work ? Math.floor(toMin(work.start) / 60) : 8, ...span.map((x) => Math.floor(x.s / 60)))
  const endH = Math.max(17, work ? Math.ceil(toMin(work.end) / 60) : 17, ...span.map((x) => Math.ceil(x.e / 60)))
  const y = (min: number) => (min - startH * 60) / 60
  // meeting yang bertabrakan dibagi ke beberapa kolom
  const cols: number[] = []
  const placed = span.map((x) => {
    let c = cols.findIndex((end) => end <= x.s)
    if (c < 0) { c = cols.length; cols.push(0) }
    cols[c] = x.e
    return { ...x, c }
  })
  const ncol = Math.max(1, cols.length)

  return (
    <section className="tile t-hari" aria-labelledby="day-h">
      <h2 id="day-h">{formatDayMonth(date)}</h2>
      {!work && list.length === 0 && (
        <p className="day-empty">Libur, belum ada meeting. <button type="button" onClick={onAdd}>+ Tambah meeting</button></p>
      )}
      <div className="timeline" style={{ ['--hours' as string]: endH - startH }}>
        {Array.from({ length: endH - startH + 1 }, (_, i) => (
          <div key={i} className="hour" style={{ top: atHour(i) }}><span>{String(startH + i).padStart(2, '0')}.00</span></div>
        ))}
        <div className="lane">
          {work && (
            <div className="work" style={{ top: atHour(y(toMin(work.start))), height: atHour(y(toMin(work.end)) - y(toMin(work.start))) }}>
              <b>Magang</b>
              <small>{formatTime(work.start)} – {formatTime(work.end)}</small>
            </div>
          )}
          {placed.map(({ m, s, e, c }) => {
            const left = work ? 42 : 0
            const w = (100 - left) / ncol
            return (
              <button
                key={m.id}
                type="button"
                className="meet"
                style={{ top: atHour(y(s)), height: `max(56px, ${atHour(y(e) - y(s))})`, left: `calc(${left + c * w}% + 4px)`, width: `calc(${w}% - 8px)` }}
                onClick={() => onEdit(m)}
                aria-label={`Edit meeting ${m.title}`}
              >
                <b>{m.title}</b>
                <small>{formatTime(m.start)}{m.end && ` – ${formatTime(m.end)}`}{m.place && ` · ${m.place}`}</small>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export default function SchedulePage() {
  const { meetings, settings } = useData()
  const [date, setDate] = useState(todayKey())
  const { openNew, openEdit, modal } = useMeetingEditor()
  const monday = mondayOf(date)
  const week = Array.from({ length: 7 }, (_, i) => addDays(monday, i))
  const today = todayKey()

  return (
    <ScenePage
      className="jadwal-page"
      title="Jadwal"
      sub={<>{formatRange(week[0], week[6])}{!week.includes(today) && <button type="button" className="to-today" onClick={() => setDate(today)}>Ke hari ini</button>}</>}
      actions={<button type="button" className="hero-pill" onClick={() => openNew(date)}>+ Meeting</button>}
    >
      <div className="scene-body jadwal-body">
        <section className="tile t-minggu" aria-label="Pilih hari">
          <button type="button" className="nav prev" onClick={() => setDate(addDays(date, -7))} aria-label="Minggu sebelumnya"><Icon name="left" /></button>
          {week.map((d) => {
            const dow = fromKey(d).getDay()
            const has = meetings.some((m) => m.date === d)
            const work = !!settings.workHours[dow]
            const on = d === date
            return (
              <button key={d} type="button" className={`day ${on ? 'on' : ''} ${d === today ? 'today' : ''}`} onClick={() => setDate(d)} aria-pressed={on} aria-label={formatLong(d)}>
                <span className="dn">{DAY_NAMES[dow].slice(0, 3)}</span>
                <span className="dd">{fromKey(d).getDate()}</span>
                <span className="dots" aria-hidden="true">{work && <i className="w" />}{has && <i className="m" />}</span>
              </button>
            )
          })}
          <button type="button" className="nav next" onClick={() => setDate(addDays(date, 7))} aria-label="Minggu berikutnya"><Icon name="right" /></button>
        </section>
        <div className="jadwal-grid">
          <DayTimeline date={date} onEdit={openEdit} onAdd={() => openNew(date)} />
          <WorkHoursEditor />
        </div>
      </div>
      {modal}
    </ScenePage>
  )
}
