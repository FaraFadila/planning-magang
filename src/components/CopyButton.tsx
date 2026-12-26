import { useState } from 'react'
import Icon from './Icon'

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    // Cadangan untuk browser yang tidak mengizinkan clipboard API
    const ta = document.createElement('textarea')
    ta.value = text
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.append(ta)
    ta.select()
    document.execCommand('copy')
    ta.remove()
  }
}

export default function CopyButton({ text, label, small = false }: { text: string; label: string; small?: boolean }) {
  const [done, setDone] = useState(false)
  const onClick = async () => {
    await copyText(text)
    setDone(true)
    setTimeout(() => setDone(false), 1500)
  }
  if (small)
    return (
      <button type="button" className="icon-btn" onClick={onClick} aria-label={label} title={label} disabled={!text}>
        <Icon name={done ? 'check' : 'copy'} className={`size-5 ${done ? 'text-leaf' : ''}`} />
      </button>
    )
  return (
    <button type="button" className="btn" onClick={onClick} disabled={!text}>
      <Icon name={done ? 'check' : 'copy'} /> {done ? 'Tersalin!' : label}
    </button>
  )
}
