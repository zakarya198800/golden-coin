'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { Call, Device } from '@twilio/voice-sdk'

export type CallStatus = 'idle' | 'connecting' | 'ringing' | 'in-call' | 'ended'
export type CallErrorKind = 'mic' | 'config' | 'generic'

type Options = {
  walletId: string
  onAccept?: () => void
  onEnd?: (answered: boolean) => void
}

async function fetchToken(walletId: string): Promise<string> {
  const res = await fetch('/api/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ walletId }),
  })
  const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string }
  if (!res.ok || !data.token) throw new Error(data.error ?? 'Unable to get a voice token')
  return data.token
}

function classifyError(error: unknown): { kind: CallErrorKind; message: string } {
  const err = error as { code?: number; name?: string; message?: string }
  const message = err?.message ?? 'Unknown error'
  if (err?.name === 'NotAllowedError' || err?.code === 31401 || err?.code === 31208) {
    return { kind: 'mic', message }
  }
  if (/not configured|token/i.test(message)) return { kind: 'config', message }
  return { kind: 'generic', message }
}

export function useTwilioCall({ walletId, onAccept, onEnd }: Options) {
  const deviceRef = useRef<Device | null>(null)
  const callRef = useRef<Call | null>(null)
  const callbacksRef = useRef({ onAccept, onEnd })
  callbacksRef.current = { onAccept, onEnd }

  const [status, setStatus] = useState<CallStatus>('idle')
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState<{ kind: CallErrorKind; message: string } | null>(null)

  useEffect(() => {
    return () => {
      callRef.current?.disconnect()
      deviceRef.current?.destroy()
      deviceRef.current = null
    }
  }, [])

  const ensureDevice = useCallback(async () => {
    if (deviceRef.current) return deviceRef.current
    const [{ Device: TwilioDevice, Call: TwilioCall }, token] = await Promise.all([
      import('@twilio/voice-sdk'),
      fetchToken(walletId),
    ])
    const device = new TwilioDevice(token, {
      codecPreferences: [TwilioCall.Codec.Opus, TwilioCall.Codec.PCMU],
      closeProtection: true,
    })
    device.on('tokenWillExpire', async () => {
      try {
        device.updateToken(await fetchToken(walletId))
      } catch (e) {
        setError(classifyError(e))
      }
    })
    device.on('error', (e) => setError(classifyError(e)))
    deviceRef.current = device
    return device
  }, [walletId])

  const start = useCallback(
    async (to: string, balanceGld: number) => {
      if (callRef.current) return
      setError(null)
      setMuted(false)
      setStatus('connecting')
      try {
        const device = await ensureDevice()
        const call = await device.connect({ params: { To: to, Balance: String(balanceGld) } })
        callRef.current = call

        let accepted = false
        const finish = () => {
          if (callRef.current !== call) return
          callRef.current = null
          setMuted(false)
          setStatus(accepted ? 'ended' : 'idle')
          callbacksRef.current.onEnd?.(accepted)
        }

        call.on('ringing', () => setStatus('ringing'))
        call.on('accept', () => {
          accepted = true
          setStatus('in-call')
          callbacksRef.current.onAccept?.()
        })
        call.on('mute', (isMuted: boolean) => setMuted(isMuted))
        call.on('disconnect', finish)
        call.on('cancel', finish)
        call.on('reject', finish)
        call.on('error', (e) => {
          setError(classifyError(e))
          if (!accepted) finish()
        })
      } catch (e) {
        callRef.current = null
        setError(classifyError(e))
        setStatus('idle')
      }
    },
    [ensureDevice],
  )

  const hangup = useCallback(() => {
    if (callRef.current) callRef.current.disconnect()
    else setStatus('idle')
  }, [])

  const toggleMute = useCallback(() => {
    const call = callRef.current
    if (!call) return
    call.mute(!call.isMuted())
  }, [])

  const sendDigits = useCallback((digits: string) => {
    callRef.current?.sendDigits(digits)
  }, [])

  return { status, muted, error, start, hangup, toggleMute, sendDigits, clearError: () => setError(null) }
}
