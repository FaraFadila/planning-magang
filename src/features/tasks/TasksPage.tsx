import { useState } from 'react'
import { useData } from '../../store/DataContext'
import { Segmented } from './TaskForm'
import { isForToday, sortTasks } from './logic'
import { AddTask, TaskListView } from './TaskList'

export function TodayTasksCard() {
  const { tasks } = useData()
  const today = sortTasks(tasks.filter((t) => isForToday(t)))
  const done = today.filter((t) => t.status === 'selesai').length
  return (
    <section className="card border-line bg-paper" aria-labelledby="today-h">
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <h2 id="today-h" className="text-[19px]">Tugas hari ini</h2>
        {today.length > 0 && <span className="text-sm font-bold text-soft">{done} dari {today.length} selesai</span>}
      </div>
      <TaskListView tasks={today} empty={'Belum ada tugas untuk hari ini. Klik "Tambah tugas" di bawah, ya.'} />
      <AddTask />
    </section>
  )
}

export default function TasksPage() {
  const { tasks } = useData()
  const [tab, setTab] = useState<'hari' | 'semua'>('hari')
  const today = sortTasks(tasks.filter((t) => isForToday(t)))
  const all = sortTasks(tasks)
  const list = tab === 'hari' ? today : all
  const done = list.filter((t) => t.status === 'selesai').length

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mt-2 mb-3 text-2xl md:mt-1 md:text-[28px]">Tugas</h1>
      <div className="mb-3 max-w-xs">
        <Segmented name="task-tab" value={tab} onChange={setTab} options={[['hari', 'Hari ini'], ['semua', 'Semua']]} />
      </div>
      <section className="card border-line bg-paper" aria-label={tab === 'hari' ? 'Tugas hari ini' : 'Semua tugas'}>
        {list.length > 0 && (
          <p className="mb-1 text-sm font-bold text-soft">
            {done} dari {list.length} selesai
            {tab === 'hari' && ' · tugas yang belum selesai otomatis muncul lagi besok'}
          </p>
        )}
        <TaskListView tasks={list} empty={tab === 'hari' ? 'Belum ada tugas untuk hari ini.' : 'Belum ada tugas sama sekali.'} />
        <AddTask showsAll={tab === 'semua'} onShowAll={() => setTab('semua')} />
      </section>
    </div>
  )
}
