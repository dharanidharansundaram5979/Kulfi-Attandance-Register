import { AttendanceStatus } from '../types'

const STYLES: Record<AttendanceStatus, string> = {
  Working: 'bg-kulfi-gold/20 text-kulfi-clay border-kulfi-gold/50',
  Completed: 'bg-kulfi-leaf/15 text-kulfi-leaf border-kulfi-leaf/40',
  'Not Marked': 'bg-kulfi-bark/5 text-kulfi-bark/50 border-kulfi-bark/15',
}

const DOT: Record<AttendanceStatus, string> = {
  Working: 'bg-kulfi-gold animate-pulse',
  Completed: 'bg-kulfi-leaf',
  'Not Marked': 'bg-kulfi-bark/30',
}

export default function StatusBadge({ status }: { status: AttendanceStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border font-display ${STYLES[status]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${DOT[status]}`} />
      {status}
    </span>
  )
}
