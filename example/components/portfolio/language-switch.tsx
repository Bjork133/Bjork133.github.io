import { cn } from '@/lib/utils'
import { LOCALES, type Locale } from './data'

export function LanguageSwitch({
  locale,
  label,
  onChange,
}: {
  locale: Locale
  label: string
  onChange: (locale: Locale) => void
}) {
  return (
    <div role="group" aria-label={label} className="flex items-center rounded-sm border border-border p-0.5">
      {LOCALES.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-pressed={locale === code}
          onClick={() => onChange(code)}
          className={cn(
            'rounded-xs px-2 py-0.5 text-xs uppercase transition-colors focus-visible:outline-2 focus-visible:outline-primary',
            locale === code ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {code}
        </button>
      ))}
    </div>
  )
}
