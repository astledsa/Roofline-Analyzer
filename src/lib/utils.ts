export function cn(...inputs: Array<string | undefined | false | null>): string {
  return inputs.filter(Boolean).join(' ')
}

export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}): string {
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
    ...options,
  }).format(value)
}

export function formatScientific(value: number): string {
  if (!Number.isFinite(value)) {
    return '—'
  }

  if (value === 0) {
    return '0'
  }

  const exponent = Math.floor(Math.log10(Math.abs(value)))
  if (exponent >= 6 || exponent <= -3) {
    const mantissa = value / Math.pow(10, exponent)
    return `${mantissa.toFixed(2)}e${exponent}`
  }

  return formatNumber(value)
}

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return 'less than a second'
  }

  const units = [
    { label: 'day', seconds: 86400 },
    { label: 'hour', seconds: 3600 },
    { label: 'minute', seconds: 60 },
  ]

  const parts: string[] = []
  let remaining = seconds

  for (const unit of units) {
    const value = Math.floor(remaining / unit.seconds)
    if (value > 0) {
      parts.push(`${value} ${unit.label}${value > 1 ? 's' : ''}`)
      remaining -= value * unit.seconds
    }
  }

  if (parts.length === 0) {
    return `${Math.ceil(seconds)} seconds`
  }

  return parts.join(', ')
}

export function parseNumericInput(value: string): number {
  const sanitized = value.replace(/[^0-9.eE+-]/g, '')
  return Number(sanitized)
}
