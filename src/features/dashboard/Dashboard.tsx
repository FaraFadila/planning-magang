import Backup from '../backup/Backup'
import Garden from '../garden/Garden'
import { TodayLogCard } from '../log/LogPage'
import { PinnedNotesCard } from '../notes/NotesPage'
import { TodayScheduleCard } from '../schedule/SchedulePage'
import { TodayTasksCard } from '../tasks/TasksPage'
import PrayerCard from '../prayer/PrayerCard'
import MoodCard from '../wellbeing/MoodCard'
import WaterCard from '../wellbeing/WaterCard'

/** Beranda: taman di atas, lalu 2 kolom di laptop / 1 kolom di HP (sama seperti demo). */
export default function Dashboard() {
  return (
    <>
      <Garden />
      <div className="mt-3.5 grid items-start gap-3.5 md:mt-[18px] md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-[18px]">
        <div className="grid min-w-0 gap-3.5 md:gap-[18px]">
          <TodayTasksCard />
          <MoodCard />
          <PinnedNotesCard />
        </div>
        <div className="grid min-w-0 gap-3.5 md:gap-[18px]">
          <TodayScheduleCard />
          <PrayerCard />
          <WaterCard />
          <TodayLogCard />
        </div>
      </div>
      {/* Di laptop tombol backup ada di sidebar; di HP ditaruh di sini */}
      <section className="card mt-3.5 border-line bg-paper md:hidden" aria-labelledby="backup-h">
        <h2 id="backup-h" className="mb-1 text-[17px]">Backup data</h2>
        <Backup />
      </section>
    </>
  )
}
