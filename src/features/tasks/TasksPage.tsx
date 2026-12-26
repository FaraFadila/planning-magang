import { useEffect, useRef, useState } from 'react'
import { startSidebarCat } from '../../layout/sidebarCat'
import { useData } from '../../store/DataContext'
import ScenePage, { HeroTabs } from '../scene/ScenePage'
import './pages.css'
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

/** Bunga kecil di "Kebun tugas": mekar kalau tugasnya selesai, kuncup kalau belum. */
function KebunFlower({ x, done, i }: { x: number; done: boolean; i: number }) {
  const [col, line] = [['#ff9db5', '#c9566f'], ['#fff3b8', '#d9a53c'], ['#ffc3a0', '#d9824f'], ['#c9b6f0', '#8a6cc9']][i % 4]
  const h = done ? 58 : 46
  return (
    <g transform={`translate(${x} 118)`} className={done ? 'mekar' : 'kuncup'}>
      <path d={`M0 0V-${h}`} stroke="#5e9a45" strokeWidth="3.4" strokeLinecap="round" />
      <path d={`M0 -${h * 0.35}q-10-4-13-12q10 0 13 8M0 -${h * 0.5}q10-4 13-12q-10 0-13 8`} fill="#5e9a45" />
      <g transform={`translate(0 -${h})`}>
        {done ? (
          <>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cy="-6.6" rx="5.4" ry="7" transform={`rotate(${a})`} fill={col} stroke={line} strokeWidth="1.4" />
            ))}
            <circle r="4" fill="#ffd968" stroke="#d9a53c" strokeWidth="1.2" />
          </>
        ) : (
          <>
            <path d="M0 -17C7 -12 7 -4 0 1C-7 -4 -7 -12 0 -17Z" fill={col} stroke={line} strokeWidth="1.4" />
            <path d="M0 2C-7 1-9-5-7-10C-4-6-2-3 0 2C2-3 4-6 7-10C9-5 7 1 0 2Z" fill="#7cb85c" stroke="#4d8436" strokeWidth="1.2" strokeLinejoin="round" />
          </>
        )}
      </g>
    </g>
  )
}

/** Kucing abu-abu belang (beda dengan kucing oren di sidebar). */
const KEBUN_CAT = { b: '#c9c4c8', m: 'tabby', a: '#96909a', tail: '#c9c4c8', belly: '#fbf8f8', scarf: '#8fc1e3' }

/** Kotak "Kebun tugas": jumlah tugas hari ini yang selesai + kebun kecil berisi bunga tiap tugas. */
function KebunTugas({ today }: { today: ReturnType<typeof sortTasks> }) {
  const done = today.filter((t) => t.status === 'selesai').length
  const shown = today.slice(0, 7)
  const gap = 34
  const x0 = 170 - ((shown.length - 1) * gap) / 2
  const canvas = useRef<HTMLCanvasElement>(null)
  const ground = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!canvas.current || !ground.current) return
    const c = startSidebarCat(canvas.current, ground.current, KEBUN_CAT)
    return () => c.stop()
  }, [])
  return (
    <section className="tile t-kebun" aria-labelledby="kebun-h">
      <h2 id="kebun-h">Kebun tugas</h2>
      <div className="big" aria-label={`${done} dari ${today.length} tugas hari ini selesai`}>{done}/{today.length}</div>
      <p className="kebun-note">{today.length === 0 ? 'Belum ada tugas hari ini. Tambah satu, biar kebunnya tumbuh!' : 'Yang belum selesai muncul lagi besok.'}</p>
      <div className="kebun-ground">
      <svg className="kebun-art" viewBox="0 0 400 130" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <path d="M-40 130V96Q200 50 440 96V130Z" fill="#b8dd94" />
        {shown.map((t, i) => <KebunFlower key={t.id} x={x0 + i * gap} done={t.status === 'selesai'} i={i} />)}
      </svg>
      <button ref={ground} type="button" className="kebun-cat" aria-label="Elus kucing"><canvas ref={canvas} /></button>
      </div>
    </section>
  )
}

export default function TasksPage() {
  const { tasks } = useData()
  const [tab, setTab] = useState<'hari' | 'semua'>('hari')
  const today = sortTasks(tasks.filter((t) => isForToday(t)))
  const all = sortTasks(tasks)
  const list = tab === 'hari' ? today : all
  const doneToday = today.filter((t) => t.status === 'selesai').length

  return (
    <ScenePage
      className="tugas-page"
      title="Tugas"
      sub={today.length ? `${doneToday} dari ${today.length} selesai hari ini` : 'Belum ada tugas untuk hari ini'}
      actions={<HeroTabs label="Tampilkan tugas" value={tab} onChange={setTab} options={[['hari', 'Hari ini'], ['semua', 'Semua']]} />}
    >
      <div className="scene-body tugas-grid">
        <section className="tile t-list" aria-labelledby="list-h">
          <h2 id="list-h">{tab === 'hari' ? 'Hari ini' : 'Semua tugas'}</h2>
          <div className="list-body">
            <TaskListView tasks={list} empty={tab === 'hari' ? 'Belum ada tugas untuk hari ini.' : 'Belum ada tugas sama sekali.'} />
          </div>
          <AddTask showsAll={tab === 'semua'} onShowAll={() => setTab('semua')} />
        </section>
        <KebunTugas today={today} />
      </div>
    </ScenePage>
  )
}
