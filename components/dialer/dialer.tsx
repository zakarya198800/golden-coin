'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AppShell } from './app-shell'
import { AdminDrawer } from './admin-drawer'
import { BalanceCard } from './balance-card'
import { CallControls } from './call-controls'
import { CallStatusBar } from './call-status'
import { Keypad } from './keypad'
import { NumberEntry } from './number-entry'
import { useTwilioCall } from '@/hooks/use-twilio-call'
import { E164_PATTERN, MIN_BALANCE_MILLI, fromMilli, getRatePerMinuteMilli } from '@/lib/billing'
import { COUNTRIES, type Country } from '@/lib/countries'
import { dictionaries, type Lang } from '@/lib/i18n'

type Props = {
  walletId: string
  initialBalanceMilli: number
  initialLang: Lang
}

function notifyWallet(payload: Record<string, unknown>) {
  if (typeof window !== 'undefined' && window.parent !== window) {
    window.parent.postMessage({ source: 'golden-coin-dialer', ...payload }, '*')
  }

  if (payload.type === 'call-ended' && typeof fetch !== 'undefined') {
    fetch('/api/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      body: JSON.stringify({
        walletId: payload.walletId,
        amount: payload.chargedGld,
        to: payload.to,
        duration: payload.durationSeconds,
      }),
    }).catch(() => {})
  }
}

export function Dialer({ walletId, initialBalanceMilli, initialLang }: Props) {
  const [lang, setLang] = useState<Lang>(initialLang)
  const [country, setCountry] = useState<Country>(COUNTRIES[0])
  const [number, setNumber] = useState('')
  const [balanceMilli, setBalanceMilli] = useState(initialBalanceMilli)
  const [elapsed, setElapsed] = useState(0)
  const [costMilli, setCostMilli] = useState(0)
  const [notice, setNotice] = useState<string | null>(null)
  const t = dictionaries[lang]

  const balanceRef = useRef(initialBalanceMilli)
  const minutesChargedRef = useRef(0)
  const costRef = useRef(0)
  const elapsedRef = useRef(0)
  const dialedRef = useRef('')

  const handleEnd = useCallback((answered: boolean) => {
    if (!answered) {
      balanceRef.current += costRef.current
      costRef.current = 0
      minutesChargedRef.current = 0
      setBalanceMilli(balanceRef.current)
      setCostMilli(0)
      setElapsed(0)
      return
    }
    if (costRef.current > 0) {
      notifyWallet({
        type: 'call-ended',
        walletId,
        to: dialedRef.current,
        durationSeconds: elapsedRef.current,
        chargedGld: fromMilli(costRef.current),
        balanceGld: fromMilli(balanceRef.current),
      })
    }
  }, [walletId])

  const { status, muted, error, start, hangup, toggleMute, sendDigits } = useTwilioCall({
    walletId,
    onEnd: handleEnd,
  })

  const hangupRef = useRef(hangup)
  hangupRef.current = hangup
  const depletedMessage = t.balanceDepleted

  useEffect(() => {
    if (status !== 'in-call') return
    const startedAt = Date.now()
    minutesChargedRef.current = 0
    costRef.current = 0
    const currentRateMilli = getRatePerMinuteMilli(dialedRef.current)

    const tick = () => {
      const seconds = Math.floor((Date.now() - startedAt) / 1000)
      elapsedRef.current = seconds
      setElapsed(seconds)

      const minutesStarted = Math.floor(seconds / 60) + 1
      while (minutesChargedRef.current < minutesStarted) {
        if (balanceRef.current < currentRateMilli) {
          setNotice(depletedMessage)
          hangupRef.current()
          return
        }
        balanceRef.current -= currentRateMilli
        costRef.current += currentRateMilli
        minutesChargedRef.current += 1
        notifyWallet({
          type: 'charge',
          walletId,
          amountGld: fromMilli(currentRateMilli),
          balanceGld: fromMilli(balanceRef.current),
        })
      }
      setBalanceMilli(balanceRef.current)
      setCostMilli(costRef.current)
    }

    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [status, walletId, depletedMessage])

  const active = status === 'connecting' || status === 'ringing' || status === 'in-call'
  const nationalNumber = number.replace(/[^\d]/g, '').replace(/^0+/, '')
  const e164 = `+${country.dial}${nationalNumber}`
  const requiredRateMilli = nationalNumber.length > 0 ? getRatePerMinuteMilli(e164) : MIN_BALANCE_MILLI
  const lowBalance = balanceMilli < requiredRateMilli

  function resetEndedState() {
    if (status === 'ended') {
      setElapsed(0)
      setCostMilli(0)
    }
  }

  function press(digit: string) {
    if (status === 'in-call') {
      sendDigits(digit)
      return
    }
    if (active) return
    resetEndedState()
    setNotice(null)
    setNumber((n) => (n + digit).slice(0, 15))
  }

  function call() {
    resetEndedState()
    if (!E164_PATTERN.test(e164)) {
      setNotice(t.invalidNumber)
      return
    }
    const callRateMilli = getRatePerMinuteMilli(e164)
    if (balanceRef.current < callRateMilli) {
      setNotice(t.lowBalance)
      return
    }
    setNotice(null)
    setElapsed(0)
    setCostMilli(0)
    costRef.current = 0
    dialedRef.current = e164
    start(e164, fromMilli(balanceRef.current))
  }

  const errorText = error
    ? error.kind === 'mic'
      ? t.micDenied
      : error.message
    : null

  return (
    <AppShell
      lang={lang}
      t={t}
      onToggleLang={() => setLang(lang === 'ar' ? 'en' : 'ar')}
      actions={<AdminDrawer t={t} walletId={walletId} />}
    >
      <BalanceCard t={t} walletId={walletId} balanceMilli={balanceMilli} costMilli={costMilli} />

      {lowBalance && !active && (
        <p role="alert" className="rounded-2xl border border-amber-400/30 bg-amber-500/10 px-4 py-3 text-center text-sm text-amber-200">
          {t.lowBalance}
        </p>
      )}

      <NumberEntry
        t={t}
        lang={lang}
        country={country}
        number={number}
        disabled={active}
        onCountryChange={setCountry}
        onNumberChange={(value) => {
          resetEndedState()
          setNotice(null)
          setNumber(value)
        }}
      />

      <CallStatusBar t={t} status={status} elapsed={elapsed} error={errorText} notice={notice} />

      <div className="mt-auto flex flex-col gap-4">
        <Keypad onPress={press} />
        <CallControls
          t={t}
          active={active}
          muted={muted}
          canCall={!lowBalance && nationalNumber.length > 0}
          canDelete={!active && number.length > 0}
          onCall={call}
          onHangup={hangup}
          onToggleMute={toggleMute}
          onDelete={() => {
            resetEndedState()
            setNumber((n) => n.slice(0, -1))
          }}
        />
      </div>
    </AppShell>
  )
}
