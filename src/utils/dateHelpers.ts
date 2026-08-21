const DAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
]

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** Returns YYYY-MM-DD for a Date, using LOCAL time (not UTC) so the shop's
 *  local calendar day is always correct regardless of server/browser TZ. */
export function toLocalDateString(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function todayInfo() {
  const now = new Date()
  return {
    date: toLocalDateString(now),
    day: DAY_NAMES[now.getDay()],
    month: MONTH_NAMES[now.getMonth()],
    year: now.getFullYear(),
    monthNumber: now.getMonth() + 1,
  }
}

export function dayNameFor(dateStr: string): string {
  // dateStr is YYYY-MM-DD, parse as local date (avoid UTC shift)
  const [y, m, d] = dateStr.split('-').map(Number)
  return DAY_NAMES[new Date(y, m - 1, d).getDay()]
}

export function monthNameFor(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  return MONTH_NAMES[new Date(y, m - 1, d).getMonth()]
}

export function formatTime(isoString: string | null): string {
  if (!isoString) return '—'
  return new Date(isoString).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

export function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

/** Working hours as a decimal, rounded to 2 places, e.g. 9.00 or 4.50 */
export function calculateWorkingHours(timeIn: string, timeOut: string): number {
  const ms = new Date(timeOut).getTime() - new Date(timeIn).getTime()
  const hours = ms / (1000 * 60 * 60)
  return Math.round(hours * 100) / 100
}

export function formatWorkingHours(hours: number | null): string {
  if (hours === null || hours === undefined) return '—'
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)
  if (h === 0) return `${m}m`
  if (m === 0) return `${h}h`
  return `${h}h ${m}m`
}

export const MONTH_LIST = MONTH_NAMES
