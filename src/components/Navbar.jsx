
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Clock, LayoutDashboard, Menu, Phone, X } from 'lucide-react'
import Logo from './Logo'
import { NAV_LINKS, SITE } from '../data/site'
import { DASHBOARD_PATH, getRole } from '../utils/auth'

const Navbar = () => {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const navigate = useNavigate()

  // who is logged in right now: 'patient' | 'doctor' | 'admin' | null
  const role = getRole()

  // Navbar Scroll Effect
  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20)
    }

    onScroll()

    window.addEventListener('scroll', onScroll)

    return () => {
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  // Book Appointment Handler
  const handleBookAppointment = () => {
    setOpen(false)

    if (role === 'patient') {
      // Patient already logged in
      navigate('/patient-dashboard/book-appointment')
    } else {
      // Patient needs to login first
      navigate('/patient-login', {
        state: {
          redirect: '/patient-dashboard/book-appointment'
        }
      })
    }
  }

  return (
    <header className="sticky top-0 z-50">

      {/* Top Info Bar */}
      <div className="hidden bg-navy-950 text-xs text-white/80 md:block">
        <div className="container-x flex h-10 items-center justify-between">

          <div className="flex items-center gap-6">

            <span className="flex items-center gap-2">
              <Clock size={14} className="text-gold-400" />
              {SITE.hours}
            </span>

            <span>{SITE.address}</span>

          </div>

          <a
            href={`tel:${SITE.emergency}`}
            className="flex items-center gap-2 font-semibold text-gold-300 hover:text-gold-400"
          >
            <Phone size={14} />
            Emergency: {SITE.emergency}
          </a>

        </div>
      </div>

      {/* Main Navbar */}
      <div
        className={`transition-all duration-300 ${
          scrolled
            ? 'bg-ivory/90 shadow-[0_8px_30px_-12px_rgba(11,34,57,0.25)] backdrop-blur-lg'
            : 'bg-ivory'
        }`}
      >

        <div className="container-x flex h-20 items-center justify-between">

          {/* Logo */}
          <Logo />

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 lg:flex">

            {NAV_LINKS.map((l) => (
              <Link
                key={l.href}
                to={l.href}
                className="group relative text-sm font-medium text-navy-800 transition hover:text-brand-700"
              >
                {l.label}

                <span className="absolute -bottom-1.5 left-0 h-px w-0 bg-gold-500 transition-all duration-300 group-hover:w-full" />

              </Link>
            ))}

          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-4 lg:flex">

            {role ? (
              // logged in: go back to your own dashboard
              <Link
                to={DASHBOARD_PATH[role]}
                className="inline-flex items-center gap-2 text-sm font-semibold text-navy-800 hover:text-brand-700"
              >
                <LayoutDashboard size={16} />
                My dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/patient-signup"
                  className="text-sm font-semibold text-navy-800 hover:text-brand-700"
                >
                  Sign up
                </Link>

                <Link
                  to="/patient-login"
                  className="text-sm font-semibold text-navy-800 hover:text-brand-700"
                >
                  Login
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={handleBookAppointment}
              className="btn-primary"
            >
              Book Appointment
            </button>

          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="grid h-11 w-11 place-items-center rounded-full border border-navy-900/10 text-navy-900 lg:hidden"
            aria-label="Toggle menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>

        </div>

        {/* Mobile Menu */}
        {open && (
          <div className="border-t border-navy-900/10 bg-ivory lg:hidden">

            <div className="container-x flex flex-col gap-1 py-4">

              {/* Navigation Links */}
              {NAV_LINKS.map((l) => (
                <Link
                  key={l.href}
                  to={l.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-medium text-navy-800 hover:bg-brand-50 hover:text-brand-700"
                >
                  {l.label}
                </Link>
              ))}

              {role ? (
                <Link
                  to={DASHBOARD_PATH[role]}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-3 text-sm font-semibold text-navy-800 hover:bg-brand-50 hover:text-brand-700"
                >
                  My dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/patient-signup"
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-sm font-semibold text-navy-800 hover:bg-brand-50 hover:text-brand-700"
                  >
                    Sign up
                  </Link>

                  <Link
                    to="/patient-login"
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 text-sm font-semibold text-navy-800 hover:bg-brand-50 hover:text-brand-700"
                  >
                    Login
                  </Link>
                </>
              )}

              {/* Book Appointment */}
              <button
                type="button"
                onClick={handleBookAppointment}
                className="btn-primary mt-3 w-full text-center"
              >
                Book Appointment
              </button>

            </div>

          </div>
        )}

      </div>

    </header>
  )
}

export default Navbar
