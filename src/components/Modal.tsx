import { useEffect, useRef, type ReactNode } from 'react'
import Icon from './Icon'

/**
 * Jendela untuk form tambah/edit.
 * Di HP muncul dari bawah (gampang dijangkau jempol), di laptop di tengah.
 */
export default function Modal({ title, onClose, children, className = '' }: { title: string; onClose: () => void; children: ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    box.current?.querySelector<HTMLElement>('input,textarea,select')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus()
    }
  }, [onClose])

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-end justify-center bg-ink/30 md:items-center md:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`pop-in max-h-[90dvh] w-full overflow-y-auto rounded-t-[22px] border-2 border-line bg-paper p-5 pb-[calc(20px+env(safe-area-inset-bottom))] md:max-w-lg md:rounded-[22px] md:pb-5 ${className}`}
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-[19px]">{title}</h2>
          <button type="button" className="icon-btn -mr-2" onClick={onClose} aria-label="Tutup">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
