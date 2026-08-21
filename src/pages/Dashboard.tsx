import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { todayInfo } from '../utils/dateHelpers'
import { Attendance, Staff } from '../types'

interface Stats {
  totalStaff: number
  present: number
  working: number
  completed: number
  notMarked: number
}

const STAT_CARDS: {
  key: keyof Stats
  label: string
  icon: string
  accent: string
}[] = [
  { key: 'totalStaff', label: 'Total Staff', icon: '👥', accent: 'from-kulfi-terracotta to-kulfi-clay' },
  { key: 'present', label: 'Present Today', icon: '🍦', accent: 'from-kulfi-leaf to-kulfi-pista' },
  { key: 'working', label: 'Currently Working', icon: '⏳', accent: 'from-kulfi-gold to-kulfi-saffron' },
  { key: 'completed', label: 'Completed', icon: '✅', accent: 'from-kulfi-rose to-kulfi-rosedeep' },
  { key: 'notMarked', label: 'Not Marked', icon: '⭕', accent: 'from-kulfi-bark to-kulfi-espresso' },
]

export default function Dashboard() {
  const today = todayInfo()
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    void loadStats()
  }, [])

  async function loadStats() {
    setLoading(true)
    const { data: staffData } = await supabase
      .from('staff')
      .select('*')
      .eq('is_active', true)
      .returns<Staff[]>()

    const { data: attendanceData } = await supabase
      .from('attendance')
      .select('*')
      .eq('attendance_date', today.date)
      .returns<Attendance[]>()

    const totalStaff = staffData?.length ?? 0
    const present = attendanceData?.length ?? 0
    const working = attendanceData?.filter((a) => a.status === 'Working').length ?? 0
    const completed = attendanceData?.filter((a) => a.status === 'Completed').length ?? 0
    const notMarked = Math.max(totalStaff - present, 0)

    setStats({ totalStaff, present, working, completed, notMarked })
    setLoading(false)
  }

  return (
    <div className="space-y-6">
      <div className="card-panel px-6 py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-kulfi-bark">
            {today.day}
          </h1>
          <p className="text-kulfi-bark/60 font-semibold">
            {today.month} {new Date().getDate()}, {today.year}
          </p>
        </div>
        <Link
          to="/attendance"
          className="btn-stick bg-kulfi-gold text-kulfi-bark self-start sm:self-auto"
        >
          Go to Today's Attendance →
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {STAT_CARDS.map((card) => (
          <div key={card.key} className="card-panel p-5 relative overflow-hidden">
            <div
              className={`absolute -right-4 -top-4 w-20 h-20 rounded-full bg-gradient-to-br ${card.accent} opacity-20`}
            />
            <p className="text-2xl">{card.icon}</p>
            <p className="font-display text-3xl font-bold text-kulfi-bark mt-2">
              {loading ? '—' : stats?.[card.key]}
            </p>
            <p className="text-xs font-semibold text-kulfi-bark/60 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="card-panel p-6 flex flex-col sm:flex-row items-center gap-4 justify-between">
        <div>
          <p className="font-display font-bold text-kulfi-bark">Quick actions</p>
          <p className="text-sm text-kulfi-bark/60">
            Mark attendance, review history, or manage your team.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/attendance" className="btn-stick bg-kulfi-terracotta text-white text-sm">
            Mark Attendance
          </Link>
          <Link to="/history" className="btn-stick bg-kulfi-bark text-kulfi-cream text-sm">
            View History
          </Link>
          <Link to="/staff" className="btn-stick bg-kulfi-rose text-white text-sm">
            Manage Staff
          </Link>
        </div>
      </div>
    </div>
  )
}
