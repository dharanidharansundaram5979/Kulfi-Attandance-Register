import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { todayInfo, formatTime, calculateWorkingHours, formatWorkingHours } from '../utils/dateHelpers'
import { Attendance, Staff } from '../types'
import StatusBadge from '../components/StatusBadge'
import { useToast } from '../components/Toast'

interface Row {
  staff: Staff
  attendance: Attendance | null
}

export default function AttendancePage() {
  const today = todayInfo()
  const { showSuccess, showError } = useToast()
  const [rows, setRows] = useState<Row[]>([])
  const [loading, setLoading] = useState(true)
  const [busyStaffId, setBusyStaffId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data: staffData, error: staffErr } = await supabase
      .from('staff')
      .select('*')
      .eq('is_active', true)
      .order('name')
      .returns<Staff[]>()

    if (staffErr) {
      showError('Could not load staff list.')
      setLoading(false)
      return
    }

    const { data: attendanceData, error: attErr } = await supabase
      .from('attendance')
      .select('*')
      .eq('attendance_date', today.date)
      .returns<Attendance[]>()

    if (attErr) {
      showError('Could not load today\'s attendance.')
      setLoading(false)
      return
    }

    const byStaff = new Map(attendanceData?.map((a) => [a.staff_id, a]))
    setRows((staffData ?? []).map((s) => ({ staff: s, attendance: byStaff.get(s.id) ?? null })))
    setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [today.date])

  useEffect(() => {
    void load()
  }, [load])

  async function handleTimeIn(staff: Staff, existing: Attendance | null) {
    if (existing) {
      showError(`${staff.name} is already marked in today.`)
      return
    }
    setBusyStaffId(staff.id)
    const nowIso = new Date().toISOString()
    const { error } = await supabase.from('attendance').insert({
      staff_id: staff.id,
      attendance_date: today.date,
      day: today.day,
      month: today.month,
      year: today.year,
      time_in: nowIso,
      status: 'Working',
    })
    setBusyStaffId(null)

    if (error) {
      if (error.code === '23505') {
        showError(`${staff.name} already has an attendance record for today.`)
      } else {
        showError(`Could not mark Time In for ${staff.name}.`)
      }
      return
    }
    showSuccess(`${staff.name} clocked in at ${formatTime(nowIso)}.`)
    void load()
  }

  async function handleTimeOut(staff: Staff, existing: Attendance | null) {
    if (!existing || !existing.time_in) {
      showError(`${staff.name} hasn't clocked in yet.`)
      return
    }
    if (existing.time_out) {
      showError(`${staff.name} is already clocked out.`)
      return
    }
    const nowIso = new Date().toISOString()
    if (new Date(nowIso) < new Date(existing.time_in)) {
      showError('Time Out cannot be before Time In.')
      return
    }
    setBusyStaffId(staff.id)
    const hours = calculateWorkingHours(existing.time_in, nowIso)
    const { error } = await supabase
      .from('attendance')
      .update({ time_out: nowIso, working_hours: hours, status: 'Completed' })
      .eq('id', existing.id)
    setBusyStaffId(null)

    if (error) {
      showError(`Could not mark Time Out for ${staff.name}.`)
      return
    }
    showSuccess(`${staff.name} clocked out — ${formatWorkingHours(hours)} worked.`)
    void load()
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div>
          <h1 className="font-display text-2xl font-bold text-kulfi-bark">Today's Attendance</h1>
          <p className="text-sm text-kulfi-bark/60">
            {today.day}, {today.month} {new Date().getDate()}, {today.year}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="card-panel p-10 text-center text-kulfi-bark/50 font-semibold">
          Loading staff…
        </div>
      ) : rows.length === 0 ? (
        <div className="card-panel p-10 text-center text-kulfi-bark/50 font-semibold">
          No active staff yet. Add staff from the Staff page.
        </div>
      ) : (
        <>
          {/* Mobile cards */}
          <div className="grid gap-3 md:hidden">
            {rows.map(({ staff, attendance }) => (
              <div key={staff.id} className="card-panel p-4 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <p className="font-display font-bold text-kulfi-bark">{staff.name}</p>
                  <StatusBadge status={attendance?.status ?? 'Not Marked'} />
                </div>
                <div className="flex justify-between text-sm text-kulfi-bark/70">
                  <span>In: {formatTime(attendance?.time_in ?? null)}</span>
                  <span>Out: {formatTime(attendance?.time_out ?? null)}</span>
                  <span>{formatWorkingHours(attendance?.working_hours ?? null)}</span>
                </div>
                <ActionButton
                  staff={staff}
                  attendance={attendance}
                  busy={busyStaffId === staff.id}
                  onTimeIn={handleTimeIn}
                  onTimeOut={handleTimeOut}
                />
              </div>
            ))}
          </div>

          {/* Desktop table */}
          <div className="hidden md:block card-panel overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-kulfi-bark text-kulfi-cream">
                <tr className="font-display text-sm">
                  <th className="px-5 py-3">Staff Name</th>
                  <th className="px-5 py-3">Time In</th>
                  <th className="px-5 py-3">Time Out</th>
                  <th className="px-5 py-3">Working Hours</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ staff, attendance }, idx) => (
                  <tr
                    key={staff.id}
                    className={`border-b border-kulfi-gold/15 ${idx % 2 === 0 ? 'bg-white/40' : 'bg-white/10'}`}
                  >
                    <td className="px-5 py-3 font-semibold text-kulfi-bark">{staff.name}</td>
                    <td className="px-5 py-3 text-kulfi-bark/70">{formatTime(attendance?.time_in ?? null)}</td>
                    <td className="px-5 py-3 text-kulfi-bark/70">{formatTime(attendance?.time_out ?? null)}</td>
                    <td className="px-5 py-3 text-kulfi-bark/70">
                      {formatWorkingHours(attendance?.working_hours ?? null)}
                    </td>
                    <td className="px-5 py-3">
                      <StatusBadge status={attendance?.status ?? 'Not Marked'} />
                    </td>
                    <td className="px-5 py-3">
                      <ActionButton
                        staff={staff}
                        attendance={attendance}
                        busy={busyStaffId === staff.id}
                        onTimeIn={handleTimeIn}
                        onTimeOut={handleTimeOut}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}

function ActionButton({
  staff,
  attendance,
  busy,
  onTimeIn,
  onTimeOut,
}: {
  staff: Staff
  attendance: Attendance | null
  busy: boolean
  onTimeIn: (s: Staff, e: Attendance | null) => void
  onTimeOut: (s: Staff, e: Attendance | null) => void
}) {
  if (!attendance) {
    return (
      <button
        disabled={busy}
        onClick={() => onTimeIn(staff, attendance)}
        className="btn-stick bg-kulfi-leaf text-white text-sm w-full md:w-auto"
      >
        {busy ? 'Marking…' : '⏱ Time In'}
      </button>
    )
  }
  if (attendance.status === 'Working') {
    return (
      <button
        disabled={busy}
        onClick={() => onTimeOut(staff, attendance)}
        className="btn-stick bg-kulfi-rosedeep text-white text-sm w-full md:w-auto"
      >
        {busy ? 'Marking…' : '⏹ Time Out'}
      </button>
    )
  }
  return <span className="text-xs font-semibold text-kulfi-bark/40">Done for today ✔</span>
}
