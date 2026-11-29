import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight, Inbox, Search } from 'lucide-react'

// every text / number inside a row (also inside nested objects like row.patient.name)
const rowText = (value) => {
  if (value == null) return ''
  if (typeof value === 'object') return Object.values(value).map(rowText).join(' ')
  return String(value)
}

/**
 * columns: [{ key, label, render?(row) }]
 * rows   : array of objects
 * The search box and the pages work by themselves.
 *  - showToolbar     : false hides the search box (small tables)
 *  - toolbarExtra    : extra controls next to the search box (e.g. a status filter)
 *  - pageSize        : rows per page
 *  - loading         : shows "Loading..." instead of "No records"
 */
const DataTable = ({
  columns,
  rows = [],
  searchPlaceholder = 'Search...',
  showToolbar = true,
  toolbarExtra = null,
  pageSize = 8,
  loading = false,
  emptyText = 'No records found.',
}) => {
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return rows
    return rows.filter((row) => rowText(row).toLowerCase().includes(q))
  }, [rows, query])

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const current = Math.min(page, pages)
  const visible = filtered.slice((current - 1) * pageSize, current * pageSize)

  // go back to page 1 when the search or the data changes
  useEffect(() => setPage(1), [query, rows.length])

  return (
    <div className="overflow-hidden rounded-2xl border border-navy-900/5 bg-white shadow-sm">
      {showToolbar && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy-900/5 p-4 sm:p-5">
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto">
            <div className="relative w-full sm:w-72">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-800/40" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full rounded-xl border border-navy-900/10 bg-surface py-2.5 pl-10 pr-4 text-sm focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-200"
              />
            </div>
            {toolbarExtra}
          </div>
          <p className="text-xs font-medium text-navy-800/50">
            {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
          </p>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-surface text-xs text-navy-800/60">
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col" className="px-6 py-3.5 font-semibold">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-navy-900/5">
            {visible.map((row, i) => (
              <tr key={row._id || i} className="transition hover:bg-brand-50/40">
                {columns.map((c) => (
                  <td key={c.key} className="px-6 py-4 text-navy-800">
                    {c.render ? c.render(row) : row[c.key] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        {visible.length === 0 && (
          <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-surface text-navy-800/40">
              <Inbox size={22} />
            </span>
            <p className="text-sm font-medium text-navy-800/60">{loading ? 'Loading...' : emptyText}</p>
          </div>
        )}
      </div>

      {showToolbar && filtered.length > pageSize && (
        <div className="flex items-center justify-between border-t border-navy-900/5 p-4 text-sm text-navy-800/60 sm:p-5">
          <span>
            Page {current} of {pages}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(current - 1)}
              disabled={current === 1}
              className="inline-flex items-center gap-1 rounded-lg border border-navy-900/10 px-3 py-1.5 font-semibold transition hover:border-brand-600 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-navy-900/10 disabled:hover:text-inherit"
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <button
              onClick={() => setPage(current + 1)}
              disabled={current === pages}
              className="inline-flex items-center gap-1 rounded-lg bg-brand-700 px-3 py-1.5 font-semibold text-white transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-brand-700"
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default DataTable
