'use client'

import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react'
import { cn } from '@/lib/utils'
import { AsciiOrb } from './ascii-orb'
import { CAPTIONS, DICTIONARY, PROJECT_IDS, type Locale, type OrbMode } from './data'
import { LanguageSwitch } from './language-switch'
import { IntroPanel, ProjectPanel } from './panels'

const SECTIONS: OrbMode[] = ['intro', ...PROJECT_IDS]
const LOCALE_KEY = 'bjork133-locale'
const STEP_LOCK_MS = 850
const WHEEL_THRESHOLD = 40
const SWIPE_THRESHOLD = 50

const NEXT_KEYS = new Set(['ArrowDown', 'PageDown', ' '])
const PREV_KEYS = new Set(['ArrowUp', 'PageUp'])

function canScrollInside(el: HTMLElement | null, direction: 1 | -1) {
  if (!el || el.scrollHeight <= el.clientHeight + 1) return false
  return direction > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0
}

function readLocale(): Locale | null {
  try {
    const saved = window.localStorage.getItem(LOCALE_KEY)
    return saved === 'ru' || saved === 'en' ? saved : null
  } catch {
    return null
  }
}

function saveLocale(locale: Locale) {
  try {
    window.localStorage.setItem(LOCALE_KEY, locale)
  } catch {
    /* private mode: the choice just does not persist */
  }
}

