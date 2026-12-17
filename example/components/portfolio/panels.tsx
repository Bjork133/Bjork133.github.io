import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import type { Dictionary, Project } from './data'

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

export function IntroPanel({ active, copy }: { active: boolean; copy: Dictionary['intro'] }) {
  return (
    <div className="flex max-w-xl flex-col items-end gap-6 text-right">
      <Line active={active} step={0}>
        <p className="font-mono text-sm text-primary">{copy.kicker}</p>
      </Line>
      <Line active={active} step={1}>
        <h1 className="font-mono text-6xl font-semibold tracking-tight text-foreground sm:text-7xl lg:text-8xl">
          Bjork133
        </h1>
      </Line>
      <Line active={active} step={2}>
        <p className="max-w-[52ch] text-pretty text-lg leading-relaxed text-foreground/80">{copy.lead}</p>
      </Line>
      <Line active={active} step={3}>
        <p className="max-w-[54ch] text-pretty text-base leading-relaxed text-muted-foreground">{copy.body}</p>
      </Line>
      <Line active={active} step={4} className="flex flex-wrap items-center justify-end gap-x-6 gap-y-3 font-mono text-sm">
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
    </div>
  )
}

export function ProjectPanel({
  project,
  index,
  total,
  active,
}: {
  project: Project
  index: number
  total: number
  active: boolean
}) {
  return (
    <article className="flex max-w-xl flex-col items-end gap-6 text-right" aria-labelledby={`${project.id}-title`}>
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
      <Line active={active} step={4} className="flex flex-col items-end gap-2 font-mono text-sm">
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
