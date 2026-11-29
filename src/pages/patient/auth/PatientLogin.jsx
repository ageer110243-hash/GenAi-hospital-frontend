import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Mail, Lock, CalendarCheck, FileText, ShieldCheck } from 'lucide-react'
import api from '../../../api'
import FormAlert from '../../../components/FormAlert'
import { setRole } from '../../../utils/auth'
import { getErrorMessage } from '../../../utils/format'
import RoleSwitch from '../../../components/RoleSwitch'

// Same look as the sign-up form
const fieldClass =
  'w-full rounded-xl border border-navy-900/10 bg-ivory py-3 pl-11 pr-4 text-sm text-navy-900 placeholder:text-navy-800/40 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200'
const labelClass =
  'mb-1.5 block text-xs font-semibold uppercase tracking-wider text-navy-800/60'
const iconClass =
  'pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-600'

const perks = [
  { icon: CalendarCheck, text: 'Manage your appointments' },
  { icon: FileText, text: 'View your reports & prescriptions' },
  { icon: ShieldCheck, text: 'Secure, private patient portal' },
]


const Patientlogin = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  // message sent from the sign-up page, e.g. "Account created. Please login."
  const notice = location.state?.message || ''
  const [patient, setPatient] = useState({
    email: '',
    password: ''
  })

  const handleChange = (e) => {
    setPatient({
      ...patient,
      [e.target.name]: e.target.value,
    })
  }

    const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!patient.email || !patient.password) return setError('Please enter your email and password.')

    try {
      setLoading(true)
      await api.post('/api/patient/login-patient', patient)
      setRole('patient')
      navigate(location.state?.redirect || '/patient-dashboard', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err, 'Login failed. Please try again.'))
    } finally {
      setLoading(false)
    }
  }



  return (
    <section className="relative overflow-hidden py-16 lg:py-24">
      {/* same soft blobs as Hero */}
      <div className="pointer-events-none absolute -left-40 top-0 h-[28rem] w-[28rem] rounded-full bg-brand-100 blur-3xl" />
      <div className="pointer-events-none absolute right-0 top-20 h-96 w-96 rounded-full bg-gold-300/30 blur-3xl" />

      <div className="container-x relative grid items-center gap-14 lg:grid-cols-2">
        {/* ---------- Left copy (same style as Hero) ---------- */}
        <div>
          <span className="eyebrow">Patient login</span>
          <h1 className="mt-5 text-5xl font-semibold leading-[1.05] text-navy-900 sm:text-6xl">
            Welcome back,
            <span className="block italic text-brand-600">we missed you.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-navy-800/70">
            Sign in to access your appointments, medical reports and care team, all in one place.
          </p>

          <ul className="mt-10 space-y-4">
            {perks.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-navy-800">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
                  <Icon size={20} />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        {/* ---------- Form card ---------- */}
        <div className="relative">
          {/* gold ring like Hero visual */}
          <div className="pointer-events-none absolute -right-4 -top-4 h-full w-full rounded-3xl border border-gold-500/50" />

          <div className="relative rounded-3xl border border-navy-900/5 bg-white p-6 shadow-2xl shadow-navy-900/10 sm:p-9">
            {/* choose who is logging in: patient / doctor / admin */}
            <RoleSwitch current="patient" />

            <h2 className="text-3xl font-semibold text-navy-900">
              Sign in to your <span className="italic text-brand-600">account</span>
            </h2>
            <p className="mt-1 text-sm text-navy-800/60">Enter your email and password to continue.</p>

            <form onSubmit={handleSubmit} className="mt-7 grid gap-5 sm:grid-cols-2">
              {/* Email */}
              <div className='sm:col-span-2'>
                <label htmlFor="email" className={labelClass}>Email</label>
                <div className="relative">
                  <Mail size={18} className={iconClass} />
                  <input id="email" type="email" name="email" value={patient.email} onChange={handleChange} placeholder="you@example.com" className={fieldClass} />
                </div>
              </div>



              {/* Password */}
              <div className="sm:col-span-2">
                <label htmlFor="password" className={labelClass}>Password</label>
                <div className="relative">
                  <Lock size={18} className={iconClass} />
                  <input id="password" type="password" name="password" value={patient.password} onChange={handleChange} placeholder="Enter your password" className={fieldClass} />
                </div>
              </div>

              <div className="text-right text-sm">
                <Link to="/forgot-password/patient" className="font-semibold text-brand-700 hover:text-brand-800">Forgot password?</Link>
              </div>

              {/* Submit */}
              <div className="sm:col-span-2">
                <FormAlert type="success" text={notice} />
                <FormAlert text={error} />
                <button type="submit" disabled={loading} className="btn-primary w-full py-3.5 disabled:opacity-60">{loading ? 'Signing in...' : 'Login'}</button>
                <p className="mt-5 text-center text-sm text-navy-800/60">
                  New patient?{' '}
                  <Link to="/patient-signup" className="font-semibold text-brand-700 hover:text-brand-800">
                    Create an account
                  </Link>
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Patientlogin