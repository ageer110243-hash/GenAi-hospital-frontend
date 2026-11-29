// "20 Oct 2026". Dates are saved at 00:00 UTC, so they are shown in UTC
// (otherwise some time zones would show the day before).
export const formatDate = (date) => {
  if (!date) return '—'
  const d = new Date(date)
  if (isNaN(d)) return String(date)
  return d.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

// "pending" -> "Pending"
export const capitalize = (s = '') => s.charAt(0).toUpperCase() + s.slice(1)

// "2026-11-27" in the user's own time zone
export const todayISO = () => new Date().toLocaleDateString('en-CA')

// first letters of a name: "Dr. Ayesha Khan" -> "AK"
export const initials = (name = '') =>
  name
    .replace(/^Dr\.?\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?'

// the readable message from a failed request
export const getErrorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  if (error?.response?.data?.message) return error.response.data.message
  if (error?.code === 'ERR_NETWORK') return 'Cannot reach the server. Check your internet or try again in a minute.'
  return fallback
}
