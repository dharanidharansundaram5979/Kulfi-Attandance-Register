import { NavLink, Outlet } from 'react-router-dom'
import logo from '../assets/logo.jpg'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/attendance', label: 'Attendance', icon: '✅', end: false },
  { to: '/history', label: 'History', icon: '📜', end: false },
  { to: '/staff', label: 'Staff', icon: '👥', end: false },
  { to: '/free-kulfi', label: 'Free Kulfi', icon: '🍦', end: false },
]

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-kulfi-bark/95 backdrop-blur text-kulfi-cream shadow-lg">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt="Namma Ooru Kulfi"
              className="w-10 h-10 rounded-full ring-2 ring-kulfi-gold object-cover"
            />
            <div>
              <p className="font-display font-bold text-lg leading-tight tracking-wide">
                Namma Ooru Kulfi
              </p>
              <p className="text-[11px] uppercase tracking-widest text-kulfi-gold/90 -mt-0.5">
                Staff Attendance
              </p>
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `font-display text-sm font-semibold px-4 py-2 rounded-full transition-colors ${
                    isActive
                      ? 'bg-kulfi-gold text-kulfi-bark'
                      : 'text-kulfi-cream/80 hover:text-kulfi-cream hover:bg-white/10'
                  }`
                }
              >
                <span className="mr-1.5">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Page content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 pb-24 md:pb-8">
        <Outlet />
      </main>

      <footer className="hidden md:block text-center text-xs text-kulfi-bark/50 pb-4 font-display">
        Savor the Unexpected — Our Flavors Will Amaze You 🍧
      </footer>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-kulfi-bark text-kulfi-cream shadow-[0_-4px_20px_rgba(0,0,0,0.25)] pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-2.5 text-[10px] font-display font-semibold gap-0.5 ${
                  isActive ? 'text-kulfi-gold' : 'text-kulfi-cream/60'
                }`
              }
            >
              <span className="text-lg leading-none">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
