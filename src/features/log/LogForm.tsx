import { useMemo, useState, type FormEvent } from 'react'
import ConfirmDelete from '../../components/ConfirmDelete'
import type { LogEntry } from '../../storage/types'
import { useData } from '../../store/DataContext'

/** Form log magang. Urutan kolom mengikuti logbook kampus. */
export default function LogForm({ entry, onSave, onDelete, saveLabel = 'Simpan log' }: { entry: LogEntry; onSave: (l: LogEntry) => void; onDelete?: () => void; saveLabel?: string }) {
  const { logs } = useData()
  const [l, setL] = useState(entry)
  const [error, setError] = useState('')
  const set = (k: keyof LogEntry) => (e: { target: { value: string } }) => setL({ ...l, [k]: e.target.value })

  // Saran matakuliah dari isian sebelumnya
  const matkul = useMemo(() => [...new Set(logs.map((x) => x.matakuliah.trim()).filter(Boolean))].sort(), [logs])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!l.kegiatan.trim()) return setError('Isi dulu kegiatannya, ya.')
    if (l.end && l.start && l.end < l.start) return setError('Jam selesai tidak boleh lebih awal dari jam mulai.')
    setError('')
    onSave({ ...l, kegiatan: l.kegiatan.trim(), matakuliah: l.matakuliah.trim(), dipelajari: l.dipelajari.trim(), kendala: l.kendala.trim() })
  }

  const id = (k: string) => `${entry.id}-${k}`
  return (
    <form onSubmit={submit} className="grid gap-3" noValidate>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div className="col-span-2 sm:col-span-1">
          <label className="label" htmlFor={id('date')}>Tanggal</label>
          <input id={id('date')} type="date" className="field border-leaf-line px-2" value={l.date} onChange={set('date')} required />
        </div>
        <div>
          <label className="label" htmlFor={id('start')}>Mulai</label>
          <input id={id('start')} type="time" className="field border-leaf-line px-2" value={l.start} onChange={set('start')} />
        </div>
        <div>
          <label className="label" htmlFor={id('end')}>Selesai</label>
          <input id={id('end')} type="time" className="field border-leaf-line px-2" value={l.end} onChange={set('end')} />
        </div>
      </div>
      <div>
        <label className="label" htmlFor={id('keg')}>Hari ini ngerjain apa?</label>
        <textarea id={id('keg')} rows={2} className="field border-leaf-line" value={l.kegiatan} onChange={set('kegiatan')} />
      </div>
      <div>
        <label className="label" htmlFor={id('mk')}>Matakuliah yang sesuai</label>
        <input id={id('mk')} className="field border-leaf-line" value={l.matakuliah} onChange={set('matakuliah')} list={id('mk-list')} autoComplete="off" />
        <datalist id={id('mk-list')}>
          {matkul.map((m) => <option key={m} value={m} />)}
        </datalist>
      </div>
      <div>
        <label className="label" htmlFor={id('bel')}>Belajar apa?</label>
        <textarea id={id('bel')} rows={2} className="field border-leaf-line" value={l.dipelajari} onChange={set('dipelajari')} />
      </div>
      <div>
        <label className="label" htmlFor={id('ken')}>Ada kendala?</label>
        <textarea id={id('ken')} rows={2} className="field border-leaf-line" value={l.kendala} onChange={set('kendala')} />
      </div>
      {error && <p role="alert" className="font-bold text-rose">{error}</p>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {onDelete ? <ConfirmDelete onConfirm={onDelete} /> : <span />}
        <button className="btn bg-leaf hover:bg-leaf-dark">{saveLabel}</button>
      </div>
    </form>
  )
}
