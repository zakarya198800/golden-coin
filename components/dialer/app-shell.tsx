import { Coins, Languages } from 'lucide-react'
import type { Dict, Lang } from '@/lib/i18n'

type Props = {
  lang: Lang
  t: Dict
  onToggleLang: () => void
  actions?: React.ReactNode
  children: React.ReactNode
}

export function AppShell({ lang, t, onToggleLang, actions, children }: Props) {
  return (
    <div
      dir={lang === 'ar' ? 'rtl' : 'ltr'}
      lang={lang}
      className="min-h-dvh bg-[radial-gradient(ellipse_at_top,oklch(0.3_0.06_85/0.35),transparent_60%)]"
    >
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-gold-soft to-gold text-primary-foreground shadow-[0_0_24px_-4px_var(--gold)]">
              <Coins className="size-5" aria-hidden="true" />
            </span>
            <div className="leading-tight">
              <h1 className="gold-text text-lg font-bold">{t.brand}</h1>
              <p className="text-xs text-muted-foreground">{t.brandAlt}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleLang}
              className="flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-xs font-medium text-gold-soft transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <Languages className="size-4" aria-hidden="true" />
              {t.language}
            </button>
            {actions}
          </div>
        </header>
        {children}
      </main>
    </div>
  )
}
