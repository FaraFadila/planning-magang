import { useEffect, useState, type FormEvent } from 'react'
import { addDays, DAY_NAMES, formatTime, fromKey, mondayOf, todayKey } from '../../lib/dates'
import type { MoodEntry } from '../../storage/types'
import { useData } from '../../store/DataContext'
import Backup from '../backup/Backup'
import ScenePage, { useDayPart, useGardenFlowers } from '../scene/ScenePage'
import { CITIES, clock, nextPrayer, prayerTimes } from '../prayer/times'
import { useNoteEditor } from '../notes/NotesPage'
import { hrefOf } from '../../lib/router'
import { useMeetingEditor } from '../schedule/SchedulePage'
import { isForToday, sortTasks } from '../tasks/logic'
import { AddTask, TaskListView } from '../tasks/TaskList'
import { MOOD_STICKER_LABELS, MOOD_STICKERS } from '../wellbeing/moodStickers'
import '../wellbeing/moodStickers.css'
import { MOOD_LABEL, MoodFace } from '../wellbeing/MoodCard'
import './beranda.css'
import { PRAYER_ARC_PATH, SWIM_CAT_SVG, WAVE_SVG } from './berandaSvgs'

/*
 * Beranda (desain dari beranda-baru.html):
 * taman sakura selebar layar + sapaan + pilihan suasana (Siang/Sore/Malam),
 * lalu kotak-kotak: Tugas, Catatan di-pin, Mood, Sholat, Jadwal, Minum air.
 */

/** Tombol "Lihat semua" di pojok kotak: membuka halaman lengkapnya. */
const SeeAll = ({ to, what }: { to: 'tugas' | 'jadwal' | 'catatan'; what: string }) => (
  <a className="see-all" href={hrefOf(to)} aria-label={`Lihat semua ${what}`}>Lihat semua</a>
)

const Svg = ({ html, className }: { html: string; className?: string }) => <span className={className ?? 'contents'} dangerouslySetInnerHTML={{ __html: html }} />

/* ---------------- tugas ---------------- */
/** Daftar & form tugas sama persis dengan halaman Tugas: deadline, prioritas, detail, edit, tambah lengkap. */
function TasksTile() {
  const { tasks } = useData()
  const list = sortTasks(tasks.filter((t) => isForToday(t)))
  const done = list.filter((t) => t.status === 'selesai').length
  return (
    <section className="tile t-tugas" aria-labelledby="today-h">
      <div className="head">
        <h2 id="today-h">Tugas hari ini</h2>
        <SeeAll to="tugas" what="tugas" />
      </div>
      <div className="big" aria-label={`${done} dari ${list.length} tugas selesai`}>
        <span>{done}/{list.length}</span><small>selesai</small>
      </div>
      <div className="task-body">
        <TaskListView tasks={list} empty={'Belum ada tugas untuk hari ini. Klik "Tambah tugas" di bawah, ya.'} />
      </div>
      <AddTask />
    </section>
  )
}

