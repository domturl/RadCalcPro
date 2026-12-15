/** Format a number for display with a sensible number of significant figures. */
export function fmt(x: number, sig = 4): string {
  if (!Number.isFinite(x)) return '—'
  if (x === 0) return '0'
  const a = Math.abs(x)
  if (a >= 1e6 || a < 1e-3) {
    const [m, e] = x.toExponential(sig - 1).split('e')
    return `${Number(m)} × 10${superscript(Number(e))}`
  }
  return Number(x.toPrecision(sig)).toLocaleString(undefined, { maximumSignificantDigits: sig })
}

const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' }
function superscript(n: number): string {
  return String(n).split('').map((ch) => SUP[ch] ?? ch).join('')
}

/** Format a duration in seconds as a readable mix of units. */
export function fmtDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return '—'
  const s = Math.abs(seconds)
  const sign = seconds < 0 ? '−' : ''
  if (s < 60) return `${sign}${fmt(s, 3)} s`
  if (s < 3600) return `${sign}${Math.floor(s / 60)} min ${Math.round(s % 60)} s`
  if (s < 86400) return `${sign}${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`
  if (s < 365.25 * 86400) return `${sign}${fmt(s / 86400, 4)} d`
  return `${sign}${fmt(s / (365.25 * 86400), 4)} y`
}
