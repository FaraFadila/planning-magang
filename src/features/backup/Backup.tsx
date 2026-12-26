import { useRef, useState } from 'react'
import Icon from '../../components/Icon'
import { todayKey } from '../../lib/dates'
import { exportBackup, importBackup, parseBackup } from '../../storage'
import type { Backup as BackupData } from '../../storage/types'
import { useData } from '../../store/DataContext'

/**
 * Export = unduh semua data ke satu file .json (cadangan).
 * Import = masukkan file cadangan itu lagi (menimpa data yang ada sekarang).
 */
export default function Backup({ compact = false }: { compact?: boolean }) {
  const { reload } = useData()
  const file = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<BackupData | null>(null)
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const doExport = async () => {
    const data = await exportBackup()
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `backup-planner-magang-${todayKey()}.json`
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    setMsg({ ok: true, text: 'File backup sudah diunduh.' })
  }

  const onPick = async (f?: File) => {
    if (!f) return
    try {
      setPending(parseBackup(await f.text()))
      setMsg(null)
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message })
    }
    if (file.current) file.current.value = ''
  }

  const doImport = async () => {
    if (!pending) return
    await importBackup(pending)
    await reload()
    setPending(null)
    setMsg({ ok: true, text: 'Data dari backup sudah dipulihkan.' })
  }

  const count = pending ? pending.data.tasks.length + pending.data.meetings.length + pending.data.logs.length + pending.data.notes.length + pending.data.water.length + pending.data.moods.length : 0

  const input = <input ref={file} type="file" accept=".json,application/json" className="hidden" onChange={(e) => onPick(e.target.files?.[0])} />

  return (
    <div className={compact ? 'text-sm' : ''}>
      {compact ? (
        // Baris kecil di sidebar (desain sidebar-kucing.html)
        <div className="backup">
          <b>Backup</b>
          <button type="button" onClick={doExport} aria-label="Export backup">Export</button>
          <button type="button" onClick={() => file.current?.click()} aria-label="Import backup">Import</button>
          {input}
        </div>
      ) : (
        <>
          <p className="mb-3 text-soft">
            Data tersimpan di browser ini saja. Simpan backup sesekali, dan pakai Import untuk memindahkan data ke perangkat lain.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn-ghost justify-start" onClick={doExport}>
              <Icon name="download" /> Export backup
            </button>
            <button type="button" className="btn-ghost justify-start" onClick={() => file.current?.click()}>
              <Icon name="upload" /> Import backup
            </button>
            {input}
          </div>
        </>
      )}
      {pending && (
        <div className="pop-in mt-3 rounded-xl border-2 border-rose/40 bg-white p-3" role="alert">
          <p className="font-bold">Ganti semua data sekarang dengan isi backup ({count} item)?</p>
          <p className="mb-2 text-soft">Data yang ada di browser ini akan tertimpa.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" onClick={doImport}>Ya, pulihkan</button>
            <button type="button" className="btn-ghost" onClick={() => setPending(null)}>Batal</button>
          </div>
        </div>
      )}
      {msg && (
        <p role="status" className={`mt-2 font-bold ${msg.ok ? 'text-leaf' : 'text-rose'}`}>
          {msg.text}
        </p>
      )}
    </div>
  )
}
