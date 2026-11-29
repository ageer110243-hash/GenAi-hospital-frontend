import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import { CheckCircle2, XCircle, X } from 'lucide-react'

// Small notification popups (replaces alert())
//   const toast = useToast();  toast.success('Saved');  toast.error('Failed');
const ToastContext = createContext(null)

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}

export const ToastProvider = ({ children }) => {
  const [items, setItems] = useState([])

  const remove = useCallback((id) => setItems((prev) => prev.filter((t) => t.id !== id)), [])

  const push = useCallback(
    (type, text) => {
      const id = Date.now() + Math.random()
      setItems((prev) => [...prev, { id, type, text }])
      setTimeout(() => remove(id), 4500)
    },
    [remove]
  )

  const value = useMemo(
    () => ({
      success: (text) => push('success', text),
      error: (text) => push('error', text),
    }),
    [push]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-[calc(100%-2.5rem)] max-w-sm flex-col gap-3"
        aria-live="polite"
      >
        {items.map((t) => (
          <div
            key={t.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-4 shadow-xl shadow-navy-900/10 ${
              t.type === 'success' ? 'border-brand-200' : 'border-red-200'
            }`}
          >
            {t.type === 'success' ? (
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-brand-600" />
            ) : (
              <XCircle size={20} className="mt-0.5 shrink-0 text-red-600" />
            )}
            <p className="flex-1 text-sm font-medium text-navy-900">{t.text}</p>
            <button
              onClick={() => remove(t.id)}
              className="text-navy-800/40 transition hover:text-navy-900"
              aria-label="Close message"
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
