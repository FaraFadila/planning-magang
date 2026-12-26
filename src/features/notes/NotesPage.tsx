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

function useNoteEditor() {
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
const PAW = (
  <svg viewBox="0 0 20 20" aria-hidden="true"><ellipse cx="10" cy="13.5" rx="4.6" ry="3.8" /><ellipse cx="3.9" cy="9" rx="1.9" ry="2.4" /><ellipse cx="7.8" cy="5.1" rx="1.9" ry="2.5" /><ellipse cx="12.2" cy="5.1" rx="1.9" ry="2.5" /><ellipse cx="16.1" cy="9" rx="1.9" ry="2.4" /></svg>
)
const dateOf = (iso: string) => (iso ? formatShort(toKey(new Date(iso))) : '')

/** Kartu catatan berwarna. Tapak kucing pink = catatan di-pin. */
function NoteCard({ note, i, onOpen }: { note: Note; i: number; onOpen: () => void }) {
  const { put } = useData()
  const name = note.title || 'tanpa judul'
  return (
    <li className={`note ${TONES[i % TONES.length]} ${note.pinned ? 'pinned' : ''}`}>
      <div className="note-head">
        <h3>{note.title || <span className="untitled">Tanpa judul</span>}</h3>
        <button
          type="button"
          className="paw-pin"
          onClick={() => put('notes', { ...note, pinned: !note.pinned })}
          aria-pressed={note.pinned}
          aria-label={note.pinned ? `Lepas pin ${name}` : `Pin ${name}`}
          title={note.pinned ? 'Lepas pin' : 'Pin'}
        >
          {PAW}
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
