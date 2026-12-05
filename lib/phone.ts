import { E164_PATTERN } from './billing'

export function toE164(raw: string | null | undefined): string | null {
  if (!raw) return null
  let value = raw.trim().replace(/[\s\-().]/g, '')
  if (value.startsWith('client:') || value.startsWith('sip:')) return null
  if (value.startsWith('00')) value = `+${value.slice(2)}`
  if (!value.startsWith('+')) value = `+${value}`
  value = `+${value.slice(1).replace(/\D/g, '')}`
  return E164_PATTERN.test(value) ? value : null
}

export function getCallerId(): string | null {
  return toE164(process.env.TWILIO_PHONE_NUMBER || process.env.TWILIO_CALLER_ID)
}
