import { useEffect, useState, useCallback, FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { Staff } from '../types'
import { useToast } from '../components/Toast'

export default function StaffManagement() {
  const { showSuccess, showError } = useToast()
  const [staff, setStaff] = useState<Staff[]>([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingName, setEditingName] = useState('')
  const [filter, setFilter] = useState<'active' | 'inactive' | 'all'>('active')

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase.from('staff').select('*').order('name').returns<Staff[]>()
    if (error) {
      showError('Could not load staff.')
    } else {
      setStaff(data ?? [])
    }
    setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    const name = newName.trim()
    if (!name) {
      showError('Enter a staff name first.')
      return
    }
    setAdding(true)
    const { error } = await supabase.from('staff').insert({ name, is_active: true })
    setAdding(false)
    if (error) {
      showError('Could not add staff member.')
      return
    }
    setNewName('')
    showSuccess(`${name} added to staff.`)
    void load()
  }

  function startEdit(s: Staff) {
    setEditingId(s.id)
    setEditingName(s.name)
  }

  async function saveEdit(id: string) {
    const name = editingName.trim()
    if (!name) {
      showError('Name cannot be empty.')
      return
    }
    const { error } = await supabase.from('staff').update({ name }).eq('id', id)
    if (error) {
      showError('Could not update name.')
      return
    }
    setEditingId(null)
    showSuccess('Staff name updated.')
    void load()
  }

  async function toggleActive(s: Staff) {
    const { error } = await supabase.from('staff').update({ is_active: !s.is_active }).eq('id', s.id)
    if (error) {
      showError('Could not update staff status.')
      return
    }
    showSuccess(`${s.name} ${s.is_active ? 'deactivated' : 'reactivated'}.`)
    void load()
  }

  const visible = staff.filter((s) => {
    if (filter === 'active') return s.is_active
    if (filter === 'inactive') return !s.is_active
    return true
  })

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-kulfi-bark">Staff Management</h1>
        <p className="text-sm text-kulfi-bark/60">
          Only active staff appear on the daily Attendance page.
        </p>
      </div>

      <form onSubmit={handleAdd} className="card-panel p-4 flex flex-col sm:flex-row gap-3">
        <input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="New staff member name"
          className="text-field flex-1"
        />
        <button disabled={adding} className="btn-stick bg-kulfi-leaf text-white text-sm whitespace-nowrap">
          {adding ? 'Adding…' : '+ Add Staff'}
        </button>
      </form>

      <div className="flex gap-2">
        {(['active', 'inactive', 'all'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`font-display text-xs font-bold px-4 py-2 rounded-full capitalize transition-colors ${
              filter === f ? 'bg-kulfi-bark text-kulfi-cream' : 'bg-white/60 text-kulfi-bark/60'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card-panel p-10 text-center text-kulfi-bark/50 font-semibold">Loading staff…</div>
      ) : visible.length === 0 ? (
        <div className="card-panel p-10 text-center text-kulfi-bark/50 font-semibold">No staff to show.</div>
      ) : (
        <div className="grid gap-3">
          {visible.map((s) => (
            <div key={s.id} className="card-panel p-4 flex items-center justify-between gap-3 flex-wrap">
              {editingId === s.id ? (
                <input
                  value={editingName}
                  onChange={(e) => setEditingName(e.target.value)}
                  className="text-field flex-1 min-w-[160px]"
                  autoFocus
                />
              ) : (
                <div className="flex items-center gap-2">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${s.is_active ? 'bg-kulfi-leaf' : 'bg-kulfi-bark/30'}`}
                  />
                  <p className="font-display font-bold text-kulfi-bark">{s.name}</p>
                </div>
              )}

              <div className="flex gap-2 flex-wrap">
                {editingId === s.id ? (
                  <>
                    <button
                      onClick={() => saveEdit(s.id)}
                      className="btn-stick bg-kulfi-leaf text-white text-xs px-3 py-2"
                    >
                      Save
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
                      className="btn-stick bg-kulfi-bark/20 text-kulfi-bark text-xs px-3 py-2"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => startEdit(s)}
                      className="btn-stick bg-kulfi-gold/80 text-kulfi-bark text-xs px-3 py-2"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => toggleActive(s)}
                      className={`btn-stick text-xs px-3 py-2 ${
                        s.is_active ? 'bg-kulfi-rosedeep text-white' : 'bg-kulfi-leaf text-white'
                      }`}
                    >
                      {s.is_active ? 'Deactivate' : 'Reactivate'}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
