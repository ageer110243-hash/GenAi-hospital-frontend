import { useEffect } from 'react'
import { X } from 'lucide-react'

// <Modal title="..." onClose={...}> content </Modal>   (Esc key and outside click close it)
const Modal = ({ title, onClose, children, width = 'max-w-lg' }) => {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50 p-4 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`max-h-[90vh] w-full ${width} overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold text-navy-900">{title}</h2>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-lg text-navy-800/60 transition hover:bg-surface hover:text-navy-900"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

// small helper for "label : value" rows inside a modal
export const DetailRow = ({ label, value }) => (
  <div className="flex justify-between gap-6 border-b border-navy-900/5 py-3 text-sm last:border-0">
    <dt className="shrink-0 text-navy-800/60">{label}</dt>
    <dd className="text-right font-semibold text-navy-900">{value || '—'}</dd>
  </div>
)

// confirm box: <ConfirmModal title text confirmLabel danger loading onConfirm onClose />
export const ConfirmModal = ({ title, text, confirmLabel = 'Confirm', danger = false, loading = false, onConfirm, onClose }) => (
  <Modal title={title} onClose={onClose} width="max-w-md">
    <p className="text-sm leading-relaxed text-navy-800/70">{text}</p>
    <div className="mt-7 flex justify-end gap-3">
      <button
        onClick={onClose}
        className="rounded-xl px-4 py-2.5 text-sm font-bold text-navy-800 transition hover:bg-surface"
      >
        Keep it
      </button>
      <button
        onClick={onConfirm}
        disabled={loading}
        className={`rounded-xl px-5 py-2.5 text-sm font-bold text-white transition disabled:opacity-60 ${
          danger ? 'bg-red-600 hover:bg-red-700' : 'bg-brand-700 hover:bg-brand-800'
        }`}
      >
        {loading ? 'Please wait...' : confirmLabel}
      </button>
    </div>
  </Modal>
)

export default Modal