/* ---------------- catatan di-pin ---------------- */
const NOTE_TONES = ['kuning', 'pink', 'hijau', 'biru', 'ungu']
/** Catatan yang di-pin di menu Catatan. Klik untuk langsung mengedit. */
function PinnedNotesTile() {
  const { notes } = useData()
  const { openEdit, modal } = useNoteEditor()
  const pinned = notes.filter((n) => n.pinned).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  return (
    <section className="tile t-pin" aria-labelledby="b-pin">
      <div className="head">
        <h2 id="b-pin">Catatan</h2>
        <SeeAll to="catatan" what="catatan" />
      </div>
      {pinned.length === 0 ? (
        <p className="empty">Belum ada catatan yang di-pin. Di menu Catatan, klik ikon pin di catatan supaya muncul di sini.</p>
      ) : (
        <ul className="pin-list">
          {pinned.map((n, i) => (
            <li key={n.id}>
              <button type="button" className={NOTE_TONES[i % NOTE_TONES.length]} onClick={() => openEdit(n)} aria-label={`Edit catatan ${n.title || 'tanpa judul'}`}>
                <b className={n.title ? '' : 'untitled'}>{n.title || 'Tanpa judul'}</b>
                {n.body && <span>{n.body}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
      {modal}
    </section>
  )
}

/* ---------------- mood ---------------- */
type Rating = MoodEntry['rating']
const RATINGS: Rating[] = [1, 2, 3, 4, 5]

function MoodTile() {
  const { moods, put } = useData()
  const today = todayKey()
  const entry = moods.find((m) => m.id === today)
  // Belum disimpan hari ini → langsung bisa diisi. Sudah disimpan → terkunci sampai klik "Edit".
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState<Rating | undefined>(entry?.rating)
  const [note, setNote] = useState(entry?.note ?? '')
  const [msg, setMsg] = useState('')
  const open = !entry || editing

  const monday = mondayOf(today)
  const week = moods.filter((m) => m.id >= monday && m.id <= today)
  const avg = week.length ? week.reduce((a, m) => a + m.rating, 0) / week.length : 0

  const save = (e: FormEvent) => {
    e.preventDefault()
    if (!draft) { setMsg('Pilih mood dulu, ya.'); return }
    put('moods', { id: today, rating: draft, note: note.trim() || undefined })
    setEditing(false)
    setMsg('Mood hari ini tersimpan.')
    setTimeout(() => setMsg(''), 1800)
  }
  const startEdit = () => { setDraft(entry?.rating); setNote(entry?.note ?? ''); setEditing(true); setMsg('') }
  const cancel = () => { setDraft(entry?.rating); setNote(entry?.note ?? ''); setEditing(false); setMsg('') }

  const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i))

  return (
    <section className="tile t-mood" aria-labelledby="b-mood">
      <div className="head">
        <h2 id="b-mood">Mood hari ini</h2>
        <span className={`mood-status ${entry && !editing ? 'done' : ''}`}>{entry ? (editing ? 'Lagi diubah' : '✓ Tercatat') : 'Belum diisi'}</span>
      </div>
      {open ? (
        <>
          <p className="mood-hint">{editing ? 'Pilih mood baru, lalu Simpan.' : 'Pilih satu mood buat hari ini. Sehari cukup sekali.'}</p>
          {/* Stiker & animasi dari mood-opsi-lain.html opsi C: hanya mood yang dipilih yang bergerak. */}
          <fieldset className="mood-picker min-w-0">
            <legend className="sr-only">Pilih mood hari ini</legend>
            <div className="moods">
              {RATINGS.map((r) => (
                <label key={r}>
                  <input type="radio" name="mood-today" value={r} checked={draft === r} onChange={() => { setDraft(r); setMsg('') }} />
                  <span className={`mood-card m${r}`}>
                    <span className="block" dangerouslySetInnerHTML={{ __html: MOOD_STICKERS[r - 1] }} />
                    <b>{MOOD_STICKER_LABELS[r - 1]}</b>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {/* kolom cerita & Simpan baru muncul setelah memilih mood (kotak lebih pendek, alurnya jelas) */}
          {draft && <form className="field2 pop-in" onSubmit={save}>
            <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Cerita dikit, boleh dikosongin" aria-label="Catatan mood" autoComplete="off" maxLength={140} />
            {editing && <button type="button" className="pill alt" onClick={cancel}>Batal</button>}
            <button className="pill">Simpan</button>
          </form>}
        </>
      ) : (
        entry && (
          <div className="mood-saved pop-in">
            <MoodFace rating={entry.rating} className="mood-big" />
            <div className="mood-saved-text">
              <small>Hari ini kamu merasa</small>
              <b>{MOOD_LABEL[entry.rating]}</b>
              <span className={entry.note ? '' : 'none'}>{entry.note ? `“${entry.note}”` : 'Tanpa catatan'}</span>
            </div>
            <button type="button" className="pill alt" onClick={startEdit}>Edit</button>
          </div>
        )
      )}
      {msg && <p className="msg" role="status">{msg}</p>}

      <div className="mood-week">
        <ol aria-label="Mood minggu ini">
          {days.map((d) => {
            const m = moods.find((x) => x.id === d)
            const dn = DAY_NAMES[fromKey(d).getDay()]
            return (
              <li key={d} className={d === today ? 'today' : ''} aria-label={`${dn}: ${m ? MOOD_LABEL[m.rating] : 'belum diisi'}`}>
                {m ? <MoodFace rating={m.rating} className="mood-mini-face" /> : <span className="mood-empty" aria-hidden="true" />}
                <span>{dn.slice(0, 3)}</span>
              </li>
            )
          })}
        </ol>
        <p className="mood-avg">
          {week.length
            ? <>Rata-rata minggu ini: <b>{avg.toFixed(1).replace('.', ',')} dari 5</b> ({MOOD_LABEL[Math.round(avg) as Rating]}) · {week.length} dari 7 hari diisi</>
            : 'Belum ada mood minggu ini. Isi tiap hari, nanti rata-ratanya muncul di sini.'}
        </p>
      </div>
    </section>
  )
}

/* ---------------- sholat ---------------- */
const notifSupported = typeof window !== 'undefined' && 'Notification' in window

function PrayerTile() {
  const { settings, saveSettings } = useData()
  const [now, setNow] = useState(() => new Date())
  const [perm, setPerm] = useState(notifSupported ? Notification.permission : 'denied')
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30 * 1000)
    return () => clearInterval(id)
  }, [])

  const city = settings.prayerCity
  const list = prayerTimes(city, now)
  const next = nextPrayer(city, now)
  let ix = list.findIndex((p) => p.time > now)
  if (ix < 0) ix = 0 // sudah lewat Isya → Subuh besok
  const left = Math.max(0, Math.ceil((next.time.getTime() - now.getTime()) / 60000))
  const leftText = (left >= 60 ? `${Math.floor(left / 60)} jam ` : '') + `${left % 60} menit lagi`

  // posisi titik di busur (rumus dari file desain)
  const dots = list.map((_, i) => {
    const a = Math.PI * (1 - 0.12 - (0.76 * i) / 4)
    const x = 160 + 150 * Math.cos(a) * 0.98
    const y = 104 - Math.sqrt(Math.max(0, 1 - ((x - 160) / 150) ** 2)) * 96
    return { x, y }
  })

  return (
    <section className="tile t-sholat" aria-labelledby="b-sholat">
      <div className="head">
        <h2 id="b-sholat">Sholat</h2>
        <select aria-label="Kota" value={city.name} onChange={(e) => saveSettings({ ...settings, prayerCity: CITIES.find((c) => c.name === e.target.value) ?? city })}>
          {CITIES.map((c) => <option key={c.name}>{c.name}</option>)}
        </select>
      </div>
      <svg className="arc" viewBox="0 0 320 112" aria-hidden="true">
        <g dangerouslySetInnerHTML={{ __html: PRAYER_ARC_PATH }} />
        {dots.map((d, i) =>
          i === ix ? (
            <g key={i}><circle cx={d.x} cy={d.y} r="15" fill="#ffd96844" /><circle cx={d.x} cy={d.y} r="9" fill="#ffd968" /></g>
          ) : (
            <circle key={i} cx={d.x} cy={d.y} r="6" fill="#cbbcff" />
          ),
        )}
      </svg>
      <div className="next">
        <p>{leftText}</p>
        <div className="big">{next.label} {clock(next.time)}</div>
      </div>
      <dl>
        {list.map((p, i) => (
          <div key={p.key} className={i === ix ? 'on' : ''}>
            <dt>{p.label}</dt>
            <dd>{clock(p.time)}</dd>
          </div>
        ))}
      </dl>
      {notifSupported && perm === 'default' && (
        <p className="notif">
          <button type="button" onClick={async () => setPerm(await Notification.requestPermission())}>Aktifkan notifikasi</button>
          Pengingat muncul selama web ini terbuka.
        </p>
      )}
    </section>
  )
}

/* ---------------- jadwal ---------------- */
function ScheduleTile() {
  const { meetings, settings } = useData()
  const { openNew, openEdit, modal } = useMeetingEditor()
  const today = todayKey()
  const work = settings.workHours[fromKey(today).getDay()]
  const list = meetings.filter((m) => m.date === today).sort((a, b) => a.start.localeCompare(b.start))

  return (
    <section className="tile t-jadwal" aria-labelledby="b-jadwal">
      <div className="head">
        <h2 id="b-jadwal">Jadwal hari ini</h2>
        <span className="head-actions">
          <SeeAll to="jadwal" what="jadwal" />
          <button type="button" className="round" aria-label="Tambah jadwal hari ini" onClick={() => openNew(today)}>+</button>
        </span>
      </div>
      {!work && list.length === 0 ? (
        <p className="empty">Tidak ada jam magang dan belum ada meeting hari ini.</p>
      ) : (
        <ol>
          {work && (
            <li><div><time>{formatTime(work.start)}</time><span><b>Jam kerja magang</b><small>sampai {formatTime(work.end)}</small></span></div></li>
          )}
          {list.map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => openEdit(m)} aria-label={`Edit meeting ${m.title}`}>
                <time>{formatTime(m.start)}</time>
                <span><b>{m.title}</b>{(m.place || m.end) && <small>{[m.end && `sampai ${formatTime(m.end)}`, m.place].filter(Boolean).join(' · ')}</small>}</span>
              </button>
            </li>
          ))}
        </ol>
      )}
      {modal}
    </section>
  )
}

/* ---------------- minum air ---------------- */
const MAX_GLASSES = 20
function WaterTile() {
  const { water, settings, put } = useData()
  const today = todayKey()
  const target = settings.waterTarget
  const count = water.find((w) => w.id === today)?.glasses ?? 0
  const setCount = (n: number) => put('water', { id: today, glasses: Math.max(0, Math.min(MAX_GLASSES, n)) })
  const level = (Math.min(count, target) / target) * 8 // tinggi air: penuh saat target tercapai

  return (
    <section className="tile t-air" aria-labelledby="b-air" style={{ ['--n' as string]: level }}>
      <div className="water">
        <Svg html={WAVE_SVG} />
        <Svg html={SWIM_CAT_SVG} />
      </div>
      <div>
        <h2 id="b-air">Minum air</h2>
        <div className="big">{count} <small>dari {target} gelas</small></div>
      </div>
      <div className="row">
        <button type="button" className="pill" onClick={() => setCount(count + 1)} disabled={count >= MAX_GLASSES}>+1 gelas</button>
        <button type="button" className="pill alt" onClick={() => setCount(count - 1)} disabled={count === 0}>Batal</button>
      </div>
    </section>
  )
}

export default function Dashboard() {
  const part = useDayPart()
  const flowers = useGardenFlowers()
  const bloomed = flowers.filter((f) => f.done).length
  const buds = flowers.length - bloomed
  const sub =
    flowers.length === 0
      ? 'Tamanmu masih sepi. Selesaikan tugas biar bunganya tumbuh!'
      : buds === 0
        ? 'Semua bunga udah mekar. Istirahat, yuk!'
        : `${bloomed} bunga mekar, ${buds} lagi nunggu kamu`

  return (
    <ScenePage big className="beranda" title={`Selamat ${part}, Fara!`} sub={sub}>
      <div className="bento">
        <div className="b-left">
          <TasksTile />
          <PinnedNotesTile />
        </div>
        <MoodTile />
        <PrayerTile />
        <ScheduleTile />
        <WaterTile />
      </div>
      {/* Di laptop Backup ada di sidebar; di HP ditaruh di sini */}
      <section className="tile backup-tile" aria-labelledby="b-backup">
        <h2 id="b-backup">Backup data</h2>
        <Backup />
      </section>
    </ScenePage>
  )
}
