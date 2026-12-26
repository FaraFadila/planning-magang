import { useEffect, useState } from 'react'

// Navigasi sederhana pakai "#" di alamat (misal: /#/tugas).
// Tidak perlu library tambahan, dan tetap jalan saat dibuka dari file hasil build.

export type Route = 'beranda' | 'tugas' | 'jadwal' | 'log' | 'catatan'
const ROUTES: Route[] = ['beranda', 'tugas', 'jadwal', 'log', 'catatan']

function current(): Route {
  const r = location.hash.replace(/^#\/?/, '') as Route
  return ROUTES.includes(r) ? r : 'beranda'
}

export const hrefOf = (r: Route) => (r === 'beranda' ? '#/' : `#/${r}`)

export function useRoute(): Route {
  const [route, setRoute] = useState(current)
  useEffect(() => {
    const on = () => {
      setRoute(current())
      window.scrollTo(0, 0)
    }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return route
}
