// Bentuk data yang disimpan aplikasi.
// Kalau nanti pindah ke Supabase, tiap tipe di sini kira-kira jadi satu tabel.

export type Priority = 'rendah' | 'sedang' | 'tinggi'
export type TaskStatus = 'belum' | 'dikerjakan' | 'selesai'

export interface Task {
  id: string
  title: string
  priority: Priority
  /** Tanggal deadline, format YYYY-MM-DD. Kosong = tanpa deadline. */
  deadline?: string
  /** Jam deadline, format HH:mm. */
  deadlineTime?: string
  status: TaskStatus
  createdAt: string
  /** Waktu tugas ditandai selesai (ISO). Dipakai untuk taman mingguan. */
  completedAt?: string
}

export interface Meeting {
  id: string
  date: string // YYYY-MM-DD
  start: string // HH:mm
  end?: string
  title: string
  place?: string
}

export interface LogEntry {
  id: string
  date: string
  start: string
  end: string
  kegiatan: string
  matakuliah: string
  dipelajari: string
  kendala: string
}

export interface Note {
  id: string
  title: string
  body: string
  pinned: boolean
  updatedAt: string
}

/** Jam kerja satu hari. null = libur. */
export type WorkDay = { start: string; end: string } | null

export interface Settings {
  /** Index 0 = Minggu ... 6 = Sabtu (sama seperti Date.getDay()). */
  workHours: WorkDay[]
  /** Tanggal mulai magang, untuk menghitung "Minggu ke-N". */
  startDate: string
}

export interface Collections {
  tasks: Task
  meetings: Meeting
  logs: LogEntry
  notes: Note
}
export type CollectionName = keyof Collections

export const DEFAULT_SETTINGS: Settings = {
  workHours: [null, null, null, null, null, { start: '08:00', end: '17:00' }, null],
  startDate: '2027-01-04',
}

/** Isi file backup (export/import). */
export interface Backup {
  app: 'planner-magang'
  version: 1
  exportedAt: string
  data: { [K in CollectionName]: Collections[K][] } & { settings: Settings }
}
