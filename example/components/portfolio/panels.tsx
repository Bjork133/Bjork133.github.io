'use client'

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { useTypewriter } from '@/lib/use-typewriter'
import type { Dictionary, Project } from './data'
import { GitHubStatus } from './github-status'

const SCRAMBLE_CHARS = '!<>-_\\/[]{}—=+*^?#01abcdef'

function Line({
  active,
  step,
  children,
  className,
}: {
  active: boolean
  step: number
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'transition-all duration-700 ease-out motion-reduce:transition-none',
        active ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
        className,
      )}
      style={{ transitionDelay: active ? `${step * 90}ms` : '0ms' } as CSSProperties}
    >
      {children}
    </div>
  )
}

export function TypedText({
  text,
  active = true,
  className,
}: {
  text: string
  active?: boolean
  className?: string
}) {
  const shown = useTypewriter(text, active)
  return (
    <span className={className} aria-label={text}>
      <span aria-hidden="true">{shown}</span>
      {active && (
        <span aria-hidden="true" className="ml-0.5 inline-block text-primary motion-safe:animate-pulse">
          _
        </span>
      )}
    </span>
  )
}

// hovers scramble the name into random glyphs, then resolve left to right
export function ScrambleText({ text, className }: { text: string; className?: string }) {
  const [shown, setShown] = useState(text)
  const timer = useRef<number | null>(null)

  useEffect(
    () => () => {
      if (timer.current) window.clearInterval(timer.current)
    },
    [],
  )

  const scramble = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (timer.current) window.clearInterval(timer.current)
    let frame = 0
    const total = 16
    timer.current = window.setInterval(() => {
      frame++
      const reveal = Math.floor((frame / total) * text.length)
      setShown(
        text
          .split('')
          .map((ch, i) =>
            ch === ' ' || i < reveal ? ch : SCRAMBLE_CHARS[Math.floor(Math.random() * SCRAMBLE_CHARS.length)],
          )
          .join(''),
      )
      if (frame >= total) {
        if (timer.current) window.clearInterval(timer.current)
        timer.current = null
        setShown(text)
      }
    }, 35)
  }

  return (
    <span className={className} aria-label={text} onPointerEnter={scramble} onClick={scramble}>
      <span aria-hidden="true">{shown}</span>
    </span>
  )
}

function MobileCaption({ caption, active }: { caption: string; active: boolean }) {
  return (
    <p className="font-mono text-xs text-primary md:hidden">
      <TypedText text={caption} active={active} />
    </p>
  )
}

export function IntroPanel({
  active,
  copy,
  caption,
}: {
  active: boolean
  copy: Dictionary['intro']
  caption: string
}) {
  return (
    <div className="flex max-w-xl flex-col items-end gap-6 text-right">
      <MobileCaption caption={caption} active={active} />
      <div className="font-mono text-sm text-primary">
        <TypedText text={copy.kicker} active={active} />
      </div>
      <Line active={active} step={1}>
        <h1 className="font-mono text-6xl font-semibold tracking-tight text-foreground sm:text-7xl lg:text-8xl">
          <ScrambleText text="Bjork133" />
        </h1>
      </Line>
      <Line active={active} step={2}>
        <p className="max-w-[52ch] text-pretty text-lg leading-relaxed text-foreground/80">{copy.lead}</p>
      </Line>
      <Line active={active} step={3}>
        <p className="max-w-[54ch] text-pretty text-base leading-relaxed text-muted-foreground">{copy.body}</p>
      </Line>
      <Line active={active} step={4}>
        <ul className="flex flex-wrap justify-end gap-2 font-mono text-xs">
          {copy.skills.map((skill) => (
            <li key={skill} className="rounded-full border border-border px-2.5 py-1 text-muted-foreground">
              {skill}
            </li>
          ))}
        </ul>
      </Line>
      <Line active={active} step={5} className="flex flex-wrap items-center justify-end gap-x-6 gap-y-3 font-mono text-sm">
        <a
          href="https://github.com/Bjork133"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-foreground underline-offset-4 hover:text-primary hover:underline"
        >
          github.com/Bjork133
          <span aria-hidden="true">↗</span>
        </a>
        <a href="#raft" className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary">
          {copy.projectsLink}
          <span aria-hidden="true">↓</span>
        </a>
      </Line>
      <Line active={active} step={6} className="font-mono text-xs text-muted-foreground">
        <GitHubStatus labels={copy.status} />
      </Line>
    </div>
  )
}

