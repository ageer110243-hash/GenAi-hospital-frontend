import { useState } from 'react'
import { Link, useParams, Navigate } from 'react-router-dom'
import api from '../api'
import { getErrorMessage } from '../utils/format'
const LOGIN = { patient: '/patient-login', doctor: '/doctor-login', admin: '/admin-login' }

const ForgotPassword = () => {
  const { role } = useParams()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState({ type: '', text: '' })

  if (!LOGIN[role]) return <Navigate to="/" replace />

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMsg({ type: '', text: '' })
    try {
      const { data } = await api.post(`/api/${role}/reset-password-request`, { email })
      setMsg({ type: 'success', text: data.message })
    } catch (err) {
      setMsg({ type: 'error', text: getErrorMessage(err) })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-6 py-20">
      <h1 className="text-3xl font-bold capitalize text-navy-900">{role} password reset</h1>
      <p className="mt-2 text-sm text-slate-600">Enter your registered email and we will send you a reset link.</p>
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="w-full rounded-xl border border-navy-900/10 px-4 py-3 text-sm outline-none focus:border-brand-600" />
        {msg.text && (
          <p className={`text-sm font-medium ${msg.type === 'success' ? 'text-green-700' : 'text-red-600'}`}>{msg.text}</p>
        )}
        <button disabled={loading} className="w-full rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-60">
          {loading ? 'Sending...' : 'Send reset link'}
        </button>
      </form>
      <Link to={LOGIN[role]} className="mt-6 block text-center text-sm font-semibold text-brand-700">Back to login</Link>
    </div>
  )
}

export default ForgotPassword
