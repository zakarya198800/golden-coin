'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Wallet } from 'lucide-react'
import { AppShell } from './app-shell'
import { dictionaries, type Lang } from '@/lib/i18n'
import { parseBalance, sanitizeWalletId } from '@/lib/billing'

export function WalletGate({ initialLang }: { initialLang: Lang }) {
  const router = useRouter()
  const [lang, setLang] = useState<Lang>(initialLang)
  const [walletId, setWalletId] = useState('')
  const [balance, setBalance] = useState('')
  const [error, setError] = useState<string | null>(null)
  const t = dictionaries[lang]

  function go(id: string, amount: string) {
    const cleanId = sanitizeWalletId(id)
    const parsed = parseBalance(amount)
    if (!cleanId || parsed === null) {
      setError(lang === 'ar' ? 'أدخل معرّف محفظة ورصيدًا صحيحين.' : 'Enter a valid wallet ID and balance.')
      return
    }
    const qs = new URLSearchParams({ walletId: cleanId, balance: amount, lang })
    router.replace(`/?${qs.toString()}`)
  }

  const inputClass =
    'h-12 w-full rounded-xl border border-input bg-background/60 px-4 text-base text-foreground placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none'

  return (
    <AppShell lang={lang} t={t} onToggleLang={() => setLang(lang === 'ar' ? 'en' : 'ar')}>
      <section className="mt-6 flex flex-col gap-6 rounded-3xl border border-border bg-card/80 p-6 shadow-2xl backdrop-blur">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl border border-border bg-accent text-gold">
            <Wallet className="size-7" aria-hidden="true" />
          </span>
          <h2 className="text-xl font-bold text-foreground">{t.demoTitle}</h2>
          <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{t.demoDesc}</p>
        </div>

        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault()
            go(walletId, balance)
          }}
        >
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t.walletId}
            <input
              className={inputClass}
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
              placeholder="GLD-123456"
              autoComplete="off"
              dir="ltr"
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {t.startBalance}
            <input
              className={inputClass}
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              placeholder="10.00"
              inputMode="decimal"
              dir="ltr"
            />
          </label>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="h-12 rounded-xl bg-gradient-to-r from-gold-soft to-gold font-bold text-primary-foreground transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
          >
            {t.continue}
          </button>
          <button
            type="button"
            onClick={() => go('DEMO-0001', '5.00')}
            className="h-12 rounded-xl border border-border font-medium text-gold-soft transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            {t.useDemo}
          </button>
        </form>
      </section>
    </AppShell>
  )
}
