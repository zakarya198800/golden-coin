import { Dialer } from '@/components/dialer/dialer'
import { WalletGate } from '@/components/dialer/wallet-gate'
import { parseBalance, sanitizeWalletId } from '@/lib/billing'
import type { Lang } from '@/lib/i18n'

type SearchParams = Promise<Record<string, string | string[] | undefined>>

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

async function fetchLiveBalanceMilli(walletId: string): Promise<number | null> {
  const webhookUrl = process.env.WALLET_WEBHOOK_URL
  if (!webhookUrl || !walletId) return null
  try {
    const res = await fetch(`${webhookUrl}?walletId=${encodeURIComponent(walletId)}`, {
      method: 'GET',
      redirect: 'follow',
      cache: 'no-store',
    })
    const data = await res.json()
    if (data && data.ok && typeof data.balance === 'number') {
      return Math.max(0, Math.round(data.balance * 1000))
    }
  } catch {}
  return null
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const walletId = sanitizeWalletId(first(params.walletId))
  const lang: Lang = first(params.lang) === 'ar' ? 'ar' : 'en'

  let balanceMilli = parseBalance(first(params.balance))
  if (walletId) {
    const live = await fetchLiveBalanceMilli(walletId)
    if (live !== null) balanceMilli = live
  }

  if (!walletId || balanceMilli === null) {
    return <WalletGate initialLang={lang} />
  }

  return (
    <Dialer
      key={`${walletId}-${balanceMilli}`}
      walletId={walletId}
      initialBalanceMilli={balanceMilli}
      initialLang={lang}
    />
  )
}
