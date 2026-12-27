import { useEffect, useState } from 'react'
import Icon from '../../components/Icon'
import Modal from '../../components/Modal'
import { formatTime, newId, relativeDay, todayKey } from '../../lib/dates'
import { hrefOf } from '../../lib/router'
import type { Priority, Task } from '../../storage/types'
import { useData } from '../../store/DataContext'
import { celebrate } from '../garden/events'
import { isForToday, isOverdue, PRIORITY_LABEL, withStatus } from './logic'
import TaskForm from './TaskForm'

/** Ikon kucing yang sama dengan ikon tab (public/favicon.svg). */
const CAT_ICON = `${import.meta.env.BASE_URL}favicon.svg`

/** Checkbox berbentuk kucing (selalu berwarna). Saat selesai, muncul tanda centang hijau di pojok. */
function CatCheck({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="relative flex size-11 shrink-0 cursor-pointer items-center justify-center">
      <input type="checkbox" className="peer absolute inset-0 m-0 cursor-pointer opacity-0" checked={checked} onChange={(e) => onChange(e.target.checked)} aria-label={label} />
      <span className="relative rounded-full transition-transform peer-checked:scale-110 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-rose">
        <img src={CAT_ICON} alt="" className="size-8" draggable={false} />
        {checked && (
          <span className="pop-in absolute -right-1 -bottom-1 flex size-4 items-center justify-center rounded-full border-2 border-paper bg-leaf text-white" aria-hidden="true">
            <Icon name="check" className="size-2.5" />
          </span>
        )}
      </span>
    </label>
  )
}

const chip = 'inline-flex items-center gap-1 rounded-full border px-2 py-px text-xs font-extrabold'
const PRIORITY_CHIP: Record<Priority, string> = {
  tinggi: 'border-rose/40 bg-[#fde3ea] text-rose',
  sedang: 'border-[#e6cf8a] bg-butter text-[#7a5b12]',
  rendah: 'border-leaf-line bg-leaf-bg text-leaf',
}

/** Label deadline yang jelas: "Deadline Besok, 15.00" — merah kalau terlambat, kuning kalau hari ini. */
function DeadlineChip({ task }: { task: Task }) {
  if (!task.deadline) return null
  const late = isOverdue(task)
  const today = task.deadline === todayKey()
  const tone = late ? 'border-rose bg-rose text-white' : today ? 'border-[#e6b54a] bg-[#fff1bf] text-[#7a5b12]' : 'border-line bg-white text-soft'
  return (
    <span className={`${chip} ${tone}`}>
      <Icon name="clock" className="size-3.5" />
      {late ? 'Terlambat · ' : 'Deadline '}
      {relativeDay(task.deadline)}
      {task.deadlineTime && `, ${formatTime(task.deadlineTime)}`}
    </span>
  )
}

export function TaskRow({ task }: { task: Task }) {
  const { put, remove } = useData()
  const [editing, setEditing] = useState(false)
  const done = task.status === 'selesai'

  const toggle = (v: boolean) => {
    put('tasks', withStatus(task, v ? 'selesai' : 'belum'))
    if (v) setTimeout(() => celebrate(task.id), 0)
  }

  return (
    <li className="pop-in flex items-start gap-1 border-b-[1.5px] border-dashed border-dash py-1 last:border-0">
      <CatCheck checked={done} onChange={toggle} label={`Tandai "${task.title}" selesai`} />
      <button type="button" onClick={() => setEditing(true)} className="flex min-h-11 min-w-0 flex-1 flex-col justify-center gap-1 rounded-lg py-1.5 pl-1 text-left hover:bg-blush/50" aria-label={`Buka detail "${task.title}"`}>
        <span className={`font-bold break-words ${done ? 'text-soft line-through' : ''}`}>{task.title}</span>
        {task.detail && <span className={`line-clamp-1 text-sm break-words ${done ? 'text-soft/70' : 'text-soft'}`}>📝 {task.detail}</span>}
        {!done && (
          <span className="flex flex-wrap gap-1.5">
            <DeadlineChip task={task} />
            <span className={`${chip} ${PRIORITY_CHIP[task.priority]}`}>{PRIORITY_LABEL[task.priority]}</span>
            {task.status === 'dikerjakan' && <span className={`${chip} border-lake-line bg-lake text-lake-ink`}>Sedang dikerjakan</span>}
          </span>
        )}
      </button>
      <button type="button" className="icon-btn mt-0.5" onClick={() => setEditing(true)} aria-label={`Edit "${task.title}"`}>
        <Icon name="edit" />
      </button>
      {editing && (
        <Modal title="Detail tugas" onClose={() => setEditing(false)}>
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

/** Tombol besar "+ Tambah tugas" yang membuka form lengkap (nama, detail, deadline, prioritas). */
/** Buka form "Tambah tugas" dari tempat lain (misal tombol "Tanam tugas pertama" di Kebun tugas). */
const ADD_EVENT = 'buka-tambah-tugas'
export const openAddTask = () => window.dispatchEvent(new Event(ADD_EVENT))

export function AddTask({ showsAll = false, onShowAll }: { showsAll?: boolean; onShowAll?: () => void }) {
  const { put } = useData()
  const [open, setOpen] = useState<Task | null>(null)
  const [msg, setMsg] = useState('')

  const start = () => {
    setMsg('')
    setOpen({ id: newId(), title: '', priority: 'sedang', status: 'belum', createdAt: '' })
  }
  useEffect(() => {
    window.addEventListener(ADD_EVENT, start)
    return () => window.removeEventListener(ADD_EVENT, start)
  }, [])

  return (
    <div className="mt-3">
      <button type="button" className="btn w-full" onClick={start}>
        <Icon name="plus" /> Tambah tugas
      </button>
      {msg && (
        <p role="status" className="pop-in mt-2 text-sm font-bold text-leaf">
          {msg}{' '}
          {onShowAll ? (
            <button type="button" className="underline" onClick={onShowAll}>Lihat semua tugas</button>
          ) : (
            <a href={hrefOf('tugas')} className="underline">Lihat semua tugas</a>
          )}
        </p>
      )}
      {open && (
        <Modal title="Tambah tugas" onClose={() => setOpen(null)}>
          <TaskForm
            task={open}
            isNew
            onSave={(t) => {
              const task = { ...t, createdAt: new Date().toISOString() }
              put('tasks', task)
              setOpen(null)
              // Tugas dengan deadline nanti tidak tampil di "Tugas hari ini", jadi beri tahu tersimpan di mana.
              setMsg(!showsAll && !isForToday(task) ? `"${task.title}" tersimpan dengan deadline ${relativeDay(task.deadline!)}. Tugas ini muncul di sini saat harinya tiba.` : '')
            }}
          />
        </Modal>
      )}
    </div>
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
