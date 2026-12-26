import type { CollectionName, Collections, Settings } from './types'

/**
 * "Pintu" penyimpanan. Halaman-halaman aplikasi hanya bicara lewat sini,
 * tidak pernah menyentuh localStorage langsung.
 *
 * Sekarang yang dipakai: localAdapter (localStorage browser).
 * Nanti untuk Supabase: buat supabaseAdapter yang mengikuti bentuk yang sama,
 * lalu ganti satu baris di src/storage/index.ts.
 *
 * Semua fungsi memakai Promise (async) supaya cocok dengan database online.
 */
export interface StorageAdapter {
  list<K extends CollectionName>(name: K): Promise<Collections[K][]>
  /** Tambah baru atau timpa item dengan id yang sama. */
  put<K extends CollectionName>(name: K, item: Collections[K]): Promise<void>
  remove(name: CollectionName, id: string): Promise<void>
  /** Ganti seluruh isi satu koleksi (dipakai saat import). */
  replaceAll<K extends CollectionName>(name: K, items: Collections[K][]): Promise<void>
  getSettings(): Promise<Settings>
  saveSettings(s: Settings): Promise<void>
}