export function ProjectPanel({
  project,
  index,
  total,
  active,
  caption,
}: {
  project: Project
  index: number
  total: number
  active: boolean
  caption: string
}) {
  return (
    <article className="flex max-w-xl flex-col items-end gap-6 text-right" aria-labelledby={`${project.id}-title`}>
      <MobileCaption caption={caption} active={active} />
      <Line active={active} step={0}>
        <p className="font-mono text-sm text-muted-foreground">
          <span className="text-primary">{`${String(index + 1).padStart(2, '0')}`}</span>
          {` / ${String(total).padStart(2, '0')} · ${project.stack}`}
        </p>
      </Line>
      <Line active={active} step={1}>
        <h2
          id={`${project.id}-title`}
          className="font-mono text-5xl font-semibold tracking-tight text-foreground sm:text-6xl lg:text-7xl"
        >
          {project.name}
        </h2>
        <p className="mt-2 font-mono text-base text-primary">{project.tagline}</p>
      </Line>
      <Line active={active} step={2}>
        <p className="max-w-[52ch] text-pretty text-base leading-relaxed text-foreground/80">{project.description}</p>
      </Line>
      <Line active={active} step={3}>
        <div className="w-full max-w-md rounded-sm border border-border bg-card/70 px-4 py-3 text-left font-mono text-xs leading-relaxed" dir="ltr">
          <p className="break-all text-foreground">
            <span className="mr-2 text-primary">$</span>
            {project.snippet.cmd}
          </p>
          <p className="mt-1 break-all text-muted-foreground">{project.snippet.out}</p>
        </div>
      </Line>
      <Line active={active} step={4}>
        <ul className="flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">
          {project.features.map((feature) => (
            <li key={feature} className="max-w-[56ch] text-pretty">
              {feature}
              <span className="ml-3 font-mono text-primary" aria-hidden="true">
                {'<'}
              </span>
            </li>
          ))}
        </ul>
      </Line>
      <Line active={active} step={5} className="flex flex-col items-end gap-2 font-mono text-sm">
        {project.links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 border-b border-border pb-1 text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {link.label}
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </Line>
    </article>
  )
}

export function ContactPanel({
  active,
  copy,
  caption,
}: {
  active: boolean
  copy: Dictionary['contact']
  caption: string
}) {
  return (
    <article className="flex max-w-xl flex-col items-end gap-6 text-right" aria-labelledby="contact-title">
      <MobileCaption caption={caption} active={active} />
      <Line active={active} step={0}>
        <p className="font-mono text-sm text-primary">
          <TypedText text={copy.kicker} active={active} />
        </p>
      </Line>
      <Line active={active} step={1}>
        <h2
          id="contact-title"
          className="font-mono text-5xl font-semibold tracking-tight text-foreground sm:text-6xl lg:text-7xl"
        >
          {copy.title}
        </h2>
        <p className="mt-2 font-mono text-base text-primary">{copy.tagline}</p>
      </Line>
      <Line active={active} step={2}>
        <p className="max-w-[48ch] text-pretty text-base leading-relaxed text-foreground/80">{copy.lead}</p>
      </Line>
      <Line active={active} step={3} className="flex flex-col items-end gap-3 font-mono text-sm">
        {copy.links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 border-b border-border pb-1 text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            {link.label}
            <span aria-hidden="true">↗</span>
          </a>
        ))}
      </Line>
    </article>
  )
}
