import { capitalize } from '../../utils/format'

// works for "pending" and "Pending" alike
const styles = {
  Approved: 'bg-brand-50 text-brand-700 ring-brand-200',
  Complete: 'bg-navy-900/5 text-navy-800 ring-navy-900/15',
  Pending: 'bg-gold-300/25 text-gold-600 ring-gold-400/50',
  Cancelled: 'bg-slate-100 text-slate-600 ring-slate-200',
  Rejected: 'bg-red-50 text-red-700 ring-red-200',
}

const dots = {
  Approved: 'bg-brand-500',
  Complete: 'bg-navy-700',
  Pending: 'bg-gold-500',
  Cancelled: 'bg-slate-400',
  Rejected: 'bg-red-500',
}

const StatusBadge = ({ status }) => {
  const label = capitalize(status || 'Pending')
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${
        styles[label] || 'bg-navy-900/5 text-navy-800 ring-navy-900/10'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dots[label] || 'bg-navy-800/40'}`} />
      {label}
    </span>
  )
}

export default StatusBadge
