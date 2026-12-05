// Amounts are tracked in milli-GLD (1 GLD = 1000) to avoid floating-point drift.
export const RATE_PER_MINUTE_MILLI = 50
export const MIN_BALANCE_MILLI = 50
export const MAX_CALL_SECONDS = 4 * 60 * 60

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

export function affordableSeconds(balanceMilli: number): number {
  const minutes = Math.floor(balanceMilli / RATE_PER_MINUTE_MILLI)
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
