import type { StorageAdapter } from './StorageAdapter'
import { DEFAULT_SETTINGS, type CollectionName, type Settings } from './types'

const PREFIX = 'planner-magang:'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function write(key: string, value: unknown) {
  localStorage.setItem(PREFIX + key, JSON.stringify(value))
}

export const localAdapter: StorageAdapter = {
  async list(name) {
    return read(name, [])
  },
  async put(name, item) {
    const items = read<{ id: string }[]>(name, [])
    const i = items.findIndex((x) => x.id === item.id)
    if (i >= 0) items[i] = item
    else items.push(item)
    write(name, items)
  },
  async remove(name: CollectionName, id: string) {
    write(name, read<{ id: string }[]>(name, []).filter((x) => x.id !== id))
  },
  async replaceAll(name, items) {
    write(name, items)
  },
  async getSettings() {
    return { ...DEFAULT_SETTINGS, ...read<Partial<Settings>>('settings', {}) }
  },
  async saveSettings(s) {
    write('settings', s)
  },
}
