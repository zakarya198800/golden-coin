// Amounts are tracked in milli-GLD (1 GLD = 1000 milli-GLD)
export const RATE_PER_MINUTE_MILLI = 100
export const MIN_BALANCE_MILLI = 100
export const MAX_CALL_SECONDS = 4 * 60 * 60

// Dynamic per-country rate in milli-GLD (min 0.10 GLD = 100, else ~2x Twilio cost)
const PREFIX_RATES_MILLI: Array<[string, number]> = [
  ['+967', 700], // Yemen (~$0.35 * 2 = 0.70 GLD)
  ['+963', 450], // Syria
  ['+964', 420], // Iraq
  ['+249', 400], // Sudan
  ['+962', 360], // Jordan
  ['+961', 340], // Lebanon
  ['+970', 360], // Palestine
  ['+218', 500], // Libya
  ['+216', 900], // Tunisia
  ['+213', 950], // Algeria
  ['+212', 650], // Morocco
  ['+20', 300],  // Egypt
  ['+966', 260], // Saudi Arabia
  ['+971', 360], // UAE
  ['+965', 220], // Kuwait
  ['+974', 320], // Qatar
  ['+973', 220], // Bahrain
  ['+968', 360], // Oman
  ['+90', 320],  // Turkey
  ['+44', 100],  // UK (min 0.10 GLD)
  ['+49', 100],  // Germany (min 0.10 GLD)
  ['+33', 100],  // France (min 0.10 GLD)
  ['+91', 100],  // India (min 0.10 GLD)
  ['+1', 100],   // USA & Canada (min 0.10 GLD)
]

const DEFAULT_INTERNATIONAL_RATE_MILLI = 250

// Longest prefix first so e.g. "+1" can never shadow a longer, more specific code.
const SORTED_PREFIX_RATES = [...PREFIX_RATES_MILLI].sort((a, b) => b[0].length - a[0].length)

export function getRatePerMinuteMilli(toNumber?: string | null): number {
  if (!toNumber) return RATE_PER_MINUTE_MILLI
  const cleaned = toNumber.trim()
  const match = SORTED_PREFIX_RATES.find(([prefix]) => cleaned.startsWith(prefix))
  const rate = match
    ? match[1]
    : cleaned.startsWith('+')
      ? DEFAULT_INTERNATIONAL_RATE_MILLI
      : RATE_PER_MINUTE_MILLI
  return Math.max(rate, RATE_PER_MINUTE_MILLI)
}

export function toMilli(gld: number): number {
  return Math.round(gld * 1000)
}

export function fromMilli(milli: number): number {
  return milli / 1000
}

export function parseBalance(raw: string | null | undefined): number | null {
  if (raw == null || raw.trim() === '') return null
  const value = Number(raw)
  if (!Number.isFinite(value) || value < 0 || value > 1_000_000) return null
  return toMilli(value)
}

export function formatGld(milli: number): string {
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 3,
  }).format(fromMilli(milli))
}

export function affordableSeconds(balanceMilli: number, toNumber?: string | null): number {
  const rate = getRatePerMinuteMilli(toNumber)
  const minutes = Math.floor(balanceMilli / rate)
  return Math.min(minutes * 60, MAX_CALL_SECONDS)
}

export function formatDuration(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function sanitizeWalletId(raw: string | null | undefined): string | null {
  if (!raw) return null
  const cleaned = raw.trim().slice(0, 64)
  return /^[A-Za-z0-9_\-.]+$/.test(cleaned) ? cleaned : null
}

export const E164_PATTERN = /^\+[1-9]\d{6,14}$/
