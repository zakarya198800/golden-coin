import { RATE_PER_MINUTE_MILLI, formatGld } from '@/lib/billing'
import type { Dict } from '@/lib/i18n'

type Props = {
  t: Dict
  walletId: string
  balanceMilli: number
  rateMilli?: number
}

export function BalanceCard({ t, walletId, balanceMilli, rateMilli = RATE_PER_MINUTE_MILLI }: Props) {
  const talkMinutes = Math.floor(balanceMilli / rateMilli)

  return (
    <section
      aria-label={t.balance}
      className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-card via-card to-accent p-5 shadow-xl"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -end-16 size-40 rounded-full bg-gold/20 blur-3xl"
      />
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <p className="text-xs font-medium tracking-wide text-muted-foreground">{t.balance}</p>
          <p className="flex items-baseline gap-2" dir="ltr">
            <span className="gold-text font-mono text-4xl font-bold tabular-nums" aria-live="polite">
              {formatGld(balanceMilli)}
            </span>
            <span className="text-sm font-semibold text-gold">GLD</span>
          </p>
          <p className="text-xs text-muted-foreground" dir="ltr">
            ≈ ${formatGld(balanceMilli)} USD
          </p>
        </div>
        <div className="rounded-full border border-border bg-background/50 px-3 py-1 text-xs text-muted-foreground">
          {t.wallet}:{' '}
          <span className="font-mono text-foreground" dir="ltr">
            {walletId}
          </span>
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
        <div className="rounded-2xl bg-background/50 px-3 py-2">
          <dt className="text-xs text-muted-foreground">{t.rate}</dt>
          <dd className="font-semibold text-gold-soft">
            <span dir="ltr" className="font-mono">
              {formatGld(rateMilli)}
            </span>{' '}
            {t.perMin}
          </dd>
        </div>
        <div className="rounded-2xl bg-background/50 px-3 py-2">
          <dt className="text-xs text-muted-foreground">{t.talkTime}</dt>
          <dd className="font-semibold text-gold-soft">
            <span className="font-mono">{talkMinutes.toLocaleString('en-US')}</span> {t.minutes}
          </dd>
        </div>
      </dl>
    </section>
  )
}
