import { useEffect, useState } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { HeartPulse } from 'lucide-react'
import api from '../api'
import { clearRole, getRole, PROFILE_URL } from '../utils/auth'

// Before: only localStorage was checked, so an expired login still opened the dashboard
// (and every page then failed with errors). Now the server is asked once.
const ProtectedRoute = ({ allowedRole, redirectTo, children }) => {
  const location = useLocation()
  const [state, setState] = useState(getRole() === allowedRole ? 'checking' : 'denied')

  useEffect(() => {
    if (getRole() !== allowedRole) return
    let cancelled = false

    api
      .get(PROFILE_URL[allowedRole], { skipAuthRedirect: true })
      .then(() => !cancelled && setState('ok'))
      .catch(() => {
        clearRole()
        if (!cancelled) setState('denied')
      })

    return () => {
      cancelled = true
    }
  }, [allowedRole])

  // after login the person comes back to the page they wanted (e.g. a doctor's "Book now" link)
  if (state === 'denied') {
    return <Navigate to={redirectTo} replace state={{ redirect: location.pathname + location.search }} />
  }

  if (state === 'checking') {
    return (
      <div className="grid min-h-screen place-items-center bg-surface">
        <HeartPulse size={34} className="animate-pulse text-brand-600" />
      </div>
    )
  }

  return children
}

export default ProtectedRoute
