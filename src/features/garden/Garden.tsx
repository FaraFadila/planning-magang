import { useEffect, useMemo, useRef } from 'react'
import { greeting } from '../../lib/dates'
import { useData } from '../../store/DataContext'
import { doneThisWeek, isForToday } from '../tasks/logic'
import { onCelebrate } from './events'
import { GardenScene, type GardenFlower } from './scene'

/**
 * Banner taman di Beranda.
 * Tiap tugas yang selesai minggu ini = satu bunga mekar.
 * Tugas hari ini yang belum selesai = kuncup.
 * Setiap Senin taman mulai dari awal (karena hanya menghitung minggu ini).
 */
export default function Garden() {
  const { tasks } = useData()
  const canvas = useRef<HTMLCanvasElement>(null)
  const host = useRef<HTMLDivElement>(null)
  const scene = useRef<GardenScene | null>(null)

  const flowers = useMemo<GardenFlower[]>(
    () =>
      tasks
        .filter((t) => doneThisWeek(t) || (t.status !== 'selesai' && isForToday(t)))
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)) // urutan tetap, bunga tidak pindah-pindah
        .map((t) => ({ id: t.id, bloom: t.status === 'selesai' })),
    [tasks],
  )
  const bloomed = flowers.filter((f) => f.bloom).length
  const buds = flowers.length - bloomed

  useEffect(() => {
    const s = new GardenScene(canvas.current!, host.current!)
    scene.current = s
    const off = onCelebrate((id) => s.celebrate(id))
    return () => { off(); s.destroy() }
  }, [])

  useEffect(() => {
    scene.current?.setFlowers(flowers)
  }, [flowers])

  const sub =
    flowers.length === 0
      ? 'Tamanmu masih sepi. Selesaikan tugas biar bunganya tumbuh!'
      : buds === 0
        ? `${bloomed} bunga mekar minggu ini. Istirahat, yuk!`
        : `${bloomed} bunga mekar minggu ini, ${buds} lagi nunggu tugasnya selesai`

  return (
    <div ref={host} className="relative h-[300px] overflow-hidden rounded-[18px] border-2 border-line bg-[#dff0fa] md:h-[350px] md:rounded-[22px]">
      <canvas
        ref={canvas}
        className="absolute inset-0 block size-full touch-pan-y"
        role="img"
        aria-label={`Taman sakura di tepi danau dengan kucing-kucing. ${sub}`}
      />
      <div className="pointer-events-none absolute top-3.5 left-4 max-w-[47%] md:top-5 md:left-6 md:max-w-[46%]">
        <h1 className="text-2xl md:text-[31px]">{greeting()}</h1>
        <p className="mt-0.5 text-sm leading-snug font-bold md:text-[15px]">{sub}</p>
      </div>
    </div>
  )
}
