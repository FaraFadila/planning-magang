import { useState, type FormEvent } from 'react'
import ConfirmDelete from '../../components/ConfirmDelete'
import Icon from '../../components/Icon'
import Modal from '../../components/Modal'
import { addDays, DAY_NAMES, formatLong, formatShort, formatTime, fromKey, mondayOf, newId, todayKey } from '../../lib/dates'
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
    <Modal title={editing.isNew ? 'Tambah meeting' : 'Edit meeting'} onClose={() => setEditing(null)}>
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

function WorkHoursEditor() {
  const { settings, saveSettings } = useData()
  const order = [1, 2, 3, 4, 5, 6, 0] // Senin dulu
  const setDay = (d: number, v: WorkDay) => {
    const wh = [...settings.workHours]
    wh[d] = v
    saveSettings({ ...settings, workHours: wh })
  }
  return (
    <section className="card border-lake-line bg-lake" aria-labelledby="wh-h">
      <h2 id="wh-h" className="mb-1 text-[19px]">Jam kerja per hari</h2>
      <p className="mb-2 text-sm text-lake-ink">Centang hari magang, lalu atur jamnya.</p>
      <ul className="grid gap-1">
        {order.map((d) => {
          const w = settings.workHours[d]
          return (
            <li key={d} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-1">
              <label className="flex min-h-11 w-28 cursor-pointer items-center gap-2 font-bold">
                <input type="checkbox" className="size-5 accent-rose" checked={!!w} onChange={(e) => setDay(d, e.target.checked ? { start: '08:00', end: '17:00' } : null)} />
                {DAY_NAMES[d]}
              </label>
              {w ? (
                <span className="flex items-center gap-2">
                  <input type="time" className="field w-[8.75rem] border-lake-line py-1.5" value={w.start} onChange={(e) => setDay(d, { ...w, start: e.target.value })} aria-label={`Jam mulai ${DAY_NAMES[d]}`} />
                  –
                  <input type="time" className="field w-[8.75rem] border-lake-line py-1.5" value={w.end} onChange={(e) => setDay(d, { ...w, end: e.target.value })} aria-label={`Jam selesai ${DAY_NAMES[d]}`} />
                </span>
              ) : (
                <span className="text-sm text-lake-ink">Libur</span>
              )}
            </li>
          )
        })}
      </ul>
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
    <div className="mx-auto max-w-5xl">
      <h1 className="mt-2 mb-3 text-2xl md:mt-1 md:text-[28px]">Jadwal</h1>
      <div className="grid items-start gap-3.5 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-[18px]">
        <section className="card border-lake-line bg-lake" aria-label="Jadwal mingguan">
          <div className="mb-2 flex items-center justify-between gap-2">
            <button type="button" className="icon-btn text-lake-ink hover:bg-white/60" onClick={() => setDate(addDays(date, -7))} aria-label="Minggu sebelumnya"><Icon name="left" /></button>
            <span className="text-center font-extrabold">
              {formatShort(week[0])} – {formatShort(week[6])}
              {!week.includes(today) && (
                <button type="button" className="ml-2 text-sm font-bold text-rose underline" onClick={() => setDate(today)}>Ke hari ini</button>
              )}
            </span>
            <button type="button" className="icon-btn text-lake-ink hover:bg-white/60" onClick={() => setDate(addDays(date, 7))} aria-label="Minggu berikutnya"><Icon name="right" /></button>
          </div>
          <div className="mb-4 grid grid-cols-7 gap-1">
            {week.map((d) => {
              const dow = fromKey(d).getDay()
              const has = meetings.some((m) => m.date === d)
              const work = !!settings.workHours[dow]
              const on = d === date
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDate(d)}
                  aria-pressed={on}
                  aria-label={formatLong(d)}
                  className={`flex min-h-14 flex-col items-center justify-center rounded-xl border-2 text-sm font-bold transition-colors ${on ? 'border-lake-ink bg-white' : work ? 'border-lake-line bg-white/60 hover:bg-white' : 'border-transparent hover:bg-white/50'}`}
                >
                  <span className={d === today ? 'text-rose' : 'text-lake-ink'}>{DAY_NAMES[dow].slice(0, 3)}</span>
                  <span className="text-base">{fromKey(d).getDate()}</span>
                  <span className={`size-1.5 rounded-full ${has ? 'bg-rose' : 'bg-transparent'}`} aria-hidden="true" />
                </button>
              )
            })}
          </div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <h2 className="text-[17px]">{formatLong(date)}</h2>
            <button type="button" className="btn shrink-0" onClick={() => openNew(date)}><Icon name="plus" /> Meeting</button>
          </div>
          <DayAgenda date={date} onEdit={openEdit} />
        </section>
        <WorkHoursEditor />
      </div>
      {modal}
    </div>
  )
}
