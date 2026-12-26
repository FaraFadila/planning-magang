import { useState, type FormEvent } from 'react'
import ConfirmDelete from '../../components/ConfirmDelete'
import { addDays, formatLong, todayKey } from '../../lib/dates'
import type { Priority, Task, TaskStatus } from '../../storage/types'
import { withStatus } from './logic'

/**
 * Form tugas yang sama untuk TAMBAH dan EDIT.
 * Semua pilihan langsung terlihat dan berlabel: nama, detail, deadline, prioritas, (status saat edit).
 */
export default function TaskForm({ task, isNew = false, onSave, onDelete }: { task: Task; isNew?: boolean; onSave: (t: Task) => void; onDelete?: () => void }) {
  const [title, setTitle] = useState(task.title)
  const [detail, setDetail] = useState(task.detail ?? '')
  const [priority, setPriority] = useState<Priority>(task.priority)
  const [deadline, setDeadline] = useState(task.deadline ?? '')
  const [time, setTime] = useState(task.deadlineTime ?? '')
  const [status, setStatus] = useState<TaskStatus>(task.status)
  const [error, setError] = useState('')

  const today = todayKey()
  const tomorrow = addDays(today, 1)
  const quick: [string, string][] = [['', 'Tanpa deadline'], [today, 'Hari ini'], [tomorrow, 'Besok']]
  const isQuick = quick.some(([v]) => v === deadline)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return setError('Tulis nama tugasnya dulu, ya.')
    onSave(
      withStatus(
        { ...task, title: title.trim(), detail: detail.trim() || undefined, priority, deadline: deadline || undefined, deadlineTime: deadline && time ? time : undefined },
        status,
      ),
    )
  }

  return (
    <form onSubmit={submit} className="grid gap-4" noValidate>
      <div>
        <label className="label" htmlFor="tf-title">Nama tugas</label>
        <input id="tf-title" className="field" value={title} onChange={(e) => { setTitle(e.target.value); setError('') }} autoComplete="off" placeholder="Misal: Revisi laporan bab 2" />
        {error && <p role="alert" className="mt-1 text-sm font-bold text-rose">{error}</p>}
      </div>

      <div>
        <label className="label" htmlFor="tf-detail">Detail <span className="font-bold text-soft">(opsional)</span></label>
        <textarea id="tf-detail" rows={3} className="field" value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Misal: bagian metode, kirim ke mentor lewat email" />
      </div>

      <fieldset>
        <legend className="label">Deadline</legend>
        <div className="mb-2 flex flex-wrap gap-2">
          {quick.map(([v, label]) => (
            <button
              key={label}
              type="button"
              onClick={() => { setDeadline(v); if (!v) setTime('') }}
              aria-pressed={deadline === v}
              className={`min-h-11 rounded-xl border-2 px-3 text-sm font-bold transition-colors ${deadline === v ? 'border-rose bg-sakura' : 'border-line bg-white hover:bg-blush'}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-bold text-soft" htmlFor="tf-date">Atau pilih tanggal</label>
            <input id="tf-date" type="date" className={`field ${deadline && !isQuick ? 'border-rose' : ''}`} value={deadline} onChange={(e) => setDeadline(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-bold text-soft" htmlFor="tf-time">Jam (opsional)</label>
            <input id="tf-time" type="time" className="field disabled:opacity-50" value={time} onChange={(e) => setTime(e.target.value)} disabled={!deadline} />
          </div>
        </div>
        <p className="mt-1 text-sm text-soft">{deadline ? `Deadline: ${formatLong(deadline)}` : 'Tugas tanpa deadline muncul di "Tugas hari ini" sampai selesai.'}</p>
      </fieldset>

      <fieldset>
        <legend className="label">Prioritas</legend>
        <Segmented name="tf-priority" value={priority} onChange={setPriority} options={[['rendah', 'Santai'], ['sedang', 'Sedang'], ['tinggi', 'Penting']]} />
      </fieldset>

      {!isNew && (
        <fieldset>
          <legend className="label">Status</legend>
          <Segmented name="tf-status" value={status} onChange={setStatus} options={[['belum', 'Belum'], ['dikerjakan', 'Dikerjakan'], ['selesai', 'Selesai']]} />
        </fieldset>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {onDelete ? <ConfirmDelete onConfirm={onDelete} /> : <span />}
        <button className="btn">{isNew ? 'Tambah tugas' : 'Simpan'}</button>
      </div>
    </form>
  )
}

/** Pilihan berbentuk tombol berjejer (lebih gampang dipencet daripada dropdown). */
export function Segmented<T extends string>({ name, value, onChange, options }: { name: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl border-2 border-line bg-white p-1">
      {options.map(([v, label]) => (
        <label key={v} className={`flex min-h-10 cursor-pointer items-center justify-center rounded-lg px-2 text-sm font-bold transition-colors has-focus-visible:outline-3 has-focus-visible:outline-rose ${value === v ? 'bg-sakura' : 'hover:bg-blush'}`}>
          <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} className="sr-only" />
          {label}
        </label>
      ))}
    </div>
  )
}
