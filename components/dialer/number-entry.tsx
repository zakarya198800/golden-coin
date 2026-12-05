import { ChevronDown } from 'lucide-react'
import { COUNTRIES, flagEmoji, type Country } from '@/lib/countries'
import type { Dict, Lang } from '@/lib/i18n'

type Props = {
  t: Dict
  lang: Lang
  country: Country
  number: string
  disabled: boolean
  onCountryChange: (country: Country) => void
  onNumberChange: (value: string) => void
}

export function NumberEntry({
  t,
  lang,
  country,
  number,
  disabled,
  onCountryChange,
  onNumberChange,
}: Props) {
  return (
    <div className="flex items-stretch gap-2" dir="ltr">
      <div className="relative">
        <label htmlFor="country" className="sr-only">
          {t.country}
        </label>
        <div
          aria-hidden="true"
          className="flex h-14 items-center gap-1.5 rounded-2xl border border-border bg-card px-3 text-base"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`https://flagcdn.com/w40/${country.iso.toLowerCase()}.png`}
            alt=""
            width={24}
            height={18}
            className="h-[18px] w-6 rounded-sm object-cover"
          />
          <span className="font-mono font-semibold text-gold-soft">+{country.dial}</span>
          <ChevronDown className="size-4 text-muted-foreground" />
        </div>
        <select
          id="country"
          value={country.iso}
          disabled={disabled}
          onChange={(e) => {
            const next = COUNTRIES.find((c) => c.iso === e.target.value)
            if (next) onCountryChange(next)
          }}
          className="absolute inset-0 cursor-pointer appearance-none rounded-2xl opacity-0 focus-visible:opacity-0 disabled:cursor-not-allowed"
        >
          {COUNTRIES.map((c) => (
            <option key={c.iso} value={c.iso}>
              {`${flagEmoji(c.iso)}  ${lang === 'ar' ? c.ar : c.en} (+${c.dial})`}
            </option>
          ))}
        </select>
      </div>

      <label htmlFor="phone" className="sr-only">
        {t.phoneNumber}
      </label>
      <input
        id="phone"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        value={number}
        disabled={disabled}
        placeholder={t.enterNumber}
        onChange={(e) => onNumberChange(e.target.value.replace(/[^\d*#]/g, '').slice(0, 15))}
        className="h-14 min-w-0 flex-1 rounded-2xl border border-border bg-card px-4 text-center font-mono text-2xl tracking-wider text-foreground placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none disabled:opacity-80"
      />
    </div>
  )
}
