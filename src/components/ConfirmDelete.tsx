import { useState } from 'react'
import Icon from './Icon'

/** Tombol hapus dua langkah: klik "Hapus", lalu "Ya, hapus". Mencegah salah pencet. */
export default function ConfirmDelete({ onConfirm, label = 'Hapus' }: { onConfirm: () => void; label?: string }) {
  const [ask, setAsk] = useState(false)
  if (!ask)
    return (
      <button type="button" className="btn-ghost text-rose" onClick={() => setAsk(true)}>
        <Icon name="trash" /> {label}
      </button>
    )
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className="font-bold">Yakin?</span>
      <button type="button" className="btn" onClick={onConfirm}>Ya, hapus</button>
      <button type="button" className="btn-ghost" onClick={() => setAsk(false)}>Batal</button>
    </span>
  )
}
