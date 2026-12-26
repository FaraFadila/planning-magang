import { useState } from 'react'
import CopyButton from '../../components/CopyButton'
import Icon from '../../components/Icon'
import Modal from '../../components/Modal'
import { formatLong, formatTime, newId, todayKey, weekNumber } from '../../lib/dates'
import type { LogEntry } from '../../storage/types'
import { useData } from '../../store/DataContext'
import LogForm from './LogForm'
import { campusDate, defaultHours, entriesOfWeek, weeklyRecapText, weekRangeLabel } from './logic'

function useLogEditor() {
  const { put, remove, settings } = useData()
  const [editing, setEditing] = useState<{ l: LogEntry; isNew: boolean } | null>(null)
  const openNew = (date = todayKey()) => {
    const h = defaultHours(date, settings)
    setEditing({ l: { id: newId(), date, start: h.start, end: h.end, kegiatan: '', matakuliah: '', dipelajari: '', kendala: '' }, isNew: true })
  }
  const modal = editing && (
    <Modal title={editing.isNew ? 'Tambah log' : 'Edit log'} onClose={() => setEditing(null)}>
      <LogForm
        entry={editing.l}
        onSave={(l) => { put('logs', l); setEditing(null) }}
        onDelete={editing.isNew ? undefined : () => { remove('logs', editing.l.id); setEditing(null) }}
      />
    </Modal>
  )
  return { openNew, openEdit: (l: LogEntry) => setEditing({ l, isNew: false }), modal }
}

