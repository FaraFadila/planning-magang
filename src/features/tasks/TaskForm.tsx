import { useState, type FormEvent } from 'react'
import ConfirmDelete from '../../components/ConfirmDelete'
import type { Priority, Task, TaskStatus } from '../../storage/types'
import { withStatus } from './logic'

/** Form lengkap untuk edit tugas (judul, prioritas, deadline, status). */
export default function TaskForm({ task, onSave, onDelete }: { task: Task; onSave: (t: Task) => void; onDelete?: () => void }) {
  const [title, setTitle] = useState(task.title)
  const [priority, setPriority] = useState<Priority>(task.priority)
  const [deadline, setDeadline] = useState(task.deadline ?? '')
  const [time, setTime] = useState(task.deadlineTime ?? '')
  const [status, setStatus] = useState<TaskStatus>(task.status)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onSave(withStatus({ ...task, title: title.trim(), priority, deadline: deadline || undefined, deadlineTime: deadline && time ? time : undefined }, status))
  }

  return (
    <form onSubmit={submit} className="grid gap-3">
      <div>
        <label className="label" htmlFor="tf-title">Nama tugas</label>
        <input id="tf-title" className="field" value={title} onChange={(e) => setTitle(e.target.value)} required autoComplete="off" />
      </div>
      <fieldset>
        <legend className="label">Prioritas</legend>
        <Segmented
          name="tf-priority"
          value={priority}
          onChange={setPriority}
          options={[['rendah', 'Santai'], ['sedang', 'Sedang'], ['tinggi', 'Penting']]}
        />
      </fieldset>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="tf-date">Deadline</label>
          <input id="tf-date" type="date" className="field" value={deadline} onChange={(e) => setDeadline(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="tf-time">Jam (opsional)</label>
          <input id="tf-time" type="time" className="field disabled:opacity-50" value={time} onChange={(e) => setTime(e.target.value)} disabled={!deadline} />
        </div>
      </div>
      <fieldset>
        <legend className="label">Status</legend>
        <Segmented
          name="tf-status"
          value={status}
          onChange={setStatus}
          options={[['belum', 'Belum'], ['dikerjakan', 'Dikerjakan'], ['selesai', 'Selesai']]}
        />
      </fieldset>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
        {onDelete ? <ConfirmDelete onConfirm={onDelete} /> : <span />}
        <button className="btn">Simpan</button>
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
