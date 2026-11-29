const tones = {
  teal: 'bg-brand-50 text-brand-700',
  gold: 'bg-gold-300/25 text-gold-600',
  navy: 'bg-navy-900/5 text-navy-800',
  red: 'bg-red-50 text-red-600',
}

const StatCard = ({ icon: Icon, label, value, note, tone = 'teal' }) => (
  <div className="rounded-2xl border border-navy-900/5 bg-white p-6 shadow-sm">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-navy-800/60">{label}</p>
        <p className="mt-2 text-3xl font-extrabold tabular-nums text-navy-900">{value}</p>
      </div>
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${tones[tone] || tones.teal}`}>
        <Icon size={22} />
      </span>
    </div>
    {note && <p className="mt-4 text-xs font-semibold text-navy-800/55">{note}</p>}
  </div>
)

export default StatCard