/** Kartu di Beranda: isi log hari ini langsung, seperti di demo. */
export function TodayLogCard() {
  const { logs, put, settings } = useData()
  const today = todayKey()
  const todays = logs.filter((l) => l.date === today)
  const [formKey, setFormKey] = useState(0)
  const [saved, setSaved] = useState(false)
  const { openEdit, modal } = useLogEditor()
  const h = defaultHours(today, settings)
  const blank: LogEntry = { id: `new-${formKey}`, date: today, start: h.start, end: h.end, kegiatan: '', matakuliah: '', dipelajari: '', kendala: '' }

  return (
    <section className="card border-leaf-line bg-leaf-bg" aria-labelledby="log-h">
      <h2 id="log-h" className="mb-2 text-[19px]">Log magang</h2>
      {todays.length > 0 && (
        <ul className="mb-3 grid gap-1">
          {todays.map((l) => (
            <li key={l.id}>
              <button type="button" onClick={() => openEdit(l)} className="flex w-full items-center gap-2 rounded-lg bg-white/60 px-3 py-2 text-left hover:bg-white">
                <Icon name="check" className="size-[18px] text-leaf" />
                <span className="min-w-0 flex-1 truncate font-bold">{l.kegiatan}</span>
                <Icon name="edit" className="size-[18px] text-soft" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <LogForm
        key={formKey}
        entry={blank}
        saveLabel={todays.length ? 'Tambah log lagi' : 'Simpan log'}
        onSave={(l) => {
          put('logs', { ...l, id: newId() })
          setFormKey((k) => k + 1)
          setSaved(true)
          setTimeout(() => setSaved(false), 2500)
        }}
      />
      {saved && <p role="status" className="mt-2 font-bold text-leaf">Log hari ini tersimpan.</p>}
      {modal}
    </section>
  )
}

/** Satu baris di rekap: label + isi + tombol salin, untuk ditempel kolom per kolom di web kampus. */
function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-2 border-b-[1.5px] border-dashed border-leaf-line py-1 last:border-0">
      <dt className="w-24 shrink-0 pt-2.5 text-sm font-extrabold md:w-28">{label}</dt>
      <dd className="min-w-0 flex-1 pt-2 break-words whitespace-pre-wrap">{value || <span className="text-soft">–</span>}</dd>
      <CopyButton small text={value} label={`Salin ${label.toLowerCase()}`} />
    </div>
  )
}

export default function LogPage() {
  const { logs, settings, saveSettings } = useData()
  const current = Math.max(1, weekNumber(todayKey(), settings.startDate))
  const [week, setWeek] = useState(current)
  const { openNew, openEdit, modal } = useLogEditor()
  const entries = entriesOfWeek(logs, week, settings.startDate)
  const recap = weeklyRecapText(entries, week, settings.startDate)
  const maxWeek = Math.max(current, ...logs.map((l) => weekNumber(l.date, settings.startDate)))

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mt-2 mb-3 flex flex-wrap items-center justify-between gap-3 md:mt-1">
        <h1 className="text-2xl md:text-[28px]">Log magang</h1>
        <button type="button" className="btn bg-leaf hover:bg-leaf-dark" onClick={() => openNew()}><Icon name="plus" /> Tambah log</button>
      </div>

      <section className="card mb-3.5 border-leaf-line bg-leaf-bg" aria-label="Pilih minggu">
        <div className="flex items-center justify-between gap-2">
          <button type="button" className="icon-btn text-leaf hover:bg-white/60" onClick={() => setWeek((w) => Math.max(1, w - 1))} disabled={week <= 1} aria-label="Minggu sebelumnya"><Icon name="left" /></button>
          <div className="text-center">
            <h2 className="text-[19px]">Minggu ke-{week}</h2>
            <p className="text-sm font-bold text-soft">{weekRangeLabel(week, settings.startDate)}</p>
          </div>
          <button type="button" className="icon-btn text-leaf hover:bg-white/60" onClick={() => setWeek((w) => Math.min(maxWeek, w + 1))} disabled={week >= maxWeek} aria-label="Minggu berikutnya"><Icon name="right" /></button>
        </div>
      </section>

      <section className="card border-leaf-line bg-leaf-bg" aria-labelledby="recap-h">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
          <h2 id="recap-h" className="text-[19px]">Rekap mingguan</h2>
          <CopyButton text={entries.length ? recap : ''} label="Salin semua" />
        </div>
        <p className="mb-3 text-sm text-soft">Tombol salin kecil di tiap kolom buat ditempel satu per satu ke logbook kampus.</p>
        {entries.length === 0 ? (
          <p className="py-2 text-soft">Belum ada log di minggu ini.</p>
        ) : (
          <ol className="grid gap-3">
            {entries.map((l, i) => (
              <li key={l.id} className="pop-in rounded-xl border-2 border-leaf-line bg-white/70 p-3">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <h3 className="font-sans text-base font-extrabold">{i + 1}. {formatLong(l.date)}</h3>
                  <button type="button" className="icon-btn" onClick={() => openEdit(l)} aria-label={`Edit log ${formatLong(l.date)}`}><Icon name="edit" /></button>
                </div>
                <dl>
                  <Field label="Tanggal" value={campusDate(l.date)} />
                  <Field label="Jam mulai" value={formatTime(l.start)} />
                  <Field label="Jam selesai" value={formatTime(l.end)} />
                  <Field label="Kegiatan" value={l.kegiatan} />
                  <Field label="Matakuliah" value={l.matakuliah} />
                  <Field label="Dipelajari" value={l.dipelajari} />
                  <Field label="Kendala" value={l.kendala} />
                </dl>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className="card mt-3.5 border-leaf-line bg-leaf-bg" aria-labelledby="start-h">
        <h2 id="start-h" className="mb-1 text-[17px]">Tanggal mulai magang</h2>
        <p className="mb-2 text-sm text-soft">Dipakai untuk menghitung "Minggu ke-".</p>
        <input
          type="date"
          className="field max-w-52 border-leaf-line"
          value={settings.startDate}
          onChange={(e) => e.target.value && saveSettings({ ...settings, startDate: e.target.value })}
          aria-label="Tanggal mulai magang"
        />
      </section>
      {modal}
    </div>
  )
}
