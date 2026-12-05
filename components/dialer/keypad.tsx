const KEYS: { digit: string; letters: string }[] = [
  { digit: '1', letters: '' },
  { digit: '2', letters: 'ABC' },
  { digit: '3', letters: 'DEF' },
  { digit: '4', letters: 'GHI' },
  { digit: '5', letters: 'JKL' },
  { digit: '6', letters: 'MNO' },
  { digit: '7', letters: 'PQRS' },
  { digit: '8', letters: 'TUV' },
  { digit: '9', letters: 'WXYZ' },
  { digit: '*', letters: '' },
  { digit: '0', letters: '+' },
  { digit: '#', letters: '' },
]

export function Keypad({ onPress }: { onPress: (digit: string) => void }) {
  return (
    <div dir="ltr" className="grid grid-cols-3 gap-x-3 gap-y-2.5" role="group" aria-label="Keypad">
      {KEYS.map(({ digit, letters }) => (
        <button
          key={digit}
          type="button"
          onClick={() => onPress(digit)}
          className="mx-auto flex aspect-square w-full max-w-[4.25rem] flex-col items-center justify-center rounded-full border border-border bg-card/80 text-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.05)] transition-all hover:border-gold/50 hover:bg-accent active:scale-95 active:bg-gold/20 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <span className="font-mono text-2xl font-medium leading-none">{digit}</span>
          <span className="mt-1 h-3 text-[10px] font-semibold tracking-[0.2em] text-gold/80">
            {letters}
          </span>
        </button>
      ))}
    </div>
  )
}
