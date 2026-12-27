import { useState, type FormEvent } from 'react'
import ConfirmDelete from '../../components/ConfirmDelete'
import Icon from '../../components/Icon'
import Modal from '../../components/Modal'
import { formatShort, newId, toKey } from '../../lib/dates'
import ScenePage from '../scene/ScenePage'
import './catatan.css'
import type { Note } from '../../storage/types'
import { useData } from '../../store/DataContext'

function NoteForm({ note, onSave, onDelete }: { note: Note; onSave: (n: Note) => void; onDelete?: () => void }) {
  const [title, setTitle] = useState(note.title)
  const [body, setBody] = useState(note.body)
  const [pinned, setPinned] = useState(note.pinned)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() && !body.trim()) return
    onSave({ ...note, title: title.trim(), body: body.trim(), pinned, updatedAt: new Date().toISOString() })
  }
  return (
    <form onSubmit={submit} className="grid gap-3">
      <div>
        <label className="label" htmlFor="nf-title">Judul</label>
        <input id="nf-title" className="field" value={title} onChange={(e) => setTitle(e.target.value)} autoComplete="off" placeholder="Misal: Arahan mentor" />
      </div>
      <div>
        <label className="label" htmlFor="nf-body">Isi catatan</label>
        <textarea id="nf-body" rows={6} className="field" value={body} onChange={(e) => setBody(e.target.value)} />
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-2 font-bold">
        <input type="checkbox" className="size-5 accent-rose" checked={pinned} onChange={(e) => setPinned(e.target.checked)} />
        Pin catatan ini (tampil paling atas)
      </label>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        {onDelete ? <ConfirmDelete onConfirm={onDelete} /> : <span />}
        <button className="btn">Simpan</button>
      </div>
    </form>
  )
}

export function useNoteEditor() {
  const { put, remove } = useData()
  const [editing, setEditing] = useState<{ n: Note; isNew: boolean } | null>(null)
  const modal = editing && (
    <Modal title={editing.isNew ? 'Catatan baru' : 'Edit catatan'} onClose={() => setEditing(null)}>
      <NoteForm
        note={editing.n}
        onSave={(n) => { put('notes', n); setEditing(null) }}
        onDelete={editing.isNew ? undefined : () => { remove('notes', editing.n.id); setEditing(null) }}
      />
    </Modal>
  )
  return {
    openEdit: (n: Note) => setEditing({ n, isNew: false }),
    modal,
  }
}

const sortNotes = (list: Note[]) => [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt))

const TONES = ['kuning', 'pink', 'hijau', 'biru', 'ungu']
/** Ikon pin (paku payung). Terisi pink kalau catatannya di-pin. */
const PIN = (
  <svg viewBox="0 0 24 24" aria-hidden="true" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 17v5" />
    <path d="M5 17h14v-1.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V6h1a2 2 0 0 0 0-4H8a2 2 0 0 0 0 4h1v4.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24Z" />
  </svg>
)
const dateOf = (iso: string) => (iso ? formatShort(toKey(new Date(iso))) : '')

/** Kartu catatan berwarna. Pin pink = catatan di-pin. */
function NoteCard({ note, i, onOpen }: { note: Note; i: number; onOpen: () => void }) {
  const { put } = useData()
  const name = note.title || 'tanpa judul'
  return (
    <li className={`note ${TONES[i % TONES.length]} ${note.pinned ? 'pinned' : ''}`}>
      <div className="note-head">
        <h3>{note.title || <span className="untitled">Tanpa judul</span>}</h3>
        <button
          type="button"
          className="note-pin"
          onClick={() => put('notes', { ...note, pinned: !note.pinned })}
          aria-pressed={note.pinned}
          aria-label={note.pinned ? `Lepas pin ${name}` : `Pin ${name}`}
          title={note.pinned ? 'Lepas pin' : 'Pin'}
        >
          {PIN}
        </button>
      </div>
      <button type="button" className="note-body" onClick={onOpen} aria-label={`Buka catatan ${name}`}>{note.body}</button>
      <div className="note-foot">
        <span>{dateOf(note.updatedAt)}</span>
        <button type="button" className="note-edit" onClick={onOpen} aria-label={`Edit catatan ${name}`}><Icon name="edit" /></button>
      </div>
    </li>
  )
}

/** Kartu putih pertama: tulis catatan cepat langsung di halaman. */
function QuickNote() {
  const { put } = useData()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() && !body.trim()) return
    put('notes', { id: newId(), title: title.trim(), body: body.trim(), pinned: false, updatedAt: new Date().toISOString() })
    setTitle('')
    setBody('')
  }
  return (
    <li className="note quick">
      <form onSubmit={submit}>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Judul catatan" aria-label="Judul catatan baru" autoComplete="off" />
        <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="Tulis di sini" aria-label="Isi catatan baru" rows={4} />
        <button className="pill" disabled={!title.trim() && !body.trim()}>Simpan</button>
      </form>
    </li>
  )
}

export default function NotesPage() {
  const { notes } = useData()
  const [q, setQ] = useState('')
  const { openEdit, modal } = useNoteEditor()
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = sortNotes(notes.filter((n) => words.every((w) => (n.title + ' ' + n.body).toLowerCase().includes(w))))
  const pinned = notes.filter((n) => n.pinned).length

  return (
    <ScenePage
      className="catatan-page"
      title="Catatan"
      sub={notes.length ? `${notes.length} catatan${pinned ? `, ${pinned} di-pin` : ''}` : 'Belum ada catatan'}
      actions={
        <label className="hero-search">
          <Icon name="search" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari catatan" aria-label="Cari catatan" />
        </label>
      }
    >
      <div className="scene-body">
        <ul className="notes-grid">
          <QuickNote />
          {shown.map((n, i) => <NoteCard key={n.id} note={n} i={i} onOpen={() => openEdit(n)} />)}
        </ul>
        {q && shown.length === 0 && <p className="notes-none">Tidak ada catatan yang cocok dengan "{q}".</p>}
      </div>
      {modal}
    </ScenePage>
  )
}
