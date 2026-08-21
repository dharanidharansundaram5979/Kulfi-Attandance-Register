import { useEffect, useState, useCallback, ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import { formatDate, formatTime, formatWorkingHours, MONTH_LIST } from '../utils/dateHelpers'
import { AttendanceRow, AttendanceStatus, Staff } from '../types'
import StatusBadge from '../components/StatusBadge'
import { useToast } from '../components/Toast'
import { downloadAttendanceCsv } from '../utils/csvExport'

const STATUS_OPTIONS: (AttendanceStatus | 'All')[] = ['All', 'Working', 'Completed', 'Not Marked']

export default function AttendanceHistory() {
  const { showSuccess, showError } = useToast()
  const [staffList, setStaffList] = useState<Staff[]>([])
  const [rows, setRows] = useState<AttendanceRow[]>([])
  const [loading, setLoading] = useState(true)
  const [downloading, setDownloading] = useState(false)

  const [staffFilter, setStaffFilter] = useState('All')
  const [dateFilter, setDateFilter] = useState('')
  const [monthFilter, setMonthFilter] = useState('All')
  const [yearFilter, setYearFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState<AttendanceStatus | 'All'>('All')

  useEffect(() => {
    void supabase
      .from('staff')
      .select('*')
      .order('name')
      .returns<Staff[]>()
      .then(({ data }) => setStaffList(data ?? []))
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    let query = supabase
      .from('attendance')
      .select('*, staff(name)')
      .order('attendance_date', { ascending: false })

    if (staffFilter !== 'All') query = query.eq('staff_id', staffFilter)
    if (dateFilter) query = query.eq('attendance_date', dateFilter)
    if (monthFilter !== 'All') query = query.eq('month', monthFilter)
    if (yearFilter !== 'All') query = query.eq('year', Number(yearFilter))
    if (statusFilter !== 'All') query = query.eq('status', statusFilter)

    const { data, error } = await query
    if (error) {
      showError('Could not load attendance history.')
      setLoading(false)
      return
    }

    const mapped: AttendanceRow[] = (data ?? []).map((r: any) => ({
      ...r,
      staff_name: r.staff?.name ?? 'Unknown',
    }))
    setRows(mapped)
    setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staffFilter, dateFilter, monthFilter, yearFilter, statusFilter])

  useEffect(() => {
    void load()
  }, [load])

  function handleDownload() {
    if (rows.length === 0) {
      showError('No records to download for the current filters.')
      return
    }
    setDownloading(true)
    // Client-side blob generation — instant, no server round trip.
    downloadAttendanceCsv(rows, `namma-ooru-kulfi-attendance-${Date.now()}.csv`)
    setDownloading(false)
    showSuccess(`Downloaded ${rows.length} record${rows.length === 1 ? '' : 's'} as CSV.`)
  }

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-kulfi-bark">Attendance History</h1>
          <p className="text-sm text-kulfi-bark/60">Filter and export past attendance records.</p>
        </div>
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="btn-stick bg-kulfi-terracotta text-white text-sm flex items-center gap-2"
        >
          ⬇ {downloading ? 'Preparing…' : `Download CSV (${rows.length})`}
        </button>
      </div>

      <div className="card-panel p-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <Field label="Staff">
          <select value={staffFilter} onChange={(e) => setStaffFilter(e.target.value)} className="select-field">
            <option value="All">All Staff</option>
            {staffList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Date">
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="select-field"
          />
        </Field>
        <Field label="Month">
          <select value={monthFilter} onChange={(e) => setMonthFilter(e.target.value)} className="select-field">
            <option value="All">All Months</option>
            {MONTH_LIST.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Year">
          <select value={yearFilter} onChange={(e) => setYearFilter(e.target.value)} className="select-field">
            <option value="All">All Years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as AttendanceStatus | 'All')}
            className="select-field"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </Field>
      </div>

      {loading ? (
        <div className="card-panel p-10 text-center text-kulfi-bark/50 font-semibold">Loading records…</div>
      ) : rows.length === 0 ? (
        <div className="card-panel p-10 text-center text-kulfi-bark/50 font-semibold">
          No attendance records match these filters.
        </div>
      ) : (
        <div className="card-panel overflow-x-auto">
          <table className="w-full text-left min-w-[720px]">
            <thead className="bg-kulfi-bark text-kulfi-cream">
              <tr className="font-display text-sm">
                <th className="px-4 py-3">Staff</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Day</th>
                <th className="px-4 py-3">Time In</th>
                <th className="px-4 py-3">Time Out</th>
                <th className="px-4 py-3">Hours</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, idx) => (
                <tr key={r.id} className={`border-b border-kulfi-gold/15 ${idx % 2 === 0 ? 'bg-white/40' : 'bg-white/10'}`}>
                  <td className="px-4 py-3 font-semibold text-kulfi-bark">{r.staff_name}</td>
                  <td className="px-4 py-3 text-kulfi-bark/70">{formatDate(r.attendance_date)}</td>
                  <td className="px-4 py-3 text-kulfi-bark/70">{r.day}</td>
                  <td className="px-4 py-3 text-kulfi-bark/70">{formatTime(r.time_in)}</td>
                  <td className="px-4 py-3 text-kulfi-bark/70">{formatTime(r.time_out)}</td>
                  <td className="px-4 py-3 text-kulfi-bark/70">{formatWorkingHours(r.working_hours)}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1 text-xs font-display font-bold text-kulfi-bark/60">
      {label}
      {children}
    </label>
  )
}
