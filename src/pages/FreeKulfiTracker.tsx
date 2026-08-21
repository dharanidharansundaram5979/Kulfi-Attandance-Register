import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { Staff, FreeKulfiRow } from '../types'
import { MONTH_LIST } from '../utils/dateHelpers'
import { useToast } from '../components/Toast'

const FREE_LIMIT = 10

export default function FreeKulfiTracker() {
  const { showSuccess, showError } = useToast()
  const now = new Date()
  const [monthNumber, setMonthNumber] = useState(now.getMonth() + 1)
  const [year, setYear] = useState(now.getFullYear())
  const [staffList, setStaffList] = useState<Staff[]>([])
  const [claims, setClaims] = useState<Map<string, FreeKulfiRow>>(new Map())
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState<string | null>(null)

  const isCurrentMonth = monthNumber === now.getMonth() + 1 && year === now.getFullYear()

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

    const { data: claimData, error: claimErr } = await supabase
      .from('free_kulfi_claims')
      .select('*, staff(name)')
      .eq('month', monthNumber)
      .eq('year', year)

    if (claimErr) {
      showError('Could not load free kulfi claims.')
      setLoading(false)
      return
    }

    const map = new Map<string, FreeKulfiRow>()
    for (const row of claimData ?? []) {
      map.set(row.staff_id, { ...row, staff_name: row.staff?.name ?? 'Unknown' } as FreeKulfiRow)
    }

    setStaffList(staffData ?? [])
    setClaims(map)
    setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthNumber, year])

  useEffect(() => {
    void load()
  }, [load])

  async function giveKulfi(staff: Staff) {
    if (!isCurrentMonth) {
      showError('You can only log free kulfis for the current month.')
      return
    }
    const existing = claims.get(staff.id)
    const used = existing?.claims_used ?? 0
    if (used >= FREE_LIMIT) {
      showError(`${staff.name} has already used all ${FREE_LIMIT} free kulfis this month.`)
      return
    }
    setBusyId(staff.id)
    const { error } = await supabase
      .from('free_kulfi_claims')
      .upsert(
        { staff_id: staff.id, month: monthNumber, year, claims_used: used + 1, updated_at: new Date().toISOString() },
        { onConflict: 'staff_id,month,year' }
      )
    setBusyId(null)
    if (error) {
      showError('Could not record the free kulfi.')
      return
    }
    showSuccess(`🍦 1 free kulfi given to ${staff.name} (${used + 1}/${FREE_LIMIT} this month).`)
    void load()
  }

  async function undoLast(staff: Staff) {
    const existing = claims.get(staff.id)
    const used = existing?.claims_used ?? 0
    if (used <= 0) return
    setBusyId(staff.id)
    const { error } = await supabase
      .from('free_kulfi_claims')
      .upsert(
        { staff_id: staff.id, month: monthNumber, year, claims_used: used - 1, updated_at: new Date().toISOString() },
        { onConflict: 'staff_id,month,year' }
      )
    setBusyId(null)
    if (error) {
      showError('Could not update the count.')
      return
    }
    showSuccess(`Adjusted — ${staff.name} now has ${used - 1}/${FREE_LIMIT} used.`)
    void load()
  }

  const years = Array.from({ length: 5 }, (_, i) => now.getFullYear() - i)

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-kulfi-bark">Monthly Free Kulfi</h1>
          <p className="text-sm text-kulfi-bark/60">
            Every staff member gets {FREE_LIMIT} free kulfi sticks each month.
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={monthNumber}
            onChange={(e) => setMonthNumber(Number(e.target.value))}
            className="select-field"
          >
            {MONTH_LIST.map((m, i) => (
              <option key={m} value={i + 1}>
                {m}
              </option>
            ))}
          </select>
          <select value={year} onChange={(e) => setYear(Number(e.target.value))} className="select-field">
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card-panel p-10 text-center text-kulfi-bark/50 font-semibold">Loading…</div>
      ) : staffList.length === 0 ? (
        <div className="card-panel p-10 text-center text-kulfi-bark/50 font-semibold">
          No active staff yet. Add staff from the Staff page.
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {staffList.map((s) => {
            const used = claims.get(s.id)?.claims_used ?? 0
            const remaining = FREE_LIMIT - used
            const pct = (used / FREE_LIMIT) * 100
            return (
              <div key={s.id} className="card-panel p-5 flex flex-col items-center gap-4 rounded-pot">
                <p className="font-display font-bold text-kulfi-bark self-start">{s.name}</p>

                {/* Matka-pot style progress ring */}
                <div className="relative w-28 h-28">
                  <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#F6E6C6" strokeWidth="10" />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke={remaining === 0 ? '#B33A5A' : '#E3A438'}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${(pct / 100) * 264} 264`}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-display font-extrabold text-xl text-kulfi-bark">{remaining}</span>
                    <span className="text-[10px] font-semibold text-kulfi-bark/50">left / {FREE_LIMIT}</span>
                  </div>
                </div>

                <div className="flex gap-2 w-full">
                  <button
                    disabled={busyId === s.id || remaining === 0 || !isCurrentMonth}
                    onClick={() => giveKulfi(s)}
                    className="btn-stick bg-kulfi-saffron text-white text-xs flex-1"
                  >
                    {remaining === 0 ? 'Limit reached' : '🍦 Give 1'}
                  </button>
                  <button
                    disabled={busyId === s.id || used === 0 || !isCurrentMonth}
                    onClick={() => undoLast(s)}
                    className="btn-stick bg-kulfi-bark/15 text-kulfi-bark text-xs px-3"
                    title="Undo last claim"
                  >
                    Undo
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {!isCurrentMonth && (
        <p className="text-center text-xs text-kulfi-bark/50 font-semibold">
          Viewing a past month — read-only. Switch back to the current month to log claims.
        </p>
      )}
    </div>
  )
}
