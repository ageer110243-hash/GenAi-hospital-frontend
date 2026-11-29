import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  CalendarCheck, CalendarClock, CalendarPlus, FileText, Globe, History,
  LayoutDashboard, LogOut, Menu, Stethoscope, UserCircle, Users, X,
} from 'lucide-react'
import api from '../../api'
import Logo from '../Logo'
import { clearRole, LOGIN_PATH, LOGOUT_URL, PROFILE_URL } from '../../utils/auth'
import { initials } from '../../utils/format'

// ---------- one setting block for every role ----------
const ROLES = {
  admin: {
    panelLabel: 'Admin panel',
    roleLabel: 'Administrator',
    base: '/admin-dashboard',
    links: [
      { to: '', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/doctors', label: 'Doctors', icon: Stethoscope },
      { to: '/patients', label: 'Patients', icon: Users },
      { to: '/appointments', label: 'Appointments', icon: CalendarCheck },
      { to: '/profile', label: 'Profile', icon: UserCircle },
    ],
  },
  doctor: {
    panelLabel: 'Doctor panel',
    roleLabel: 'Doctor',
    base: '/doctor-dashboard',
    links: [
      { to: '', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/patients', label: 'My patients', icon: Users },
      { to: '/appointments', label: 'Appointments', icon: CalendarClock },
      { to: '/profile', label: 'Profile', icon: UserCircle },
    ],
  },
  patient: {
    panelLabel: 'Patient panel',
    roleLabel: 'Patient',
    base: '/patient-dashboard',
    links: [
      { to: '', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/book-appointment', label: 'Book appointment', icon: CalendarPlus },
      { to: '/previous-appointments', label: 'My appointments', icon: History },
      { to: '/reports', label: 'Medical reports', icon: FileText },
      { to: '/profile', label: 'Profile', icon: UserCircle },
    ],
  },
}

const greeting = () => {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

const today = new Date().toLocaleDateString('en-GB', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
})

// Layout: sidebar + top bar. Child pages render inside <Outlet />
const DashboardLayout = ({ role }) => {
  const cfg = ROLES[role]
  const navigate = useNavigate()
  const [open, setOpen] = useState(false) // mobile sidebar
  const [name, setName] = useState('')

  // the logged-in person (name for the avatar / greeting)
  useEffect(() => {
    let cancelled = false
    api
      .get(PROFILE_URL[role])
      .then(({ data }) => {
        const person = data[role] || data.user
        if (!cancelled && person?.name) setName(person.name)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [role])

  const handleLogout = async () => {
    try {
      await api.post(LOGOUT_URL[role], {}, { skipAuthRedirect: true })
    } catch (error) {
      console.log('Logout error:', error.response?.data || error.message)
    } finally {
      // always leave, even if the server could not be reached
      clearRole()
      navigate(LOGIN_PATH[role], { replace: true })
    }
  }

  const displayName = name || cfg.roleLabel
  const firstName = name.replace(/^Dr\.?\s*/i, '').split(' ')[0]
  const profileTo = `${cfg.base}/profile`

  return (
    <div className="font-dashboard min-h-screen bg-surface text-navy-900 lg:pl-72">
      {/* mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-40 bg-navy-950/50 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* ---------- Sidebar ---------- */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-navy-900/5 bg-white transition-transform duration-300 motion-reduce:transition-none lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-20 items-center justify-between px-6">
          <Logo />
          <button onClick={() => setOpen(false)} className="text-navy-800 lg:hidden" aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <p className="px-7 pb-2 pt-4 text-xs font-semibold text-navy-800/45">{cfg.panelLabel}</p>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4" aria-label={cfg.panelLabel}>
          {cfg.links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={`${cfg.base}${to}`}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `group relative flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-navy-800/70 hover:bg-surface hover:text-navy-900'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && <span className="absolute -left-4 h-6 w-1 rounded-r-full bg-gold-500" />}
                  <Icon size={18} /> {label}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* back to the public website */}
        <div className="px-4 pb-3">
          <Link
            to="/"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 rounded-xl border border-navy-900/10 px-4 py-3 text-sm font-semibold text-navy-800 transition hover:border-brand-600 hover:text-brand-700"
          >
            <Globe size={18} /> Visit website
          </Link>
        </div>

        {/* user card */}
        <div className="mx-4 mb-4 rounded-2xl bg-linear-to-br from-brand-700 to-navy-900 p-4 text-white">
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/15 text-sm font-bold">
              {initials(displayName)}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-semibold">{displayName}</p>
              <p className="text-xs text-white/60">{cfg.roleLabel}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 py-2 text-xs font-semibold transition hover:bg-white/20"
          >
            <LogOut size={14} /> Log out
          </button>
        </div>
      </aside>

      {/* ---------- Top bar ---------- */}
      <header className="sticky top-0 z-30 border-b border-navy-900/5 bg-surface/85 backdrop-blur-lg">
        <div className="flex h-20 items-center justify-between gap-4 px-5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-navy-900/10 bg-white lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-base font-bold sm:text-lg">
                {greeting()}{firstName ? `, ${firstName}` : ''}
              </p>
              <p className="hidden text-xs text-navy-800/55 sm:block">{today}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="hidden items-center gap-2 rounded-xl border border-navy-900/10 bg-white px-4 py-2.5 text-sm font-semibold text-navy-800 transition hover:border-brand-600 hover:text-brand-700 sm:inline-flex"
            >
              <Globe size={16} /> Visit website
            </Link>

            {/* avatar + name -> opens the profile page */}
            <Link
              to={profileTo}
              aria-label="Open profile"
              className="flex items-center gap-3 rounded-xl p-1 transition hover:bg-white sm:pr-3"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-linear-to-br from-brand-500 to-brand-800 font-bold text-white">
                {initials(displayName)}
              </span>
              <div className="hidden leading-tight sm:block">
                <p className="text-sm font-bold">{displayName}</p>
                <p className="text-xs text-navy-800/60">{cfg.roleLabel}</p>
              </div>
            </Link>
          </div>
        </div>
      </header>

      {/* ---------- Page content (child routes render here) ---------- */}
      <main className="p-5 sm:p-8">
        <Outlet />
      </main>
    </div>
  )
}

export default DashboardLayout
