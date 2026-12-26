import { useState, type FormEvent } from 'react'
import ConfirmDelete from '../../components/ConfirmDelete'
import Icon from '../../components/Icon'
import Modal from '../../components/Modal'
import { hrefOf } from '../../lib/router'
import { newId } from '../../lib/dates'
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
        Pin catatan ini (tampil paling atas & di Beranda)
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
    openNew: () => setEditing({ n: { id: newId(), title: '', body: '', pinned: false, updatedAt: '' }, isNew: true }),
    openEdit: (n: Note) => setEditing({ n, isNew: false }),
    modal,
  }
}

const sortNotes = (list: Note[]) => [...list].sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt.localeCompare(a.updatedAt))

function NoteCard({ note, i, onOpen }: { note: Note; i: number; onOpen: () => void }) {
  const { put } = useData()
  const pink = i % 2 === 1
  return (
    <li className={`pop-in relative rounded-[4px_4px_16px_4px] border-[1.5px] ${pink ? 'border-pinknote-line bg-pinknote' : 'border-butter-line bg-butter'}`}>
      <button type="button" onClick={onOpen} className="block w-full p-3.5 pr-12 text-left" aria-label={`Buka catatan ${note.title || 'tanpa judul'}`}>
        {note.title && <b className="mb-0.5 block break-words">{note.title}</b>}
        <span className="line-clamp-4 break-words whitespace-pre-wrap">{note.body}</span>
      </button>
      <button
        type="button"
        onClick={() => put('notes', { ...note, pinned: !note.pinned })}
        aria-pressed={note.pinned}
        aria-label={note.pinned ? `Lepas pin ${note.title}` : `Pin ${note.title}`}
        title={note.pinned ? 'Lepas pin' : 'Pin'}
        className={`icon-btn absolute top-1 right-1 ${note.pinned ? 'text-rose' : 'text-soft/60'}`}
      >
        <Icon name="pin" className={`size-5 ${note.pinned ? 'fill-current' : ''}`} />
      </button>
    </li>
  )
}

export function PinnedNotesCard() {
  const { notes } = useData()
  const { openNew, openEdit, modal } = useNoteEditor()
  const pinned = sortNotes(notes.filter((n) => n.pinned))
  return (
    <section aria-labelledby="pinned-h">
      <div className="mb-2 flex items-center justify-between gap-3 px-1">
        <h2 id="pinned-h" className="text-[19px]">Catatan</h2>
        <span className="flex items-center gap-1">
          <a href={hrefOf('catatan')} className="inline-flex min-h-11 items-center px-2 text-sm font-bold text-soft hover:underline">Lihat semua</a>
          <button type="button" className="icon-btn" onClick={openNew} aria-label="Catatan baru"><Icon name="plus" /></button>
        </span>
      </div>
      {pinned.length === 0 ? (
        <p className="px-1 text-soft">{notes.length ? 'Belum ada catatan yang di-pin.' : 'Belum ada catatan.'}</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3.5">
          {pinned.slice(0, 4).map((n, i) => <NoteCard key={n.id} note={n} i={i} onOpen={() => openEdit(n)} />)}
        </ul>
      )}
      {modal}
    </section>
  )
}

export default function NotesPage() {
  const { notes } = useData()
  const [q, setQ] = useState('')
  const { openNew, openEdit, modal } = useNoteEditor()
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = sortNotes(notes.filter((n) => words.every((w) => (n.title + ' ' + n.body).toLowerCase().includes(w))))

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mt-2 mb-3 flex flex-wrap items-center justify-between gap-3 md:mt-1">
        <h1 className="text-2xl md:text-[28px]">Catatan</h1>
        <button type="button" className="btn" onClick={openNew}><Icon name="plus" /> Catatan baru</button>
      </div>
      <div className="relative mb-4 max-w-md">
        <Icon name="search" className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-soft" />
        <input type="search" className="field pl-10" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari catatan…" aria-label="Cari catatan" />
      </div>
      {shown.length === 0 ? (
        <p className="text-soft">{q ? `Tidak ada catatan yang cocok dengan "${q}".` : 'Belum ada catatan. Klik "Catatan baru" untuk mulai.'}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((n, i) => <NoteCard key={n.id} note={n} i={i} onOpen={() => openEdit(n)} />)}
        </ul>
      )}
      {modal}
    </div>
  )
}
