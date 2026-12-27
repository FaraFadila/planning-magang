import { useState } from 'react'
import CopyButton from '../../components/CopyButton'
import Icon from '../../components/Icon'
import Modal from '../../components/Modal'
import { addDays, DAY_NAMES, formatLong, formatShort, formatTime, fromKey, mondayOfWeek, newId, todayKey, weekNumber } from '../../lib/dates'
import ScenePage from '../scene/ScenePage'
import './log.css'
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

const PAW = (
  <svg className="paw" viewBox="0 0 20 20" aria-hidden="true"><ellipse cx="10" cy="13.5" rx="4.8" ry="4" /><ellipse cx="3.8" cy="9" rx="2" ry="2.5" /><ellipse cx="7.8" cy="5" rx="2" ry="2.6" /><ellipse cx="12.3" cy="5" rx="2" ry="2.6" /><ellipse cx="16.3" cy="9" rx="2" ry="2.5" /></svg>
)

/** Satu kolom isian log + tombol salin, untuk ditempel kolom per kolom di logbook kampus. */
function Field({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className={`lf ${tone}`}>
      <div className="lf-head">
        <span>{label}</span>
        <CopyButton small text={value} label={`Salin ${label.toLowerCase()}`} />
      </div>
      <div className="lf-val">{value || <span className="dash">–</span>}</div>
    </div>
  )
}

/** Semua kolom satu log sebagai teks (untuk "Salin semua"). */
function entryText(l: LogEntry) {
  return [
    `Tanggal: ${campusDate(l.date)}`,
    `Jam mulai: ${formatTime(l.start)}`,
    `Jam selesai: ${formatTime(l.end)}`,
    `Kegiatan: ${l.kegiatan}`,
    `Matakuliah: ${l.matakuliah || '-'}`,
    `Dipelajari: ${l.dipelajari || '-'}`,
    `Kendala: ${l.kendala || '-'}`,
  ].join('\n')
}

function EntryFields({ l }: { l: LogEntry }) {
  return (
    <div className="lf-grid">
      <Field label="Tanggal" value={campusDate(l.date)} tone="g small" />
      <Field label="Jam mulai" value={formatTime(l.start)} tone="g small" />
      <Field label="Jam selesai" value={formatTime(l.end)} tone="g small" />
      <Field label="Kegiatan" value={l.kegiatan} tone="peach" />
      <Field label="Matakuliah" value={l.matakuliah} tone="blue" />
      <Field label="Dipelajari" value={l.dipelajari} tone="green" />
      <Field label="Kendala" value={l.kendala} tone="pink" />
    </div>
  )
}

export default function LogPage() {
  const { logs, settings, saveSettings } = useData()
  const today = todayKey()
  const current = Math.max(1, weekNumber(today, settings.startDate))
  const [week, setWeek] = useState(current)
  const { openNew, openEdit, modal } = useLogEditor()
  const entries = entriesOfWeek(logs, week, settings.startDate)
  const recap = weeklyRecapText(entries, week, settings.startDate)
  const maxWeek = Math.max(current, ...logs.map((l) => weekNumber(l.date, settings.startDate)))
  const mon = mondayOfWeek(week, settings.startDate)
  const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i))
  const pickDefault = (ds: string[], es: LogEntry[]) => (ds.includes(today) ? today : es[0]?.date ?? ds[0])
  const [picked, setPicked] = useState<string | null>(null)
  const day = picked && days.includes(picked) ? picked : pickDefault(days, entries)
  const dayEntries = entries.filter((l) => l.date === day)
  const filled = new Set(entries.map((l) => l.date)).size
  const goWeek = (w: number) => { setWeek(w); setPicked(null) }
  // satu-satunya tombol tambah log: ada di kotak hari, menyebut harinya supaya jelas log-nya masuk ke tanggal mana
  const dayLabel = day === today ? 'hari ini' : `${DAY_NAMES[fromKey(day).getDay()]}, ${formatShort(day)}`

  return (
    <ScenePage
      className="log-page"
      title="Log magang"
      sub={filled ? `${filled} hari udah dicatat minggu ini` : 'Belum ada log minggu ini'}
    >
      <div className="scene-body log-grid">
        <div className="log-side">
          <section className="tile t-week" aria-labelledby="wk-h">
            <div className="head">
              <h2 id="wk-h">Minggu ke</h2>
              <span className="wk-nav">
                <button type="button" onClick={() => goWeek(Math.max(1, week - 1))} disabled={week <= 1} aria-label="Minggu sebelumnya"><Icon name="left" /></button>
                <button type="button" onClick={() => goWeek(Math.min(maxWeek, week + 1))} disabled={week >= maxWeek} aria-label="Minggu berikutnya"><Icon name="right" /></button>
              </span>
            </div>
            <div className="big">{week}</div>
            <p className="wk-range">{weekRangeLabel(week, settings.startDate)}</p>
            <ul className="wk-days">
              {days.map((d) => {
                const has = entries.some((l) => l.date === d)
                return (
                  <li key={d}>
                    <button type="button" className={d === day ? 'on' : ''} aria-pressed={d === day} onClick={() => setPicked(d)} aria-label={`${formatLong(d)}${has ? ', ada log' : ''}`}>
                      <b>{DAY_NAMES[fromKey(d).getDay()].slice(0, 3)}</b> {formatShort(d)}
                      {has && PAW}
                    </button>
                  </li>
                )
              })}
            </ul>
            <div className="wk-copy"><CopyButton text={entries.length ? recap : ''} label="Salin rekap minggu ini" /></div>
          </section>
          <section className="tile t-start" aria-labelledby="start-h">
            <h2 id="start-h">Mulai magang</h2>
            <p>Buat ngitung minggu ke berapa.</p>
            <input
              type="date"
              value={settings.startDate}
              onChange={(e) => e.target.value && saveSettings({ ...settings, startDate: e.target.value })}
              aria-label="Tanggal mulai magang"
            />
          </section>
        </div>

        <section className="tile t-day" aria-labelledby="dayl-h">
          <div className="head">
            <h2 id="dayl-h">{formatLong(day)}</h2>
            {dayEntries.length === 1 && (
              <span className="day-actions">
                <button type="button" className="icon-btn" onClick={() => openEdit(dayEntries[0])} aria-label={`Edit log ${formatLong(day)}`}><Icon name="edit" /></button>
                <CopyButton text={entryText(dayEntries[0])} label="Salin semua" />
              </span>
            )}
          </div>
          {dayEntries.length === 0 ? (
            <div className="day-none">
              <p>Belum ada log di hari ini.</p>
              <button type="button" className="hero-pill" onClick={() => openNew(day)}>+ Tambah log {dayLabel}</button>
            </div>
          ) : dayEntries.length === 1 ? (
            <EntryFields l={dayEntries[0]} />
          ) : (
            dayEntries.map((l, i) => (
              <div key={l.id} className="multi">
                <div className="head">
                  <h3>Log {i + 1}</h3>
                  <span className="day-actions">
                    <button type="button" className="icon-btn" onClick={() => openEdit(l)} aria-label={`Edit log ${i + 1} ${formatLong(day)}`}><Icon name="edit" /></button>
                    <CopyButton text={entryText(l)} label="Salin semua" />
                  </span>
                </div>
                <EntryFields l={l} />
              </div>
            ))
          )}
          {dayEntries.length > 0 && (
            <div className="day-add"><button type="button" className="hero-pill" onClick={() => openNew(day)}>+ Tambah log lagi</button></div>
          )}
        </section>
      </div>
      {modal}
    </ScenePage>
  )
}
