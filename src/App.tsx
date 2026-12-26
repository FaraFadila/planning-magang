import Dashboard from './features/dashboard/Dashboard'
import LogPage from './features/log/LogPage'
import NotesPage from './features/notes/NotesPage'
import SchedulePage from './features/schedule/SchedulePage'
import TasksPage from './features/tasks/TasksPage'
import PrayerReminder from './features/prayer/PrayerReminder'
import Layout from './layout/Layout'
import { useRoute } from './lib/router'
import { DataProvider, useData } from './store/DataContext'

function Pages() {
  const route = useRoute()
  const { ready } = useData()
  return (
    <Layout route={route}>
      {ready && <PrayerReminder />}
      {!ready ? null : route === 'tugas' ? <TasksPage /> : route === 'jadwal' ? <SchedulePage /> : route === 'log' ? <LogPage /> : route === 'catatan' ? <NotesPage /> : <Dashboard />}
    </Layout>
  )
}

export default function App() {
  return (
    <DataProvider>
      <Pages />
    </DataProvider>
  )
}
