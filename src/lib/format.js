const localeFor = (lang) => (lang === 'ar' ? 'ar-SA-u-nu-latn' : 'en-US')

export function formatMoney(value, lang = 'en', options = {}) {
  const { compact = false, decimals } = options
  const fraction = decimals ?? (compact ? 0 : 2)
  try {
    return new Intl.NumberFormat(localeFor(lang), {
      style: 'currency',
      currency: 'SAR',
      notation: compact ? 'compact' : 'standard',
      minimumFractionDigits: fraction,
      maximumFractionDigits: fraction,
      compactDisplay: 'short',
    }).format(Number(value) || 0)
  } catch {
    return `SAR ${Number(value || 0).toFixed(fraction)}`
  }
}

export function formatNumber(value, lang = 'en', options = {}) {
  try {
    return new Intl.NumberFormat(localeFor(lang), options).format(Number(value) || 0)
  } catch {
    return String(value ?? 0)
  }
}

export function formatDate(value, lang = 'en', options = { month: 'short', day: 'numeric' }) {
  if (!value) return '—'
  try {
    return new Intl.DateTimeFormat(localeFor(lang), options).format(new Date(value))
  } catch {
    return '—'
  }
}

export function formatTime(value, lang = 'en') {
  if (!value) return '—'
  try {
    return new Intl.DateTimeFormat(localeFor(lang), {
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(value))
  } catch {
    return '—'
  }
}

export function formatDateTime(value, lang = 'en') {
  return `${formatDate(value, lang, { month: 'short', day: 'numeric', year: 'numeric' })} · ${formatTime(
    value,
    lang,
  )}`
}

export function formatWeekday(value, lang = 'en') {
  try {
    return new Intl.DateTimeFormat(localeFor(lang), { weekday: 'short' }).format(new Date(value))
  } catch {
    return ''
  }
}

export function isSameDay(a, b) {
  const x = new Date(a)
  const y = new Date(b)
  return (
    x.getFullYear() === y.getFullYear() &&
    x.getMonth() === y.getMonth() &&
    x.getDate() === y.getDate()
  )
}

export function initials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'CP'
  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function cn(...values) {
  return values.filter(Boolean).join(' ')
}

export const CHANNEL_KEYS = { pos: 'orders.pos', online: 'orders.online' }
export const STATUS_KEYS = {
  completed: 'orders.completed',
  pending: 'orders.pending',
  refunded: 'orders.refunded',
}
export const PAYMENT_KEYS = {
  cash: 'payment.cash',
  card: 'payment.card',
  applepay: 'payment.applepay',
}
