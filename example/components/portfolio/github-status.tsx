'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

const USER = 'Bjork133'
const FRESH_MS = 12 * 60 * 60 * 1000

type GithubRepo = { name: string; pushed_at: string; fork: boolean }
type Status = { kind: 'loading' } | { kind: 'active'; repo: string } | { kind: 'idle' }

export function GitHubStatus({ labels }: { labels: { loading: string; active: string; idle: string } }) {
  const [status, setStatus] = useState<Status>({ kind: 'loading' })

  useEffect(() => {
    let cancelled = false
    // repo pushed_at is fresher than the events feed, which lags behind pushes
    fetch(`https://api.github.com/users/${USER}/repos?sort=pushed&per_page=10`, {
      cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((repos: GithubRepo[]) => {
        if (cancelled) return
        const latest = repos
          .filter((r) => !r.fork)
          .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))[0]
        const fresh = latest && Date.now() - Date.parse(latest.pushed_at) < FRESH_MS
        setStatus(fresh && latest ? { kind: 'active', repo: latest.name } : { kind: 'idle' })
      })
      .catch(() => {
        if (!cancelled) setStatus({ kind: 'idle' })
      })
    return () => {
      cancelled = true
    }
  }, [])

  const live = status.kind === 'active'
  return (
    <span className="inline-flex items-center gap-2">
      <span
        aria-hidden="true"
        className={cn(
          'size-1.5 rounded-full',
          live ? 'animate-pulse bg-primary' : 'bg-muted-foreground/50',
        )}
      />
      {status.kind === 'loading' && labels.loading}
      {status.kind === 'idle' && labels.idle}
      {live && (
        <>
          {labels.active}{' '}
          <a
            href={`https://github.com/${USER}/${status.repo}`}
            target="_blank"
            rel="noreferrer"
            className="text-foreground underline-offset-4 hover:text-primary hover:underline"
          >
            {status.repo}
          </a>
        </>
      )}
    </span>
  )
}