export function Portfolio() {
  const [index, setIndex] = useState(0)
  const [locale, setLocale] = useState<Locale>('ru')
  const panelRefs = useRef<(HTMLDivElement | null)[]>([])
  const lockedUntil = useRef(0)
  const wheelAccum = useRef(0)
  const touchStartY = useRef<number | null>(null)
  const t = DICTIONARY[locale]
  const active = SECTIONS[index]

  const goTo = useCallback((next: number) => {
    const clamped = Math.max(0, Math.min(SECTIONS.length - 1, next))
    setIndex(clamped)
    window.history.replaceState(null, '', `#${SECTIONS[clamped]}`)
  }, [])

  const jumpTo = useCallback(
    (next: number) => {
      lockedUntil.current = Date.now() + STEP_LOCK_MS
      goTo(next)
    },
    [goTo],
  )

  const step = useCallback(
    (direction: 1 | -1) => {
      const now = Date.now()
      if (now < lockedUntil.current) return
      if (canScrollInside(panelRefs.current[index], direction)) return
      const next = index + direction
      if (next < 0 || next >= SECTIONS.length) return
      lockedUntil.current = now + STEP_LOCK_MS
      goTo(next)
    },
    [index, goTo],
  )

  useEffect(() => {
    const saved = readLocale()
    if (saved) setLocale(saved)
    const fromHash = SECTIONS.indexOf(window.location.hash.slice(1) as OrbMode)
    if (fromHash > 0) setIndex(fromHash)

    // the "projects" link inside the intro panel is a plain #anchor
    const onHash = () => {
      const i = SECTIONS.indexOf(window.location.hash.slice(1) as OrbMode)
      if (i >= 0) setIndex(i)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return
      const direction = e.deltaY > 0 ? 1 : -1
      if (canScrollInside(panelRefs.current[index], direction)) return
      e.preventDefault()
      if (Date.now() < lockedUntil.current) {
        wheelAccum.current = 0
        return
      }
      wheelAccum.current += e.deltaY
      if (Math.abs(wheelAccum.current) >= WHEEL_THRESHOLD) {
        wheelAccum.current = 0
        step(direction)
      }
    }
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return
      if (NEXT_KEYS.has(e.key)) {
        e.preventDefault()
        step(1)
      } else if (PREV_KEYS.has(e.key)) {
        e.preventDefault()
        step(-1)
      } else if (e.key === 'Home') {
        e.preventDefault()
        jumpTo(0)
      } else if (e.key === 'End') {
        e.preventDefault()
        jumpTo(SECTIONS.length - 1)
      }
    }
    const onTouchStart = (e: TouchEvent) => {
      touchStartY.current = e.touches[0]?.clientY ?? null
    }
    const onTouchEnd = (e: TouchEvent) => {
      const start = touchStartY.current
      touchStartY.current = null
      const end = e.changedTouches[0]?.clientY
      if (start === null || end === undefined) return
      const delta = start - end
      if (Math.abs(delta) >= SWIPE_THRESHOLD) step(delta > 0 ? 1 : -1)
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('keydown', onKey)
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
    }
  }, [index, step, jumpTo])

  const changeLocale = (next: Locale) => {
    setLocale(next)
    saveLocale(next)
  }

  const onNavClick = (e: MouseEvent<HTMLAnchorElement>, i: number) => {
    e.preventDefault()
    jumpTo(i)
  }

  const labelFor = (id: OrbMode) => (id === 'intro' ? t.nav.intro : id)

  return (
    <div className="fixed inset-0 overflow-hidden overscroll-none">
      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-4 bg-background/80 px-6 py-4 font-mono text-sm backdrop-blur-sm md:px-10">
        <a href="#intro" onClick={(e) => onNavClick(e, 0)} className="text-foreground hover:text-primary">
          <span className="text-primary">{'>'}</span> bjork133
        </a>
        <div className="flex items-center gap-4 md:gap-6">
          <nav aria-label={t.nav.label} className="hidden sm:block">
            <ul className="flex items-center gap-4 md:gap-6">
              {SECTIONS.map((id, i) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={(e) => onNavClick(e, i)}
                    aria-current={active === id ? 'true' : undefined}
                    className={cn(
                      'transition-colors hover:text-primary',
                      active === id ? 'text-primary' : 'text-muted-foreground',
                    )}
                  >
                    {labelFor(id)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <span className="tabular-nums text-muted-foreground sm:hidden" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}/{String(SECTIONS.length).padStart(2, '0')}
          </span>
          <LanguageSwitch locale={locale} label={t.nav.switchLanguage} onChange={changeLocale} />
        </div>
      </header>

      <main className="relative h-full md:grid md:grid-cols-2">
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 opacity-20 md:relative md:p-10 md:opacity-100">
          <div className="aspect-square w-full max-w-[min(100%,80svh)]">
            <AsciiOrb mode={active} />
          </div>
          <p className="hidden font-mono text-xs text-muted-foreground md:block" aria-live="polite">
            {CAPTIONS[active]}
            <span className="ml-1 inline-block animate-pulse text-primary">_</span>
          </p>
        </div>

        <div className="relative h-full">
          {SECTIONS.map((id, i) => {
            const isActive = i === index
            const project = i > 0 ? t.projects[i - 1] : null
            return (
              <section
                key={id}
                id={id}
                aria-label={project ? undefined : t.intro.ariaLabel}
                aria-hidden={!isActive}
                inert={!isActive}
                className={cn(
                  'absolute inset-0 transition-opacity duration-500',
                  isActive ? 'opacity-100' : 'pointer-events-none opacity-0',
                )}
              >
                <div
                  ref={(el) => {
                    panelRefs.current[i] = el
                  }}
                  className="flex h-full overflow-y-auto px-6 py-24 md:px-10 lg:px-16"
                >
                  <div className="my-auto ml-auto">
                    {project ? (
                      <ProjectPanel project={project} index={i - 1} total={t.projects.length} active={isActive} />
                    ) : (
                      <IntroPanel active={isActive} copy={t.intro} />
                    )}
                  </div>
                </div>
              </section>
            )
          })}

          <nav
            aria-label={t.nav.pager}
            className="absolute right-2 top-1/2 hidden -translate-y-1/2 flex-col gap-1 md:right-3 md:flex"
          >
            {SECTIONS.map((id, i) => (
              <button
                key={id}
                type="button"
                onClick={() => jumpTo(i)}
                aria-label={labelFor(id)}
                aria-current={i === index ? 'true' : undefined}
                className="group flex h-6 w-4 items-center justify-end"
              >
                <span
                  className={cn(
                    'block h-6 w-0.5 transition-colors',
                    i === index
                      ? 'bg-primary'
                      : 'bg-muted-foreground/30 group-hover:bg-muted-foreground/70',
                  )}
                />
              </button>
            ))}
          </nav>

          <footer className="absolute inset-x-0 bottom-0 flex justify-end px-6 pb-6 font-mono text-xs text-muted-foreground md:px-10 lg:px-16">
            {t.footer}
          </footer>
        </div>
      </main>
    </div>
  )
}
