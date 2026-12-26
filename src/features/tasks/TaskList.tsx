import { useState, type FormEvent } from 'react'
import Icon from '../../components/Icon'
import Modal from '../../components/Modal'
import { formatTime, newId, relativeDay } from '../../lib/dates'
import type { Priority, Task } from '../../storage/types'
import { useData } from '../../store/DataContext'
import { celebrate } from '../garden/events'
import { isOverdue, PRIORITY_LABEL, withStatus } from './logic'
import TaskForm from './TaskForm'

/** Checkbox berbentuk bunga sakura (dari demo). */
function FlowerCheck({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="relative flex size-11 shrink-0 cursor-pointer items-center justify-center">
      <input type="checkbox" className="peer absolute inset-0 m-0 cursor-pointer opacity-0" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
      <svg viewBox="0 0 28 28" className="size-7 rounded-full transition-transform peer-checked:scale-110 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-rose" aria-hidden="true">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="14" cy="7.6" rx="4.7" ry="5.8" transform={`rotate(${a} 14 14)`} className={checked ? 'fill-sakura stroke-[#cf6f88]' : 'fill-white stroke-[#d79aa7]'} strokeWidth="1.6" />
        ))}
        <circle cx="14" cy="14" r="3.4" className={checked ? 'fill-[#ffe08a] stroke-[#d9a53c]' : 'fill-white stroke-[#d79aa7]'} strokeWidth="1.4" />
      </svg>
    </label>
  )
}

const PRIORITY_STYLE: Record<Priority, string> = {
  tinggi: 'text-rose font-extrabold',
  sedang: 'text-[#8a6a1f] font-bold',
  rendah: 'text-soft font-bold',
}

export function TaskRow({ task }: { task: Task }) {
  const { put, remove } = useData()
  const [editing, setEditing] = useState(false)
  const done = task.status === 'selesai'
  const late = isOverdue(task)

  const toggle = (v: boolean) => {
    put('tasks', withStatus(task, v ? 'selesai' : 'belum'))
    if (v) setTimeout(() => celebrate(task.id), 0)
  }

  return (
    <li className="pop-in flex items-center gap-1 border-b-[1.5px] border-dashed border-dash last:border-0">
      <FlowerCheck checked={done} onChange={toggle} label={`Tandai "${task.title}" selesai`} />
      <button type="button" onClick={() => setEditing(true)} className="flex min-h-[52px] min-w-0 flex-1 flex-col justify-center rounded-lg py-1.5 pl-1 text-left hover:bg-blush/50">
        <span className={`font-bold break-words ${done ? 'text-soft line-through' : ''}`}>{task.title}</span>
        <span className="flex flex-wrap gap-x-2 text-sm text-soft">
          {task.priority !== 'sedang' && !done && <span className={PRIORITY_STYLE[task.priority]}>{PRIORITY_LABEL[task.priority]}</span>}
          {task.status === 'dikerjakan' && <span className="font-bold text-lake-ink">• Dikerjakan</span>}
          {task.deadline && (
            <span className={late ? 'font-extrabold text-rose' : ''}>
              {late ? 'Lewat: ' : ''}
              {relativeDay(task.deadline)}
              {task.deadlineTime && ` ${formatTime(task.deadlineTime)}`}
            </span>
          )}
        </span>
      </button>
      <button type="button" className="icon-btn" onClick={() => setEditing(true)} aria-label={`Edit "${task.title}"`}>
        <Icon name="edit" />
      </button>
      {editing && (
        <Modal title="Edit tugas" onClose={() => setEditing(false)}>
          <TaskForm
            task={task}
            onSave={(t) => {
              const justDone = t.status === 'selesai' && !done
              put('tasks', t)
              setEditing(false)
              if (justDone) setTimeout(() => celebrate(t.id), 0)
            }}
            onDelete={() => remove('tasks', task.id)}
          />
        </Modal>
      )}
    </li>
  )
}

/** Form cepat: ketik nama tugas lalu Enter. Prioritas & deadline bisa diatur lewat "Atur detail". */
export function QuickAdd({ defaultDeadline }: { defaultDeadline?: string }) {
  const { put } = useData()
  const [title, setTitle] = useState('')
  const [more, setMore] = useState(false)
  const [priority, setPriority] = useState<Priority>('sedang')
  const [deadline, setDeadline] = useState(defaultDeadline ?? '')
  const [time, setTime] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const t = title.trim()
    if (!t) return
    put('tasks', {
      id: newId(),
      title: t,
      priority,
      deadline: deadline || undefined,
      deadlineTime: deadline && time ? time : undefined,
      status: 'belum',
      createdAt: new Date().toISOString(),
    })
    setTitle('')
    setPriority('sedang')
    setTime('')
  }

  return (
    <form onSubmit={submit} className="mt-3.5">
      <div className="flex gap-2">
        <input className="field" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Tulis tugas baru" aria-label="Tugas baru" autoComplete="off" />
        <button className="btn">Tambah</button>
      </div>
      <button type="button" className="mt-1 min-h-9 text-sm font-bold text-soft underline-offset-2 hover:underline" onClick={() => setMore((v) => !v)} aria-expanded={more}>
        {more ? 'Sembunyikan detail' : 'Atur prioritas & deadline'}
      </button>
      {more && (
        <div className="pop-in mt-1 grid gap-2 sm:grid-cols-[1fr_auto_auto]">
          <select className="field" value={priority} onChange={(e) => setPriority(e.target.value as Priority)} aria-label="Prioritas">
            <option value="rendah">Prioritas: Santai</option>
            <option value="sedang">Prioritas: Sedang</option>
            <option value="tinggi">Prioritas: Penting</option>
          </select>
          <div className="grid grid-cols-2 gap-2 sm:contents">
            <input type="date" className="field" value={deadline} onChange={(e) => setDeadline(e.target.value)} aria-label="Tanggal deadline" />
            <input type="time" className="field disabled:opacity-50" value={time} onChange={(e) => setTime(e.target.value)} aria-label="Jam deadline" disabled={!deadline} />
          </div>
        </div>
      )}
    </form>
  )
}

export function TaskListView({ tasks, empty }: { tasks: Task[]; empty: string }) {
  if (!tasks.length) return <p className="py-4 text-soft">{empty}</p>
  return (
    <ul>
      {tasks.map((t) => (
        <TaskRow key={t.id} task={t} />
      ))}
    </ul>
  )
}
