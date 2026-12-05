import { Delete, Mic, MicOff, Phone, PhoneOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Dict } from '@/lib/i18n'

type Props = {
  t: Dict
  active: boolean
  muted: boolean
  canCall: boolean
  canDelete: boolean
  onCall: () => void
  onHangup: () => void
  onToggleMute: () => void
  onDelete: () => void
}

const sideButton =
  'flex size-14 flex-col items-center justify-center gap-0.5 rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30'

export function CallControls({
  t,
  active,
  muted,
  canCall,
  canDelete,
  onCall,
  onHangup,
  onToggleMute,
  onDelete,
}: Props) {
  return (
    <div dir="ltr" className="grid grid-cols-3 items-center justify-items-center">
      <button
        type="button"
        onClick={onToggleMute}
        disabled={!active}
        aria-pressed={muted}
        aria-label={muted ? t.unmute : t.mute}
        className={cn(sideButton, muted && 'bg-gold/20 text-gold-soft')}
      >
        {muted ? <MicOff className="size-6" aria-hidden="true" /> : <Mic className="size-6" aria-hidden="true" />}
        <span className="text-[10px] font-medium">{muted ? t.unmute : t.mute}</span>
      </button>

      {active ? (
        <button
          type="button"
          onClick={onHangup}
          aria-label={t.hangup}
          className="flex size-20 items-center justify-center rounded-full bg-hangup text-white shadow-[0_8px_32px_-6px_var(--hangup)] transition-transform active:scale-95 focus-visible:ring-4 focus-visible:ring-hangup/40 focus-visible:outline-none"
        >
          <PhoneOff className="size-8" aria-hidden="true" />
        </button>
      ) : (
        <button
          type="button"
          onClick={onCall}
          disabled={!canCall}
          aria-label={t.call}
          className="flex size-20 items-center justify-center rounded-full bg-call text-white shadow-[0_8px_32px_-6px_var(--call)] transition-transform active:scale-95 focus-visible:ring-4 focus-visible:ring-call/40 focus-visible:outline-none disabled:opacity-40 disabled:shadow-none"
        >
          <Phone className="size-8" aria-hidden="true" />
        </button>
      )}

      <button
        type="button"
        onClick={onDelete}
        disabled={!canDelete}
        aria-label={t.backspace}
        className={sideButton}
      >
        <Delete className="size-6" aria-hidden="true" />
      </button>
    </div>
  )
}
