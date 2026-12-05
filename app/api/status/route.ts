import twilio from 'twilio'
export async function POST(req: Request) {
  try {
    const webhookUrl = process.env.WALLET_WEBHOOK_URL;
    if (!webhookUrl) {
      return Response.json({ ok: false, error: 'WALLET_WEBHOOK_URL not set' }, { status: 500 });
    }
    const body = await req.json();
    if (body.action === 'getBalance' && body.walletId) {
      const res = await fetch(`${webhookUrl}?walletId=${encodeURIComponent(body.walletId)}`, {
        method: 'GET',
        redirect: 'follow',
        cache: 'no-store',
      });
      return Response.json(await res.json());
    }
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      redirect: 'follow',
    });
    return Response.json(await res.json());
  } catch (err) {
    return Response.json({ ok: false, error: err instanceof Error ? err.message : 'Failed' }, { status: 500 });
  }
}

import { getCallerId } from '@/lib/phone'

export const dynamic = 'force-dynamic'

const REQUIRED_VARS = [
  'TWILIO_ACCOUNT_SID',
  'TWILIO_AUTH_TOKEN',
  'TWILIO_API_KEY',
  'TWILIO_API_SECRET',
  'TWILIO_TWIML_APP_SID',
] as const

type Check = { ok: boolean; detail: string }

export async function GET() {
  const env: Record<string, boolean> = Object.fromEntries(
    REQUIRED_VARS.map((name) => [name, Boolean(process.env[name])]),
  )
  env['TWILIO_PHONE_NUMBER / TWILIO_CALLER_ID'] = Boolean(getCallerId())
  const { TWILIO_ACCOUNT_SID, TWILIO_API_KEY, TWILIO_API_SECRET, TWILIO_TWIML_APP_SID } =
    process.env

  let account: Check = { ok: false, detail: 'Missing account SID or API key credentials' }
  let twimlApp: Check & { voiceUrl?: string | null } = {
    ok: false,
    detail: 'Missing TwiML App SID',
  }

  if (TWILIO_ACCOUNT_SID && TWILIO_API_KEY && TWILIO_API_SECRET) {
    const client = twilio(TWILIO_API_KEY, TWILIO_API_SECRET, { accountSid: TWILIO_ACCOUNT_SID })
    try {
      const acct = await client.api.v2010.accounts(TWILIO_ACCOUNT_SID).fetch()
      account = { ok: acct.status === 'active', detail: `${acct.friendlyName} (${acct.status})` }
    } catch (error) {
      account = { ok: false, detail: error instanceof Error ? error.message : 'Request failed' }
    }

    if (TWILIO_TWIML_APP_SID) {
      try {
        const app = await client.applications(TWILIO_TWIML_APP_SID).fetch()
        twimlApp = {
          ok: Boolean(app.voiceUrl),
          detail: app.voiceUrl ? app.friendlyName : 'TwiML App has no Voice URL configured',
          voiceUrl: app.voiceUrl,
        }
      } catch (error) {
        twimlApp = { ok: false, detail: error instanceof Error ? error.message : 'Request failed' }
      }
    }
    
  }

  return Response.json(
    { env, account, twimlApp, checkedAt: new Date().toISOString() },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}
