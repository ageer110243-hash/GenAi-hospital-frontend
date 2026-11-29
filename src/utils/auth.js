// The login cookie is httpOnly (JavaScript cannot read it), so we only remember
// WHICH role is logged in. The server still checks the cookie on every request.
const KEY = 'role'

export const getRole = () => localStorage.getItem(KEY)
export const setRole = (role) => localStorage.setItem(KEY, role)
export const clearRole = () => localStorage.removeItem(KEY)

export const LOGIN_PATH = {
  patient: '/patient-login',
  doctor: '/doctor-login',
  admin: '/admin-login',
}

export const DASHBOARD_PATH = {
  patient: '/patient-dashboard',
  doctor: '/doctor-dashboard',
  admin: '/admin-dashboard',
}

// profile url of every role (used to check "is the session still valid?")
export const PROFILE_URL = {
  patient: '/api/patient/profile',
  doctor: '/api/doctor/profile',
  admin: '/api/admin/profile',
}

export const LOGOUT_URL = {
  patient: '/api/patient/logout',
  doctor: '/api/doctor/logout',
  admin: '/api/admin/logout',
}
