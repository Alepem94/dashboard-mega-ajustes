// Number/currency/percent formatters

// ─────────────────────────────────────────────────────────────────────────────
// Robust number parsing (Sheets often exports "$1,234", "12%", "1 234", etc.)
// ─────────────────────────────────────────────────────────────────────────────
export function parseLooseNumber(value) {
  if (value === null || value === undefined) return NaN
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN

  let s = String(value).trim()
  if (!s) return NaN

  // Handle negatives like "(1,234)"
  let negative = false
  const paren = s.match(/^\((.*)\)$/)
  if (paren) {
    negative = true
    s = paren[1].trim()
  }

  // Remove currency, percent, spaces and any non-numeric separators
  // Keep digits, dot, comma, minus.
  s = s
    .replace(/\s+/g, '')
    .replace(/[$€£¥%]/g, '')
    .replace(/[^\d.,-]/g, '')

  if (!s || s === '-' || s === ',' || s === '.') return NaN

  // If both separators are present, assume comma is thousands separator.
  if (s.includes(',') && s.includes('.')) {
    s = s.replace(/,/g, '')
  } else if (s.includes(',')) {
    // Only commas present → decimal OR thousands. Heuristic:
    // - if last comma has 1-2 digits after it → decimal
    // - else → thousands separator
    const lastComma = s.lastIndexOf(',')
    const decimals = s.length - lastComma - 1
    if (decimals >= 1 && decimals <= 2) {
      s = s.replace(/,/g, '.')
    } else {
      s = s.replace(/,/g, '')
    }
  }

  const n = Number(s)
  if (!Number.isFinite(n)) return NaN
  return negative ? -n : n
}

export function formatNumber(value) {
  const num = parseLooseNumber(value)
  if (isNaN(num) || value === '' || value === null || value === undefined) return '-'
  if (Math.abs(num) >= 1_000_000) return (num / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M'
  if (Math.abs(num) >= 1_000) return (num / 1_000).toFixed(1).replace(/\.0$/, '') + 'K'
  return num.toLocaleString('es-MX')
}

export function formatNumberFull(value) {
  const num = parseLooseNumber(value)
  if (isNaN(num)) return '-'
  return num.toLocaleString('es-MX')
}

export function formatCurrency(value) {
  const num = parseLooseNumber(value)
  if (isNaN(num) || value === '' || value === null || value === undefined) return '-'
  return '$' + num.toLocaleString('es-MX', { maximumFractionDigits: 0 })
}

export function formatPercent(value, decimals = 1) {
  const num = parseLooseNumber(value)
  if (isNaN(num)) return null
  const sign = num >= 0 ? '+' : ''
  return sign + num.toFixed(decimals) + '%'
}

export function formatDecimal(value, decimals = 2) {
  const num = parseLooseNumber(value)
  if (isNaN(num)) return '-'
  return num.toFixed(decimals)
}

export function safeNumber(value, defaultValue = 0) {
  const num = parseLooseNumber(value)
  return isNaN(num) ? defaultValue : num
}

// "2025-12" → "Dic 2025"
const MONTH_NAMES_ES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic']
export function formatMonthShort(yyyymm) {
  if (!yyyymm) return ''
  const [y, m] = String(yyyymm).split('-')
  const idx = parseInt(m, 10) - 1
  if (isNaN(idx) || idx < 0 || idx > 11) return yyyymm
  return `${MONTH_NAMES_ES[idx]} ${y}`
}

export function formatMonthLong(yyyymm) {
  if (!yyyymm) return ''
  const [y, m] = String(yyyymm).split('-')
  const names = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre']
  const idx = parseInt(m, 10) - 1
  if (isNaN(idx) || idx < 0 || idx > 11) return yyyymm
  return `${names[idx]} ${y}`
}
