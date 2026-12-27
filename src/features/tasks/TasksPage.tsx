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

/* ---------- pemandangan kebun: gaya & warna sama dengan taman di atas halaman (heroScene) ---------- */
const LINE = '#8c6660'
/** Rumah kecil: dinding krem, atap pink/biru, dua jendela. (x, y) = pojok kiri bawah. */
function House({ x, y, roof }: { x: number; y: number; roof: string }) {
  return (
    <g stroke={LINE} strokeWidth="1.2" strokeLinejoin="round">
      <rect x={x} y={y - 14} width="26" height="14" fill="#fffaf3" />
      <path d={`M${x - 4} ${y - 14}L${x + 4} ${y - 25}H${x + 22}L${x + 30} ${y - 14}Z`} fill={roof} />
      <rect x={x + 5} y={y - 10} width="5" height="5" fill="#9ccbe4" stroke="none" />
      <rect x={x + 16} y={y - 10} width="5" height="5" fill="#9ccbe4" stroke="none" />
    </g>
  )
}
/** Semak bulat (pink = sakura, hijau = pohon kecil). */
const Bush = ({ x, y, r, pink }: { x: number; y: number; r: number; pink?: boolean }) => (
  <g fill={pink ? '#f9c3cf' : '#a8d28c'} stroke={pink ? '#df93a5' : '#7fae68'} strokeWidth="1">
    <circle cx={x - r * 0.9} cy={y - r * 0.35} r={r * 0.7} />
    <circle cx={x + r * 0.9} cy={y - r * 0.35} r={r * 0.75} />
    <circle cx={x} cy={y - r * 0.6} r={r} />
  </g>
)
const Cloud = ({ x, y, s = 1, className }: { x: number; y: number; s?: number; className: string }) => (
  <g className={className} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff">
    <circle cx="-16" cy="4" r="10" /><circle cx="0" cy="-2" r="14" /><circle cx="17" cy="3" r="11" /><rect x="-26" y="4" width="54" height="10" rx="5" />
  </g>
)
/** Latar kebun: matahari, awan, bukit berumah, pohon sakura, kelopak jatuh. */
function KebunScene() {
  return (
    <g aria-hidden="true">
      <circle cx="318" cy="62" r="34" fill="#fff6d6" opacity=".7" />
      <circle cx="318" cy="62" r="21" fill="#fff0a8" stroke="#e9c46a" strokeWidth="1.4" />
      <Cloud x={78} y={58} className="awan a1" />
      <Cloud x={215} y={34} s={0.75} className="awan a2" />
      {/* bukit jauh + rumah */}
      <path d="M-10 214Q70 176 150 198T310 190T420 200V300H-10Z" fill="#cbe7b4" stroke="#8db876" strokeWidth="1.2" />
      <Bush x={22} y={206} r={11} pink />
      <House x={44} y={203} roof="#ec9a9a" />
      <Bush x={102} y={196} r={9} />
      <House x={128} y={198} roof="#92bfe0" />
      <Bush x={186} y={200} r={12} pink />
      <House x={222} y={198} roof="#ec9a9a" />
      <Bush x={276} y={193} r={9} />
      <House x={300} y={192} roof="#92bfe0" />
      <Bush x={358} y={196} r={11} pink />
      {/* danau kecil, seperti di taman atas */}
      <defs><linearGradient id="kebun-danau" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#aedaf0" /><stop offset="1" stopColor="#d8f0fa" /></linearGradient></defs>
      <rect x="-10" y="206" width="430" height="40" fill="url(#kebun-danau)" />
      <g stroke="#fff" strokeOpacity=".85" strokeWidth="1.6" strokeLinecap="round">
        <path d="M30 216h22M118 222h30M210 214h18M262 224h26M70 230h16M330 218h20" />
      </g>
      {/* bukit tengah + pohon sakura */}
      <path d="M-10 246Q90 220 210 236T420 228V300H-10Z" fill="#b2d998" stroke="#8db876" strokeWidth="1.2" />
      <path d="M352 236C354 220 351 206 346 196M350 214C358 208 364 205 370 204" stroke="#a9746e" strokeWidth="5" strokeLinecap="round" fill="none" />
      <g fill="#ffc6d3" stroke="#df93a5" strokeWidth="1.1">
        <circle cx="330" cy="190" r="15" /><circle cx="372" cy="196" r="14" /><circle cx="350" cy="176" r="18" /><circle cx="374" cy="178" r="12" /><circle cx="328" cy="174" r="11" />
      </g>
      <g fill="#ffe3ea"><circle cx="344" cy="172" r="4" /><circle cx="366" cy="186" r="3.5" /><circle cx="334" cy="188" r="3" /></g>
      {/* kelopak jatuh */}
      <g fill="#ffb3c4">
        <ellipse className="petal p1" cx="300" cy="150" rx="3" ry="2" />
        <ellipse className="petal p2" cx="250" cy="120" rx="2.6" ry="1.8" />
        <ellipse className="petal p3" cx="120" cy="140" rx="3" ry="2" />
      </g>
      {/* tanah depan tempat bunga tugas & kucing */}
      <path d="M-40 300V266Q200 222 440 266V300Z" fill="#b8dd94" />
      <g stroke="#7fae68" strokeWidth="1.3" strokeLinecap="round" fill="none">
        <path d="M24 280l3 6 3-6M96 262l3 6 3-6M300 262l3 6 3-6M372 280l3 6 3-6M60 292l3 6 3-6M340 292l3 6 3-6" />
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
      <svg className="kebun-art" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <KebunScene />
        <g transform="translate(0 170)">
          {shown.map((t, i) => <KebunFlower key={t.id} x={x0 + i * gap} done={t.status === 'selesai'} i={i} />)}
        </g>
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
