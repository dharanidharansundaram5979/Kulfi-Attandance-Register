export interface Staff {
  id: string
  name: string
  is_active: boolean
  created_at: string
}

export type AttendanceStatus = 'Not Marked' | 'Working' | 'Completed'

export interface Attendance {
  id: string
  staff_id: string
  attendance_date: string // YYYY-MM-DD
  day: string
  month: string
  year: number
  time_in: string | null
  time_out: string | null
  working_hours: number | null
  status: AttendanceStatus
  created_at: string
}

// Attendance row joined with staff name, used across the UI
export interface AttendanceRow extends Attendance {
  staff_name: string
}

export interface FreeKulfiClaim {
  id: string
  staff_id: string
  month: number
  year: number
  claims_used: number
  updated_at: string
}

export interface FreeKulfiRow extends FreeKulfiClaim {
  staff_name: string
}
