'use client'

import { useState } from 'react'
import { CheckCircle2, Copy, Loader2, Settings, XCircle } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { RATE_PER_MINUTE_MILLI, MIN_BALANCE_MILLI, formatGld } from '@/lib/billing'
import type { Dict } from '@/lib/i18n'

type StatusResult = {
  env: Record<string, boolean>
  account: { ok: boolean; detail: string }
  twimlApp: { ok: boolean; detail: string; voiceUrl?: string | null }
  checkedAt: string
}

type TokenResult = { ok: boolean; detail: string }

function StatusIcon({ ok }: { ok: boolean }) {
  return ok ? (
    <CheckCircle2 className="size-4 shrink-0 text-call" aria-label="OK" />
  ) : (
    <XCircle className="size-4 shrink-0 text-hangup" aria-label="Failed" />
  )
}

export function AdminDrawer({ t, walletId }: { t: Dict; walletId: string }) {
  const [origin, setOrigin] = useState('')
  const [status, setStatus] = useState<StatusResult | null>(null)
  const [tokenResult, setTokenResult] = useState<TokenResult | null>(null)
  const [loading, setLoading] = useState<'status' | 'token' | null>(null)
  const [copied, setCopied] = useState(false)

  const voiceUrl = origin ? `${origin}/api/voice` : '/api/voice'
  const voiceUrlMatches =
    status?.twimlApp.voiceUrl != null && origin !== '' && status.twimlApp.voiceUrl === voiceUrl

  async function testConnection() {
    setLoading('status')
    try {
      const res = await fetch('/api/status', { cache: 'no-store' })
      setStatus((await res.json()) as StatusResult)
    } catch {
      setStatus(null)
    } finally {
      setLoading(null)
    }
  }

  async function testToken() {
    setLoading('token')
    try {
      const res = await fetch('/api/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletId }),
      })
      const data = (await res.json()) as { token?: string; identity?: string; error?: string }
      setTokenResult(
        res.ok && data.token
          ? { ok: true, detail: `Token issued for ${data.identity}` }
          : { ok: false, detail: data.error ?? `HTTP ${res.status}` },
      )
    } catch (e) {
      setTokenResult({ ok: false, detail: e instanceof Error ? e.message : 'Request failed' })
    } finally {
      setLoading(null)
    }
  }

  async function copyVoiceUrl() {
    await navigator.clipboard.writeText(voiceUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const actionButton =
    'flex h-11 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50'

  return (
    <Sheet onOpenChange={(open) => open && setOrigin(window.location.origin)}>
      <SheetTrigger
        aria-label={t.admin}
        className="flex size-9 items-center justify-center rounded-full border border-border text-gold-soft transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        <Settings className="size-4" aria-hidden="true" />
      </SheetTrigger>
      <SheetContent side="right" dir="ltr" className="w-full overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="gold-text text-lg">Admin settings</SheetTitle>
          <SheetDescription>Verify your Twilio Voice configuration and billing rules.</SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-5 px-4 pb-6">
          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              TwiML App Voice URL
            </h3>
            <p className="text-xs text-muted-foreground">
              Set this as the Voice Request URL (HTTP POST) on your TwiML App in the Twilio Console.
            </p>
            <div className="flex items-center gap-2 rounded-xl border border-border bg-background/60 p-2">
              <code className="min-w-0 flex-1 truncate px-1 font-mono text-xs text-foreground">{voiceUrl}</code>
              <button
                type="button"
                onClick={copyVoiceUrl}
                className="flex h-8 items-center gap-1 rounded-lg px-2 text-xs text-gold-soft hover:bg-accent"
              >
                <Copy className="size-3.5" aria-hidden="true" />
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </section>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={testConnection}
              disabled={loading !== null}
              className={`${actionButton} bg-gradient-to-r from-gold-soft to-gold text-primary-foreground`}
            >
              {loading === 'status' && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              Test connection
            </button>
            <button
              type="button"
              onClick={testToken}
              disabled={loading !== null}
              className={`${actionButton} border border-border text-gold-soft`}
            >
              {loading === 'token' && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
              Test token
            </button>
          </div>

          {tokenResult && (
            <div className="flex items-start gap-2 rounded-xl border border-border bg-card p-3 text-sm">
              <StatusIcon ok={tokenResult.ok} />
              <span className="break-all text-muted-foreground">{tokenResult.detail}</span>
            </div>
          )}

          {status && (
            <>
              <section className="flex flex-col gap-2">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Environment variables
                </h3>
                <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card">
                  {Object.entries(status.env).map(([name, present]) => (
                    <li key={name} className="flex items-center justify-between gap-2 px-3 py-2">
                      <code className="font-mono text-xs">{name}</code>
                      <StatusIcon ok={present} />
                    </li>
                  ))}
                </ul>
              </section>

              <section className="flex flex-col gap-2">
                <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Twilio API
                </h3>
                <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-card text-sm">
                  <li className="flex items-start gap-2 px-3 py-2">
                    <StatusIcon ok={status.account.ok} />
                    <div>
                      <p className="font-medium">Account</p>
                      <p className="break-all text-xs text-muted-foreground">{status.account.detail}</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-2 px-3 py-2">
                    <StatusIcon ok={status.twimlApp.ok} />
                    <div className="min-w-0">
                      <p className="font-medium">TwiML App</p>
                      <p className="break-all text-xs text-muted-foreground">{status.twimlApp.detail}</p>
                      {status.twimlApp.voiceUrl && (
                        <p className="mt-1 break-all font-mono text-xs text-muted-foreground">
                          {status.twimlApp.voiceUrl}
                          {!voiceUrlMatches && (
                            <span className="block font-sans text-gold-soft">
                              Differs from this deployment&apos;s Voice URL.
                            </span>
                          )}
                        </p>
                      )}
                    </div>
                  </li>
                </ul>
                <p className="text-xs text-muted-foreground">
                  Last checked {new Date(status.checkedAt).toLocaleTimeString()}
                </p>
              </section>
            </>
          )}

          <section className="flex flex-col gap-2">
            <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">Billing</h3>
            <dl className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl border border-border bg-card px-3 py-2">
                <dt className="text-xs text-muted-foreground">Rate</dt>
                <dd className="font-mono font-semibold">{formatGld(RATE_PER_MINUTE_MILLI)} GLD/min</dd>
              </div>
              <div className="rounded-xl border border-border bg-card px-3 py-2">
                <dt className="text-xs text-muted-foreground">Minimum balance</dt>
                <dd className="font-mono font-semibold">{formatGld(MIN_BALANCE_MILLI)} GLD</dd>
              </div>
            </dl>
            <p className="text-xs text-muted-foreground">
              Billed per started minute. The server caps each call&apos;s duration to the balance sent with it.
            </p>
          </section>
        </div>
      </SheetContent>
    </Sheet>
  )
}
