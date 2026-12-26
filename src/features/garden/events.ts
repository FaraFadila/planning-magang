// Penghubung kecil: daftar tugas memberi tahu taman kalau ada tugas yang baru selesai.
type Fn = (taskId: string) => void
const listeners = new Set<Fn>()

export function celebrate(taskId: string) {
  listeners.forEach((f) => f(taskId))
}
export function onCelebrate(f: Fn) {
  listeners.add(f)
  return () => { listeners.delete(f) }
}
