import { localAdapter } from './localAdapter'
import type { StorageAdapter } from './StorageAdapter'
import type { Backup, CollectionName } from './types'

// Satu-satunya baris yang perlu diganti saat pindah ke Supabase.
export const storage: StorageAdapter = localAdapter

export const COLLECTIONS: CollectionName[] = ['tasks', 'meetings', 'logs', 'notes', 'water', 'moods']

export async function exportBackup(): Promise<Backup> {
  const [tasks, meetings, logs, notes, water, moods, settings] = await Promise.all([
    storage.list('tasks'),
    storage.list('meetings'),
    storage.list('logs'),
    storage.list('notes'),
    storage.list('water'),
    storage.list('moods'),
    storage.getSettings(),
  ])
  return {
    app: 'planner-magang',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: { tasks, meetings, logs, notes, water, moods, settings },
  }
}

/** Cek file backup. Melempar Error dengan pesan yang mudah dipahami kalau tidak valid. */
export function parseBackup(text: string): Backup {
  let obj: unknown
  try {
    obj = JSON.parse(text)
  } catch {
    throw new Error('File ini bukan file backup yang valid.')
  }
  const b = obj as Partial<Backup>
  if (b?.app !== 'planner-magang' || !b.data) throw new Error("File ini bukan backup dari Fara's planner.")
  // Backup lama (sebelum ada fitur air & mood) tetap bisa dipakai.
  b.data.water ??= []
  b.data.moods ??= []
  for (const c of COLLECTIONS) {
    if (!Array.isArray(b.data[c])) throw new Error(`Bagian "${c}" di file backup rusak.`)
  }
  return b as Backup
}

export async function importBackup(b: Backup) {
  await storage.replaceAll('tasks', b.data.tasks)
  await storage.replaceAll('meetings', b.data.meetings)
  await storage.replaceAll('logs', b.data.logs)
  await storage.replaceAll('notes', b.data.notes)
  await storage.replaceAll('water', b.data.water)
  await storage.replaceAll('moods', b.data.moods)
  if (b.data.settings) await storage.saveSettings(b.data.settings)
}
