import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { storage } from '../storage'
import { DEFAULT_SETTINGS, type CollectionName, type Collections, type Settings } from '../storage/types'

type State = { [K in CollectionName]: Collections[K][] } & { settings: Settings }

interface DataApi extends State {
  ready: boolean
  put<K extends CollectionName>(name: K, item: Collections[K]): void
  remove(name: CollectionName, id: string): void
  saveSettings(s: Settings): void
  /** Baca ulang semua data dari penyimpanan (setelah import). */
  reload(): Promise<void>
}

const empty: State = { tasks: [], meetings: [], logs: [], notes: [], water: [], moods: [], settings: DEFAULT_SETTINGS }
const Ctx = createContext<DataApi | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(empty)
  const [ready, setReady] = useState(false)

  const reload = useCallback(async () => {
    const [tasks, meetings, logs, notes, water, moods, settings] = await Promise.all([
      storage.list('tasks'),
      storage.list('meetings'),
      storage.list('logs'),
      storage.list('notes'),
      storage.list('water'),
      storage.list('moods'),
      storage.getSettings(),
    ])
    setState({ tasks, meetings, logs, notes, water, moods, settings })
    setReady(true)
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const api = useMemo<DataApi>(
    () => ({
      ...state,
      ready,
      reload,
      put(name, item) {
        // Tampilan langsung berubah, lalu disimpan di belakang layar.
        setState((s) => {
          const list = s[name] as { id: string }[]
          const exists = list.some((x) => x.id === item.id)
          return { ...s, [name]: exists ? list.map((x) => (x.id === item.id ? item : x)) : [...list, item] }
        })
        storage.put(name, item)
      },
      remove(name, id) {
        setState((s) => ({ ...s, [name]: (s[name] as { id: string }[]).filter((x) => x.id !== id) }))
        storage.remove(name, id)
      },
      saveSettings(settings) {
        setState((s) => ({ ...s, settings }))
        storage.saveSettings(settings)
      },
    }),
    [state, ready, reload],
  )

  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}

export function useData() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useData harus dipakai di dalam <DataProvider>')
  return v
}
