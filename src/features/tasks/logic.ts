import { mondayOf, todayKey, toKey } from '../../lib/dates'
import type { Priority, Task } from '../../storage/types'

export const PRIORITY_LABEL: Record<Priority, string> = { tinggi: 'Penting', sedang: 'Sedang', rendah: 'Santai' }
const PRIORITY_RANK: Record<Priority, number> = { tinggi: 0, sedang: 1, rendah: 2 }

const completedDay = (t: Task) => (t.completedAt ? toKey(new Date(t.completedAt)) : undefined)

/**
 * Tugas yang tampil di "Tugas hari ini":
 * - belum selesai DAN (deadline hari ini / sudah lewat / tanpa deadline)
 * - atau selesai hari ini (tetap terlihat, dicoret)
 */
export function isForToday(t: Task, today = todayKey()): boolean {
  if (t.status === 'selesai') return completedDay(t) === today
  return !t.deadline || t.deadline <= today
}

export const isOverdue = (t: Task, today = todayKey()) => t.status !== 'selesai' && !!t.deadline && t.deadline < today

/** Urutan: belum selesai dulu, lalu prioritas, lalu deadline terdekat. */
export function sortTasks(list: Task[]): Task[] {
  return [...list].sort((a, b) => {
    const da = a.status === 'selesai' ? 1 : 0, db = b.status === 'selesai' ? 1 : 0
    if (da !== db) return da - db
    if (PRIORITY_RANK[a.priority] !== PRIORITY_RANK[b.priority]) return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]
    const ka = (a.deadline ?? '9999') + (a.deadlineTime ?? '99'), kb = (b.deadline ?? '9999') + (b.deadlineTime ?? '99')
    return ka.localeCompare(kb) || a.createdAt.localeCompare(b.createdAt)
  })
}

/** Tugas yang selesai di minggu ini (Senin–Minggu). Dipakai taman. */
export function doneThisWeek(t: Task, today = todayKey()): boolean {
  const d = completedDay(t)
  return t.status === 'selesai' && !!d && d >= mondayOf(today) && d <= today
}

/** Ubah status sambil mencatat waktu selesai. */
export function withStatus(t: Task, status: Task['status']): Task {
  return { ...t, status, completedAt: status === 'selesai' ? (t.completedAt ?? new Date().toISOString()) : undefined }
}
