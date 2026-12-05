import twilio from 'twilio'
import { affordableSeconds, getRatePerMinuteMilli, parseBalance } from '@/lib/billing'
import { getCallerId, toE164 } from '@/lib/phone'

export const dynamic = 'force-dynamic'

const VoiceResponse = twilio.twiml.VoiceResponse

function twiml(response: InstanceType<typeof VoiceResponse>) {
  return new Response(response.toString(), {
    status: 200,
    headers: { 'Content-Type': 'text/xml; charset=utf-8', 'Cache-Control': 'no-store' },
  })
}

function sayAndHangup(message: string) {
  const response = new VoiceResponse()
  response.say(message)
  response.hangup()
  return twiml(response)
}

async function readParams(request: Request): Promise<Record<string, string>> {
  const params: Record<string, string> = {}
  new URL(request.url).searchParams.forEach((value, key) => {
    params[key] = value
  })
  if (request.method !== 'POST') return params

  const contentType = request.headers.get('content-type') ?? ''
  try {
    if (contentType.includes('application/json')) {
      const body = (await request.json()) as Record<string, unknown>
      for (const [key, value] of Object.entries(body ?? {})) {
        if (value != null) params[key] = String(value)
      }
    } else {
      const raw = await request.text()
      new URLSearchParams(raw).forEach((value, key) => {
        params[key] = value
      })
    }
  } catch {
    // Unparseable body: fall back to query parameters only.
  }
  return params
}

async function handle(request: Request) {
  const params = await readParams(request)
  const callerId = getCallerId()

  if (!callerId) {
    return sayAndHangup('This service is not configured. Missing caller ID.')
  }

  const to = toE164(params.To ?? params.to)
  if (!to) {
    return sayAndHangup('The number you dialed is not valid.')
  }

  const balanceMilli = parseBalance(params.Balance ?? params.balance)
  const rateMilli = getRatePerMinuteMilli(to)
  if (balanceMilli != null && balanceMilli < rateMilli) {
    return sayAndHangup('Your Golden Coin balance is too low to place this call.')
  }
  const timeLimit = balanceMilli == null ? undefined : affordableSeconds(balanceMilli, to)
  if (timeLimit !== undefined && timeLimit < 60) {
    return sayAndHangup('Your Golden Coin balance is too low to place this call.')
  }

  const response = new VoiceResponse()
  const dial = response.dial({
    callerId,
    answerOnBridge: true,
    ...(timeLimit !== undefined ? { timeLimit } : {}),
  })
  dial.number(to)
  return twiml(response)
}

export const POST = handle
export const GET = handle
