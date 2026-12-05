import twilio from 'twilio'
import { sanitizeWalletId } from '@/lib/billing'

export const dynamic = 'force-dynamic'

const TOKEN_TTL_SECONDS = 3600

export async function POST(request: Request) {
  const { TWILIO_ACCOUNT_SID, TWILIO_API_KEY, TWILIO_API_SECRET, TWILIO_TWIML_APP_SID } =
    process.env

  if (!TWILIO_ACCOUNT_SID || !TWILIO_API_KEY || !TWILIO_API_SECRET || !TWILIO_TWIML_APP_SID) {
    return Response.json(
      { error: 'Twilio is not configured. Set the TWILIO_* environment variables.' },
      { status: 500 },
    )
  }

  const body = (await request.json().catch(() => ({}))) as { walletId?: string }
  const walletId = sanitizeWalletId(body.walletId)
  if (!walletId) {
    return Response.json({ error: 'A valid walletId is required.' }, { status: 400 })
  }

  const { AccessToken } = twilio.jwt
  const token = new AccessToken(TWILIO_ACCOUNT_SID, TWILIO_API_KEY, TWILIO_API_SECRET, {
    identity: `gld_${walletId}`,
    ttl: TOKEN_TTL_SECONDS,
  })
  token.addGrant(
    new AccessToken.VoiceGrant({
      outgoingApplicationSid: TWILIO_TWIML_APP_SID,
      incomingAllow: false,
    }),
  )

  return Response.json(
    { token: token.toJwt(), identity: `gld_${walletId}`, ttl: TOKEN_TTL_SECONDS },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
