import { useState } from 'react'
import { useParams, useNavigate, Navigate } from 'react-router-dom'
import api from '../api'
import { getErrorMessage } from '../utils/format'
const LOGIN = { patient: '/patient-login', doctor: '/doctor-login', admin: '/admin-login' }
const inputClass = 'w-full rounded-xl border border-navy-900/10 px-4 py-3 text-sm outline-none focus:border-brand-600'

const ResetPassword = () => {
  const { role, token } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({ password: '', confirm: '' })
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })

  if (!LOGIN[role]) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 8) return setMsg({ type: 'error', text: 'Password must be at least 8 characters.' })
    if (form.password !== form.confirm) return setMsg({ type: 'error', text: 'The two passwords do not match.' })
    setLoading(true)
    try {
      await api.put(`/api/${role}/reset-password/${token}`, {
        password: form.password,
        confirmPassword: form.confirm,
      })
      setMsg({ type: 'success', text: 'Password changed. Taking you to the login page...' })
      setTimeout(() => navigate(LOGIN[role]), 2000)
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err, 'This link is invalid or has expired.') })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <h1 className="text-3xl font-bold text-navy-900">Set a new password</h1>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <input type="password" required placeholder="New password" value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })} className={inputClass} />
        <input type="password" required placeholder="Confirm password" value={form.confirm}
          onChange={(e) => setForm({ ...form, confirm: e.target.value })} className={inputClass} />
        {msg.text && (
          <p className={`text-sm font-medium ${msg.type === 'success' ? 'text-green-700' : 'text-red-600'}`}>{msg.text}</p>
        )}
        <button disabled={loading} className="w-full rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-60">
          {loading ? 'Saving...' : 'Reset password'}
        </button>
      </form>
    </div>
  )
}

export default ResetPassword
