import axios from 'axios'
import { clearRole, getRole, LOGIN_PATH } from './utils/auth'

// One axios instance for the whole app.
//  - baseURL is empty by default, so calls look like api.get('/api/doctor/profile')
//    and go through the Vite proxy (local) or the Vercel rewrite (live).
//  - set VITE_API_URL only if you want the browser to call Render directly.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  withCredentials: true,
})

// If the session ended (cookie expired / deleted user) send the person to the login page
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const role = getRole()
    const status = error.response?.status
    const isLoginCall = /login|register|reset-password/.test(error.config?.url || '')

    if (status === 401 && role && !isLoginCall && !error.config?.skipAuthRedirect) {
      clearRole()
      window.location.assign(LOGIN_PATH[role] || '/')
    }
    return Promise.reject(error)
  }
)

export default api
