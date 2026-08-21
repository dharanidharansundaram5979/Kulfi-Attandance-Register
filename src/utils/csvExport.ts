import { AttendanceRow } from '../types'
import { formatDate, formatTime, formatWorkingHours } from './dateHelpers'

/** Escapes a value for safe CSV embedding (handles commas, quotes, newlines). */
function csvCell(value: string | number | null | undefined): string {
  const str = value === null || value === undefined ? '' : String(value)
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`
  }
  return str
}

/**
 * Builds the CSV in-memory and triggers an instant browser download via a
 * Blob + object URL — no server round trip, so it's effectively instant
 * even for thousands of rows.
 */
export function downloadAttendanceCsv(rows: AttendanceRow[], filename = 'attendance.csv') {
  const headers = [
    'Staff Name',
    'Date',
    'Day',
    'Month',
    'Year',
    'Time In',
    'Time Out',
    'Working Hours',
    'Status',
  ]

  const lines = [headers.map(csvCell).join(',')]

  for (const row of rows) {
    lines.push(
      [
        csvCell(row.staff_name),
        csvCell(formatDate(row.attendance_date)),
        csvCell(row.day),
        csvCell(row.month),
        csvCell(row.year),
        csvCell(formatTime(row.time_in)),
        csvCell(formatTime(row.time_out)),
        csvCell(formatWorkingHours(row.working_hours)),
        csvCell(row.status),
      ].join(',')
    )
  }

  // Prepend BOM so Excel opens UTF-8 correctly
  const csvContent = '\uFEFF' + lines.join('\n')
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
