import { formatDuration, formatGld } from '@/lib/billing'
import type { CallStatus } from '@/hooks/use-twilio-call'
import type { Dict } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type Props = {
  t: Dict
  status: CallStatus
  elapsed: number
  costMilli: number
  notice: string | null
  error?: string | null
}

export function CallStatusBar({ t, status, elapsed, costMilli, notice, error }: Props) {
  const message = error ?? notice
  const label = {
    idle: t.idle,
    connecting: t.connecting,
    ringing: t.ringing,
    'in-call': t.inCall,
    ended: t.ended,
  }[status]

  const showTimer = status === 'in-call' || status === 'ended'

  return (
    <div className="flex min-h-12 flex-col items-center justify-center gap-1 text-center" aria-live="polite">
      <div className="flex items-center gap-2 text-sm">
        <span
          aria-hidden="true"
          className={cn(
            'size-2 rounded-full',
            status === 'in-call' && 'animate-pulse bg-call',
            (status === 'connecting' || status === 'ringing') && 'animate-pulse bg-gold',
            status === 'idle' && 'bg-muted-foreground/50',
            status === 'ended' && 'bg-hangup',
          )}
        />
        <span className="text-muted-foreground">{label}</span>
        {showTimer && (
          <span className="font-mono text-lg font-semibold tabular-nums text-foreground" dir="ltr">
            {formatDuration(elapsed)}
          </span>
        )}
      </div>
      {showTimer && costMilli > 0 && (
        <p className="text-xs text-gold-soft">
          {t.charged}:{' '}
          <span className="font-mono" dir="ltr">
            −{formatGld(costMilli)} GLD
          </span>
        </p>
      )}
      {message && (
        <p role="alert" className="text-pretty text-xs text-destructive">
          {message}
        </p>
      )}
    </div>
  )
}
