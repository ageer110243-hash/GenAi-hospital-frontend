import { useState } from 'react'
import { KeyRound, Pencil } from 'lucide-react'
import PageHeader from './PageHeader'
import FormAlert from '../FormAlert'
import api from '../../api'
import { useToast } from '../Toast'
import { getErrorMessage, initials } from '../../utils/format'

const fieldClass =
  'w-full rounded-xl border border-navy-900/10 bg-surface px-4 py-3 text-sm text-navy-900 placeholder:text-navy-800/40 transition focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-200 read-only:cursor-default read-only:focus:border-navy-900/10 read-only:focus:bg-surface read-only:focus:ring-0 disabled:cursor-default disabled:opacity-100'
const labelClass = 'mb-1.5 block text-sm font-semibold text-navy-800/70'

// 'A' -> { value: 'A', label: 'A' }   |   { value, label } stays as it is
const toOption = (o) => (typeof o === 'string' ? { value: o, label: o } : o)

// ---------- change password (same for admin / doctor / patient) ----------
const PasswordCard = ({ passwordUrl }) => {
  const toast = useToast()
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirmNewPassword: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (form.newPassword.length < 8) return setError('New password must be at least 8 characters.')
    if (form.newPassword !== form.confirmNewPassword) return setError('The new passwords do not match.')

    try {
      setSaving(true)
      await api.put(passwordUrl, form)
      toast.success('Password changed successfully.')
      setForm({ oldPassword: '', newPassword: '', confirmNewPassword: '' })
    } catch (err) {
      setError(getErrorMessage(err, 'Could not change the password.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-navy-900/5 bg-white p-6 shadow-sm sm:p-8 xl:col-span-2 xl:col-start-2">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <KeyRound size={18} />
        </span>
        <div>
          <h2 className="text-lg font-bold">Change password</h2>
          <p className="text-sm text-navy-800/60">Use at least 8 characters.</p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-3">
        {[
          ['oldPassword', 'Current password', 'current-password'],
          ['newPassword', 'New password', 'new-password'],
          ['confirmNewPassword', 'Confirm new password', 'new-password'],
        ].map(([name, label, auto]) => (
          <div key={name}>
            <label htmlFor={name} className={labelClass}>{label}</label>
            <input
              id={name}
              name={name}
              type="password"
              autoComplete={auto}
              value={form[name]}
              onChange={handleChange}
              required
              className={fieldClass}
            />
          </div>
        ))}
      </div>

      {error && <div className="mt-5"><FormAlert text={error} /></div>}

      <div className="mt-6 flex justify-end">
        <button type="submit" disabled={saving} className="btn-primary rounded-xl disabled:opacity-60">
          {saving ? 'Saving...' : 'Update password'}
        </button>
      </div>
    </form>
  )
}

/**
 * props:
 *  - name, role, email : shown in the left card
 *  - fields            : [{ name, label, type?, placeholder?, options?, full?, readOnly? }]
 *  - values            : object used to FILL the form (the person from the API)
 *  - onSubmit(formData): called on "Save changes". Return true when it worked
 *                        (the form locks again) or false when it failed (stays open)
 *  - passwordUrl       : api url of "update password" -> shows the change-password card
 */
const ProfilePage = ({ name = '', role, email, fields, values = {}, onSubmit, passwordUrl }) => {
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    // all inputs / selects -> { fieldName: value }
    const formData = Object.fromEntries(new FormData(e.currentTarget))
    setSaving(true)
    const ok = await onSubmit?.(formData)
    setSaving(false)
    if (ok !== false) setEditing(false)
  }

  const cancelEdit = (e) => {
    e.currentTarget.form.reset() // back to the saved values
    setEditing(false)
  }

  return (
    <>
      <PageHeader
        title="My profile"
        subtitle="Manage your personal information."
        action={
          !editing && (
            <button type="button" onClick={() => setEditing(true)} className="btn-primary rounded-xl">
              <Pencil size={16} /> Edit profile
            </button>
          )
        }
      />

      <div className="grid gap-6 xl:grid-cols-3">
        {/* avatar card */}
        <div className="h-fit rounded-2xl border border-navy-900/5 bg-white p-8 text-center shadow-sm">
          <span className="mx-auto grid h-24 w-24 place-items-center rounded-3xl bg-linear-to-br from-brand-500 to-navy-800 text-3xl font-extrabold text-white">
            {initials(name)}
          </span>
          <h2 className="mt-6 text-xl font-bold">{name}</h2>
          <p className="text-sm font-semibold text-brand-600">{role}</p>
          <p className="mt-1 break-all text-sm text-navy-800/60">{email}</p>
        </div>

        {/* form card */}
        <form
          key={values.updatedAt || values._id}
          onSubmit={handleSubmit}
          className="rounded-2xl border border-navy-900/5 bg-white p-6 shadow-sm sm:p-8 xl:col-span-2"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Personal information</h2>
            {editing && (
              <span className="rounded-full bg-gold-300/25 px-3 py-1 text-xs font-bold text-gold-600">Editing</span>
            )}
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.name} className={f.full ? 'sm:col-span-2' : ''}>
                <label htmlFor={f.name} className={labelClass}>{f.label}</label>
                {f.options ? (
                  <select
                    id={f.name}
                    name={f.name}
                    defaultValue={values[f.name] ?? toOption(f.options[0]).value}
                    disabled={!editing || f.readOnly}
                    className={`${fieldClass} appearance-none`}
                  >
                    {f.options.map(toOption).map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={f.name}
                    name={f.name}
                    type={f.type || 'text'}
                    defaultValue={values[f.name] ?? ''}
                    placeholder={f.placeholder}
                    readOnly={!editing || f.readOnly}
                    className={fieldClass}
                  />
                )}
              </div>
            ))}
          </div>

          {/* different keys = React never reuses one button as the other */}
          {editing && (
            <div className="mt-8 flex justify-end gap-3">
              <button key="cancel" type="button" onClick={cancelEdit} className="rounded-xl border border-navy-900/10 px-6 py-3 text-sm font-bold transition hover:border-brand-600 hover:text-brand-700">
                Cancel
              </button>
              <button key="save" type="submit" disabled={saving} className="btn-primary rounded-xl disabled:opacity-60">
                {saving ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          )}
        </form>

        {passwordUrl && <PasswordCard passwordUrl={passwordUrl} />}
      </div>
    </>
  )
}

export { fieldClass, labelClass }
export default ProfilePage
