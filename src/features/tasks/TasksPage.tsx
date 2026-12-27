import { useEffect, useRef, useState } from 'react'
import { useData } from '../../store/DataContext'
import ScenePage, { HeroTabs } from '../scene/ScenePage'
import './pages.css'
import { isForToday, sortTasks } from './logic'
import type { Task } from '../../storage/types'
import { KEBUN_MAKS, startKebun, type KebunSky, type KebunTask } from './kebunScene'
import { AddTask, openAddTask, TaskListView } from './TaskList'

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

/* ---------- Kebun tugas: desain dari kebun-tugas.html (gambar & gerakan di kebunScene.ts) ---------- */
const skyNow = (): KebunSky => (document.body.dataset.sky as KebunSky) || 'siang'

/** Kalimat di bawah angka, sama dengan file desain. */
function kebunNote(done: number, total: number) {
  if (!total) return 'Kebunnya masih kosong. Satu tugas, satu bunga.'
  if (done === total) return 'Semua mekar! Kebunmu cantik banget hari ini.'
  if (total > KEBUN_MAKS) return `${KEBUN_MAKS} tanaman tampil, ${total - KEBUN_MAKS} lagi antre ditanam.`
  return done ? `${total - done} tunas lagi nunggu diselesaiin.` : 'Tunasnya udah nongol. Selesaiin biar mekar!'
}

/** Kotak "Kebun tugas": tiap tugas hari ini = satu tanaman. Tunas = belum selesai, mekar = selesai. */
function KebunTugas({ today }: { today: Task[] }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const label = useRef<HTMLDivElement>(null)
  const scene = useRef<ReturnType<typeof startKebun> | null>(null)
  // urutan tanaman tetap (urut waktu dibuat), supaya tanaman tidak pindah petak saat tugasnya selesai
  const plants: KebunTask[] = [...today]
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id))
    .map((t) => ({ id: t.id, t: t.title, done: t.status === 'selesai', hot: t.priority === 'tinggi' }))
  const key = JSON.stringify(plants)
  const done = plants.filter((k) => k.done).length
  const angka = `${done}/${plants.length}`

  useEffect(() => {
    const s = startKebun(canvas.current!, label.current!, skyNow())
    scene.current = s
    // suasana (siang/sore/malam) ikut halaman: dipasang di <body data-sky>
    const mo = new MutationObserver(() => s.setSky(skyNow()))
    mo.observe(document.body, { attributes: true, attributeFilter: ['data-sky'] })
    return () => { mo.disconnect(); s.destroy(); scene.current = null }
  }, [])
  useEffect(() => { scene.current?.setTasks(JSON.parse(key)) }, [key])

  return (
    <section className="tile t-kebun" aria-labelledby="kebun-h">
      <canvas ref={canvas} role="img" aria-label={`Kebun tugas: ${done} bunga mekar, ${plants.length - done} tunas`} />
      <div className="atas">
        <h2 id="kebun-h">Kebun tugas</h2>
        <div className={`angka ${angka.length > 3 ? 'pjg' : ''}`} aria-label={`${done} dari ${plants.length} tugas hari ini selesai`}>{angka}</div>
        <p>{kebunNote(done, plants.length)}</p>
      </div>
      {plants.length === 0 && <button type="button" className="tanam" onClick={openAddTask}>Tanam tugas pertama</button>}
      <div ref={label} className="label" aria-hidden="true" />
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
