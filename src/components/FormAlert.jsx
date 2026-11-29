import { CheckCircle2, AlertCircle } from 'lucide-react'

// message box shown inside forms: <FormAlert type="error" text="..." />
const FormAlert = ({ type = 'error', text }) => {
  if (!text) return null
  const isError = type === 'error'
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-xl px-4 py-3 text-sm font-medium ${
        isError ? 'bg-red-50 text-red-700' : 'bg-brand-50 text-brand-700'
      }`}
    >
      {isError ? <AlertCircle size={18} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0" />}
      <span>{text}</span>
    </div>
  )
}

export default FormAlert
